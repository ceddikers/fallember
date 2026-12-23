'use strict';
// THE SECRET BOSS, FORM 4: THE COUNT (plan 51, section 7, the rally). Rules: nobody4c-moves.js. At the top left, under his eyes, for as long as a rally goes on: RALLY, how many, and how much
// harder you hit for it. It jumps every time it goes up, the line under it fills from both ends, and when you drop it, it falls apart. After that it says so while he lets you have one.
const N4_RLY = { t: -9, n: 0, was: 0, how: '', calm: -9 };
{
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, pic = {}; let Y = 56, Yt = 0;          // (Y: it moves down out of the way while the line about his move is up, which it used to cover the start of)
  const word = n => pic[n] || (pic[n] = bigText('RALLY ' + n, 2, CREAM, { outline: INK }));
  const draw = t => {
    const F = View.F, g = UI.g, Q = F && F.rally; if (!Q || F.over || F.nobFake) return; const m = F.act && F.act.move; if (m && (m.ult || m.pair || m.scene || m.banner && t < F.act.t0 + 2)) return; const s = t - N4_RLY.t, X = 80, up = N4_RLY.how === 'up', low = F.act && F.act.actor.side === 'enemy' && !F.act.done; Y += ((low ? 82 : 56) - Y) * (1 - Math.exp(-clamp(t - Yt, 0, 0.1) * 14)); if (Math.abs(t - Yt) > 1) Y = low ? 82 : 56; Yt = t;
    if (Q.n > 0) {
      const W = word(Q.n), k = s < 0.16 ? 1 + 0.7 * (1 - easeOut(clamp(s / 0.16, 0, 1))) : 1, sh = s < 0.3 ? Math.round(3 * Math.exp(-12 * s) * Math.cos(s * 60)) : 0, w = 124 + 2 * Q.n, f = Q.n / RALLY.most; slab(g, X - w / 2 + sh, Y - 4, w, 44, 11, 'rgba(10,8,14,0.82)');
      g.save(); g.translate(X + sh, Y + 9); g.scale(k, k); g.imageSmoothingEnabled = false; g.drawImage(W.c, -Math.round(W.tw / 2) - 2, -9); g.restore(); const T = '+' + Math.round(100 * RALLY.up * Q.n) + '% damage'; uiText(T, X - uiTextW(T, { font: 'S' }) / 2, Y + 34, { font: 'S', color: '#ffd890', edge: 'line' });
      const L = (w / 2 - 8) * lerp(N4_RLY.was / RALLY.most, f, easeOut(clamp(s / 0.25, 0, 1))); R(g, '#1c1624', X - w / 2 + 8, Y + 38, w - 16, 2); for (let i = 0; i < L; i += 2) { const c = s < 0.12 ? '#ffffff' : N4.oil((i - t * 40) / 12); R(g, c, X - w / 2 + 8 + i, Y + 38, 2, 2); R(g, c, X + w / 2 - 10 - i, Y + 38, 2, 2); }
      if (typeof n4RushAt === 'function' && n4RushAt(Q.n + 1) && Q.n < RALLY.most && F.phase === 'menu') { const T2 = 'Block the next one CLEAN: everyone strikes', w2 = uiTextW(T2, { font: 'S' }), k2 = easeOut(clamp((s - 0.2) / 0.2, 0, 1)), x2 = X + w / 2 + 6 - 14 * (1 - k2); if (k2 > 0) { g.save(); g.globalAlpha = k2; slab(g, x2, Y + 8, w2 + 24, 17, 6, 'rgba(10,8,14,0.82)'); uiText(T2, x2 + 12, Y + 20, { font: 'S', color: '#ffd890', edge: 'line' }); g.restore(); } }
      if (up && s < 0.32) for (let i = 0; i < 12; i++) { const z = i % 2 ? 1 : -1, l = (20 + 46 * hash2(i, Q.n, 2)) * (1 - s / 0.32); R(g, i % 4 === 0 ? N4.oil(i) : '#ffffff', X + z * (w / 2 + 4 + 190 * s * (0.6 + hash2(i, 3, 3))) - (z < 0 ? l : 0), Y + 2 + i * 2.2, l, 1); } return;
    }
    // dropped: what it said, in pieces
    if (N4_RLY.was > 0 && s < 0.95) { const W = word(N4_RLY.was), x0 = X - Math.round(W.tw / 2) - 2, n = 9, P = W.c, cw = Math.ceil(P.width / n); g.save(); g.globalAlpha = 1 - smooth(clamp((s - 0.5) / 0.45, 0, 1)); g.imageSmoothingEnabled = false; const hit = N4_RLY.how === 'miss'; for (let i = 0; i < n; i++) { const h = k => hash2(i, 51, k), z = Math.max(0, s - 0.05 * h(1)), dx = hit ? (i - n / 2 + h(2) - 0.5) * 34 * z : 0, dy = hit ? -60 * h(3) * z + 330 * z * z : 14 * z; g.save(); g.translate(Math.round(x0 + cw * i + cw / 2 + dx), Math.round(Y + P.height / 2 + dy)); g.rotate(hit ? (h(4) - 0.5) * 9 * z : 0); g.drawImage(P, cw * i, 0, cw, P.height, -cw / 2, -P.height / 2, cw, P.height); g.restore(); } g.restore(); }
    if (Q.calm && F.phase === 'menu' && F.turn && F.turn.side === 'hero') { if (N4_RLY.calm < 0) N4_RLY.calm = t; const k = easeOut(clamp((t - N4_RLY.calm) / 0.2, 0, 1)), T = 'One free turn. He won\'t hit back.', w = uiTextW(T, { font: 'S' }) + 30; g.save(); g.globalAlpha = k; slab(g, 8, Y, w, 17, 6, 'rgba(10,8,14,0.82)'); uiText(T, 23, Y + 12, { font: 'S', color: CREAM, edge: 'line' }); g.restore(); } else N4_RLY.calm = -9;
  };
  const d0 = HeroFx.drawUI; HeroFx.drawUI = function (t) { const r = d0.apply(this, arguments); draw(t); return r; };
  const on0 = View.on; View.on = function (e) { const r = on0.call(this, e); if (e.type === 'nobRally') { Object.assign(N4_RLY, { t: this.F.t, n: e.n, was: e.was, how: e.how }); if (e.how === 'up') { for (let i = 0; i < 2; i++) Sfx.play('rlyUp' + i, i * 0.07); N3.shake(3, 0, 0.14); } else if (e.was) Sfx.play('rlyDrop'); } return r; };
  // (two notes, a step higher every time)
  const NOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], f = i => 392 * Math.pow(2, NOTE[Math.min(10, Math.max(0, N4_RLY.n + i))] / 12);
  Object.assign(SOUNDS, {
    rlyUp0(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: f(-1), f1: f(-1), gain: 0.09, attack: 0.004 }); S.burst(t, { dur: 0.03, f: 3000, q: 1.5, gain: 0.14 }); }, rlyUp1(S, t) { S.tone(t, 0.6, { type: 'triangle', f0: f(0), f1: f(0), gain: 0.11, attack: 0.004 }); S.tone(t, 0.6, { type: 'sine', f0: f(0) * 2, f1: f(0) * 2, gain: 0.04, attack: 0.004 }); },
    rlyDrop(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 330, f1: 110, gain: 0.09, attack: 0.004 }); for (let i = 0; i < 6; i++) S.burst(t + 0.1 + i * 0.06, { dur: 0.04, f: 1800 - 180 * i, q: 2, gain: 0.12 }); },
  });
}
