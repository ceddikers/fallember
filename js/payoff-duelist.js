'use strict';
// (plan 58) Simon's moments when every press of a move is clean: Payoff.on.duelist (js/payoff.js).
// - a builder (Passata, Remise, Tierce, Arabesque, Flèche): the Marks he just laid light up on them one after another,
//   a quick ripple with a rising tick each, and the glint as he brings the blade up before his face runs gold;
// - a single thrust (Feint, Estoc): a thin line of light runs off the point and on past them;
// - a spender with a perfect string (Coup, Rend, Expose, Death Spiral): after the burst, one flick of the blade pops a
//   last ring of gold sparks off them.
// Nothing here changes a number.
if (typeof document !== 'undefined') (function payoffDuelist() {
  const PI = Math.PI, GOLD = GOLD_TONES, T = PFX.duelist;
  const px = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  // what a move does with Marks (as markRole in js/ui2-fight.js, which a film page may not load)
  const role = m => {
    const adds = (m.blows || []).some(q => q.mark), uses = /uses up all marks/i.test(m.note || '') || (m.blows || []).some(q => q.reap);
    return adds && uses ? 'both' : adds ? 'build' : uses ? 'spend' : '';
  };
  // how many Marks a spender's set piece took (they are gone from the target by the time its blow has landed)
  const ss0 = PartyFx.spendSet;
  PartyFx.spendSet = function (V, a, b, t, dir) {
    a.payN = a.target.marks || 0; a.payGold = Math.min(a.payN, a.target.gold || 0);
    return ss0.call(this, V, a, b, t, dir);
  };
  // the gold glint waits for the builder's flourish, whose time is only known once the move is done (its tail may wait)
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t), a = this.F && (this.F.act || this.F.lastAct);
    if (a && a.payGlint && a.done && a.lastL !== undefined && !a.cut) {
      a.payGlint = false;
      const tm = a.lastL + (a.tailLate || 0) + a.move.flourish;
      goldSalute(this, a, tm, t);
    }
    return r;
  };
  function goldSalute(V, a, tm, t) {
    const hv = V.of(a.actor), E = PartyFx.edgeAt(V, a.actor), dir = V.dirOf(a.actor);
    PartyFx.glint(V, a.actor, tm + 0.02, 0.5, 11, GOLD);
    Fx.kind('payRays', { x: E.p.x, y: E.p.y, dir, T: GOLD, t0: tm + 0.04, life: 0.46 });
    V.lights.push({ follow: hv, r: 34, col: [255, 214, 130], a: 0.26, t0: tm + 0.04, life: 0.3 });
    Sfx.play('payGold', Math.max(0, tm + 0.04 - t));
  }

  Payoff.on.duelist = function (V, e) {
    const a = e.act, m = a.move, r = role(m), dir = V.dirOf(a.actor), c = V.contactAt(a), tg = a.target, t = e.t;
    if (r === 'spend' || r === 'both') {
      // a perfect string: after the burst, the flick pops one last ring of gold off them
      const n = Math.max(4, Math.min(10, (a.payN || 0) + 3)), at = t + 0.5, av = V.of(tg), cy = tg.y - (av.art.hitY || 25);
      Fx.kind('payPops', { x: tg.x - dir * 6, y: cy, n, dir, seed: (V.F.n || 1) * 5 + n, t0: at, life: 0.62 });
      V.lights.push({ x: tg.x, y: cy, r: 40, col: [255, 214, 130], a: 0.2, t0: at + 0.1, life: 0.3 });
      Sfx.play('whoosh', at - t - 0.04);
      for (let i = 0; i < 4; i++) Sfx.play('payPop' + i, at - t + 0.16 + i * 0.035);
      return;
    }
    if (m.markBuild && (m.sweep || m.flourish)) {
      // the Marks he just laid, lit one after another
      const n = tg.marks || 0, gold = Math.min(n, tg.gold || 0), top = tg.y - (V.artOf(tg).tall || 50) - 6;
      for (let i = 0; i < n; i++) {
        const tt = t + 0.12 + i * 0.07;
        Fx.kind('payMarkLit', { x: tg.x + (i - (n - 1) / 2) * 8, y: top, T: i < gold ? GOLD : T, t0: tt, life: 0.4 });
        Sfx.play('payTick' + Math.min(4, i), tt - t);
      }
      if (m.flourish) a.payGlint = true;
      return;
    }
    // a single thrust: a line of light off the point, on past them
    Fx.kind('payLine', { x: c.x - dir * 4, y: c.y, dir, len: 150, T: GOLD, t0: t + 0.02, life: 0.5 });
    Sfx.play('payZing', 0.02);
  };

  Object.assign(SOUNDS, {
    // a thin steel tick, a step higher for each Mark
    payTick0(S, t) { S.ring(t, { f: 1760, dur: 0.25, gain: 0.035, parts: [1, 2.76, 5.4] }); },
    payTick1(S, t) { S.ring(t, { f: 1976, dur: 0.25, gain: 0.035, parts: [1, 2.76, 5.4] }); },
    payTick2(S, t) { S.ring(t, { f: 2217, dur: 0.25, gain: 0.035, parts: [1, 2.76, 5.4] }); },
    payTick3(S, t) { S.ring(t, { f: 2637, dur: 0.25, gain: 0.035, parts: [1, 2.76, 5.4] }); },
    payTick4(S, t) { S.ring(t, { f: 2960, dur: 0.25, gain: 0.035, parts: [1, 2.76, 5.4] }); },
    // the gold glint: two high steel rings a fifth apart, and a breath of air
    payGold(S, t) {
      S.ring(t, { f: 2349, dur: 0.9, gain: 0.05, parts: [1, 2.76, 5.4, 8.93] }); S.ring(t + 0.03, { f: 3520, dur: 0.8, gain: 0.035, parts: [1, 2.76, 5.4] });
      S.noise(t, 0.35, { filter: 'highpass', f0: 6000, f1: 9000, gain: 0.012, attack: 0.04 });
    },
    // the line off the point: a quick rising zing
    payZing(S, t) { S.swish(t, { dur: 0.14, f0: 2000, fp: 7000, f1: 6000, q: 3, gain: 0.05, peak: 0.6 }); S.ring(t + 0.05, { f: 3136, dur: 0.5, gain: 0.03, parts: [1, 2.76, 5.4] }); },
    // the sparks popping, a little apart in pitch
    payPop0(S, t) { S.burst(t, { dur: 0.015, f: 6000, type: 'highpass', gain: 0.05 }); S.ring(t, { f: 2093, dur: 0.18, gain: 0.03, parts: [1, 2.76] }); },
    payPop1(S, t) { S.burst(t, { dur: 0.015, f: 6500, type: 'highpass', gain: 0.045 }); S.ring(t, { f: 2637, dur: 0.18, gain: 0.03, parts: [1, 2.76] }); },
    payPop2(S, t) { S.burst(t, { dur: 0.015, f: 7000, type: 'highpass', gain: 0.045 }); S.ring(t, { f: 3136, dur: 0.18, gain: 0.03, parts: [1, 2.76] }); },
    payPop3(S, t) { S.burst(t, { dur: 0.015, f: 7500, type: 'highpass', gain: 0.04 }); S.ring(t, { f: 4186, dur: 0.3, gain: 0.03, parts: [1, 2.76, 5.4] }); },
  });

  Object.assign(FX_KINDS, {
    // one Mark lit: its diamond flashes white, swells a step in its own colours and goes, a little star at its tip
    payMarkLit(q, e, u, dt) {
      const C = e.T, k = Math.min(1, dt / 0.08), r = 3 + Math.round(5 * easeOut(k)), x = Math.round(e.x), y = Math.round(e.y);
      const fade = smooth((u - 0.35) / 0.65), col = dt < 0.05 ? '#ffffff' : u < 0.4 ? C[4] : C[3];
      for (let i = -r; i <= r; i++) {
        const j = r - Math.abs(i);
        for (const [ax, ay] of [[x + i, y - j], [x + i, y + j]]) if (!(fade > 0 && bayer(ax, ay) < fade)) px(q, ax, ay, col);
      }
      if (u < 0.6) { const s = u < 0.25 ? 3 : 2; for (let d = 1; d <= s; d++) { px(q, x, y - r - 1 - d, d === 1 ? '#ffffff' : C[3]); px(q, x - d, y - r - 2, C[2]); px(q, x + d, y - r - 2, C[2]); } }
    },
    // the gold glint's rays: a long thin four-point star at the point, the up and down rays longest, shrinking away
    payRays(q, e, u) {
      const C = e.T, L = 18 * (1 - smooth(u)) + 2, S = Math.round(L * 0.55), x = Math.round(e.x), y = Math.round(e.y);
      for (let d = 1; d <= L; d++) { const c = d < 2 ? '#ffffff' : d < L * 0.5 ? C[3] : C[2]; px(q, x, y - d, c); px(q, x, y + d, c); if (d < L * 0.4) { px(q, x - 1, y - d, C[2]); px(q, x + 1, y + d, C[2]); } }
      for (let d = 1; d <= S; d++) { const c = d < 2 ? '#ffffff' : C[3]; px(q, x - d, y, c); px(q, x + d, y, c); }
      // and a gold ring opening round it
      const R = 4 + 14 * easeOut(Math.min(1, u * 1.6)); if (u < 0.7) for (let a = 0; a < 6.283; a += 0.09) { const rx = x + Math.cos(a) * R, ry = y + Math.sin(a) * R; if (bayer(Math.round(rx), Math.round(ry)) > u * 1.4) px(q, rx, ry, u < 0.3 ? C[4] : C[3]); }
      px(q, x, y, '#ffffff');
    },
    // a line of light off the point: a bright head out fast, a thin trail that thins out behind it, a star where it stops
    payLine(q, e, u, dt) {
      const C = e.T, go = easeOut(Math.min(1, dt / 0.16)), head = e.len * go, fade = smooth((u - 0.3) / 0.7);
      for (let s = 0; s <= head; s++) {
        const x = Math.round(e.x + e.dir * s), y = Math.round(e.y), back = head - s;
        if (fade > 0 && bayer(x, y) < fade + back / e.len * 0.5) continue;
        px(q, x, y, back < 4 ? '#ffffff' : back < 18 ? C[4] : C[3]);
        if (back < 10 && s % 2 === 0) px(q, x, y - 1, C[2]);
      }
      if (dt > 0.14) { const k = Math.min(1, (dt - 0.14) / 0.3), r = Math.round(5 * (1 - k)) + 1, hx = Math.round(e.x + e.dir * e.len), hy = Math.round(e.y);
        for (let d = 1; d <= r; d++) for (const [ax, ay] of [[d, 0], [-d, 0], [0, d], [0, -d]]) px(q, hx + ax, hy + ay, d === 1 ? '#ffffff' : C[3]); px(q, hx, hy, '#ffffff'); }
    },
    // the last ring: small gold diamonds flung out from them, each popping into a star where it stops
    payPops(q, e, u, dt) {
      const C = GOLD;
      for (let i = 0; i < e.n; i++) {
        const an = -PI / 2 + (i / e.n) * PI * 2 + (hash2(i, e.seed, 1) - 0.5) * 0.4, R = 30 + 16 * hash2(i, e.seed, 2), fly = 0.16 + 0.06 * hash2(i, e.seed, 3);
        const k = Math.min(1, dt / fly), x = e.x + Math.cos(an) * R * easeOut(k), y = e.y + Math.sin(an) * R * 0.8 * easeOut(k);
        if (k < 1) { const s = 3; for (let j = -s; j <= s; j++) { px(q, x + j, y - (s - Math.abs(j)), C[3]); px(q, x + j, y + (s - Math.abs(j)), C[3]); } px(q, x, y, '#ffffff'); continue; }
        const p = (dt - fly) / 0.2; if (p > 1) continue;
        const r = Math.round(6 * (1 - p)) + 1;
        for (let d = 1; d <= r; d++) for (const [ax, ay] of [[d, 0], [-d, 0], [0, d], [0, -d]]) px(q, x + ax, y + ay, d === 1 ? '#ffffff' : d < 3 ? C[4] : C[3]);
        if (p < 0.5) for (const [ax, ay] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) px(q, x + ax, y + ay, C[3]);
        px(q, x, y, '#ffffff');
      }
    },
  });
})();
