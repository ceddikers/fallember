'use strict';
// THE PARTY FALLS ON THE FAR SIDE (docs/plan/71-area-4.md section 3.1, 2026-12-24). In the other areas the ember in Ash's sword carries him home and says
// something (js/ember.js). In area 4 his sister isn't in the sword any more: she's there. So she runs in, picks them all up, and jumps back down the hole
// with the lot of them on her back. And from the first time she has come out of the sword, the voice in it says nothing, in any area.
// A scene on the same stage as area 4's others (js/area4-story.js), played after every lost fight there.
// Viewer: tools/area4story.html?id=a4Carry (&act=10|11|12, &v=0..5 for what is said)

// what's said, one after the other from loss to loss. S: Simon is with them
const A4_CARRY = [
  { S: true, L: [['sister', 'Okay. That\'s enough of that.'], ['sister', 'Simon, what is in this coat?', { duelist: 'duck' }], ['duelist', 'Knives.', { hero: 'look' }, 'flustered']] },
  { S: true, L: [['sister', 'Up you come. Everybody hold on.'], ['duelist', 'Put me down. I can walk.', null, 'hurt'], ['sister', 'You really can\'t.', { duelist: 'breath' }]] },
  { S: true, L: [['sister', 'I\'ve got you, I\'ve got you.'], ['sister', 'How is the skinny one the heaviest?']] },
  { L: [['sister', 'We\'re leaving!'], ['hero', 'My sword\'s still back there.', null, 'worried'], ['sister', 'I\'ve got your sword! We\'re leaving!', { hero: 'breath' }]] },
  { L: [['sister', 'Nope. Home. All of you.'], ['sister', 'I was gone for years and nobody learned to duck?']] },
  { S: true, L: [['sister', 'Same as last time. Heavy ones first.', { duelist: 'look' }], ['duelist', 'Don\'t say it.', null, 'flustered'], ['sister', 'I didn\'t say it.']] },
];

