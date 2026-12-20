'use strict';
// THE OUTRIDER'S THREE BIG MOVES (plan 56, step 10): the effects and the sounds. The bodies, the rope and the camera: outrider-ride-fx.js.

// the floor scraped where a fighter was dragged over it
FX_KINDS.ouFurrow = function (q, e, u, dt, t) {
  const a = e.a, R = a._ouT; if (!R || a.ouSlip) return;
  const T = View.dispTime(a, t), B = a.blows, w1 = B[1] ? B[1].L : 1e9, f60 = z => Math.floor((z - R.L1) * 60), n = Math.min(R.D.length, f60(T), a.done ? f60(B[a.bi - 1].L) : 1e9, B[2] ? f60(B[2].L - OU_RP.sling) : 1e9);
  for (let i = 12; i < n; i++) {
    const tt = R.L1 + i / 60; if ((tt > w1 - 0.36 && tt < w1) || (tt > w1 + 1.36 && tt < w1 + 1.7) || T - tt > 2.2) continue; const A = R.D[i - 1], C = R.D[i], l = Math.abs(C.x - A.x), f = 1 - (T - tt) / 2.2;
    for (let k = 0; k < l; k++) { const x = lerp(A.x, C.x, k / l), y = lerp(A.y, C.y, k / l), h = hash2(Math.round(x), 4, 8); ouPx(q, x, y + 1, '#1c1214', f * 1.1); if (h > 0.25) ouPx(q, x, y + 2, '#2c1c1a', f); if (h > 0.6) ouPx(q, x, y - 1, OU_DUST[3], f * 0.8); if (h < 0.2) ouPx(q, x, y + 3, OU_DUST[2], f * 0.8); }
  }
  q.globalAlpha = 1;
};
FX_FLOOR.add('ouFurrow');
// the sun catching the point of the lance, a very long way off
FX_KINDS.ouGlint = function (q, e, u) {
  const k = Math.sin(Math.PI * Math.min(1, u * 1.1)), l = Math.round(15 * k);
  for (let i = -l; i <= l; i++) { const f = 1 - Math.abs(i) / (l + 1); ouPx(q, e.x + i, e.y, OU_WHITE[0], f * 1.2); if (Math.abs(i) < l * 0.6) ouPx(q, e.x, e.y + i, OU_WHITE[0], f * 1.2); } ouPx(q, e.x + 1, e.y + 1, '#b8e4ff', k); ouPx(q, e.x - 1, e.y - 1, '#b8e4ff', k); q.globalAlpha = 1;
};
// the air pushed aside by the point of the lance: thin lines peeling off it, longer the faster she comes
FX_KINDS.ouBow = function (q, e, u, dt, t) {
  const v = e.v; if (!v.ouO || e.a.done || v.u.down) return; const P = ouAt(v, v.ouO.tip), k = ouEaseIO(dt, 0, 0.3), d = v.flip ? 1 : -1;
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const r = (4 + j * 5) * k, L = (46 - j * 6) * k, ph = (t * 5 + j * 0.37) % 1; for (let i = 0; i < L; i++) { const z = i / L; if (j && (i / 11 + ph * 3) % 1 > 0.72) continue; ouPx(q, P.x + d * (i * 1.1 - 3 + j * 2), P.y + s * r * Math.pow(z, 0.55) * 1.25, OU_WHITE[j === 0 ? (z < 0.4 ? 0 : 1) : 2], (1 - z) * (1.1 - j * 0.2)); } }
  q.globalAlpha = 1;
};
// gone right through: the dust behind them thrown out ahead of the lance in bow waves, one past another, each bent back at its ends
FX_KINDS.ouHoops = function (q, e, u, dt) {
  for (let n = 0; n < 4; n++) {
    const s = clamp((dt - n * 0.06) / 0.6, 0, 1); if (s <= 0 || s >= 1) continue; const x = e.x + e.d * (12 + n * 24 + 46 * easeOut(s)), r = (12 + n * 3) + 24 * easeOut(s), f = 1 - s;
    for (let y = -Math.round(r); y <= r * 0.6; y++) {
      const k = y / r, w = Math.round((10 - n) * f * (1 - k * k) * (0.55 + 0.6 * hash2(y >> 1, n, 5))); if (hash2(y >> 1, n, 7) < s * 0.6) continue; const X = x - e.d * (34 * Math.abs(k) ** 1.6);
      for (let j = 0; j < w; j++) ouPx(q, X - e.d * j, e.y + y, j === 0 && s < 0.4 ? OU_WHITE[0] : OU_DUST[j < w * 0.35 ? 3 : j < w * 0.7 ? 2 : 1], f * 1.6);
    }
  }
  q.globalAlpha = 1;
};
// both heels: a flat burst, taller than it is wide
FX_KINDS.ouHeels2 = function (q, e, u) {
  const f = 1 - u, r = 24 * easeOut(Math.min(1, u * 2.6));
  for (let i = 0; i < 14; i++) { const an = (i / 14 + 0.03 * hash2(i, 1, 6)) * Math.PI * 2, l = r * (0.6 + 0.5 * hash2(i, 2, 6)); for (let j = r * 0.35; j < l; j++) { const w = Math.max(1, Math.round(3.4 * f * (1 - j / l))); for (let m = 0; m < w; m++) ouPx(q, e.x + Math.cos(an) * j * 0.7, e.y + Math.sin(an) * j + m - w / 2, OU_EARTH[j < l * 0.55 ? 0 : 1], f * 1.5); } } q.globalAlpha = 1;
};

