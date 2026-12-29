'use strict';
// THE ATTACKS SOMEBODY SWAPS IN WITH (2026-12-29, the user: "spruce up the tag out attacks ... to look sicknasty", "since they can't be spammed, should be super cool looking and
// flashy", "neither require presses"). The rules are in js/comein.js, the playing of them in js/plus/party-kit.js (tag: true). Each starts the same way: whoever is leaving and
// whoever is coming slap hands as they pass. After that each is a showpiece of its own, in two parts: a first hit, then the big one.
//   Simon, Fashionably Late: goes over the top of them in a turning jump, cuts, lands with his back to them. His reflections come in after him, late, one by one, and then it all opens.
//   Tess, On the Run: swings in on a vine and shoots from the top of the swing. The vine springs back up and takes them with it, to where she's waiting, upside down, with a bigger arrow.
//   Sophie, Catch!: rides in on a ball of light, knocks it at them, and it bounces off up out of the picture. It comes down again, enormous.
//   Celestia, Coming Through: running flat out, can't stop, swings her lantern round and round, its light winds round them, she pulls it tight, and a sky full of lanterns goes up.
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // -- two hands slapped together going by, and the air of it
  tgSlap(S, t) { S.burst(t, { dur: 0.022, f: 1900, q: 0.8, gain: 0.42 }); S.burst(t + 0.006, { dur: 0.05, f: 950, q: 0.9, gain: 0.26 }); S.thump(t, { f0: 260, f1: 110, dur: 0.07, gain: 0.2 }); S.swish(t + 0.02, { dur: 0.24, f0: 900, fp: 4200, f1: 1500, q: 0.8, gain: 0.13, peak: 0.3, pan: 0.5 }); },
  // -- one of his reflections going through: glass and wind, a step higher each time
  tgGhost(S, t, i = 0) { const p = i % 2 ? 0.6 : -0.6; S.swish(t, { dur: 0.13, f0: 1600 + 260 * i, fp: 7600, f1: 2600 + 300 * i, q: 1.3, gain: 0.17, peak: 0.45, pan: p }); S.thump(t + 0.02, { f0: 210 + 24 * i, f1: 80, dur: 0.1, gain: 0.2 }); S.ring(t + 0.02, { f: sfxNote(1175, [0, 3, 7, 10, 14, 17][i % 6]), dur: 0.5, gain: 0.035, parts: [1, 2.76, 5.4], air: 0.8 }); },
  tgOpen(S, t) { S.burst(t, { dur: 0.05, f: 5200, type: 'highpass', gain: 0.3 }); S.thump(t, { f0: 170, f1: 30, dur: 0.5, gain: 0.55 }); S.swish(t, { dur: 0.46, f0: 6800, fp: 9200, f1: 900, q: 0.8, gain: 0.24, peak: 0.06 }); [0, 7, 12, 15, 19, 24].forEach((m, i) => S.ring(t + 0.015 * i, { f: sfxNote(880, m), dur: 1.3, gain: 0.032 - 0.003 * i, parts: [1, 2.76, 5.4], air: 0.8 })); },
  // -- the vine: her weight on it, and springing back up without her
  tgVine(S, t) { S.scrape(t, { dur: 0.55, f0: 130, f1: 230, q: 6, gain: 0.16, flutter: 22, peak: 0.6 }); S.swish(t, { dur: 0.7, f0: 300, fp: 1500, f1: 500, q: 0.7, gain: 0.16, peak: 0.45 }); for (let i = 0; i < 6; i++) S.burst(t + 0.06 + i * 0.08, { dur: 0.03, f: 3400 + 500 * (i % 3), q: 0.8, gain: 0.035 }); },
  tgYank(S, t) { S.scrape(t, { dur: 0.1, f0: 240, f1: 760, q: 5, gain: 0.2, flutter: 40, peak: 0.9 }); S.burst(t + 0.09, { dur: 0.03, f: 1500, q: 0.8, gain: 0.34 }); S.thump(t + 0.09, { f0: 200, f1: 60, dur: 0.18, gain: 0.34 }); S.swish(t + 0.09, { dur: 0.4, f0: 400, fp: 2100, f1: 3000, q: 0.7, gain: 0.18, peak: 0.5 }); },
  tgBolt(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 0.6, gain: 0.36 }); S.swish(t, { dur: 0.36, f0: 3800, fp: 5600, f1: 500, q: 0.7, gain: 0.3, peak: 0.1 }); S.thump(t + 0.01, { f0: 220, f1: 34, dur: 0.44, gain: 0.55 }); S.noise(t + 0.03, 0.6, { filter: 'bandpass', f0: 2400, f1: 700, q: 0.6, gain: 0.12, attack: 0.02 }); },
  // -- the ball: rolling, bouncing, knocked, coming back down, and going off
  tgRoll(S, t) { for (let i = 0; i < 5; i++) S.tone(t + i * 0.11, 0.09, { type: 'sine', f0: 210 + 26 * i, f1: 330 + 30 * i, gain: 0.05, attack: 0.02 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.08, attack: 0.05 }); },
  tgBoing(S, t, i = 0) { const f = [300, 380, 210][i % 3]; S.tone(t, 0.16, { type: 'sine', f0: f, f1: f * 2.1, gain: 0.15, attack: 0.004 }); S.tone(t, 0.1, { type: 'triangle', f0: f * 1.5, f1: f * 2.6, gain: 0.05, attack: 0.003 }); S.thump(t, { f0: f * 0.7, f1: f * 0.3, dur: 0.1, gain: 0.22 }); },
  tgSpike(S, t) { S.burst(t, { dur: 0.026, f: 1300, q: 0.8, gain: 0.36 }); S.thump(t, { f0: 300, f1: 120, dur: 0.1, gain: 0.3 }); S.swish(t + 0.02, { dur: 0.2, f0: 700, fp: 3300, f1: 1700, q: 0.9, gain: 0.2, peak: 0.6, pan: 0.4 }); },
  tgDown(S, t) { S.tone(t, 0.62, { type: 'sine', f0: 1320, f1: 190, gain: 0.07, attack: 0.05 }); S.noise(t, 0.62, { filter: 'bandpass', f0: 2600, f1: 260, q: 0.8, gain: 0.2, attack: 0.4 }); },
  tgBallHit(S, t) { S.thump(t, { f0: 128, f1: 26, dur: 0.62, gain: 0.6 }); S.burst(t, { dur: 0.06, f: 900, q: 0.5, gain: 0.34 }); S.noise(t + 0.08, 0.5, { filter: 'bandpass', f0: 1100, f1: 4200, q: 0.6, gain: 0.16, attack: 0.02 }); [0, 4, 7, 12, 16].forEach((m, i) => S.ring(t + 0.1 + 0.03 * i, { f: sfxNote(1047, m), dur: 0.8, gain: 0.028, parts: [1, 2.01, 3], air: 0.7 })); },
  tgMarble(S, t, i = 0) { S.tone(t, 0.07, { type: 'sine', f0: 620 + 130 * (i % 5), f1: 1100 + 190 * (i % 5), gain: 0.05, attack: 0.003 }); },
  // -- the lantern on its long light: each time round is quicker; pulled tight; and the lanterns going up
  tgRound(S, t, i = 0) { S.swish(t, { dur: 0.26 - 0.03 * i, f0: 420 + 120 * i, fp: 1500 + 420 * i, f1: 600 + 120 * i, q: 0.9, gain: 0.17, peak: 0.5, pan: i % 2 ? -0.6 : 0.6 }); S.ring(t + 0.06, { f: sfxNote(523, [0, 4, 7, 11, 14][i % 5]), dur: 0.8, gain: 0.034, parts: [1, 2.01, 3.02, 4.2], air: 0.8 }); },
  tgTight(S, t) { S.scrape(t, { dur: 0.16, f0: 300, f1: 1500, q: 5, gain: 0.12, flutter: 50, peak: 0.9 }); S.swish(t, { dur: 0.18, f0: 600, fp: 3000, f1: 2600, q: 1, gain: 0.16, peak: 0.85 }); },
  tgLamps(S, t) { S.thump(t, { f0: 150, f1: 40, dur: 0.5, gain: 0.46 }); S.noise(t, 0.9, { filter: 'bandpass', f0: 500, f1: 2600, q: 0.5, gain: 0.16, attack: 0.05 }); [0, 4, 7, 11, 12, 16, 19, 23, 24].forEach((m, i) => S.ring(t + 0.05 + i * 0.055, { f: sfxNote(523, m), dur: 1.5, gain: 0.03, parts: [1, 2.01, 3.02], air: 0.9 })); },
});

// ---------------------------------------------------------------- the two of them passing
const Tag = {
  AT: 0.3,
  // where a place on their body is on the stage just now: x, y as the pose has it (from between the feet, before they lean or turn over)
  on(S, x, y) { const v = S.v, p = v.p || {}, X = x + Math.round(p.lean || 0) * 0.6, Y = y + Math.round(p.drop || 0), r = (p.roll || 0) * D2R, pv = p.piv || 20, c = Math.cos(r), s = Math.sin(r), a = X * c - (Y + pv) * s, b = X * s + (Y + pv) * c - pv; return [v.x + (v.flip ? -1 : 1) * a, v.y + (v.lift || 0) + b]; },
  // the one leaving, if they walked off by themselves (somebody who has fallen gets up and goes, and there's no slapping hands with them)
  start(S, V, o = {}) {
    const rv = S.a.comeIn === 'swap' && V.vis.find(q => q && q.runner && q.run && q.run.away && !q.ciOut && !q.ciTag && q.run.t0 > S.F.t - 0.3) || null, x = rv ? rv.u.x + V.runOff(rv, S.a.t0 + (S.a.read || 0) + this.AT) : S.x0 - 52;
    S.mem.rv = rv; S.mem.lx = x; S.mem.tag = [x - S.d * 9, S.y0 - (o.h || 30)]; S.mem.th = o.h || 30;
  },
  ev(S) { return S.mem.rv ? [[this.AT, s => { s.snd('tgSlap'); s.stop(0.06); s.shake(1.6, 0.16); s.light(s.mem.tag[0], s.mem.tag[1], 40, [255, 236, 200], 0.3, 0.2); }]] : []; },
  // the slap: short strokes off two hands, and what it leaves in the air goes on with the one coming in
  draw(B, S, T, R) { const d = T - this.AT; if (!S.mem.rv || d < 0 || d > 0.34) return; const [x, y] = S.mem.tag, u = d / 0.34, e = SiL.out(u); for (let i = 0; i < 9; i++) { const a = (i / 9 * 360 + 14) * D2R, l = i % 2 ? 9 : 15, r = 5 + 17 * e; B.needle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, x + Math.cos(a) * (r + l * (1 - u)), y + Math.sin(a) * (r + l * (1 - u)) * 0.9, 1.9 * (1 - u) + 0.3, R, { peak: 0.2 }); } if (d < 0.16) B.star(x, y, 20, 1 - d / 0.16, R, { a: 20 }); },
};
if (typeof View !== 'undefined' && typeof PtK !== 'undefined') {
  // whoever leaves holds a hand up on the way out
  const po = View.poseOf; View.poseOf = function (v, t) {
    const r = po.apply(this, arguments); if (!v.runner || !r || !r.p) return r; const S = PtK.L.find(q => q.mem.rv === v) || (typeof So !== 'undefined' && So.L.find(q => q.mem.rv === v)); if (!S) return r; const T = t - S.a.t0 - (S.a.read || 0), A = Tag.AT, w = SiL.s01((T - 0.06) / 0.14) * (1 - SiL.s01((T - A - 0.04) / 0.16)); if (w <= 0.01) return r;
    const p = r.p = Object.assign({}, r.p), hi = S.mem.th > 34 ? 5 : 0; for (const [k, x] of [['lEx', 6], ['lEy', -26 - hi], ['lHx', 10], ['lHy', -34 - hi]]) if (k in p) p[k] = lerp(p[k], x, w); if ('tip' in p) p.tip -= 8 * w * (hi ? 1 : 0); if (hi) r.dy = (r.dy || 0) - Math.round(9 * Math.sin(Math.PI * clamp((T - 0.12) / 0.34, 0, 1))); return r;
  };
}