if (typeof A4_SCENES !== 'undefined' && A4_SCENES.a4Up) {
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, FEET = 288, STOP = 398, HOLE = 452;
  A4_SCENES.a4Carry = ANIM_SCENES.a4Carry = Object.assign(Object.create(Object.getPrototypeOf(A4_SCENES.a4Up)), {
    ID: 'a4Carry', FROM: 'stand', FIRST: 1.25, FOCUS: 330, Z: 1.7, TAIL: 1.15, OTHERS: ['sister'], AT: { hero: [292, 290], sister: [-60, FEET], mage: [212, 300], duelist: [238, 270], archer: [168, 280], healer: [140, 299] }, WAIT: {},
    before(s) { const A = s && ACTS[s.act]; this.FIELD = (s && s.fellAt) || (A && A.field) || 'shore'; },
    script(s) {
      const h = s?.party?.some(p => p.kind === 'duelist'), L = A4_CARRY.filter(q => h || !q.S);
      const take = this.say != null ? A4_CARRY[this.say] : L[(Bank.story.sisCarried || 0) % L.length];
      return take.L.map(([who, text, friends, mood], i) => ({ id: 'c' + i, who, text, friends, mood }));
    },
    // she comes in at a run and is at the hole's edge by the time the second line is said
    times2() { const a = this.S[0] - 0.75, sp = 236; return { a, sp, at: x => a + (x + 60) / sp, stop: a + (STOP + 60) / sp, J: this.len - 2.15 }; },
    plan() { Object.getPrototypeOf(A4_SCENES.a4Up).plan.call(this); const L = this.LINES, T = this.times2(); if (this.S[1] < T.stop + 0.35) { const d = T.stop + 0.35 - this.S[1]; for (let i = 1; i < L.length; i++) { this.S[i] += d; this.E[i] += d; if (this.C[i] && d) this.moved = d; } this.out += d; this.len += d; this.W.sister = this.waySis(); this.CAM = this.shots(); this.K = this.acts(); } },
    waySis() { const T = this.times2(), W = [[0, -60, FEET], [T.a, -60, FEET], [T.stop, STOP, FEET], [this.len + 9, STOP, FEET]]; let d = 0; W[0].d = 0; for (let i = 1; i < W.length; i++) { d += Math.hypot(W[i][1] - W[i - 1][1], W[i][2] - W[i - 1][2]); W[i].d = d; } return W; },
    ways() { return { sister: [[-1, -60, FEET]].concat(this.waySis().slice(1).map(q => q.slice(0, 3))) }; },
    // the order she gets to them in, and so who is under whom
    pile() { return this.kinds.filter(k => k !== 'sister').sort((a, b) => this.AT[a][0] - this.AT[b][0]); },
    jump(t) { const T = this.times2(), s = t - T.J; if (s <= 0) return { x: 0, y: 0, a: 1, s: 0 }; const u = clamp(s / 0.6, 0, 1); return { x: (HOLE - STOP) * Math.min(1, u * 1.1), y: 124 * u * (1 - u), a: 1 - smooth(clamp((s - 0.56) / 0.07, 0, 1)), s }; },
    // the pile goes in after her, one on top of the other
    sunk(s, i) { return s > 0.5 ? Math.min(27 + 13 * i, (s - 0.5) * 330) : 0; },
    sway(t) {
      const d = t - this.times2().stop;
      return lerp(1.5 * Math.sin(t * 17), 4 * Math.sin(d * 3.1), smooth((d + 0.08) / 0.46));
    },
    place(k, t) {
      const T = this.times2(), J = this.jump(t);
      if (k === 'sister') { const C = this.where('sister', t), dip = J.s > 0 ? 0 : 5 * smooth(clamp((t - T.J + 0.24) / 0.18, 0, 1)); C.x += J.x; C.lift = J.y - dip * 0.4 + (C.on > 0.2 ? 2 * Math.abs(Math.sin(t * 13)) : 0); C.a = J.a; return C; }
      const L = this.pile(), i = L.indexOf(k), P = this.AT[k], g = T.at(P[0] - 8);
      if (t < g) return { x: P[0], y: P[1], dir: 1, on: 0, gone: 0 };
      // The last person travels farthest. Give them a little longer to
      // come off the ground and settle into the moving pile.
      const f = clamp((t - g) / (0.3 + i * 0.018), 0, 1);
      const S = this.where('sister', t), top = 27 + 13 * i + (S.on > 0.2 ? 2.5 * Math.abs(Math.sin(t * 13 - 0.5 - i * 0.3)) : 0), lag = clamp((t - T.stop) * 3, 0, 1), sx = S.x + J.x - 5 + (i % 2 ? 5 : -4) - 7 * (1 - lag) * (i * 0.35) + this.sway(t - 0.06 * i) * (i + 1) * 0.55, e = 1 - (1 - f) * (1 - f), y0 = FEET - P[1];
      const rise = smooth(f), arc = 14 * Math.sin(Math.PI * rise);
      return { x: lerp(P[0], sx, e), y: FEET + 0.2 + i * 0.05, dir: i % 2 ? -1 : 1, on: 0, gone: 0, lift: lerp(y0, top, rise) + arc + J.y - this.sunk(J.s, i), a: J.s ? 1 - smooth(clamp((J.s - 0.6 - 0.05 * i) / 0.07, 0, 1)) : 1 };
    },
    face() { return 1; },
    acts() { const T = this.times2(); return { sister: [[0, 'idle', 0], [T.stop - 0.02, 'skid', 0.1], [T.stop + 0.3, 'push', 0.25], [T.J - 0.26, 'land', 0.16], [T.J, 'hopA', 0.08]] }; },
    // all of them down where they fell; in the pile, folded up the same way
    sits() { return 1; },
    heroAt(t) { const C = this.place('hero', t), { p } = this.heroStand(t, { gone: 0, on: 0 }), r = { x: C.x, y: C.y - (C.lift || 0), ang: C.dir < 0 ? Math.PI : 0, p: this.heroDo(p), walking: false, ladle: null, glance: false }; if (C.a != null && C.a < 0.5) r.y = -900; return r; },
    heroDo(p) { const P = ART[artOf('hero')].poses, K = P.kneel || P.down; return K ? Object.assign({}, p, K) : p; },
    shots() {
      // Make room above Ash before his sister jumps, then follow them
      // down. With fewer passengers we can stay closer to their faces.
      const T = this.times2(), full = clamp((this.pile().length - 2) / 3, 0, 1);
      const y = 248 - 10 * full, wide = 1.72 - 0.25 * full;
      return [[0, 236, 252, 1.7], [T.a + 0.1, 232, 252, 1.7],
        [T.stop + 0.1, 398, y, 1.8 - 0.12 * full], [T.J - 0.8, 404, y, 1.84 - 0.12 * full],
        [T.J + 0.16, 422, y - 13, wide], [T.J + 0.46, 437, y - 13, wide],
        [T.J + 1.12, 442, 251, 1.68], [this.len, 442, 251, 1.68]];
    },
    hole(t) { const T = this.times2(); return smooth(clamp((t - T.stop + 0.5) / 0.4, 0, 1)) * (1 - smooth(clamp((t - T.J - 0.95) / 0.3, 0, 1))); },
    under(q, t) {
      const k = this.hole(t), w = 36; if (k <= 0) return; const h = w * 0.3;
      for (let j = -Math.ceil(h); j <= h; j++) { const u = Math.sqrt(Math.max(0, 1 - (j / h) * (j / h))), n = Math.round(w * u * k); px(q, HOLE - n, FEET + j, n * 2, 1, '#0c2a30'); const m = Math.round(n * 0.86); px(q, HOLE - m, FEET + j, m * 2, 1, j < -h * 0.3 ? '#1c5a58' : j < h * 0.35 ? '#48a898' : '#90e0c8'); if (Math.abs(j) < h * 0.5) px(q, HOLE - n * 0.5, FEET + j, n, 1, '#d8fff0'); }
    },
    over(q, t) {
      const T = this.times2(), k = this.hole(t), s0 = q.globalAlpha;
      if (k > 0) for (let i = 0; i < 6; i++) { const d = (i - 2.5) * 11, a = 0.05 + 0.04 * Math.sin(t * 1.3 + i * 2); q.globalAlpha = s0 * k * a; q.fillStyle = '#c8ffee'; q.beginPath(); q.moveTo(HOLE + d - 6, FEET); q.lineTo(HOLE + d + 6, FEET); q.lineTo(HOLE + d * 1.9 + 16, FEET - 190); q.lineTo(HOLE + d * 1.9 - 16, FEET - 190); q.fill(); }
      // the dust off her feet as she comes through, thickest where she picks somebody up
      for (let i = 0; i < 46; i++) { const x = -40 + i * 10, s = t - T.at(x), life = 0.45 + 0.3 * hash2(i, 1, 77); if (s < 0 || s > life) continue; const f = s / life; q.globalAlpha = s0 * 0.6 * (1 - f); px(q, x - 14 * f, FEET - 1 - 9 * f * hash2(i, 2, 77), 3 - 2 * f, 2, '#c8c0b0'); }
      for (const k2 of this.pile()) { const P = this.AT[k2], s = t - T.at(P[0] - 8); if (s < 0 || s > 0.4) continue; for (let i = 0; i < 9; i++) { const a = -0.3 - 2.5 * hash2(i, P[0], 5), r = 8 + 40 * Math.sqrt(s) * (0.5 + 0.5 * hash2(i, 3, P[0])); q.globalAlpha = s0 * (1 - s / 0.4); px(q, P[0] + Math.cos(a) * r, P[1] - 4 + Math.sin(a) * r * 0.6, 2, 2, i % 3 ? '#e0d8c8' : '#ffffff'); } }
      // in they go: the light stands up out of it, and then it's shut
      const s = t - T.J - 0.58; if (s > 0 && s < 0.9) { const f = s / 0.9; for (let i = 0; i < 40; i++) { const H = j => hash2(i, j, 1777), a = -Math.PI * (0.15 + 0.7 * H(1)), v = 60 + 130 * H(2), x = HOLE + Math.cos(a) * v * s + (H(3) - 0.5) * 30, y = FEET + Math.sin(a) * v * s + 190 * s * s; if (y > FEET + 4) continue; q.globalAlpha = s0 * (1 - f); px(q, x, y, 2, 3, i % 3 ? '#a8f0e0' : '#ffffff'); } if (s < 0.24) { q.globalAlpha = s0 * 0.8 * (1 - s / 0.24); px(q, HOLE - 20, FEET - 150, 40, 150, '#e8fff6'); } }
      q.globalAlpha = s0;
    },
    glows(t) { return [{ x: HOLE, y: FEET - 4, r: 110 * this.hole(t || 0) + 1, soft: 60, col: [150, 240, 215], a: 0.35 }]; },
    cuesOf() { const T = this.times2(), P = this.pile(); return [['run', T.a, 'sisGo'], ['skid', T.stop - 0.05, 'sisLand'], ['open', T.stop - 0.4, 'homeRise'], ['jump', T.J, 'sisLeap'], ['in', T.J + 0.52, 'pltIn']].concat(P.map((k, i) => ['g' + i, T.at(this.AT[k][0] - 8), 'whoosh'])); },
  });
  if (typeof CUTSCENES !== 'undefined') CUTSCENES.a4Carry = [{ pic: 'area4', desc: '', lines: A4_CARRY[2].L.map(([who, text]) => ({ who, text })) }];

  const E = typeof Ember !== 'undefined' ? Ember : null;
  if (E) {
    const out = () => !!(Bank.story && Bank.story['cut.a4Up']), f0 = E.fall, s0 = E.start;
    E.fall = function (then) {
      const s = Run.s; if (!out()) return f0.call(this, then); if (!s || areaOf(s) !== 4) return then();
      Cutscene.play('a4Carry', () => { Bank.story.sisCarried = (Bank.story.sisCarried || 0) + 1; Bank.save(); then(); });
    };
    E.start = function (then) { return out() ? then() : s0.call(this, then); };
  }
}