// ---------------------------------------------------------------- what goes with each of them
{
  const af0 = ART.outrider.actFx, dust = (x, y, d, r, t0, seed, life = 0.8) => Fx.kind('ouDust', { x, y, d, r, n: 6, t0, life, seed }), clods = (x, y, d, n, t0, seed) => Fx.kind('ouClods', { x, y, d, n, t0, life: 0.55, seed });
  const shake = (V, t0, amp, dir, len) => { V.shake = { t0, amp, dir, len }; }, both = (x, y, w, r, t0, s) => { for (const d of [1, -1]) dust(x + d * w, y + 1, d, r, t0, s + d); };
  function ropeFx(V, a, t, due, play, live, v) {
    const B = a.blows, T0 = a.t0, Q = OU_LANCE_AT, P = OU_RP, G = a.target, g = V.of(G);
    if (due('pl', T0 + P.plant)) { play('ouStick', T0 + P.plant); both(Q.x + 4, Q.y, 0, 6, T0 + P.plant, 130); }
    for (let i = 0; i < 4; i++) { const z = T0 + [1.45, 1.75, 1.98, 2.16][i]; if (due('lo' + i, z)) play('ouLoop', z); } if (due('to', T0 + P.toss)) play('ouToss', T0 + P.toss); if (due('on', T0 + P.on)) play('ouCloth', T0 + P.on);
    if (a.ouSlip) { if (due('sl', B[0].L)) play('ouLoop', B[0].L); }
    else if (a.ouTaut) {
      const z = a.ouTaut.L, d = a.ouTaut.i === 0 ? -1 : 1;
      if (due('tt', z)) {
        play('ouTight', z); play('ouNeigh', z + 0.1); play('ouSkid', z); const c = ouBody(g, 0, -20), W = ouWay(a, z); Fx.kind('ouStopFx', { x: c.x + d * 12, y: c.y, d: -d, t0: z, life: 0.4 }); shake(V, z, 7, d, 0.34);
        for (const j of [0, 1]) dust(W.x - d * (10 - j * 14), W.y + 1, d, 9, z + j * 0.07, 133 + j); clods(W.x, W.y, d, 9, z, 135);
      }
      for (let j = 0; j < 4; j++) { const q = z + 0.03 + j * 0.07, o = due('hl' + j, q) && ouDragOf(g, q); if (o) { dust(o.x + d * 6, o.y + 1, d, 6, q, 136 + j, 0.7); clods(o.x + d * 4, o.y, d, 4, q, 140 + j); } }
    } else B.forEach((b, i) => {
      if (!live(b)) return; if (i === 1 && due('wp', b.L - 0.36)) play('ouToss', b.L - 0.36);
      if (i === 2) { const z = b.L - 0.6; if (due('st', z)) { play('ouSkid', z); const W = ouWay(a, b.L - 0.5); for (const j of [0, 1]) dust(W.x - 12 + j * 10, W.y + 1, -1, 10, z + j * 0.08, 144 + j, 0.95); clods(W.x - 8, W.y, -1, 10, z, 146); } if (due('sg', b.L - P.sling)) play('ouSwing', b.L - P.sling + 0.05); }
      if (!due('hit' + i, b.L)) return; const o = i === 1 ? ouTowAt(ouTow(a), b.L) : G, x = o.x, y = o.y, big = i === 2;
      if (i === 0) { play('ouTight', b.L); play('ouScrape', b.L + 0.14); Fx.kind('ouStopFx', { x: x - 8, y: y - 24, d: 1, t0: b.L, life: 0.34 }); dust(x, y + 1, 1, 8, b.L, 150); clods(x, y, 1, 7, b.L, 151); return shake(V, b.L, 5, -1, 0.22); }
      play('ouBody', b.L); play(big ? 'ouStomp' : 'ouKnock', b.L); if (!big) play('ouScrape', b.L + 0.1); Fx.kind('ouCrack', { x, y: y + 2, r: big ? 38 : 22, seed: 20 + i, t0: b.L, life: 1.7 }); both(x, y, 6, big ? 12 : 8, b.L, 152 + i * 2); for (const d of [1, -1]) clods(x, y, d, big ? 9 : 5, b.L, 158 + i + d); shake(V, b.L, big ? 9 : 5, 0, big ? 0.36 : 0.24);
    });
    if (!a.ouTaut && !a.ouSlip && !a.done && t > B[0].L + 0.15) { const o = ouDragOf(g, t), n = Math.floor((t - B[0].L) / 0.055); if (o && o.down && due('dg' + n, t)) dust(o.x + (o.flip ? -8 : 8), o.y + 2, o.flip ? -1 : 1, 5.5, t, n % 9 + 160, 0.65); }          // (the dust they are pulled through)
    const z = T0 + ouRopeGrab(a); if (a.done && due('gb', z)) { play('ouPull', z); clods(Q.x + 4, Q.y, 1, 8, z, 168); dust(Q.x + 4, Q.y, -1, 6, z, 169); }
  }
  function longFx(V, a, t, due, play, live, v) {
    const B = a.blows, T0 = a.t0, L = OU_LG, N = B.length - 2, X = B[N + 1];
    if (due('ne', T0 + 0.36)) play('ouNeigh', T0 + 0.36); if (due('go2', T0 + 1.0)) { play('ouRush', T0 + 1.0); dust(448, 290, -1, 10, T0 + 1.0, 170); clods(448, 288, -1, 9, T0 + 1.0, 171); } if (due('fa', T0 + 1.9)) play('ouAway', T0 + 1.9);
    { const z = T0 + L.dot + 0.1; if (due('gl', z)) { Fx.kind('ouGlint', { x: 350, y: L.far - 8, t0: z, life: 0.55 }); play('ouGlint', z); } if (due('co', z + 0.3)) play('ouCome', z + 0.3); if (due('e1', T0 + 5.36)) { play('ouSkid', T0 + 5.36); clods(618, 256, 1, 8, T0 + 5.36, 172); } }
    if (live(B[1])) {
      const z = B[0].L + 0.7, k = B[1].L - 0.42; if (due('w1', z)) { const y = ouWay(a, z + 0.1).y; play('ouSkid', z); dust(58, y, -1, 11, z, 173); clods(62, y, -1, 8, z, 174); }
      if (due('tk', k)) { const W = ouWay(a, k); play('ouKickUp', k); play('ouRush', k + 0.06); dust(W.x - 12, W.y + 1, -1, 11, k, 175); clods(W.x - 14, W.y, -1, 9, k, 176); shake(V, k, 3, 0, 0.16); }
    }
    for (let i = 1; i <= N; i++) {
      const b = B[i], G = b.tgt; if (!live(b)) continue; if (due('dn' + i, b.L - 0.16)) play('ouKickUp', b.L - 0.16); if (!due('hh' + i, b.L)) continue; const d = ouWay(a, b.L).c > 0 ? 1 : -1;
      play('ouKnock', b.L); play('ouStomp', b.L + 0.03); for (const s of [0, 1]) Fx.kind('ouShoe', { x: G.x - 3 + s * 6, y: G.y - 27 + s * 6, d, r: 13 + s * 3, seed: 180 + i + s, t0: b.L + s * 0.04, life: 0.3 });
      Fx.kind('ouCrack', { x: G.x, y: G.y + 2, r: 18, seed: 183 + i, t0: b.L, life: 1.2 }); both(G.x, G.y + 1, 5, 8, b.L, 185 + i); clods(G.x, G.y, 1, 5, b.L, 190 + i); clods(G.x, G.y, -1, 5, b.L, 193 + i); shake(V, b.L, 6, 0, 0.22);
    }
    if (!live(X) || a.done && a.bi <= N) return; const K = B[N].L, z = X.L, G = X.tgt || a.target;
    if (due('lnd', K + 0.48)) { const W = ouWay(a, K + 0.48); play('ouStomp', K + 0.48); both(W.x, W.y, 10, 12, K + 0.48, 196); clods(W.x, W.y, -1, 9, K + 0.48, 198); shake(V, K + 0.48, 5, 0, 0.24); }
    if (due('w2', K + 1.02)) { const W = ouWay(a, K + 1.1); play('ouSkid', K + 1.02); dust(W.x + 4, W.y, 1, 11, K + 1.02, 199); clods(W.x, W.y, 1, 9, K + 1.02, 200); }
    if (due('ris', z - 1.2)) play('ouLower', z - 1.2); if (due('sn', z - 1.0)) play('ouSnort', z - 1.0); if (due('run2', z - 0.8)) { play('ouCharge', z - 0.8); const W = ouWay(a, z - 0.8); dust(W.x + 14, W.y + 1, 1, 13, z - 0.8, 201, 1); clods(W.x + 12, W.y, 1, 12, z - 0.8, 202); } if (due('bow', z - 0.5)) Fx.kind('ouBow', { v, a, t0: z - 0.5, life: 0.5 });
    if (!a.ouThrown && due('hx', z)) {
      play('ouLance', z); play('ouBoom', z); Fx.kind('ouThrough', { x: G.x, y: G.y - 22, d: -1, s: 0.18, seed: 9, t0: z, life: 0.42 }); Fx.kind('ouHoops', { x: G.x, y: G.y - 20, d: -1, t0: z + 0.02, life: 0.85 });
      dust(G.x - 18, G.y + 2, -1, 13, z, 203, 1.1); dust(G.x - 4, G.y + 2, -1, 10, z + 0.04, 204, 1); clods(G.x, G.y, -1, 13, z, 205); shake(V, z, 11, -1, 0.42);
    }
  }
  function vaultFx(V, a, t, due, play, live) {
    const B = a.blows, G = a.target, P = OU_VT, W = ouVaultWay(a, a.t0), X0 = ouPoleAt(a), Y = ouLaneY(G.y + 3), Q = OU_LANCE_AT, at = s => a.t0 + s, b0 = B[0], b1 = B[1];
    if (due('ru', at(0.14))) { play('ouCloth', at(0.14)); dust(a.actor.x - 6, a.actor.y, -1, 5, at(0.14), 210); } if (due('tk', at(P.take))) { play('ouPull', at(P.take)); clods(Q.x + 4, Q.y, 1, 8, at(P.take), 211); dust(Q.x + 4, Q.y, 1, 6, at(P.take), 212); } if (due('r2', at(0.95))) play('ouRush', at(0.95));
    if (due('pl', at(P.plant))) { play('ouStick', at(P.plant)); dust(X0, Y, -1, 7, at(P.plant), 213); clods(X0, Y, -1, 7, at(P.plant), 214); dust(X0 + 46, Y, 1, 6, at(P.plant + 0.03), 215); } if (due('up', at(P.plant + 0.1))) play('ouSwing', at(P.plant + 0.1));
    if (live(b0) && due('h0', b0.L)) { play('ouKnock', b0.L); play('ouBody', b0.L); Fx.kind('ouHeels2', { x: G.x + 2, y: G.y - 25, t0: b0.L, life: 0.32 }); dust(G.x - 10, G.y + 2, -1, 9, b0.L, 216); clods(G.x - 4, G.y, -1, 6, b0.L, 217); shake(V, b0.L, 6, -1, 0.24); }
    if (due('fl', at(W.L1 + 0.12))) play('ouSpin', at(W.L1 + 0.12)); if (due('ld', at(W.L1 + 0.52))) { play('ouStep', at(W.L1 + 0.52)); both(X0 + 22, Y, 2, 6, at(W.L1 + 0.52), 218); } if (due('gr', at(W.L1 + 0.74))) { play('ouPull', at(W.L1 + 0.74)); clods(X0, Y, 1, 8, at(W.L1 + 0.74), 220); dust(X0, Y, 1, 5, at(W.L1 + 0.74), 221); }
    if (live(b1)) {
      if (due('s1', b1.L - 0.44)) play('ouSwing', b1.L - 0.44);
      if (due('h1', b1.L)) { play('ouLance', b1.L); Fx.kind('ouThrough', { x: G.x, y: G.y - 23, d: -1, s: 0.1, seed: 12, t0: b1.L, life: 0.32 }); dust(G.x + 44, Y, 1, 7, b1.L, 222); dust(G.x - 12, G.y + 2, -1, 7, b1.L, 223); shake(V, b1.L, 6, -1, 0.26); }
    }
    if (a.done && due('st', at(W.z))) { play('ouStick', at(W.z)); both(Q.x + 4, Q.y, 0, 6, at(W.z), 224); }
  }
  const OWN = { ouRope: ropeFx, ouLong: longFx, ouVault: vaultFx };
  ART.outrider.actFx = function (V, a, t, due) {
    const f = OWN[a.id]; if (!f) return af0.call(this, V, a, t, due); const v = V.of(a.actor); if (!v || !a.blows.length) return;
    // (what every ride has, and the throw; of the blows, only the first of the Long Ride is a plain pass of the lance)
    if (a.id !== 'ouVault') af0.call(this, V, a, t, (k, at) => { const m = /^(hit|sw|gr|run|wh)(\d)$/.exec(k); return !(m && (a.id === 'ouRope' || +m[2] > 0)) && due(k, at); });
    f(V, a, t, due, (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), b => !!b && !(a.done && b.i >= a.bi), v);
  };
  const on0 = View.on; View.on = function (e) { const r = on0.call(this, e); if (e.type === 'ouTaut') this.num(ouOf(this.F), null, 0, 'PULLED UP', 'word', e.t + 0.1); return r; };
}