// ---------------------------------------------------------------- SIMON: FASHIONABLY LATE
if (typeof View !== 'undefined' && typeof PtK !== 'undefined' && typeof SiM !== 'undefined' && !PtK.old('duelist')) {
  const { s01, out } = SiL, K = PtK.ease.bind(PtK);
  SiM.P({
    tgSiR: { from: 'gl', adv: 0, ff: 8, fb: -15, fby: 7, drop: 5, lean: 7, tip: -2, rEx: -6, rEy: -19, rHx: -14, rHy: -17, wa: 172, lEx: 7, lEy: -27, lHx: 13, lHy: -34, wk: 0 },
    tgSiS: { from: 'tgSiR', lEx: -3, lEy: -23, lHx: -11, lHy: -21, lean: 9, tip: 4, drop: 6 },
    tgSiK: { from: 'tgSiR', ff: 11, fb: -16, fby: 8, drop: 9, lean: 9, tip: 2, rEx: -7, rEy: -17, rHx: -15, rHy: -15, wa: 178, lEx: 7, lEy: -18, lHx: 13, lHy: -16 },
    tgSiQ: { from: 'tgSiK', ff: 5, fb: -9, fby: 0, drop: 7, lean: 8, lHx: 10, lHy: -13 },
    tgSiO: { from: 'taDv', ff: 10, ffy: 5, fb: -10, fby: 9, drop: 0, lean: 2, tip: -6, rEx: 4, rEy: -27, rHx: 5, rHy: -35, wa: -84, lEx: -8, lEy: -23, lHx: -15, lHy: -27, wb: 200, wk: 1 },
    tgSiL: { from: 'taLn', adv: 0, ff: 14, fb: -8, fby: 0, drop: 10, lean: 2, tip: 4, rEx: -7, rEy: -20, rHx: -15, rHy: -22, wa: 196, lEx: 7, lEy: -19, lHx: 14, lHy: -23, wb: -20, wk: 0 },
    tgSiU: { from: 'idle', adv: 0, ff: 3, fb: -4, lean: -1, tip: 6, rEx: 4, rEy: -18, rHx: 10, rHy: -20, wa: -86, lEx: 4, lEy: -19, lHx: 3, lHy: -24, wk: 0 },
    tgSiF: { from: 'tgSiU', lean: 0, tip: 9, rEx: 6, rEy: -15, rHx: 12, rHy: -12, wa: 62, lEx: 4, lEy: -18, lHx: 1, lHy: -23 },
    tgSiG: { from: 'tgSiK', ff: 13, fb: -14, fby: 4, drop: 10, lean: 9, rEx: 6, rEy: -19, rHx: 16, rHy: -18, wa: 2, lEx: -8, lEy: -19, lHx: -15, lHy: -20, wb: 180, wk: 1 },
    tgSiB: { from: 'gl', adv: 0, ff: 3, fb: -14, fby: 10, drop: 2, lean: 2, tip: 2, rEx: -5, rEy: -19, rHx: -10, rHy: -13, wa: 150, lEx: 6, lEy: -22, lHx: 13, lHy: -24, wk: 0 },
  });
  const B1 = 1.04, B2 = 2.42, UP = 0.72, DN = B1 + 0.32, GH = [1.56, 1.74, 1.89, 2.01, 2.11], LANE = [[-6, 14, -9], [9, -8, 14], [-1, 4, -24], [13, 18, 4], [3, -2, 30]];          // (GH: when each reflection goes through. LANE: how far down the stage, how high its line goes through them, its slant)
  const top = S => Math.min(112, S.mem.tall * 0.86 + 12), land = S => S.mem.fx + S.d * Math.min(78, 52 + 14 * S.mem.k);
  // a reflection's way in: from off the left, through them, and into him where he stands
  const ghost = (S, i, T) => { const L = S.mem, h = GH[i], a = [-40 * S.d + (S.d > 0 ? 0 : AW), L.fy + LANE[i][0]], b = [L.fx, L.fy + LANE[i][0]], c = [land(S) - S.d * 2, L.fy + 9]; const u = T - h; if (u < -0.36 || u > 0.2) return null; if (u < 0) { const k = 1 + u / 0.36; return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), k: s01((u + 0.36) / 0.1) }; } const k = out(u / 0.2); return { x: lerp(b[0], c[0], k), y: lerp(b[1], c[1], k), k: 1 - s01((u - 0.12) / 0.08) }; };
  PtK.add('inDuelist', {
    tag: true, after: 0.6, hold: 1.7, stops: { 0: 0.11, 1: 0.2 }, tint: '#0a0618', quiet: [1],
    start(S, V) { const f = S.tgt, v = V.of(f), tl = v && v.art && v.art.tall || 50; Object.assign(S.mem, { tall: clamp(tl, 40, 150), k: clamp(tl / 58, 0.85, 1.5), fx: f.x, fy: f.y, i: S.foes.indexOf(f) }); Tag.start(S, V); },
    foes(S, J) { const i = S.mem.i, L = J.L[i]; if (!L || L.own) return; const at = (T, x, r) => J.go(i, T, { x: L.x + S.d * x, y: L.y, t: 0.05, spin: 0, then: 'rest', ease: 'out' }); void at; J.go(i, B1, { x: L.x + S.d * 5, t: 0.06, then: 'rest' }); GH.forEach((h, n) => J.go(i, h, { x: L.x + S.d * (6 + 2 * n), t: 0.05, then: 'rest' })); J.up(i, B2, { h: 40, t: 0.42, dx: S.d * 12, spin: 0 }); J.home(i, B2 + 0.72, 0.4); },
    path(S) {
      const L = S.mem, d = S.d, P = [[0, L.lx - d * 112, S.y0 + 3]], ax = L.lx - d * 20, far = L.fx - d * 86, C = [[ax, S.y0 + 3], [lerp(ax, far, 0.34), S.y0 + 17], [lerp(ax, far, 0.74), L.fy + 15], [far, L.fy + 7]]; P.push([Tag.AT, ax, S.y0 + 3, 'out2']); for (let i = 1; i <= 10; i++) { const u = i / 10, c = SiL.curve(C, 20)[Math.round(u * 20)]; P.push([lerp(Tag.AT, UP, u * u * 0.3 + u * 0.7), c[0], c[1], 'lin']); }
      const H = top(S); P.push([UP + 0.02, far, L.fy + 7, 'lin', 0]); for (let i = 1; i <= 8; i++) { const u = i / 8; P.push([lerp(UP + 0.02, B1, u), lerp(far, L.fx - d * 6, u), L.fy + 7, 'lin', H * (1 - (1 - u) ** 2)]); }
      const lx = land(S); for (let i = 1; i <= 7; i++) { const u = i / 7; P.push([lerp(B1, DN, u), lerp(L.fx - d * 6, lx - d * 14, u), L.fy + 7 + 2 * u, 'lin', H * (1 - u * u)]); }
      P.push([DN + 0.34, lx, L.fy + 9, 'out2', 0], [B2 + 0.42, lx, L.fy + 9, 'lin', 0]); const Q = [[lx, L.fy + 9], [lerp(lx, S.x0, 0.3), L.fy + 24], [lerp(lx, S.x0, 0.72), S.y0 + 16], [S.x0, S.y0]]; for (let i = 1; i <= 12; i++) { const u = i / 12, c = SiL.curve(Q, 24)[i * 2]; P.push([B2 + 0.42 + 0.72 * smooth(u), c[0], c[1], 'lin', 0]); } return P.sort((a, b) => a[0] - b[0]);
    },
    // a jump that goes forward and turns backward, once round: over the top of them he hangs head down
    roll: () => [[UP + 0.04, 0, 'lin', 24], [B1 - 0.05, -165, 'io'], [B1 + 0.05, -196, 'lin'], [DN - 0.02, -360, 'io'], [DN, 0, 'cut']],
    act() {
      const L = [[0.02, 'tgSiR', 0.02], [Tag.AT, 'tgSiR', 0.1], [Tag.AT + 0.07, 'tgSiS', 0.06, 'in'], [Tag.AT + 0.18, 'tgSiK', 0.1], [Tag.AT + 0.27, 'tgSiQ', 0.08], [UP - 0.06, 'taCr', 0.08], [UP + 0.03, 'taUp', 0.05, 'in'], [UP + 0.1, 'taA', 0.05], [B1 - 0.1, 'tgSiO', 0.12], [B1 + 0.06, 'tgSiO', 0.1], [B1 + 0.18, 'taA', 0.1], [DN, 'tgSiL', 0.08, 'out'], [DN + 0.36, 'tgSiL', 0.2], [DN + 0.6, 'tgSiU', 0.22], [B2 - 0.16, 'tgSiU', 0.3], [B2 - 0.03, 'tgSiF', 0.07, 'in'], [B2 + 0.36, 'tgSiF', 0.2], [B2 + 0.52, 'tgSiB', 0.14]]; for (let i = 0; i < 4; i++) L.push([B2 + 0.84 + 0.07 * i, i % 2 ? 'spTkB' : 'spTk', 0.05]); L.push([B2 + 1.14, 'dsStop', 0.06], [B2 + 1.36, 'idle', 0.2]); return L;
    },
    hide: (v, T, S) => (v.u === S.me || v.u === S.tgt || v.runner ? 0 : 0.85 * s01((T - DN) / 0.3) * (1 - s01((T - B2 - 0.3) / 0.3))),
    dark: () => [[0.5, 0], [B1 - 0.1, 0.36], [B1 + 0.1, 0.5], [DN + 0.2, 0.86], [B2 - 0.06, 0.94], [B2 + 0.1, 0.5], [B2 + 0.4, 0.4], [B2 + 0.85, 0]],
    slow: () => [[B1 - 0.05, B1 + 0.1, 0.4], [B2 - 0.02, B2 + 0.2, 0.42]],
    cam: S => { const L = S.mem, X = L.fx, y = L.fy - 34, d = S.d, H = top(S), side = d > 0 ? 1 : -1; return [[0], [0.2, AW / 2 - side * 96, S.y0 - 34, 1.44], [Tag.AT + 0.06, AW / 2 - side * 92, S.y0 - 34, 1.48], [UP + 0.02, X - d * 96, y, 1.5, 'io'], [B1 - 0.03, X - d * 4, y - H * 0.42, 2.0, 'io'], [B1 + 0.12, X, y - H * 0.4, 2.12, 'lin'], [DN + 0.24, X + d * 14, y + 2, 1.8, 'io'], [GH[0] - 0.12, X - d * 12, y - 2, 1.5, 'io'], [B2 - 0.12, X + d * 10, y, 1.66, 'lin'], [B2 + 0.04, X + d * 6, y - 4, 1.42, 'out'], [B2 + 0.5, X, y - 4, 1.36, 'lin'], [B2 + 1.1]]; },
    ev: S => Tag.ev(S).concat([[0, s => s.snd('skate')], [0.44, s => s.snd('skate')], [UP - 0.02, s => s.snd('siToe')], [UP + 0.1, s => s.snd('siHigh')], [DN, s => { s.snd('soSkateLand' in SOUNDS ? 'soSkateLand' : 'skate'); }], [B2 - 0.42, s => s.snd('siDraw')], [B2 - 0.09, s => s.snd('siFlick')], [B2 + 0.46, s => s.snd('skate')], [B2 + 1.1, s => s.snd('siToe')]], GH.map((h, i) => [h, s => { s.snd('tgGhost', i); s.jolt(0.7 + 0.12 * i); s.shake(1.5 + 0.4 * i, 0.14, s.d); const f = s.foe(); s.rim(f.cx, 80, 0.6 + 0.08 * i, 0.2); s.stop(0.03); }])),
    hit(S, i, g) { if (!g) return; const f = S.foe(); if (!i) { S.snd('siThrough'); S.snd('siLine', 2); S.shake(5, 0.3); S.light(f.cx, f.cy, 80, [190, 140, 255], 0.3, 0.3); S.rim(f.cx, 110, 1, 0.3); return; } S.snd('tgOpen'); S.snd('siShed', 1, 0.3); S.shake(12, 0.6); S.light(f.cx, f.cy, 120, [170, 120, 255], 0.2, 0.4); S.rim(f.cx, 170, 1, 0.5); S.mem.ox = f.cx; S.mem.oy = f.cy; },
    floor(q, T, S) {          // what his skates leave on the floor
      const P = PtK.list(S, 'path'), al = 1 - s01((T - B1 - 0.2) / 0.5); SiL.sheet(q, B => {
        if (al > 0.02) { const L = []; for (let t = 0; t <= Math.min(T, UP); t += 0.03) { const o = Duo.walk(P, t); L.push([o.x, o.y + 1]); } if (L.length > 1) B.band(L, 1.8, SiL.V, { flat: true, sheer: 0.1, k: al }); }
        GH.forEach((h, i) => { const t = T - h + 0.36; if (t < 0 || t > 0.9) return; const o = ghost(S, i, Math.min(T, h + 0.19)); if (o) B.needle(-20, S.mem.fy + LANE[i][0] + 1, o.x, o.y + 1, 1.3 * (1 - t / 0.9), SiL.V, { v: 0.7, peak: 0.9, dark: 0 }); });
        const e = T - B2; if (e >= 0 && e < 1) { const X = S.mem.fx; for (const s of [1, -1]) B.needle(X, S.mem.fy + 3, X + s * 210 * out(e / 0.12), S.mem.fy + 3, 3 * (1 - e), SiL.V, { peak: 0.1, v: 0.9 * (1 - e) }); }
      }); if (T > B2) Duo.pool(q, S.mem.fx, S.mem.fy + 2, 96 * S.mem.k, ['#170a30', '#2a1456', '#482288', '#6e40c4'], 0.6 * (1 - s01((T - B2 - 0.2) / 0.6)), 0.26);
    },
    mid: S => GH.map((h, i) => ({ y: () => S.tgt.y + LANE[i][0] + (T0 => T0)(0.2), draw: (q, T) => { const o = ghost(S, i, T); if (!o || o.k <= 0.03) return; const near = T > h - 0.1; for (let j = 3; j >= 0; j--) { const p = ghost(S, i, T - 0.022 * j); if (p) SiL.ghost(q, S, near ? 'tgSiG' : 'tgSiK', p.x, p.y, o.k * (j ? 0.34 - 0.08 * j : 0.95), { rim: j ? 0 : null }); } } })).concat([{ y: S.by(-1), draw: (q, T) => { const op = T - B2; if (op < 0 || op > 0.62) return; const L = S.mem, z = op < 0.1 ? 1 : 1 - s01((op - 0.1) / 0.52), k = L.k; SiL.sheet(q, B => { B.star(L.fx, L.fy - 30 * k, 150 * k, z, SiL.V, { tall: 1.0 }); B.star(L.fx, L.fy - 30 * k, 66 * k, z, SiL.V, { a: 45 }); }); } }, { y: S.by(1), draw: (q, T) => { const f = S.foe(), y = SiM.y(f) - f.y + (f.up || 0); GH.concat([B1]).forEach((h, i) => { const d = T - h, op = T - B2; if (d < 0 || op > 0.5) return; SiL.wound(q, f.v, 0, y - (i < 5 ? LANE[i][1] * 0.5 : 0), i < 5 ? LANE[i][2] * S.d : 62 * S.d, op >= 0 ? 1 - op / 0.5 : 0.35 + 0.65 * Math.exp(-d * 5), SiL.V, op >= 0 ? 3.4 : 1.8); }); } }]),
    front(q, T, S) {
      const L = S.mem, k = L.k, f = S.foe(), d1 = T - B1, op = T - B2; SiL.sheet(q, B => {
        Tag.draw(B, S, T, SiL.V); if (T > 0.36 && T < UP + 0.1) { B.spray(S.v.x - S.d * 6, S.v.y + 1, -S.d, (T * 3) % 0.4, 7, SiL.I, { life: 0.4, far: 90, up: 50, s: 2.4, seed: Math.floor(T * 7.5) }); for (let i = 0; i < 5; i++) { const y = S.v.y - 8 - 8 * i, l = 40 + 50 * hash2(i, 3, 5); B.needle(S.v.x - S.d * (14 + l), y, S.v.x - S.d * 12, y, 0.9, SiL.V, { v: 0.6, peak: 0.85, dark: 0 }); } }
        // where the point of the sword went as he turned over the top of them
        if (T > UP + 0.06 && T < DN + 0.1) { const b = S.blade(), cx = S.v.x, cy = S.v.y + (S.v.lift || 0) - 24, r = Math.max(26, Math.hypot(b[1][0] - cx, b[1][1] - cy)), a = Math.atan2(b[1][1] - cy, b[1][0] - cx) / D2R, z = s01((T - UP - 0.06) / 0.12) * (1 - s01((T - DN + 0.1) / 0.2)); B.band(SiL.round(cx, cy, r, r, 90 - a - S.d * 165 * z, 90 - a, { n: 40 }).map(o => [o[0], o[1], 1]), 7 * z, SiL.V, { sheer: 0.25, edge: S.d, peak: 0.86 }); }
        // the first cut: one line, straight down through them and out at the bottom
        const a1 = 62; if (d1 >= 0 && op < 0) B.hang(SiL.thru(L.fx, L.fy - 26 * k, a1, [66 * k, 40 * k], S.d, 4.6, SiL.V), d1, -1, { seed: 3 }); if (d1 >= 0 && d1 < 0.34) B.star(L.fx, L.fy - 34 * k, 48 * k, 1 - s01(d1 / 0.34), SiL.V, { tall: 1.4, a: 14 });
        // each reflection's: it stays where it was cut
        GH.forEach((h, i) => { const d = T - h; if (d < 0 || op >= 0.02) return; const y = L.fy - (26 + LANE[i][1]) * k; B.hang(SiL.thru(L.fx, y, -LANE[i][2], [(70 + 10 * i) * k, (84 + 8 * i) * k], S.d, 3.4, SiL.V), d, -1, { seed: 10 + i, draw: 0.05 }); if (d < 0.2) B.star(L.fx, y, 24 * k, 1 - d / 0.2, SiL.V, { a: 30 * i }); });
        // the light on the point of his sword, just before
        if (T > B2 - 0.4 && T < B2) { const b = S.blade()[1], u = s01((T - B2 + 0.4) / 0.2); B.star(b[0], b[1], 13 * u, 1, SiL.V, { a: T * 200 }); }
        // and it opens
        if (op >= 0) { const X = L.ox || f.cx, Y = L.oy || f.cy, go = op - 0.2; GH.forEach((h, i) => B.hang(SiL.thru(L.fx, L.fy - (26 + LANE[i][1]) * k, -LANE[i][2], [130 * k, 140 * k], S.d, 3.6, SiL.V), op + 0.02, go, { seed: 30 + i, fly: 34, fall: 60, life: 0.8, draw: 0.03 })); B.hang(SiL.thru(L.fx, L.fy - 26 * k, a1, [130 * k, 50 * k], S.d, 3.6, SiL.V), op + 0.02, go, { seed: 40, fly: 30, fall: 60, life: 0.8, draw: 0.03 }); if (op < 0.7) for (let i = 0; i < 26; i++) { const h = hash2(i, 4, 91), h2 = hash2(i, 4, 92), a = h * TAU, r = (30 + 150 * h2) * k * out(op / 0.5), z = 1 - op / 0.7; B.dia(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.8 + 90 * op * op, (3 + 4 * h2) * z + 0.6, 1.8 * z + 0.4, a + op * 4, SiL.V, 0.7 + 0.3 * h); } }
        if (T > B2 + 0.42 && T < B2 + 1.2) B.spray(S.v.x, S.v.y + 1, S.d, (T * 3) % 0.36, 5, SiL.I, { life: 0.36, far: 60, up: 34, s: 2, seed: Math.floor(T * 8) });
      });
    },
  });
}

