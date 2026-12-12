'use strict';
// Ember Whelp: TAIL BRAND, how it moves and its effects (plan 25 2.3, 2026-12-10; the move is in whelp-moves.js).
// Its tail tip lights while it trots up. It stops short, coils the wrong way, and spins once on the spot, all the way
// round: the tail comes round low and fast and the glowing tip draws a circle on the floor round their feet. Out of
// the spin it hops back, lands, and sits watching with its head up: the circle brightens, and a column of fire goes up
// inside it. What's left burns on (js/burnplace.js).

function ebPx(q, x, y, c, a = 1) { if (a <= 0) return; q.globalAlpha = Math.min(1, a); q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
Object.assign(ART.whelp.poses, {
  ebLit: ewP({ crouch: 2, lean: 3, bx: -2, neck: -6, head: -2, jaw: 0.2, tail: 34, tailC: 0.3, heat: 0.55, fold: 0.8, wing: 55, yaw: 10 }),
  ebRun2: ewP({ adv: 0.74, run: 1, gal: 1, lean: 6, neck: -8, head: -2, jaw: 0.3, tail: 30, fold: 0.5, wing: 70, heat: 0.6 }),
  // it plants and winds the wrong way, tail cocked high behind
  ebCoil: ewP({ adv: 0.92, crouch: 3.5, lean: 6, bx: -2, neck: -12, head: -8, jaw: 0.3, tail: 36, tailC: 0.6, yaw: -24, fold: 0.9, wing: 35, heat: 0.7 }),
  // held low and wound, looking back over its shoulder at them: the last still moment before the whip
  ebWind: ewP({ adv: 0.93, crouch: 4, lean: 8, bx: -3, neck: -10, head: -6, hyaw: 24, jaw: 0.2, tail: 40, tailC: 0.8, yaw: -34, fold: 0.9, wing: 35, heat: 0.85 }),
  ebSwing: ewP({ adv: 0.95, crouch: 2.5, lean: 4, neck: -4, head: 0, tail: 16, tailC: -0.9, yaw: 150, fold: 0.9, wing: 35, heat: 0.85 }),
  // the sweep: back to them, the tail flat and low across their feet
  ebSweep: ewP({ adv: 0.96, crouch: 3, lean: 6, neck: -6, head: -4, tail: 8, tailC: -0.5, yaw: 212, fold: 0.9, wing: 35, heat: 0.9 }),
  ebSweepF: ewP({ adv: 0.95, crouch: 2.5, lean: 4, neck: -2, head: 4, hyaw: -20, tail: 12, tailC: 0.5, yaw: 200, fold: 0.9, wing: 35, heat: 0.7 }),
  ebRound: ewP({ adv: 0.94, crouch: 3.5, lean: 6, neck: -8, head: -2, jaw: 0.2, tail: 18, tailC: 0.4, yaw: 196, fold: 0.7, wing: 50, heat: 0.6 }),
  // a hop back on one beat of the wings
  ebHop: ewP({ adv: 0.7, rise: 5, reach: 0.4, push: 0.8, lean: -8, neck: 2, head: 6, jaw: 0.4, tail: 26, yaw: 360, fold: 0, wing: -10, spread: 0.8, heat: 0.6 }),
  ebLand: ewP({ adv: 0.56, crouch: 3.5, lean: 6, bx: 2, neck: -6, head: -2, jaw: 0.2, tail: 12, yaw: 360, fold: 0.3, wing: 70, spread: 0.4, heat: 0.6 }),
  // it sits back and watches its fire go up, pleased, head high
  ebWatch: ewP({ adv: 0.55, crouch: 1.5, lean: -8, bx: -2, neck: 10, head: 14, jaw: 0.5, hyaw: -6, tail: 22, tailC: 0.3, yaw: 360, fold: 0.6, wing: 60, heat: 0.9 }),
  ebWatchF: ewP({ adv: 0.55, crouch: 1, lean: -6, bx: -1, neck: 8, head: 10, jaw: 0.3, hyaw: 4, tail: 18, yaw: 360, fold: 0.85, wing: 50, heat: 0.6 }),
  // it turns round to trot home
  ebTurnH: ewP({ adv: 0.5, run: 1, crouch: 1, tail: 14, yaw: 180, fold: 0.9, wing: 50, heat: 0.4 }),
});

// where the tail tip is at fight time t (stage pixels)
const ebTip = (V, a, t) => ewPointAt(V, a, t, R => R.tail[R.tail.length - 1]);

Object.assign(FX_KINDS, {
  // the lit tail tip: a small body of fire on the tip, and as it whips round, a short trail of heat behind it
  ebTip(q, e, u, dt) {
    const T = e.t0 + dt, a = e.a; if (!a || !e.V) return;
    const k = clamp(dt / 0.25, 0, 1) * (1 - clamp((T - e.tOff) / 0.2, 0, 1)); if (k <= 0) return;
    const pts = []; for (let i = 0; i < 7; i++) pts.push(ebTip(e.V, a, T - i * 0.025));
    const X0 = Math.round(Math.min(...pts.map(p => p.x)) - 14), X1 = Math.round(Math.max(...pts.map(p => p.x)) + 14), Y0 = Math.round(Math.min(...pts.map(p => p.y)) - 26), Y1 = Math.round(Math.max(...pts.map(p => p.y)) + 6);
    skBlaze(q, X0, Y0, X1 - X0, Y1 - Y0, (x, y) => {
      let best = 0;
      pts.forEach((p, i) => { const r = Math.hypot(x - p.x, (y - p.y) * 1.2) / (4 - i * 0.35); if (r < 1) best = Math.max(best, (0.95 - i * 0.1) * k * (1 - r)); });
      return best;
    }, { len: 10, seed: e.seed, t: T });
  },
  // the brand: a circle drawn round their feet by the passing tip (from tA to tB), burning low; brightening toward
  // the column (tC), the column itself (one body, white at the core), then it settles into the burning place
  ebRing(q, e, u, dt) {
    const T = e.t0 + dt, rx = 26, ry = 7, draw = clamp((T - e.tA) / (e.tB - e.tA), 0, 1);
    if (draw <= 0) return;
    const up = clamp((T - (e.tC - 0.45)) / 0.45, 0, 1), col = T >= e.tC ? Math.max(0, 1 - (T - e.tC) / 0.55) : 0, fade = T > e.tC + 0.4 ? clamp(1 - (T - e.tC - 0.4) / 0.5, 0, 1) : 1;
    const H = Math.round(16 + 20 * up + 90 * col), W = rx * 2 + 24, x0 = Math.round(e.x - W / 2), y0 = Math.round(e.y - H);
    skBlaze(q, x0, y0, W, H + 6, (x, y) => {
      const dx = (x - e.x) / rx, dy = (y - e.y) / ry, r = Math.hypot(dx, dy);
      let v = 0;
      // the ring, only as far round as the tip has gone (it came round from their back, e.dir)
      const ang = (Math.atan2(dy, dx * e.dir) + TAU * 1.25) % TAU / TAU;
      if (ang <= draw && Math.abs(r - 1) < 0.28 && y > e.y - ry - 1) v = (0.5 + 0.45 * up) * (1 - Math.abs(r - 1) / 0.28) * fade;
      // the column inside it
      if (col > 0 && Math.abs(x - e.x) < rx * 0.9 && y <= e.y + 3) v = Math.max(v, (0.75 + 0.5 * col) * (1 - Math.pow(Math.abs(x - e.x) / (rx * 0.9), 2)) * col);
      return v;
    }, { len: 14 + 50 * col, seed: e.seed, t: T });
    // the scorch it leaves on the floor as it goes round
    for (let i = 0; i < 64; i++) { const k = i / 64; if (k > draw) break; const a = (k * TAU - TAU * 0.25) * e.dir, x = e.x + Math.cos(a) * rx * e.dir, y = e.y + Math.sin(a) * ry; ebPx(q, x, y + 1, '#2a0806', 0.8 * fade); }
  },
});

{
  const af = ART.whelp.actFx;
  ART.whelp.actFx = function (V, a, t, due, dir) {
    af.call(this, V, a, t, due, dir);
    if (a.id !== 'ebBrand') return;
    const av = V.of(a.actor), b1 = a.blows[0], b2 = a.blows[1], tv = V.of(b1.tgt || a.target); if (!av || !tv) return;
    if (due('tip', a.t0 + 0.1)) {
      Fx.kind('ebTip', { V, a, t0: a.t0 + 0.1, tOff: b1.L + 0.25, life: b1.L + 0.5 - a.t0, seed: 61 });
      Sfx.play('flCatch', a.t0 + 0.1 - t);
    }
    if (due('ring', b1.L - 0.14)) {
      Fx.kind('ebRing', { x: tv.x, y: tv.y, dir, tA: b1.L - 0.12, tB: b1.L + 0.14, tC: b2.L, t0: b1.L - 0.14, life: b2.L - b1.L + 1.2, seed: 67 });
      Sfx.play('whoosh', b1.L - 0.14 - t);
    }
    if (due('sweep', b1.L)) { Fx.dust({ x: tv.x + dir * 10, y: tv.y, dir: -dir, n: 7, t0: b1.L }); V.lights.push({ x: tv.x, y: tv.y - 6, r: 50, col: [255, 140, 60], a: 0.3, t0: b1.L, life: 0.3 }); }
    if (due('hop', b2.L - 0.36)) { Fx.dust({ x: av.x, y: av.y, dir: 1, n: 6, t0: b2.L - 0.36 }); Sfx.play('ewFlap', b2.L - 0.36 - t); }
    if (due('land', b2.L - 0.2)) Fx.dust({ x: lerp(a.actor.x, V.strikeAt(a).x, 0.56), y: av.y, dir: -dir, n: 5, t0: b2.L - 0.2 });
    if (due('glow', b2.L - 0.45)) V.lights.push({ x: tv.x, y: tv.y - 4, r: 60, col: [255, 120, 40], a: 0.25, t0: b2.L - 0.45, life: 0.45, grow: true });
    if (due('col', b2.L)) {
      V.lights.push({ x: tv.x, y: tv.y - 40, r: 120, col: [255, 160, 70], a: 0.45, t0: b2.L, life: 0.6 });
      V.shake = { t0: b2.L, amp: 3, len: 0.25 };
      Fx.kind('crack', { x: tv.x, y: tv.y, r: 26, n: 5, life: 1, t0: b2.L, cols: ['#140604', '#3a0c06', '#7a1e0c', '#c8401a', '#ff7a2a', '#ffc060'] });
      Sfx.play('ewFire', b2.L - t);
    }
  };
}

// ---------------------------------------------------------------- its arrival and its fall (plan 25 section 6)
// It flaps in badly: high and heaving, too low, too fast, lands in a skid on its belly and scrambles up, embarrassed.
Object.assign(ART.whelp.poses, {
  ewArrHigh: ewP({ rise: 16, reach: 1, push: 0.3, lean: -8, neck: 4, head: 10, jaw: 0.3, tail: 30, fold: 0, wing: 70, flap: 1.2, spread: 1, heat: 0.5 }),
  ewArrLow: ewP({ rise: 6, reach: 1, push: 0.1, lean: 10, neck: -6, head: 0, jaw: 0.6, tail: 36, fold: 0, wing: 90, flap: 1.4, spread: 1, heat: 0.6 }),
  ewArrSkid: ewP({ crouch: 6, lean: 12, bx: 4, neck: -12, head: -6, jaw: 0.5, tail: 18, fold: 0.1, wing: 100, spread: 0.9, heat: 0.55 }),
  ewArrUp: ewP({ crouch: 1.5, lean: -6, bx: -2, neck: 10, head: 14, hyaw: -14, jaw: 0.1, tail: 10, fold: 0.6, wing: 55, heat: 0.4 }),
  // it falls: flinches with its wings over its head, then lies down
  ewFallCover: ewP({ crouch: 4, lean: 8, neck: -16, head: -20, jaw: 0.1, tail: 4, fold: 0, wing: 140, spread: 0.6, heat: 0.4 }),
  ewFallLie: ewP({ crouch: 9, lean: 4, neck: -26, head: -14, jaw: 0.2, tail: -8, fold: 0.9, wing: 30, heat: 0.25, hyaw: 6 }),
  ewFallOut: ewP({ crouch: 9.5, lean: 4, neck: -30, head: -20, jaw: 0.05, tail: -10, fold: 1, wing: 26, heat: 0 }),
});
ARRIVE.whelp = {
  len: 2.0,
  keys: [[0, 'ewArrHigh', 0], [0.55, 'ewArrLow', 0.55, 'in'], [0.82, 'ewArrSkid', 0.27, 'in'], [1.2, 'ewArrSkid', 0.38], [1.55, 'ewArrUp', 0.35, 'out'], [2.0, 'idle', 0.45, 'out']],
  at(v, s, p) {
    const fly = 1 - easeIn(clamp(s / 0.82, 0, 1)), skid = s < 0.82 ? 1 : 1 - easeOut(clamp((s - 0.82) / 0.4, 0, 1));
    p.beat = (p.beat || 0) + s * 0.6;          // wingbeats coming fast and uneven
    return { dx: Math.round(36 * skid + 70 * fly), dy: -Math.round(26 * fly * fly) };
  },
  cues: [[0, () => Sfx.play('ewFlap')], [0.3, () => Sfx.play('ewFlap')], [0.6, () => Sfx.play('ewFlap')],
    [0.82, (V, v, t) => { Fx.dust({ x: v.u.x + 6, y: v.u.y, dir: 1, n: 8, t0: t }); Fx.dust({ x: v.u.x + 22, y: v.u.y, dir: 1, n: 6, t0: t + 0.12 }); Sfx.play('ajSkid'); V.shake = { t0: t, amp: 1.5, len: 0.2 }; }],
    [1.6, (V, v, t) => { const mo = whPt(V, v, WH_MOUTH, 1); Fx.kind('whPuff', { x: mo.x, y: mo.y, dir: v.flip ? 1 : -1, n: 3, r: 2.2, rise: 14, life: 0.9, t0: t, wisp: true }); }]],
};
// It flinches with its wings over its head, lies down, puffs one smoke ring, and the chest glow fades.
FALL.whelp = {
  len: 2.6, lie: 0.6,
  keys: [[0, 'ewFallCover', 0], [0.3, 'ewFallCover', 0.3], [0.85, 'ewFallLie', 0.55, 'in'], [1.7, 'ewFallLie', 0.6], [2.6, 'ewFallOut', 0.9, 'out']],
  cues: [[0.05, () => Sfx.play('ewGrowl')], [0.85, (V, v, t) => { Fx.dust({ x: v.u.x - 10, y: v.u.y, dir: -1, n: 5, t0: t }); Fx.dust({ x: v.u.x + 10, y: v.u.y, dir: 1, n: 5, t0: t }); }],
    [1.4, (V, v, t) => { const mo = whPt(V, v, WH_MOUTH, 1); Fx.kind('whSmokeRing', { x: mo.x, y: mo.y - 2, dir: v.flip ? 1 : -1, t0: t, life: 1.5 }); }]],
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) THE EMBER WHELP'S RENEWAL
// Its signature: what its claws leave. Three rakes burn in the air and on the ground, then crust over black from the
// ends in, the way its own hide does. Its breath is a thick rolling gout, and the ground it crossed goes on burning.
// Its body already moves (rears, heaves, drops with its whole weight), so its poses are as they were.
if (A1FX.on) {
  const HIDE = ['#0e0907', '#2c1d16', '#57392a', '#8a5f44'];
  // three rakes, curved the way the paw came down: white at the leading end, then orange, crusting black, gone
  FX_KINDS.ewRakes = (q, e, u, dt) => {
    const go = easeOut(clamp(dt / 0.06, 0, 1)), k = clamp((dt - 0.06) / (e.life - 0.06), 0, 1), L = e.len;
    for (let i = 0; i < 3; i++) {
      const off = (i - 1) * e.gap, A = [], Bk = [], N = 14, W = (e.w || 5) * (i === 1 ? 1 : 0.78), from = k * 0.5; let hot = [];
      for (let j = 0; j <= N; j++) { const f = lerp(from, go, j / N), a = e.an + (f - 0.5) * e.bend, x = e.x + e.dir * ((f - 0.5) * L * Math.cos(a) + off * 0.75) , y = e.y + (f - 0.5) * L * Math.sin(a) + off * 0.22, nx = -Math.sin(a) * e.dir, ny = Math.cos(a), w = W * Math.pow(Math.sin(Math.PI * clamp(0.04 + (j / N) * 0.93, 0, 1)), 0.7) * (1 - k * 0.6) / 2 + 0.25; A.push([x, y, nx, ny, w]); }
      const lay = (f, c) => A1FX.poly(q, A.map(p => [p[0] + p[2] * p[4] * f, p[1] + p[3] * p[4] * f]).concat(A.map(p => [p[0] - p[2] * p[4] * f, p[1] - p[3] * p[4] * f]).reverse()), c);
      if (k < 0.85) { lay(1.5, k < 0.4 ? '#7a1e0c' : '#1a0a06'); lay(1, k < 0.2 ? '#ff7a2a' : k < 0.45 ? '#c8401a' : k < 0.65 ? '#7a1e0c' : '#2a100a'); if (k < 0.55) lay(0.6, k < 0.12 ? '#ffffff' : k < 0.3 ? '#ffc060' : '#ff7a2a'); if (k < 0.2) lay(0.25, '#ffffff'); }
    }
  };
  // air and ash drawn in to its mouth as its chest fills
  FX_KINDS.ewDraught = (q, e, u, dt) => {
    const m = ewPointAt(View, e.a, e.t0 + dt, WH_MOUTH, 1); for (let i = 0; i < 9; i++) { const z = j => hash2(i, j, e.seed), s = (dt - z(1) * (e.life - 0.3)) / 0.3; if (s <= 0 || s >= 1) continue; const an = (z(2) - 0.5) * 1.7, R = 34 + 22 * z(3), pt = f => { const r = R * (1 - f * f), a = an * (1 - f * 0.6) + (1 - f) * 0.5 * (z(4) - 0.5); return [m.x + e.dir * Math.cos(a) * r, m.y + Math.sin(a) * r]; }; let p = pt(s); for (let j = 1; j < 6; j++) { const o = pt(Math.max(0, s - j * 0.035)); A1FX.ln(q, p[0], p[1], o[0], o[1], s > 0.7 ? '#ffc060' : s > 0.4 ? '#c8744a' : '#8a7266', 1 - j * 0.15, 2 - j * 0.25); p = o; } }
  };
  // the breath: one body, narrow at the jaws and fat where it lands, swells rolling down it with each pulse
  FX_KINDS.ewJet = (q, e, u, dt) => {
    const T = e.t0 + dt, m = ewPointAt(e.V, e.a, Math.min(T, e.tEnd), WH_MOUTH, 1), dir = Math.sign(e.x1 - m.x) || -1, D = Math.abs(e.x1 - m.x) + 26, head = easeOut(clamp(dt / 0.12, 0, 1)), tail = clamp((T - e.tEnd) / 0.24, 0, 1); if (tail >= 1) return;
    let P = 0.8; for (const L of e.pulses) P = Math.max(P, 1.08 - Math.abs(T - L - 0.02) * 2.4); P *= 1 - tail * 0.5; const x0 = Math.round(Math.min(m.x, e.x1) - 60), W = Math.round(D + 94), y0 = Math.round(Math.min(m.y, e.y1) - 34), H = Math.round(Math.abs(e.y1 - m.y) + 42);
    skBlaze(q, x0, y0, W, H, (x, y) => {
      const k = (x - m.x) * dir / D; if (k < tail * 1.05 - 0.02 || k > head) return 0; const c = lerp(m.y, e.y1 - 7, Math.pow(k, 0.75)) + Math.sin(k * 7 - T * 15) * 2.2 * k, sw = 1 + 0.3 * Math.sin(k * 11 - T * 30), w = (2.2 + 9.5 * Math.pow(k, 0.8)) * sw * Math.min(1, P) * (tail > 0 ? Math.sqrt(clamp((k - tail * 1.05 + 0.02) / 0.22, 0, 1)) : 1) * (k > 0.78 ? Math.pow(Math.max(0, (1.04 - k) / 0.26), 0.6) : 1), d = Math.abs(y - c) / Math.max(0.5, w); return d >= 1 || y > e.y1 + 3 ? 0 : P * (1.12 - d * d * 0.7) * (0.82 + 0.36 * A2FX.vn(k * 9 - T * 9, y / 5, e.seed));
    }, { len: 15, seed: e.seed, t: T, wind: dir * 0.5 }); q.globalAlpha = 1;
  };
  // its own heat torn off it as it drops
  FX_KINDS.ewDropFire = (q, e, u, dt) => {
    const T = e.t0 + dt, k = clamp(dt / e.life, 0, 1), m = ewPointAt(View, e.a, T, R => R.B(0, -14)), h = 62 * Math.min(1, dt / 0.07) * (1 - Math.max(0, k - 0.6) / 0.4);
    skBlaze(q, Math.round(m.x - 30), Math.round(m.y - h - 22), 60, Math.round(h + 30), (x, y) => { const f = (m.y + 4 - y) / Math.max(1, h); if (f < 0 || f > 1) return 0; const w = 20 * Math.pow(1 - f, 0.7), d = Math.abs(x - m.x + Math.sin(f * 6 + T * 20) * 3 * f) / Math.max(1, w); return d >= 1 ? 0 : (1.15 - f * 0.7) * (1 - d * d); }, { len: 16, seed: 5, t: T }); q.globalAlpha = 1;
  };
  FX_FLOOR.add('ewDropFire');
  // Tail Brand: the ring, in front of them; the fire that goes up inside it, behind them (it used to be a square-topped
  // beam that hid them for a third of a second): it leaps, tapers, tears off the ground and climbs away
  FX_KINDS.ebRing = (q, e, u, dt) => {
    const T = e.t0 + dt, rx = 26, ry = 7, draw = clamp((T - e.tA) / (e.tB - e.tA), 0, 1); if (draw <= 0) return; const up = clamp((T - (e.tC - 0.45)) / 0.45, 0, 1), fade = T > e.tC + 0.3 ? clamp(1 - (T - e.tC - 0.3) / 0.6, 0, 1) : 1, ang = (x, y) => (Math.atan2((y - e.y) / ry, (x - e.x) / rx * e.dir) + TAU * 1.25) % TAU / TAU;
    for (let i = 0; i < 120; i++) { const k = i / 120; if (k > draw) break; const a = (k * TAU - TAU * 0.25) * e.dir, w = 1 + A2FX.vn(i / 6, 2, e.seed) * 2; q.globalAlpha = 0.75 * fade; q.fillStyle = '#1c0a07'; q.fillRect(Math.round(e.x + Math.cos(a) * rx * e.dir - 1), Math.round(e.y + Math.sin(a) * ry - w / 2), 3, Math.round(w + 1)); } q.globalAlpha = 1;
    const H = 34; skBlaze(q, Math.round(e.x - rx - 12), Math.round(e.y - ry - H), rx * 2 + 24, H + ry * 2 + 6, (x, y) => { const r = Math.hypot((x - e.x) / rx, (y - e.y) / ry), wd = 0.2 + 0.1 * A2FX.vn(x / 5, y / 3, e.seed); if (Math.abs(r - 1) > wd || ang(x, y) > draw) return 0; return (0.62 + 0.5 * up) * (1 - Math.abs(r - 1) / wd * 0.7) * fade * (0.7 + 0.6 * A2FX.vn(x / 4, T * 7, 3)); }, { len: 8 + 12 * up, seed: e.seed, t: T }); q.globalAlpha = 1;
  };
  FX_KINDS.ebPillar = (q, e, u, dt, t) => {
    const go = easeOut(clamp(dt / 0.1, 0, 1)), off = clamp((dt - 0.2) / (e.life - 0.2), 0, 1), H = 112 * go, base = off * off * H * 0.75;
    skBlaze(q, Math.round(e.x - 40), Math.round(e.y - H - 24), 80, Math.round(H + 30), (x, y) => {
      const h = (e.y + 3 - y) / H; if (h < 0 || h > 1) return 0; const cx = e.x + Math.sin(h * 5 - dt * 18) * 5 * h, w = (25 * Math.pow(1 - h, 0.55) * (0.8 + 0.4 * A2FX.vn(h * 6 - dt * 14, x < cx ? 1 : 5, e.seed)) + 2) * (1 - off * 0.65), b = (e.y + 3 - y - base) / 16, d = Math.abs(x - cx) / w; if (d >= 1 || (off > 0 && b < 0)) return 0;
      return (1.3 - h * 0.55 - off * 0.75) * (1 - d * d * 0.8) * (off > 0 ? Math.min(1, b) : 1) * (0.8 + 0.4 * A2FX.vn(x / 6, y / 8 + dt * 16, e.seed));
    }, { len: 26, seed: e.seed, t }); q.globalAlpha = 1;
  };
  FX_FLOOR.add('ebPillar');
  // fire out of its nose: two short jets, fat in the middle and torn at the ends
  const puffFire = (q, x0, y0, x1, y1, w, I, seed, t, len, from = 0) => { const D = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / D, uy = (y1 - y0) / D, p = w + 8; skBlaze(q, Math.round(Math.min(x0, x1) - p), Math.round(Math.min(y0, y1) - p - len), Math.round(Math.abs(x1 - x0) + 2 * p), Math.round(Math.abs(y1 - y0) + 2 * p + len), (x, y) => { const k = ((x - x0) * ux + (y - y0) * uy) / D, v = Math.abs((x - x0) * -uy + (y - y0) * ux); if (k < from || k > 1) return 0; const ww = w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + k * 0.88)), 0.6) * (0.65 + 0.7 * A2FX.vn(k * 5 - t * 11, v / 5, seed)), d = v / Math.max(0.6, ww); return d >= 1 ? 0 : I * (1.1 - k * 0.5) * (1 - d * d * 0.7) * Math.min(1, (k - from) * 6 + 0.35); }, { len, seed, t }); q.globalAlpha = 1; };
  FX_KINDS.whNoseFire = (q, e, u, dt) => { const T = e.t0 + dt, m = ewPointAt(e.V, e.a, T, WH_MOUTH, 1), on = clamp(dt / 0.06, 0, 1), off = clamp((T - e.tEnd + 0.06) / 0.14, 0, 1); if (off >= 1) return; for (const i of [0, 1]) puffFire(q, m.x, m.y - 5, m.x + e.dir * (24 - i * 5) * on, m.y - 8 + i * 9, 4.4, 1.1 * (1 - off * 0.5), e.seed + i, T, 7, off * 0.9); };
  // the sneeze: one fat gout flung down and forward out of its face, rolling up off the ground as it goes out
  FX_KINDS.whSneezeFire = (q, e, u, dt) => { const T = e.t0 + dt, go = easeOut(clamp(dt / 0.1, 0, 1)), off = clamp((dt - 0.16) / (e.life * 0.8 - 0.16), 0, 1); if (off >= 1) return; puffFire(q, e.x, e.y - 2 - off * 6, e.x + e.dir * 40 * go, e.y + 14 * go - off * 16, 13 * (1 - off * 0.6), 1.3 - off * 0.7, e.seed, T, 16, off * 0.6); };
  // Ember Fall, the fire packed under it: tongues leaping up all round the two of them, each from its own place
  FX_KINDS.ewBurst = (q, e, u, dt) => {
    const T = e.t0 + dt; if (u >= 1) return; const H = 78, W = 104; skBlaze(q, Math.round(e.x - W / 2), Math.round(e.y - H), W, H + 20, (x, y) => { let b = 0; for (let i = 0; i < 9; i++) { const z = j => hash2(i, j, e.seed), an = i / 9 * TAU + z(1) * 0.5, bx = e.x + Math.cos(an) * 34, by = e.y + Math.sin(an) * 7, k = clamp((dt - z(2) * 0.09) / (0.36 + 0.16 * z(3)), 0, 1); if (k <= 0 || k >= 1) continue; const h = (30 + 34 * z(4)) * Math.sin(Math.PI * Math.min(1, k * 0.85 + 0.15)), f = (by - y) / h, lo = y - by; if (lo > 6 || f > 1) continue; const w = (9 + 5 * z(5)) * Math.pow(1 - Math.max(0, f), 0.7) * (1 - k * 0.6), d = Math.abs(x - bx - Math.cos(an) * 9 * f - Math.sin(f * 5 + T * 16 + i) * 3 * f) / Math.max(0.6, w * (lo > 0 ? Math.sqrt(Math.max(0, 1 - lo * lo / 36)) : 1)); if (d < 1) b = Math.max(b, (1.25 - k * 0.8) * (1 - d * d) * (1 - Math.max(0, f) * 0.35)); } return b; }, { len: 15, seed: e.seed, t: T }); q.globalAlpha = 1;
  };
  FX_FLOOR.add('ewBurst');
  const ax43 = ART.whelp.actFx;
  ART.whelp.actFx = function (V, a, t, due, dir) {
    const n0 = V.lights.length; ax43.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id, T0 = a.t0, st = V.strikeAt(a), U = a.actor; if (!av) return;
    const blast = (x, y, R, t0, o) => Fx.kind('a2Blast', Object.assign({ floor: true, x, y, R, n: 9, t0, life: 0.75, seed: Math.floor(t0 * 13) & 7, T: A2FX.SOOT, hot: 1 }, o)), burn = (x, y, r, t0, life = 1.6) => Fx.kind('a2Burn', { x, y: y + 1, r, t0, life, seed: Math.floor(t0 * 19) & 63 }), dust = (x, t0, R = 15, o) => blast(x, U.y, R, t0, Object.assign({ hot: 0, sq: 0.7, n: 6, life: 0.6, T: A2FX.ASH }, o)), chips = (x, y, fy, n, t0, sp = 110) => Fx.kind('ewCrust', { x, y, fy, n, sp, dir, t0, life: 1.3, seed: Math.floor(t0 * 41) & 127 });
    const rakes = (c, len, t0, o) => Fx.kind('ewRakes', Object.assign({ x: c.x, y: c.y, dir, an: 1.15, bend: -1.1, len, gap: 9, t0, life: 0.5, floor: true }, o));
    if (id === 'ewBite' && a.blows[0]) {
      const L = a.blows[0].L; if (due('43h', L - 0.3)) dust(lerp(U.x, st.x, 0.6) - dir * 8, L - 0.3, 17);
      if (due('43b', L) && !(a.done && a.bi < 1)) { const c = A1FX.hit(V, a, a.blows[0], dir, 22, 2); if (c) { blast(c.x, c.y, 29, L, { a0: dir < 0 ? -270 : -90, a1: dir < 0 ? -95 : 85, n: 10 }); chips(c.x, c.y, c.fy, 9, L); burn(c.fx, c.fy, 13, L + 0.12, 1.3); } dust(st.x - dir * 6, L, 16); }
    }
    if (id === 'ewClaw') a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return; const L = b.L; if (i === 2 && due('43v', L - 0.36)) dust(st.x - dir * 6, L - 0.36, 20);
      if (!due('43c' + i, L - 0.04)) return; const c = A1FX.hit(V, a, b, dir, i === 1 ? 26 : 22, 0); if (!c) return;
      if (i < 2) rakes(c, 40, L - 0.04, { an: i ? 1.35 : 1.0, bend: i ? 1 : -1.1 }); else { rakes(c, i === 3 ? 62 : 48, L - 0.04, { gap: i === 3 ? 13 : 10, w: i === 3 ? 8 : 6.5, life: i === 3 ? 0.7 : 0.55 }); }
      chips(c.x, c.y, c.fy, i === 3 ? 12 : 4 + i * 2, L, 90 + i * 15); if (i === 3) { blast(c.x, c.fy - 4, 35, L, { n: 12 }); Fx.kind('ewRakes', { x: c.fx, y: c.fy + 2, dir, an: 0.1, bend: 0.15, len: 46, gap: 11, w: 5, t0: L + 0.02, life: 1.6, floor: true }); dust(st.x - dir * 16, L, 18); } else if (i === 2) blast(c.x, c.y, 19, L, { n: 7, life: 0.55 });
    });
    if (id === 'ewBreath' && a.blows[0]) {
      const L = a.blows[0].L; if (due('43d', L - 0.74)) Fx.kind('ewDraught', { a, dir, t0: L - 0.74, life: 0.6, seed: 9 });
      a.blows.forEach((b, i) => { if ((a.done && i >= a.bi) || !due('43p' + i, b.L)) return; const c = A1FX.hit(V, a, b, dir, 6, 0); if (!c) return; blast(c.x + dir * 4, c.fy - 3, i === 2 ? 36 : 24, b.L, { sq: 0.85, n: i === 2 ? 12 : 8, seed: i + 1 }); if (i === 2) { chips(c.x, c.y, c.fy, 8, b.L); burn(c.fx, c.fy, 22, b.L + 0.05, 2); } });
      const last = a.blows[a.blows.length - 1]; if (due('43a', last.L + 0.12)) { const tv = V.of(last.tgt || a.target); if (tv) for (let i = 0; i < 6; i++) { const x = lerp(tv.x - dir * 14, av.x + dir * 40, i / 6); burn(x, tv.y, 25 - i * 1.6, last.L + 0.1 + i * 0.03, 1.7 - i * 0.12); if (i % 2) Fx.kind('a2Bank', { x, y: tv.y, w: 20, r: 5, T: A2FX.SOOT, t0: last.L + 0.2 + i * 0.05, life: 1.2, seed: i + 2, dir: 0 }); } }
    }
    if (id === 'ewFall' && a.blows[0]) {
      const L = a.blows[0].L, v = V.of(a.blows[0].tgt || a.target); if (due('43s', T0 + 0.4)) dust(av.x, T0 + 0.4, 28, { n: 9 });
      if (due('43d', L - 0.12)) Fx.kind('ewDropFire', { a, t0: L - 0.12, life: 0.22 });
      if (v && due('43l', L)) { blast(v.x, v.y, 50, L, { sq: 0.7, n: 15, life: 1 }); chips(v.x, v.y - 8, v.y, 16, L, 140); burn(v.x, v.y, 34, L + 0.08, 2.2); for (const s of [-1, 1]) Fx.kind('a2Bank', { x: v.x + s * 34, y: v.y + 1, w: 26, r: 8, T: A2FX.SOOT, t0: L + 0.06, life: 1.3, seed: 4 + s, dir: s }); }
      if (v && a.blows[1] && due('43u', a.blows[1].L)) { blast(v.x, v.y - 6, 40, a.blows[1].L, { n: 12 }); chips(v.x, v.y - 10, v.y, 8, a.blows[1].L); }
    }
    if (id === 'ewBackfire') { const T = T0 + WH_SNEEZE; if (due('43d', T0 + 0.56)) Fx.kind('ewDraught', { a, dir, t0: T0 + 0.56, life: 0.56, seed: 12 }); if (due('43z', T)) { const h = ewPointAt(V, a, T + 0.04, R => R.H(5, 1), 0); blast(h.x, h.y, 28, T, { floor: false, n: 10, life: 0.9 }); dust(av.x, T, 20); } }
    if (id === 'ebBrand' && a.blows.length > 1) {
      const b1 = a.blows[0], b2 = a.blows[1], v = V.of(b1.tgt || a.target); if (!v) return; for (let i = n0; i < V.lights.length; i++) if (V.lights[i].r === 120) V.lights[i].a = 0.25;          // (it lit them white)
      if (due('43s', b1.L)) { const c = A1FX.hit(V, a, b1, dir, 6, 0); if (c && !(a.done && a.bi < 1)) { blast(c.x, c.fy - 2, 22, b1.L, { sq: 0.8, n: 7 }); chips(c.x, c.y, c.fy, 5, b1.L); } } if (due('43l', b2.L - 0.2)) dust(lerp(U.x, st.x, 0.56), b2.L - 0.2, 15);
      if (due('43c', b2.L)) { Fx.kind('ebPillar', { x: v.x, y: v.y, t0: b2.L, life: 0.62, seed: 23 }); blast(v.x, v.y, 36, b2.L, { sq: 0.75, n: 12 }); chips(v.x, v.y - 4, v.y, 9, b2.L, 130); }
    }
  };
  // bits of its crust: black lumps of hide with a lit edge, thrown and left lying
  FX_KINDS.ewCrust = (q, e, u, dt) => A1FX.debris(q, { x: e.x, y: e.y, fy: e.fy, n: e.n, sp: e.sp, up: e.sp * 1.2, dir: e.dir, size: 4.5, w: 12, lie: 0.5, seed: e.seed }, dt, HIDE);
}

