'use strict';
// PAIR CHARGE (v0.74.0). The user: "the buttons need to be in an easier place or just remove the presses throughout the
// combo and just have a small combo at the start while they charge up". Every pair move with a scene now opens on a key
// string (engine.js: a.pc, fightPairKey): before the pop, on the fight's own stage, the camera closes in on the two of
// them, the stage goes dark, and they charge up together while the keys are pressed in order. One slab of keys, in one
// place, between their heads. Each right key fires one of them (the leader on the first, the partner on the second, and
// so on): a burst of their colour at their feet and light up their body. Their charge grows with every key. The last key
// joins them, a line of light from one to the other, both flare white, and the scene pops. A wrong key buzzes and shakes
// the key; when the time runs out short the keys left fall away and the scene starts anyway, weaker.

const PC_TONES = {
  hero: ['#ffffff', '#ffe0a8', '#ff9a3a', '#c8402e'],
  mage: ['#ffffff', '#ffd6ea', '#f28cbc', '#b03a72'],
  duelist: ['#ffffff', '#e8deff', '#a888ff', '#5a2ec0'],
  archer: ['#ffffff', '#eafccc', '#8ee05a', '#2e7a1c'],
  healer: ['#ffffff', '#fff2c8', '#ffc860', '#c07a1a'],
};
const pcTones = u => PC_TONES[u.kind] || PC_TONES.hero;

