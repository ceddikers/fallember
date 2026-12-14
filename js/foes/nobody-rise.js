'use strict';
// THE SECRET BOSS (plan 51): THE FALSE WIN, and form 2's hand. Rules: nobody-moves.js (Interest, nobForm2). Body and poses: nobody.js.
//
// You have won: he falls flat, the song plays, everybody poses, VICTORY comes up with what you earned. Then (on SPACE, or by himself) he gets up behind it,
// looks at the word, and jumps OUT OF THE FIGHT and onto it. It sags. His health bar drops down beside him, empty. The music dies. For the first time a hand
// comes out of a pocket (close up: nobody-hand.js). He puts one finger against the end of the bar and strolls along the top of the word with it, whistling First
// Light: the bar fills up behind him, and every letter he steps off falls in the road, one note each. Then he takes the bar by its end and turns once with it: it
// sweeps down through the screen, knocks the fallen letters away, comes round and goes flying off across the sky. He kicks off what is left of the word, turns over once in the air and comes down where he started. From here on that hand stays out.
//
// While it runs (F.nobFake) the fight stands still; F.over stays 'won' until the first letter goes, so the win is the game's own. His body is the stage's own too
// (poses, coat and all): View.posHook says where, and from the jump to the landing it is drawn on the interface's sheet instead, over the word.
// Times are seconds after the win (VIC ..) or after he starts (g.go).
const NobRise = (function () {
  const VIC = 3.2, SUM = 3.75, KEY = 4.8, AUTO = 6.1;          // the word, what you earned, the prompt, and when he starts without being asked
  const T = { up: 0.25, jump: 2.15, on: 2.62, bar: 3.2, quiet: 3.75, strip: 3.85, touch: 5.4, stripE: 6.0, walk: 5.95, walkE: 8.55, grab: 8.9, wind: 9.45, rel: 10.02, crash: 11.0, crouch: 10.85, off: 11.05, land: 11.85, title: 12.25, call: 13.3, end: 14.6 };
  const TOP = 92, H = 46, XR = 452, XL = 192, BW = XR - XL, BX = XL - 11, BY = 47;          // the band; where he gets on and off; the bar
  const WORD = 'VICTORY', JAG = [0, -2, 1, -1, 2, 0, -1, 1], NOTES = [784, 698.5, 622.3, 466.2, 698.5, 622.3, 587.3], FY = 238;
  const K = [[0, 'napE', 0], [0.5, 'napE'], [0.72, 'kipA', 0.22], [0.8, 'kipA'], [0.92, 'kipB', 0.12, 'in'], [1.04, 'kipC', 0.1, 'lin'], [1.3, 'kipD', 0.22, 'out'], [1.55, 'rsLook', 0.25], [1.95, 'rsLook'], [T.jump - 0.02, 'rsCoil', 0.16], [T.jump + 0.08, 'slHop', 0.1, 'out'], [T.on - 0.06, 'slHop'], [T.on + 0.06, 'slLand', 0.1, 'in'], [T.on + 0.16, 'slLand'], [T.on + 0.45, 'slStand', 0.26],
    [T.bar + 0.35, 'rsBar', 0.25], [T.strip + 0.2, 'rsBar'], [T.strip + 0.7, 'rsOut', 0.3], [T.touch - 0.25, 'rsOut'], [T.touch, 'rsPoint', 0.25], [T.walk, 'rsPoint'], [T.walk + 0.12, 'rsPush', 0.12], [T.walkE, 'rsPush'], [T.walkE + 0.16, 'rsPoint', 0.16], [T.grab, 'rsGrab', 0.12, 'in'], [T.grab + 0.12, 'rsGrab'], [T.wind, 'rsWind', 0.36], [T.wind + 0.02, 'rsWind'], [T.wind + 0.3, 'rsLow', 0.26, 'in'], [T.rel - 0.11, 'rsOver', 0.16, 'lin'], [T.rel, 'rsThrow', 0.1, 'lin'], [T.rel + 0.14, 'rsDown', 0.14, 'out'], [T.rel + 0.42, 'rsDown'],
    [T.crouch + 0.12, 'rsCoil3', 0.16], [T.off - 0.02, 'rsCoil3'], [T.off + 0.08, 'rsSpin', 0.1, 'out'], [T.land - 0.1, 'rsSpin'], [T.land, 'rsLand', 0.08, 'in'], [T.land + 0.55, 'rsLand'], [T.title + 0.5, 'rsRise', 0.4], [T.call - 0.1, 'rsRise'], [T.call + 0.12, 'rsCall', 0.22], [T.call + 0.3, 'rsCallB', 0.12], [T.call + 0.46, 'rsCall', 0.14], [T.call + 0.62, 'rsCallB', 0.12], [T.call + 0.9, 'rsCallB'], [T.end, 'rsOut', 0.36]];
  const BORE = [[0, 'napE', 0], [0.7, 'napE'], [0.92, 'kipA', 0.22], [1.0, 'kipA'], [1.12, 'kipB', 0.12, 'in'], [1.24, 'kipC', 0.1, 'lin'], [1.5, 'kipD', 0.22, 'out'], [1.9, 'yawn', 0.36], [2.5, 'yawn'], [2.85, 'idle', 0.3], [3.05, 'turnH', 0.2], [3.07, 'turnH0', 0.02], [3.3, 'back', 0.2], [9, 'back']];
  const cue = list => list.map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] })), KK = cue(K), BB = cue(BORE);
  { const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, ...o), hd = { pk: 0, gl: 1 };
    P.rsLook = A({ rt: -6, tip: -20, cl: 0.1 }); P.rsCoil = A({ drop: 8, ff: 7, fb: -6, rt: 16, tip: -14, cl: 0.2 }); P.rsCoil2 = A(P.rsCoil, hd, { rHx: -9, rHy: -24 }); P.rsBar = A({ tip: -12, rt: -2, cl: 0.12 });
    P.rsOut = A(hd, { rHx: -8, rHy: -21, tip: -6, cl: 0.15 }); P.rsPoint = A(hd, { rHx: 9, rHy: -41, tip: -2, ey: 1, cl: 0.15 }); P.rsPush = A(P.rsPoint, { gt: 1, lean: 0, cl: 0.3 });
    P.rsGrab = A(hd, { rHx: 10, rHy: -40, drop: 1, rt: 6, tip: -6, ey: 2, cl: 0.2 }); P.rsCoil3 = A(P.rsCoil2, { fl: 1 }); P.rsWind = A(hd, { rHx: 4, rHy: -47, drop: 3, ff: 9, fb: -9, rt: -14, tip: 2, ey: 2, cl: 0.4 });
    P.rsLow = A(hd, { rHx: 12, rHy: -24, drop: 8, ff: 12, fb: -10, rt: 22, tip: -10, ey: 2, cl: 1 }); P.rsOver = A(hd, { fl: 1, rHx: -8, rHy: -54, drop: 1, ff: 9, fb: -9, rt: -16, tip: 6, ey: 2, cl: 1.2 }); P.rsThrow = A(hd, { fl: 1, rHx: 15, rHy: -48, drop: 3, ff: 12, fb: -10, rt: 12, tip: -4, ey: 2, cl: 1.3 }); P.rsDown = A(hd, { fl: 1, rHx: 17, rHy: -33, drop: 5, ff: 13, fb: -11, rt: 18, tip: -10, ey: 2, cl: 1.2 });
    P.rsSpin = A(hd, { ff: 7, ffy: 14, fb: -2, fby: 13, drop: 2, rt: 14, tip: 4, cl: 1.4, ey: 1, rHx: -13, rHy: -30 }); P.rsLand = A(hd, { ff: 13, fb: -12, fby: 2, drop: 9, rt: 24, tip: 2, ey: 1, cl: 1.2, rHx: -14, rHy: -23 });
    P.rsRise = A(hd, { rHx: -9, rHy: -20, tip: 4, ey: 2, cl: 0.35 }); P.rsCall = A(hd, { rHx: 12, rHy: -34, tip: 2, ey: 2, cl: 0.25 }); P.rsCallB = A(hd, { rHx: 10, rHy: -37, tip: 4, ey: 2, cl: 0.25 }); }
  const live = () => { const F = typeof View !== 'undefined' && View.F; return F && F.nobFake && F.nobFake.show && !F.nobFake.two && !F.nobFake.three && !F.nobFake.fin ? F.nobFake : null; }, since = (g, t) => (g.go == null ? -1 : t - g.go), him = v => v.u.side === 'enemy' && v.art === ART.nobody;
  const onSheet = s => s >= T.jump && s < T.land, fillAt = s => clamp((s - T.walk) / (T.walkE - T.walk), 0, 1);

  // ------------------------------------------------ the word: where its letters are, how it sags under him, and how each falls
  function word() {
    if (word.o) return word.o;
    const n = 4, T0 = bigText(WORD, n, CREAM, { outline: INK }), L = lettersOf(WORD, FONT_E, 1), x0 = AW / 2 - T0.tw / 2;
    const o = L.out.map(([, gx], j) => { const im = bigText(WORD[j], n, CREAM, { outline: INK }), x = x0 + gx * n; return { x, w: im.tw, im, y: 99 + JAG[j], t: T.walk + (XR - (x + im.tw / 2 - 2)) / (XR - XL) * (T.walkE - T.walk) }; });
    return (word.o = o);
  }
  const heX = s => lerp(XR, XL, fillAt(s));
  const sagAt = (s, x) => { if (s < T.on) return 0; if (s > T.off) return 5 * Math.exp(-8 * (s - T.off)) * Math.cos((s - T.off) * 30); const q = s - T.on; const j = k => (s > k ? 4 * Math.exp(-7 * (s - k)) * Math.cos((s - k) * 24) : 0); return (5 + 9 * Math.exp(-5 * q) * Math.cos(q * 17) + j(T.grab) + 2 * j(T.rel)) * Math.max(0, 1 - Math.abs(x - heX(s)) / 330); };
  const hitOf = l => Math.sqrt(2 * (FY - 28 - l.y) / 820);
  // when his bar, coming round, gets to what lies at x, y
  const hitBy = (x, y, j) => T.wind + (T.rel - T.wind) * ((Math.atan2(y - 66, x - XL) + 0.16) / (SW + 0.22)) ** (1 / 1.7) + 0.004 * j;
  // a letter after he has stepped off it: down, one bounce, and lying a little crooked; knocked off the screen by his bar
  function fallen(l, j, s) {
    const q = s - l.t; if (q < 0) return null;
    const D = hitOf(l), fl = FY - 28 + (j * 8) % 19, dir = j % 2 ? 1 : -1, b = q - D; let x = l.x + (dir * 2 + (430 - l.x) * 0.13) * easeOut(Math.min(1, q / D)), y, a;
    if (b < 0) { y = l.y + 410 * q * q; a = dir * 0.6 * (q / D); } else { const k = Math.min(1, b / 0.34); y = fl - 60 * k * (1 - k); a = dir * lerp(0.6, 0.22, k); }
    const w = s - hitBy(x, y + 14, j); if (w > 0) { x -= (620 + 70 * ((j * 3) % 5)) * w; y += (60 - 55 * ((j * 2) % 4)) * w + 260 * w * w; a -= w * (9 + (j * 3) % 5); }
    return { x, y, a };
  }

  // when the win counts from: VIC after this he has been flat on the road for half a second
  const flat = (v, t0, t) => (v.fallT !== null && v.fallFromT === v.fallT && v.fallShownT != null ? v.fallShownT - 0.75 : v.fallT !== null ? t : t0);

  // ------------------------------------------------ one step of it (called for fightUpdate)
  const CUES = [[T.up, 'nobLook'], [0.72, 'nobCloth'], [1.04, 'nobLand'], [T.jump, 'nobCloth'], [T.on, 'nobBand'], [T.bar + 0.16, 'nobBarIn'], [T.quiet, 'nobDies'], [T.strip + 0.1, 'nobCloth'], [T.strip + 0.62, 'nobWet'], [T.touch, 'nobTouch'], [T.walk, 'nobFill'], [T.grab, 'nobGrab'], [T.wind - 0.3, 'nobPullBar'], [T.wind + 0.06, 'nobSwing'], [T.wind + 0.21, 'nobBat'], [T.rel + 0.2, 'nobAway'], [T.crash, 'nobCrash'], [T.off, 'nobBandBreak'], [T.off + 0.05, 'nobCloth'], [T.land, 'nobQuake'], [T.title, 'nobTitle'], [T.call + 0.12, 'nobCloth']];
  function step(F, g) {
    const u = nobOf(F), v = View.of(u); if (!v) { nobForm2(F); return; } if (g.go == null) g.t0 = flat(v, g.t0, F.t); const q = F.t - g.t0;
    if (Math.floor(F.t * 60) % 4 === 0) NobHand.next(); if (g.go == null) { if ((g.ask || q >= AUTO) && q >= KEY) { g.go = F.t; g.c = g.l = g.a = 0; u.down = false; u.hp = 1; v.fallT = null; v.alpha = 1; } return; }
    const s = F.t - g.go, W = word(), n = W.length; while (g.c < CUES.length && s >= CUES[g.c][0]) Sfx.play(CUES[g.c++][1]);
    if (s >= W[n - 1].t && F.over) { F.over = null; App.overAt = 0; View.overSeen = null; View.wonT = undefined; }
    while (g.l < n && s >= W[n - 1 - g.l].t) { const l = W[n - 1 - g.l]; Sfx.play('nobNote' + g.l); Sfx.play('nobClunk', hitOf(l)); g.l++; }
    const puff = (k, d1) => { for (const d of [1, -1]) Fx.dust({ x: v.x, y: u.y, dir: d, n: k, t0: F.t + (d1 || 0) }); };
    if (s >= 1.04 && g.a < 1) { g.a = 1; puff(5); } if (s >= T.jump && g.a < 2) { g.a = 2; puff(7); }
    if (s >= T.land && g.a < 3) { g.a = 3; Fx.kind('nobCrack', { x: u.x, y: u.y + 1, r: 84, n: 6, seed: 4, t0: F.t, life: 2.4 }); for (let j = 0; j < 5; j++) for (const d of [1, -1]) Fx.dust({ x: u.x + d * (8 + 20 * j), y: u.y + 3 * Math.sin(j * 2), dir: d, n: 6, t0: F.t + 0.03 * j }); View.shake = { t0: F.t, amp: 10, down: true, len: 0.45 }; }
    if (s >= T.wind + 0.21 && !g.bt) { g.bt = 1; View.shake = { t0: F.t, amp: 6, len: 0.25 }; }
    if (s >= T.crash && !g.cr) { g.cr = 1; View.shake = { t0: F.t, amp: 4, down: true, len: 0.3 }; }
    if (s >= T.walk) u.hp = Math.max(1, Math.round(u.hpMax * fillAt(s))); v.hpLag = u.hp;
    if (s >= T.end) nobForm2(F);
  }

  // ------------------------------------------------ his body: where it is, and in what pose
  const toStage = (x, y) => { const c = View.camNow || { x: AW / 2, y: AH / 2, z: 1 }; return { x: (x - AW / 2) / c.z + c.x, y: (y - AH / 2) / c.z + c.y }; };
  const arc = (k, y0, y1, h) => lerp(y0, y1, k) - 4 * h * k * (1 - k);
  function where(v, g, t) {
    const s = since(g, t), u = v.u; if (!onSheet(s)) return null; v.gT = t;          // (no dust off the road for steps he takes up there)
    const on = toStage(heX(s), TOP + 1 + sagAt(s, heX(s))); let x = on.x, y = on.y;
    if (s < T.on) { const k = (s - T.jump) / (T.on - T.jump); x = lerp(u.x, on.x, k); y = arc(k, u.y, on.y, 34); } else if (s >= T.off) { const k = (s - T.off) / (T.land - T.off); x = lerp(on.x, u.x, k); y = arc(k, toStage(0, TOP + 1).y, u.y, 46); }
    return { x: Math.round(x), y: u.y, up: Math.round(u.y - y) };
  }
  function pose(v, p, t) {
    const g = live(); if (g) {
      const s = since(g, t), q = t - g.t0;
      if (s < 0) { if (q > 3.9) { p.ey = 1; p.ffy = (p.ffy || 0) + 3 * Math.abs(Math.sin((q - 3.9) * 5.2)) * smooth(clamp((q - 3.9) / 0.4, 0, 1)); } g.from = Object.assign({}, p); return; }          // lying there, a boot going to your victory song
      const w = smooth(clamp(s / 0.45, 0, 1)), P = poseAt(KK, NOB_POSES, 'napE', s); Object.assign(p, w < 1 && g.from ? poseMix(g.from, P, w) : P); if (s > 0.86 && s < 1.04) p.air = 8 * Math.sin((s - 0.86) / 0.18 * Math.PI); return;
    }
    const b = View.F && View.F.nobBored; if (b) { b.t0 = flat(v, b.t0, t); const s = t - b.t0 - VIC - 1.2; if (s <= 0) b.from = Object.assign({}, p); else { const w = smooth(clamp(s / 0.45, 0, 1)), P = poseAt(BB, NOB_POSES, 'napE', s); Object.assign(p, w < 1 && b.from ? poseMix(b.from, P, w) : P); if (s > 1.06 && s < 1.24) p.air = 8 * Math.sin((s - 1.06) / 0.18 * Math.PI); } }
  }
  // one hand out, from here on: it hangs by the coat, the shine on the fingers (in every pose that would have had it in the pocket)
  function hand(v, p) { if (KITS[v.u.kind].form >= 3 && p.pl > 0.02) { const q = nobRig(p).B(6.6, 1.6), k = p.pl, o = p.drop - p.air; p.lHx = lerp(p.lHx, q.x, k); p.lHy = lerp(p.lHy, Math.min(q.y, -5) - o, k); p.pl = 0; } if (!(KITS[v.u.kind].form >= 2) || !(p.pk > 0.02) || p.gr > 0.4) return; const q = nobRig(p).B(-7.6, 2.2), k = p.pk, o = p.drop - p.air; p.rHx = lerp(p.rHx, q.x, k); p.rHy = lerp(p.rHy, Math.min(q.y, -5) - o, k); p.gl = Math.max(p.gl, k); p.pk = 0; }
  // his own walk off, when you bored him
  const boredAt = (v, t) => { const b = View.F && View.F.nobBored, s = b ? t - b.t0 - VIC - 4.5 : -1; return s > 0 ? { x: Math.round(v.u.x + 62 * s), y: v.u.y, up: 0 } : null; };

  // ------------------------------------------------ all of it that is drawn on the interface's sheet
  const oil = i => ['#58e8b4', '#f080c8', '#6a8cf8'][((i % 3) + 3) % 3];
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  // how interested he is: five eyes, shut, half open or open
  const EYE = [['w.........w', '.ww.....ww.', '...wwwww...'], ['.wwwwwwwww.', 'w.wwkgkww.w', '...wwwww...'], ['...wwwww...', '.wwwkkkwww.', 'wwwwkgkwwww', '.wwwkkkwww.', '...wwwww...']], EYW = 13 * 5 - 2;
  function eyes(g, x, y, N, t) {
    const v = N ? N.v : 0, last = Math.max(0, Math.ceil(v) - 1 + (N && N.d < 0 ? 1 : 0));
    for (let i = 0; i < NOB_EYES; i++) { const o = clamp(v - i, 0, 1), k = o < 0.25 ? 0 : o < 0.75 ? 1 : 2, X = Math.round(x) + i * 13, Y = Math.round(y) - (k === 2 ? 2 : 1), fresh = N && t - N.t < 0.5 && i === last && Math.floor(t * 16) % 2, C = { w: fresh ? '#ffffff' : k ? '#e4e0ee' : '#6c7088', k: '#0a0607', g: '#58e8b4' };
      R(g, '#0a0607', X - 1, y - 3, 13, 7); R(g, '#0a0607', X + 1, y - 4, 9, 9); EYE[k].forEach((r, q) => { for (let a = 0; a < 11; a++) if (C[r[a]]) R(g, C[r[a]], X + a, Y + q, 1, 1); }); }
  }
  let bandC = null;
  function bandArt() { if (bandC) return bandC; bandC = document.createElement('canvas'); bandC.width = AW + 60; bandC.height = 52; const g = bandC.getContext('2d'); slab(g, 0, 0, AW + 60, H, 16, 'rgba(10,6,7,0.92)'); R(g, HY.hot[1], 0, H, AW + 60, 1); return bandC; }
  const SW = 5.5;          // how far round he has turned it when he lets go (radians; it passes straight down at 1.6 and comes up over his head)
  // the whole of it, its left end of red at BX, BY on g
  function barArt(g, x, y, s, N, t) {
    const fx = Math.round(x + BW * (1 - fillAt(s))), fl = s - T.grab;
    slab(g, x - 16, y - 15, BW + 34, 32, 9, 'rgba(14,10,11,0.94)'); R(g, HY.hot[3], x - 7, y - 15, BW + 22, 1); small(g, '???', x, y - 6, { color: CREAM, edge: 'line', track: 1 }); eyes(g, x + BW - EYW, y - 8, N, t);
    R(g, '#0a0607', x - 1, y - 1, BW + 2, 9); R(g, '#1a1214', x, y, BW, 7); R(g, '#2a1e20', x, y, BW, 1);
    for (let i = fx; i < x + BW; i++) { const w = i - fx + 5 * Math.sin(i * 0.4 + t * 9), wet = (s < T.walkE + 0.25 && w < 46) || (fl > 0 && i - x < Math.min(44, fl * 300) + 5 * Math.sin(i * 0.3 + t * 8));
      if (wet) { const c = oil(Math.floor((i * 0.5 + t * 26) / 9)); R(g, '#0d0d14', i, y, 1, 7); R(g, c, i, y + 3 + 2 * Math.sin(i * 0.22 + t * 8), 1, 2); R(g, c, i, y, 1, 1); } else { R(g, '#d24a38', i, y, 1, 7); R(g, '#f09a78', i, y, 1, 1); R(g, '#82241c', i, y + 6, 1, 1); } }
    if (s >= T.touch && s < T.walkE + 0.1) R(g, '#ffffff', fx - 1, y - 2, 2, 11);
  }
  // how far round he has swung it: held by its end it points back (0); lifted a little as he winds up; then down, through the screen, round and up
  const swing = s => (s < T.grab + 0.1 ? 0 : s < T.wind ? -0.22 * smooth((s - T.grab - 0.1) / (T.wind - T.grab - 0.1)) : s < T.rel ? lerp(-0.22, SW, ((s - T.wind) / (T.rel - T.wind)) ** 1.7) : SW + 11 * (s - T.rel));
  let barC = null;
  function bar(g, s, N, t, v) {
    const inn = s - T.bar; if (inn < 0 || s > T.rel + 1) return;
    if (s < T.grab) { const drop = inn < 0.16 ? lerp(-70, 0, (inn / 0.16) ** 2) : -7 * Math.exp(-9 * (inn - 0.16)) * Math.abs(Math.sin((inn - 0.16) * 18)); barArt(g, BX, Math.round(BY + drop), s, N, t); return; }
    if (!barC) { barC = document.createElement('canvas'); barC.width = BW + 60; barC.height = 48; } const b = barC.getContext('2d'); b.clearRect(0, 0, barC.width, 48); barArt(b, 24, 22, s, N, t);
    const at = q => { const p = v.p || {}, r0 = Math.min(q, T.rel), d = v.flip ? 1 : -1; if (q < T.rel) return { x: heX(r0) + d * ((p.rHx == null ? 10 : p.rHx) + 1), y: TOP + sagAt(r0, heX(r0)) + (p.rHy || -40) + (p.drop || 0), k: 1 }; if (!v.nobRel || v.nobRel.F !== View.F) { const h = at(T.rel - 0.001); v.nobRel = { F: View.F, x: h.x + Math.cos(SW) * BW / 2, y: h.y + Math.sin(SW) * BW / 2 }; } const z = q - T.rel; return { x: v.nobRel.x + 560 * z, y: v.nobRel.y + 330 * z - 200 * z * z, k: 1 - 0.5 * Math.min(1, z / 0.8) }; };
    // (held: about his hand. Let go: about its own middle, smaller the further away it gets)
    const one = (q, al) => { const p = at(q); g.save(); g.globalAlpha = al; g.translate(Math.round(p.x), Math.round(p.y)); g.rotate(swing(q)); if (q >= T.rel) { g.scale(p.k, p.k); g.drawImage(barC, -24 - BW / 2, -26); } else g.drawImage(barC, -24, -26); g.restore(); };
    if (s > T.wind) for (let i = 6; i > 0; i--) if (s - i * 0.011 > T.wind) one(s - i * 0.011, 0.4 - i * 0.06); one(s, 1);
  }
  // the band: whole and sagging, or (he has kicked off) down in the road in pieces, and blown away when he lands
  function drawBand(g, s, age) {
    const B = bandArt(), f = s - T.off;
    if (f < 0) { const k = Math.round((AW + 60) * easeOut(clamp(age / 0.14, 0, 1))); for (let x = 0; x < k; x += 6) g.drawImage(B, x, 0, 6, 52, x - 30, TOP + Math.round(sagAt(s, x - 27)), 6, 52); return; }
    const n = 9, w = (AW + 60) / n, bl = s - T.land;
    for (let i = 0; i < n; i++) { const h = hash2(i, 7, 3), c = i * w - 30 + w / 2, z = Math.max(0, f - 0.02 - Math.abs(c - XL) / 1500), fl = 190 + 24 * h, D = Math.sqrt((fl - TOP) / 500), k = Math.min(1, Math.max(0, z - D) / 0.22); let X = c, y = z < D ? TOP + 500 * z * z : fl - 36 * k * (1 - k), a = (h - 0.5) * 2.2 * (z < D ? z : D * lerp(1, 0.4, k)), al = 1;
      if (bl > 0) { X += (c < 300 ? -1 : 1) * (200 * bl + 500 * bl * bl); y -= 70 * bl; a += (h - 0.5) * 9 * bl; al = clamp(1 - (bl - 0.25) / 0.35, 0, 1); } if (al <= 0) continue;
      g.save(); g.globalAlpha = al; g.translate(Math.round(X), Math.round(y + 23)); g.rotate(a); g.drawImage(B, i * w, 0, w, 52, -w / 2, -23, w, 52); g.restore(); }
  }
  function drawLetters(g, s, age) {
    word().forEach((l, j) => {
      const o = s >= 0 ? fallen(l, j, s) : null;
      if (!o) { const k = clamp((age - j * 0.028) / 0.13, 0, 1); if (k > 0) drawT(g, l.im, l.x, l.y - (1 - easeOut(k)) * 12 + sagAt(s, l.x + l.w / 2) + (s > T.on && s < T.on + 0.5 ? 3 * Math.sin((s - T.on) * 40 + j) * Math.exp(-7 * (s - T.on)) : 0)); return; }
      if (o.x < -60) return; const im = l.im.c; if (o.y > FY - 60) R(g, 'rgba(6,3,12,0.4)', o.x, FY + (j * 8) % 19, l.w, 2);
      g.save(); g.translate(Math.round(o.x + l.w / 2), Math.round(o.y + 14)); g.rotate(o.a); g.drawImage(im, Math.round(-im.width / 2), Math.round(-im.height / 2)); g.restore();
    });
  }
  // CLOSE UP. The end of his empty bar, and his hand: in from the right, the ink runs out of the sleeve and into one finger, the finger touches the bar, and it lights
  function drawStrip(g, z, t) {
    const L = T.stripE - T.strip, hit = T.touch - T.strip; if (z <= 0 || z >= L) return; const o = easeOut(clamp(z / 0.18, 0, 1)) * (1 - smooth(clamp((z - L + 0.2) / 0.2, 0, 1))), h = Math.round(160 * o), my = 236, y = my - Math.round(h / 2); if (h < 3) return;
    g.save(); g.beginPath(); g.moveTo(-60, y + 9); g.lineTo(AW + 60, y - 9); g.lineTo(AW + 60, y + h - 9); g.lineTo(-60, y + h + 9); g.closePath(); g.clip(); R(g, '#54467c', -60, y - 12, AW + 120, h + 24); for (const [c, k] of [['#453966', 0.3], ['#352c50', 0.16]]) { R(g, c, -60, y - 12, AW + 120, Math.round(h * k) + 12); R(g, c, -60, y + h - Math.round(h * k), AW + 120, Math.round(h * k) + 12); }
    for (let i = 0; i < 18; i++) { const r = hash2(i, 3, 9), X = (hash2(i, 5, 2) * 860 + z * (160 + 260 * r)) % 860 - 110; R(g, '#63548e', AW - X, 162 + 140 * hash2(i, 8, 4), Math.round(40 + 80 * r), 1); }
    // the bar, as big as the hand
    const tx = 206, ty = 208, q = z - hit, kick = q > 0 ? 5 * Math.exp(-9 * q) * Math.cos(q * 40) : 0, bx = tx - kick, by = ty - 22; R(g, '#0a0607', -60, by - 6, bx + 66, 56); R(g, '#ff8a3c', -60, by - 8, bx + 62, 2); R(g, '#0a0607', -60, by, bx + 60, 44); R(g, '#1a1214', -60, by + 4, bx + 56, 36); R(g, '#2e2224', -60, by + 4, bx + 56, 5);
    if (q > 0) { const w = 230 * easeOut(clamp(q / 0.55, 0, 1)), x1 = bx - 4; for (let i = 0; i < w; i++) { const X = Math.round(x1 - i), sh = Math.sin(i * 0.07 - t * 11), f = w - i, d = 3 + 2.5 * Math.sin(i * 0.11 + t * 9); if (f < 40 + 10 * sh) { const c = oil(Math.floor((i * 0.5 - t * 60) / 22)); R(g, '#0d0d14', X, by + 4, 1, 36); R(g, c, X, by + 20 + 9 * sh, 1, Math.round(d)); R(g, c, X, by + 4, 1, 2); if (f < 3) R(g, '#ffffff', X, by + 4, 1, 36); } else { R(g, '#d24a38', X, by + 4, 1, 36); R(g, '#f09a78', X, by + 4, 1, 6); R(g, '#82241c', X, by + 32, 1, 8); } } }
    // the hand: it slides in and slows, gathers itself, and leans on the bar
    const inn = 1 - Math.pow(1 - clamp((z - 0.08) / 0.75, 0, 1), 3), back = smooth(clamp((z - hit + 0.42) / 0.24, 0, 1)) * (1 - smooth(clamp((z - hit + 0.16) / 0.16, 0, 1))), push = q > 0 ? 3 * Math.exp(-6 * q) : 0;
    const hx = Math.round(lerp(400, 16, inn) * (1 - smooth(clamp((z - hit + 0.16) / 0.16, 0, 1))) + 16 * back - push - Math.max(0, q) * 3), hy = Math.round(1.6 * Math.sin(z * 3.2)) + ty - 22, P = NobHand.at((z - 0.4) / (hit - 0.45 - 0.2));
    g.save(); g.translate(tx + 342 + hx, hy); g.scale(-1, 1); g.drawImage(P, -130, 0); g.restore();
    if (q > 0 && q < 0.12) R(g, `rgba(255,255,255,${(0.5 * (1 - q / 0.12)).toFixed(2)})`, -60, y - 12, AW + 120, h + 24);
    g.restore();
    for (const yy of [y, y + h]) for (let x = 0; x < AW; x += 4) R(g, (x + Math.floor(z * 160)) % 90 < 12 ? oil(Math.floor(x / 30)) : '#f4f2f6', x, yy + 7 - 14 * x / AW, 4, 1);
  }
  function drawTitle(g, c, word = 'ONE HAND') {
    if (c <= 0 || c >= 1.75) return; const o = 1 - clamp((c - 1.5) / 0.25, 0, 1), W = bigText(word, 4, CREAM, { outline: INK }), y = 78, w = Math.round(AW * easeOut(clamp(c / 0.25, 0, 1))); g.save(); g.globalAlpha = o; slab(g, -30, y, AW + 60, 44, 16, 'rgba(8,6,14,0.9)');
    for (let x = 0; x < w; x += 3) { const k = oil(Math.floor((x + c * 120) / 40)); R(g, k, x, y + 44, 3, 1); R(g, k, AW - x, y - 1, 3, 1); } popWord(g, word, AW / 2 - W.tw / 2, y + 8, 4, c, CREAM, null, { outline: INK }); g.restore();
  }
  function draw(t) {
    const F = View.F, gk = live(), g = UI.g; if (!gk) { tag(t); return; } const q = t - gk.t0, s = since(gk, t), v = View.of(nobOf(F)); if (q < VIC || !v) return; const age = q - VIC;
    const dim = s < 0 ? 0 : smooth(clamp((s - T.quiet) / 0.3, 0, 1)) * (1 - smooth(clamp((s - T.off) / 0.3, 0, 1))); if (dim > 0) R(g, `rgba(8,5,16,${(0.5 * dim).toFixed(3)})`, -60, -60, AW + 120, AH + 120);
    drawBand(g, s, age); drawLetters(g, s, age);
    // what you earned (it is yours, whatever happens now)
    const sum = clamp((q - SUM) / 0.9, 0, 1), so = s < 0 ? 1 : 1 - clamp((s - T.quiet) / 0.25, 0, 1);
    if (sum > 0 && so > 0) { g.save(); g.globalAlpha = so; const y = 154 + Math.round(sagAt(s, AW / 2)); small(g, 'XP  +' + Math.round(NOB_PAY.xp * easeOut(sum)), AW / 2 - 14, y, { font: 'M', n: 1, color: HY.cream, edge: 'line', align: 'right' }); small(g, 'GOLD  +' + Math.round(NOB_PAY.gold * easeOut(sum)), AW / 2 + 14, y, { font: 'M', n: 1, color: '#ffc062', edge: 'line' }); if (q >= KEY && s < 0.3) uiKeys([['SPACE', 'continue']], AW / 2, 176); g.restore(); }
    if (s < 0) return; bar(g, s, F.nob, t, v);
    if (onSheet(s) && v.st.w) {
      const p = View.toUI(v.x, v.y + (v.lift || 0)), turn = s > T.off ? -360 * smooth(clamp((s - T.off - 0.05) / (T.land - T.off - 0.15), 0, 1)) : 0; sprDraw(g, v.st, p.x, p.y, { flip: v.flip, roll: turn * D2R, piv: 24 });
    }
    // the one finger on the end of the bar: what runs off it
    if (s >= T.stripE - 0.1 && s < T.walkE + 0.1) { const fx = BX + BW * (1 - fillAt(s)); g.save(); for (let i = 0; i < 9; i++) { const c = t * 1.5 + i / 9, z = c % 1, h = hash2(i, Math.floor(c), 5); g.globalAlpha = 1 - z; R(g, z < 0.3 ? '#ffffff' : oil(i), fx + 2 + 26 * z * (0.4 + h), BY + 8 + 34 * z * z + 5 * h, z < 0.5 ? 2 : 1, 2); } g.restore(); }
    drawStrip(g, s - T.strip, t); drawTitle(g, s - T.title);
  }
  // a word or two over the eyes as they open or shut: what did it
  const WHY = { stop: 'STOPPED HIM', back: 'ALL BLOCKED', ate: 'HIT BY ALL OF IT', calm: 'NO ATTACKS', big: 'ULTIMATE', again: 'SAME MOVE', new: 'NEW MOVE', clean: 'ALL PERFECT', left: 'YOU SWAPPED THEM OUT' };
  // the eyes in the fight itself: top left, big, always in the same place (over his head, the party's health covered them half the time); under them what they are, or what just opened or shut one
  function tag(t) {
    const F = View.F; if (!F || F.over || App.noHud || !F.units) return; const u = nobOf(F), v = u && View.of(u); if (!v || u.down || v.alpha <= 0 || !v.tag || (F.intro && t < F.intro.end)) return;
    if (Math.max(HeroFx.cut(t), View.slowK(t), View.sceneHide ? View.sceneHide(F, t) : 0) > 0) return;
    const g = UI.g, N = F.nob, W = N && N.why, a = W ? t - W.t : -1, on = a >= 0 && a < 1.8, x = 10, y = 26; slab(g, x - 14, y - 10, EYW * 2 + 28, 32, 8, 'rgba(14,10,11,0.82)'); R(g, HY.hot[3], x - 6, y - 10, EYW * 2 + 20, 1);
    g.save(); g.translate(x, y); g.scale(2, 2); eyes(g, 0, 0, N, t); g.restore();
    small(g, on ? W.L.map(k => WHY[k]).join(' + ') : 'INTEREST', x, y + 13, { color: !on ? '#8f8aa4' : W.n > 0 ? '#9cfad8' : '#f0a088', edge: 'line', track: 1 }); Tips.add(x - 6, y - 10, EYW * 2 + 20, 32, 'Interest', 'How interested he is in you.');
  }

  if (typeof View !== 'undefined') {
    const s0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) { pose(v, p, t); if (s0) s0.call(this, v, p, t, a); const g = live(); if (g || (View.F && View.F.nobBored)) v.alpha = g && onSheet(since(g, t)) ? 0 : 1; hand(v, p); };          // (he never fades away: he is only lying there)
    const c0 = View.camTarget; View.camTarget = function (t) { const g = live(); return g && since(g, t) < T.call ? { x: AW / 2, y: AH / 2, z: 1 } : c0.call(this, t); };
    const hook = () => {
      if (!(View.posHook && View.posHook.nobR)) {
        const h0 = View.posHook, h = function (v, t) {
          const r = h0 ? h0.call(this, v, t) : null; if (r) return r; const g = live(); if (him(v)) return g ? where(v, g, t) : boredAt(v, t);
          // his landing throws everybody back a step
          const s = g ? since(g, t) - T.land : -1; return s > 0 && s < 1.3 && v.u.side === 'hero' && !v.u.down ? { x: v.x - Math.round(13 * easeOut(clamp(s / 0.2, 0, 1)) * (1 - smooth(clamp((s - 0.5) / 0.8, 0, 1)))), y: v.y, up: 0 } : null;
        }; if (h0) for (const k in h0) h[k] = h0[k]; h.nobR = true; View.posHook = h;
      }
      if (!(View.sceneHide && View.sceneHide.nobR)) { const a0 = View.sceneHide, f = function (F, t) { const g = F && F.nobFake; if (g && g.show) return 1; const e = F && F.nobEndT; return Math.max(e != null ? 1 - smooth(clamp((t - e) / 0.4, 0, 1)) : 0, a0 ? a0.call(this, F, t) : 0); }; f.nobR = true; View.sceneHide = f; }
    };
    const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; };
    const on0 = View.on; View.on = function (e) { const r = on0.call(this, e); if (e.type === 'nobForm') { this.F.nobEndT = e.t; this.of(e.unit).hpLag = e.unit.hp; } if (e.type === 'nobMood') Sfx.play(e.up ? 'nobEye' : 'nobEyeShut'); return r; };
    const d0 = HeroFx.drawUI; HeroFx.drawUI = function (t) { const r = d0.apply(this, arguments); draw(t); return r; };
    const late = () => {
      hook();
      if (typeof gamePress === 'function') { const p0 = gamePress; gamePress = function (key) { const g = App.F && App.F.nobFake; if (g) { if (key === 'act' && App.F.t - g.t0 > KEY) g.ask = true; return; } return p0.apply(this, arguments); }; }
      if (typeof Music !== 'undefined') { const k0 = Music.pick; Music.pick = function () { const g = App.screen === 'fight' && App.F && App.F.nobFake; if (!g || g.fin || g.go == null) return k0.call(this);
        // (plan 51, step 8) each new song starts inside the scene before its form: 2 and 3 as their title comes up, 4 as the wing snaps open (its first eight
        // seconds last until his health is back). Before that the old one stops: at the toy running down, or the moment he catches the blow
        const s = App.F.t - g.go, B = typeof NobBoth !== 'undefined' && NobBoth.T, N = g.three && typeof NobTurn !== 'undefined' && nobOf(App.F).turn;
        if (g.three) return N && App.F.t - N.t0 >= NobTurn.T.open - 0.05 ? 'boss-nobody-4' : null; if (g.two) return s < (B ? B.title : 8.3) ? null : 'boss-nobody-3';
        return s < T.quiet ? k0.call(this) : s < T.title ? null : 'boss-nobody-2'; }; }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', late); else setTimeout(late, 0);
  }
  Object.assign(SOUNDS, {
    nobBand(S, t) { S.thump(t, { f0: 120, f1: 52, dur: 0.26, gain: 0.4 }); for (const [d, f] of [[0.02, 410], [0.09, 330], [0.18, 372]]) S.tone(t + d, 0.16, { type: 'triangle', f0: f, f1: f * 0.8, gain: 0.06, attack: 0.004 }); },
    nobBarIn(S, t) { S.burst(t, { dur: 0.05, f: 1500, q: 2, gain: 0.25 }); S.thump(t, { f0: 190, f1: 90, dur: 0.12, gain: 0.25 }); S.burst(t + 0.14, { dur: 0.03, f: 1800, q: 3, gain: 0.1 }); },
    // the victory song, like a toy running down
    nobDies(S, t) { let d = 0; [622, 784, 932, 1244, 932, 784, 622, 466].forEach((f, i) => { const k = 1 - i * 0.07; S.tone(t + d, 0.28, { type: 'triangle', f0: f * k, f1: f * k * (0.97 - i * 0.03), gain: 0.07 * (1 - i / 10), attack: 0.004 }); d += 0.07 + i * 0.022; }); S.tone(t, 1.3, { type: 'sawtooth', f0: 110, f1: 30, gain: 0.05, attack: 0.02 }); },
    nobWet(S, t) { for (const [d, f] of [[0, 210], [0.12, 330], [0.22, 270], [0.36, 520], [0.5, 800]]) S.tone(t + d, 0.16, { type: 'sine', f0: f, f1: f * 1.8, gain: 0.07, attack: 0.01 }); },
    nobTouch(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 1244, f1: 1240, gain: 0.09, attack: 0.002 }); S.tone(t, 0.5, { type: 'sine', f0: 2489, f1: 2480, gain: 0.04, attack: 0.002 }); S.burst(t, { dur: 0.02, f: 3000, q: 2, gain: 0.12 }); },
    nobFill(S, t) { S.tone(t, 2.6, { type: 'sine', f0: 150, f1: 620, gain: 0.07, attack: 0.3 }); S.swish(t, { dur: 2.6, f0: 300, fp: 2400, f1: 2600, q: 2, gain: 0.05, peak: 0.95, pan: 0 }); },
    nobClunk(S, t) { S.burst(t, { dur: 0.05, f: 760, q: 1.6, gain: 0.26 }); S.thump(t, { f0: 150, f1: 70, dur: 0.14, gain: 0.26 }); S.burst(t + 0.34, { dur: 0.03, f: 900, q: 2, gain: 0.1 }); },
    nobGrab(S, t) { S.burst(t, { dur: 0.04, f: 1300, f1: 500, q: 1.4, gain: 0.35 }); S.thump(t, { f0: 180, f1: 80, dur: 0.12, gain: 0.3 }); S.tone(t, 0.5, { type: 'triangle', f0: 311, f1: 305, gain: 0.06, attack: 0.002 }); },
    nobPullBar(S, t) { S.tone(t, 0.3, { type: 'sawtooth', f0: 92, f1: 70, gain: 0.04, attack: 0.05 }); S.swish(t, { dur: 0.3, f0: 260, fp: 600, f1: 500, q: 1.5, gain: 0.1, peak: 0.6, pan: -0.1 }); },
    nobSwing(S, t) { S.swish(t, { dur: 0.36, f0: 180, fp: 2100, f1: 900, q: 0.7, gain: 0.45, peak: 0.72, pan: -0.3 }); S.thump(t + 0.24, { f0: 110, f1: 40, dur: 0.2, gain: 0.3 }); },
    nobBat(S, t) { for (let i = 0; i < 7; i++) { S.burst(t + i * 0.014, { dur: 0.05, f: 700 + 170 * ((i * 3) % 5), q: 1.6, gain: 0.24 }); } S.thump(t, { f0: 160, f1: 50, dur: 0.2, gain: 0.4 }); },
    nobAway(S, t) { for (let i = 0; i < 4; i++) S.swish(t + i * 0.09, { dur: 0.1, f0: 500, fp: 1500 - 220 * i, f1: 500, q: 1.2, gain: 0.16 / (1 + i * 0.6), peak: 0.5, pan: 0.2 + 0.2 * i }); },
    nobCrash(S, t) { S.thump(t, { f0: 90, f1: 34, dur: 0.4, gain: 0.35 }); for (const [d, f, g] of [[0, 1900, 0.2], [0.05, 2700, 0.14], [0.13, 1500, 0.12], [0.24, 3100, 0.07], [0.36, 2200, 0.05]]) S.burst(t + d, { dur: 0.07, f, q: 2.2, gain: g }); },
    nobBandBreak(S, t) { S.burst(t, { dur: 0.1, f: 900, f1: 260, type: 'lowpass', gain: 0.4 }); for (let i = 0; i < 8; i++) { const d = 0.42 + i * 0.045; S.thump(t + d, { f0: 150 + 22 * ((i * 5) % 4), f1: 60, dur: 0.12, gain: 0.22 }); S.burst(t + d, { dur: 0.04, f: 900 + 200 * ((i * 3) % 4), q: 1.5, gain: 0.13 }); } },
    nobTitle(S, t) { S.thump(t, { f0: 82, f1: 34, dur: 0.9, gain: 0.5 }); for (const f of [155.6, 233.1, 311.1]) S.tone(t, 1.4, { type: 'sawtooth', f0: f, f1: f * 0.995, gain: 0.035, attack: 0.01 }); S.tone(t + 0.05, 1.2, { type: 'sine', f0: 1244, f1: 1175, gain: 0.04, attack: 0.2 }); },
    nobEye(S, t) { S.tone(t, 0.1, { type: 'sine', f0: 740, f1: 1110, gain: 0.05, attack: 0.005 }); },
    nobEyeShut(S, t) { S.tone(t, 0.14, { type: 'sine', f0: 620, f1: 380, gain: 0.05, attack: 0.005 }); },
  });
  // First Light, whistled: a letter a note
  NOTES.forEach((f, i) => { SOUNDS['nobNote' + i] = function (S, t) { const L = i === 3 || i === 6 ? 0.55 : 0.34; S.tone(t, L, { type: 'sine', f0: f * 0.97, f1: f, gain: 0.13, attack: 0.03 }); S.tone(t, L, { type: 'sine', f0: f * 2, f1: f * 2, gain: 0.018, attack: 0.04 }); S.burst(t, { dur: L * 0.8, f: f * 2, q: 8, gain: 0.012 }); }; });
  return { step, T, VIC, eyes, drawTitle };
})();
