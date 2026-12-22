'use strict';
// (2026-12-13) How a press went, and the exact frame an enemy's blow lands. The user: "it should have more of an
// impact/feedback on getting miss/clean/good", and "some sort of impact effect to help players know the exact frame damage is
// dealt to them by enemies".
//
// The party's presses: every press, whatever its style, is answered once, as it is made: a sound (clean presses in a row
// climb) and its word (cueWord, js/ui2-fight.js). Key rows say the word beside the row themselves (qteDraw).
//
// An enemy's blow has two moments, and they are drawn apart. A blow waits up to 0.1 s for a late block before it is taken:
//   1. Contact (b.L, the moment to block): one white flash where it meets them, on that frame, blocked or not.
//   2. The damage: the fighter's own body goes red and fades back (view.js, v.hurtT), with a small burst on the spot and a few
//      sparks; the edges of the screen redden faintly. (The user: "a bit more subtle but effective"; and no ring spreading from it.) Blocked, half gets through:
//      a small pale one. A clean block has its own effects (View.enemyLands) and nothing here.
const PressFeel = {
  word: null, chain: 0, hits: [], blows: [], F: null,
  CONTACT: 0.1, LIFE: 0.3, EDGE: 0.26,

  scan(t) {
    const F = View.F, a = F && F.act; if (this.F !== F) { this.F = F; this.word = null; this.chain = 0; this.hits = []; this.blows = []; }
    if (!a) return;
    if (a.actor.side === 'hero') { for (const b of a.blows) if (b.grade && !b.felt && b.input !== 'auto' && b.input !== 'string') { b.felt = true; this.pressed(a, b, t); } return; }
    for (const b of a.blows) if (!b.felt && b.input === 'guard' && t >= b.L) {
      b.felt = true; if (t - b.L > 0.12 || (b.key === 'dodge' && b.grade !== 'miss' && b.grade !== 'wrong')) continue;
      const was = a.target; if (b.struckU || b.tgt) a.target = b.struckU || b.tgt;
      try { const c = View.contactAt(a); this.blows.push({ x: c.x, y: c.y, t0: t }); } finally { a.target = was; }
      Sfx.play('contact');
    }
  },
  pressed(a, b, t) {
    const cl = b.grade === 'clean', ok = cl || b.grade === 'good', t0 = b.pressT != null ? b.pressT : t;
    this.chain = cl ? this.chain + 1 : 0;
    Sfx.play(cl ? 'pressClean' : ok ? 'pressGood' : 'pressMiss', 0, this.chain);
    if (!ok && !(View.shake && t - View.shake.t0 < 0.15 && View.shake.amp > 1.6)) View.shake = { t0: t, amp: 1.6, dir: 1, len: 0.14 };
    this.word = { a, b, t0, grade: b.grade };
  },
  // where the word goes, for the styles that have no key row
  spot(a) {
    const A = { x: Math.round(AW / 2) - 34, y: View.cueSpot().y + 30 };          // (under the bar or the notes)
    if (a.move.sweep || a.call || (KITS[a.actor.kind] || {}).steady || a.actor.kind === 'archer') return A;
    return a.ringAt ? { x: Math.min(AW - 90, a.ringAt.x + 30), y: Math.max(40, a.ringAt.y - 38) } : A;
  },
  // (2026-12-23) CLEAN lay right over the number it had earned on a tall enemy: the word goes under the numbers (or over them, near the foot of the
  // screen), and is let down there quickly, not in a jump
  clearOf(W, p, t) {
    // what it keeps off: the damage numbers (where each will come to rest) and the enemies' names, as [left, right, top, bottom]
    const n = W.grade === 'good' ? 1 : 2, w = bigText(qteWord(W.grade), n, CREAM, {}).tw, now = plateClock(), R = (View.nums || []).filter(e => e.land && e.spec && t >= e.t0 && t < e.t0 + e.life - 0.1).map(e => [e.land.left, e.land.right, e.land.y - e.spec.n * FONTS[e.spec.font || 'M'].cap, e.land.y + 3]);
    for (const id in TAG_AT) { const T = TAG_AT[id]; if (now - T.w < 0.1) { const u = View.F && View.F.units.find(q => String(q.id) === id), h = Math.max(32, u ? uiTextW(u.name) / 2 + 4 : 0); R.push([T.x - h, T.x + h, T.y - 9, T.y + 12]); } }
    const hit = y => R.filter(e => e[1] > p.x - 12 && e[0] < p.x + w + 8 && e[3] > y + 5 - n * 7 && e[2] < y + 5 + n * 7);
    let y = p.y, H = hit(y); if (!H.length) { if (W.yTo && !hit(p.y - 8).length && !hit(p.y + 8).length) W.yTo = 0; }
    else { const dn = Math.max(...H.map(e => e[3])) + 3 + n * 7, up = Math.min(...H.map(e => e[2])) - 8 - n * 7; y = dn < AH - 70 && dn - p.y < 60 && !hit(dn).length ? dn : hit(up).length || p.y - up > 60 || (now - CUE_BOX.t < 0.1 && up - 9 < CUE_BOX.y1 && up + 19 > CUE_BOX.y0) ? y : up; W.yTo = y - p.y; }
    const to = W.yTo || 0, dt = clamp(t - (W.yT === undefined ? t : W.yT), 0, 0.1); W.yNow = t - W.t0 < 0.03 || !uiMotion() ? to : (W.yNow || 0) + (to - (W.yNow || 0)) * Math.min(1, dt * 24); W.yT = t;
    return { x: p.x, y: Math.round(p.y + W.yNow) };
  },
  // an enemy's blow was taken (or half of it was)
  hurt(e) {
    const b = e.blow, dodge = b.key === 'dodge', ok = e.grade === 'clean' || e.grade === 'good', c = View.contactAt(e.act);
    if (ok && (dodge || !e.dmg || e.grade === 'clean') || !e.dmg) return;
    const hv = View.of(b.struckU || b.tgt || e.act.target); if (hv && !ok) hv.hurtT = e.t;          // (their body goes red)
    const W = blowWeight(b.def, (View.of(e.act.actor) || { art: {} }).art.mass || 1);
    this.hits.push({ x: c.x, y: c.y, t0: e.t, W: Math.min(1.4, W), half: ok, seed: this.hits.length + b.i * 7, dir: View.dirOf(e.act.actor) });
    if (!ok && View.warp && View.warp.act === e.act && View.warp.t0 === e.t) View.warp.hold += 0.025;          // (held a little longer, so the frame is seen)
  },

  // a burst with n long points, one colour inside another, ink all round
  burst(x, y, r, n, rot, seed, C) {
    const g = UI.g, P = k => { const a = []; for (let i = 0; i < n * 2; i++) { const an = rot + i * Math.PI / n, R = i % 2 ? r * 0.42 : r * (0.75 + 0.45 * hash2(i, seed, 17)); a.push([Math.cos(an) * R * k, Math.sin(an) * R * k * 0.86]); } return a; };
    const fill = (pts, grow, c) => {          // (by rows, so its edges stay hard pixels)
      const top = Math.floor(Math.min(...pts.map(p => p[1]))) - grow, bot = Math.ceil(Math.max(...pts.map(p => p[1]))) + grow; g.fillStyle = c;
      for (let j = top; j <= bot; j++) { const X = []; const yy = clamp(j + 0.5, top + grow + 0.5, bot - grow - 0.5); for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] > yy) !== (q[1] > yy)) X.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } X.sort((u, v) => u - v); for (let i = 0; i + 1 < X.length; i += 2) g.fillRect(Math.round(x + X[i]) - grow, Math.round(y) + j, Math.round(X[i + 1] - X[i]) + 1 + grow * 2, 1); }
    };
    fill(P(1), 1, INK); fill(P(1), 0, C[0]); fill(P(0.72), 0, C[1]); fill(P(0.4), 0, C[2]);
  },
  draw(t) {
    const g = UI.g;
    const W = this.word, a = W && W.a;
    if (W && View.F && t - W.t0 < CUE_WORD && !a.move.pair && !(a.move.kind === 'cast' || a.move.kind === 'ult' && W.b.def.notch == null || W.b.input.length === 1 && !a.move.sweep)) { const p = this.clearOf(W, this.spot(a), t); cueWord(qteWord(W.grade), p.x, p.y, W.grade, t - W.t0); }
    // the moment of contact: a thin white four-pointed flash, the same for every blow
    this.blows = this.blows.filter(q => t - q.t0 < this.CONTACT);
    for (const q of this.blows) {
      const p = View.toUI(q.x, q.y), x = Math.round(p.x), y = Math.round(p.y), e = clamp((t - q.t0) / this.CONTACT, 0, 1), r = Math.round(17 * (1 - e * 0.55));
      for (const [c, o] of [[INK, 1], ['#ffffff', 0]]) { g.fillStyle = c; for (let i = -r - o; i <= r + o; i++) { const w = Math.round(2.4 * (1 - Math.abs(i) / (r + 1)) * (1 - e)) + o; g.fillRect(x + i, y - w, 1, w * 2 + 1); g.fillRect(x - w, y + i, w * 2 + 1, 1); } }
    }
    this.hits = this.hits.filter(q => t - q.t0 < this.LIFE);
    let red = 0;
    for (const q of this.hits) {
      const d = t - q.t0, e = d / this.LIFE, p = View.toUI(q.x, q.y), x = Math.round(p.x), y = Math.round(p.y); if (d < 0) continue;
      const R = q.half ? 7 : 9 + 5 * q.W, C = q.half ? ['#7a8ac0', '#d4dcf4', '#ffffff'] : ['#d8283a', '#ffb0a0', '#ffffff'];
      if (d < 0.085) this.burst(x, y, R * (d < 0.034 ? 1.12 : 1 - (d - 0.034) * 5), q.half ? 4 : 6, 0.2, q.seed, C);
      else { g.save(); g.globalAlpha = 1 - e; for (let k = 0; k < (q.half ? 3 : 5); k++) { const an = hash2(k, q.seed, 5) * TAU, v = 60 + 90 * hash2(k, q.seed, 9), s = e < 0.4 ? 2 : 1; g.fillStyle = k % 2 ? C[1] : C[0]; g.fillRect(Math.round(x + Math.cos(an) * v * d * 1.4 + q.dir * 40 * d), Math.round(y + Math.sin(an) * v * d + 160 * d * d), s, s); } g.restore(); }
      if (!q.half && d < this.EDGE) red = Math.max(red, (1 - d / this.EDGE) * (0.22 + 0.26 * q.W));
    }
    // taken: the edges of the screen go red, in hard steps, and fade
    if (red > 0 && Settings.motion !== 'reduced') { g.save(); for (let k = 0; k < 3; k++) { g.globalAlpha = red * (0.45 - k * 0.14); g.fillStyle = '#c01828'; const o = k * 5, w = 5; g.fillRect(o, o, AW - o * 2, w); g.fillRect(o, AH - o - w, AW - o * 2, w); g.fillRect(o, o + w, w, AH - o * 2 - w * 2); g.fillRect(AW - o - w, o + w, w, AH - o * 2 - w * 2); } g.restore(); }
  },
};