const PairCharge = {
  // the act whose string is up (or has just ended, for the moment it shows how it went)
  of(F) { const a = F && F.act; return a && a.pc ? a : null; },
  // how far in the charge is drawn: 0 .. 1
  inK(a, t) { const S = a.pc, end = S.done ? S.end : S.t0 + S.T; return smooth(clamp((t - S.t0 + PC_IN) / 0.35, 0, 1)) * (1 - smooth(clamp((t - a.t0 + 0.05) / 0.25, 0, 1))) * (t < end + 1 ? 1 : 1); },
  // every frame: the effects of the charge, set off as the keys come
  tick(V, t) {
    const a = this.of(V.F);
    if (!a || t > a.t0 + 0.4) return;
    const S = a.pc, us = [a.actor, a.partner].filter(Boolean);
    if (!S.fx) {
      S.fx = true; S.seen = 0;
      us.forEach((u, k) => Fx.kind('pcAura', { u, a, k, t0: S.t0 - PC_IN + 0.1, life: 20 }));
      Sfx.play('ignite', 0);
    }
    while (S.seen < S.i) {
      const i = S.seen++, u = us[i % us.length], T = pcTones(u), at = S.at[i], last = i === S.keys.length - 1;
      Sfx.play('keyOk', Math.max(0, at - t), i);
      Fx.kind('pcPulse', { x: u.x, y: u.y, t0: at, life: 0.45, tones: T, big: last, seed: i });
      Fx.ring({ x: u.x, y: u.y, t0: at, r0: 4, r1: 26 + i * 3, ry: 0.3, life: 0.32, tones: [T[0], T[1], T[3]] });
      Fx.sparks({ x: u.x, y: u.y - 20, dx: 0, dy: -1, n: 8 + i * 2, speed: 110, t0: at, life: 0.4, tones: [T[0], T[1], T[2]] });
      if (last) {
        Sfx.play('bellHit', Math.max(0, at - t) + 0.03, 4); Sfx.play('flare', Math.max(0, at - t) + 0.05);
        Fx.kind('pcJoin', { a, t0: at + 0.04, life: PC_LEAD + 0.1 });
        for (const w of us) { const W = pcTones(w); Fx.kind('pcPulse', { x: w.x, y: w.y, t0: at + 0.06, life: 0.5, tones: W, big: true, seed: 40 + w.id }); }
      }
    }
    if (S.bad && S.bad !== S.badHeard) { S.badHeard = S.bad; Sfx.play('hitMiss'); }
    if (S.done && S.i < S.keys.length && !S.fizzled) { S.fizzled = true; Sfx.play('hitMiss'); }
  },
  // the camera: in on the two of them (where the scene's own camera starts, so the pop does not jump)
  camera(t, V, base) {
    const a = this.of(V.F);
    if (!a || t >= a.t0) return null;
    const S = a.pc, hv = V.of(a.actor), pv = V.of(a.partner || a.actor), k = smooth(clamp((t - S.t0 + PC_IN) / 0.4, 0, 1));
    const xs = [hv.x, pv.x], c = { x: (Math.min(...xs) + Math.max(...xs)) / 2 + 20, y: FIGHT_Y - 40, z: 1.5 };
    return { x: lerp(base.x, c.x, k), y: lerp(base.y, c.y, k), z: lerp(base.z, c.z, k) };
  },
  dark(t, V) {
    const a = this.of(V.F);
    if (!a) return 0;
    const S = a.pc;
    return 0.55 * smooth(clamp((t - S.t0 + PC_IN) / 0.35, 0, 1)) * (1 - smooth(clamp((t - a.t0) / 0.3, 0, 1)));
  },
  // the keys: one slab between their heads, the move's name over it, the time under it
  drawUI(t, V) {
    const a = this.of(V.F);
    if (!a || App.noHud) return;
    const S = a.pc, n = S.keys.length, over = S.done, endT = over ? S.end : null;
    if (t < S.t0 - 0.12 || (over && t > endT + 0.55) || t > a.t0) return;
    // (always in the same place: the middle of the screen, a little over the fighters' heads)
    const gap = 24, w = n * gap - 7, cx = Math.round(AW / 2), y = Math.round(AH * 0.27), x0 = cx - (w - 17) / 2;
    const inn = easeOut(clamp((t - S.t0 + 0.12) / 0.16, 0, 1)), fade = over ? clamp((t - endT - 0.25) / 0.3, 0, 1) : 0;
    if (fade >= 1) return;
    const g = UI.g, A = pcTones(a.actor), B = pcTones(a.partner || a.actor);
    g.save(); g.globalAlpha = 1 - fade;
    // the slab: cut on a slant at both ends, its top edge in the leader's colour and its bottom in the partner's
    const L = x0 - 22, R = x0 + w + 6, sy = y - 14, H = 30, slide = Math.round((1 - inn) * 40);
    for (let j = 0; j < H; j++) {
      const off = Math.round((H - j) * 0.35), c = j === 0 ? A[2] : j === H - 1 ? B[2] : j === 1 ? A[3] : j === H - 2 ? B[3] : '#0c0812';
      uiBox(L + off - slide, sy + j, R - L, 1, c);
    }
    // the move's name over it, in both their colours
    const name = a.move.name.toUpperCase();
    uiText(name, cx, sy - 5, { font: 'M', n: 1, color: A[1], edge: 'line', align: 'center', track: 2 });
    const bad = S.bad && t - S.bad.t < 0.22 && !over ? S.bad : null;
    for (let i = 0; i < n; i++) {
      const pressedAt = S.at[i], isNow = i === S.i && !over;
      let dx = 0, dy = 0, how = i < S.i ? 'done' : isNow ? 'now' : over ? 'lost' : 'next';
      if (isNow) dy = -2 - (Math.floor(t * 6) % 2);
      if (isNow && bad) { how = 'bad'; dx = Math.round(Math.sin((t - bad.t) * 90) * 2 * (1 - (t - bad.t) / 0.22)); }
      if (how === 'done' && t - pressedAt < 0.08) dy = -3;
      if (how === 'lost') dy = Math.round(Math.max(0, t - endT) * 40 * (1 + (i % 2)));
      const kx = Math.round(x0 + i * gap) + dx - slide, ky = y + dy;
      PartyFx.keyCap(kx, ky, S.keys[i], how);
      // a right key: it flashes white in the colour of the one it fires, a ring opens around it
      const since = pressedAt !== undefined ? t - pressedAt : 9, C = i % 2 ? B : A;
      if (how === 'done' && since < 0.26) {
        const r = Math.round(10 + since * 40), col = since < 0.08 ? C[0] : since < 0.16 ? C[1] : C[2];
        if (since > 0.03 && Math.floor(since * 30) % 3 !== 2) { uiBox(kx - r, ky - r, 2 * r + 1, 1, col); uiBox(kx - r, ky + r, 2 * r + 1, 1, col); uiBox(kx - r, ky - r, 1, 2 * r + 1, col); uiBox(kx + r, ky - r, 1, 2 * r + 1, col); }
      }
    }
    // the time: a bar under the slab, both their colours, red in its last quarter, white once the string is done
    const left = over ? (S.i >= n ? 1 : 0) : clamp((S.t0 + S.T - t) / S.T, 0, 1), bw = w + 4, bx = x0 - 10 - slide;
    uiBox(bx, y + 18, bw, 4, '#0a0607');
    const fillW = Math.round((bw - 2) * left);
    for (let i = 0; i < fillW; i++) uiBox(bx + 1 + i, y + 19, 1, 2, S.i >= n && over ? '#ffffff' : left < 0.25 ? (Math.floor(t * 10) % 2 ? '#ff7a5a' : '#e8503a') : i < (bw - 2) / 2 ? A[2] : B[2]);
    g.restore();
  },
};