// ---------------------------------------------------------------- TESS: ON THE RUN
if (typeof View !== 'undefined' && typeof PtK !== 'undefined' && typeof TeM !== 'undefined' && !PtK.old('archer')) {
  const { s01, out } = SiL;
  TeM.P({
    // on the vine: one foot in the loop, the bow hand round it; a hand held out; an arrow taken on the way up; leaning right out of it to shoot
    tgTeV: { from: 'idle', ff: 2, ffy: 0, fb: -8, fby: 9, drop: 0, lean: 1, tip: 4, lEx: 5, lEy: -28, lHx: 3, lHy: -38, wa: 60, rEx: -3, rEy: -21, rHx: -8, rHy: -14, wk: 0 },
    tgTeR: { from: 'idle', ff: 2, ffy: 0, fb: -10, fby: 6, drop: 0, lean: 3, tip: 2, lEx: 5, lEy: -28, lHx: 3, lHy: -38, wa: 60, rEx: 4, rEy: -23, rHx: 13, rHy: -27, wk: 0 },
    tgTeQ: { from: 'idle', ff: 2, ffy: 0, fb: -9, fby: 8, drop: 0, lean: 0, tip: -2, lEx: 5, lEy: -28, lHx: 3, lHy: -38, wa: 60, rEx: -7, rEy: -26, rHx: -5, rHy: -32, wk: 0 },
    tgTeA: Object.assign({ from: 'idle', ff: 2, ffy: 0, fb: -11, fby: 7, drop: 0, lean: 2, tip: 4 }, archAim(15, -20, 64, 1)),
    tgTeB: Object.assign({ from: 'idle', ff: 2, ffy: 0, fb: -11, fby: 9, drop: 0, lean: 1, tip: 2 }, archAim(15, -20, 64, 0, { rEx: -9, rEy: -20, rHx: -13, rHy: -25 })),
    // off it, over backward, and upside down with the big one
    tgTeC: { from: 'idle', ff: 6, ffy: 12, fb: 0, fby: 10, drop: 3, lean: 3, tip: 8, lEx: 7, lEy: -17, lHx: 10, lHy: -12, wa: 40, rEx: -5, rEy: -17, rHx: 2, rHy: -11, wk: 1 },
    tgTeU: Object.assign({ from: 'idle', fl: 1, ff: 9, ffy: 4, fb: -7, fby: 11, drop: 0, lean: 0, tip: 4 }, archAim(14, -21, -22, 0.35)),
    tgTeW: Object.assign({ from: 'idle', fl: 1, ff: 11, ffy: 3, fb: -9, fby: 12, drop: 0, lean: -1, tip: 5 }, archAim(17, -21, -22, 1.15, { rEx: -10, rHx: -7 })),
    tgTeX: Object.assign({ from: 'idle', fl: 1, ff: 12, ffy: 6, fb: -11, fby: 8, drop: 0, lean: -3, tip: 0 }, archAim(17, -22, -22, 0, { rEx: -10, rEy: -22, rHx: -17, rHy: -26 })),
    tgTeD: { from: 'idle', fl: 1, ff: 13, fb: -7, drop: 10, lean: 3, tip: 8, lEx: 7, lEy: -14, lHx: 12, lHy: -7, wa: 90, rEx: -7, rEy: -20, rHx: -13, rHy: -23, wk: 1 },
    tgTeE: { from: 'idle', ff: 12, fb: -9, drop: 7, lean: -3, tip: -2, lEx: 7, lEy: -18, lHx: 13, lHy: -14, wa: 40, rEx: -7, rEy: -20, rHx: -12, rHy: -24, wk: 1 },
  });
  const B1 = 1.08, B2 = 2.36, R = 252, KICK = 1.26, YANK = 1.5, TURN = 1.72, FALL = 0.26, LAND = 2.86, UPX = 92;
  const ang = T => (T < Tag.AT ? -56 * (1 - (T / Tag.AT) ** 1.5) : T < 0.88 ? 50 * out((T - Tag.AT) / 0.58) : 50 - 2.5 * s01((T - 0.88) / 0.4));
  const sw = (S, T) => { const a = ang(T) * D2R; return [S.mem.px + S.d * R * Math.sin(a), R * (1 - Math.cos(a)) + 6]; }, piv = S => [S.mem.px, S.y0 - 6 - R - 34];
  // the loose end of the vine: under her foot, and then, let go of, away up and back with a whip in it
  const loose = (S, T) => { const [x, u] = sw(S, Math.min(T, KICK)), k = out((T - KICK) / 0.42); return T < KICK ? [x, S.y0 - u] : [lerp(x, S.mem.px + S.d * 96, k), S.y0 - lerp(u, 292, k)]; };
  const me = (S, J) => S.foes.indexOf(S.tgt), W = L => (L.own ? 0 : clamp(L.w == null ? 1 : L.w, 0.3, 1));
  PtK.add('inArcher', {
    tag: true, after: 0.7, hold: 1.05, stops: { 0: 0.07, 1: 0.2 }, tint: '#06140e', quiet: [1],
    start(S, V) { const f = S.tgt, v = V.of(f), tl = v && v.art && v.art.tall || 50; Object.assign(S.mem, { tall: clamp(tl, 40, 150), k: clamp(tl / 58, 0.85, 1.6), fx: f.x, fy: f.y }); Tag.start(S, V, { h: 40 }); S.mem.px = S.mem.lx - S.d * 20; },
    foes(S, J) {
      const i = me(S, J), L = J.L[i]; if (!L || L.own) return; const w = W(L); J.go(i, B1, { x: L.x + S.d * 7, t: 0.06, then: 'rest' });
      J.carry(i, YANK - 0.05, T => { const q = T - YANK; if (q < 0) return { x: L.x + S.d * 7 - S.d * 5 * (1 + q / 0.05), y: L.y, up: 0, roll: 0, hurt: 0.6, air: false }; const k = 1 - (1 - clamp(q / 0.34, 0, 1)) ** 3; return { x: lerp(L.x, L.x - S.d * 58, k * w), y: L.y, up: UPX * k * w - 5 * s01((q - 0.34) / 0.5) * w, roll: (-26 * k + 9 * Math.sin(q * 5.4) * k) * w, hurt: 1, air: true }; });
      J.carry(i, B2, T => { const q = Math.max(0, T - B2 - 0.07), u = clamp(q / FALL, 0, 1), b = q - FALL, h = b < 0 ? 0 : b < 0.24 ? 15 * Math.sin(Math.PI * b / 0.24) : b < 0.36 ? 4 * Math.sin(Math.PI * (b - 0.24) / 0.12) : 0; return { x: lerp(L.x - S.d * 58 * w, L.x + S.d * 30 * w, out(u)) + S.d * 8 * w * clamp(b / 0.3, 0, 1), y: L.y, up: UPX * w * (1 - u * u) + h * w, roll: w * lerp(-26, w > 0.7 ? 360 : 14, out(clamp(q / (FALL + 0.2), 0, 1))), hurt: 1, air: u < 1 }; }); J.home(i, B2 + 0.74, 0.32);
    },
    path(S) {
      const d = S.d, P = []; for (let i = 0; i <= 21; i++) { const T = KICK * i / 21, [x, u] = sw(S, T); P.push([T, x, S.y0 + 2, 'lin', u]); } const [kx, ku] = sw(S, KICK), top = ku + 46; S.mem.ax = kx - d * 14; S.mem.au = top;
      for (let i = 1; i <= 8; i++) { const u = i / 8; P.push([lerp(KICK, 1.84, u), kx - d * 14 * u, S.y0 + 2, 'lin', lerp(ku, top, 1 - (1 - u) ** 2)]); } P.push([B2, kx - d * 20, S.y0 + 2, 'lin', top - 5]); for (let i = 1; i <= 8; i++) { const u = i / 8; P.push([lerp(B2, LAND, u), kx - d * (20 + 44 * u), S.y0 + 3, 'lin', (top - 5) * (1 - u * u)]); }
      P.push([LAND + 0.24, S.x0 + d * 34, S.y0 + 3, 'out2', 0], [LAND + 0.3, S.x0 + d * 32, S.y0 + 3, 'lin', 0], [LAND + 0.5, S.x0, S.y0, 'lin', 0, 12]); return P;
    },
    roll: () => { const L = []; for (let i = 0; i <= 12; i++) { const T = KICK * i / 12; L.push([T, -ang(T) * 0.8, 'lin', 26]); } L.push([TURN - 0.001, -180, 'out2'], [TURN, 180, 'cut'], [B2, 188, 'lin'], [B2 + 0.05, 196, 'out2'], [LAND - 0.03, 360, 'io'], [LAND, 0, 'cut']); return L; },
    act: () => [[0.02, 'tgTeV', 0.02], [Tag.AT - 0.1, 'tgTeV', 0.08], [Tag.AT, 'tgTeR', 0.1], [Tag.AT + 0.08, 'tgTeV', 0.07], [0.6, 'tgTeQ', 0.16], [0.72, 'tgTeQ', 0.1], [0.92, 'tgTeA', 0.16], [B1 - 0.055, 'tgTeA', 0.1], [B1 - 0.02, 'tgTeB', 0.03, 'in'], [KICK - 0.06, 'tgTeB', 0.1], [KICK + 0.08, 'tgTeC', 0.1], [TURN - 0.02, 'tgTeC', 0.2], [TURN, 'tgTeU', 0.02], [2.0, 'tgTeU', 0.12], [2.2, 'tgTeW', 0.2], [B2 - 0.055, 'tgTeW', 0.1], [B2 - 0.02, 'tgTeX', 0.03, 'in'], [B2 + 0.2, 'tgTeX', 0.1], [LAND - 0.06, 'tgTeC', 0.16], [LAND, 'tgTeD', 0.05], [LAND + 0.14, 'tgTeD', 0.1], [LAND + 0.24, 'tgTeE', 0.08], [LAND + 0.5, 'idle', 0.16]],
    dark: () => [[YANK - 0.2, 0], [TURN + 0.1, 0.52], [B2, 0.62], [B2 + 0.1, 0.34], [B2 + 0.5, 0]],
    slow: () => [[TURN + 0.1, B2 - 0.12, 0.62], [B2 - 0.02, B2 + 0.16, 0.4]],
    cam: S => { const L = S.mem, d = S.d, side = d > 0 ? 1 : -1, [ax, au] = [L.px + d * R * 0.76, R * 0.36], mx = (ax + L.fx) / 2; return [[0], [0.18, AW / 2 - side * 96, S.y0 - 46, 1.4], [Tag.AT + 0.08, AW / 2 - side * 90, S.y0 - 48, 1.44], [0.84, mx - d * 46, S.y0 - au + 18, 1.36, 'io'], [B1 - 0.04, mx - d * 30, S.y0 - au + 24, 1.42, 'lin'], [B1 + 0.1, mx + d * 24, S.y0 - 62, 1.4, 'out'], [YANK, mx + d * 6, S.y0 - 84, 1.38, 'lin'], [TURN + 0.06, mx - d * 6, S.y0 - 124, 1.42, 'io'], [2.12, ax + d * 34, S.y0 - au - 66, 2.05, 'io'], [B2 - 0.06, ax + d * 40, S.y0 - au - 64, 2.12, 'lin'], [B2 + 0.05, L.fx - d * 74, S.y0 - 104, 1.46, 'out'], [B2 + 0.42, L.fx - d * 50, S.y0 - 60, 1.34, 'io'], [B2 + 0.9]]; },
    ev: S => Tag.ev(S).concat([[0.02, s => s.snd('tgVine')], [0.66, s => s.snd('draw')], [KICK, s => { s.snd('tgVine'); }], [YANK - 0.1, s => s.snd('tgYank')], [YANK, s => { const f = s.foe(); s.shake(4, 0.24, s.d); s.jolt(1); s.rim(f.cx, 90, 0.8, 0.24); }], [2.0, s => s.snd('draw')], [LAND, s => { s.snd('land' in SOUNDS ? 'land' : 'hopLand'); s.shake(2, 0.16); }]]),
    hit(S, i, g) { if (!g) return; const f = S.foe(); if (!i) { S.snd('arrowHit' in SOUNDS ? 'arrowHit' : 'hitClean'); S.shake(3, 0.2, S.d); S.light(f.cx, f.cy, 60, [190, 240, 170], 0.24, 0.24); S.rim(f.cx, 100, 0.9, 0.24); return; } S.snd('tgBolt'); S.shake(12, 0.55, S.d); S.light(f.cx, f.cy, 130, [180, 245, 200], 0.36, 0.44); S.rim(f.cx, 170, 1, 0.5); S.mem.ox = f.cx; S.mem.oy = f.cy; },
    tick(S, T) { const L = S.mem; if (T > B2 - 0.055 && !L.from) L.from = Tag.on(S, 17, -22); if (T > B1 - 0.05 && !L.from1) L.from1 = Tag.on(S, 15, -20); },
    floor(q, T, S) { const f = S.foe(); if (T > B2 + FALL + 0.07 && T < B2 + 0.95) TeL.sheet(q, B => { B.spray(f.x, S.mem.fy + 1, S.d, T - B2 - FALL - 0.07, 12, TeL.F, { life: 0.5, far: 90, up: 70, s: 2.6 }); B.spray(f.x, S.mem.fy + 1, -S.d, T - B2 - FALL - 0.07, 8, TeL.F, { life: 0.5, far: 60, up: 60, s: 2.4, seed: 4 }); }); if (T > LAND && T < LAND + 0.5) TeL.sheet(q, B => B.spray(S.v.x + S.d * 8, S.v.y + 1, S.d, T - LAND, 9, TeL.F, { life: 0.42, far: 60, up: 34, s: 2.2 })); },
    mid: S => [{ y: S.by(-1), draw: (q, T) => S.mem.wind && S.mem.wind(q, T, -1) }, { y: S.by(1), draw: (q, T) => S.mem.wind && S.mem.wind(q, T, 1) }],
    front(q, T, S) {
      const L = S.mem, d = S.d, f = S.foe(), k = L.k; TeL.sheet(q, B => {
        Tag.draw(B, S, T, TeL.L); const top = piv(S), e = loose(S, T);
        // the vine she came on: down to her hand, and the loop her foot is in
        if (T < KICK + 0.75) { const tq = T - KICK, sag = T < KICK ? 7 * Math.cos(T * 7) : 34 * Math.exp(-tq * 3) * Math.sin(tq * 22), n = 7, P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([lerp(top[0], e[0], u) + d * sag * Math.sin(Math.PI * u), lerp(top[1], e[1], u), 1]); } B.branch(SiL.curve(P, 30), 2.1, 1.7, { R: TeL.L, leaf: 4.6, each: 17, t: T * 2, seed: 4, k: 1 }); if (T < KICK) for (let a = 0; a < 7; a++) B.put(e[0] + Math.cos(a) * 3.4, e[1] + 1 + Math.sin(a) * 1.8, Duo.ramp(TeL.L)[3], 0.6); }
        // leaves off it as it swings
        for (const [t0, s] of [[0.1, 1], [0.36, 2], [0.62, 3], [KICK, 4]]) { const p = sw(S, Math.min(t0, KICK)); B.fling(p[0], S.y0 - p[1] - 40, T - t0, 9, { v: 90, g: 120, life: 1.0, seed: s, a: d > 0 ? 200 : -20, fan: 120 }); }
        // the arrow with a vine of its own behind it: it hangs slack from the loop to them, and then it doesn't
        if (L.from1 && T > B1 - 0.05 && T < YANK + 0.62) { const u = clamp((T - B1 + 0.05) / 0.05, 0, 1), hx = lerp(L.from1[0], f.cx - d * 4, u), hy = lerp(L.from1[1], f.cy - 4, u), a = Math.atan2(f.cy - 4 - L.from1[1], f.cx - d * 4 - L.from1[0]), tq = T - YANK, sl = u < 1 ? 4 : T < YANK - 0.1 ? 30 * s01((T - B1) / 0.16) : 30 * (1 - s01((T - YANK + 0.1) / 0.09)) + 3 * Math.sin(tq * 90) * Math.exp(-Math.max(0, tq) * 6), P = []; for (let i = 0; i <= 6; i++) { const m = i / 6; P.push([lerp(e[0], hx, m), lerp(e[1], hy, m) + sl * Math.sin(Math.PI * m), 1]); } const off = s01((T - YANK - 0.42) / 0.2); if (off < 1) B.branch(SiL.curve(P, 30), 1.7, 1.4, { R: TeL.L, leaf: 3.8, each: 15, t: T * 2, seed: 9, eat: off }); if (u < 1) B.arrow(hx, hy, a, { sc: 1.25 }); else if (T < B2) B.arrow(hx + Math.cos(a) * 5, hy + Math.sin(a) * 5, a, { sc: 1.25 }); }
        if (T > B1 && T < B1 + 0.6) B.fling(f.cx, f.cy, T - B1, 10, { v: 130, life: 0.8, seed: 7 }); if (T > YANK && T < YANK + 1) { B.fling(L.fx, L.fy - 8, T - YANK, 22, { v: 210, a: -90, fan: 110, life: 1.1, seed: 8 }); B.spray(L.fx, L.fy, 1, T - YANK, 8, TeL.F, { life: 0.5, far: 60, up: 80, s: 2.4 }); B.spray(L.fx, L.fy, -1, T - YANK, 8, TeL.F, { life: 0.5, far: 60, up: 80, s: 2.4, seed: 3 }); }
        // the big one, on the string: the wind winds itself onto it
        const wA = Math.atan2(f.cy - (S.y0 - L.au - 24), f.cx - S.v.x); if (T > 1.92 && T < B2 - 0.05) { const h = Tag.on(S, 17, -21), g = s01((T - 1.92) / 0.3), c = Math.cos(wA), s = Math.sin(wA), tx = h[0] + c * 15 * g, ty = h[1] + s * 15 * g; B.arrow(tx, ty, wA, { sc: 1.1 + 1.0 * g }); const tail = [tx - c * 62 * g, ty - s * 62 * g]; for (const sd of [-1, 1]) B.band(TeL.helix(tail[0] - c * 20, tail[1] - s * 20, tx + c * 10, ty + s * 10, 19 * g, 4, 2.2, T * 15), 2.6 * g, TeL.A, { side: sd, sheer: 0.25, k: g }); }
        // gone: straight through them and out over the end of the picture
        if (L.from && T > B2 - 0.05) { const u = (T - B2 + 0.05) / 0.05, D = Math.hypot(L.ox ? L.ox - L.from[0] : f.cx - L.from[0], L.oy ? L.oy - L.from[1] : f.cy - L.from[1]), a = L.wa == null ? (L.wa = wA) : L.wa, c = Math.cos(a), s = Math.sin(a), r = Math.min(u * D, D + 460); if (u * D < D + 420) B.arrow(L.from[0] + c * (r + 14), L.from[1] + s * (r + 14), a, { sc: 2.3 }); const X = L.ox || f.cx, Y = L.oy || f.cy, dt = T - B2; B.wake(L.from[0], L.from[1], L.from[0] + c * r, L.from[1] + s * r, dt + 0.05, { n: 5, w: 1.8, life: 0.5, R: TeL.A });
          // and its wind, that goes round them on both sides and closes up behind
          L.wind = L.wind || ((q2, T2, side) => { const z = T2 - B2; if (z < -0.02 || z > 0.62) return; const go = out((z + 0.02) / 0.16), die = 1 - s01((z - 0.16) / 0.44); TeL.sheet(q2, G => { const p = (l, w) => [X + c * l - s * w, Y + s * l + c * w]; for (const g of [-1, 1]) { const P = SiL.curve([p(-120, 5 * g), p(-52, 20 * g), p(-4, (44 + 26 * z) * g * k), p(56, 26 * g), p(128, 4 * g), p(210, -8 * g)], 40).map(o => [o[0], o[1], side]); if (g === side) { G.band(P, 13 * die + 1, TeL.A, { to: go, from: s01((z - 0.18) / 0.4), edge: -g, sheer: 0.16, side, k: 0.5 + 0.5 * die, peak: 0.6 }); TeL.gust(G, P, s01((z - 0.14) / 0.4), go, { n: 2, gap: 22, W: 2.8 * die + 0.6, t: T2, k: die }); } } }); });
          B.fling(X, Y, dt, 34, { v: 330, a: a / D2R, fan: 80, life: 1.2, g: 170, seed: 21, floor: L.fy + 2 }); B.fling(X, Y, dt, 16, { v: 170, life: 1.1, g: 140, seed: 22, floor: L.fy + 2 }); if (dt >= 0 && dt < 0.22) B.star(X, Y, 62 * k, 1 - dt / 0.22, TeL.A, { a: a / D2R, tall: 0.6 }); }
      });
    },
  });
}