// ---------------------------------------------------------------- WING FAN (plan 25, 2026-12-12)
// It sits back on its tail with its wings spread as wide as they go, and beats them: up behind its head, then down and
// forward with its whole body thrown after them. Each beat drives one low wave of heat along the ground, breaking like
// surf, through one fighter. Each beat is harder than the last, and the last one tips it over backwards onto its tail.
// It looks down: its own chest is glowing.
Object.assign(ART.whelp.poses, {
  fnSet: ewP({ yaw: 10, crouch: 2.5, lean: 4, neck: -6, head: 0, hyaw: 6, jaw: 0.15, tail: 4, fold: 0.5, wing: 70, spread: 0.4, heat: 0.45 }),
  fnSit: ewP({ yaw: 8, crouch: 3, rear: 0.35, lean: -20, bx: -5, neck: 12, head: 14, jaw: 0.2, tail: -10, clawN: -0.2, clawF: 0.1, fold: 0, wing: 60, spread: 0.9, heat: 0.5 }),
  // as wide as they go, head high, very sure of itself
  fnWide: ewP({ yaw: 8, crouch: 1, rear: 0.5, lean: -30, bx: -6, neck: 18, head: 22, jaw: 0.1, tail: -14, clawN: -0.3, clawF: -0.1, fold: 0, wing: 84, spread: 1.5, heat: 0.6 }),
  fnUp: ewP({ yaw: 8, crouch: 0.5, rear: 0.55, lean: -32, bx: -6, neck: 16, head: 18, jaw: 0.4, tail: -15, clawN: -0.4, clawF: -0.2, fold: 0, wing: 122, spread: 1.4, heat: 0.65 }),
  fnDown: ewP({ yaw: 6, crouch: 2, rear: 0.4, lean: -12, bx: 1, neck: 0, head: -4, jaw: 0.6, tail: -4, clawN: 0.2, clawF: 0.2, fold: 0, wing: 10, spread: 1.3, heat: 0.75 }),
  fnLow: ewP({ yaw: 6, crouch: 3, rear: 0.35, lean: -8, bx: 3, neck: -6, head: -8, jaw: 0.4, tail: 0, clawN: 0.3, clawF: 0.2, fold: 0, wing: -26, spread: 1, heat: 0.7 }),
  fnUp2: ewP({ yaw: 8, crouch: -0.5, rear: 0.7, lean: -38, bx: -5, neck: 18, head: 20, hyaw: 6, jaw: 0.5, tail: -18, clawN: -0.7, clawF: -0.5, fold: 0, wing: 126, spread: 1.5, heat: 0.8 }),
  fnDown2: ewP({ yaw: 6, crouch: 2, rear: 0.5, lean: -12, bx: 3, neck: -4, head: -8, jaw: 0.8, tail: -2, clawN: 0.3, clawF: 0.4, fold: 0, wing: 4, spread: 1.4, heat: 0.9 }),
  fnLow2: ewP({ yaw: 6, crouch: 3.5, rear: 0.4, lean: -6, bx: 5, neck: -10, head: -10, jaw: 0.6, tail: 4, clawN: 0.4, clawF: 0.3, fold: 0, wing: -30, spread: 1.1, heat: 0.85 }),
  // the last: right up on its toes for it
  fnUp3: ewP({ yaw: 8, crouch: -2, rise: 2, rear: 0.9, lean: -44, bx: -4, neck: 20, head: 24, hyaw: -6, jaw: 0.9, tail: -20, clawN: -1, clawF: -0.8, fold: 0, wing: 130, spread: 1.6, heat: 1 }),
  fnDown3: ewP({ yaw: 6, crouch: 0, rise: 4, rear: 0.7, lean: -24, bx: 0, neck: 0, head: -4, jaw: 1, tail: -6, clawN: 0.3, clawF: 0.4, push: 0.6, fold: 0, wing: -6, spread: 1.5, heat: 1.05 }),
  // and the wind of it throws the whelp back the other way
  fnTip: ewP({ adv: -0.06, yaw: 8, crouch: 1, rise: 3.5, rear: 1, lean: -52, bx: -8, neck: 14, head: 16, jaw: 1, hyaw: 8, tail: 6, clawN: -0.9, clawF: -0.5, reach: 0.6, push: 0.4, fold: 0, wing: 40, spread: 1.3, heat: 0.9 }),
  fnSat: ewP({ adv: -0.09, yaw: 12, crouch: 6, rear: 0.9, lean: -42, bx: -9, neck: -2, head: -6, jaw: 0.5, tail: 10, clawN: 0.2, clawF: 0.5, fold: 0.1, wing: 64, spread: 0.8, heat: 0.8 }),
  // it blinks, and finds its chest
  fnLook: ewP({ adv: -0.09, yaw: 14, crouch: 5, rear: 0.85, lean: -38, bx: -8, neck: -16, head: -62, hyaw: 10, jaw: 0.2, tail: 8, clawN: 0.1, clawF: 0.3, fold: 0.5, wing: 56, spread: 0.4, heat: 1, throat: 0.5 }),
  fnGlow: ewP({ adv: -0.09, yaw: 12, crouch: 3.5, rear: 0.8, lean: -40, bx: -7, neck: 14, head: 22, hyaw: -8, jaw: 0.7, tail: 0, clawN: -0.4, clawF: -0.2, fold: 0.1, wing: 88, spread: 1, heat: 1.2, throat: 0.9 }),
  fnRise: ewP({ adv: -0.05, yaw: 16, crouch: 2.5, lean: -2, bx: -2, neck: 0, head: 4, jaw: 0.3, tail: 12, fold: 0.6, wing: 56, heat: 0.8, throat: 0.4 }),
});