Object.assign(SOUNDS, {
  ouLoop(S, t) { S.swish(t, { dur: 0.22, f0: 300, fp: 1250, f1: 420, q: 1.1, gain: 0.1, peak: 0.55, pan: 0.2 }); },
  ouToss(S, t) { S.swish(t, { dur: 0.36, f0: 500, fp: 2100, f1: 500, q: 1, gain: 0.15, peak: 0.4, pan: 0 }); },
  ouTight(S, t) { S.burst(t, { dur: 0.035, f: 3400, f1: 900, q: 1.2, gain: 0.32 }); S.thump(t, { f0: 260, f1: 70, dur: 0.14, gain: 0.36 }); for (let i = 0; i < 6; i++) S.tone(t + 0.02 + i * 0.05, 0.05, { type: 'triangle', f0: 170 + i * 9, f1: 160, gain: 0.08 * (1 - i / 7), attack: 0.003 }); },
  ouScrape(S, t) { S.scrape(t, { dur: 0.9, f0: 420, f1: 260, q: 1.2, gain: 0.12, flutter: 34, peak: 0.2 }); },
  ouAway(S, t) { for (let i = 0; i < 20; i++) { const k = 1 - i / 20; if (i % 4 !== 3) S.thump(t + i * 0.078, { f0: 80, f1: 44, dur: 0.07, gain: 0.09 * k * k }); } },
  ouGlint(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 2600, f1: 3100, gain: 0.05, attack: 0.02 }); S.tone(t + 0.05, 0.5, { type: 'sine', f0: 3900, f1: 4200, gain: 0.025, attack: 0.02 }); },
  ouCome(S, t) { for (let i = 0; i < 32; i++) { const k = i / 32; if (i % 4 !== 3) S.thump(t + i * 0.07, { f0: 84, f1: 42, dur: 0.08, gain: 0.02 + 0.26 * k * k }); } S.swish(t, { dur: 2.3, f0: 90, fp: 420, f1: 220, q: 0.5, gain: 0.2, peak: 0.94, pan: 0.2 }); },
  ouCharge(S, t) { for (let i = 0; i < 11; i++) if (i % 4 !== 3) S.thump(t + i * 0.07, { f0: 96, f1: 44, dur: 0.08, gain: 0.16 + 0.02 * i }); S.swish(t, { dur: 0.82, f0: 260, fp: 2200, f1: 1200, q: 0.8, gain: 0.2, peak: 0.96, pan: 0.2 }); },
  ouBoom(S, t) { S.thump(t, { f0: 120, f1: 28, dur: 0.55, gain: 0.7 }); S.burst(t + 0.02, { dur: 0.5, f: 1400, f1: 180, type: 'lowpass', gain: 0.26 }); },
});