if (typeof document !== 'undefined' && typeof View !== 'undefined' && typeof HeroFx !== 'undefined') {
  const up = View.update, el = View.enemyLands, ui = HeroFx.drawUI;
  View.update = function (t) { PressFeel.scan(t); return up.call(this, t); };          // (first: the engine has judged it, and the view has not yet moved on)
  View.enemyLands = function (e) { const r = el.call(this, e); PressFeel.hurt(e); return r; };
  HeroFx.drawUI = function (t) { PressFeel.draw(t); return ui.call(this, t); };
  Object.assign(SOUNDS, {
    // n: how many clean presses in a row; each rings a step higher, up to six
    pressClean(S, t, n = 1) { const f = 1046 * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, Math.max(0, n - 1))] / 12); S.burst(t, { dur: 0.016, f: 6500, type: 'highpass', gain: 0.16 }); S.ring(t, { f, dur: 0.4, gain: 0.085, parts: [1, 2, 3.01], vary: 0.002 }); S.thump(t, { f0: 210, f1: 90, dur: 0.07, gain: 0.16 }); },
    pressGood(S, t) { S.burst(t, { dur: 0.014, f: 3200, type: 'bandpass', gain: 0.12 }); S.ring(t, { f: 659, dur: 0.14, gain: 0.04, parts: [1, 2.01] }); },
    pressMiss(S, t) { S.thump(t, { f0: 130, f1: 52, dur: 0.16, gain: 0.3 }); S.burst(t, { dur: 0.1, f: 620, f1: 200, type: 'lowpass', gain: 0.22 }); },
    // an enemy's blow meeting them: one hard dry tick, under whatever comes of it
    contact(S, t) { S.burst(t, { dur: 0.012, f: 3800, type: 'highpass', gain: 0.2 }); S.thump(t, { f0: 260, f1: 110, dur: 0.04, gain: 0.16 }); },
  });
}
