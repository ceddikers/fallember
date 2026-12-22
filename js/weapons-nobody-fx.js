'use strict';
// WHAT THE SECRET BOSS'S FIVE WEAPONS DO (plan 51, section 8; step 9). Their looks: weapons-nobody.js. Each is something extra for doing it perfectly, and each has
// its own moment on screen, with his black metal in it. The rules run in node too (tools); everything that draws is at the bottom, behind a check for View.
//   One More          every press of a skill clean: its last hit again (a black sword the length of the stage comes down by itself)
//   Read It Again     every press of a spell clean: it waits in a black book over her, and goes off again as her next turn starts
//   Keep the Change   a finisher with no misses: part of the Marks he spent are flipped back like coins
//   Return to Sender  every press of a shot clean: the arrow turns round behind the enemy and comes back through it
//   Go On, Then       every press of a song clean: whoever she sang to goes next
Object.assign(FIGHT_MODS, { nobAgain: 0, nobTwice: 0, nobChange: 0, nobBack: 0, nobGo: 0 });
if (typeof NOB_WEAPONS !== 'undefined') {
  Object.assign(NOB_WEAPONS.nobHero, { fx: { nobAgain: 1 }, text: 'Land every press of a skill CLEAN and its last hit lands again.', fx5: { nobAgain: 1.5 }, text5: 'Land every press of a skill CLEAN and its last hit lands again, 50% harder.' });
  Object.assign(NOB_WEAPONS.nobMage, { fx: { nobTwice: 0.6 }, text: 'Cast an attack spell with every key CLEAN and it hits again at the start of her next turn, for 60% of its damage.', fx5: { nobTwice: 1 }, text5: 'Cast an attack spell with every key CLEAN and it hits again at the start of her next turn, at full damage.' });
  Object.assign(NOB_WEAPONS.nobDuelist, { fx: { nobChange: 0.5 }, text: 'Land every press of a finisher CLEAN and half the Marks he spent go back on the enemy.', fx5: { nobChange: 0.75 }, text5: 'Land every press of a finisher CLEAN and three quarters of the Marks he spent go back on the enemy.' });
  Object.assign(NOB_WEAPONS.nobArcher, { fx: { nobBack: 0.6 }, text: 'Land every press of an attack CLEAN and the last arrow turns around and hits again, for 60% of its damage.', fx5: { nobBack: 1 }, text5: 'Land every press of an attack CLEAN and the last arrow turns around and hits again, at full damage.' });
  Object.assign(NOB_WEAPONS.nobHealer, { fx: { nobGo: 1 }, text: 'Sing a song with every press CLEAN and the fighter she sang to goes next. If she sang to everyone, the one with the longest wait goes next.', fx5: { nobGo: 2 }, text5: 'Sing a song with every press CLEAN and the fighter she sang to goes next, with 1 more Focus. If she sang to everyone, the one with the longest wait goes next.' });
}
const nobAllClean = a => { const P = fightPresses(a); return P.length > 0 && P.every(q => q.grade === 'clean'); };
{
  const after0 = sigAfter;
  sigAfter = function (F, a, b, c) {
    after0(F, a, b, c); if (!c.attacking || b.i !== a.blows.length - 1 || a.nobDone || a.partner || a.counter || c.evaded || c.beat) return;
    const u = a.actor, m = a.move, t = a.target, M = modsOf(F, u), send = o => F.sigQ.push(Object.assign({ act: a, blow: b, from: u }, o)); if (u.side !== 'hero' || !t || t.side !== 'enemy' || !nobAllClean(a)) return;
    const o = t.down ? sigOther(F, t) : t;
    if (M.nobAgain && m.cost && !m.ult && c.dmg > 0 && o) { a.nobDone = true; send(Object.assign({ id: 'nobAgain', unit: o }, sigHit(F, o, c.dmg * M.nobAgain))); }
    if (M.nobBack && !m.ult && c.dmg > 0 && (b.def.arrow || b.input === 'hold' || m.ranged) && o) { a.nobDone = true; send(Object.assign({ id: 'nobBack', unit: o, at0: t }, sigHit(F, o, c.dmg * M.nobBack))); }
  };
  const end0 = sigActEnd;
  sigActEnd = function (F, a) {
    end0(F, a); const u = a.actor, m = a.move; if (u.side !== 'hero' || u.down || a.partner || a.counter) return; const M = modsOf(F, u);
    // a finisher of his, every press clean: part of what he spent, back on whoever is there (after the burst, not under it)
    if (M.nobChange && a.spent && a.spent.n > 0 && u.markMax && nobAllClean(a)) { const t = a.target, o = t && !t.down && t.side === 'enemy' ? t : t && sigOther(F, t), n = o ? Math.min(u.markMax - (o.marks || 0), Math.ceil(a.spent.n * M.nobChange)) : 0; if (n > 0) { o.marks = (o.marks || 0) + n; fightEmit(F, 'sig', { id: 'nobChange', unit: o, from: u, at0: t, n }); } }
    // the spell she has just cast, written down for next time (the newest one, if there are two)
    if (M.nobTwice && m.kind === 'cast' && !m.ally && !m.ult && nobAllClean(a)) {
      const D = new Map(); for (const q of a.blows) { const o = q.struckU || q.target || a.target; if (o && o.side === 'enemy' && q.dmg > 0) D.set(o.id, (D.get(o.id) || 0) + q.dmg); }
      if (D.size && F.living('enemy').length) { u.nobRead = { el: m.el || 'storm', L: [...D].map(([id, d]) => ({ id, d: d * M.nobTwice })) }; fightEmit(F, 'sig', { id: 'nobWrite', unit: u, el: u.nobRead.el }); }
    }
    if (M.nobGo && m.song && nobAllClean(a) && F.living('enemy').length) {
      const L = F.living('hero').filter(h => h !== u && !h.off); if (!L.length) return; const one = a.target && a.target.side === 'hero' && a.target !== u && !a.target.down && !a.multi && !a.blows.some(b => b.def.healParty || b.def.party) ? a.target : null;
      const h = one || L.reduce((x, y) => (y.next > x.next ? y : x)); h.next = Math.min(h.next, F.now + 0.001); if (M.nobGo >= 2) fightGain(h, 1); fightEmit(F, 'sig', { id: 'nobGo', unit: h, from: u });
    }
  };
}
// her turn: the book opens and the spell goes off again. True when that was the last of them (js/engine.js fightNextTurn)
function nobReadBack(F, u) {
  const R = u.nobRead; u.nobRead = null; if (!R) return false; const hits = [];
  for (const q of R.L) { let o = F.units[q.id]; if (!o || o.down || o.off) o = F.living('enemy').find(e => !e.off && !hits.some(h => h.unit === e)); if (o) hits.push(Object.assign({ unit: o }, sigHit(F, o, q.d))); }
  fightEmit(F, 'sig', { id: 'nobRead', unit: u, from: u, el: R.el, hits }); sigFlush(F);
  if (F.living('enemy').length) return false;
  fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); return true;
}