// ---------------------------------------------------------------- SOPHIE: CATCH! (played by her own js/plus/sophie-kit.js)
if (typeof View !== 'undefined' && typeof So !== 'undefined' && typeof CeL !== 'undefined' && !So.OLD) {
  const { s01, out } = SiL, L0 = ['#0c2450', '#1c5a9c', '#349ad0', '#6cd0ea', '#b0f0f2', '#e2fff6', '#ffffff'];
  const B1 = 1.16, B2 = 2.5, SPIKE = 0.96, UPT = 0.6, POP = B2 + 0.1, R0 = 16, R1 = 62;
  const P = {
    a: { nob: 1, legs: 1, fRx: -6, fRy: -5, fRa: 45, fLx: 4, fLy: 0, fLa: 0, rEx: -8, rEy: -22, rHx: -15, rHy: -24, lEx: 9, lEy: -22, lHx: 16, lHy: -26, lean: 2, tip: 2, look: 1, flr: 0.3 },
    b: { nob: 1, legs: 1, fRx: 3, fRy: 0, fRa: 0, fLx: -5, fLy: -5, fLa: 45, rEx: -8, rEy: -20, rHx: -15, rHy: -20, lEx: 9, lEy: -24, lHx: 16, lHy: -30, lean: 1, tip: -1, look: 1, flr: 0.35 },
    s: { nob: 1, legs: 1, fRx: -5, fRy: -3, fRa: 40, fLx: 4, rEx: -8, rEy: -20, rHx: -14, rHy: -19, lEx: 8, lEy: -27, lHx: 13, lHy: -35, lean: 3, tip: -2, look: 1, flr: 0.3 },
    c: { nob: 1, legs: 1, fRx: -5, fLx: 4, drop: 8, lean: 3, tip: 7, rEx: -9, rEy: -14, rHx: -14, rHy: -9, lEx: 5, lEy: -12, lHx: -3, lHy: -8, flr: 0.1 },
    u: { nob: 1, legs: 1, fRx: -7, fRy: -7, fRa: 105, fLx: 1, fLy: -2, fLa: 75, lean: -6, tip: -9, rEx: -7, rEy: -28, rHx: -11, rHy: -37, lEx: 4, lEy: -29, lHx: -1, lHy: -39, flr: 0.6, look: 1 },
    k: { nob: 1, legs: 1, fRx: -13, fRy: -9, fRa: 110, fLx: -5, fLy: -5, fLa: 95, lean: 9, tip: 9, rEx: 7, rEy: -23, rHx: 14, rHy: -18, lEx: 9, lEy: -22, lHx: 17, lHy: -15, flr: 0.6, look: 1 },
    f: { nob: 1, legs: 1, fRx: -6, fRy: -7, fRa: 70, fLx: 4, fLy: -5, fLa: 60, lean: 1, tip: 2, rEx: -8, rEy: -23, rHx: -14, rHy: -28, lEx: 9, lEy: -23, lHx: 15, lHy: -28, flr: 0.8 },
    l: { nob: 1, legs: 1, fRx: -4, fLx: 4, lean: -2, tip: -11, rEx: -8, rEy: -16, rHx: -5, rHy: -12, lEx: 9, lEy: -27, lHx: 6, lHy: -34, look: 1 },
    m: { nob: 1, legs: 1, fRx: -8, fRa: 20, fLx: 1, lean: -4, tip: -12, rEx: -9, rEy: -17, rHx: -14, rHy: -15, lEx: 9, lEy: -27, lHx: 6, lHy: -34, look: 1, flr: 0.1 },
    e: { nob: 1, legs: 1, fRx: -5, fLx: 4, drop: 8, lean: -2, tip: 9, eye: 1, rEx: -8, rEy: -27, rHx: -6, rHy: -33, lEx: 9, lEy: -27, lHx: 7, lHy: -33 },
    j: { nob: 1, legs: 1, fRx: -7, fRy: -9, fRa: 105, fLx: 5, fLy: -5, fLa: 40, lean: 0, tip: -7, eye: 1, rEx: -7, rEy: -28, rHx: -12, rHy: -37, lEx: 8, lEy: -28, lHx: 13, lHy: -37, flr: 0.7 },
    d: { nob: 1, legs: 1, fRx: -5, fRa: 20, fLx: 5, drop: 5, lean: 1, tip: 6, eye: 1, rEx: -8, rEy: -16, rHx: -6, rHy: -11, lEx: 9, lEy: -16, lHx: 7, lHy: -11, flr: 0.5 },
  };
  const M = S => { const L = S.mem; if (L.px) return L; S.d = S.dir; const v = S.V.of(S.tgt), tl = v && v.art && v.art.tall || 50; Object.assign(L, { fx: S.tgt.x, fy: S.tgt.y, tall: clamp(tl, 40, 150), k: clamp(tl / 58, 0.9, 1.7) }); Tag.start(S, S.V, { h: 62 }); L.px = L.lx - S.d * 20; L.sx = L.px + S.d * 92; L.hx = L.sx + S.d * 34; L.top = Math.min(1.05 * L.tall, 120); return L; };
  // where the ball is and what shape: [x, y in the picture, half its width, half its height, how far it has rolled]
  const ball = (S, T) => {
    const L = M(S), d = S.d, y0 = S.y0 + 1; if (T < UPT) { const u = T / UPT, x = T < Tag.AT ? lerp(L.px - d * 96, L.px, T / Tag.AT) : lerp(L.px, L.sx, (T - Tag.AT) / (UPT - Tag.AT)), q = Math.abs(Math.sin(u * 9)); return [x, y0 - R0 + q * 0.8, R0 + q * 0.8, R0 - q * 0.8, d * (x - L.px) / R0]; }
    if (T < SPIKE) { const u = (T - UPT) / (SPIKE - UPT), sq = u < 0.12 ? 1 - u / 0.12 : 0, h = 104 * (1 - (1 - u) ** 2), hold = s01((u - 0.8) / 0.2); return [lerp(L.sx, L.hx + d * 19, out(u)), y0 - R0 - h, R0 * (1 + 0.35 * sq - 0.1 * hold), R0 * (1 - 0.35 * sq + 0.1 * hold), 5.7 + u * 4]; }
    const a = [L.hx + d * 19, y0 - R0 - 104], b = [L.fx - d * 12, L.fy - 26 * L.k]; if (T < B1) { const u = (T - SPIKE) / (B1 - SPIKE), g = T < SPIKE + 0.05 ? 0 : (u - 0.25) / 0.75, st = 0.32 * clamp(g * 3, 0, 1); return [lerp(a[0], b[0], Math.max(0, g)), lerp(a[1], b[1], Math.max(0, g)), T < SPIKE + 0.05 ? R0 * 1.4 : R0 * (1 + st), T < SPIKE + 0.05 ? R0 * 0.66 : R0 * (1 - st * 0.7), 9 + u * 8, T < SPIKE + 0.05 ? 0.9 * d : Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    if (T < B1 + 0.42) { const u = (T - B1) / 0.42, sq = u < 0.16 ? 1 - u / 0.16 : 0; return [b[0] - d * 26 * u, b[1] - 300 * u, R0 * (1 - 0.4 * sq + (sq ? 0 : -0.14)), R0 * (1 + 0.4 * sq + (sq ? 0 : 0.2)), 17 - u * 8]; } if (T < B2 - 0.3) return null;
    const R = R1 * clamp(L.k, 0.95, 1.25); if (T < B2) { const u = (T - B2 + 0.3) / 0.3; return [L.fx, lerp(L.fy + 3 - R - 330, L.fy + 3 - R, u ** 1.6), R * (1 - 0.07 * u), R * (1 + 0.1 * u), 3 + u * 2]; } if (T < POP) { const u = out((T - B2) / (POP - B2)); return [L.fx, L.fy + 3 - R * (1 - 0.5 * u), R * (1 + 0.42 * u), R * (1 - 0.5 * u), 5]; } return null;
  };
  const paint = (B, q, eat = 0) => { const [x, y, rx, ry, rot, a] = q, C = Duo.ramp(L0), big = rx > 30, S2 = big ? 5 : 3; B.blob(x, y, Math.max(1, rx), Math.max(1, ry), a || 0, (u, v, e) => { const r = Math.sqrt(e), b = bayer(Math.round(x + u * rx), Math.round(y + v * ry)); if (r > 0.9 && b > (1 - r) * 8 + 0.12) return 0; if (eat > 0 && Duo.nz(u * 3 + 9, v * 3 + rot) < eat * 1.3 - 0.15) return 0; const th = Math.atan2(v, u) - rot + r * 3.4, w = Math.sin(th * S2) * 0.5 + 0.5, w2 = Math.sin(th * S2 * 2 + 1.3 - r * 4) * 0.5 + 0.5, l = -(u * 0.35 + v * 0.75), i = 1.9 + 3.6 * (1 - r) ** 0.9 + 1.7 * w * w * r + (big ? 0.7 * w2 * r : 0) + 0.8 * l * r; return C[clamp(Math.round(i + (b - 0.5) * 0.9), 1, 6)]; }, 0.7); if (big) for (let i = 0; i < 12; i++) { const h = hash2(i, 3, 71), h2 = hash2(i, 3, 72), an = h * TAU + rot * 0.8, d = 0.25 + 0.6 * h2; B.glint(x + Math.cos(an) * d * rx, y + Math.sin(an) * d * ry, 2 + (i % 2), 1, L0); } };
  // A SPLASH, thrown up all the way round: tongues of it, thick at the foot and round at the tip, leaning out as they rise and falling back. side -1: the far ones, 1: the near
  const crown = (B, S, t, side) => {
    const L = S.mem, k = L.k, C = Duo.ramp(L0), n = 14, up = out(t / 0.2), dn = s01((t - 0.24) / 0.4), W = (46 + 34 * out(t / 0.4)) * k; if (t < 0 || t > 0.66) return;
    // the low wall they all rise out of
    const lh = 17 * k * up * (1 - dn), M = Math.ceil(W * 2.2); if (lh > 1) for (let i = 0; i <= M; i++) { const u = i / M * 2 - 1, x = L.fx + u * W, sy = Math.sqrt(1 - u * u) * W * 0.27 * side, y0 = L.fy + 2 + sy, h = lh * (0.8 + 0.3 * Math.sin(u * 15 + side)); for (let v = 0; v < h; v++) { const e = v / h, b = bayer(Math.round(x), Math.round(y0 - v)); if (e < 0.4 && b > 0.35 + e) continue; B.put(x, y0 - v, C[clamp(Math.round((side < 0 ? 1.4 : 2.1) + 2.2 * e * e + b * 0.7), 1, 5)], side < 0 ? 0.25 : 0.5); } }
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, sa = Math.sin(a), ca = Math.cos(a); if ((sa < 0 ? -1 : 1) !== side) continue; const h = hash2(i, 7, 51), h2 = hash2(i, 7, 52), H = (46 + 52 * h) * k * up * (1 - 0.75 * dn), bx = L.fx + ca * W, by = L.fy + 2 + sa * W * 0.27, ln = ca * (10 + 26 * up + 20 * dn) * k, w0 = (8.5 + 3.5 * h2) * k * (1 - dn) + 0.4, N = Math.ceil(H * 1.5) + 4;
      for (let j = 0; j <= N; j++) { const v = j / N, x = bx + ln * v * v, y = by - H * (v - 0.16 * v ** 4) + sa * 5 * v * v, r = w0 * (0.3 + 0.7 * (1 - v) ** 1.6) + (v > 0.86 ? w0 * 0.18 * Math.sin((v - 0.86) / 0.14 * Math.PI) : 0); for (let q = -r; q <= r; q += 0.7) { const e = q / r, lit = -e * (ca > 0 ? 1 : 1) * 0.9, b = bayer(Math.round(x + q), Math.round(y)); if (v < 0.25 && b > 0.35 + v * 2.6) continue; const ed = Math.abs(e) > 1 - 1.2 / r; B.put(x + q, y, C[clamp(Math.round((side < 0 ? 1.9 : 2.7) + 1.5 * v + lit + (ed && e < 0 ? 1.6 : ed ? -0.7 : 0) + (b - 0.5) * 0.8), 1, 6)], side < 0 ? 0.3 + v * 0.05 : 0.6 + v * 0.05); } }
    }
  };
  // up off the floor and down on it again, twice: how high at t
  const hop = (t, v, g = 560) => { for (let i = 0; i < 3; i++) { const l = 2 * v / g; if (t < l) return v * t - g * t * t / 2; t -= l; v *= 0.55; } return 0; };
  So.add('inMage', {
    after: 0.8, tint: '#081226',
    foes(S, J) { const L = M(S), i = J.L.findIndex(q => q.u === S.tgt), Q = J.L[i]; if (!Q || Q.own) return; J.go(i, B1, { x: Q.x + S.d * 15, t: 0.09, then: 'rest' }); J.home(i, B1 + 0.34, 0.3); J.go(i, B2, { x: Q.x, t: 0.05, then: 'rest' }); J.up(i, POP, { h: 78, t: 0.32, dx: S.d * 10, spin: 0 }); J.home(i, POP + 0.74, 0.3); void L; },
    path(S) {
      const L = M(S), d = S.d, y = S.y0, T2 = 2 * R0 - 1, P2 = [[0, L.px - d * 96, y, 'lin', T2], [Tag.AT, L.px, y, 'lin', T2], [UPT, L.sx - d * 2, y, 'lin', T2 - 3]]; for (let i = 1; i <= 7; i++) { const u = i / 7; P2.push([lerp(UPT, 0.88, u), lerp(L.sx - d * 2, L.hx - d * 2, u), y, 'lin', lerp(T2 - 3, 92, 1 - (1 - u) ** 2)]); } P2.push([SPIKE + 0.05, L.hx + d * 3, y, 'lin', 91]); for (let i = 1; i <= 6; i++) { const u = i / 6; P2.push([lerp(SPIKE + 0.05, 1.32, u), L.hx + d * (3 + 7 * u), y, 'lin', 91 * (1 - u * u)]); }
      P2.push([1.66, L.hx + d * 10, y, 'lin', 0], [1.8, L.hx + d * 2, y, 'lin', 0, 3], [2.0, L.hx + d * 2, y, 'lin', 0], [2.12, L.hx - d * 7, y, 'lin', 0, 3], [POP + 0.12, L.hx - d * 7, y, 'lin', 0], [POP + 0.42, L.hx - d * 10, y, 'lin', 0, 24], [POP + 0.5, L.hx - d * 10, y, 'lin', 0], [POP + 0.7, lerp(L.hx, S.x0, 0.55), y, 'lin', 0, 11], [POP + 0.9, S.x0, y, 'lin', 0, 9]); return P2;
    },
    spin: () => [[SPIKE + 0.08, 0], [1.34, 360, 'out2'], [POP + 0.12, 360, 'lin'], [POP + 0.42, 720, 'io']],
    act: () => { const A = [[0.02, P.a, 0.02]]; for (let i = 1; i <= 7; i++) { const t = 0.02 + i * 0.075; if (Math.abs(t - Tag.AT) > 0.09) A.push([t, i % 2 ? P.b : P.a, 0.07]); } A.push([Tag.AT - 0.01, P.s, 0.1], [Tag.AT + 0.07, P.s, 0.04], [UPT - 0.02, P.c, 0.08], [UPT + 0.08, P.u, 0.08, 'out'], [SPIKE - 0.05, { ...P.u, lean: -9, tip: -12 }, 0.18], [SPIKE, P.k, 0.05, 'in'], [SPIKE + 0.12, P.k, 0.1], [SPIKE + 0.24, P.f, 0.12], [1.32, 'land', 0.06, 'in'], [1.42, 'land', 0.08], [1.6, P.l, 0.16], [1.72, { ...P.l, fRy: -4, fRa: 40 }, 0.1], [1.82, P.m, 0.1], [2.02, P.m, 0.1], [2.1, { ...P.m, fLy: -4, fLa: 40 }, 0.08], [2.2, P.m, 0.08], [2.34, P.e, 0.12], [B2, P.e, 0.1], [B2 + 0.04, { ...P.e, drop: 11 }, 0.04], [POP + 0.1, P.d, 0.1], [POP + 0.22, P.j, 0.1, 'out'], [POP + 0.36, P.j, 0.1], [POP + 0.44, P.d, 0.06], [POP + 0.6, P.b, 0.1], [POP + 0.8, P.a, 0.12], [POP + 0.92, 'idle', 0.14]); return A.sort((a, b) => a[0] - b[0]); },
    dark: () => [[1.5, 0], [2.0, 0.42], [B2, 0.62], [POP + 0.1, 0.3], [POP + 0.6, 0]],
    cam: S => { const L = M(S), d = S.d, side = d > 0 ? 1 : -1, y = S.y0; return [[0], [0.18, AW / 2 - side * 96, y - 48, 1.42], [Tag.AT + 0.08, AW / 2 - side * 88, y - 48, 1.46], [UPT, L.sx + d * 26, y - 58, 1.5, 'io'], [SPIKE - 0.02, L.hx + d * 34, y - 104, 1.72, 'io'], [SPIKE + 0.06, L.hx + d * 40, y - 102, 1.76, 'lin'], [B1, L.fx - d * 56, y - 54, 1.5, 'in2'], [B1 + 0.3, L.fx - d * 90, y - 88, 1.34, 'out2'], [1.62, L.hx + d * 34, y - 42, 1.72, 'io'], [1.98, L.hx + d * 44, y - 44, 1.76, 'lin'], [B2 - 0.18, (L.hx + L.fx) / 2 + d * 16, y - 76, 1.3, 'io'], [B2, (L.hx + L.fx) / 2 + d * 20, y - 74, 1.32, 'lin'], [B2 + 0.06, L.fx - d * 40, y - 46, 1.52, 'out'], [POP + 0.3, L.fx - d * 56, y - 56, 1.4, 'io'], [POP + 0.5, L.fx - d * 70, y - 54, 1.34, 'lin'], [POP + 0.95]]; },
    ev: S => (M(S), Tag.ev(S).concat([[0.01, s => s.snd('tgRoll'), 'a'], [UPT, s => s.snd('tgBoing', 0), 'b'], [SPIKE, s => { s.snd('tgSpike'); s.stop(0.08); s.shake(3, 0.18, s.d); }, 'c'], [1.32, s => s.snd('soSkateLand' in SOUNDS ? 'soSkateLand' : 'uiMove'), 'd'], [B2 - 0.66, s => s.snd('tgDown'), 'e'], [POP, s => { for (let i = 0; i < 6; i++) s.snd('tgMarble', i, 0.24 + i * 0.07); }, 'f'], [POP + 0.12, s => s.snd('tgBoing', 1), 'g']])),
    hit(S, j) { const L = M(S); if (!j) { S.snd('tgBoing', 2); S.shake(4, 0.22, S.d); S.stop(0.07); S.light(L.fx, L.fy - 26, 60, [150, 220, 255], 0.5, 0.26); return; } S.snd('tgBallHit'); S.shake(14, 0.6); S.stop(0.18); S.light(L.fx, L.fy - 20, 140, [150, 225, 255], 0.8, 0.5); },
    floor(q, T, S) {
      const L = M(S), b = ball(S, T); if (b && T < B1 + 0.2 && T > UPT) callShadow(q, b[0], S.y0 + 2, S.y0 - b[1] - R0);
      const w = s01((T - 1.72) / 0.7); if (w > 0 && T < POP + 0.1) Duo.pool(q, L.fx, L.fy + 2, (22 + 56 * w) * L.k, ['#02040a', '#04070f', '#060a16', '#080e1e'], 0.75 * w, 0.27); if (T > B2) Duo.pool(q, L.fx, L.fy + 2, 110 * L.k, ['#0a2440', '#123c66', '#1f6496', '#3a9cc6'], 0.55 * (1 - s01((T - B2 - 0.2) / 0.6)), 0.26);
      const z = T - UPT; if (z > 0 && z < 0.4) CeL.sheet(q, B => { B.spray(L.sx, S.y0 + 1, 1, z, 6, L0, { life: 0.4, far: 40, up: 30, s: 2 }); B.spray(L.sx, S.y0 + 1, -1, z, 6, L0, { life: 0.4, far: 40, up: 30, s: 2, seed: 2 }); });
    },
    mid: S => [{ y: T => (T < SPIKE ? S.y0 - 0.6 : S.tgt.y + 1.2), draw: (q, T) => { const b = ball(S, T); if (!b) return; CeL.glow(q, b[0], b[1], b[2] * 1.7, [120, 210, 255], T < SPIKE ? 0.22 : 0.34); CeL.sheet(q, B => { if (T > SPIKE + 0.05 && T < B1) for (let i = 4; i > 0; i--) { const p = ball(S, T - 0.013 * i); if (p) B.blob(p[0], p[1], p[2] * (1 - 0.14 * i), p[3] * (1 - 0.14 * i), p[5] || 0, (u, v) => (bayer(Math.round(p[0] + u * p[2]), Math.round(p[1] + v * p[3])) < 0.62 - 0.12 * i ? Duo.ramp(L0)[3 - (i > 2 ? 1 : 0)] : 0), 0.4); } if (T > B2 - 0.3 && T < B2) for (let i = 0; i < 9; i++) { const x = b[0] + (i / 8 - 0.5) * b[2] * 1.9, l = 46 + 60 * hash2(i, 3, 8), y = b[1] - Math.sqrt(Math.max(0, 1 - ((x - b[0]) / b[2]) ** 2)) * b[3] - 6; B.needle(x, y - l, x, y, 1.6, L0, { v: 0.85, peak: 0.85, dark: 0 }); } paint(B, b); }); } }, { y: S.tgt.y - 0.8, draw: (q, T) => { const t = T - POP; if (t >= 0 && t < 0.66) CeL.sheet(q, B => crown(B, S, t, -1)); } }],
    front(q, T, S) {
      const L = M(S), k = L.k, z = T - B1, y = L.fy; CeL.sheet(q, B => {
        Tag.draw(B, S, T, L0); if (z >= 0 && z < 0.3) { B.star(L.fx - S.d * 10, y - 26 * k, 44 * k, 1 - z / 0.3, L0, { a: 20 }); B.drops(L.fx - S.d * 12, y - 26 * k, 180, z, 9, L0, { life: 0.3, L: 26 }); }
        const s = T - SPIKE; if (s >= 0 && s < 0.16) { const h = ball(S, SPIKE); for (let i = 0; i < 7; i++) { const a = (200 + i * 24) * D2R, r = 19 + 26 * out(s / 0.16); B.needle(h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r, h[0] + Math.cos(a) * (r + 12 * (1 - s / 0.16)), h[1] + Math.sin(a) * (r + 12 * (1 - s / 0.16)), 1.6, L0, { peak: 0.2 }); } }
        // it bursts: a crown of it all round them, and balls of it off the points, that go bouncing away
        const t = T - POP; crown(B, S, t, 1);
        if (t >= 0.04 && t < 1.25) for (let i = 0; i < 17; i++) { const h = hash2(i, 7, 41), h2 = hash2(i, 7, 42), a = (i / 17 * 360 + 20 * h) * D2R, ca = Math.cos(a), sa = Math.sin(a), v = 120 + 110 * h2, h0 = 50 * k, u = t - 0.04, vz = 90 + 190 * h, g = 620, tl = (vz + Math.sqrt(vz * vz + 2 * g * h0)) / g, Z = u < tl ? h0 + vz * u - g * u * u / 2 : hop(u - tl, 120 + 60 * h), far = v * u * (1 - 0.2 * u), X = L.fx + ca * (56 * k + far), Y = y + 2 + sa * (14 + far * 0.25), r = (3.4 + 6.4 * h2 * h2) * k * (1 - s01((u - 0.72) / 0.45)); if (r > 0.9) paint(B, [X, Y - Math.max(r, Z), r, r, u * 9 + i]); }
      });
    },
  });
}

// ---------------------------------------------------------------- CELESTIA: COMING THROUGH
if (typeof View !== 'undefined' && typeof PtK !== 'undefined' && typeof CeM !== 'undefined' && !PtK.old('healer')) {
  const { s01, out } = SiL;
  CeM.P({
    tgCeR: { from: 'cmReady', lean: 6, tip: 5, drop: 1 }, tgCeS: { from: 'cmReady', lean: 5, tip: 2, drop: 1, lEx: 7, lEy: -26, lHx: 12, lHy: -34 },
    tgCeH: { from: 'cmReady', ff: 10, ffy: 2, fb: -4, drop: 3, lean: -8, tip: -8, rEx: 5, rEy: -21, rHx: 11, rHy: -22, wa: -30, lEx: -6, lEy: -21, lHx: -12, lHy: -26 },
    tgCeL: { from: 'cmFollow', ff: 8, ffy: 0, fb: -5, fby: 0, drop: 3, lean: -8, tip: -5, rEx: 5, rEy: -21, rHx: 12, rHy: -21, wa: -6, lEx: 3, lEy: -18, lHx: 8, lHy: -17, glow: 1 },
    tgCeM: { from: 'cmFollow', ff: 8, ffy: 0, fb: -5, fby: 0, drop: 2, lean: -4, tip: 0, rEx: 6, rEy: -21, rHx: 14, rHy: -22, wa: -2, lEx: 4, lEy: -18, lHx: 10, lHy: -18, glow: 1 },
    tgCeP: { from: 'cmFollow', ff: 10, ffy: 2, fb: -6, fby: 0, drop: 4, lean: -14, tip: -13, rEx: -4, rEy: -23, rHx: -5, rHy: -29, wa: -66, lEx: -1, lEy: -20, lHx: -5, lHy: -23, glow: 1 },
    tgCeU: { from: 'idle', ff: 4, fb: -4, drop: 0, lean: -2, tip: -13, rEx: 5, rEy: -18, rHx: 9, rHy: -19, wa: -84, lEx: 4, lEy: -19, lHx: 2, lHy: -24, glow: 0.9 },
  });
  const B1 = 1.12, B2 = 2.36, SLIDE = 0.74, PULL = 2.2, WIND = [1.2, 1.4, 1.58], TURNS = 2.4;
  const loop = (S, j, T) => { const L = S.mem, k = L.k, g = s01((T - WIND[j]) / 0.24), sq = T < PULL ? 0.09 * Math.sin(T * 9 + j) : ((T - PULL) / (B2 - PULL)) ** 2.2, rx = ((44 - 3 * j) * k + L.wd) * (1 - 0.62 * clamp(sq, -0.1, 1)); return { g, x: L.ex || L.fx, y: (L.ey || L.fy) - (11 + 17 * j) * k, rx, ry: rx * 0.25, a: -90 * S.d + (T - WIND[j]) * 40 * S.d }; };
  PtK.add('inHealer', {
    tag: true, after: 0.8, hold: 0.95, stops: { 0: 0.09, 1: 0.18 }, tint: '#080a26', quiet: [1], run: T => (T < SLIDE - 0.06 ? 1 : T > B2 + 0.8 && T < B2 + 1.12 ? 1 : 0),
    start(S, V) { const f = S.tgt, v = V.of(f), tl = v && v.art && v.art.tall || 50; Object.assign(S.mem, { tall: clamp(tl, 40, 150), k: clamp(tl / 58, 0.9, 1.7), fx: f.x, fy: f.y, wd: clamp((v && v.art && v.art.hitX || 0) - 14, 0, 46) }); Tag.start(S, V, { h: 32 }); },
    foes(S, J) {
      const i = S.foes.indexOf(S.tgt), L = J.L[i]; if (!L || L.own) return; const w = clamp(L.w == null ? 1 : L.w, 0.3, 1), d = S.d; J.up(i, B1, { h: 20, t: 0.24, dx: d * 6, spin: 0 }); J.home(i, B1 + 0.44, 0.2);
      J.carry(i, WIND[1], T => ({ x: L.x + Math.sin(T * 26) * 1.2 - (T > PULL ? d * 9 * ((T - PULL) / (B2 - PULL)) ** 2 : 0), y: L.y, up: 0, roll: 0, hurt: 0.7, air: false }));
      J.carry(i, B2, T => { const q = T - B2, u = out(q / 0.4), dn = clamp((q - 0.66) / 0.2, 0, 1); return { x: lerp(L.x - d * 9, L.x + d * 4, u), y: L.y, up: 40 * w * u * (1 - dn * dn) + 2 * Math.sin(q * 8) * u * (1 - dn), roll: 5 * Math.sin(q * 5) * (1 - dn), hurt: 1, air: dn < 1 }; }); J.go(i, B2 + 0.87, { x: L.x, t: 0.1, then: 'rest' });
    },
    path(S) { const L = S.mem, d = S.d, a = L.lx - d * 20, sl = L.fx - d * (104 + L.wd), st = L.fx - d * (46 + 8 * (L.k - 1) + L.wd), bk = L.fx - d * (106 + L.wd); return [[0, L.lx - d * 118, S.y0 + 2, 'lin'], [Tag.AT, a, S.y0 + 2, 'lin'], [SLIDE, sl, L.fy + 4, 'lin'], [B1 - 0.02, st, L.fy + 4, 'out2'], [B1 + 0.14, st + d * 3, L.fy + 4, 'lin'], [1.72, bk, L.fy + 5, 'io'], [PULL, bk - d * 2, L.fy + 5, 'lin'], [B2, bk - d * 9, L.fy + 5, 'in2'], [B2 + 0.14, bk - d * 15, L.fy + 5, 'out2'], [B2 + 0.8, bk - d * 15, L.fy + 5, 'lin'], [B2 + 1.12, S.x0, S.y0, 'lin']]; },
    act: () => [[0.02, 'tgCeR', 0.02], [Tag.AT - 0.1, 'tgCeR', 0.08], [Tag.AT, 'tgCeS', 0.09], [Tag.AT + 0.06, 'tgCeS', 0.04], [Tag.AT + 0.18, 'tgCeR', 0.1], [SLIDE - 0.05, 'tgCeR', 0.1], [SLIDE + 0.04, 'tgCeH', 0.08], [SLIDE + 0.12, 'cmWind', 0.07], [SLIDE + 0.18, 'cmSpinA', 0.05], [SLIDE + 0.23, 'cmSpinB', 0.04], [SLIDE + 0.28, 'cmCoil', 0.04], [SLIDE + 0.32, 'cmSpinA', 0.03], [B1 - 0.05, 'cmSpinB', 0.03], [B1 - 0.02, 'cmCoil', 0.02], [B1 + 0.02, 'cmThrow', 0.03, 'in'], [B1 + 0.16, 'cmFollow', 0.1, 'out'], [1.4, 'tgCeM', 0.14], [1.7, 'tgCeL', 0.16], [1.9, 'tgCeM', 0.14], [PULL - 0.04, 'tgCeM', 0.1], [B2, 'tgCeP', 0.15, 'in'], [B2 + 0.24, 'tgCeP', 0.1], [B2 + 0.44, 'tgCeU', 0.16], [B2 + 0.76, 'tgCeU', 0.1], [B2 + 0.86, 'tgCeR', 0.1], [B2 + 1.08, 'tgCeR', 0.1], [B2 + 1.16, 'idle', 0.12]],
    dark: () => [[B1, 0], [1.6, 0.5], [B2 - 0.04, 0.74], [B2 + 0.2, 0.68], [B2 + 0.7, 0.5], [B2 + 1.15, 0]],
    slow: () => [[B2 - 0.02, B2 + 0.16, 0.42]],
    cam: S => { const L = S.mem, X = L.fx, y = L.fy - 34, d = S.d, side = d > 0 ? 1 : -1; return [[0], [0.18, AW / 2 - side * 96, S.y0 - 34, 1.44], [Tag.AT + 0.08, AW / 2 - side * 90, S.y0 - 34, 1.48], [SLIDE, X - d * 82, y, 1.6, 'io'], [B1 - 0.03, X - d * 26, y, 1.9, 'io'], [B1 + 0.12, X - d * 16, y - 4, 1.96, 'out'], [1.7, X - d * 46, y - 2, 1.66, 'io'], [PULL, X - d * 42, y - 2, 1.74, 'lin'], [B2, X - d * 36, y, 1.82, 'lin'], [B2 + 0.07, X - d * 24, y - 12, 1.42, 'out'], [B2 + 0.55, X - d * 24, y - 42, 1.3, 'io'], [B2 + 0.8, X - d * 26, y - 42, 1.28, 'lin'], [B2 + 1.18]]; },
    ev: S => Tag.ev(S).concat([[SLIDE, s => s.snd('soSkateLand' in SOUNDS ? 'soSkateLand' : 'skate')], [SLIDE + 0.06, s => s.snd('tgRound', 0)], [SLIDE + 0.24, s => s.snd('tgRound', 1)]], WIND.map((w, i) => [w, s => { s.snd('tgRound', 2 + i); s.jolt(0.4); }]), [[PULL, s => s.snd('tgTight')]]),
    hit(S, i, g) { if (!g) return; const f = S.foe(); if (!i) { S.snd('hitClean'); S.shake(4, 0.24, S.d); S.light(f.cx, f.cy, 70, [255, 210, 130], 0.3, 0.3); S.rim(f.cx, 100, 0.9, 0.26); return; } S.snd('tgLamps'); S.shake(10, 0.5); S.light(f.cx, f.cy, 150, [255, 205, 120], 0.4, 0.7); S.rim(f.cx, 180, 1, 0.6); },
    tick(S, T) { const f = S.foe(); if (T < B2) { S.mem.ex = f.x; S.mem.ey = f.y - f.up; } },
    // the light that goes round after the lantern: round her as she spins, and then round them. Each has its far half behind and its near half in front
    turn(q, T, S, side) {
      CeL.sheet(q, B => {
        const u = clamp((T - SLIDE - 0.04) / (B1 - SLIDE - 0.04), 0, 1), fd = 1 - s01((T - B1) / 0.16); if (u > 0 && fd > 0) { const a = S.d * (-120 + 360 * TURNS * u ** 1.5), v = S.v, r = 27 + 17 * u; B.band(SiL.round(v.x, v.y - 21, r, r * 0.3, a - S.d * Math.min(300, 420 * u + 40), a, { n: 60, tilt: -0.12 * S.d }), (3.5 + 6 * u) * fd, CeL.G, { side, sheer: 0.16, edge: 1, peak: 0.84 }); }
        if (T < B2) for (let j = 0; j < 3; j++) { const o = loop(S, j, T); if (o.g <= 0) continue; B.band(SiL.round(o.x, o.y, o.rx, o.ry, o.a, o.a + S.d * 360 * o.g, { n: 60 }), 4.2, CeL.G, { side, flat: o.g >= 1, sheer: 0.08, edge: 1, k: 1 }); }
      });
    },
    mid: S => [{ y: () => S.v.y - 0.7, draw: (q, T) => { if (T < B1 + 0.2) S.K.turn(q, T, S, -1); } }, { y: S.by(-1), draw: (q, T) => { if (T > B1 + 0.05) S.K.turn(q, T, S, -1); const z = T - B2, L = S.mem; if (z >= 0 && z < 0.95) { const k = 1 - s01((z - 0.18) / 0.72); CeL.glow(q, L.fx, L.fy - 40, 120 * L.k, [255, 196, 110], 0.5 * k); CeL.sheet(q, B => B.beam(L.fx, L.fy + 2, -Math.PI / 2, 0.05 + 0.05 * z, 300 * out(z / 0.14), CeL.G, { k: 0.95 * k, t: T, w0: 24 * L.k * (0.5 + 0.5 * out(z / 0.2)) })); } } }],
    floor(q, T, S) { const L = S.mem; if (T > SLIDE && T < B1 + 0.3) CeL.sheet(q, B => B.spray(S.v.x + S.d * 8, S.v.y + 1, S.d, (T * 2.4) % 0.36, 7, CeL.C, { life: 0.36, far: 46, up: 24, s: 2, seed: Math.floor(T * 6) })); const w = s01((T - 1.3) / 0.4) * (1 - s01((T - B2 - 0.4) / 0.6)); if (w > 0) Duo.pool(q, L.fx, L.fy + 2, (62 + (T > B2 ? 50 : 0)) * L.k, ['#3a1606', '#6a2c0a', '#b4600f', '#e8962a'], 0.5 * w, 0.26); },
    front(q, T, S) {
      const L = S.mem, k = L.k, d = S.d; S.K.turn(q, T, S, 1); CeL.sheet(q, B => {
        Tag.draw(B, S, T, CeL.G); const z1 = T - B1; if (z1 >= 0 && z1 < 0.3) { B.star(L.fx - d * 6, L.fy - 28 * k, 46 * k, 1 - z1 / 0.3, CeL.G, { a: 18 }); }
        // the line of light from her lantern to them
        if (T > B1 + 0.04 && T < B2 + 0.02) { const p = CeM.tip(S), o = loop(S, T > WIND[2] ? 1 : T > WIND[1] ? 1 : 0, T), e = [o.x - d * o.rx, o.y], sl = T < PULL ? 9 + 5 * Math.sin(T * 7) : 9 * (1 - s01((T - PULL) / 0.06)); B.band(SiL.curve([[p[0], p[1], 1], [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + sl, 1], [e[0], e[1], 1]], 24), 2.6, CeL.G, { flat: true, sheer: 0, edge: 1 }); }
        // what the loops leave as they close, and the lanterns that go up
        const z = T - B2; if (z >= 0) { if (z < 0.1) for (let j = 0; j < 3; j++) B.band(SiL.round(L.fx, L.fy - (11 + 17 * j) * k, 15 * k, 4 * k, 0, 360, { n: 40 }), 5 * (1 - z / 0.1) + 1, CeL.G, { flat: true, sheer: 0, edge: 1 }); if (z < 0.8) for (let i = 0; i < 44; i++) { const h = hash2(i, 5, 31), h2 = hash2(i, 5, 32), a = h * TAU, r = 14 * k + 80 * k * h2 * out(z / 0.5), x = L.fx + Math.cos(a) * r, y = L.fy - (8 + 38 * hash2(i, 5, 33)) * k + Math.sin(a) * r * 0.3 - 46 * z * h2 + 70 * z * z, s = (2.6 - 1.6 * h2) * (1 - z / 0.8); if (s > 0.5) B.dia(x, y, s + 0.8, s, a, CeL.G, 0.95 - 0.3 * h2); } for (let i = 0; i < 19; i++) { const h = hash2(i, 9, 21), h2 = hash2(i, 9, 22), h3 = hash2(i, 9, 23), t = z - 0.03 * (i % 5); if (t < 0) continue; const s = (4 + 7 * h3) * out(t / 0.3) * (1 - s01((t - 1.25) / 0.4)), x = L.fx + (h - 0.5) * 190 * k * out(t / 1.5) + Math.sin(T * 2.2 + i * 2) * 4 * Math.min(1, t * 2), y = L.fy - 18 * k - h2 * 36 * k - (34 + 60 * h2) * out(t / 0.4) - (40 + 46 * h3) * t; if (s > 0.8) B.lamp(x, y, s, { lit: 1, a: 0.12 * Math.sin(T * 3 + i), t: T, seed: i }); } }
      });
    },
  });
}