// the wave: heat pushed along the ground in one bowed front as broad as a fighter, its middle ahead and its ends
// trailing, the crest curling over forward. It starts small under the wings, stands up as it comes, breaks on the one it
// was sent at and runs on past them, sinking.
FX_KINDS.ewWave = (q, e, u, dt) => {
  const T = e.t0 + dt, s = dt / (e.hit - e.t0), D = Math.abs(e.x1 - e.x0), dir = Math.sign(e.x1 - e.x0) || -1, past = clamp((s - 1) / 0.9, 0, 1); if (past >= 1) return;
  const run = s <= 1 ? Math.pow(s, 0.85) * D : D + 30 * easeOut(past), grow = Math.min(1, 0.35 + s * 0.75), H = e.h * grow * (1 - past * 0.8), X = e.x0 + dir * run, Y = lerp(e.y0, e.y1, Math.min(1.1, run / D)) + 2, B = 15 * grow;
  // the front, sampled across the floor from its far end to its near end
  const C = []; for (let i = -4; i <= 4; i++) { const z = i / 4, w = A2FX.vn(i * 0.9 + 20, T * 7, e.seed); C.push({ x: X - dir * (z * z * 20 - w * 3), y: Y + z * B, h: H * (1 - 0.5 * z * z) * (0.75 + 0.5 * w), i: 1.2 - 0.3 * z * z }); }
  const x0 = Math.round(Math.min(X + dir * 26, X - dir * 62)), W = 88, y0 = Math.round(Y - B - H - 26), yB = Math.round(Y + B + 6);
  skBlaze(q, x0, y0, W, yB - y0, (x, y) => {
    let v = 0;
    for (const p of C) {
      const f = (p.y - y) / p.h; if (f < -0.14 || f > 1) continue;
      const curl = 13 * Math.pow(Math.max(0, f), 2), d = (p.x + dir * curl - x) * dir;          // (behind the front: +)
      const th = f > 0.7 ? 7 : 5 + 5 * (1 - Math.max(0, f)); if (d < -2 || d > th) continue;
      v = Math.max(v, p.i * (1 - Math.max(0, f) * 0.25) * Math.sqrt(clamp(1 - Math.abs(d - th * 0.35) / th, 0, 1)));
    }
    // the low sheet of heat it drags after it
    const g = Math.abs(y - Y) / B, dd = (X - 6 * dir - x) * dir - g * g * 18; if (g < 1 && dd > 0 && dd < 40) v = Math.max(v, 0.62 * (1 - dd / 40) * A2FX.vn(x / 7 - dir * T * 9, y / 2.5, e.seed + 3) * 1.4);
    return v * (1 - past * 0.75);
  }, { len: 8, seed: e.seed, t: T, wind: dir * 0.3 }); q.globalAlpha = 1;
};
// the beat itself: the air it shoves, two bent strokes that leave the wings and flatten out along the ground
FX_KINDS.ewGust = (q, e, u, dt) => {
  for (let i = 0; i < 3; i++) {
    const k = clamp((dt - i * 0.03) / (e.life - 0.06), 0, 1); if (k <= 0 || k >= 1) continue;
    const go = easeOut(k), N = 16; let p = null;
    for (let j = 0; j <= N; j++) {
      const f = j / N, a = -1.25 + f * 1.75, R = (20 + i * 7) * e.s + go * 46, x = e.x + e.dir * Math.cos(a) * R, y = Math.min(e.fy - 1, e.y + Math.sin(a) * R * (0.95 - go * 0.45) + go * 12), w = Math.sin(f * Math.PI) * (3.4 - i * 0.7) * (1 - k);
      if (p && f > k * 0.7 && w > 0.4) A1FX.ln(q, p[0], p[1], x, y, k < 0.35 ? '#ffd8a0' : k < 0.65 ? '#c8744a' : '#6a3a2c', 1 - k * 0.5, w);
      p = [x, y];
    }
  }
};
{
  const ax = ART.whelp.actFx;
  ART.whelp.actFx = function (V, a, t, due, dir) {
    ax.call(this, V, a, t, due, dir);
    if (a.id !== 'ewFan') return;
    const av = V.of(a.actor), U = a.actor; if (!av) return;
    if (due('fnG', a.t0 + 0.5)) V.lights.push({ follow: av, x: av.x, y: av.y - 26, r: 48, col: [255, 120, 40], a: 0.2, t0: a.t0 + 0.5, life: 0.6, grow: true });
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const L = b.L, n = b.def.fan, t0 = L - 0.24, v = V.of(b.tgt || a.target); if (!v) return;
      if (due('fnW' + i, t0)) {
        const w = ewPointAt(V, a, t0, R => R.wN.W, 0);
        Fx.kind('ewGust', { x: U.x + dir * 4, y: w.y + 12, fy: U.y, dir, s: 0.8 + n * 0.14, t0, life: 0.34 });
        Fx.kind('ewWave', { x0: U.x + dir * 22, y0: U.y, x1: v.x, y1: v.y, h: 20 + n * 5, t0, hit: L, life: 0.56, seed: 31 + i * 7 });
        Fx.kind('a2Bank', { x: U.x + dir * 16, y: U.y + 1, w: 24 + n * 4, r: 5 + n, T: A2FX.SOOT, t0: t0 + 0.03, life: 0.8, seed: i + 2, dir });
        for (let j = 1; j < 4; j++) { const f = j / 4; Fx.kind('a2Bank', { x: lerp(U.x, v.x, f), y: lerp(U.y, v.y, f) + 1, w: 20, r: 5, T: A2FX.SOOT, t0: t0 + 0.24 * f + 0.05, life: 0.7, seed: i * 3 + j, dir }); }
        V.lights.push({ x: lerp(U.x, v.x, 0.6), y: lerp(U.y, v.y, 0.6) - 10, r: 80, col: [255, 130, 50], a: 0.22, t0, life: 0.45 });
        Sfx.play(n === 3 ? 'ewFire' : 'whoosh', t0 - t);
      }
      if (due('fnH' + i, L)) {
        Fx.kind('a2Blast', { floor: true, x: v.x + dir * 4, y: v.y - 4, R: 22 + n * 4, n: 8, t0: L, life: 0.6, seed: i + 3, T: A2FX.SOOT, hot: 1, sq: 0.8 });
        Fx.kind('ewCrust', { x: v.x, y: v.y - 10, fy: v.y, n: 3 + n, sp: 80 + n * 12, dir, t0: L, life: 1.1, seed: 40 + i });
        Fx.kind('a2Burn', { x: v.x - dir * 6, y: v.y + 1, r: 13 + n, t0: L + 0.04, life: 1.2, seed: 9 + i });
        if (n === 3) V.shake = { t0: L, amp: 2, dir, len: 0.18 };
      }
    });
    const last = a.blows[a.blows.length - 1];
    if (!a.done && due('fnS', last.L + 0.14)) { Fx.kind('a2Blast', { floor: true, x: U.x - dir * 12, y: U.y, R: 20, n: 7, t0: last.L + 0.14, life: 0.6, seed: 5, T: A2FX.ASH, hot: 0, sq: 0.6 }); Sfx.play('ewSlam', last.L + 0.14 - t); }
  };
}