(function () {
  const vUpd = View.update;
  View.update = function (t) { vUpd.call(this, t); PairCharge.tick(this, t); };
  if (typeof HeroFx !== 'undefined') {
    const hCam = HeroFx.camera, hDark = HeroFx.dark;
    HeroFx.camera = function (t, V, base) { const c = PairCharge.camera(t, V, base || { x: AW / 2, y: AH / 2, z: 1 }); return c || hCam.call(this, t, V, base); };
    HeroFx.dark = function (t) { return Math.max(hDark.call(this, t), PairCharge.dark(t, View)); };
  }
  const pUI = PairScene.drawUI;
  PairScene.drawUI = function (t, V) { pUI.call(this, t, V); PairCharge.drawUI(t, V); };
})();

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // a fighter charging: a sigil on the floor that closes as the keys come, light rising round them in their colour,
  // thicker with every key, and their body lit from inside
  pcAura(q, e, u, dt) {
    const a = e.a, S = a.pc, t = e.t0 + dt, w = e.u, T = pcTones(w);
    if (t > a.t0 + 0.1) return;
    const n = S.keys.length, mine = S.at.filter((_, i) => i % 2 === e.k).length, all = Math.ceil(n / 2) - (e.k && n % 2 ? 0 : 0);
    const k = clamp(S.i / n, 0, 1), inn = smooth(clamp(dt / 0.3, 0, 1)), x = w.x, y = w.y;
    const fiz = S.done && S.i < n ? clamp((t - S.end) / 0.3, 0, 1) : 0, A = inn * (1 - fiz * 0.7);
    // the floor sigil: a ring, and the arc of it filled for each of this one's keys
    const R = 20, rr = 0.32, fill = mine / Math.max(1, e.k ? Math.floor(n / 2) : Math.ceil(n / 2));
    for (let i = 0; i < 72; i++) {
      const an = i / 72 * TAU + dt * (e.k ? -0.8 : 0.8), lit = i / 72 < fill;
      if (!lit && i % 3) continue;
      q.globalAlpha = A * (lit ? 0.9 : 0.4);
      q.fillStyle = lit ? (i % 4 ? T[1] : T[0]) : T[3];
      q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * rr), lit ? 2 : 1, 1);
    }
    // runes on the ring: four ticks that turn
    for (let j = 0; j < 4; j++) { const an = j / 4 * TAU - dt * 1.4 * (e.k ? -1 : 1); q.globalAlpha = A * 0.8; q.fillStyle = T[2]; q.fillRect(Math.round(x + Math.cos(an) * (R + 4)), Math.round(y + Math.sin(an) * (R + 4) * rr) - 1, 1, 3); }
    // light rising: streaks that run up round them, more and taller with every key
    const m = 6 + Math.round(18 * k);
    for (let i = 0; i < m; i++) {
      const sp = 50 + hash2(i, 1, 71 + e.k) * 60 + 50 * k, ph = (dt * sp / 70 + hash2(i, 2, 71 + e.k)) % 1, side = hash2(i, 3, 71 + e.k) * 2 - 1;
      const sx = x + side * (10 + 4 * Math.sin(ph * 6 + i)), sy = y - ph * (54 + 26 * k), len = 3 + Math.round(5 * k * (1 - ph));
      q.globalAlpha = A * (1 - ph) * 0.9; q.fillStyle = ph < 0.3 ? T[1] : T[2];
      q.fillRect(Math.round(sx), Math.round(sy - len), 1, len);
    }
    // their body lit from inside: a soft column over them
    mfxQuarter(q, A * (0.08 + 0.16 * k) * (0.85 + 0.15 * Math.sin(dt * 14)));
    for (let yy = 4; yy < 48; yy++) { const s = (yy - 4) / 44, hw = Math.round((5 + 6 * Math.sin(s * Math.PI)) * (0.7 + 0.4 * k)); mfxRow(q, x - hw, x + hw, y - yy, T[2]); }
    q.globalAlpha = 1;
  },
  // a key landing on a fighter: a flash up their body, a column of their colour, a burst of light at their feet
  pcPulse(q, e, u, dt) {
    // streaks of light that shoot up their body and past their head, thinning as they go
    const T = e.tones, n = e.big ? 11 : 7;
    for (let i = 0; i < n; i++) {
      const ox = (hash2(i, e.seed, 3) - 0.5) * (e.big ? 22 : 16), sp = 160 + hash2(i, e.seed, 4) * 160, len = 10 + hash2(i, e.seed, 6) * (e.big ? 26 : 16);
      const top = e.y - 4 - Math.min(90, sp * dt) - len * 0.2, a = (1 - u) * (u < 0.1 ? 1 : 0.8);
      q.globalAlpha = a; q.fillStyle = i % 3 ? T[1] : T[0];
      q.fillRect(Math.round(e.x + ox), Math.round(top), 1, Math.round(len * (1 - u * 0.6)));
      q.fillStyle = T[2]; q.globalAlpha = a * 0.6; q.fillRect(Math.round(e.x + ox) + 1, Math.round(top + 2), 1, Math.round(len * 0.6 * (1 - u)));
    }
    q.globalAlpha = 1;
    // a flash on the body, only for an instant
    if (u < 0.18) { mfxQuarter(q, 0.5 * (1 - u / 0.18)); for (let y = 6; y < 46; y++) { const hw = Math.round(4 + 5 * Math.sin((y - 6) / 40 * Math.PI)); mfxRow(q, e.x - hw, e.x + hw, e.y - y, T[1]); } q.globalAlpha = 1; }
    // shards of light flung up from the feet
    for (let i = 0; i < (e.big ? 14 : 8); i++) {
      const an = -Math.PI / 2 + (hash2(i, e.seed, 9) - 0.5) * 2.2, sp = 60 + hash2(i, e.seed, 10) * 90, d = sp * dt, x = e.x + Math.cos(an) * d, y = e.y - 6 + Math.sin(an) * d + 60 * dt * dt;
      if (u > 0.85) continue;
      q.fillStyle = i % 3 ? T[1] : T[0]; q.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
  },
  // the last key: a line of light runs from the leader to the partner, crackling, and holds until the scene pops
  pcJoin(q, e, u, dt) {
    const a = e.a, A = a.actor, B = a.partner || a.actor, TA = pcTones(A), TB = pcTones(B);
    const x0 = A.x, y0 = A.y - 26, x1 = B.x, y1 = B.y - 26, run = easeOut(Math.min(1, dt / 0.12));
    const N = 40;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      if (s > run) break;
      const x = lerp(x0, x1, s), y = lerp(y0, y1, s) - Math.sin(s * Math.PI) * 10 + (hash2(i, Math.floor(dt * 30), 5) - 0.5) * 3, C = s < 0.5 ? TA : TB;
      q.globalAlpha = 1 - u * 0.6;
      q.fillStyle = C[0]; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      q.fillStyle = C[2]; q.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); q.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
    }
    q.globalAlpha = 1;
    // both flare
    if (dt < 0.1) { mfxQuarter(q, 0.45 * (1 - dt / 0.1)); for (const w of [A, B]) for (let y = 6; y < 48; y++) { const hw = Math.round(5 + 6 * Math.sin((y - 6) / 42 * Math.PI)); mfxRow(q, w.x - hw, w.x + hw, w.y - y, '#ffffff'); } q.globalAlpha = 1; }
  },
});
