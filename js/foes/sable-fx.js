'use strict';
// SABLE's moves, as they look (plan 21; the moves' data is js/foes/sable-moves.js). 2026-12-07, the user: "all the
// original moves for sable, like really cool flashy moves that are still counterable", then "different from rival tho,
// i want like time control/gravity/void based moves". Everything here is the view's: her extra poses, where she is when
// a move carries her (saPath), where a fighter she moves is (Undertow, Inversion, Crushing Weight, Event Horizon), the
// world's clock while she holds it (stopped, run back, stuttering), and the effects: rifts, skips, hanging cuts, the
// orb spear, stones, the black hole. All black and white, like her void (js/foes/sable.js), from the fight clock and
// hashed noise (never Math.random).

// ---------------------------------------------------------------- her extra poses
{
  const P = SA_POSES, I = P.idle, at = { adv: 1 };
  const add = (n, o) => { P[n] = Object.assign({}, CAST_BASE, { fl: 1, face: 0, gls: 0, noFar: 0 }, o); };
  // Undertow: the far hand out open toward them, the blade hanging from it; then drawn in, leaning back into the pull
  add('reach', { ff: 9, fb: -8, drop: 3, lean: 1, tip: 4, rEx: -3, rEy: -17, rHx: -7, rHy: -14, wa: 160, lEx: 9, lEy: -21, lHx: 17, lHy: -22, wb: 96 });
  add('reach2', { ff: 8, fb: -10, drop: 4, lean: -3, tip: 2, rEx: -3, rEy: -17, rHx: -7, rHy: -14, wa: 160, lEx: 7, lEy: -21, lHx: 13, lHy: -23, wb: 100 });
  // the palm: drawn to her chest, then driven out in a lunge
  add('palmG', { ff: 8, fb: -8, drop: 3, lean: -1, tip: 2, rEx: -4, rEy: -17, rHx: -8, rHy: -14, wa: 165, lEx: -2, lEy: -20, lHx: 3, lHy: -21, wb: 100 });
  add('palm', { ff: 14, fb: -12, drop: 5, lean: 6, tip: 6, rEx: -5, rEy: -16, rHx: -10, rHy: -13, wa: 170, lEx: 10, lEy: -20, lHx: 20, lHy: -21, wb: 92 });
  // Rift Fang's last: both blades driven straight out into the air
  add('thr', { ff: 13, fb: -11, drop: 5, lean: 6, tip: 6, rEx: 7, rEy: -20, rHx: 15, rHy: -22, wa: -12, lEx: 6, lEy: -19, lHx: 14, lHy: -20, wb: 10 });
  // Void Spear: the near hand high (the orbs gather over it), back for the throw, the throw, its follow-through
  add('raise', { ff: 7, fb: -7, drop: 2, lean: -2, tip: -6, rEx: 3, rEy: -28, rHx: 5, rHy: -37, wa: -150, lEx: 7, lEy: -18, lHx: 12, lHy: -16, wb: 30 });
  add('throwG', { ff: 6, fb: -10, drop: 4, lean: -5, tip: -4, rEx: -6, rEy: -27, rHx: -10, rHy: -33, wa: -160, lEx: 9, lEy: -19, lHx: 15, lHy: -19, wb: 20 });
  add('throw', { ff: 15, fb: -12, drop: 6, lean: 8, tip: 8, rEx: 9, rEy: -22, rHx: 18, rHy: -21, wa: 10, lEx: -4, lEy: -16, lHx: -9, lHy: -13, wb: 160 });
  add('throwF', { ff: 15, fb: -12, drop: 6, lean: 6, tip: 8, rEx: 8, rEy: -20, rHx: 15, rHy: -17, wa: 40, lEx: -4, lEy: -16, lHx: -9, lHy: -13, wb: 160 });
  // the blades crossed high, and the end of a cut with her back to them, the blades flicked clean
  add('crossUp', Object.assign({}, P.cross, { rEy: -25, rHy: -31, lEy: -25, lHy: -30, tip: -8 }));
  add('eclBack', { ff: 4, fb: -4, drop: 0, lean: -1, tip: 10, rEx: 2, rEy: -16, rHx: 4, rHy: -10, wa: 98, lEx: -2, lEy: -16, lHx: -4, lHy: -10, wb: 92 });
  add('eclSheathe', { ff: 5, fb: -5, drop: 1, lean: 0, tip: 9, rEx: 5, rEy: -16, rHx: 10, rHy: -12, wa: 20, lEx: -5, lEy: -16, lHx: -10, lHy: -12, wb: 160 });
  // Stopped Second: the walk through stopped time (upright, head down, both blades hanging, one slow step a key, a sixth
  // of the way each); the thrust; her back turned at the strike point, and the blades flicked clean
  for (let k = 1; k <= 6; k++) {
    const o = k % 2;
    add('walk' + k, Object.assign({}, at, { adv: k / 6, ff: o ? 8 : 2, fb: o ? -2 : -7, drop: o ? 1 : 0, lean: 1, tip: 10, rEx: 2, rEy: -16, rHx: 4, rHy: -11, wa: o ? 96 : 104, lEx: -2, lEy: -16, lHx: -4, lHy: -11, wb: o ? 100 : 92 }));
  }
  add('thrA', Object.assign({}, P.thr, at));
  add('eclBackA', Object.assign({}, P.eclBack, at, { fl: 0 }));
  add('eclSheatheA', Object.assign({}, P.eclSheathe, at, { fl: 0 }));
  // Inversion: the far blade raised point up (gravity turned over), and brought down (gravity back, hard); the near
  // blade lifted point down, and driven into a rift at her feet
  add('pointUp', { ff: 7, fb: -7, drop: 2, lean: -3, tip: -8, rEx: 3, rEy: -16, rHx: 6, rHy: -12, wa: 96, lEx: 4, lEy: -26, lHx: 6, lHy: -36, wb: -92 });
  add('pointDown', { ff: 11, fb: -9, drop: 5, lean: 5, tip: 8, rEx: 3, rEy: -16, rHx: 6, rHy: -12, wa: 100, lEx: 8, lEy: -18, lHx: 15, lHy: -11, wb: 72 });
  add('stabG', { ff: 8, fb: -8, drop: 2, lean: -1, tip: 2, rEx: 6, rEy: -24, rHx: 9, rHy: -32, wa: 92, lEx: -5, lEy: -16, lHx: -9, lHy: -13, wb: 160 });
  add('stab', { ff: 13, fb: -10, drop: 6, lean: 7, tip: 9, rEx: 8, rEy: -17, rHx: 14, rHy: -13, wa: 84, lEx: -5, lEy: -16, lHx: -9, lHy: -13, wb: 165 });
  // Crushing Weight: both blades lifted high, as if she held the sky up; then both driven down
  add('pressUp', { ff: 7, fb: -7, drop: 2, lean: -3, tip: -8, rEx: 4, rEy: -26, rHx: 6, rHy: -35, wa: -100, lEx: 2, lEy: -26, lHx: 3, lHy: -34, wb: -80 });
  add('pressDown', { ff: 11, fb: -9, drop: 6, lean: 5, tip: 8, rEx: 7, rEy: -17, rHx: 13, rHy: -9, wa: 80, lEx: 5, lEy: -17, lHx: 10, lHy: -9, wb: 100 });
  // Event Horizon: up at the hole, the blades crossed high, then both cut down through it
  add('crossUpH', Object.assign({}, P.crossUp));
  add('thrH', { ff: 9, fb: -9, drop: 2, lean: 6, tip: 8, rEx: 6, rEy: -17, rHx: 12, rHy: -11, wa: 62, lEx: 4, lEy: -17, lHx: 9, lHy: -11, wb: 76 });
  for (const n in P) if (P[n].noFar === undefined) P[n].noFar = 0;
  void I;
}

// ---------------------------------------------------------------- her sounds (time, weight and the hole)
Object.assign(SOUNDS, {
  // a clock's tick, dry and close
  saTick(S, t) { S.burst(t, { dur: 0.01, f: 4200, q: 6, gain: 0.22 }); S.ring(t, { f: 2600, dur: 0.05, gain: 0.03, parts: [1, 2.1] }); },
  // time stops: a struck bell bent down to nothing, under a breath drawn in
  saStop(S, t) {
    S.ring(t, { f: 880, dur: 1.4, gain: 0.08, parts: [1, 2.01, 3.03], bend: 0.5 });
    S.scrape(t - 0.25, { dur: 0.3, f0: 800, f1: 5000, q: 1.2, gain: 0.08, flutter: 20, peak: 0.95 });
    S.thump(t, { f0: 70, f1: 30, dur: 0.6, gain: 0.3 });
  },
  // time starts again: the bell's note rising back up, and a rush of air
  saGo(S, t) { S.ring(t, { f: 440, dur: 0.5, gain: 0.07, parts: [1, 2.01], bend: 2.0 }); S.burst(t, { dur: 0.3, f: 600, f1: 4000, gain: 0.12 }); },
  // time run back: a whine falling and a fast flutter, like a tape spun back
  saRew(S, t) { S.scrape(t, { dur: 0.42, f0: 4800, f1: 600, q: 3, gain: 0.12, flutter: 70, peak: 0.1 }); S.tone(t, 0.42, { type: 'sawtooth', f0: 900, f1: 120, gain: 0.03 }); },
  // a skip: two clicks with nothing between them
  saSkip(S, t) { S.burst(t, { dur: 0.008, f: 5000, q: 5, gain: 0.25 }); S.burst(t + 0.05, { dur: 0.03, f: 1400, f1: 300, q: 2, gain: 0.14 }); },
  // a cut that hangs in stopped time: a thin hiss, no ring
  saHang(S, t) { S.burst(t, { dur: 0.09, f: 6000, f1: 3000, type: 'highpass', gain: 0.07 }); },
  // weight: a deep press and stone grinding
  saWeight(S, t) { S.thump(t, { f0: 60, f1: 28, dur: 0.9, gain: 0.32 }); S.scrape(t, { dur: 0.9, f0: 300, f1: 160, q: 4, gain: 0.08, flutter: 30 }); },
  // the black hole: a low roar that pulls
  saHole(S, t) { S.burst(t, { dur: 2.4, f: 220, f1: 60, type: 'lowpass', gain: 0.3 }); S.tone(t, 2.4, { type: 'sawtooth', f0: 50, f1: 38, gain: 0.05 }); },
});

