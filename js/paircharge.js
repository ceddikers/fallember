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
  // everybody charging: the two of them, or all who are standing in front (All of Us, team.js)
  us(a) { return a.teamU || [a.actor, a.partner].filter(Boolean); },
  // how far in the charge is drawn: 0 .. 1
  inK(a, t) { const S = a.pc, end = S.done ? S.end : S.t0 + S.T; return smooth(clamp((t - S.t0 + PC_IN) / 0.35, 0, 1)) * (1 - smooth(clamp((t - a.t0 + 0.05) / 0.25, 0, 1))) * (t < end + 1 ? 1 : 1); },
  // every frame: the effects of the charge, set off as the keys come
  tick(V, t) {
    const a = this.of(V.F);
    if (!a || t > a.t0 + 0.4) return;
    const S = a.pc, us = this.us(a);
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
        for (let j = 0; j < Math.max(1, us.length - 1); j++) Fx.kind('pcJoin', { a: a.teamU ? { actor: us[j], partner: us[j + 1] } : a, t0: at + 0.04, life: PC_LEAD + 0.1 });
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
    const S = a.pc, k = smooth(clamp((t - S.t0 + PC_IN) / 0.4, 0, 1));
    const xs = this.us(a).map(u => V.of(u).x), c = { x: (Math.min(...xs) + Math.max(...xs)) / 2 + 20, y: FIGHT_Y - 40, z: 1.5 };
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
    const g = UI.g, us = this.us(a), A = pcTones(a.actor), B = pcTones(us[us.length - 1]);
    g.save(); g.globalAlpha = 1 - fade;
    // the slab: cut on a slant at both ends, its top edge in the leader's colour and its bottom in the partner's
    const L = x0 - 22, R = x0 + w + 6, sy = y - 14, H = 30, slide = Math.round((1 - inn) * 40);
    if (typeof cueBox === 'function') cueBox(Math.min(L, cx - uiTextW(a.move.name) * 1.2), R + 12, sy - 18, y + 24);          // (2026-12-23: enemies' names stuck out from under it)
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
      const since = pressedAt !== undefined ? t - pressedAt : 9, C = pcTones(us[i % us.length]);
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
    const n = S.keys.length, m2 = PairCharge.us(a).length, mine = S.at.filter((_, i) => i % m2 === e.k).length, all = Math.ceil(n / 2) - (e.k && n % 2 ? 0 : 0);
    const k = clamp(S.i / n, 0, 1), inn = smooth(clamp(dt / 0.3, 0, 1)), x = w.x, y = w.y;
    const fiz = S.done && S.i < n ? clamp((t - S.end) / 0.3, 0, 1) : 0, A = inn * (1 - fiz * 0.7);
    // the floor sigil: a ring, and the arc of it filled for each of this one's keys
    const R = 20, rr = 0.32, fill = mine / Math.max(1, Math.ceil((n - e.k) / m2));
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

// (plan 60, 2026-12-16) the rework's timing in the party's pair moves, for both of the pair, as each has it on their
// own: Ash 0.11 s into a hit, Simon 0.1, Celestia and Sophie 0.08, Tess 0.09 for a body blow (her arrows' release stays
// a snap). When each hit lands is unchanged, so the presses, the camera's shots and the slow motion keep their beats: the
// key before a hit moves earlier to make room (on the partner's track only as far as the key before that allows). The
// stroke itself (each part of the body on its own clock) and the weight in their poses come with their own moves.
// ?kit=old shows the old version.
if (typeof ANIM59 !== 'undefined' && ANIM59) (() => {
  // (plan 61) Crossfire's two sword passes, as the handoff asks: the one catching gets ready before the sword arrives,
  // the one throwing lets go into a follow-through, and they meet on the catch (one sword in sight all the way).
  // 1. Ash throws it to Simon. Simon only eased back to his guard as it landed; now he gathers as it flies (weight
  //    back, the far hand drawn in), reaches out and up to meet it on the catch, and the sword's weight carries his
  //    hand and his hips down a little before he comes back to his guard.
  // 2. Simon throws it back up. Ash reached for it in 0.05 s; now his hand goes up from where he hangs, 0.13 s.
  if (MOVES.crossfire && typeof DUEL_POSES !== 'undefined' && typeof CF !== 'undefined') {
    const D = DUEL_POSES, r = D.ready, K = MOVES.crossfire.pair.keys;
    D.cfCatchG = Object.assign({}, r, { drop: 3, lean: -2, lHx: -6, lHy: -20, lEx: -5, lEy: -17 });
    D.cfCatch = Object.assign({}, r, { drop: 2, lean: -2, lHx: 6, lHy: -30, lEx: 2, lEy: -24 });
    D.cfCatchF = Object.assign({}, r, { drop: 4, lean: 1, lHx: 2, lHy: -25, lEx: -1, lEy: -20 });
    castWeigh(D, DUEL, 0.4, ['cfCatchG']); castWeigh(D, DUEL, 0.44, ['cfCatch']); castWeigh(D, DUEL, 0.52, ['cfCatchF'], 1);
    const i = K.findIndex(k => Math.abs(k[0] - CF.catch) < 1e-6 && k[1] === 'ready');
    if (i > 0 && K[i - 1][1] === 'settle') K.splice(i - 1, 2, [CF.catch - 0.14, 'cfCatchG', 0.14], [CF.catch, 'cfCatch', 0.12, 'in'], [CF.catch + 0.16, 'cfCatchF', 0.14, 'out'], [CF.catch + 0.42, 'ready', 0.22]);
    const slam = MOVES.crossfire.blows.find(b => b.cfSlam);
    if (slam) slam.keys = slam.keys.map(k => k[1] === 'ulCall2' && k[2] < 0.13 ? [k[0], k[1], 0.13, ...k.slice(3)] : k);
  }
  const want = (who, pose) => who === 'archer' ? (/oose/.test(pose) ? 0 : 0.09) : who === 'duelist' ? 0.1 : who === 'hero' ? 0.11 : 0.08;
  // (plan 62) Crossfire's rework (pair.weighted) is timed by hand on one clock for both of them: it is left as it is
  const party = m => m.pair && !m.pair.foe && !m.pair.weighted;
  for (const who of ['hero', 'mage', 'duelist', 'archer', 'healer']) castRetime(who, { pairs: true, skip: m => !party(m), want: (b, k) => want(who, k[1]) });
  // (plan 61) a few partner tracks had a key timed before the one listed ahead of it (Sunfall, Dawnbreak, Arrowstep,
  // Rime Spiral, Tide Hymn), which snapped to it. Kept in the order they were written, each now comes just after the
  // one before (0.06 s, or halfway to the next if that is sooner).
  for (const id in MOVES) {
    const m = MOVES[id];
    if (!m || !party(m) || !Array.isArray(m.pair.keys)) continue;
    const K = m.pair.keys;
    for (let i = 1; i < K.length; i++) if (K[i][0] < K[i - 1][0] - 1e-6) {
      const lo = K[i - 1][0], hi = K[i + 1] && K[i + 1][0] > lo ? K[i + 1][0] : lo + 0.12;
      K[i] = [Math.min(lo + 0.06, (lo + hi) / 2), ...K[i].slice(1)];
    }
  }
  // the partner's track: times from the start of the move
  for (const id in MOVES) {
    const m = MOVES[id];
    if (!m || !party(m) || !Array.isArray(m.pair.keys)) continue;
    const K = m.pair.keys, who = m.pair.who;
    for (let i = 1; i < K.length; i++) {
      const k = K[i], w = want(who, k[1]);
      if (k[3] !== 'in' || !w || k[2] >= w) continue;
      const prev = K[i - 1], room = k[0] - prev[0];
      if (room < w) {
        const lo = i > 1 ? K[i - 2][0] + 0.03 : prev[0] - (w - room);
        K[i - 1] = [Math.min(prev[0], Math.max(prev[0] - (w - room), lo)), ...prev.slice(1)];
      }
      K[i] = [k[0], k[1], Math.max(k[2], Math.min(w, k[0] - K[i - 1][0])), ...k.slice(3)];
    }
  }
  // (plan 61) the wind-ups and gathers between hits snapped too (reached in 0.04-0.06 s from a pose held before them).
  // Each now takes at least 0.08 s, out of the hold before it: a key still arrives when it did, it only sets off
  // sooner (and never before the key ahead of it has arrived). Cuts on purpose, quicker than 0.03 s, stay cuts.
  // The blows in the middle of a run (Simon's flurries, Sophie's lash, Ash's cuts) get the fighter's own time into
  // the hit the same way. Tess's releases and Ash's ultimate keys stay as they were.
  const ease = (K, who) => {
    for (let i = 0; i < K.length; i++) {
      const k = K[i];
      if (k[2] < 0.03) continue;
      const w = k[3] === 'in' ? (who === 'hero' && /^ul/.test(k[1]) ? 0 : want(who, k[1])) : 0.08;
      if (k[2] < w) K[i] = [k[0], k[1], w, ...k.slice(3)];
    }
  };
  for (const id in MOVES) {
    const m = MOVES[id];
    if (!m || !party(m)) continue;
    for (const b of m.blows || []) if (b.keys && !b.blink && !b.tap) ease(b.keys, m.who);
    if (Array.isArray(m.pair.keys)) ease(m.pair.keys, m.pair.who);
  }
  // (plan 61) Sophie's legs keep one drawing through a quick dip (js/plus/mage.js), now that every move is here
  if (window.mageLegsSteady) window.mageLegsSteady();
})();