if (typeof View !== 'undefined' && typeof SigFx !== 'undefined') {
  const NWF_INK = ['#050509', '#12121c', '#6a8cf8', '#f4f6ff', '#ffffff'], px = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); }, sh = i => NOB_SHINE[((Math.floor(i) % NOB_SHINE.length) + NOB_SHINE.length) % NOB_SHINE.length];
  Object.assign(FX_KINDS, {
    // the sword: it grows out of his own, swings over and lands, then sinks into the road. Under the fighters, so nobody is hidden by it
    nwSword(q, e, u, dt, t) {
      const T = e.T, k = clamp(dt / T, 0, 1), an = lerp(e.a0, e.a1, k * k * (3 - 2 * k) * k), s = dt - T, sc = 0.16 + 0.3 * smooth(clamp(dt / (T * 0.7), 0, 1)), dy = s > 0.2 ? 60 * ((s - 0.2) / 0.34) ** 2 : 0;
      if (k > 0.35 && s < 0.12) for (let i = 1; i < 12; i++) { const kk = clamp(k - i * 0.022, 0, 1), b = lerp(e.a0, e.a1, kk * kk * (3 - 2 * kk) * kk) * D2R; for (let r = 60; r < 372 * sc; r += 2) if (hash2(r, i, 5) > 0.25 + i * 0.06) px(q, e.x + Math.cos(b) * r, e.y + Math.sin(b) * r, r > 372 * sc - 22 ? sh(r / 8 + t * 9) : i < 4 ? '#4a4e6a' : '#1f202e', 2, 1); }
      NobMetal.draw(q, 'hero', e.x, e.y + dy, an, t, { sc, floor: e.fy });
    },
    // a hit of his metal: a long flat cut of white with the colours torn off both ends
    nwCut(q, e, u, dt, t) { const L = e.r * easeOut(Math.min(1, u * 2.4)), a = e.an * D2R, c = Math.cos(a), s = Math.sin(a), w = 3.4 * (1 - u) ** 1.5; for (let d = -L; d <= L; d += 0.5) { const k = Math.abs(d) / L, h = w * (1 - k * k); if (h < 0.3 || hash2(Math.round(d * 2), 1, e.seed) < u * 1.2 - 0.3) continue; for (let j = -h; j <= h; j += 0.5) px(q, e.x + c * d - s * j, e.y + s * d + c * j, k > 0.55 ? sh(d / 7 + t * 12) : Math.abs(j) > h * 0.6 ? '#c0dcff' : '#ffffff'); } },
    // a Mark, flipped like a coin: up off the enemy, over and over, and back down on to it
    nwCoin(q, e, u, dt, t) { const x = lerp(e.x0, e.x1, u), y = lerp(e.y0, e.y1, u) - e.h * 4 * u * (1 - u), w = Math.abs(Math.cos(dt * 19 + e.seed)) * 5; for (let j = -5; j <= 5; j++) { const r = w * Math.sqrt(1 - (j / 5.6) ** 2); for (let i = -Math.round(r); i <= Math.round(r); i++) px(q, x + i, y + j, Math.abs(i) >= r - 1 || Math.abs(j) === 5 ? (j < 0 ? '#f4f6ff' : sh(i + j + t * 14)) : Math.abs(i) + Math.abs(j) < 2 ? sh(t * 14) : '#12121c'); } for (let i = 1; i < 7; i++) { const v = u - i * 0.02; if (v > 0) px(q, lerp(e.x0, e.x1, v), lerp(e.y0, e.y1, v) - e.h * 4 * v * (1 - v), i < 3 ? '#c0dcff' : sh(i + t * 14)); } },
    // the arrow: on past the enemy, up and over in one loop, and back through it the other way
    nwArrow(q, e, u, dt, t) {
      const at = k => { if (k < e.k1) { const z = k / e.k1; return { x: lerp(e.x, e.x + 52, easeOut(z)), y: e.y - 6 * z }; } if (k < e.k2) { const z = smooth((k - e.k1) / (e.k2 - e.k1)), a = Math.PI / 2 - z * Math.PI * 1.06; return { x: e.x + 52 + Math.cos(a) * 24, y: e.y - 6 - 22 + Math.sin(a) * 22 }; } const z = (k - e.k2) / (1 - e.k2), A = { x: e.x + 52 + Math.cos(-Math.PI * 0.56) * 24, y: e.y - 28 + Math.sin(-Math.PI * 0.56) * 22 }; return { x: lerp(A.x, e.x - 96, z), y: lerp(A.y, e.y + 2, Math.min(1, z * 1.9)) }; };
      const fade = u > 0.9 ? (u - 0.9) * 10 : 0; for (let i = 80; i >= 0; i--) { const k = u - i * 0.0042; if (k < 0) continue; const p = at(k), w = i < 16 ? 2 : i < 40 ? 1.6 : 1; if (hash2(i >> 1, Math.floor(t * 30), 3) < i / 95 + fade) continue; px(q, p.x - 1, p.y - w, '#12121c', 3, Math.round(w * 2) + 1); }
      for (let i = 78; i >= 0; i--) { const k = u - i * 0.0042; if (k < 0 || hash2(i >> 1, Math.floor(t * 30), 3) < i / 95 + fade) continue; const p = at(k); px(q, p.x, p.y - (i < 30 ? 1 : 0), i < 3 ? '#ffffff' : sh(i / 4 + t * 12), 1, i < 30 ? 2 : 1); if (i < 12) px(q, p.x, p.y - 1.6, '#f4f6ff'); }
      const p = at(u), o = at(Math.max(0, u - 0.012)), L = Math.hypot(p.x - o.x, p.y - o.y) || 1, c = (p.x - o.x) / L, n = (p.y - o.y) / L; if (!fade) for (let d = -3; d < 10; d += 0.5) { const h = (10 - d) * 0.42 * (d < 0 ? 1 + d / 3.4 : 1); for (let j = -h; j <= h; j += 0.5) px(q, p.x + c * d - n * j, p.y + n * d + c * j, j < -h + 1 ? '#ffffff' : j > h - 1 ? sh(d / 2 + t * 12) : '#12121c'); }
    },
    // the ring off her staff: round the one who goes next, up from their feet, and it shuts over their head
    nwRing(q, e, u, dt, t) { const k = smooth(clamp(u / 0.8, 0, 1)), y = e.y - 46 * k, r = lerp(30, 15, k), gap = lerp(1.1, 0, k), out = u > 0.8 ? (u - 0.8) * 5 : 0; for (let i = 0; i < 110; i++) { const a = i / 110 * TAU, back = Math.sin(a) < 0; if (back !== !!e.floor || Math.abs(((a - t * 7) % TAU + TAU) % TAU - Math.PI) > Math.PI - gap || hash2(i, 2, e.seed) < out) continue; const x = e.x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.3; px(q, x, Y, '#12121c', 1, 3); px(q, x, Y - 1, i % 9 < 3 ? "#f4f6ff" : sh(i / 9 + t * 10)); px(q, x, Y + 3, sh(i / 9 + t * 10)); } },
  });
  const sig0 = SigFx.on;
  SigFx.on = function (V, e) {
    const u = e.unit, from = e.from, t = e.t, d = q => Math.max(0, t + q - V.F.t), sd = Math.round(t * 97) & 1023, c = () => this.body(V, u), lit = (x, y, T) => this.light(V, x, y, 60, [150, 170, 255], 0.35, T, 0.25);
    if (e.id === 'nobAgain') {
      const h = V.of(from), b = c(), T = 0.46, go = t + 0.1, L = go + T, X = clamp((h ? h.x : from.x) + 4, b.x - 96, b.x - 62), Y = u.y - 26;          // (from where he cut, or near it: never so far off that it falls short)
      Fx.kind('nwSword', { x: X, y: Y, a0: -205, a1: Math.atan2(b.y - Y, Math.max(30, b.x - X)) / D2R, T, fy: u.y + 4, floor: true, life: T + 0.54, t0: go, seed: sd });
      Fx.kind('nwCut', { x: b.x, y: b.y, r: 46, an: 14, hitBehind: true, life: 0.34, t0: L, seed: sd }); Fx.kind('sgShards', { x: b.x + 14, y: u.y - 2, floorY: u.y + 3, n: 14, speed: 120, tones: ['#1a1620', '#3a3444', '#6a6074', '#a89cb0', '#e8e0ea'], life: 0.8, t0: L, seed: sd + 1 });
      lit(b.x, b.y, L); V.shake = { t0: L, amp: 6, dir: 1, len: 0.3 }; Sfx.play('nobSwing', d(0.3)); Sfx.play('hitClean', d(0.1 + T)); V.num(u, null, 0, 'ONE MORE', 'word', L + 0.05); this.struck(V, e, L, from, 'good', 1); return;
    }
    if (e.id === 'nobWrite') { const v = V.of(u); if (v) { v.nwBook = t; v.nwEl = e.el; } Sfx.play('nobPage', d(0.1)); return; }
    if (e.id === 'nobRead') {
      const v = V.of(u), bx = nwBookAt(v || { x: u.x, y: u.y, lift: 0 }), T = MFX[e.el] || MFX.wisp; if (v) { v.nwShut = t; v.nwEl = e.el; } Sfx.play('nobPage', d(0)); V.num(u, null, 0, 'READ IT AGAIN', 'word', t + 0.1);
      e.hits.forEach((h, i) => { const b = this.body(V, h.unit), go = t + 0.14 + i * 0.07, L = go + 0.3; Fx.kind('sgComet', { x0: bx.x, y0: bx.y, x1: b.x, y1: b.y, h: 20 + 8 * i, tones: T, size: 3.6, fly: 1, life: 0.3, t0: go, seed: sd + i, trail: 0.85, ease: 'in' }); Fx.kind('sgBloom', { x: b.x, y: b.y, r: 30, n: 18, core: 5, tones: T, life: 0.4, t0: L, seed: sd + 7 + i, hitBehind: true }); Fx.kind('nwCut', { x: b.x, y: b.y, r: 34, an: -62 + 124 * (i % 2), hitBehind: true, life: 0.3, t0: L, seed: sd + i });
        if (e.el === 'frost' || e.el === 'earth' || e.el === 'water') Fx.kind('sgShards', { x: b.x, y: b.y, floorY: h.unit.y + 2, n: 12, speed: 100, tones: T, life: 0.7, t0: L, seed: sd + 14 + i }); else if (e.el === 'storm') Fx.kind('sgBolt', { x0: b.x, y0: b.y - 60, x1: b.x, y1: b.y, tones: T, life: 0.24, t0: L - 0.04, seed: sd + 14 + i }); else if (e.el === 'fire') Fx.kind('sgPlume', { x: b.x, y: b.y + 12, w: 40, h: 50, r: 11, len: 20, life: 0.5, t0: L, seed: sd + 14 + i });
        this.light(V, b.x, b.y, 56, MFX_LIT[e.el] || MFX_LIT.wisp, 0.4, L, 0.25); Sfx.play('wisp', d(go - t)); Sfx.play(e.el === 'frost' ? 'frost' : e.el === 'water' ? 'splash' : e.el === 'storm' ? 'zap' : e.el === 'fire' ? 'ignite' : 'wispBig', d(L - t)); this.struck(V, h, L, from, 'good', 1); }); return;
    }
    if (e.id === 'nobChange') {
      const a = this.body(V, e.at0 || u), b = c(); for (let i = 0; i < e.n; i++) { const go = t + 0.12 + i * 0.1, x = b.x + (i - (e.n - 1) / 2) * 5; Fx.kind('nwCoin', { x0: a.x, y0: a.y - 6, x1: x, y1: b.y - 8, h: 46 + 8 * (i % 2), life: 0.56, t0: go, seed: sd + i }); Fx.kind('sgBloom', { x, y: b.y - 8, r: 9, n: 7, core: 2, tones: SG_VIOLET, life: 0.22, t0: go + 0.56, seed: sd + 9 + i }); Sfx.play('coin', d(go - t)); Sfx.play('ting', d(go + 0.56 - t)); }
      V.num(u, null, 0, '+' + e.n + ' MARK' + (e.n > 1 ? 'S' : ''), 'word', t + 0.75); return;
    }
    if (e.id === 'nobBack') {
      const b = c(), life = 0.78, k1 = 0.2, k2 = 0.62, go = t + 0.02, L = go + life * (k2 + (1 - k2) * 0.36);
      Fx.kind('nwArrow', { x: b.x, y: b.y, k1, k2, life, t0: go, seed: sd }); Fx.kind('nwCut', { x: b.x, y: b.y, r: 30, an: -8, hitBehind: true, life: 0.28, t0: L, seed: sd }); lit(b.x, b.y, L); Sfx.play('whoosh', d(0.02)); Sfx.play('nobFlickS', d(life * k2)); Sfx.play('hitClean', d(L - t)); V.num(u, null, 0, 'RETURN TO SENDER', 'word', L + 0.05); this.struck(V, e, L, from, 'good', -1); return;
    }
    if (e.id === 'nobGo') {
      const p = this.feet(V, u), o = { x: p.x, y: p.y + 2, life: 0.7, t0: t + 0.06, seed: sd }; Fx.kind('nwRing', Object.assign({ floor: true }, o)); Fx.kind('nwRing', o); this.light(V, p.x, p.y - 20, 46, [190, 210, 255], 0.3, t + 0.1, 0.5); Sfx.play('nobTouch', d(0.06)); Sfx.play('turnUp', d(0.5)); V.num(u, null, 0, 'GO ON, THEN', 'word', t + 0.3); return;
    }
    return sig0.call(this, V, e);
  };
  // the book, over her shoulder for as long as the spell is in it, its pages the spell's colour; then it claps shut and is gone
  const nwBookAt = v => ({ x: v.x - 15, y: v.y + Math.min(0, v.lift || 0) - 56 });
  const df0 = View.drawFx;
  View.drawFx = function (q, t) {
    const r = df0.call(this, q, t);
    for (const v of this.vis) {
      if (v.u.side !== 'hero' || v.nwBook == null) continue; const s0 = t - v.nwBook, gone = v.nwShut != null && v.nwShut >= v.nwBook ? t - v.nwShut : v.u.down ? 1 : -1; if (s0 < 0) continue; if (gone > 0.45) { v.nwBook = null; continue; }
      const p = nwBookAt(v), T = MFX[v.nwEl] || MFX.wisp, up = smooth(clamp(s0 / 0.3, 0, 1)), w = gone > 0.14 ? Math.max(0, 1 - (gone - 0.14) / 0.1) : up, x = Math.round(p.x), y = Math.round(p.y + 2 * Math.sin(t * 2.2) + 10 * (1 - up) - (gone > 0.24 ? (gone - 0.24) * 40 : 0)), W = Math.round(12 * w), al = gone > 0.3 ? 1 - (gone - 0.3) / 0.15 : up; if (al <= 0) continue; q.globalAlpha = al;
      for (let a = -W - 2; a <= W + 2; a++) { const b = Math.round(Math.abs(a) * 0.25), edge = Math.abs(a) > W; px(q, x + a, y - 11 - b, '#050509', 1, 21); px(q, x + a, y - 11 - b, '#f4f6ff'); if (edge) continue; px(q, x + a, y + 8 - b, sh(a / 2 + t * 6), 1, 2); if (!a) continue; px(q, x + a, y - 9 - b, Math.abs(a) < 2 ? '#9aa0ba' : '#f4f6ff', 1, 15); if (Math.abs(a) > 2 && Math.abs(a) < W - 1) for (let j = 0; j < 5; j++) if (hash2(a, j, 4) > 0.25) px(q, x + a, y - 7 - b + j * 3, T[1 + (Math.floor(t * 5 + j + a * 0.3) % 2 + 2) % 2], 1, 2); }
      if (!W) { for (let j = -11; j < 10; j++) px(q, x - 2, y + j, j % 3 ? '#12121c' : sh(j + t * 8), 5, 1); } q.globalAlpha = 1;
    }
    return r;
  };
}