// ---------------------------------------------------------------- drawing helpers (art pixels, on the Fx canvas)
const SA_SL = ['#ffffff', '#a8a8bc', '#1a1a24'];          // a crescent of her: white edge, grey, black deep
const SA_RT = ['#ffffff', '#8a8a9c', '#0c0c12'];          // her rings
const saQ = a => Math.round(clamp(a, 0, 1) * 4) / 4;
function saPx(q, x, y, c, a = 1) { q.globalAlpha = saQ(a); q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
// a black blade with a white cutting edge and a grey back line (plan 42: as her held ones), from (x, y) along ang
// (degrees, 0 = +x, 90 = down), len long
function saBladeFx(q, x, y, ang, len, a = 1) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
  for (let d = 0; d <= len; d += 0.5) {
    const px = x + c * d, py = y + s * d, w = d > len - 4 ? 0 : 1;
    saPx(q, px, py, '#0c0c12', a); if (w) saPx(q, px - s, py + c, '#6a6a7c', a);
    saPx(q, px + s, py - c, d > len - 2 ? '#c8c8d8' : '#ffffff', a);
  }
  saPx(q, x - c * 2, y - s * 2, '#8a8a9a', a); saPx(q, x - c * 3 - s * 2, y - s * 3 + c * 2, '#c8c8d6', a); saPx(q, x - c * 3 + s * 2, y - s * 3 - c * 2, '#c8c8d6', a);
  q.globalAlpha = 1;
}
// one of her orbs (r 3), anywhere
function saOrbFx(q, x, y, a = 1) {
  const A = SA_VOID; x = Math.round(x); y = Math.round(y);
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    const d = Math.hypot(dx, dy); if (d > 3.3) continue;
    saPx(q, x + dx, y + dy, d > 2.4 ? (dx + dy < -1 ? A.orbRim[0] : dx + dy < 2 ? A.orbRim[1] : A.orbRim[2]) : d > 1.5 ? A.core[1] : A.core[0], a);
  }
  q.globalAlpha = 1;
}
function saGlow(q, x, y, r, a) {
  q.save(); q.globalCompositeOperation = 'lighter';
  const g = q.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(235,235,250,${a})`); g.addColorStop(1, 'rgba(235,235,250,0)');
  q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); q.restore();
}
// a pixel line from (x0, y0) to (x1, y1)
function saLn(q, x0, y0, x1, y1, c, a = 1) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) saPx(q, lerp(x0, x1, i / n), lerp(y0, y1, i / n), c, a);
}
// a clock face: tick marks round a ring, a hand at ang (degrees, 0 = twelve)
function saFace(q, x, y, r, ang, a) {
  for (let i = 0; i < 60; i++) {
    const an = i / 60 * TAU, big = i % 5 === 0, c = Math.sin(an), s = -Math.cos(an);
    saPx(q, x + c * r, y + s * r, big ? '#ffffff' : '#8a8a9c', a * (big ? 1 : 0.6));
    if (big) saPx(q, x + c * (r - 1.5), y + s * (r - 1.5), '#ffffff', a);
    if (i % 15 === 0) saPx(q, x + c * (r - 3), y + s * (r - 3), '#ffffff', a);
  }
  const c = Math.sin(ang * D2R), s = -Math.cos(ang * D2R);
  for (let d = -2; d <= r - 3; d += 0.5) saPx(q, x + c * d, y + s * d, '#ffffff', a);
  for (let d = 0; d <= r * 0.55; d += 0.5) saPx(q, x + Math.sin((ang * 0.08 + 40) * D2R) * d, y - Math.cos((ang * 0.08 + 40) * D2R) * d, '#a8a8bc', a);
  saPx(q, x, y, '#000000', a); saPx(q, x + 1, y, '#ffffff', a);
}

// A rift: a tear in the air along ang, black inside with a jagged white rim, opening fast and sealing at the end; white
// flecks drawn into it; cracks off its tips while it's wide. stabs: [{at, ang, len}] a blade out of it at that moment.
FX_KINDS.saRift = function (q, e, u, dt, t) {
  const o = smooth(clamp(dt / 0.1, 0, 1)) * (1 - smooth(clamp((dt - (e.life - 0.18)) / 0.18, 0, 1)));
  if (o <= 0) return;
  const c = Math.cos(e.ang * D2R), s = Math.sin(e.ang * D2R), L = e.len, f = Math.floor(t * 30);
  saGlow(q, e.x, e.y, L * 0.7, 0.18 * o);
  for (let a = -L / 2; a <= L / 2; a += 0.5) {
    const k = 2 * a / L, hw = e.wid * o * Math.pow(Math.max(0, 1 - k * k), 0.7) + (hash2(Math.round(a * 2), f, 501) - 0.5) * o;
    for (let n = -hw; n <= hw; n += 0.5) {
      const rim = Math.abs(n) > hw - 1;
      saPx(q, e.x + c * a - s * n, e.y + s * a + c * n, rim ? (hash2(Math.round(a * 2), Math.round(n * 2) + f, 502) < 0.8 ? '#ffffff' : '#9a9aae') : Math.abs(n) < hw * 0.4 ? '#000000' : '#0b0b10');
    }
  }
  // flecks of light drawn in
  for (let i = 0; i < 10; i++) {
    const ph = (dt * 1.8 + hash2(i, e.seed, 503)) % 1, an = hash2(i, e.seed, 504) * TAU, r = (1 - ph) * (L * 0.55);
    saPx(q, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.8, ph > 0.7 ? '#ffffff' : '#a8a8bc', o);
  }
  // cracks off the tips
  if (o > 0.6) for (const sg of [-1, 1]) {
    let x = e.x + c * L / 2 * sg, y = e.y + s * L / 2 * sg;
    for (let j = 0; j < 5; j++) { const an = e.ang * D2R + (sg < 0 ? Math.PI : 0) + (hash2(j, f >> 1, e.seed) - 0.5) * 1.6; x += Math.cos(an) * 2; y += Math.sin(an) * 2; saPx(q, x, y, j < 2 ? '#ffffff' : '#8a8a9c', o * (1 - j / 6)); }
  }
  // the blade out of it, and back in
  for (const S of e.stabs || []) {
    if (t < S.at - 0.09 || t > S.at + 0.14) continue;
    const k = t < S.at ? (t - (S.at - 0.09)) / 0.09 : 1 - (t - S.at) / 0.14;
    saBladeFx(q, e.x - Math.cos(S.ang * D2R) * 4, e.y - Math.sin(S.ang * D2R) * 4, S.ang, S.len * easeOut(k));
  }
  q.globalAlpha = 1;
};
// The orb spear: a long black shaft with white rims, a leaf blade at the front, smoke off it, a glint running down it
FX_KINDS.saSpearF = function (q, e, u, dt, t) {
  const c = Math.cos(e.ang * D2R), s = Math.sin(e.ang * D2R), L = e.len;
  if (L < 1) return;
  saGlow(q, e.x, e.y, L * 0.6 + 6, 0.16);
  for (let d = -L / 2; d <= L / 2; d += 0.5) {
    const tip = d > L / 2 - 14, w = tip ? 4 * Math.sin((L / 2 - d) / 14 * Math.PI) + 0.6 : d < -L / 2 + 5 ? 2.6 : 1.9;
    for (let n = -w; n <= w; n += 0.5) saPx(q, e.x + c * d - s * n, e.y + s * d + c * n, Math.abs(n) > w - 0.6 ? '#ffffff' : '#050508');
  }
  const g = ((t * 3) % 1) * L - L / 2; for (let k = -2; k <= 2; k++) saPx(q, e.x + c * (g + k) - s * 1.5, e.y + s * (g + k) + c * 1.5, '#ffffff');
  for (let i = 0; i < 12; i++) { const ph = (t * 2.2 + i / 12) % 1, d = -L / 2 + hash2(i, 7, 511) * L; saPx(q, e.x + c * d + (e.vx || 0) * -ph * 14, e.y + s * d - ph * 8, ph < 0.5 ? '#1a1a22' : '#4a4a58', 1 - ph); }
  q.globalAlpha = 1;
};
// Space bending toward a point: white dashes streaming from (x1, y1) to (x0, y0) along wavering lines; out: the other way
FX_KINDS.saWarp = function (q, e, u, dt, t) {
  for (let i = 0; i < 9; i++) {
    const ph = (dt * 2.4 + hash2(i, e.seed, 531)) % 1, k = e.out ? ph : 1 - ph, off = (hash2(i, e.seed, 532) - 0.5) * 30;
    const x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) + off * Math.sin(k * Math.PI), len = 3 + 4 * Math.sin(k * Math.PI);
    const dx = Math.sign(e.x1 - e.x0) * (e.out ? 1 : -1);
    for (let j = 0; j < len; j++) saPx(q, x - dx * j, y, j < 2 ? '#ffffff' : '#8a8a9c', (1 - u) * (1 - j / len));
  }
  q.globalAlpha = 1;
};
// the black lens gathering in her open hand (Undertow)
FX_KINDS.saPalmF = function (q, e, u, dt, t) {
  const r = e.r; if (r < 0.5) return;
  saGlow(q, e.x, e.y, r * 3 + 4, 0.2);
  for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
    const d = Math.hypot(dx, dy); if (d > r + 0.6) continue;
    saPx(q, e.x + dx, e.y + dy, d > r - 0.6 ? (Math.floor(t * 20 + dx) % 3 ? '#ffffff' : '#a8a8bc') : '#000000');
  }
  for (let i = 0; i < 6; i++) { const an = t * 8 + i * TAU / 6, rr = r + 3 + Math.sin(t * 13 + i) * 1.5; saPx(q, e.x + Math.cos(an) * rr, e.y + Math.sin(an) * rr * 0.6, '#ffffff', 0.75); }
  q.globalAlpha = 1;
};

// A skip in time where she was or where she is: the air there slips sideways in torn black and white bands, and a small
// clock face flashes and is gone
FX_KINDS.saGlitch = function (q, e, u, dt, t) {
  const f = Math.floor(t * 30), o = 1 - u;
  for (let i = 0; i < 7; i++) {
    if (hash2(i, f, e.seed + 561) < 0.25 + u * 0.5) continue;
    const y = e.y + (hash2(i, e.seed, 562) - 0.5) * 52, w = 12 + hash2(i, f, 563) * 26, x = e.x + (hash2(i, f, 564) - 0.5) * 20 - w / 2, h = 1 + (hash2(i, f, 565) < 0.4 ? 1 : 0);
    for (let xx = 0; xx < w; xx++) { saPx(q, x + xx, y, xx % 7 < 5 ? '#000000' : '#ffffff', o); if (h > 1) saPx(q, x + xx + 3, y + 1, '#14141c', o * 0.75); }
    saPx(q, x - 1, y, '#ffffff', o); saPx(q, x + w, y, '#ffffff', o);
  }
  if (dt < 0.2) { const r = 6 + easeOut(dt / 0.2) * 8; saFace(q, e.x, e.y - 8, r, (e.seed * 37 + Math.floor(dt * 30) * 30) % 360, (1 - dt / 0.2) * 0.75); }
  q.globalAlpha = 1;
};
// The stopped clock (and the run-back one): a great faint face over the field; mode 'stop': the hand ticks twice and
// stops dead, then (e.res) ticks on and fades; 'rew': it spins backward
FX_KINDS.saClock = function (q, e, u, dt, t) {
  const fade = Math.min(1, dt / 0.15) * (e.res != null && t > e.res ? 1 - clamp((t - e.res) / 0.35, 0, 1) : 1 - smooth(clamp((u - 0.8) / 0.2, 0, 1)));
  if (fade <= 0) return;
  let ang;
  if (e.mode === 'rew') ang = 360 - (dt * 1440) % 360;
  else { const ticks = Math.min(2, Math.floor(dt / 0.12)) + (e.res != null && t > e.res ? 1 + Math.floor((t - e.res) / 0.12) : 0); ang = ticks * 6; }
  const R = e.r * (1 + (1 - Math.min(1, dt / 0.15)) * 0.3);
  saGlow(q, e.x, e.y, R * 1.3, 0.08 * fade);
  saFace(q, e.x, e.y, R, ang, 0.5 * fade);
  if (e.mode === 'rew') for (let i = 0; i < 3; i++) { const an = (ang + 20 + i * 12) * D2R; saPx(q, e.x + Math.sin(an) * (R - 3), e.y - Math.cos(an) * (R - 3), '#a8a8bc', fade * (0.5 - i * 0.15)); }
  q.globalAlpha = 1;
};
// A cut left hanging in stopped time: a hairline drawn in fast (white, a grey shadow under it), then held; once time runs
// again it shivers; at e.hit it flares and closes. An arc round (cx, cy) from a0 to a1 (x = cx + sx·cos, y = cy − sin), or
// a straight line (e.line: x0, y0, x1, y1)
FX_KINDS.saHangF = function (q, e, u, dt, t) {
  const k = clamp(dt / 0.07, 0, 1), live = e.res != null && t >= e.res, hit = t >= e.hit, f = Math.floor(t * 30);
  if (hit && t > e.hit + 0.08) return;
  const pts = [], n = 60;
  for (let i = 0; i <= n * k; i++) {
    const s = i / n;
    if (e.line) pts.push({ x: lerp(e.line[0], e.line[2], s), y: lerp(e.line[1], e.line[3], s) });
    else { const an = lerp(e.a0, e.a1, s) * D2R; pts.push({ x: e.cx + e.sx * Math.cos(an) * e.r, y: e.cy - Math.sin(an) * e.r * 0.9 }); }
  }
  const jit = live && !hit ? 1 : 0;
  if (hit) saGlow(q, e.cx, e.cy, 30, 0.4 * (1 - (t - e.hit) / 0.08));
  for (let i = 0; i < pts.length; i++) {
    const P = pts[i], j = jit ? (hash2(i >> 2, f, 571) < 0.5 ? -1 : 1) * (hash2(i, f, 572) < 0.35 ? 1 : 0) : 0, edge = i < 3 || i > pts.length - 4;
    if (hit) { saPx(q, P.x, P.y - 1, '#ffffff'); saPx(q, P.x, P.y, '#ffffff'); saPx(q, P.x, P.y + 1, '#ffffff', 0.75); saPx(q, P.x, P.y + 2, '#14141c', 0.75); continue; }
    saPx(q, P.x, P.y + 1 + j, '#3a3a48', 0.75);
    saPx(q, P.x, P.y + j, edge ? '#a8a8bc' : '#ffffff', !live && hash2(i, f, 573) < 0.06 ? 0.5 : 1);
  }
  // Her weapon is already sheathed. Light the next suspended cut from both ends.
  if (!hit && t >= e.hit - e.lead && pts.length) {
    const k = 1 - (e.hit - t) / e.lead;
    const j = Math.round((pts.length - 1) * (Settings.motion === 'reduced' ? 0.5 : k * 0.5));
    for (const P of [pts[j], pts[pts.length - 1 - j]]) {
      saSparkReady(q, P.x, P.y, k);
      if (j * 2 === pts.length - 1) break;
    }
  }
  q.globalAlpha = 1;
};
// Stones and grit lifted off the floor round (x, y): rising from t0 to e.peak, hovering, then (e.slam) thrown back down
// in a blink and lying a moment
FX_KINDS.saDebris = function (q, e, u, dt, t) {
  const fall = e.slam != null && t >= e.slam ? clamp((t - e.slam) / 0.07, 0, 1) : 0, lie = e.slam != null ? t - e.slam - 0.07 : -1, o = lie > 0.3 ? 1 - clamp((lie - 0.3) / 0.3, 0, 1) : 1;
  if (o <= 0) return;
  const rise = easeOut(clamp(dt / Math.max(0.05, e.peak - e.t0), 0, 1));
  for (let i = 0; i < e.n; i++) {
    const hx = e.x + (hash2(i, e.seed, 581) - 0.5) * e.w, hh = e.h * (0.35 + 0.65 * hash2(i, e.seed, 582)), sz = 1 + Math.floor(hash2(i, e.seed, 583) * 2.6);
    const up = hh * rise * (1 - fall * fall) + Math.sin(t * 3 + i * 1.7) * 1.5 * rise * (1 - fall), y = e.y - up - sz;
    for (let a = 0; a < sz; a++) for (let b = 0; b < sz; b++) saPx(q, hx + a, y + b, b === 0 ? '#9a9aac' : '#2a2a34', o);
    if (rise > 0.3 && fall < 1) saPx(q, hx + (sz >> 1), y + sz + 2 + (Math.floor(t * 20 + i) % 3), '#8a8a9c', 0.5 * o);
  }
  q.globalAlpha = 1;
};
// Weight pressing down on one spot: falling streaks in a column, getting faster
FX_KINDS.saPress = function (q, e, u, dt, t) {
  const o = Math.min(1, dt / 0.2);
  for (let i = 0; i < 9; i++) {
    const ph = (dt * (2.2 + u * 3) + hash2(i, e.seed, 591)) % 1, x = e.x + (hash2(i, e.seed, 592) - 0.5) * 30, y = e.y - 80 + ph * 80, len = 4 + u * 6;
    for (let j = 0; j < len; j++) saPx(q, x, y - j, j < 2 ? '#ffffff' : '#8a8a9c', o * (1 - j / len) * 0.75);
  }
  q.globalAlpha = 1;
};
// White streaks rising round a spot (gravity turned over)
FX_KINDS.saRise = function (q, e, u, dt, t) {
  const o = Math.min(1, dt / 0.2) * (1 - smooth(clamp((u - 0.85) / 0.15, 0, 1)));
  for (let i = 0; i < 10; i++) {
    const ph = (dt * 1.6 + hash2(i, e.seed, 601)) % 1, x = e.x + (hash2(i, e.seed, 602) - 0.5) * 34, y = e.y - ph * 90, len = 3 + 4 * Math.sin(ph * Math.PI);
    for (let j = 0; j < len; j++) saPx(q, x, y + j, j < 2 ? '#ffffff' : '#8a8a9c', o * (1 - j / len) * Math.sin(ph * Math.PI));
  }
  q.globalAlpha = 1;
};
// Cracks run out across the floor from (x, y), black with white sparks along them
FX_KINDS.saCrack = function (q, e, u, dt, t) {
  const o = 1 - smooth(clamp((u - 0.6) / 0.4, 0, 1)), grow = easeOut(clamp(dt / 0.12, 0, 1));
  for (let i = 0; i < e.n; i++) {
    let x = e.x, y = e.y, an = (i / e.n) * TAU + hash2(i, e.seed, 611);
    const len = e.r * (0.5 + 0.5 * hash2(i, e.seed, 612)) * grow;
    for (let d = 0; d < len; d += 1) {
      an += (hash2(i, Math.floor(d / 3), e.seed + 613) - 0.5) * 0.5;
      x += Math.cos(an); y += Math.sin(an) * 0.28;
      saPx(q, x, y, '#000000', o); if (hash2(i, Math.floor(d), 614) < 0.25) saPx(q, x, y - 1, '#ffffff', o);
    }
  }
  q.globalAlpha = 1;
};
// The black hole: a black disc with a white photon ring, a flattened ring of matter wheeling round it, specks spiralling
// in. At e.col it falls in on itself to a point, then bursts in a white ring
FX_KINDS.saHole = function (q, e, u, dt, t) {
  const x = e.x, y = e.y, grow = easeOut(clamp(dt / 0.6, 0, 1)), cl = t - e.col;
  if (cl > 0.5) return;
  const R = cl > 0 ? e.r * grow * Math.max(0, 1 - cl / 0.12) : e.r * grow * (1 + Math.sin(t * 9) * 0.04);
  if (cl > 0.12) {
    const k = (cl - 0.12) / 0.38, rr = 8 + easeOut(k) * 150;
    saGlow(q, x, y, 60 * (1 - k) + 10, 0.6 * (1 - k));
    for (let i = 0; i < 160; i++) { const an = i / 160 * TAU; saPx(q, x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.6, i % 3 ? '#ffffff' : '#a8a8bc', 1 - k); }
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + 0.2; saLn(q, x + Math.cos(an) * rr * 0.4, y + Math.sin(an) * rr * 0.25, x + Math.cos(an) * rr * 0.8, y + Math.sin(an) * rr * 0.5, '#ffffff', (1 - k) * 0.75); }
    q.globalAlpha = 1; return;
  }
  saGlow(q, x, y, R * 3, 0.12);
  // specks falling in
  for (let i = 0; i < 26; i++) {
    const ph = (dt * 0.9 + hash2(i, 7, 621)) % 1, an = hash2(i, 8, 622) * TAU + ph * 5, r = R + (1 - ph) * 70;
    saPx(q, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.55, ph > 0.6 ? '#ffffff' : '#8a8a9c', Math.min(1, ph * 3) * grow);
  }
  // the ring of matter: behind half, the disc, the front half
  const ring = (front) => {
    for (let i = 0; i < 120; i++) {
      const an = i / 120 * TAU + t * 2.2, sy = Math.sin(an); if ((sy > 0) !== front) continue;
      const rx = R * 2.2, ry = R * 0.5, px = x + Math.cos(an) * rx, py = y + sy * ry;
      saPx(q, px, py, (i + Math.floor(t * 30)) % 5 < 3 ? '#ffffff' : '#6a6a7c', grow); saPx(q, px, py + 1, '#2a2a34', grow * 0.75);
    }
  };
  ring(false);
  for (let dy = -R - 2; dy <= R + 2; dy++) for (let dx = -R - 2; dx <= R + 2; dx++) {
    const d = Math.hypot(dx, dy); if (d > R + 1.5) continue;
    saPx(q, x + dx, y + dy, d > R - 0.5 ? '#ffffff' : d > R - 1.6 ? '#3a3a48' : '#000000');
  }
  ring(true);
  // the cut through it (e.cut): one white line straight down, the hole split along it
  if (e.cut != null && t >= e.cut) { const k = clamp((t - e.cut) / 0.05, 0, 1); for (let d = -R - 10; d <= -R - 10 + (2 * R + 20) * k; d++) { saPx(q, x, y + d, '#ffffff'); saPx(q, x + 1, y + d, '#a8a8bc', 0.75); } }
  q.globalAlpha = 1;
};
// A shard of the world torn loose: a black splinter with white edges, pointed along its flight, a short trail
FX_KINDS.saShardF = function (q, e, u, dt, t) {
  const c = Math.cos(e.ang), s = Math.sin(e.ang), L = 10 * e.sz, W = 3 * e.sz;
  for (let d = -L / 2; d <= L / 2; d += 0.5) {
    const w = W * (L / 2 - d) / L;
    for (let n = -w; n <= w; n += 0.5) saPx(q, e.x + c * d - s * n, e.y + s * d + c * n, Math.abs(n) > w - 0.7 ? '#ffffff' : '#050508', e.a);
  }
  for (let j = 1; j < 8; j++) saPx(q, e.x - c * (L / 2 + j * 1.5), e.y - s * (L / 2 + j * 1.5), j < 3 ? '#ffffff' : '#8a8a9c', e.a * (1 - j / 8));
  q.globalAlpha = 1;
};
// A white line from the hole to a fighter as it falls in on them
FX_KINDS.saRay = function (q, e, u, dt, t) {
  const o = 1 - u, n = Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0));
  for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k); saPx(q, x, y, '#ffffff', o); saPx(q, x, y - 1, '#14141c', o * 0.75); saPx(q, x, y + 1, '#14141c', o * 0.75); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- (v0.89.1, plan 43, sheet C11) the user's void sheet
// Her effects in the sheet's four steps, black, white and grey only. Gather: saGather, dark flame standing up round her in
// a bowl, white-hot along its edges, growing. Travel: saTear, a cut is a rip in the air (a white slit with torn dark smoke
// licking off both lips), never a crescent. Impact: saFlare (js/foes/sable.js), the white star, then a black hole opening
// out of it with a ring of white spikes, smoke torn round it and stones thrown out. After: saFallout, stones hanging a
// moment over the spot, then dropping to the floor and lying there as rubble while grit trickles down and the smoke thins.
// a rip along a cut: e: x0, y0, x1, y1 (its ends), w (half its widest), seed. Drawn in from x0 in 0.06 s, wide, then shut.
FX_KINDS.saTear = function (q, e, u, dt, t) {
  const f = Math.floor(t * 30), L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, c = (e.x1 - e.x0) / L, s = (e.y1 - e.y0) / L, run = easeOut(clamp(dt / 0.06, 0, 1));
  const open = smooth(clamp(dt / 0.05, 0, 1)) * (1 - smooth(clamp((u - 0.35) / 0.65, 0, 1)));
  if (open <= 0.02 && u > 0.5) return;
  // torn smoke off both lips: tongues leaning back along the cut, swaying, dark grey with a grey tip
  for (let i = 0; i < 14; i++) {
    const a = (hash2(i, e.seed, 1201) - 0.5) * L * 0.9; if ((a / L + 0.5) > run) continue;
    const sd = i % 2 ? 1 : -1, len = (4 + 7 * hash2(i, e.seed, 1202)) * (0.4 + 0.8 * open) * (1 - Math.abs(2 * a / L) * 0.5);
    for (let j = 0; j <= len; j++) {
      const k = j / Math.max(1, len), back = -(k * k) * 6 - u * 4, sway = Math.sin(t * 9 + i + k * 3) * 1.2 * k;
      const n = sd * (1.5 + j), x = e.x0 + c * (a + L / 2 + back) - s * (n + sway * sd), y = e.y0 + s * (a + L / 2 + back) + c * (n + sway * sd);
      saPx(q, x, y, k > 0.7 ? '#6a6a7c' : k > 0.35 ? '#2a2a34' : '#14141c', (1 - k * 0.5) * (0.4 + 0.6 * (1 - u)));
    }
  }
  // the slit: white at its heart, grey at its lips, jagged
  const hw0 = (e.w || 3) * open;
  for (let a = 0; a <= L * run; a += 0.5) {
    const k = 2 * a / L - 1, hw = hw0 * Math.pow(Math.max(0, 1 - k * k), 0.6) + (hash2(Math.round(a * 2), f >> 1, 1203) - 0.5) * 0.8 * open;
    const x = e.x0 + c * a, y = e.y0 + s * a;
    saPx(q, x, y, '#ffffff', 1);
    for (let n = 0.5; n <= hw; n += 0.5) { const z = n / Math.max(0.5, hw); saPx(q, x - s * n, y + c * n, z > 0.75 ? '#a8a8bc' : '#ffffff', 1 - z * 0.3); saPx(q, x + s * n, y - c * n, z > 0.75 ? '#a8a8bc' : '#ffffff', 1 - z * 0.3); }
  }
  if (dt < 0.1) saGlow(q, (e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2, L * 0.6, 0.35 * (1 - dt / 0.1));
  // its two ends: a white fleck flicked on past them
  for (const [ex, ey, sd] of [[e.x0, e.y0, -1], [e.x1, e.y1, 1]]) if (open > 0.4) saPx(q, ex + c * sd * (2 + (f % 3)), ey + s * sd * (2 + (f % 3)), '#ffffff', open);
  q.globalAlpha = 1;
};
// gathering (the sheet's first row): e: x, y (the floor under her), w (half the bowl's width), h (its tallest), peak (when
// it is full), seed. Dark flame tongues stand up round the spot, tallest at the sides, white along their inner edges,
// growing to the peak, then falling away over what's left of its life.
FX_KINDS.saGather = function (q, e, u, dt, t) {
  const T = e.t0 + dt, up = smooth(clamp((T - e.t0) / Math.max(0.05, e.peak - e.t0), 0, 1)), down = T > e.peak ? smooth(clamp((T - e.peak) / Math.max(0.05, e.life - (e.peak - e.t0)), 0, 1)) : 0, k = up * (1 - down);
  if (k <= 0.02) return;
  // (plan 43) the floor lit under it: a broken ring round her feet, turning, never a straight line
  const ry = e.w * 0.24;
  for (let a = 0; a < 360; a += 2) {
    const r = a * Math.PI / 180, g = Math.sin(r * 3 + t * 3 + e.seed) + 0.5 * Math.sin(r * 7 - t * 2); if (g < 0.1) continue;
    saPx(q, e.x + Math.cos(r) * e.w, e.y + Math.sin(r) * ry, g > 0.7 ? '#ffffff' : '#8a8a9c', k * (Math.sin(r) < 0 ? 0.5 : 0.9));
  }
  // the flames stand on that ring, the far ones drawn first: full-bellied, narrow at the foot, their tips licking in over her
  const L = [];
  for (let i = 0; i < 11; i++) { const r = (i + 0.7 * hash2(i, e.seed, 1211)) / 11 * Math.PI * 2; L.push([Math.sin(r), Math.cos(r), i]); }
  L.sort((a, b) => a[0] - b[0]);
  for (const [sn, cs, i] of L) {
    const side = cs < 0 ? -1 : 1, x0 = e.x + cs * e.w, y0 = e.y + sn * ry, fk = 0.75 + 0.25 * Math.sin(t * 9 + i * 1.9);
    const h = e.h * k * (0.35 + 0.5 * Math.abs(cs) + 0.25 * hash2(i, e.seed, 1212)) * fk, bw = 2.2 + 1.6 * hash2(i, e.seed, 1213);
    for (let j = 0; j <= h; j++) {
      const z = j / Math.max(1, h), belly = Math.pow(Math.sin(Math.PI * Math.pow(Math.max(0.02, z), 0.55)), 0.8) * (1 - z * 0.35);
      const x = x0 + side * 4 * Math.sin(z * Math.PI * 0.8) - side * 7 * z * z + Math.sin(t * 8 + i * 2 - z * 5) * 1.8 * z, wd = Math.max(0, Math.round(bw * belly * Math.min(1, 0.4 + k * 0.7)));
      for (let n = -wd; n <= wd; n++) saPx(q, x + n, y0 - j, wd > 0 && n === -side * wd && z < 0.85 ? '#ffffff' : z > 0.7 ? '#4a4a58' : '#1a1a22', (1 - z * 0.5) * k);
    }
  }
  saGlow(q, e.x, e.y - e.h * 0.4, e.w * 1.2, 0.08 * k);
  q.globalAlpha = 1;
};
// after (the sheet's last row): e: x, y (the floor), w (how wide it falls), h (how high the stones hang), hold (how long
// they hang), seed
FX_KINDS.saFallout = function (q, e, u, dt, t) {
  const o = 1 - smooth(clamp((u - 0.75) / 0.25, 0, 1));
  for (let i = 0; i < (e.n || 8); i++) {
    const hx = e.x + (hash2(i, e.seed, 1221) - 0.5) * e.w, top = e.y - e.h * (0.4 + 0.6 * hash2(i, e.seed, 1222)), sz = 1 + Math.floor(hash2(i, e.seed, 1223) * 2.4);
    const drop = Math.max(0, dt - e.hold * (0.6 + 0.4 * hash2(i, e.seed, 1224))), y = Math.min(e.y - sz, top + 140 * drop * drop + Math.sin(t * 3 + i) * (drop ? 0 : 1));
    const lying = y >= e.y - sz;
    for (let a = 0; a < sz + (lying ? 1 : 0); a++) for (let b = 0; b < sz; b++) saPx(q, hx + a, y + b, b === 0 ? '#9a9aac' : '#3a3a46', o);
    if (!lying && drop > 0) for (let j = 1; j < 4; j++) saPx(q, hx + (sz >> 1), y - j * 2, '#6a6a7c', o * (0.6 - j * 0.15));
  }
  // grit trickling down in thin lines, and the smoke over it thinning
  for (let i = 0; i < 7; i++) {
    const x = e.x + (hash2(i, e.seed, 1225) - 0.5) * e.w * 0.9, ph = (dt * 1.3 + hash2(i, e.seed, 1226)) % 1, y = e.y - e.h * 0.9 + ph * e.h * 0.9;
    saPx(q, x, y, '#a8a8bc', o * (1 - ph) * 0.75); saPx(q, x, y - 2, '#4a4a58', o * (1 - ph) * 0.5);
  }
  for (let i = 0; i < 4; i++) {
    const cx = e.x + (i - 1.5) * e.w * 0.32, cy = e.y - e.h - 4 - 6 * dt;
    for (let j = 0; j < 10; j++) { const an = j / 10 * Math.PI, r = 5 + 2 * hash2(i, j, 1227); saPx(q, cx + Math.cos(an) * r, cy - Math.sin(an) * r * 0.6, '#3a3a46', o * 0.5 * (1 - u)); }
  }
  q.globalAlpha = 1;
};
// ---------------------------------------------------------------- the world's clock while she holds it
// Stopped Second stops everyone but her (their poses held), and starts them again with a short rush to catch up; Second
// Hand runs them back to the moment before the first cut and holds them there for the second; Event Horizon makes them
// stutter. saTimeAt(a, t): the time the others are drawn at.
function saStopWin(a) { const B = a.blows; return B[0] ? { S0: a.t0 + 0.62, S1: B[0].L - 0.2 } : null; }
function saRewWin(a) { const B = a.blows; return B[1] ? { P: B[0].L - 0.02, R0: B[1].L - 0.62, R1: B[1].L - 0.30, H: B[1].L - 0.01 } : null; }
function saHorWin(a) { const f = a.blows.find(b => b.def.saFall); return f ? { H0: a.t0 + 1.5, H1: f.L - 0.7, col: f.L - 0.25, f } : null; }
function saTimeAt(a, t) {
  const m = a.move;
  if (m.saStop) { const W = saStopWin(a); if (W) { if (t >= W.S0 && t < W.S1) return W.S0; if (t >= W.S1 && t < W.S1 + 0.18) return t - (W.S1 - W.S0) * (1 - smooth((t - W.S1) / 0.18)); } }
  if (m.saRew) { const W = saRewWin(a); if (W) { if (t >= W.R0 && t < W.R1) return lerp(W.R0, W.P, (t - W.R0) / (W.R1 - W.R0)); if (t >= W.R1 && t < W.H) return W.P; } }
  if (a.id === 'saHorizon') { const W = saHorWin(a); if (W && t >= W.H0 && t < W.H1) return Math.floor(t * 12) / 12; }
  return t;
}

// ---------------------------------------------------------------- where she is, and what each move adds per frame
const SA_PLACE = {}, SA_AFTER = {};
const saTv = (V, u) => V.of(u) || u;
// Undertow: the fighter she pulls slides across to her, is held there for the cut and the palm, and is thrown home
const saPullFront = (V, a) => saTv(V, a.actor).x - 36;
SA_AFTER.saPull = function (V, a, t, v, p) {
  const tv = V.of(a.target); if (!tv || a.target.down) return;
  const b1 = a.blows[0], b2 = a.blows[1], s0 = a.t0 + 0.95, s1 = b1.L - 0.03, front = v.x - 36;
  let k = 0, hop = 0;
  if (t >= s0 && t < s1) k = Math.pow((t - s0) / (s1 - s0), 2);
  else if (t >= s1 && (!b2 || t < b2.L)) k = 1;
  else if (b2 && t >= b2.L && t < b2.L + 0.54) { const r = Math.max(0, (t - b2.L - 0.18) / 0.36);          // (2026-12-23: held on her palm for the moment in which the hit shows, then thrown)
    k = 1 - easeOut(r); hop = Math.sin(r * Math.PI) * 9; }
  if (k > 0 || hop) { tv.x = Math.round(lerp(a.target.x, front, k)); tv.lift = (tv.lift || 0) - Math.round(hop); }
  // the lens in her open hand, from the reach until the palm lands
  if (t > a.t0 + 0.25 && (!b2 || t < b2.L + 0.1)) {
    const G = saRig(p), dir = v.flip ? -1 : 1, h = { x: v.flip ? v.x - G.handL.x - 0.5 : v.x + G.handL.x, y: v.y + G.handL.y };
    Fx.kind('saPalmF', { x: Math.round(h.x + dir * 3), y: Math.round(h.y - 1), r: Math.round(clamp((t - a.t0 - 0.25) / 0.5, 0, 1) * 3), t0: t, life: 1 / 30 });
  }
};
// (v0.89.1, plan 43) Rift Fang and Void Spear were cast standing still: now her whole body goes into them. Each cut of
// the air at home is a step into it, sunk low, and back up out of it (the great one deeper); the spear's throw is a
// lunge after it. Only where she is drawn moves: when each hit lands doesn't change.
SA_PLACE.saRift = function (V, a, t, v, p) {
  const dir = v.flip ? -1 : 1;
  for (const b of a.blows) {
    const k1 = b.def.keys[1]; if (!k1) continue;
    const sw = b.L + k1[0] - k1[2], big = b.def.saRift === 'big', k = castBump(t, sw - 0.16, sw + (big ? 0.5 : 0.32), 0.12, big ? 0.3 : 0.2);
    if (k) { v.x += Math.round(dir * (big ? 12 : 7) * k); v.lift = (v.lift || 0) + Math.round((big ? 4 : 2) * k); }
  }
};
SA_PLACE.saSpear = function (V, a, t, v, p) {
  const b0 = a.blows[0]; if (!b0) return;
  const dir = v.flip ? -1 : 1, th = b0.L - 0.2, back = castBump(t, th - 0.5, th + 0.02, 0.4, 0.02), k = castBump(t, th - 0.02, th + 0.6, 0.06, 0.4);
  v.x += Math.round(dir * (12 * k - 4 * back)); v.lift = (v.lift || 0) + Math.round(3 * k);
};
// Void Spear: the orbs fly from her back up over her raised hand, wheel and melt into the spear; it's thrown, goes
// through, and at its far end bursts back into orbs that rake back through the target and home to her back
SA_AFTER.saSpear = function (V, a, t, v, p) {
  const B = a.blows, b0 = B[0]; if (!b0 || !v.saVoid) return;
  const dir = v.flip ? -1 : 1, tv = saTv(V, b0.tgt || a.target), over = { x: v.x - dir * 2, y: v.y - 54 }, aim = { x: tv.x, y: tv.y - 26 }, past = { x: tv.x + dir * 44, y: tv.y - 30 };
  const q0 = a.t0 + 0.6, q1 = a.t0 + 0.95, q2 = a.t0 + 1.3, th = b0.L - 0.2, sh = b0.L + 0.14, home = B[B.length - 1].L + 0.4, back = v.saVoid.back;
  if (t < q0 || t > home + 0.5) return;
  const O = [];
  for (let i = 0; i < 6; i++) {
    let x, y;
    if (t < q1) { const k = smooth((t - q0) / (q1 - q0)), an = i * TAU / 6 + k * 3; x = lerp(back.x, over.x, k) + Math.cos(an) * 12; y = lerp(back.y, over.y, k) + Math.sin(an) * 8 - Math.sin(k * Math.PI) * 10; }
    else if (t < q2) { const k = (t - q1) / (q2 - q1), an = i * TAU / 6 + t * 12, r = 12 * (1 - k); x = over.x + Math.cos(an) * r * 1.5; y = over.y + Math.sin(an) * r * 0.6; }
    else if (t < sh) { O.push(null); continue; }
    else {
      // each pair rakes back through on its blow, from past them to her back
      const bi = 1 + (i >> 1), b = B[bi] || B[B.length - 1], tA = sh, tB = b.L, tC = home;
      const off = (i % 2 ? 4 : -4);
      if (t < tB) { const k = clamp((t - tA) / Math.max(0.01, tB - tA - 0.1), 0, 1); x = lerp(past.x, past.x - dir * 6, k) + Math.cos(t * 9 + i) * 5; y = past.y + Math.sin(t * 9 + i) * 6 + off; if (t > tB - 0.1) { const k2 = (t - (tB - 0.1)) / 0.1; x = lerp(past.x - dir * 6, aim.x, k2); y = lerp(past.y + off, aim.y + off, k2); } }
      else { const k = smooth(clamp((t - tB) / (tC - tB), 0, 1)); x = lerp(aim.x, back.x, k); y = lerp(aim.y + off, back.y, k) - Math.sin(k * Math.PI) * 18; }
    }
    O.push({ x, y });
  }
  v.saVoid.orbs = O;
  // the spear: grown over her hand, held, thrown along the line to the target and on past them
  if (t >= q1 + 0.15 && t < sh) {
    let x, y, len = clamp((t - q1 - 0.15) / 0.3, 0, 1) * 58, ang = dir > 0 ? 0 : 180;
    if (t < th) { x = over.x - dir * 4; y = over.y + Math.sin(t * 6) * 1; if (t > th - 0.2) { x -= dir * 6 * (t - (th - 0.2)) / 0.2; } }
    else { const k = (t - th) / (sh - th), start = { x: v.x + dir * 18, y: v.y - 38 }, kk = k < 0.6 ? (k / 0.6) * 0.9 : 0.9 + (k - 0.6) / 0.4 * 0.1; x = lerp(start.x, past.x, kk); y = lerp(start.y, past.y, kk); ang = Math.atan2(past.y - start.y, past.x - start.x) / D2R; }
    Fx.kind('saSpearF', { x: Math.round(x), y: Math.round(y), len: Math.round(len), ang, vx: dir, t0: t, life: 1 / 30 });
  }
};
// Inversion: the target rises off the floor and hangs there, jolted higher by the blade from below; then thrown down
const SA_INV_H = 46;
function saInvLift(a, t) {
  const B = a.blows, b0 = B[0], b1 = B[1]; if (!b0 || !b1) return 0;
  const r0 = a.t0 + 0.7, r1 = a.t0 + 1.3, s0 = b1.L - 0.08;
  if (t < r0) return 0;
  let h = SA_INV_H * easeOut(clamp((t - r0) / (r1 - r0), 0, 1)) + Math.sin(t * 5) * 2 * clamp((t - r0) / 0.4, 0, 1);
  if (t > b0.L) h += 7 * Math.exp(-(t - b0.L) * 6) * Math.min(1, (t - b0.L) / 0.04);
  if (t >= s0 && t < b1.L) h *= 1 - Math.pow((t - s0) / 0.08, 2);
  else if (t >= b1.L) { const r = (t - b1.L) / 0.26; h = r < 1 ? Math.sin(r * Math.PI) * 4 : 0; }
  return h;
}
SA_AFTER.saInvert = function (V, a, t, v, p) {
  const tv = V.of(a.target); if (!tv || a.target.down) return;
  const h = saInvLift(a, t); if (h) tv.lift = (tv.lift || 0) - Math.round(h);
};
// Crushing Weight: each of them pressed down, trembling, as the weight builds; sunk on its blow, and up again
SA_AFTER.saCrush = function (V, a, t, v, p) {
  for (const b of a.blows) {
    const tv = b.tgt && V.of(b.tgt); if (!tv || b.tgt.down) continue;
    let d = 0;
    if (t > a.t0 + 1.5 && t < b.L) d = (Math.floor(t * 30) % 2) * clamp((t - a.t0 - 1.5) / 0.3, 0, 1);
    else if (t >= b.L && t < b.L + 0.3) d = Math.round(3 * (1 - easeOut((t - b.L) / 0.3)));
    if (d) tv.lift = (tv.lift || 0) + d;
  }
};
// Event Horizon: her orbs fly into the hole; the party is pulled at it (and hangs, shaking) until it collapses; the
// shards; then she's up at the hole for the cut, and home in a skip at the end
function saHoleAt(a) { return { x: Math.round((a.actor.x + 232) / 2), y: FIGHT_Y - 108 }; }
SA_PLACE.saHorizon = function (V, a, t, v, p) {
  const W = saHorWin(a); if (!W) return;
  const last = a.blows[a.blows.length - 1].L, H = saHoleAt(a);
  if (t >= W.f.L - 0.8 && t < last + 0.79) { v.x = H.x + 16; v.lift = -(a.actor.y - H.y) + 34 + Math.round(Math.sin(t * 4) * 1); }
};
SA_AFTER.saHorizon = function (V, a, t, v, p) {
  const W = saHorWin(a); if (!W) return;
  const H = saHoleAt(a), last = a.blows[a.blows.length - 1].L;
  if (v.saVoid) {
    const q0 = a.t0 + 0.9, q1 = a.t0 + 1.4;
    if (t > q0 && t < last + 0.8) v.saVoid.orbs = t < q1 ? [0, 1, 2, 3, 4, 5].map(i => { const k = smooth((t - q0) / (q1 - q0)), an = i * TAU / 6 + k * 5, b = v.saVoid.back; return { x: lerp(b.x, H.x, k) + Math.cos(an) * 16 * (1 - k), y: lerp(b.y, H.y, k) + Math.sin(an) * 10 * (1 - k) - Math.sin(k * Math.PI) * 20 }; }) : [null, null, null, null, null, null];
  }
  // the pull on each of them
  const p0 = a.t0 + 1.4, pk = t < p0 ? 0 : t < W.col ? smooth(clamp((t - p0) / 0.9, 0, 1)) : 1 - smooth(clamp((t - W.col) / 0.2, 0, 1));
  if (pk > 0) for (const u of V.F.living('hero')) {
    const hv = V.of(u); if (!hv) continue;
    const gap = H.x - u.x, sh = Math.floor(t * 24 + u.id) % 2 ? 1 : -1;
    hv.x = Math.round(u.x + Math.sign(gap) * Math.min(18, Math.abs(gap) * 0.14) * pk + sh * pk * 0.6);
    hv.lift = (hv.lift || 0) - Math.round((8 + Math.sin(t * 6 + u.id) * 2) * pk);
  }
  // the shards: each torn up from beyond its fighter, through them on its blow, and on into the hole
  for (const b of a.blows) {
    if (!b.def.saCycle || !b.tgt) continue;
    const i = b.def.saShard, tv = saTv(V, b.tgt), aim = { x: tv.x, y: tv.y - 24 };
    if (t < b.L - 0.32 || t > b.L + 0.3) continue;
    const away = Math.atan2(aim.y - H.y, aim.x - H.x) + (hash2(i, 3, 631) - 0.5) * 1.2, st = { x: aim.x + Math.cos(away) * 110, y: aim.y + Math.sin(away) * 60 };
    let x, y, ang, a2 = 1, sz = 1.4 + (i % 3 === 0 ? 0.5 : 0);
    if (t < b.L) { const k = (t - (b.L - 0.32)) / 0.32; x = lerp(st.x, aim.x, k); y = lerp(st.y, aim.y, k); ang = Math.atan2(aim.y - st.y, aim.x - st.x); }
    else { const k = Math.pow((t - b.L) / 0.3, 1.6); x = lerp(aim.x, H.x, k); y = lerp(aim.y, H.y, k) - Math.sin(k * Math.PI) * 14; ang = Math.atan2(H.y - aim.y, H.x - aim.x); a2 = 1 - k * 0.5; sz *= 1 - k * 0.6; }
    Fx.kind('saShardF', { x: Math.round(x), y: Math.round(y), ang, sz, a: a2, t0: t, life: 1 / 30 });
  }
};

// ---------------------------------------------------------------- one-off effects, set off on their moment
const SA_FX = {};

// Void Return: a held charge, then one travelling orb per guard. All spells
// share the same flight time, even when multiple bolts are airborne together.
SA_FX.saReturn = function (V, a, t, due, dir) {
  const first = a.blows[0];
  if (!first || a.done) return;
  const x0 = a.actor.x + dir * 15, y0 = a.actor.y - 29;
  const launch = first.L - SA_RETURN_FLIGHT, gather = a.t0 + 0.1;
  if (due('returnGather', gather)) {
    const back = V.of(a.actor)?.saVoid?.back || { x: a.actor.x - dir * 8, y: a.actor.y - 38 };
    const life = Math.min(0.7, (launch - gather) * 0.6);
    Fx.kind('saOrbFly', { x0: back.x, y0: back.y, x1: x0, y1: y0, t0: gather, life });
    Fx.kind('saReturnCharge', { x: x0, y: y0, t0: gather + life, life: launch - gather - life });
  }
  a.blows.forEach((b, i) => {
    const target = b.tgt || a.target, fire = b.L - SA_RETURN_FLIGHT;
    if (!target || target.down) return;
    const x1 = target.x, y1 = target.y - 24;
    if (due('returnShot' + i, fire)) {
      Fx.kind('saReturnShot', { x0, y0, x1, y1, t0: fire, life: SA_RETURN_FLIGHT });
      Fx.kind('saGlintF', { x: x0, y: y0, r: 6, t0: fire, life: 0.09 });
    }
    if (due('returnHit' + i, b.L)) {
      const quick = a.blows[i + 1] && a.blows[i + 1].L - b.L < 0.4;
      Fx.kind('saFlare', { x: x1, y: y1, t0: b.L, life: quick ? 0.18 : 0.38, s: quick ? 0.5 : 0.85 });
    }
  });
};
FX_KINDS.saReturnCharge = function (q, e, u, dt, t) {
  saOrbFx(q, e.x, e.y);
  const k = clamp(1 - (e.life - dt) / 0.32, 0, 1);
  if (k) saSparkReady(q, e.x, e.y, k);
};
FX_KINDS.saReturnShot = function (q, e, u) {
  const still = Settings.motion === 'reduced', arc = still ? 0 : 12;
  const x = lerp(e.x0, e.x1, u), y = lerp(e.y0, e.y1, u) - 4 * arc * u * (1 - u);
  // A bright leading edge stays visible across both the lit floor and the void.
  const tail = Math.max(0, u - (still ? 0.035 : 0.13)), tx = lerp(e.x0, e.x1, tail);
  const ty = lerp(e.y0, e.y1, tail) - 4 * arc * tail * (1 - tail);
  for (let j = -2; j <= 2; j++) saLn(q, tx, ty, x, y + j, Math.abs(j) === 2 ? '#c9c9e0' : '#090914', 0.85);
  q.globalAlpha = 1;
  saGlow(q, x, y, 13, 0.55);
  for (let j = -6; j <= 6; j++) {
    const w = Math.round(Math.sqrt(36 - j * j));
    q.fillStyle = '#10101a'; q.fillRect(Math.round(x) - w - 1, Math.round(y) + j, 2 * w + 3, 1);
    q.fillStyle = '#ffffff'; q.fillRect(Math.round(x) - w, Math.round(y) + j, 2 * w + 1, 1);
  }
  saOrbFx(q, x, y);
};
// her cut on a fighter, from angle a0 to a1 round their middle. (v0.89.1, plan 43, sheet C11) Never a crescent (the rule
// for her): a rip in the air along the cut's line, the sheet's white slit with torn smoke off its lips (saTear)
function saTearAt(S) {
  const P = an => ({ x: S.x + Math.cos(an * D2R) * S.r * 0.85 * S.dir, y: S.y - Math.sin(an * D2R) * S.r * 0.85 * 0.92 }), A = P(S.a0), B = P(S.a1);
  return Fx.kind('saTear', { x0: Math.round(A.x), y0: Math.round(A.y), x1: Math.round(B.x), y1: Math.round(B.y), w: Math.max(2, S.w * 0.45), t0: S.t0, life: (S.life || 0.24) + 0.18 });
}
const saCres = (V, a, b, o = {}) => { const tv = saTv(V, b.tgt || a.target); saTearAt(Object.assign({ x: tv.x, y: tv.y - 26, dir: V.dirOf(a.actor), t0: b.L - 0.03, a0: 120, a1: -40, r: 34, w: 7, life: 0.24 }, o)); };
// (v0.89.1, plan 43, sheet C11) the gather round her before a big one, and what's left after a heavy strike
const saGatherAt = (V, a, at, peak, end, o = {}) => { const v = saTv(V, a.actor); Fx.kind('saGather', Object.assign({ x: v.x, y: a.actor.y + 1, w: 26, h: 40, peak, seed: Math.round(at * 30) % 89, t0: at, life: end - at }, o)); };
const saFall = (x, y, at, s = 1) => Fx.kind('saFallout', { x, y: y + 1, w: Math.round(44 * s), h: Math.round(46 * s), n: Math.round(7 * s) + 2, hold: 0.22, seed: Math.round(x + at * 30) % 97, t0: at + 0.06, life: 1.5 });
const saHitSpark = (V, a, b, x, y, n = 10) => Fx.sparks({ x, y, dx: V.dirOf(a.actor), dy: -0.4, n, speed: 150, t0: b.L, tones: ['#ffffff', '#c8c8d8', '#4a4a58'] });
// a skip: torn air where she was and where she is now, and the two clicks
function saSkipFx(V, a, t, due, key, at, out) {
  if (!due(key, at)) return;
  const home = { x: a.actor.x, y: a.actor.y }, st = V.strikeAt(a);
  for (const P of [home, st]) Fx.kind('saGlitch', { x: P.x, y: P.y - 26, t0: at, life: 0.34, seed: Math.round(P.x) % 97 });
  Sfx.play('saSkip', at - t);
  V.lights.push({ x: (out ? home : st).x, y: st.y - 26, r: 34, col: [235, 235, 250], a: 0.25, t0: at, life: 0.2 });
}
const saSkipMove = (V, a, t, due) => {
  saSkipFx(V, a, t, due, 'skipIn', a.t0 + 0.61);
  const B = a.blows; if (B.length) saSkipFx(V, a, t, due, 'skipOut', B[B.length - 1].L + 0.49, true);
};
SA_FX.saFang = SA_FX.saFang2 = function (V, a, t, due, dir) { saSkipMove(V, a, t, due); };
function saRiftAt(d, cx, cy, dir) { return d.saRift === 'high' ? { x: cx - dir * 18, y: cy - 30, ang: 140, len: 22, wid: 5 } : d.saRift === 'low' ? { x: cx + dir * 22, y: cy + 14, ang: 60, len: 22, wid: 5 } : { x: cx, y: cy - 58, ang: 0, len: 46, wid: 9 }; }
SA_FX.saRift = function (V, a, t, due, dir) {
  const av = saTv(V, a.actor);
  a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    const d = b.def, tv = saTv(V, b.tgt || a.target), cx = tv.x, cy = tv.y - 26, big = d.saRift === 'big';
    const swing = b.L + d.keys[1][0] - d.keys[1][2];
    // her own rift, where her blade goes into the air in front of her
    if (big && due('gat' + i, swing - 0.5)) saGatherAt(V, a, swing - 0.5, swing - 0.05, b.L + 0.2, { w: 22, h: 34 });
    if (due('own' + i, swing)) {
      Fx.kind('saRift', { x: av.x + dir * 24, y: av.y - (big ? 30 : 32), ang: big ? 90 : d.saRift === 'high' ? 60 : 120, len: big ? 30 : 18, wid: big ? 6 : 4, t0: swing, life: big ? 0.7 : 0.42 });
      Sfx.play('rvSnap', swing - t);
    }
    // the rift by them: above in front of them, behind them low, or right over them
    const R = saRiftAt(d, cx, cy, dir);
    const stabs = big ? [{ at: b.L - 0.02, ang: 70, len: 40 }, { at: b.L - 0.02, ang: 110, len: 40 }] : [{ at: b.L - 0.02, ang: Math.atan2(cy - R.y, cx - R.x) / D2R, len: Math.hypot(cx - R.x, cy - R.y) + 4 }];
    if (due('rift' + i, b.L - 0.36)) { Fx.kind('saRift', Object.assign({ t0: b.L - 0.36, life: 0.66, stabs }, R)); Sfx.play('rvZap', b.L - 0.36 - t); V.lights.push({ x: R.x, y: R.y, r: 30, col: [230, 230, 245], a: 0.25, t0: b.L - 0.36, life: 0.6 }); }
    if (due('hit' + i, b.L)) {
      if (big) {
        saCres(V, a, b, { a0: 150, a1: -60, r: 40, w: 9, t0: b.L - 0.02 }); saCres(V, a, b, { a0: 30, a1: 240, r: 40, w: 9, t0: b.L });
        Fx.kind('saFlare', { x: cx, y: cy, t0: b.L, life: 0.6, s: 1.4 }); Fx.ring({ x: cx, y: tv.y, t0: b.L, r0: 6, r1: 56, life: 0.45, tones: SA_RT }); saFall(cx, tv.y, b.L, 1.1);
        V.lights.push({ x: cx, y: cy, r: 90, col: [240, 240, 255], a: 0.5, t0: b.L, life: 0.3 }); V.shake = { t0: b.L, amp: 5, down: true, len: 0.35 }; Sfx.play('rvBoom', b.L - t);
      } else saCres(V, a, b, d.saRift === 'low' ? { a0: -150, a1: 60 } : { a0: 130, a1: -50 });
      saHitSpark(V, a, b, cx, cy, big ? 22 : 10);
    }
  });
};
SA_FX.saPull = function (V, a, t, due, dir) {
  const av = saTv(V, a.actor), tx = a.target.x, ty = a.target.y, b1 = a.blows[0], b2 = a.blows[1], front = saPullFront(V, a);
  if (due('hum', a.t0 + 0.3)) { Sfx.play('rvIgnite', a.t0 + 0.3 - t); saGatherAt(V, a, a.t0 + 0.3, a.t0 + 0.95, b1 ? b1.L : a.t0 + 1.3, { w: 22, h: 30 }); }
  for (const k of [0.42, 0.66, 0.9]) if (due('rg' + k, a.t0 + k)) Fx.ring({ x: tx, y: ty - 24, t0: a.t0 + k, r0: 34, r1: 3, ry: 0.85, life: 0.4, tones: SA_RT });
  if (due('warp', a.t0 + 0.45)) Fx.kind('saWarp', { x0: av.x + dir * 18, y0: av.y - 26, x1: tx, y1: ty - 24, t0: a.t0 + 0.45, life: b1.L - a.t0 - 0.45 });
  if (due('yank', a.t0 + 0.95)) { Sfx.play('rvDash', a.t0 + 0.95 - t); Fx.dust({ x: tx, y: ty, dir: -dir, n: 6, t0: a.t0 + 0.95 }); V.shake = { t0: a.t0 + 0.95, amp: 2, len: 0.2 }; }
  if (b1 && due('h1', b1.L)) { saTearAt({ x: front, y: ty - 26, dir, t0: b1.L - 0.03, a0: 120, a1: -40, r: 34, w: 7, life: 0.24 }); saHitSpark(V, a, b1, front, ty - 26); Fx.dust({ x: front, y: ty, dir, n: 5, t0: b1.L }); }
  if (b2 && due('h2', b2.L)) {
    Fx.kind('saFlare', { x: front, y: ty - 24, t0: b2.L, life: 0.6, s: 1.3 }); saFall(front, ty, b2.L);
    Fx.ring({ x: front, y: ty - 24, t0: b2.L, r0: 4, r1: 60, ry: 0.85, life: 0.45, tones: SA_RT }); Fx.ring({ x: front, y: ty, t0: b2.L, r0: 6, r1: 70, life: 0.5, tones: SA_RT });
    Fx.kind('saWarp', { x0: front, y0: ty - 24, x1: tx - dir * 30, y1: ty - 24, out: true, t0: b2.L, life: 0.4 });
    Fx.dust({ x: front, y: ty, dir: -1, n: 7, t0: b2.L }); Fx.dust({ x: front, y: ty, dir: 1, n: 7, t0: b2.L });
    V.lights.push({ x: front, y: ty - 24, r: 80, col: [240, 240, 255], a: 0.45, t0: b2.L, life: 0.25 }); V.shake = { t0: b2.L, amp: 5, len: 0.3 }; Sfx.play('rvBoom', b2.L - t);
  }
};
SA_FX.saSpear = function (V, a, t, due, dir) {
  const B = a.blows, b0 = B[0]; if (!b0) return;
  const tv = saTv(V, b0.tgt || a.target), cx = tv.x, cy = tv.y - 26;
  if (due('gather', a.t0 + 0.6)) { Sfx.play('rvIgnite', a.t0 + 0.6 - t); saGatherAt(V, a, a.t0 + 0.6, a.t0 + 1.1, b0.L - 0.1); }
  if (due('melt', a.t0 + 1.0)) { Sfx.play('rvSnap', a.t0 + 1.0 - t); V.lights.push({ follow: V.of(a.actor), r: 50, col: [235, 235, 250], a: 0.3, t0: a.t0 + 1.0, life: 0.5, grow: true }); }
  if (due('throw', b0.L - 0.2)) Sfx.play('rvThrust', b0.L - 0.2 - t);
  if (due('h0', b0.L)) { Fx.kind('saFlare', { x: cx, y: cy, t0: b0.L, life: 0.6, s: 1.3 }); saFall(cx, tv.y, b0.L); Fx.ring({ x: cx, y: cy, t0: b0.L, r0: 4, r1: 44, ry: 0.85, life: 0.4, tones: SA_RT }); saHitSpark(V, a, b0, cx, cy, 18); V.shake = { t0: b0.L, amp: 5, len: 0.3 }; Sfx.play('rvHeavy', b0.L - t); V.lights.push({ x: cx, y: cy, r: 70, col: [240, 240, 255], a: 0.45, t0: b0.L, life: 0.25 }); }
  if (due('burst', b0.L + 0.14)) { const px = cx + dir * 44; Fx.ring({ x: px, y: cy - 4, t0: b0.L + 0.14, r0: 3, r1: 26, ry: 0.85, life: 0.3, tones: SA_RT }); Fx.sparks({ x: px, y: cy - 4, dx: 0, dy: -0.3, n: 14, speed: 120, t0: b0.L + 0.14, tones: ['#ffffff', '#8a8a9c', '#14141c'] }); Sfx.play('rvSnap', b0.L + 0.14 - t); }
  B.slice(1).forEach((b, i) => { if (due('r' + i, b.L)) { saCres(V, a, b, { a0: 170 + i * 40, a1: -10 + i * 40, r: 22, w: 5, life: 0.18 }); saHitSpark(V, a, b, cx, cy, 6); Sfx.play('rvSwish', b.L - t); } });
};
// Stopped Second: the click, the stop (a grey wave out from her, the clock); three cuts left hanging in the still air;
// time starts as she puts her blades away, and they land one after another
const SA_HANG = [
  { at: -1.4, a0: 75, a1: -125 },          // the near blade, falling
  { at: -0.85, a0: -70, a1: 130 },          // the far blade, rising
  { at: -0.6, line: true },          // both, straight through
];
SA_FX.saStop = function (V, a, t, due, dir) {
  const B = a.blows, W = saStopWin(a); if (!W) return;
  const av = saTv(V, a.actor), tx = a.target.x, ty = a.target.y, cx = tx, cy = ty - 26, mid = { x: Math.round((a.actor.x + tx) / 2), y: FIGHT_Y - 112 };
  if (due('gat', a.t0 + 0.15)) saGatherAt(V, a, a.t0 + 0.15, a.t0 + 0.55, a.t0 + 0.9, { w: 20, h: 30 });
  if (due('click', a.t0 + 0.55)) { Sfx.play('rvSnap', a.t0 + 0.55 - t); Fx.star({ x: av.x - dir * 2, y: av.y - 36, t0: a.t0 + 0.55, size: 7, life: 0.14 }); }
  if (due('stop', W.S0)) {
    Sfx.play('saStop', W.S0 - t);
    Fx.ring({ x: av.x, y: av.y - 26, t0: W.S0, r0: 4, r1: 340, ry: 0.7, life: 0.55, tones: SA_RT });
    Fx.kind('saClock', { x: mid.x, y: mid.y, r: 30, mode: 'stop', res: W.S1, t0: W.S0, life: W.S1 - W.S0 + 0.4 });
    V.lights.push({ x: av.x, y: av.y - 26, r: 70, col: [240, 240, 255], a: 0.35, t0: W.S0, life: 0.3 });
  }
  for (let i = 0; i < 3; i++) if (due('tick' + i, W.S0 + 0.12 * (i + 1))) Sfx.play('saTick', W.S0 + 0.12 * (i + 1) - t);
  SA_HANG.forEach((h, i) => {
    const b = B.find(q => q.def.saHang === i); if (!b) return;
    const at = B[0].L + h.at;
    if (due('hang' + i, at)) {
      const o = h.line ? { line: [cx + 30, cy - 4, cx - 32, cy + 3] } : { a0: h.a0, a1: h.a1, sx: -dir, r: 26 };
      Fx.kind('saHangF', Object.assign({ cx, cy, res: W.S1, hit: b.L, lead: i ? 0.2 : 0.38, t0: at, life: b.L - at + 0.1 }, o));
      Sfx.play('saHang', at - t);
    }
    if (due('land' + i, b.L)) {
      Fx.kind('saFlare', { x: cx, y: cy, t0: b.L, life: 0.5 }); saHitSpark(V, a, b, cx, cy, i === 2 ? 20 : 10);
      V.lights.push({ x: cx, y: cy, r: i === 2 ? 80 : 46, col: [240, 240, 255], a: 0.4, t0: b.L, life: 0.2 });
      if (i === 2) { saFall(cx, ty, b.L); Fx.ring({ x: cx, y: cy, t0: b.L, r0: 4, r1: 50, ry: 0.85, life: 0.4, tones: SA_RT }); V.shake = { t0: b.L, amp: 5, len: 0.3 }; Sfx.play('rvHeavy', b.L - t); }
      else V.shake = { t0: b.L, amp: 2, len: 0.12 };
    }
  });
  if (due('go', W.S1)) { Sfx.play('saGo', W.S1 - t); Fx.ring({ x: av.x, y: av.y - 26, t0: W.S1, r0: 300, r1: 6, ry: 0.7, life: 0.3, tones: SA_RT }); }
  if (B.length) saSkipFx(V, a, t, due, 'skipOut', B[B.length - 1].L + 0.49, true);
};
// Second Hand: the cut; the clock spun back, her blade going back up the way it came and them with it; held; the same
// cut again, and two quick ones after
SA_FX.saRewind = function (V, a, t, due, dir) {
  saSkipMove(V, a, t, due);
  const B = a.blows, W = saRewWin(a); if (!W) return;
  const tx = a.target.x, ty = a.target.y, cy = ty - 26;
  if (due('rew', W.R0)) {
    Sfx.play('saRew', W.R0 - t);
    Fx.kind('saClock', { x: tx + (a.actor.x > tx ? 22 : -22), y: ty - 78, r: 16, mode: 'rew', t0: W.R0, life: W.R1 - W.R0 + 0.2 });
  }
  if (due('held', W.R1)) Sfx.play('saTick', W.R1 - t);
  if (B[1] && due('again', B[1].L)) { Fx.kind('saFlare', { x: tx, y: cy, t0: B[1].L, life: 0.45 }); saHitSpark(V, a, B[1], tx, cy, 10); Sfx.play('rvSnap', B[1].L - t); }
  if (B[3] && due('last', B[3].L)) { Fx.kind('saFlare', { x: tx, y: cy, t0: B[3].L, life: 0.6 }); saFall(tx, ty, B[3].L, 0.8); Fx.ring({ x: tx, y: cy, t0: B[3].L, r0: 4, r1: 46, ry: 0.85, life: 0.4, tones: SA_RT }); saHitSpark(V, a, B[3], tx, cy, 16); V.shake = { t0: B[3].L, amp: 4, len: 0.25 }; }
};
// Inversion: streaks and stones rising round them as they fall upward; a rift in the floor under them, her blade up
// out of it; then the slam: cracks, a ring, dust, the stones thrown down with them
SA_FX.saInvert = function (V, a, t, due, dir) {
  const B = a.blows, b0 = B[0], b1 = B[1]; if (!b0 || !b1) return;
  const av = saTv(V, a.actor), tx = a.target.x, ty = a.target.y;
  if (due('up', a.t0 + 0.62)) {
    Sfx.play('rvIgnite', a.t0 + 0.62 - t);
    Fx.kind('saRise', { x: tx, y: ty, t0: a.t0 + 0.62, life: b1.L - 0.1 - a.t0 - 0.62, seed: 3 });
    Fx.kind('saDebris', { x: tx, y: ty, w: 56, h: 52, n: 14, peak: a.t0 + 1.35, slam: b1.L - 0.07, t0: a.t0 + 0.7, life: b1.L - a.t0 + 0.2, seed: 5 });
    Fx.ring({ x: tx, y: ty, t0: a.t0 + 0.7, r0: 30, r1: 4, life: 0.5, tones: SA_RT });
    Fx.dust({ x: tx, y: ty, dir: -1, n: 4, t0: a.t0 + 0.7 }); Fx.dust({ x: tx, y: ty, dir: 1, n: 4, t0: a.t0 + 0.7 });
  }
  const sw = b0.L - 0.1, lift = SA_INV_H + 4;
  if (due('own', sw)) { Fx.kind('saRift', { x: av.x + dir * 18, y: av.y + 1, ang: 0, len: 18, wid: 3, t0: sw, life: 0.42 }); Sfx.play('rvSnap', sw - t); }
  if (due('rift', b0.L - 0.32)) { Fx.kind('saRift', { x: tx, y: ty + 1, ang: 0, len: 30, wid: 4, t0: b0.L - 0.32, life: 0.62, stabs: [{ at: b0.L - 0.02, ang: -90, len: 26 + lift }] }); Sfx.play('rvZap', b0.L - 0.32 - t); V.lights.push({ x: tx, y: ty, r: 30, col: [230, 230, 245], a: 0.25, t0: b0.L - 0.32, life: 0.5 }); }
  if (due('h0', b0.L)) { const y = ty - 26 - lift; Fx.kind('saFlare', { x: tx, y, t0: b0.L, life: 0.5 }); Fx.sparks({ x: tx, y, dx: 0, dy: -1, n: 12, speed: 150, t0: b0.L, tones: ['#ffffff', '#c8c8d8', '#4a4a58'] }); }
  if (due('down', b1.L - 0.35)) Sfx.play('rvDash', b1.L - 0.35 - t);
  if (due('slam', b1.L)) {
    Sfx.play('rvBoom', b1.L - t); Sfx.play('saWeight', b1.L - t);
    Fx.kind('saCrack', { x: tx, y: ty, r: 44, n: 9, t0: b1.L, life: 1.0, seed: 7 });
    Fx.ring({ x: tx, y: ty, t0: b1.L, r0: 6, r1: 70, life: 0.45, tones: SA_RT }); Fx.kind('saFlare', { x: tx, y: ty - 20, t0: b1.L, life: 0.5, s: 1.3 }); saFall(tx, ty, b1.L + 0.1, 1.2);
    Fx.dust({ x: tx, y: ty, dir: -1, n: 9, t0: b1.L }); Fx.dust({ x: tx, y: ty, dir: 1, n: 9, t0: b1.L });
    V.lights.push({ x: tx, y: ty - 10, r: 80, col: [240, 240, 255], a: 0.45, t0: b1.L, life: 0.25 }); V.shake = { t0: b1.L, amp: 6, down: true, len: 0.4 };
  }
};
// Crushing Weight: the stones round each of them rise; the weight pours down on each in a column; then slams, in turn
SA_FX.saCrush = function (V, a, t, due, dir) {
  if (due('lift', a.t0 + 0.45)) { saGatherAt(V, a, a.t0 + 0.3, a.t0 + 1.4, a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 2, { w: 28, h: 44 }); Sfx.play('rvIgnite', a.t0 + 0.45 - t); Sfx.play('saWeight', a.t0 + 1.5 - t); }
  a.blows.forEach((b, i) => {
    const u = b.tgt; if (!u) return;
    const tx = u.x, ty = u.y;
    if (due('deb' + i, a.t0 + 0.5)) {
      Fx.kind('saDebris', { x: tx, y: ty, w: 44, h: 36, n: 9, peak: a.t0 + 1.6, slam: b.L - 0.07, t0: a.t0 + 0.5, life: b.L - a.t0 + 0.2, seed: 11 + i });
      Fx.kind('saPress', { x: tx, y: ty, t0: a.t0 + 1.4, life: b.L - a.t0 - 1.4, seed: 13 + i });
    }
    if (due('hit' + i, b.L)) {
      Fx.kind('saCrack', { x: tx, y: ty, r: 26, n: 6, t0: b.L, life: 0.8, seed: 17 + i });
      Fx.kind('saFlare', { x: tx, y: ty - 8, t0: b.L, life: 0.45, s: 0.9 });          // (v0.89.1, plan 43: the weight lands as her void strike)
      Fx.ring({ x: tx, y: ty, t0: b.L, r0: 4, r1: 40, life: 0.35, tones: SA_RT });
      Fx.dust({ x: tx, y: ty, dir: -1, n: 5, t0: b.L }); Fx.dust({ x: tx, y: ty, dir: 1, n: 5, t0: b.L });
      V.shake = { t0: b.L, amp: i === a.blows.length - 1 ? 5 : 3, down: true, len: 0.2 };
    }
  });
};
// Event Horizon: the light goes; the hole opens; the shards; she skips up to it; the cut, the collapse, the burst; each
// of them struck by it; a skip home
SA_FX.saHorizon = function (V, a, t, due, dir) {
  const W = saHorWin(a); if (!W) return;
  const H = saHoleAt(a), last = a.blows[a.blows.length - 1].L, f0 = W.f, cut = f0.L - 0.4;
  if (due('dim', a.t0 + 0.4)) { Sfx.play('rvIgnite', a.t0 + 0.4 - t); saGatherAt(V, a, a.t0 + 0.2, a.t0 + 1.1, a.t0 + 1.6, { w: 30, h: 56 }); }
  if (due('hole', a.t0 + 1.2)) { Fx.kind('saHole', { x: H.x, y: H.y, r: 19, cut, col: W.col, t0: a.t0 + 1.2, life: W.col - a.t0 - 1.2 + 0.6 }); Sfx.play('saHole', a.t0 + 1.2 - t); Sfx.play('saHole', a.t0 + 3.4 - t); }
  if (due('slow', W.H0)) Sfx.play('saStop', W.H0 - t);
  a.blows.forEach((b, i) => {
    if (b.def.saCycle && due('sh' + i, b.L)) { const tv = saTv(V, b.tgt); Fx.kind('saFlare', { x: tv.x, y: tv.y - 24, t0: b.L, life: 0.35 }); saHitSpark(V, a, b, tv.x, tv.y - 24, 6); }
    if (b.def.saFall && due('fall' + i, b.L)) {
      const tv = saTv(V, b.tgt);
      Fx.kind('saRay', { x0: H.x, y0: H.y, x1: tv.x, y1: tv.y - 24, t0: b.L - 0.04, life: 0.22 });
      Fx.kind('saFlare', { x: tv.x, y: tv.y - 24, t0: b.L, life: 0.6 }); saHitSpark(V, a, b, tv.x, tv.y - 24, 14); saFall(tv.x, tv.y, b.L, 0.8);
      Fx.dust({ x: tv.x, y: tv.y, dir: -1, n: 5, t0: b.L }); Fx.dust({ x: tv.x, y: tv.y, dir: 1, n: 5, t0: b.L });
      Sfx.play('rvSnap', b.L - t);
    }
  });
  // up to it
  if (due('upTo', f0.L - 0.8)) { const st = { x: a.actor.x, y: a.actor.y - 26 }; Fx.kind('saGlitch', { x: st.x, y: st.y, t0: f0.L - 0.8, life: 0.34, seed: 21 }); Fx.kind('saGlitch', { x: H.x + 16, y: H.y + 8, t0: f0.L - 0.8, life: 0.34, seed: 22 }); Sfx.play('saSkip', f0.L - 0.8 - t); }
  if (due('cut', cut)) { Sfx.play('rvThunder', cut - t); V.lights.push({ x: H.x, y: H.y, r: 120, col: [245, 245, 255], a: 0.5, t0: cut, life: 0.2 }); }
  if (due('burst', W.col + 0.12)) { const at = W.col + 0.12; Sfx.play('rvBoom', at - t); V.lights.push({ x: H.x, y: H.y, r: 260, col: [245, 245, 255], a: 0.7, t0: at, life: 0.4 }); V.shake = { t0: at, amp: 8, down: true, len: 0.6 }; }
  if (due('home', last + 0.79)) { Fx.kind('saGlitch', { x: H.x + 16, y: H.y + 8, t0: last + 0.79, life: 0.34, seed: 23 }); Fx.kind('saGlitch', { x: a.actor.x, y: a.actor.y - 26, t0: last + 0.79, life: 0.34, seed: 24 }); Sfx.play('saSkip', last + 0.79 - t); }
};

// ---------------------------------------------------------------- the screen while she holds time
// Stopped Second: the colour drains out of the world (she's already black and white). Second Hand: grey too, with tape
// lines rolling up it and a run-back mark in the corner.
function saGrey(g, k) {
  g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = k; g.fillStyle = '#808080'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.22 * k; g.fillStyle = '#9ea2b6'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore();
}
function saTape(g, k, t) {
  saGrey(g, 0.75 * k);
  g.save(); g.globalAlpha = 0.16 * k; g.fillStyle = '#000000';
  for (let y = 0; y < AH; y += 2) g.fillRect(0, y, AW, 1);
  for (let i = 0; i < 2; i++) {
    const y = ((-t * 300 + i * 190) % AH + AH) % AH, f = Math.floor(t * 30);
    g.globalAlpha = 0.35 * k; g.fillStyle = '#ffffff';
    for (let x = 0; x < AW; x += 3) if (hash2(x, f + i * 7, 641) < 0.4) g.fillRect(x, Math.round(y + hash2(x, f, 642) * 5), 2, 1);
  }
  // the run-back mark: two white arrowheads, top left
  g.globalAlpha = k; g.fillStyle = '#ffffff';
  for (const ox of [18, 27]) for (let r = 0; r < 9; r++) { const w = 9 - Math.abs(r - 4) * 2; g.fillRect(ox + 9 - w, 16 + r, w, 1); }
  g.restore();
}

// The same glint gathers on the source of each hit. Follow the planned contact
// time, including retimed blows, so a rapid sequence reads one hit at a time.
function saSparkReady(q, x, y, k) {
  const r = Settings.motion === 'reduced' ? 5 : Math.round(3 + 4 * k);
  q.save();
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    for (const z of [-1, 1]) saLn(q, x - dx * r + dy * z, y - dy * r + dx * z,
      x + dx * r + dy * z, y + dy * r + dx * z, '#101724', 0.35 + k * 0.4);
  }
  FX_KINDS.saGlintF(q, { x, y, r });
  saGlow(q, x, y, 10, k * 0.65);
  q.restore();
}
FX_KINDS.saReadyF = function (q, e, u, dt, t) {
  if (t < e.hit) saSparkReady(q, e.x, e.y, e.k);
};
function saAnticipate(V, a, t, v, p) {
  const i = a.blows.findIndex(b => b.L > t && b.input === 'guard' && !b.tgt?.down);
  if (i < 0) return;
  const b = a.blows[i], d = b.def, left = b.L - t;
  const lead = Math.min(d.shock ? 0.46 : 0.36, i ? (b.L - a.blows[i - 1].L) * 0.86 : Infinity);
  if (left > lead || d.saHang != null) return;
  let pt;
  if (d.saRift) {
    const tv = saTv(V, b.tgt || a.target);
    pt = saRiftAt(d, tv.x, tv.y - 26, V.dirOf(a.actor));
  } else if (d.saCleave != null) {
    const S = saBladeAt(V, a, t);
    if (S) pt = S.beam != null ? { x: S.bx, y: S.by - 85 } :
      { x: S.x + Math.cos(S.ang * D2R) * 24, y: S.y + Math.sin(S.ang * D2R) * 24 };
  } else if (a.id === 'saPend' && saPendAt(a)) pt = saPendTip(saPendAt(a), t);
  else if (d.saCount || d.saStrike) pt = { x: a.target.x, y: a.target.y - 66 };
  else if (a.id === 'saFang' || a.id === 'saFang2' || a.id === 'saRewind' ||
           d.saTap || d.saPass || (a.id === 'saPull' && !d.saPush)) {
    pt = saAt(v, ART.sableGC.edge(p, d.smear)[1]);
  }
  if (!pt) pt = saAt(v, saRig(p).hand);
  Fx.kind('saReadyF', { x: pt.x, y: pt.y, k: 1 - left / lead, hit: b.L, t0: t, life: 1 / 60 });
}

// ---------------------------------------------------------------- hooking it in
{
  const st1 = ART.sableGC.state;
  ART.sableGC.state = function (v, p, t, a) {
    const mine = a && a.actor === v.u && MOVES[a.id] && MOVES[a.id].who === 'sable' ? a : null;
    if (mine && SA_PLACE[a.id]) SA_PLACE[a.id](View, mine, t, v, p);
    // (a skip: her flame starts again where she is, instead of being drawn out from where she was)
    if (v.saWasX !== undefined && Math.abs(v.x - v.saWasX) > 20 && v.saH) v.saH.length = 0;
    v.saWasX = v.x;
    st1.call(this, v, p, t, a);
    if (mine && SA_AFTER[a.id]) SA_AFTER[a.id](View, mine, t, v, p);
    if (mine && mine.id !== 'saReturn' && !mine.done && !mine.saFrozen) saAnticipate(View, mine, t, v, p);
  };
  ART.sableGC.actFx = function (V, a, t, due, dir) { if (SA_FX[a.id]) SA_FX[a.id](V, a, t, due, dir); };
  // Event Horizon: the light goes as the hole opens, and comes back after it bursts
  ART.sableGC.cineDark = function (V, a, t) {
    if (a.id !== 'saHorizon') return 0;
    const q = t - a.t0, endL = a.blows[a.blows.length - 1].L - a.t0;
    return 0.72 * smooth(clamp((q - 0.5) / 0.6, 0, 1)) * (1 - smooth(clamp((q - endL - 0.3) / 0.6, 0, 1)));
  };
  // (no afterimages when she skips, walks through stopped time or is carried by a path of her own)
  let gh = true;
  Object.defineProperty(ART.sableGC, 'ghosts', { configurable: true, get() { const A = View.F && View.F.act, m = A && A.move; return gh && !(m && (m.saPath || m.saSkip)); }, set(x) { gh = x; } });
  // Undertow: its hits land where she dragged them to; Inversion's first, where they hang
  const c0 = View.contactAt;
  View.contactAt = function (a) {
    if (a.move && a.move.saAt && a.id === 'saPull') { const A = this.artOf(a.target); return { x: saPullFront(this, a) + 4, y: a.target.y - (A.hitY || 25) }; }
    if (a.id === 'saInvert' && this.F) { const c = c0.call(this, a); return { x: c.x, y: c.y - Math.round(saInvLift(a, this.F.t)) }; }
    return c0.call(this, a);
  };
  // the others drawn at her clock
  const pf0 = View.poseOf;
  View.poseOf = function (v, t) {
    const a = this.F && this.F.act;
    if (a && a.move && a.move.who === 'sable' && v.u !== a.actor) { const T = saTimeAt(a, t); if (T !== t) return pf0.call(this, v, T); }
    return pf0.call(this, v, t);
  };
  // the grey of stopped time, and the run-back's tape
  const im0 = View.drawImpact;
  View.drawImpact = function (g, t) {
    im0.call(this, g, t);
    const a = this.F && this.F.act; if (!a || !a.move || a.move.who !== 'sable') return;
    if (a.move.saStop) { const W = saStopWin(a); if (W) { const k = smooth(clamp((t - W.S0) / 0.12, 0, 1)) * (1 - smooth(clamp((t - W.S1) / 0.15, 0, 1))); if (k > 0) saGrey(g, k); } }
    if (a.move.saRew) { const W = saRewWin(a); if (W) { const k = smooth(clamp((t - W.R0 + 0.04) / 0.06, 0, 1)) * (1 - smooth(clamp((t - W.R1) / 0.08, 0, 1))); if (k > 0) saTape(g, k, t); } }
  };
}

// ---------------------------------------------------------------- Hour Lock (the user's design, 2026-12-07)
{
  const P = SA_POSES, at = { adv: 1 };
  const add = (n, o) => { P[n] = Object.assign({}, CAST_BASE, { fl: 1, face: 0, gls: 0, noFar: 0 }, o); };
  // the far hand stuck up, fingers ready (its blade let go into the void while the hand is busy), and the snap
  add('snapUp', { ff: 7, fb: -7, drop: 2, lean: -2, tip: -6, rEx: 3, rEy: -16, rHx: 6, rHy: -12, wa: 96, lEx: 3, lEy: -27, lHx: 4, lHy: -38, wb: -90, noFar: 1 });
  add('snap', { ff: 7, fb: -7, drop: 3, lean: 0, tip: -2, rEx: 3, rEy: -16, rHx: 6, rHy: -12, wa: 96, lEx: 4, lEy: -26, lHx: 7, lHy: -35, wb: -90, noFar: 1 });
  // the cut in the pass (half through them), carried on out past them; then turned back to them, behind
  add('passCut', Object.assign({}, P.n1, { bk: 0.5 }));
  add('passF', Object.assign({}, P.n1F, { bk: 1 }));
  add('passHold', Object.assign({}, P.ready, at, { bk: 1, fl: 0 }));
  // calling the orbs through them: the far hand open, drawn in, open again
  add('passCall', Object.assign({}, P.reach, at, { bk: 1, fl: 0, noFar: 1 }));
  add('passCall2', Object.assign({}, P.reach2, at, { bk: 1, fl: 0, noFar: 1 }));
  add('passSnapUp', Object.assign({}, P.snapUp, at, { bk: 1, fl: 0 }));
  add('passSnap', Object.assign({}, P.snap, at, { bk: 1, fl: 0 }));
}
// The circle under them: a flat black disc with a white rim marked like a clock face, its marks wheeling; it opens on
// the snap and stays until the eruption
FX_KINDS.saCircle = function (q, e, u, dt, t) {
  const open = easeOut(clamp(dt / 0.15, 0, 1)), shut = e.end != null && t > e.end ? clamp((t - e.end) / 0.2, 0, 1) : 0;
  if (shut >= 1) return;
  const rx = 19 * open * (1 - shut), ry = rx * 0.3, pulse = e.lock != null && t < e.lock ? 0.5 + 0.5 * Math.sin(t * 40) : 0;
  for (let dy = -ry - 1; dy <= ry + 1; dy++) for (let dx = -rx - 1; dx <= rx + 1; dx++) {
    const d = Math.hypot(dx / Math.max(1, rx), dy / Math.max(1, ry)); if (d > 1.05) continue;
    saPx(q, e.x + dx, e.y + dy, d > 0.88 ? '#ffffff' : d > 0.74 ? '#2a2a34' : '#000000', d > 0.88 ? 1 : 0.75);
  }
  for (let i = 0; i < 12; i++) {
    const an = i / 12 * TAU + t * 1.5, x = e.x + Math.cos(an) * (rx + 3), y = e.y + Math.sin(an) * (ry + 1.5);
    saPx(q, x, y, i % 3 ? '#a8a8bc' : '#ffffff', 0.75 + pulse * 0.25); if (i % 3 === 0) saPx(q, x, y - 1, '#ffffff', 0.75);
  }
  q.globalAlpha = 1;
};
// The pillar of time: it shoots up out of the circle round them. Held (e.act.saFrozen on them): it stays, a pale glass
// column with the clock's marks wheeling round it and cracks of light, until the eruption breaks it. Not held: it
// shatters at once. big: the eruption, wider, to the top of the screen, black, breaking up
FX_KINDS.saPillar = function (q, e, u, dt, t) {
  const A = e.act, held = !e.big && A && A.saFrozen, f = Math.floor(t * 30);
  const H = (e.big ? 260 : 96) * easeOut(clamp(dt / 0.08, 0, 1)), W = e.big ? 22 : 14;
  const fade = e.big ? 1 - smooth(clamp((dt - 0.25) / 0.3, 0, 1)) : held ? (e.end != null && t > e.end ? 0 : 1) : 1 - smooth(clamp((dt - 0.12) / 0.2, 0, 1));
  if (fade <= 0) {
    // its glass breaking (held, at the eruption): shards flung out
    if (held && e.end != null && t > e.end && t < e.end + 0.4) for (let i = 0; i < 18; i++) { const k = (t - e.end) / 0.4, an = hash2(i, 3, 651) * TAU, r = 6 + k * (30 + hash2(i, 4, 652) * 30); saPx(q, e.x + Math.cos(an) * r, e.y - 30 - Math.sin(an) * r * 0.8 + k * k * 20, i % 2 ? '#ffffff' : '#c8c8d8', 1 - k); }
    q.globalAlpha = 1; return;
  }
  if (held && dt > 0.1) {
    // the glass: a pale veil (drawn over them), white edges, marks going round, a crack or two of light
    q.save(); q.globalAlpha = 0.28; q.fillStyle = '#d8dce8'; q.fillRect(Math.round(e.x - W), Math.round(e.y - H), W * 2, Math.round(H)); q.restore();
    for (let y = 0; y < H; y++) { saPx(q, e.x - W, e.y - y, '#ffffff', 0.75); saPx(q, e.x + W - 1, e.y - y, '#ffffff', 0.75); }
    for (let i = 0; i < 8; i++) { const ph = (t * 0.6 + i / 8) % 1, x = e.x + Math.cos(ph * TAU) * W * 0.95, y = e.y - 20 - i * 9; if (Math.sin(ph * TAU) > 0) saPx(q, x, y, '#ffffff'); }
    for (let c = 0; c < 2; c++) { let x = e.x - 6 + c * 11, y = e.y - 70 + c * 22; for (let j = 0; j < 10; j++) { x += (hash2(c, j, 653) - 0.5) * 3; y += 2; saPx(q, x, y, '#ffffff', 0.75); } }
    saFace(q, e.x, e.y - 34, 9, (Math.floor(t * 2) * 6) % 360, 0.5);
    q.globalAlpha = 1; return;
  }
  // the shoot (and the eruption): a black column, white-edged, its rim ragged, streaks racing up inside it
  saGlow(q, e.x, e.y - H / 2, W * 2.5, 0.2 * fade);
  for (let y = 0; y < H; y++) {
    const w = W * (1 - y / H * 0.35) + (hash2(y, f, 654) - 0.5) * 2;
    for (let x = -w; x <= w; x += 1) saPx(q, e.x + x, e.y - y, Math.abs(x) > w - 1.2 ? '#ffffff' : Math.abs(x) > w - 3 ? '#1e1e28' : '#000000', fade);
  }
  for (let i = 0; i < 10; i++) { const ph = (dt * 4 + hash2(i, 5, 655)) % 1, x = e.x + (hash2(i, 6, 656) - 0.5) * W * 1.4, y = e.y - ph * H; for (let j = 0; j < 6; j++) saPx(q, x, y + j, j < 2 ? '#ffffff' : '#8a8a9c', fade * (1 - j / 6)); }
  q.globalAlpha = 1;
};
SA_AFTER.saLock = function (V, a, t, v, p) {
  const B = a.blows, pass = B.find(b => b.def.saPass); if (!pass || !v.saVoid) return;
  const tx = a.target.x, ty = a.target.y, orbs = B.filter(b => b.def.saOrbHit != null), hand = { x: v.x + (v.flip ? -16 : 16), y: v.y - 28 };
  if (t < pass.L - 0.06 || !orbs.length || t > orbs[orbs.length - 1].L + 0.3) return;
  const O = (v.saVoid.orbs || []).slice();
  orbs.forEach((b, i) => {
    const wait = { x: tx + 24 + (i % 2) * 6, y: ty - 44 + i * 9 + Math.round(Math.sin(t * 6 + i) * 1.5) }, aim = { x: tx, y: ty - 24 };
    let x, y;
    if (t < pass.L + 0.1) { const k = smooth((t - (pass.L - 0.06)) / 0.16); x = lerp(tx + 44, wait.x, k); y = lerp(ty - 30, wait.y, k); }          // (shed as she goes through)
    else if (t < b.L - 0.12) { x = wait.x; y = wait.y; }
    else if (t < b.L) { const k = (t - (b.L - 0.12)) / 0.12; x = lerp(wait.x, aim.x, k * k); y = lerp(wait.y, aim.y, k * k); }
    else if (t < b.L + 0.14) { const k = (t - b.L) / 0.14; x = lerp(aim.x, hand.x, k); y = lerp(aim.y, hand.y, k); }
    else { O[i] = null; return; }
    O[i] = { x, y };
  });
  v.saVoid.orbs = O;
};
SA_FX.saLock = function (V, a, t, due, dir) {
  const B = a.blows, lock = B.find(b => b.def.saLock), pass = B.find(b => b.def.saPass), erupt = B.find(b => b.def.saErupt); if (!lock) return;
  const av = saTv(V, a.actor), tx = a.target.x, ty = a.target.y, snapT = a.t0 + 1.0, cy = ty - 24;
  if (due('up', a.t0 + 0.7)) Sfx.play('rvIgnite', a.t0 + 0.7 - t);
  if (due('snap', snapT)) {
    Sfx.play('rvSnap', snapT - t); Sfx.play('saTick', snapT + 0.02 - t);
    Fx.star({ x: av.x - dir * 4, y: av.y - 38, t0: snapT, size: 8, life: 0.14 }); Fx.ring({ x: av.x - dir * 4, y: av.y - 38, t0: snapT, r0: 2, r1: 16, life: 0.25, tones: SA_RT });
    Fx.kind('saCircle', { x: tx, y: ty + 1, lock: lock.L, end: erupt ? erupt.L + 0.3 : lock.L + 0.5, t0: snapT, life: (erupt ? erupt.L + 0.6 : lock.L + 1) - snapT });
  }
  for (let i = 1; i <= 3; i++) if (due('tk' + i, snapT + i * 0.12)) Sfx.play('saTick', snapT + i * 0.12 - t);
  if (due('pillar', lock.L)) {
    Fx.kind('saPillar', { act: a, x: tx, y: ty + 1, end: erupt ? erupt.L - 0.02 : null, t0: lock.L, life: (erupt ? erupt.L + 0.5 : lock.L + 0.6) - lock.L });
    Sfx.play('rvZap', lock.L - t); V.lights.push({ x: tx, y: cy, r: 50, col: [235, 235, 250], a: 0.35, t0: lock.L, life: 0.25 }); V.shake = { t0: lock.L, amp: 2, len: 0.15 };
  }
  if (due('held', lock.L + 0.12)) { if (a.saFrozen) Sfx.play('saStop', lock.L + 0.12 - t); else { Sfx.play('rvSnap', lock.L + 0.12 - t); Fx.sparks({ x: tx, y: cy - 20, dx: 0, dy: -1, n: 12, speed: 140, t0: lock.L + 0.12, tones: ['#ffffff', '#c8c8d8', '#4a4a58'] }); } }
  if (pass && due('in', pass.L - 0.74)) { Sfx.play('rvDash', pass.L - 0.74 - t); Fx.dust({ x: a.actor.x, y: a.actor.y, dir: -dir, n: 6, t0: pass.L - 0.74 }); }
  if (pass && due('pass', pass.L)) { saCres(V, a, pass, { a0: 140, a1: -50 }); saHitSpark(V, a, pass, tx, cy, 12); Fx.dust({ x: tx, y: ty, dir, n: 6, t0: pass.L }); Sfx.play('rvDash', pass.L - t); }
  B.forEach((b, i) => { if (b.def.saOrbHit != null && due('orb' + i, b.L)) { Fx.kind('saFlare', { x: tx, y: cy, t0: b.L, life: 0.35 }); Fx.ring({ x: tx, y: cy, t0: b.L, r0: 3, r1: 18, ry: 0.85, life: 0.25, tones: SA_RT }); saHitSpark(V, a, b, tx, cy, 6); } });
  if (erupt && due('erupt', erupt.L)) {
    Fx.kind('saPillar', { act: a, big: true, x: tx, y: ty + 1, t0: erupt.L, life: 0.6 });
    Fx.kind('saCrack', { x: tx, y: ty + 1, r: 40, n: 9, t0: erupt.L, life: 0.9, seed: 31 });
    Fx.ring({ x: tx, y: ty, t0: erupt.L, r0: 6, r1: 70, life: 0.45, tones: SA_RT }); Fx.kind('saFlare', { x: tx, y: cy, t0: erupt.L, life: 0.6 });
    Fx.dust({ x: tx, y: ty, dir: -1, n: 8, t0: erupt.L }); Fx.dust({ x: tx, y: ty, dir: 1, n: 8, t0: erupt.L });
    V.lights.push({ x: tx, y: cy - 30, r: 110, col: [240, 240, 255], a: 0.55, t0: erupt.L, life: 0.3 }); V.shake = { t0: erupt.L, amp: 6, down: true, len: 0.4 };
    Sfx.play('rvBoom', erupt.L - t); if (a.saFrozen) Sfx.play('saGo', erupt.L - t);
  }
  if (B.length) saSkipFx(V, a, t, due, 'skipOut', B[B.length - 1].L + 0.59, true);
};
// held in the pillar: drawn as they were the moment it closed, until the eruption
{
  const pf1 = View.poseOf;
  View.poseOf = function (v, t) {
    const a = this.F && this.F.act;
    if (a && a.id === 'saLock' && a.saFrozen && v.u === a.target) {
      const e = a.blows.find(b => b.def.saErupt), T = a.saFrozen.t + 0.06;
      if (e && t > T && t < e.L - 0.01) return pf1.call(this, v, T);
    }
    return pf1.call(this, v, t);
  };
}

// ---------------------------------------------------------------- five more (2026-12-07): Twelve O'Clock, Orbit,
// Gravity Well, Delayed Hour, Pendulum
SA_POSES.fist = Object.assign({}, SA_POSES.raise, { rHy: -35, rEy: -27, lean: 0 });
Object.assign(SOUNDS, {
  // the hour striking: a great bronze bell, low, long
  saBell(S, t) { S.ring(t, { f: 196, dur: 2.2, gain: 0.11, parts: [1, 2.0, 2.4, 3.0, 4.2], bend: 0.995 }); S.thump(t, { f0: 90, f1: 40, dur: 0.5, gain: 0.25 }); },
  // a chain swung to the end of its reach
  saChain(S, t) { S.ring(t, { f: 1200, dur: 0.12, gain: 0.05, parts: [1, 1.7, 2.9] }); S.burst(t, { dur: 0.05, f: 2600, q: 3, gain: 0.12 }); },
});
const saKey = (K, t) => {          // piecewise: K = [[t, v, ease?]...]; ease on a segment: 'in' / 'out'
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { let k = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); const e = K[i][2]; k = e === 'in' ? k * k : e === 'out' ? 1 - (1 - k) * (1 - k) : e === 'io' ? smooth(k) : k; return lerp(K[i - 1][1], K[i][1], k); }
  return K[K.length - 1][1];
};

// ---- Twelve O'Clock
FX_KINDS.saDialF = function (q, e, u, dt, t) {
  const { cx, cy, R, fa } = e;
  if (fa <= 0) return;
  saGlow(q, cx, cy, R * 1.4, 0.12 * fa);
  for (let i = 0; i < 260; i++) { const an = i / 260 * TAU, x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R; saPx(q, x, y, '#ffffff', fa); saPx(q, cx + Math.cos(an) * (R + 1), cy + Math.sin(an) * (R + 1), '#14141c', fa * 0.75); }
  for (let h = 0; h < 12; h++) { const an = h / 12 * TAU, s = Math.sin(an), c = -Math.cos(an); for (let d = 0; d < (h % 3 ? 2 : 4); d++) saPx(q, cx + s * (R - 2 - d), cy + c * (R - 2 - d), '#ffffff', fa); }
  // the blades at the hours
  for (const B of e.blades) saBladeFx(q, B.x, B.y, B.ang, B.len, B.a);
  // the hand
  const s = Math.sin(e.hand * D2R), c = -Math.cos(e.hand * D2R);
  for (let d = -4; d <= R - 5; d += 0.5) { saPx(q, cx + s * d + c * 1, cy + c * d - s * 1, '#14141c', fa * 0.75); saPx(q, cx + s * d, cy + c * d, '#ffffff', fa); }
  saPx(q, cx, cy, '#000000', fa); saPx(q, cx + 1, cy, '#ffffff', fa);
  q.globalAlpha = 1;
};
SA_AFTER.saDial = function (V, a, t, v, p) {
  const B = a.blows, fin = B.find(b => b.def.saHour === 12); if (!fin) return;
  const t1 = a.t0 + 0.75, end = fin.L + 0.08; if (t < t1 || t > end) return;
  const cx = a.target.x, cy = a.target.y - 26, R = 40, fa = clamp((t - t1) / 0.2, 0, 1);
  const K = [[a.t0 + 1.25, 0]]; B.forEach(b => K.push([b.L, b.def.saHour * 30, 'io']));
  const blades = [];
  for (let h = 1; h <= 12; h++) {
    const show = a.t0 + 0.8 + h * 0.04; if (t < show) continue;
    const b = B.find(q => q.def.saHour === h) || fin, an = h * 30 * D2R, P = { x: cx + Math.sin(an) * (R + 4), y: cy - Math.cos(an) * (R + 4) };
    const ang = Math.atan2(cy - P.y, cx - P.x) / D2R, ux = Math.cos(ang * D2R), uy = Math.sin(ang * D2R);
    if (t > b.L) continue;
    const k = t > b.L - 0.08 ? ((t - (b.L - 0.08)) / 0.08) : 0, len = 16 * clamp((t - show) / 0.08, 0, 1);
    blades.push({ x: P.x + ux * (R - 14) * k * k, y: P.y + uy * (R - 14) * k * k, ang, len, a: 1 });
  }
  Fx.kind('saDialF', { cx, cy, R, fa, hand: saKey(K, t), blades, t0: t, life: 1 / 30 });
};
SA_FX.saDial = function (V, a, t, due, dir) {
  const B = a.blows, cx = a.target.x, cy = a.target.y - 26;
  if (due('face', a.t0 + 0.75)) { Sfx.play('rvIgnite', a.t0 + 0.75 - t); Fx.ring({ x: cx, y: cy, t0: a.t0 + 0.75, r0: 70, r1: 40, life: 0.25, tones: SA_RT }); }
  for (let h = 1; h <= 12; h++) if (due('bl' + h, a.t0 + 0.8 + h * 0.04)) Sfx.play('saTick', a.t0 + 0.8 + h * 0.04 - t);
  B.forEach((b, i) => {
    if (!due('h' + i, b.L)) return;
    const big = b.def.saHour === 12;
    Fx.kind('saFlare', { x: cx, y: cy, t0: b.L, life: big ? 0.7 : 0.3 }); saHitSpark(V, a, b, cx, cy, big ? 24 : 7);
    if (big) {
      Fx.ring({ x: cx, y: cy, t0: b.L, r0: 40, r1: 90, life: 0.4, tones: SA_RT });
      for (let k = 0; k < 12; k++) { const an = k / 12 * TAU; Fx.sparks({ x: cx + Math.sin(an) * 40, y: cy - Math.cos(an) * 40, dx: Math.sin(an), dy: -Math.cos(an), n: 3, speed: 120, t0: b.L, tones: ['#ffffff', '#8a8a9c', '#14141c'] }); }
      V.lights.push({ x: cx, y: cy, r: 100, col: [240, 240, 255], a: 0.55, t0: b.L, life: 0.3 }); V.shake = { t0: b.L, amp: 6, len: 0.35 }; Sfx.play('rvBoom', b.L - t); Sfx.play('saBell', b.L - t);
    } else V.shake = { t0: b.L, amp: 1, len: 0.08 };
  });
};

// ---- Orbit
function saOrbitAt(a, t) {
  const B = a.blows; if (B.length < 4) return null;
  const S = { x: a.actor.x, y: a.actor.y }, tx = a.target.x, p0 = a.t0 + 0.6, p1 = a.t0 + 1.0, fl = B[3].L;
  const orb = th => ({ x: S.x + Math.cos(th * D2R) * 48, lift: -(28 + Math.sin(th * D2R) * 16) });
  if (t < p0) return null;
  if (t < p1) { const k = smooth((t - p0) / (p1 - p0)), o = orb(90); return { x: lerp(tx, o.x, k), lift: lerp(0, o.lift, k) - Math.sin(k * Math.PI) * 20 }; }
  if (t < fl) return orb(saKey([[p1, 90], [B[0].L, -180], [B[1].L, -540], [B[2].L, -900], [fl, -1260]], t));
  if (t < fl + 0.18) return orb(-1260);          // (2026-12-23: they stay where the hit lands until it has shown)
  if (t < fl + 0.6) { const k = easeOut((t - fl - 0.18) / 0.42), o = orb(-1260); return { x: lerp(o.x, tx, k), lift: lerp(o.lift, 0, k) - Math.sin(k * Math.PI) * 18 }; }
  return null;
}
SA_AFTER.saOrbit = function (V, a, t, v, p) {
  const tv = V.of(a.target); if (!tv || a.target.down) return;
  const O = saOrbitAt(a, t); if (!O) return;
  tv.x = Math.round(O.x); tv.lift = (tv.lift || 0) + Math.round(O.lift);
  // the orbit drawn faintly round her while they're on it
  const B = a.blows; if (t > a.t0 + 1.0 && t < B[3].L) Fx.kind('saOrbitF', { x: a.actor.x, y: a.actor.y - 28, t0: t, life: 1 / 30 });
};
FX_KINDS.saOrbitF = function (q, e, u, dt, t) {
  for (let i = 0; i < 90; i++) { const an = i / 90 * TAU; if ((i + Math.floor(t * 40)) % 6 > 2) continue; saPx(q, e.x + Math.cos(an) * 48, e.y - Math.sin(an) * 16, Math.sin(an) > 0 ? '#6a6a7c' : '#ffffff', 0.5); }
  q.globalAlpha = 1;
};
SA_FX.saOrbit = function (V, a, t, due, dir) {
  const B = a.blows; if (B.length < 4) return;
  const tx = a.target.x, ty = a.target.y, front = { x: a.actor.x - 48, y: ty - 26 - 28 };
  if (due('grab', a.t0 + 0.6)) { Sfx.play('rvIgnite', a.t0 + 0.6 - t); Fx.ring({ x: tx, y: ty - 24, t0: a.t0 + 0.6, r0: 30, r1: 3, ry: 0.85, life: 0.3, tones: SA_RT }); Fx.dust({ x: tx, y: ty, dir: -1, n: 5, t0: a.t0 + 0.6 }); Fx.dust({ x: tx, y: ty, dir: 1, n: 5, t0: a.t0 + 0.6 }); Sfx.play('rvDash', a.t0 + 0.6 - t); }
  B.slice(0, 3).forEach((b, i) => { if (due('c' + i, b.L)) { saTearAt({ x: front.x, y: front.y, dir, t0: b.L - 0.03, a0: i === 1 ? -40 : 120, a1: i === 1 ? 160 : -40, r: 30, w: 6, life: 0.2 }); saHitSpark(V, a, b, front.x, front.y, 10); Fx.kind('saFlare', { x: front.x, y: front.y, t0: b.L, life: 0.3 }); V.shake = { t0: b.L, amp: 2, len: 0.1 }; } });
  const f = B[3];
  if (due('fling', f.L)) {
    Fx.kind('saFlare', { x: front.x, y: front.y, t0: f.L, life: 0.6 }); Fx.ring({ x: front.x, y: front.y, t0: f.L, r0: 4, r1: 60, ry: 0.85, life: 0.45, tones: SA_RT });
    Fx.kind('saWarp', { x0: front.x, y0: front.y, x1: tx, y1: ty - 24, out: true, t0: f.L, life: 0.42 });
    V.lights.push({ x: front.x, y: front.y, r: 80, col: [240, 240, 255], a: 0.45, t0: f.L, life: 0.25 }); V.shake = { t0: f.L, amp: 5, len: 0.3 }; Sfx.play('rvBoom', f.L - t);
  }
  if (due('land', f.L + 0.42)) { Fx.dust({ x: tx, y: ty, dir: -dir, n: 7, t0: f.L + 0.42 }); Sfx.play('rvLand', f.L + 0.42 - t); }
};

// ---- the beat cue (2026-12-07): a ring closing on the fighter whose hit is next; it shuts on them on the beat, so a
// long row of hits reads one by one (Gravity Well, Pendulum)
const SA_CUE = 0.45;
FX_KINDS.saCueF = function (q, e) {
  const { x, y, k } = e, R = e.R || 20, r = lerp(R, 5, k), a = 0.35 + 0.65 * k, n = Math.round(r * 5);
  // (a cord from the well to them, drawn tighter and brighter as the hit comes)
  if (e.from) { const F = e.from, m = Math.round(Math.hypot(x - F.x, y - F.y)), sag = (1 - k) * 14;
    for (let i = 0; i < m; i += 2) { const s = i / m, cx = lerp(F.x, x, s), cy = lerp(F.y, y, s) + Math.sin(s * Math.PI) * sag; saPx(q, cx, cy, k > 0.8 ? '#ffffff' : '#3a3a48', 0.3 + 0.6 * k); } }
  for (let i = 0; i < n; i++) { const an = i / n * TAU + k * 2; const cx = x + Math.cos(an) * r, cy = y + Math.sin(an) * r * 0.8;
    saPx(q, cx + 1, cy + 1, '#000000', a * 0.6); saPx(q, cx, cy, k > 0.85 ? '#ffffff' : '#c8c8d8', a); }
  // (o.arc, Gravity Well: a bold clock arc round them that fills clockwise from twelve, full on the hit)
  if (e.arc) { const ar = 13, m = Math.round(ar * 7);
    for (let i = 0; i < m; i++) { const f = i / m, an = -Math.PI / 2 + f * TAU, on = f <= k;
      for (const w of [0, 1]) { const cx = x + Math.cos(an) * (ar + w), cy = y + Math.sin(an) * (ar + w) * 0.85;
        saPx(q, cx + 1, cy + 1, '#000000', 0.7); saPx(q, cx, cy, on ? '#ffffff' : '#4a4a5a', on ? 1 : 0.55); } }
    const an = -Math.PI / 2 + k * TAU; saLn(q, x, y, x + Math.cos(an) * (ar - 2), y + Math.sin(an) * (ar - 2) * 0.85, '#ffffff', 0.9); }
  // (the last moment: a white cross on them, to press on)
  if (k > 0.85) for (let d = -3; d <= 3; d++) { saPx(q, x + d, y, '#ffffff'); saPx(q, x, y + d, '#ffffff'); }
  q.globalAlpha = 1;
};
// every hit coming within lead seconds gets its ring, so the order reads ahead (o.R: the ring's size; o.from: a cord)
function saCue(a, t, posOf, lead = SA_CUE, o = {}) {
  for (const b of a.blows) {
    if (b.grade || !b.tgt || b.tgt.down || t < b.L - lead || t >= b.L + 0.02) continue;
    const P = posOf(b); Fx.kind('saCueF', Object.assign({ x: Math.round(P.x), y: Math.round(P.y), k: clamp((t - (b.L - lead)) / lead, 0, 1), t0: t, life: 1 / 30 }, o));
  }
}
// ---- Gravity Well
const SA_WELL_CUE = 0.9;          // (the user: the ring "doesn't give the player so much time")
function saWellAt(a) { const L = a.blows.map(b => b.tgt).filter(Boolean), xs = L.map(u => u.x); return { x: Math.round(xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length)), y: FIGHT_Y - 36 }; }
FX_KINDS.saSphereF = function (q, e, u, dt, t) {
  const r = e.r; if (r < 0.5) return;
  saGlow(q, e.x, e.y, r * 3, 0.18);
  if (e.well) for (let k = 0; k < 4; k++) { const ph = ((t * 1.6 + k / 4) % 1), rr = r + (1 - ph) * 46; for (let i = 0; i < 70; i++) { const an = i / 70 * TAU; if (i % 3) continue; saPx(q, e.x + Math.cos(an) * rr, e.y + Math.sin(an) * rr * 0.7, ph > 0.7 ? '#ffffff' : '#6a6a7c', 0.75 * ph); } }
  for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) { const d = Math.hypot(dx, dy); if (d > r + 0.6) continue; saPx(q, e.x + dx, e.y + dy, d > r - 0.7 ? '#ffffff' : d > r - 1.8 ? '#2a2a34' : '#000000'); }
  q.globalAlpha = 1;
};
SA_AFTER.saWell = function (V, a, t, v, p) {
  const B = a.blows, crush = B.filter(b => b.def.saCrushIn), blast = B.filter(b => b.def.saBlast); if (!blast.length || !v.saVoid) return;
  const W = saWellAt(a), dir = v.flip ? -1 : 1, over = { x: v.x - dir * 2, y: v.y - 54 }, back = v.saVoid.back;
  const q0 = a.t0 + 0.6, q1 = a.t0 + 1.0, th = a.t0 + 1.3, land = a.t0 + 1.65, boom = blast[0].L - 0.06, end = blast[blast.length - 1].L + 0.5;
  if (t < q0 || t > end) return;
  // the orbs into one sphere over her hand
  v.saVoid.orbs = t < q1 ? [0, 1, 2, 3, 4, 5].map(i => { const k = smooth((t - q0) / (q1 - q0)), an = i * TAU / 6 + k * 4; return { x: lerp(back.x, over.x, k) + Math.cos(an) * 10 * (1 - k), y: lerp(back.y, over.y, k) + Math.sin(an) * 7 * (1 - k) }; }) : [null, null, null, null, null, null];
  let S = null;
  if (t >= q1 - 0.05 && t < th) S = { x: over.x, y: over.y, r: 5 };
  else if (t >= th && t < land) { const k = (t - th) / (land - th); S = { x: lerp(v.x + dir * 16, W.x, k), y: lerp(v.y - 38, W.y, k) - Math.sin(k * Math.PI) * 50, r: 5 }; }
  else if (t >= land && t < boom) S = { x: W.x, y: W.y, r: Math.round(lerp(5, 13, clamp((t - land) / 0.3, 0, 1)) - (t > boom - 0.12 ? 9 * (t - (boom - 0.12)) / 0.12 : 0)), well: true };
  if (S) Fx.kind('saSphereF', Object.assign({ t0: t, life: 1 / 30 }, S));
  // the pull in, held, and each thrown home by the blast
  for (const b of blast) {
    const u = b.tgt, tv = u && V.of(u); if (!tv || u.down) continue;
    const pin = smooth(clamp((t - (land + 0.05)) / 0.6, 0, 1)), gx = lerp(u.x, W.x, 0.45);
    let x = u.x, lift = 0;
    if (t < b.L) { x = lerp(u.x, gx, pin) + (pin > 0.9 ? (Math.floor(t * 30 + u.id) % 2 ? 1 : -1) : 0); lift = -6 * pin; }
    else if (t < b.L + 0.36) { const k = easeOut((t - b.L) / 0.36); x = lerp(gx, u.x, k); lift = lerp(-6, 0, k) - Math.sin(k * Math.PI) * 14; }
    tv.x = Math.round(x); tv.lift = (tv.lift || 0) + Math.round(lift);
  }
  if (t > land) saCue(a, t, b => ({ x: lerp(b.tgt.x, W.x, 0.45), y: b.tgt.y - 24 }), SA_WELL_CUE, { R: 34, arc: true, from: { x: W.x, y: W.y } });
  void crush;
};
SA_FX.saWell = function (V, a, t, due, dir) {
  const B = a.blows, blast = B.filter(b => b.def.saBlast); if (!blast.length) return;
  const W = saWellAt(a), land = a.t0 + 1.65, boom = blast[0].L - 0.06;
  if (due('gather', a.t0 + 0.6)) Sfx.play('rvIgnite', a.t0 + 0.6 - t);
  if (due('throw', a.t0 + 1.3)) Sfx.play('rvThrust', a.t0 + 1.3 - t);
  if (due('land', land)) { Sfx.play('saHole', land - t); Fx.ring({ x: W.x, y: FIGHT_Y, t0: land, r0: 70, r1: 6, life: 0.5, tones: SA_RT }); V.lights.push({ x: W.x, y: W.y, r: 60, col: [230, 230, 245], a: 0.3, t0: land, life: 0.4 }); }
  B.forEach((b, i) => {
    const u = b.tgt; if (!u) return;
    if (due('cue' + i, b.L - SA_WELL_CUE)) Sfx.play('saTick', b.L - SA_WELL_CUE - t);
    if (b.def.saCrushIn && due('cr' + i, b.L)) { const x = lerp(u.x, W.x, 0.45); Fx.kind('saFlare', { x, y: u.y - 24, t0: b.L, life: 0.35 }); saHitSpark(V, a, b, x, u.y - 24, 6); Fx.kind('saCrack', { x, y: u.y, r: 16, n: 5, t0: b.L, life: 0.6, seed: 40 + i }); V.shake = { t0: b.L, amp: 2, down: true, len: 0.12 }; }
    if (b.def.saBlast && due('bl' + i, b.L)) { const x = lerp(u.x, W.x, 0.45); Fx.kind('saFlare', { x, y: u.y - 24, t0: b.L, life: 0.5 }); saHitSpark(V, a, b, x, u.y - 24, 12); Fx.dust({ x, y: u.y, dir: Math.sign(u.x - W.x) || 1, n: 6, t0: b.L }); }
  });
  if (due('boom', boom)) {
    Fx.ring({ x: W.x, y: W.y, t0: boom, r0: 4, r1: 130, ry: 0.7, life: 0.5, tones: SA_RT }); Fx.ring({ x: W.x, y: FIGHT_Y, t0: boom, r0: 8, r1: 110, life: 0.5, tones: SA_RT });
    Fx.kind('saCrack', { x: W.x, y: FIGHT_Y, r: 60, n: 11, t0: boom, life: 1.0, seed: 51 }); Fx.kind('saFlare', { x: W.x, y: W.y, t0: boom, life: 0.7 });
    V.lights.push({ x: W.x, y: W.y, r: 200, col: [245, 245, 255], a: 0.65, t0: boom, life: 0.35 }); V.shake = { t0: boom, amp: 8, len: 0.5 }; Sfx.play('rvThunder', boom - t);
  }
};

// ---- Delayed Hour
// roman numerals in pixels: I is a bar 5 tall with a cap and a foot
function saRoman(q, x, y, n, a) { const w = n * 3 - 1; for (let i = 0; i < n; i++) { const bx = Math.round(x - w / 2 + i * 3); for (let k = 0; k < 5; k++) saPx(q, bx, y + k, '#ffffff', a); } for (let k = -1; k <= w; k++) { saPx(q, x - w / 2 + k, y - 1, '#a8a8bc', a); saPx(q, x - w / 2 + k, y + 5, '#a8a8bc', a); } }
FX_KINDS.saMarkF = function (q, e, u, dt, t) {
  const { x, y, r, n } = e;
  saGlow(q, x, y, r * 2, 0.15);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const d = Math.hypot(dx, dy); if (d > r + 0.5) continue; saPx(q, x + dx, y + dy, d > r - 0.8 ? '#ffffff' : '#08080c', d > r - 0.8 ? 1 : (e.fill ?? 0.75)); }
  if (n > 0) saRoman(q, x, y - 2, n, 1);
  const an = (Math.floor(t * 8) * 30) * D2R; saLn(q, x, y, x + Math.sin(an) * (r - 2), y - Math.cos(an) * (r - 2), '#a8a8bc', 0.75);
  for (const H of e.hands || []) saBladeFx(q, H.x, H.y, H.ang, H.len, H.a ?? 1);
  q.globalAlpha = 1;
};
SA_AFTER.saDelay = function (V, a, t, v, p) {
  const B = a.blows, tap = B.find(b => b.def.saTap), fin = B.find(b => b.def.saStrike); if (!tap || !fin) return;
  if (t < tap.L || t > fin.L + 0.1) return;
  const tx = a.target.x, ty = a.target.y, cy = ty - 26, counts = B.filter(b => b.def.saCount);
  const n = 3 - counts.filter(b => t >= b.L).length;
  const grow = t > fin.L - 0.35 ? smooth((t - (fin.L - 0.35)) / 0.2) : 0;
  const M = { x: tx, y: lerp(ty - 66, cy, grow), r: Math.round(lerp(10, 34, grow)) * Math.min(1, (t - tap.L) / 0.12) };
  const hands = [];
  for (const b of counts) if (t > b.L - 0.20 && t < b.L + 0.14) { const k = t < b.L ? (t - (b.L - 0.20)) / 0.20 : 1 - (t - b.L) / 0.14; hands.push({ x: M.x, y: M.y + M.r - 2, ang: 90, len: (cy - (M.y + M.r)) * easeOut(k) + 6 }); }
  if (grow > 0) { const k = clamp((t - (fin.L - 0.15)) / 0.15, 0, 1), sp = 120 * (1 - k * k); for (const sg of [-1, 1]) { const an = (-90 + sg * sp) * D2R; hands.push({ x: M.x - Math.cos(an) * 4, y: M.y - Math.sin(an) * 4, ang: -90 + sg * sp, len: M.r - 3 }); } }
  Fx.kind('saMarkF', { x: M.x, y: Math.round(M.y), r: Math.max(1, Math.round(M.r)), n: grow > 0.3 ? 0 : n, hands, fill: grow > 0.2 ? 0.25 : 0.75, t0: t, life: 1 / 30 });
};
SA_FX.saDelay = function (V, a, t, due, dir) {
  saSkipFx(V, a, t, due, 'skipIn', a.t0 + 0.61);
  const B = a.blows, tap = B.find(b => b.def.saTap), fin = B.find(b => b.def.saStrike); if (!tap || !fin) return;
  const tx = a.target.x, ty = a.target.y, cy = ty - 26;
  if (due('tap', tap.L)) { Fx.ring({ x: tx, y: ty - 66, t0: tap.L, r0: 2, r1: 16, life: 0.25, tones: SA_RT }); Sfx.play('saTick', tap.L + 0.05 - t); }
  const home = B[1] && B[1].L - 0.61; if (home && due('home', home)) saSkipFx(V, a, t, due, 'skipHome', home, true);
  B.forEach((b, i) => { if (b.def.saCount && due('ct' + i, b.L)) { Fx.kind('saFlare', { x: tx, y: cy, t0: b.L, life: 0.3 }); saHitSpark(V, a, b, tx, cy, 6); V.shake = { t0: b.L, amp: 1, len: 0.08 }; } });
  if (due('grow', fin.L - 0.35)) { Sfx.play('saStop', fin.L - 0.35 - t); V.lights.push({ x: tx, y: cy, r: 60, col: [235, 235, 250], a: 0.3, t0: fin.L - 0.35, life: 0.35 }); }
  if (due('strike', fin.L)) {
    Fx.kind('saFlare', { x: tx, y: cy, t0: fin.L, life: 0.7 }); saHitSpark(V, a, fin, tx, cy, 22);
    Fx.ring({ x: tx, y: cy, t0: fin.L, r0: 34, r1: 80, ry: 0.85, life: 0.45, tones: SA_RT });
    V.lights.push({ x: tx, y: cy, r: 110, col: [240, 240, 255], a: 0.55, t0: fin.L, life: 0.3 }); V.shake = { t0: fin.L, amp: 6, len: 0.4 }; Sfx.play('rvBoom', fin.L - t);
  }
};

// ---- Pendulum
// (the swing is planned in sable-moves.js, saPendPath / saPendTip: this only draws it)
function saPendAt(a) { return a.saPP || null; }
FX_KINDS.saPendF = function (q, e, u, dt, t) {
  const { px, py, x, y, ang, len } = e, c = Math.cos(ang), s = Math.sin(ang);
  // the chain
  for (let d = 0; d < len - 34; d += 1) { const cx = px + s * d, cy = py + c * d; saPx(q, cx, cy, d % 6 < 3 ? '#ffffff' : '#2a2a34', d % 6 < 3 ? 1 : 0.75); }
  // the trail of its swing
  for (const T of e.trail) saPx(q, T.x, T.y, '#ffffff', T.a);
  // the blade: wide and black, its edge white on the side it cuts with
  const bx = px + s * (len - 34), by = py + c * (len - 34);
  saGlow(q, x, y, 30, 0.14);
  for (let d = 0; d <= 44; d += 0.5) {
    const w = d < 4 ? 2 : 6 * Math.sin(Math.min(1, (44 - d) / 30) * Math.PI / 2) + 1;
    for (let n = -w; n <= w; n += 0.5) { const edge = (n * e.vs > w - 1.2) || d > 42; saPx(q, bx + s * d + c * n, by + c * d - s * n, edge ? '#ffffff' : Math.abs(n) > w - 1 ? '#3a3a48' : '#06060a'); }
  }
  q.globalAlpha = 1;
};
SA_AFTER.saPend = function (V, a, t, v, p) {
  const P = saPendAt(a); if (!P || t < P.S0 || t > P.end) return;
  const T0 = saPendTip(P, t), len = Math.hypot(T0.x - P.px, T0.y - P.py), ang = Math.atan2(T0.x - P.px, T0.y - P.py);
  const tip = { x: T0.x, y: T0.y };
  if (v.saPendAt !== a.t0) { v.saPendAt = a.t0; v.saPendTr = []; }
  const T = v.saPendTr; T.push({ x: tip.x, y: tip.y, t }); while (T.length && T[0].t < t - 0.1) T.shift();
  const vs = T.length > 1 ? Math.sign(tip.x - T[T.length - 2].x) || 1 : 1;
  const trail = []; for (let i = 0; i < T.length - 1; i++) { const A = T[i], C = T[i + 1], n = Math.max(1, Math.round(Math.hypot(C.x - A.x, C.y - A.y))); for (let j = 0; j < n; j++) trail.push({ x: lerp(A.x, C.x, j / n), y: lerp(A.y, C.y, j / n), a: (i + 1) / T.length * 0.5 }); }
  Fx.kind('saPendF', { px: P.px, py: P.py, x: tip.x, y: tip.y, ang, len, vs: -vs, trail, t0: t, life: 1 / 30 });
  saCue(a, t, b => ({ x: b.tgt.x, y: b.tgt.y - 24 }), 0.5);
};
SA_FX.saPend = function (V, a, t, due, dir) {
  const P = saPendAt(a); if (!P) return;
  if (due('rift', a.t0 + 0.7)) { Fx.kind('saRift', { x: P.px, y: 14, ang: 0, len: 150, wid: 6, t0: a.t0 + 0.7, life: P.end - a.t0 - 0.7 + 0.4 }); Sfx.play('rvZap', a.t0 + 0.7 - t); V.lights.push({ x: P.px, y: 14, r: 70, col: [230, 230, 245], a: 0.3, t0: a.t0 + 0.7, life: 0.5 }); }
  P.sw.forEach((S, i) => { const kt = S.t0 + SA_PEND_D * 0.18; if (due('in' + i, kt)) Sfx.play('saChain', kt - t); });
  a.blows.forEach((b, i) => { if (b.tgt && due('h' + i, b.L)) { const x = b.tgt.x, y = b.tgt.y - 24, big = i === a.blows.length - 1; Fx.kind('saFlare', { x, y, t0: b.L, life: 0.3 }); saHitSpark(V, a, b, x, y, big ? 14 : 9); V.shake = { t0: b.L, amp: big ? 4 : 2, len: 0.12 }; } });
};
// Orbit: its hits land where they are on the orbit
{
  const c1 = View.contactAt;
  View.contactAt = function (a) {
    if (a.id === 'saOrbit' && this.F) { const O = saOrbitAt(a, this.F.t), A = this.artOf(a.target); if (O) return { x: Math.round(O.x) + 4, y: a.target.y - (A.hitY || 25) + Math.round(O.lift) }; }
    return c1.call(this, a);
  };
}

// ---------------------------------------------------------------- World's Seam (her ultimate, 2026-12-07)
// The world is cut along SA_SEAM_Y. Behind the fighters (drawSlowBack): the stage as drawn so far is copied, her void
// laid down, and the two halves of the copy drawn back pulled apart, the top up, the bottom down. In front of them
// (drawImpact): the jaws, each made of a piece of that same copy, with teeth. The thread and its needle are Fx.
const SA_SEAM_Y = 240;          // (the middle of the screen as the camera holds it)
Object.assign(SOUNDS, {
  // the world torn: a long rip, low and high at once
  saTear(S, t) { S.burst(t, { dur: 0.9, f: 900, f1: 180, type: 'bandpass', q: 0.8, gain: 0.35 }); S.burst(t, { dur: 0.35, f: 4200, f1: 1800, q: 2, gain: 0.12 }); S.thump(t, { f0: 70, f1: 30, dur: 0.6, gain: 0.3 }); },
  // the two halves meeting
  saSlam(S, t) { S.thump(t, { f0: 110, f1: 28, dur: 0.7, gain: 0.45 }); S.burst(t, { dur: 0.4, f: 500, f1: 90, type: 'lowpass', gain: 0.35 }); S.ring(t, { f: 147, dur: 1.6, gain: 0.08, parts: [1, 2.0, 2.7] }); },
});
// how far apart the halves are, 0 to 1
function saSeamOpen(a, t) {
  const W = a.saSeam; if (!W) return 0;
  if (t < W.open) return 0;
  // (a held breath: the world barely parts along the line, then it's flung apart)
  if (t < W.slam) return easeOut(clamp((t - W.open) / (W.opened - W.open), 0, 1));
  return 1 - clamp((t - (W.slam - 0.1)) / 0.1, 0, 1) ** 2;
}
let saSeamCv = null, saSeamCg = null;
function saSeamSnap(g) {
  const c = g.canvas; if (!saSeamCv) { saSeamCv = document.createElement('canvas'); saSeamCg = saSeamCv.getContext('2d'); }
  if (saSeamCv.width !== c.width || saSeamCv.height !== c.height) { saSeamCv.width = c.width; saSeamCv.height = c.height; }
  saSeamCg.setTransform(1, 0, 0, 1, 0, 0); saSeamCg.drawImage(c, 0, 0);
}
// the void: near black, a slow drift of white specks, faint level lines, the seam's own glow
function saVoidFill(g, t, cy) {
  const W = g.canvas.width, H = g.canvas.height;
  g.fillStyle = '#030306'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 140; i++) {
    const x = (hash2(i, 1, 811) * W + t * (8 + hash2(i, 2, 812) * 30) * (hash2(i, 3, 813) < 0.5 ? 1 : -1) % W + W) % W, y = hash2(i, 4, 814) * H;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * (1 + hash2(i, 5, 815) * 3) + i));
    g.globalAlpha = tw * (hash2(i, 6, 816) < 0.2 ? 1 : 0.45); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), APX, APX);
  }
  g.globalAlpha = 0.07; g.fillStyle = '#b8b8cc';
  for (let y = (Math.round(t * 20) % 24); y < H; y += 24) g.fillRect(0, y, W, 1);
  g.globalAlpha = 0.25; const gr = g.createLinearGradient(0, cy - 60, 0, cy + 60); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(220,220,240,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, cy - 60, W, 120);
  g.globalAlpha = 1;
}
function saSeamBack(V, g, a, t) {
  const W = a.saSeam; if (!W || t < W.build || t > W.slam + 0.9) return;
  const cy = LPAD + APX * SA_SEAM_Y, c = g.canvas, k = saSeamOpen(a, t);
  const sv = V.of(a.actor), bx = LPAD + APX * (sv ? sv.x - 20 : AW / 2);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (k > 0) {
    saVoidFill(g, t, cy);
    const up = Math.round(k * (cy + 8)), dn = Math.round(k * (c.height - cy + 8));
    g.drawImage(saSeamCv, 0, 0, c.width, cy, 0, -up, c.width, cy);
    g.drawImage(saSeamCv, 0, cy, c.width, c.height - cy, 0, cy + dn, c.width, c.height - cy);
    g.fillStyle = '#08030a'; g.globalAlpha = 0.4; g.fillRect(0, -up, c.width, cy); g.fillRect(0, cy + dn, c.width, c.height - cy); g.globalAlpha = 1;
    // the cut edges: white on the lip, dark just inside
    g.fillStyle = '#ffffff'; g.fillRect(0, cy - up - APX, c.width, APX); g.fillRect(0, cy + dn, c.width, APX);
    g.fillStyle = '#000000'; g.globalAlpha = 0.5; g.fillRect(0, cy - up - APX * 3, c.width, APX * 2); g.fillRect(0, cy + dn + APX, c.width, APX * 2); g.globalAlpha = 1;
  }
  // the line of the cut: drawn out from her blade both ways, a moment before the world parts; after the slam, the seam
  // glows white and fades
  if (t >= W.cut - 0.02 && t < W.open + 0.1) {
    const e = clamp((t - (W.cut - 0.02)) / 0.03, 0, 1), L = e * c.width * 1.2;
    g.fillStyle = '#ffffff'; g.fillRect(Math.max(0, bx - L), cy - APX, Math.min(c.width, bx + L) - Math.max(0, bx - L), APX * 2);
    g.globalAlpha = 0.4; g.fillRect(Math.max(0, bx - L), cy - APX * 3, Math.min(c.width, bx + L) - Math.max(0, bx - L), APX * 6); g.globalAlpha = 1;
  }
  if (t >= W.slam) { const f = 1 - clamp((t - W.slam) / 0.8, 0, 1); g.globalAlpha = f; g.fillStyle = '#ffffff'; g.fillRect(0, cy - APX, c.width, APX * 2); g.globalAlpha = f * 0.35; g.fillRect(0, cy - APX * 6, c.width, APX * 12); g.globalAlpha = 1; }
  g.restore();
}
// ---- the void sword (2026-12-07, in the jaws' place; then "more like simon's from clair 33": a huge broad slab of a
// blade, longer than she is tall, chipped along its back, its end squared off with a notch; ours is ash-pale with black
// void cracks through it). Drawn up out of the seam behind her, then three swings at ONE fighter: a chop down, a rising
// cut, and last it goes up out of sight and drops point first out of the sky onto them, a beam of light marking where.
// saBladeAt gives its hilt, its angle (degrees, 90 = pointing down), how much of it shows, and the smear.
const SA_BLADE_LEN = 132, SA_BLADE_IN = 0.36;
// the eight swings, round the one they're at (cx, cy their chest): where the hilt is (H; for the thrust, where it lunges
// from and to), the blade's angle raised (up), cocked (cock), through them (hit: null = straight at their chest) and
// carried on past (over). Angles in degrees, 90 = point down; a swing runs from cock to hit the way the numbers go.
const SA_SWINGS = [
  { H: [50, -50], up: -35, cock: -12, over: -24, turn: -1 },          // chop, down across their front
  { H: [-46, 42], up: 150, cock: 172, over: -26, turn: -1 },          // rising, from under them
  { H: [-58, -44], up: -150, cock: -172, over: 24, turn: 1 },         // backhand, over the top and down through
  { H: [58, 46], up: 60, cock: 38, over: 24, turn: 1 },               // under-sweep, round below and up through
  { thrust: true, H: [150, -4], H1: [64, -4], up: 180, cock: 180 },   // thrust, point first from her side
  { H: [50, -50], up: -35, cock: -12, over: -24, turn: -1 },          // chop again
  { H: [-46, 42], up: 150, cock: 172, over: -26, turn: -1 },          // rising again
  { drop: true },                                                     // the drop out of the sky
];
// an angle a turn round so it's within half a turn of another
const saNear = (ang, to) => ang + 360 * Math.round((to - ang) / 360);
function saBladeAt(V, a, t) {
  const W = a.saSeam, cl = a.blows.filter(b => b.def.saCleave != null && b.tgt); if (!W || !cl.length) return null;
  const sv = V.of(a.actor), sx = sv ? sv.x : a.actor.x, E0 = W.opened - 0.15, E1 = E0 + 0.8;
  const last = cl[cl.length - 1], X0 = last.L + 0.55, X1 = X0 + 0.45;
  if (t < E0 || t > X1) return null;
  const home = { x: sx - 34, y: SA_SEAM_Y - SA_BLADE_LEN };
  if (t < E1) { const k = easeOut((t - E0) / (E1 - E0)); return { x: home.x, y: SA_SEAM_Y - SA_BLADE_LEN * k, ang: 90, len: SA_BLADE_LEN * k, a: 1 }; }
  let prev = home, prevAng = 90;
  for (let i = 0; i < cl.length; i++) {
    const b = cl[i], S = SA_SWINGS[b.def.saCleave] || SA_SWINGS[0], tv = V.of(b.tgt), cx = b.tgt.x, cy = b.tgt.y - 24 + (tv && tv.lift || 0);
    const pre = S.drop ? 0.95 : SA_BLADE_IN, m0 = i ? cl[i - 1].L + 0.14 : E1, m1 = b.L - pre, hit0 = b.L - (S.drop ? 0.1 : 0.11);
    if (S.drop) {
      // up and out of sight above them, point down; the beam; then down through them, and it stays, quivering, then sinks
      const H = { x: cx, y: cy - 58 }, sky = { x: cx, y: cy - 288 };
      if (t < m1) { const k = smooth((t - m0) / Math.max(0.01, m1 - m0)); return { x: lerp(prev.x, sky.x, k), y: lerp(prev.y, sky.y, k * k), ang: lerp(prevAng, saNear(90, prevAng), Math.min(1, k * 1.5)), len: SA_BLADE_LEN, a: 1 }; }
      if (t < hit0) { const sh = Math.floor(t * 40) % 2 ? 1 : -1, k = (t - m1) / (hit0 - m1); return { x: sky.x + sh * (k > 0.6 ? 1 : 0), y: sky.y + 30 * smooth(k), ang: 90, len: SA_BLADE_LEN, a: 1, beam: k, bx: cx, by: cy }; }
      const k = clamp((t - hit0) / (b.L - hit0), 0, 1), y = lerp(sky.y + 30, H.y, k * k), out = t > X0 ? 1 - smooth((t - X0) / (X1 - X0)) : 1;
      return { x: H.x + (t > b.L && t < b.L + 0.3 ? (Math.floor(t * 50) % 2 ? 1 : -1) : 0), y: y + (1 - out) * 50, ang: 90, len: SA_BLADE_LEN, a: out, fall: t < b.L ? k : 0 };
    }
    const H = { x: cx + S.H[0], y: cy + S.H[1] }, up = saNear(S.up, prevAng), d = up - S.up, cock = S.cock + d;
    // (through their chest from the hilt, taken the way the swing turns)
    let hit = S.thrust ? cock : Math.atan2(cy - H.y, cx - H.x) / D2R + d;
    if (!S.thrust) { while (S.turn < 0 && hit > cock) hit -= 360; while (S.turn > 0 && hit < cock) hit += 360; }
    if (t < m1) { const k = smooth((t - m0) / Math.max(0.01, m1 - m0)); return { x: lerp(prev.x, H.x, k), y: lerp(prev.y, H.y, k), ang: lerp(prevAng, up, k), len: SA_BLADE_LEN, a: 1 }; }
    if (t < hit0) {
      const k = smooth((t - m1) / (hit0 - m1)), sh = k > 0.6 ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
      const pull = S.thrust ? 26 * k : 0;          // (the thrust draws back before it goes)
      return { x: H.x + sh + pull, y: H.y, ang: lerp(up, cock, k), len: SA_BLADE_LEN, a: 1 };
    }
    if (t < b.L + 0.14) {
      const k = t < b.L ? ((t - hit0) / (b.L - hit0)) ** 2 : 1;
      if (S.thrust) {
        const H1 = { x: cx + S.H1[0], y: cy + S.H1[1] }, f = t > b.L ? easeOut(clamp((t - b.L) / 0.12, 0, 1)) : 0;
        return { x: lerp(H.x + 26, H1.x, k) - 14 * f, y: lerp(H.y, H1.y, k), ang: cock, len: SA_BLADE_LEN, a: 1, stab: t < b.L + 0.06 ? k : 0 };
      }
      const over = t > b.L ? easeOut(clamp((t - b.L) / 0.12, 0, 1)) * S.over : 0;
      return { x: H.x, y: H.y, ang: lerp(cock, hit, k) + over, len: SA_BLADE_LEN, a: 1, swing: t < b.L + 0.06, ang0: lerp(cock, hit, Math.max(0, k - 0.5)) };
    }
    prev = S.thrust ? { x: cx + S.H1[0] - 14, y: cy + S.H1[1] } : H; prevAng = S.thrust ? cock : hit + S.over;
  }
  return null;
}
// the blade: a broad slab. Pale ash body with darker grain, black void cracks through it, a white cutting edge, a dark
// spine chipped in places, the end squared off with a notch; a black flame off the spine; a heavy guard and a long grip
FX_KINDS.saSwordF = function (q, e, u, dt, t) {
  const { x, y, len } = e, an = e.ang * D2R, c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c, A = e.a;
  if (len < 2 || A <= 0) return;
  // the light from the sky onto them, before the drop
  if (e.beam != null) { const w = 3 + 10 * e.beam; for (let yy = 0; yy < e.by + 30; yy += 1) for (let xx = -w; xx <= w; xx += 1) { const f = 1 - Math.abs(xx) / (w + 1); saPx(q, e.bx + xx, yy, Math.abs(xx) < 2 ? '#ffffff' : '#c8c8dc', A * f * (0.15 + 0.35 * e.beam)); }
  }
  // a thrust: streaks behind it, along its line
  if (e.stab) for (let i = 0; i < 7; i++) { const off = (i - 3) * 4, L = 50 * e.stab; for (let dd = 0; dd < L; dd++) saPx(q, x - c * (dd + 30) + nx * off, y - s * (dd + 30) + ny * off, '#ffffff', 0.45 * (1 - dd / L)); }
  // speed lines as it falls
  if (e.fall) for (let i = 0; i < 9; i++) { const ox = (i - 4) * 4, L = 40 + 30 * hash2(i, Math.floor(t * 30), 971); for (let d = 0; d < L; d++) saPx(q, x + ox, y - d - 10, '#ffffff', 0.5 * (1 - d / L) * e.fall); }
  // the smear of a swing: a fan of white from the hilt
  if (e.swing && e.ang0 != null) {
    const a0 = e.ang0 * D2R, n = 18;
    for (let i = 0; i <= n; i++) { const f = i / n, aa = lerp(a0, an, f), cc = Math.cos(aa), ss = Math.sin(aa);
      for (let d = len * 0.3; d < len + 8; d += 1) saPx(q, x + cc * d, y + ss * d, f > 0.7 ? '#ffffff' : '#9a9aae', A * (0.15 + 0.65 * f) * (d / len)); }
  }
  saGlow(q, x + c * len * 0.6, y + s * len * 0.6, len * 0.6, 0.05 * A);
  // grip and pommel, then the guard
  for (let d = -26; d < 0; d += 0.5) for (let w = -2; w <= 2; w += 0.5) saPx(q, x + c * d + nx * w, y + s * d + ny * w, Math.abs(w) > 1.5 ? '#0a0a10' : (Math.floor(-d / 3) % 2 ? '#2a2a34' : '#4a4a58'), A);
  for (let w = -4; w <= 4; w += 0.5) for (let d = -30; d <= -26; d += 0.5) saPx(q, x + c * d + nx * w, y + s * d + ny * w, Math.abs(w) > 3 || d < -29 ? '#0a0a10' : '#b8b8c8', A);
  for (let w = -19; w <= 19; w += 0.5) for (let d = -2; d <= 3; d += 0.5) saPx(q, x + c * d + nx * w, y + s * d + ny * w, Math.abs(w) > 18 || d < -1.5 || d > 2.5 ? '#0a0a10' : Math.abs(w) < 3 ? '#ffffff' : '#3a3a48', A);
  // the slab
  const W0 = 14;
  for (let d = 3; d <= len; d += 0.5) {
    const f = d / len, Di = Math.floor(d);
    // the edge side runs straight; at the end it's cut square, the edge corner clipped and a notch in the end
    let wEdge = W0, wBack = W0;
    if (f > 0.93) wEdge = W0 - (f - 0.93) / 0.07 * 9;
    const chip = hash2(Math.floor(d / 7), 3, 972) < 0.3 ? 2.5 * Math.sin(((d % 7) / 7) * Math.PI) : 0;          // chips out of the spine
    wBack = W0 - chip;
    const notch = f > 0.965 && Math.abs(-wBack * 0.2) >= 0;
    for (let n = -wBack; n <= wEdge; n += 0.5) {
      if (notch && n > -5 && n < 1 && f > 0.975) continue;          // the notch in the end
      const edge = n > wEdge - 1.6, spine = n < -wBack + 1.2, endCap = f > 0.985;
      // grain: soft bands down its length; cracks: thin black lines that wander along it
      const band = (Math.sin(n * 0.7 + Math.floor(d / 9) * 1.3) + 1) / 2, crack = Math.abs(n - (Math.sin(d * 0.11) * 6 + Math.sin(d * 0.37) * 2)) < 0.5 || Math.abs(n + 4 - Math.sin(d * 0.19 + 2) * 4) < 0.4 && f > 0.3 && f < 0.8;
      const col = endCap || spine ? '#0a0a10' : edge ? '#ffffff' : crack ? '#08080c' : band > 0.75 ? '#b8b8c6' : band > 0.35 ? '#8e8ea0' : '#6a6a7c';
      saPx(q, x + c * d + nx * n, y + s * d + ny * n, col, A);
    }
    // the black flame off the spine
    if (Di % 3 === 0 && f < 0.95) { const h = 2 + 6 * hash2(Di, Math.floor(t * 14), 931) * (1 - f * 0.5); for (let k = 1; k < h; k++) saPx(q, x + c * (d + k * 0.6) - nx * (wBack + k), y + s * (d + k * 0.6) - ny * (wBack + k), k > h - 1.5 ? '#ffffff' : '#0a0a10', A * (1 - k / h) * 0.9); }
  }
  q.globalAlpha = 1;
};
// the thread: a path of stitches from her blade, over and down through each of them; at the end pulled straight
function saStitchPath(V, a) {
  const W = a.saSeam, st = a.blows.filter(b => b.def.saStitch && b.tgt); if (!W || !st.length) return null;
  const sv = V.of(a.actor), P = [{ x: sv.x - 22, y: sv.y + (sv.lift || 0) - 30, t: W.s0 - 0.5 }];
  for (const b of st) { const tv = V.of(b.tgt), x = b.tgt.x, cy = b.tgt.y - 24 + (tv && tv.lift || 0);
    P.push({ x: x + 10, y: cy - 46, t: b.L - 0.24 }, { x, y: cy, t: b.L }, { x: x - 8, y: cy + 24, t: b.L + 0.16 }); }
  return P;
}
FX_KINDS.saThreadF = function (q, e) {
  const P = e.P; if (P.length < 2) return;
  for (let i = 0; i < P.length - 1; i++) { const A = P[i], B = P[i + 1], n = Math.max(1, Math.round(Math.hypot(B.x - A.x, B.y - A.y)));
    for (let j = 0; j < n; j++) { const x = lerp(A.x, B.x, j / n), y = lerp(A.y, B.y, j / n); saPx(q, x + 1, y + 1, '#000000', 0.5 * e.a); saPx(q, x, y, '#ffffff', e.a); } }
  const H = P[P.length - 1]; if (e.needle) { saGlow(q, H.x, H.y, 10, 0.3); for (let d = -3; d <= 3; d++) saPx(q, H.x + d * e.nx, H.y + d * e.ny, '#ffffff'); }
  q.globalAlpha = 1;
};
SA_AFTER.saSeam = function (V, a, t, v, p) {
  const W = a.saSeam; if (!W) return;
  const k = saSeamOpen(a, t);
  // the party (and she) hang in the void while it's open: lifted, swaying
  if (k > 0) {
    for (const u of V.F.living('hero')) { const tv = V.of(u); if (tv) tv.lift = (tv.lift || 0) - Math.round(k * (8 + Math.sin(t * 2.2 + u.id * 1.7) * 2)); }
    v.lift = (v.lift || 0) - Math.round(k * (6 + Math.sin(t * 1.8) * 2));
  }
  // the sword
  const B = saBladeAt(V, a, t);
  if (B) Fx.kind('saSwordF', Object.assign({ t0: t, life: 1 / 30 }, B));
  // (no ring on the target for the sword, the user: "no tell for the hits tho on the target": read the sword itself)
  // the thread
  const P = saStitchPath(V, a); if (!P || t < P[0].t || t > W.slam + 0.3) return;
  const pts = [P[0]]; let nx = 1, ny = 0;
  for (let i = 1; i < P.length; i++) { if (t >= P[i].t) pts.push(P[i]); else { const A = P[i - 1], B = P[i], s = (t - A.t) / (B.t - A.t); pts.push({ x: lerp(A.x, B.x, s), y: lerp(A.y, B.y, s) }); const l = Math.hypot(B.x - A.x, B.y - A.y) || 1; nx = (B.x - A.x) / l; ny = (B.y - A.y) / l; break; } }
  // pulled tight at the end: every point drawn to the straight line from her blade to the last stitch
  if (t > W.slam - 0.14) { const s = smooth((t - (W.slam - 0.14)) / 0.14), A = P[0], B = pts[pts.length - 1]; for (let i = 1; i < pts.length - 1; i++) { const f = i / (pts.length - 1); pts[i] = { x: lerp(pts[i].x, lerp(A.x, B.x, f), s), y: lerp(pts[i].y, lerp(A.y, B.y, f), s) }; } }
  Fx.kind('saThreadF', { P: pts, needle: t < W.slam - 0.14, nx, ny, a: t > W.slam ? 1 - (t - W.slam) / 0.3 : 1, t0: t, life: 1 / 30 });
};
SA_FX.saSeam = function (V, a, t, due, dir) {
  const W = a.saSeam; if (!W) return;
  if (due('dim', a.t0 + 0.4)) Sfx.play('rvIgnite', a.t0 + 0.4 - t);
  if (due('build', W.build)) Sfx.play('saHole', W.build - t);
  if (due('cut', W.cut)) { Sfx.play('saTear', W.cut - t); Sfx.play('rvThunder', W.cut - t); V.shake = { t0: W.cut, amp: 6, len: 0.4 }; V.lights.push({ x: AW / 2, y: SA_SEAM_Y, r: 320, col: [245, 245, 255], a: 0.55, t0: W.cut, life: 0.25 }); }
  if (due('part', W.open)) Sfx.play('saHole', W.open - t);
  if (due('draw', W.opened - 0.15)) { Sfx.play('saTear', W.opened - 0.15 - t); Sfx.play('saBell', W.opened + 0.5 - t); }
  a.blows.forEach((b, i) => {
    const u = b.tgt; if (!u) return;
    const cv = b.def.saCleave != null, drop = cv && SA_SWINGS[b.def.saCleave] && SA_SWINGS[b.def.saCleave].drop, pre = drop ? 0.95 : SA_BLADE_IN;
    if (cv && due('lift' + i, b.L - pre)) { Sfx.play('saTick', b.L - pre - t); Sfx.play(drop ? 'saStop' : 'rvIgnite', b.L - pre - t); }
    if (cv && due('chop' + i, b.L - 0.13)) Sfx.play('rvThrust', b.L - 0.13 - t);
    if (cv && due('cl' + i, b.L)) { V.lights.push({ x: u.x, y: u.y - 30, r: 110, col: [240, 240, 255], a: 0.45, t0: b.L, life: 0.2 }); Fx.ring({ x: u.x, y: u.y - 24, t0: b.L, r0: 6, r1: 60, ry: 0.5, life: 0.35, tones: SA_RT }); Sfx.play('rvSnap', b.L - t); }
    if (drop && due('drop' + i, b.L)) { Sfx.play('saSlam', b.L - t); V.lights.push({ x: u.x, y: u.y - 40, r: 200, col: [245, 245, 255], a: 0.6, t0: b.L, life: 0.3 }); Fx.ring({ x: u.x, y: u.y, t0: b.L, r0: 10, r1: 120, ry: 0.3, life: 0.5, tones: SA_RT }); }
    if (cv && due('jaw' + i, b.L)) { const tv = saTv(V, u), y = tv.y - 24 + (V.of(u) && V.of(u).lift || 0); Fx.kind('saFlare', { x: tv.x, y, t0: b.L, life: 0.4 }); saHitSpark(V, a, b, tv.x, y, 10); Fx.sparks({ x: tv.x, y, dx: 0, dy: -1, n: 10, speed: 200, t0: b.L, life: 0.4, tones: SA_RT }); Fx.sparks({ x: tv.x, y, dx: 0, dy: 1, n: 8, speed: 160, t0: b.L, life: 0.35, tones: SA_RT }); V.shake = { t0: b.L, amp: 6, down: true, len: 0.25 }; }
    if (b.def.saStitch && due('st' + i, b.L)) { const tv = saTv(V, u), y = tv.y - 24 + (V.of(u) && V.of(u).lift || 0); Fx.kind('saFlare', { x: tv.x, y, t0: b.L, life: 0.3 }); saHitSpark(V, a, b, tv.x, y, b.saLast ? 16 : 7); Sfx.play('saChain', b.L - 0.24 - t); }
  });
  if (due('slam', W.slam)) {
    Sfx.play('saSlam', W.slam - t); Sfx.play('saBell', W.slam + 0.05 - t);
    V.shake = { t0: W.slam, amp: 10, len: 0.6 }; V.lights.push({ x: AW / 2, y: SA_SEAM_Y, r: 300, col: [245, 245, 255], a: 0.45, t0: W.slam, life: 0.3 });
    Fx.ring({ x: AW / 2, y: SA_SEAM_Y, t0: W.slam, r0: 20, r1: 340, ry: 0.12, life: 0.5, tones: SA_RT });
  }
};
{
  // the world behind them, cut
  const sb0 = View.drawSlowBack;
  View.drawSlowBack = function (g, t) {
    const a = this.F && (this.F.act || this.F.lastAct), on = a && a.id === 'saSeam' && a.saSeam && t >= a.saSeam.build && t <= a.saSeam.slam + 0.9;
    if (on) saSeamSnap(g);          // (the world before the light goes: the halves and the jaws are made of it)
    sb0.call(this, g, t);
    if (on) saSeamBack(this, g, a, t);
  };
  // the cut's impact frame: the world turned to its negative for a blink, a white line through it
  const im2 = View.drawImpact;
  View.drawImpact = function (g, t) {
    im2.call(this, g, t);
    const a = this.F && this.F.act, W = a && a.id === 'saSeam' && a.saSeam; if (!W) return;
    const q = t - W.cut; if (q < 0 || q > 0.09) return;
    g.save(); g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffffff'; g.fillRect(-LPAD, SA_SEAM_Y - 1, AW + LPAD * 2, 3); g.restore();
  };
  // the light goes before the cut
  const cd0 = ART.sableGC.cineDark;
  ART.sableGC.cineDark = function (V, a, t) {
    if (a.id !== 'saSeam') return cd0.call(this, V, a, t);
    const W = a.saSeam; if (!W) return 0;
    const q = t - a.t0;
    return 0.6 * smooth(clamp((q - 0.4) / 0.6, 0, 1)) * (1 - smooth(clamp((t - W.slam - 0.2) / 0.6, 0, 1)));
  };
}

// ---- World's Seam's opening (2026-12-07, the user: "the opening looks tacky i meant like slowmo or other dramatic
// effects like even sable doing some sort of animation before"): an iaido draw in slow motion. The fight clock slows
// as she half turns, blade back (W.slow to the cut), the camera in close on her; a glint runs up her blade and her eye
// catches the light; the cut is one frame, then the clock all but stops on it; she slides the blade home slowly; on the
// click (W.open) the clock comes back and the world comes apart while the camera pulls out.
const SA_SEAM_RATE = 0.3;
// a small four-point glint
FX_KINDS.saGlintF = function (q, e) { const r = Math.round(e.r); saGlow(q, e.x, e.y, r * 3, 0.25); for (let d = -r; d <= r; d++) { const a = 1 - Math.abs(d) / (r + 1); saPx(q, e.x + d, e.y, '#ffffff', a); saPx(q, e.x, e.y + d, '#ffffff', a); } saPx(q, e.x, e.y, '#ffffff'); q.globalAlpha = 1; };
function saSeamRate(a, t) {
  const W = a.saSeam; if (!W) return 1;
  if (t < W.slow) return 1;
  if (t < W.cut - 0.04) return lerp(1, SA_SEAM_RATE, smooth((t - W.slow) / 0.25));
  if (t < W.cut) return 1;                                                          // (the cut itself at full speed)
  if (t < W.cut + 0.08) return 0.06;                                                 // (held on it)
  if (t < W.open) return 0.45;                                                       // (the blade slid home, slowly)
  return lerp(0.45, 1, smooth((t - W.open) / 0.3));
}
{
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act;
    return a && a.id === 'saSeam' && a.saSeam && Settings.motion !== 'reduced' ? r * saSeamRate(a, t) : r;
  };
  // the camera: in close on her through the draw, a kick on the cut, out wide as the world parts
  const cc0 = ART.sableGC.cineCam;
  ART.sableGC.cineCam = function (V, a, t, c) {
    if (a.id !== 'saSeam' || !a.saSeam || Settings.motion === 'reduced') return cc0 ? cc0.call(this, V, a, t, c) : null;
    const W = a.saSeam, sv = V.of(a.actor); if (!sv) return null;
    const close = { x: sv.x - 8, y: a.actor.y - 40, z: 2.4 };
    let k = 0;
    if (t >= W.build && t < W.open) k = smooth((t - W.build) / (W.cut - W.build));
    else if (t >= W.open && t < W.open + 0.7) k = 1 - smooth((t - W.open) / 0.7);
    if (k <= 0) return null;
    const kick = t >= W.cut && t < W.cut + 0.4 ? Math.exp(-(t - W.cut) * 10) * 0.25 : 0;
    return { x: lerp(c.x, close.x, k), y: lerp(c.y, close.y, k), z: lerp(c.z, close.z, k) * (1 + kick) };
  };
}
// her rise, the glint and the eye, the sounds of the draw
{
  const af0 = SA_AFTER.saSeam;
  SA_AFTER.saSeam = function (V, a, t, v, p) {
    af0(V, a, t, v, p);
    const W = a.saSeam; if (!W || t > W.open + 0.4) return;
    // she comes up off the ground as the light goes
    v.lift = (v.lift || 0) - Math.round(8 * smooth(clamp((t - a.t0 - 0.3) / 0.8, 0, 1)));
    // a white star runs up the blade she has drawn back (low behind her), and her eye catches the light
    const dir = v.flip ? -1 : 1, g0 = W.cut - 0.55, g1 = W.cut - 0.15;
    if (t >= g0 && t < g1) { const k = (t - g0) / (g1 - g0), gx = v.x - dir * lerp(4, 26, k), gy = v.y + (v.lift || 0) - lerp(14, 22, k); Fx.kind('saGlintF', { x: Math.round(gx), y: Math.round(gy), r: 3 + 2 * Math.sin(k * Math.PI), t0: t, life: 1 / 30 }); }
    if (t >= W.cut - 0.14 && t < W.cut) Fx.kind('saGlintF', { x: v.x - dir * 2, y: v.y + (v.lift || 0) - 49, r: 4, t0: t, life: 1 / 30 });
  };
  const fx0 = SA_FX.saSeam;
  SA_FX.saSeam = function (V, a, t, due, dir) {
    fx0(V, a, t, due, dir);
    const W = a.saSeam; if (!W) return;
    if (due('slowS', W.slow)) Sfx.play('slowmo', W.slow - t);
    if (due('glint', W.cut - 0.55)) Sfx.play('rvSwish', W.cut - 0.55 - t);
    if (due('click', W.open)) { Sfx.play('saTick', W.open - t); Sfx.play('saBell', W.open + 0.02 - t); }
  };
}

// ---------------------------------------------------------------- The Other Side: her world (plan 21, 2026-12-07)
// Behind the fighters (drawSlowBack, outermost, so the Seam's cut is made of her void once she's in it):
//   drain: the stage goes black and white inside a circle growing out from her, a thin white ring at its edge;
//   lift:  the black and white stage lifts away in bands, the bottom first, each rising, thinning and shedding white ash;
//   after: her void and a faint floor, for the rest of the fight; when she falls it fades and the stage comes back.
// Stage.drawFront (the near trees and posts) is left out while the void is there.
Object.assign(SOUNDS, {
  // the colour going: a low bell bent down, a long breath out, the floor of it
  saDrain(S, t) { S.ring(t, { f: 196, dur: 2.4, gain: 0.09, parts: [1, 1.5, 2.01] }); S.burst(t, { dur: 1.8, f: 340, f1: 60, type: 'lowpass', gain: 0.22 }); S.thump(t, { f0: 58, f1: 22, dur: 1.4, gain: 0.32 }); },
  // the world lifting away: a high airy rush going up, a faint chime under it
  saLift(S, t) { S.burst(t, { dur: 1.5, f: 900, f1: 5200, type: 'bandpass', q: 0.7, gain: 0.16 }); S.ring(t + 0.25, { f: 784, dur: 1.6, gain: 0.035, parts: [1, 1.5] }); },
});
let saWorldCv = null, saWorldCg = null, saWorldCapture = null;
function saWorldOf(V) { const u = V.F && V.F.units.find(q => q.kind === 'sable'); return u && u.mem && u.mem.worldAt ? { u, W: u.mem.worldAt } : null; }
// 0 while she stands; up to 1 as her world falls away after she's down
function saWorldGone(V, u, t) { const v = V.of(u); if (v && v.fallT != null && FALL.sable) { const f0 = v.fallFromT === v.fallT ? Math.max(v.fallT, v.fallShownT) : t; return clamp((t - f0 - 2.5) / 1.6, 0, 1); } return v && v.fallT != null ? clamp((t - v.fallT - 0.6) / 1.6, 0, 1) : 0; }          // (plan 30: after her own fall has cut her away)
// the floor of the void: a white line at the horizon, faint rows closing in towards it, faint lines to one far point
function saWorldFloor(g, t) {
  const c = g.canvas, hy = LPAD + APX * (FIGHT_Y - 74), bot = c.height, vx = c.width / 2;
  g.fillStyle = '#ffffff';
  g.globalAlpha = 0.12; g.fillRect(0, hy, c.width, APX);
  g.globalAlpha = 0.06; g.fillRect(0, hy - APX * 2, c.width, APX * 5);
  for (let i = 1; i < 12; i++) { const y = Math.round(hy + (bot - hy) * (i / 11) ** 2.2); g.globalAlpha = 0.02 + 0.035 * (i / 11); g.fillRect(0, y, c.width, APX); }
  g.strokeStyle = '#ffffff'; g.lineWidth = APX;
  for (let i = -6; i <= 6; i++) { g.globalAlpha = 0.025; g.beginPath(); g.moveTo(vx, hy); g.lineTo(vx + i * c.width * 0.16, bot); g.stroke(); }
}
{
  const sb1 = View.drawSlowBack;
  View.drawSlowBack = function (g, t) {
    const S = saWorldOf(this);
    if (!S || t < S.W.drain) return sb1.call(this, g, t);
    const W = S.W, c = g.canvas, sv = this.of(S.u), cx = LPAD + APX * (sv ? sv.x : AW * 0.7), cy = LPAD + APX * (S.u.y - 30);
    if (t < W.lift || saWorldCapture !== W) {
      if (!saWorldCv) { saWorldCv = document.createElement('canvas'); saWorldCg = saWorldCv.getContext('2d'); }
      if (saWorldCv.width !== c.width || saWorldCv.height !== c.height) { saWorldCv.width = c.width; saWorldCv.height = c.height; }
      // Filter once at capture. Every strip shares this frozen frame.
      saWorldCg.filter = SA_BW_FILTER;
      saWorldCg.drawImage(c, 0, 0);
      saWorldCg.filter = 'none';
      saWorldCapture = W;
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (t < W.lift) {
      const k = clamp((t - W.drain) / (W.lift - W.drain - 0.05), 0, 1), R = easeOut(k) * Math.hypot(c.width, c.height);
      g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.drawImage(saWorldCv, 0, 0); g.restore();
      g.strokeStyle = '#ffffff'; g.lineWidth = APX; g.globalAlpha = 0.8 * (1 - k * k);
      g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    } else {
      const gone = saWorldGone(this, S.u, t), q = t - W.lift;
      g.globalAlpha = 1 - gone;
      if (gone < 1) {
        g.save(); saVoidFill(g, t, -9999); g.restore();
        g.globalAlpha = 1 - gone; saWorldFloor(g, t);
      }
      // the world going up as ash, in bands, the bottom first
      if (q < 1.7) {
        const n = 18, bh = Math.ceil(c.height / n);
        for (let i = 0; i < n; i++) {
          const d = (n - 1 - i) / n * 0.7, k = clamp((q - d) / 0.9, 0, 1); if (k >= 1) continue;
          const e = k * k, y = i * bh - e * bh * 4;
          g.globalAlpha = 1 - e; g.drawImage(saWorldCv, 0, i * bh, c.width, bh, 0, Math.round(y), c.width, bh);
          if (k > 0) for (let j = 0; j < 26; j++) {
            const x = hash2(i, j, 951) * c.width, rise = k * (30 + hash2(i, j, 952) * 90) * APX;
            g.globalAlpha = (1 - k) * (0.4 + 0.6 * hash2(i, j, 953)); g.fillStyle = '#ffffff';
            g.fillRect(Math.round(x + Math.sin(k * 6 + j) * 6), Math.round(y + bh * hash2(i, j, 954) - rise), APX, APX);
          }
        }
      }
    }
    g.restore();
    sb1.call(this, g, t);
  };
  // the near things of the stage belong to the world she took away
  const df0 = Stage.drawFront;
  Stage.drawFront = function (g) {
    const V = View, S = App.screen === 'fight' && V.F ? saWorldOf(V) : null, t = V.F ? V.F.t : 0;
    if (S && t >= S.W.lift + 0.4 && saWorldGone(V, S.u, t) < 0.5) return;
    return df0.call(this, g);
  };
  // the camera: close on her as she goes still and her hand comes up; out again as the colour goes
  const cc1 = ART.sableGC.cineCam;
  ART.sableGC.cineCam = function (V, a, t, c) {
    if (a.id !== 'saWorld' || !a.saWorld || Settings.motion === 'reduced') return cc1 ? cc1.call(this, V, a, t, c) : null;
    const W = a.saWorld, sv = V.of(a.actor); if (!sv) return null;
    const close = { x: sv.x - 6, y: a.actor.y - 34, z: 2.1 };
    let k = 0;
    if (t >= W.still - 0.3 && t < W.drain) k = smooth((t - (W.still - 0.3)) / (W.raise - W.still + 0.3));
    else if (t >= W.drain && t < W.drain + 0.9) k = 1 - smooth((t - W.drain) / 0.9);
    if (k <= 0) return null;
    return { x: lerp(c.x, close.x, k), y: lerp(c.y, close.y, k), z: lerp(c.z, close.z, k) };
  };
  // the glint on her raised hand as it closes; her eye under her bowed head
  SA_AFTER.saWorld = function (V, a, t, v, p) {
    const W = a.saWorld; if (!W) return;
    const dir = v.flip ? -1 : 1;
    if (t >= W.still + 0.4 && t < W.still + 0.75) Fx.kind('saGlintF', { x: v.x - dir * 2, y: v.y + (v.lift || 0) - 44, r: 3, t0: t, life: 1 / 30 });
    if (t >= W.drain - 0.12 && t < W.drain + 0.08) Fx.kind('saGlintF', { x: v.x + dir * 5, y: v.y + (v.lift || 0) - 40, r: 5, t0: t, life: 1 / 30 });
  };
  SA_FX.saWorld = function (V, a, t, due, dir) {
    const W = a.saWorld; if (!W) return;
    if (due('wTick', W.drain - 0.05)) Sfx.play('saTick', W.drain - 0.05 - t);
    if (due('wDrain', W.drain)) Sfx.play('saDrain', W.drain - t);
    if (due('wLift', W.lift)) Sfx.play('saLift', W.lift - t);
  };
}

// ---------------------------------------------------------------- (plan 30) her entrance and her fall
// The user, 2026-12-09: "make bosses each have a unique entrance and death/fall animation". Hers are time, gravity and
// void, like everything of hers, and nothing borrowed from the rival (no bolts, no landings, no dash-ins).
// HER ENTRANCE (ARRIVE.sable, 3.1 s, star: the boss's way in). A clock ticks in the dark, faster and faster. Thin white
// rings close in on one point over the floor, and her six orbs come spiralling in out of nowhere, pulled by it. On the
// last tick a white seam opens in the air, her height, and shuts: everything near it is drawn IN (a ring closing, motes
// flying inward: a blast run backward; the WOW), and she is there, down on one knee, black to the edge, one white eye
// lit. The colour comes into her from nothing as she rises, slowly, her void flame catching; she lays the two flats
// together before her and draws the edges apart with a ring.
// HER FALL (FALL.sable, 2.9 s, then gone). Struck back; down on one knee, both blades driven into the floor, head
// bowed; her orbs drop out of the air one after another like stones (gravity lets go of them) and the flame gutters;
// the colour drains out of her to black; her eye flares once; then one great white slash shears through her, the
// slash her own void keeps making, and she comes apart into white ash, the orbs drawn into where she knelt.
{
  const P = SA_POSES, add = (n, o) => { P[n] = Object.assign({}, CAST_BASE, { fl: 1, face: 0, gls: 0, noFar: 0 }, o); };
  add('arKneel', { ff: 10, fb: -10, drop: 10, lean: 7, tip: 18, rEx: 4, rEy: -16, rHx: 8, rHy: -12, wa: 140, lEx: -4, lEy: -16, lHx: -7, lHy: -12, wb: 160 });
  add('arRise', Object.assign({}, P.idle, { tip: 14, drop: 5 }));
  add('arLay', { ff: 10, fb: -9, drop: 4, lean: 3, tip: 6, rEx: 6, rEy: -21, rHx: 11, rHy: -23, wa: -8, lEx: 6, lEy: -20, lHx: 10, lHy: -22, wb: -8 });
  add('arApart', Object.assign({}, P.arLay, { wa: -26, wb: 14, tip: 8 }));
  add('sfStag', Object.assign({}, P.hurt, { drop: 2, lean: -6, tip: -14, face: 1 }));
  add('sfKneel', { ff: 10, fb: -10, drop: 9, lean: 6, tip: 12, rEx: 5, rEy: -17, rHx: 10, rHy: -15, wa: 88, lEx: -2, lEy: -17, lHx: 4, lHy: -15, wb: 92, face: 1 });
  add('sfKneelF', Object.assign({}, P.sfKneel, { drop: 10, tip: 16, face: 0 }));
  add('sfBow', Object.assign({}, P.sfKneel, { drop: 10, tip: 22, lean: 8, face: 0 }));
}
// her stage position for a point of her own art (facing as drawn)
const saAt = (v, pt) => ({ x: v.flip ? v.x - pt.x - 0.5 : v.x + pt.x, y: v.y + (v.lift || 0) + pt.y });
// where an orb sits in the ring behind her back at time t (as sable.js draws them)
function saRingPos(O, i, t) {
  const an = t * 0.55 + i * TAU / SA_VOID.orbs, bob = Math.sin(t * 2.1 + i * 1.7) * 1.2, R = 15 + Math.sin(t * 0.9) * 0.6;
  return { x: O.x + Math.cos(an) * R, y: O.y + Math.sin(an) * R * 0.92 + bob };
}
function saBackOf(v, p) { const G = saRig(p); return saAt(v, { x: (G.sR.x + G.sL.x) / 2 - 9, y: G.sR.y - 10 }); }
// (sable.js state asks) her entrance or her fall now: { hidden, gone, k (the void's strength), orbs(back, t) }, or null
function saLife(v, p, t) {
  const F = View.F; if (!F) return null;
  const t0 = F.arrive && F.arrive[v.u.id], A = ARRIVE.sable;
  if (t0 != null && A && t < t0 + A.len && !v.u.down) {
    const s = t - t0;
    return { hidden: s < 0.95, k: smooth(clamp((s - 1.0) / 1.0, 0, 1)) };
  }
  const S = FALL.sable;
  if (S && v.u.down && v.fallT !== null) {
    if (v.fallFromT !== v.fallT) return { k: 1 };
    const f0 = Math.max(v.fallT, v.fallShownT), s = t - f0;
    if (v.saDropT !== v.fallT) { v.saDropT = v.fallT; v.saDrop = []; }
    return {
      gone: s > 2.62, k: s < 1 ? 1 : lerp(1, 0.35, clamp(s - 1, 0, 1)),
      orbs: (back, tt) => {
        const out = [], fl = v.y - 3, cx = v.x;
        for (let i = 0; i < SA_VOID.orbs; i++) {
          const td = 1.0 + i * 0.1;
          if (s < td) { out.push(saRingPos(back, i, tt)); continue; }
          if (!v.saDrop[i]) v.saDrop[i] = Object.assign(saRingPos(back, i, tt), { bx: back.x });
          const o = v.saDrop[i], dt = s - td, tl = Math.sqrt(2 * Math.max(1, fl - o.y) / 500);
          let y = dt < tl ? o.y + 250 * dt * dt : fl - 5 * bump(dt, tl, 0.22), x = o.x + (o.x - o.bx) * 1.6 * easeOut(Math.min(1, dt / (tl + 0.2)));          // (out to the sides as they drop, so they're seen)
          if (s > 2.42) { const k = easeIn(clamp((s - 2.42) / 0.16, 0, 1)); if (k >= 1) { out.push(null); continue; } x = lerp(x, cx, k); y = lerp(y, v.y - 14, k); }
          out.push({ x, y });
        }
        return out;
      },
    };
  }
  return null;
}
// thin white rings closing on a point (gravity drawing space in), one after another, flattened
FX_KINDS.saArrWell = function (q, e, u, dt, t) {
  for (let j = 0; j < 4; j++) {
    const k = (dt - j * 0.22) / 0.5; if (k < 0 || k > 1) continue;
    const r = 70 * (1 - easeIn(k)) + 2, n = Math.ceil(r * 5), a = Math.min(1, k * 3) * 0.75;
    for (let i = 0; i < n; i++) { const th = i / n * TAU; if (hash2(i, j, 701) < 0.25) continue; saPx(q, e.x + Math.cos(th) * r, e.y + Math.sin(th) * r * 0.45, i % 3 ? '#a8a8bc' : '#ffffff', a); }
  }
  q.globalAlpha = 1;
};
// her six orbs, pulled in out of nowhere: each spirals in from far off to its place in the ring behind her back
FX_KINDS.saArrOrbs = function (q, e, u, dt, t) {
  const v = e.v, p = v.p; if (!p) return;
  const O = saBackOf(v, p);
  for (let i = 0; i < SA_VOID.orbs; i++) {
    for (let g = 4; g >= 0; g--) {
      const k = clamp((dt - g * 0.03) / e.life, 0, 1), tg = saRingPos(O, i, t - g * 0.03), m = Math.pow(1 - k, 1.7), an = i * TAU / SA_VOID.orbs + 0.6 + 3.2 * m;
      const x = tg.x + Math.cos(an) * 130 * m, y = tg.y + Math.sin(an) * 70 * m - 10 * m;
      if (g) saPx(q, x, y, g < 2 ? '#c8c8d6' : '#6a6a7c', 0.75 - g * 0.15); else saOrbFx(q, x, y, Math.min(1, dt / 0.12));
    }
  }
  q.globalAlpha = 1;
};
// a seam in the air, her height: a white thread that splits open black for a moment and shuts with a white flash
FX_KINDS.saArrSeam = function (q, e, u, dt, t) {
  const o = dt < 0.08 ? easeOut(dt / 0.08) : 1 - smooth(clamp((dt - 0.08) / 0.16, 0, 1)), f = Math.floor(t * 30), H = e.h;
  saGlow(q, e.x, e.y - H / 2, 40, 0.3 * (1 - u));
  for (let y = 0; y <= H; y++) {
    const z = Math.sin(Math.PI * y / H), w = Math.round(o * 5 * z), jx = Math.round((hash2(y >> 1, f, 702) - 0.5) * 2 * z);
    const yy = e.y - y;
    for (let x = -w; x <= w; x++) saPx(q, e.x + x + jx, yy, '#000000', 1);
    saPx(q, e.x - w - 1 + jx, yy, '#ffffff', z > 0.2 || dt > 0.2 ? 1 : 0.5); saPx(q, e.x + w + 1 + jx, yy, '#ffffff', 1);
  }
  if (dt > 0.22 && dt < 0.3) for (let y = 0; y <= H; y++) saPx(q, e.x, e.y - y, '#ffffff', 1);
  q.globalAlpha = 1;
};
// a blast run backward: a white ring closing to nothing, and motes flying IN from all round to the point
FX_KINDS.saArrImplode = function (q, e, u, dt, t) {
  const k = clamp(dt / 0.34, 0, 1), r = 84 * (1 - easeIn(k));
  if (k < 1) { const n = Math.ceil(r * 6); for (let i = 0; i < n; i++) { const th = i / n * TAU, front = Math.sin(th) > 0; saPx(q, e.x + Math.cos(th) * r, e.y + Math.sin(th) * r * 0.36, front ? '#ffffff' : '#8a8a9c', front ? 1 : 0.6); if (front && i % 2) saPx(q, e.x + Math.cos(th) * (r + 2), e.y + Math.sin(th) * r * 0.36, '#a8a8bc', 0.5); } }
  for (let i = 0; i < 34; i++) {
    const d0 = 40 + 70 * hash2(i, 1, 703), an = hash2(i, 2, 703) * TAU, kk = clamp((dt - 0.15 * hash2(i, 3, 703)) / 0.32, 0, 1); if (kk <= 0 || kk >= 1) continue;
    const d = d0 * (1 - easeIn(kk)), x = e.x + Math.cos(an) * d, y = e.y - 22 + Math.sin(an) * d * 0.6;
    saPx(q, x, y, '#ffffff', 1); saPx(q, x + Math.cos(an) * 2, y + Math.sin(an) * 1.2, '#6a6a7c', 0.6);
  }
  q.globalAlpha = 1;
};
// the slash that takes her: a long white line through her, out from the middle both ways in a blink, a black core
// line beside it, thinning to nothing
FX_KINDS.saShear = function (q, e, u, dt, t) {
  const c = Math.cos(e.ang * D2R), s = Math.sin(e.ang * D2R), L = e.len * easeOut(clamp(dt / 0.06, 0, 1)), th = Math.max(0, 1 - u * 1.3);
  saGlow(q, e.x, e.y, 32, 0.25 * (1 - u));
  for (let d = -L / 2; d <= L / 2; d += 0.5) {
    const z = 1 - Math.abs(d) / (e.len / 2); if (z * th < 0.08) continue;
    const x = e.x + c * d, y = e.y + s * d;
    saPx(q, x, y, '#ffffff', 1);
    if (z * th > 0.45) { saPx(q, x - s, y + c, '#ffffff', 0.75); saPx(q, x + s, y - c, '#000000', 0.75); }
    if (z * th > 0.8 && dt < 0.12) saPx(q, x - s * 2, y + c * 2, '#c8c8d6', 0.5);
  }
  q.globalAlpha = 1;
};
// she comes apart: white ash off her shape, the top half carried along the slash, everything slowly falling, blinking out
FX_KINDS.saAsh = function (q, e, u, dt, t) {
  const c = Math.cos(e.ang * D2R), s = Math.sin(e.ang * D2R), f = Math.floor(t * 30);
  for (let i = 0; i < 90; i++) {
    const hx = (hash2(i, 1, 711) - 0.5) * 20, hy = -2 - hash2(i, 2, 711) * 44, top = hy < (e.y - e.fy) + (hx * s / c);
    const life = 0.8 + 0.9 * hash2(i, 3, 711), a = dt / life; if (a >= 1) continue;
    if (a > 0.6 && (f + i) % 2) continue;
    const drift = (top ? 26 : 8) * easeOut(Math.min(1, dt / 0.6)) * e.dir, fall = 14 * dt * dt + (hash2(i, 4, 711) - 0.6) * 10 * dt;
    const x = e.x + hx + c * drift + Math.sin(dt * 4 + i) * 1.5, y = e.fy + hy + s * drift + fall;
    saPx(q, x, y, a < 0.3 ? '#ffffff' : a < 0.65 ? '#c8c8d6' : '#6a6a7c', 1);
  }
  q.globalAlpha = 1;
};

ARRIVE.sable = {
  len: 3.1, star: true,
  keys: [[0, 'arKneel'], [1.05, 'arKneel'], [1.95, 'arRise', 0.9, 'out'], [2.3, 'arLay', 0.35], [2.56, 'arApart', 0.2, 'out'], [3.1, 'idle', 0.5]],
  at(v, s, p) {
    if (s < 0.95) return { alpha: 0 };
    // black to the edge, then the colour comes into her from nothing as she rises
    p.sil = 1 - smooth(clamp((s - 1.3) / 0.8, 0, 1));
    if (s >= 2.62 && s < 2.8) p.gls = s < 2.67 || s > 2.75 ? 1 : 2;
    if (s > 1.2 && s < 2.2) p.eyeF = Math.max(p.eyeF || 0, bump(s, 1.2, 1.0) * 0.9);
    return {};
  },
  cues: [
    [0, (V, v, t) => {
      const x = v.u.x, y = v.u.y;
      Fx.kind('saArrWell', { x, y: y - 24, t0: t, life: 1.0 });
      Fx.kind('saArrOrbs', { v, t0: t, life: 0.95 });
      V.lights.push({ x, y: y - 24, r: 50, col: [230, 230, 250], a: 0.18, t0: t, life: 0.95, grow: true });
    }],
    // the clock, faster and faster
    ...[0, 0.32, 0.56, 0.72, 0.83, 0.9].map(s => [s, () => Sfx.play('saTick')]),
    [0.92, (V, v, t) => { Fx.kind('saArrSeam', { x: v.u.x, y: v.u.y, h: 56, t0: t, life: 0.32 }); Sfx.play('saTear'); }],
    // the seam shuts: everything drawn in, and she is there
    [1.0, (V, v, t) => {
      const x = v.u.x, y = v.u.y;
      Fx.kind('saArrImplode', { x, y: y - 2, t0: t, life: 0.5 });
      Fx.kind('saFlare', { x, y: y - 26, t0: t, life: 0.3 });
      Sfx.play('saStop');
      V.lights.push({ x, y: y - 26, r: 80, col: [235, 235, 250], a: 0.35, t0: t, life: 0.2 });
    }],
    // the eye, lit in the black of her
    [1.22, (V, v, t) => { const G = saRig(v.p || SA_POSES.arKneel), E = saAt(v, { x: G.headX + 10.5, y: G.headY + 10.5 }); Fx.kind('saGlintF', { x: E.x, y: E.y, r: 4, t0: t, life: 0.14 }); Sfx.play('saTick'); }],
    [2.58, (V, v, t) => { Sfx.play('saBell'); }],
  ],
};

FALL.sable = {
  len: 2.9, lie: 0,
  keys: [[0, 'hurt'], [0.38, 'sfStag', 0.38, 'out'], [0.78, 'sfKneel', 0.4, 'in'], [1.05, 'sfKneelF', 0.27, 'out'], [2.2, 'sfBow', 1.0]],
  at(v, s, p) {
    p.sil = smooth(clamp((s - 1.45) / 0.8, 0, 1));          // the colour drains out of her
    if (s > 2.2 && s < 2.45) p.eyeF = bump(s, 2.2, 0.25);
    // cut: gone into ash in a few steps
    return { alpha: s < 2.47 ? 1 : 0 };
  },
  cues: [
    // the blades into the floor
    [0.78, (V, v, t) => {
      Sfx.play('saSlam');
      for (const sd of [1, -1]) { const x = v.x + V.dirOf(v.u) * sd * 10; Fx.kind('saCrack', { x, y: v.y, n: 5, r: 16, seed: 720 + sd, t0: t, life: 1.6, floor: true }); Fx.sparks({ x, y: v.y - 2, dx: 0, dy: -1, n: 6, speed: 90, t0: t, tones: ['#ffffff', '#c8c8d8', '#4a4a58'] }); }
    }],
    // the orbs land, one after another
    ...[0, 1, 2, 3, 4, 5].map(i => [1.32 + i * 0.1, () => Sfx.play('saTick')]),
    [1.5, () => Sfx.play('saDrain')],
    [2.2, (V, v, t) => { const G = saRig(v.p || SA_POSES.sfBow), E = saAt(v, { x: G.headX + 10.5, y: G.headY + 10.5 }); Fx.kind('saGlintF', { x: E.x, y: E.y, r: 5, t0: t, life: 0.2 }); }],
    // the slash, and the ash
    [2.45, (V, v, t) => {
      const dir = V.dirOf(v.u), ang = dir > 0 ? -24 : 204, y = v.y - 22;
      Fx.kind('saShear', { x: v.x, y, ang: -24 * -dir, len: 120, t0: t, life: 0.45 });
      Fx.kind('saAsh', { x: v.x, fy: v.y, y, ang: -24 * -dir, dir: -dir, t0: t, life: 1.8 });
      Fx.kind('saArrImplode', { x: v.x, y: v.y - 2, t0: t + 0.1, life: 0.5 });
      Sfx.play('saTear'); Sfx.play('saBell', 0.05);
      V.lights.push({ x: v.x, y, r: 80, col: [240, 240, 255], a: 0.26, t0: t, life: 0.2 });
      V.shake = { t0: t, amp: 2.5, len: 0.25 };
      void ang;
    }],
    [2.8, (V, v, t) => Fx.kind('saGlintF', { x: v.x, y: v.y - 14, r: 3, t0: t, life: 0.12 })],
  ],
};
