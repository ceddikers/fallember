'use strict';
// WHAT ASH'S FOUR LAST MOVES SHARE (docs/plan/91-every-move-again-ash.md). They're films on the pair moves' kit (js/pairkit.js), on the fight's own ground,
// with a press as each hit lands. m.scene.film marks them. In here: no key string and no finish card for the three that are skills, their numbers on
// the hits as in any other skill, and the pieces more than one of them is drawn with.
const AE = {
  of(a) { return a && a.move && a.move.scene && a.move.scene.film ? a.move : null; },
  on() { const S = PairScene.S; return S && S.P.film ? S : null; },
  // a film: finish is when it's over. A skill goes straight back to the fight; an ultimate has its finish card. keys: true: it opens on a key combo and has no presses inside
  film(id, scene) {
    const m = MOVES[id]; Object.assign(scene, { stay: true, live: !scene.keys, film: true, portAt: -PS_CLOSE, bannerOut: 0.85 });
    if (!m.ult) { scene.noCard = true; scene.len = scene.finish + PS_CLOSE + 0.1; scene.outro = 0.6; }
    m.scene = scene; m.restaged = true; if (scene.len == null) psTimes(scene); const H = typeof HERO_FIN !== 'undefined' && HERO_FIN[id]; if (H && scene.encore) Object.assign(H, { at: scene.encore.hit, more: scene.encore.more }); if (scene.times) scene.times.forEach((t, i) => (m.blows[i].at = t)); return m;          // (times: when each blow is, from the film's own clock)
  },
  // how well press i went: 1 clean, 0.7 good, 0.35 missed (or not pressed yet)
  went(S, i) { const b = S.a.blows[i], g = b && b.grade; return g === 'clean' ? 1 : g === 'good' ? 0.7 : 0.35; },
  // WHERE AND WHEN TO PRESS. The user: "you need to make sure the player can always see what button to press and when, the camera work is making it
  // impossible. so like for the one when hes in the air, make the timing be on ash himself like on his sword". Each press of a film has a place of its own in
  // the picture (scene.cues: { blow: (S, T) => [x, y] }, or { at, lead }). The ring is there from `lead` seconds before the press, always whole inside the
  // picture (and off its black bars), and it glides: a cut of the camera never throws it across the screen
  nextPress(a) { if (a.done) return null; for (let i = a.bi; i < a.blows.length; i++) if (a.blows[i].input !== 'auto') return a.blows[i].grade ? null : a.blows[i]; return null; },
  cueAt(a, b, t) {
    const S = PairScene.S, C = a.move.scene.cues && a.move.scene.cues[b.i], lead = (C && C.lead) || 0.9, left = b.L - t; if (!S || S.a !== a || !S.J || left > lead) return null;
    const T = t - S.t0, f = C && (C.at || C), p = f ? f(S, T) : S.J.body(this.main(S), T), u = View.toUI(p[0], p[1]), R = 62, now = typeof App !== 'undefined' ? App.wall : t; let c = a._cue; if (!c || c.i !== b.i) c = a._cue = { i: b.i, x: null, was: (c && c.was) || {} };
    const x = clamp(u.x, R, AW - R), y = clamp(u.y, R + 38, AH - R - 38), k = c.x == null ? 1 : 1 - Math.exp(-Math.min(0.1, Math.max(0, now - c.t)) * 13); c.x = c.x == null ? x : lerp(c.x, x, k); c.y = c.y == null ? y : lerp(c.y, y, k); c.t = now; c.was[b.i] = [c.x, c.y];
    return { x: c.x, y: c.y, in: clamp((lead - left) / 0.12, 0, 1) };
  },
  cueWas(a, b) { const w = a._cue && a._cue.was[b.i]; return w ? { x: w[0], y: w[1] } : View.toUI(a.target.x, a.target.y - 30); },
  // a soft dark behind it, so it reads on fire and on snow (steps, not a gradient: the first gradient of a fight stops the picture for a moment)
  cueDraw(c, ring) { const g = UI.g, x = Math.round(c.x), y = Math.round(c.y); g.save(); g.globalAlpha *= c.in; for (const r of [38, 32, 26, 20]) heroDisc(x, y, r, 'rgba(10,4,12,0.15)'); ring(); g.restore(); },
  main(S) { return Math.max(0, S.foes.indexOf(S.a.hop0 || S.a.target)); },
  dark(q, a, c = '6,4,14') { if (a > 0) { q.fillStyle = `rgba(${c},${a})`; q.fillRect(-9, -9, AW + 18, AH + 18); } },
  ease: { out: k => 1 - (1 - k) ** 3, in: k => k ** 3, io: smooth },
  // ONE MORE HIT, when every press was clean. scene.encore says how a film goes on:
  //   from   when it leaves the film as it was made: whatever that had planned from here on is dropped (its camera, sounds, stops, how he moves and stands)
  //   hit    when the extra blow lands, more: how many seconds longer the film is (its damage is with the others, HERO_FIN in js/herofin.js)
  //   go(S, api, J)   worked out once: what happens to the enemies (J, DuoFoe.act), and { actor: path keys, poses: pose keys, turns }
  //   shots, slow, stops, shakes, punch, snd, bladeOff, mid, and back, floor, front, over, glow, lit: as in a film, added to what was there
  // The engine puts the blow on the end (HERO_FIN, fightResolve); this hands the film over the moment it's there
  //   then   what the film had planned isn't dropped but comes after: all of it, that much later (its pictures ask AE.tail what time it is for them)
  encore(S) {
    const E = S.P.encore, c = E.from, D = E.more, P = S.P = Object.assign({}, S.P), K = S.K = P.kit = Object.assign({}, P.kit), next = L => (E.then ? L.filter(e => e[0] >= c).map(e => [e[0] + D, ...e.slice(1)]) : []), on = (L, X) => L.filter(e => e[0] < c).concat(X || [], next(L)); S.enc = E; S.fin = null; P.finish += D;
    P.shots = on(P.shots, E.shots); P.slow = on(P.slow || [], E.slow); P.bladeOff = (P.bladeOff || []).filter(e => e[0] < c).map(e => [e[0], Math.min(e[1], c)]).concat(E.bladeOff || []);
    // (what has been played is kept by its place in the list, so the ones to come keep theirs)
    for (const k of ['stops', 'shakes', 'punch', 'snd', 'lights']) { const L = K[k] || []; K[k] = L.map(e => (e[0] >= c ? [1e9, ...e.slice(1)] : e)).concat(E[k] || [], next(L)); }
    if (S.foeActs) for (const k in S.foeActs) { const L = S.foeActs[k]; S.foeActs[k] = L.filter(e => e.T < c).concat(E.then ? L.filter(e => e.T >= c).map(e => Object.assign({}, e, { T: e.T + D, hit: e.hit + D })) : []); }
    const o = Duo.at(S, 'actor', c), G = E.go ? E.go(S, S.api, S.J) || {} : {}, A = S.path.actor; S.path = Object.assign({}, S.path, { actor: A.filter(e => e[0] < c).concat([[c, o.x, o.y, 'lin', o.up, o.flip]], G.actor || [], E.then ? [[c + D, o.x, o.y, 'lin', o.up, o.flip]] : [], next(A)) });
    const old = S.track.actor, N = old.filter(e => e.t < c).concat((G.poses || []).map(e => ({ t: e[0], pose: e[1], in: e[2] == null ? 0.12 : e[2], ease: e[3] })), E.then ? old.filter(e => e.t >= c).map(e => Object.assign({}, e, { t: e.t + D })) : []); N.move = old.move; S.track.actor = N; if (G.turns) K.turns = { actor: ((K.turns && K.turns.actor) || []).filter(e => e[0] < c).concat(G.turns) };
    for (const k of ['back', 'floor', 'front', 'over']) if (E[k]) { const f = K[k], g = E[k]; K[k] = f ? (q, T, s) => { f(q, T, s); g(q, T, s); } : g; }
    if (E.mid) K.mid = (K.mid || []).concat(E.mid); if (E.glow) { const f = K.glow; K.glow = (T, s) => ((f && f(T, s)) || []).concat(E.glow(T, s) || []); } if (E.lit) { const f = K.lit; K.lit = (T, x) => E.lit(T, x) || (f ? f(T, x) : null); } if (E.hides) { const f = K.hides; K.hides = (w, T) => E.hides(w, T) || (f ? f(w, T) : false); }
  },
  // the time it is in the film as it was made: it stands still while the extra hit goes on, and then goes on from there
  tail: (S, T) => (S && S.enc && T > S.enc.from ? Math.max(S.enc.from, T - S.enc.more) : T),
  // how much later the end of a film is, once it goes on into its extra hit
  late: S => (S && S.enc ? S.enc.more : 0),
  // from a list of [T, value], the value at T
  key(L, T) { if (T <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (T < L[i][0]) { const a = L[i - 1], b = L[i], k = (T - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], (this.ease[b[2]] || (u => u))(k)); } return L[L.length - 1][1]; },

  // THE WHOLE PICTURE CUT IN TWO: everything drawn so far, slid apart along a line through (x, y) at ang. d: how far each side goes along it, gap: how far
  // apart they stand. What's between them is c. (Called from kit.over, before anything is drawn there)
  part(x, y, ang, d, gap, c = '#0a0410') {
    const g = Lens.g, W = Lens.W, H = Lens.H; let B = this._pc; if (!B || B.width !== W || B.height !== H) { B = this._pc = document.createElement('canvas'); B.width = W; B.height = H; }
    const b = B.getContext('2d'); b.globalCompositeOperation = 'copy'; b.drawImage(Lens.c, 0, 0); const X = LPAD + x * APX, Y = LPAD + y * APX, R = W + H, ca = Math.cos(ang), sa = Math.sin(ang);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.fillStyle = c; g.fillRect(0, 0, W, H);
    for (const s of [-1, 1]) {          // -1: what's over the line, 1: what's under it
      const ox = Math.round((s * d * ca - s * gap / 2 * sa * 1) * APX), oy = Math.round((s * d * sa + s * gap / 2 * ca) * APX);
      g.save(); g.beginPath(); g.moveTo(X + ox - ca * R, Y + oy - sa * R); g.lineTo(X + ox + ca * R, Y + oy + sa * R); g.lineTo(X + ox + ca * R - s * sa * R, Y + oy + sa * R + s * ca * R); g.lineTo(X + ox - ca * R - s * sa * R, Y + oy - sa * R + s * ca * R); g.closePath(); g.clip(); g.drawImage(B, ox, oy);
      if (ox) { const n = Math.abs(ox) + LPAD, e = ox < 0 ? W - LPAD : LPAD; g.translate(2 * e + ox, oy); g.scale(-1, 1); if (ox < 0) g.drawImage(B, e - n, 0, n, H, e - n, 0, n, H); else g.drawImage(B, e, 0, n, H, e, 0, n, H); }          // (where it has slid off the side of the picture, the picture goes on, mirrored: never a black edge)
      g.restore();
    }
    g.restore();
  },
  // ONE CUT, as big as you like: a long blade of light along a line from (x0, y0) to (x1, y1), w at its thickest (a third of the way along), thin at both
  // ends, dark inside with its lit edge on one side (up: over it). R: five tones. eat 0 .. 1: how much of it has gone, from the ends in
  cut(q, x0, y0, x1, y1, w, R, o = {}) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ca = (x1 - x0) / L, sa = (y1 - y0) / L, C = Duo.ramp(R), eat = o.eat || 0, up = o.up === false ? 1 : -1, sd = o.seed || 0, m = o.peak || 0.36, from = o.from || 0, to = o.to == null ? 1 : o.to;
    const xa = Math.min(x0, x1) - w, xb = Math.max(x0, x1) + w, ya = Math.min(y0, y1) - w, yb = Math.max(y0, y1) + w;
    Duo.raster(q, xa, ya, xb - xa, yb - ya, (x, y) => {
      const dx = x + 0.5 - x0, dy = y + 0.5 - y0, s = (dx * ca + dy * sa) / L; if (s < from || s > to) return 0; const n = (-dx * sa + dy * ca) * up;          // (n: above 0 on the lit side)
      if (n > w || n < -w) return 0; const f = s < m ? Math.pow(Math.sin(Math.PI / 2 * s / m), 0.9) : Math.pow(Math.cos(Math.PI / 2 * (s - m) / (1 - m)), 1.3), e = eat ? clamp(1 - eat * (0.75 + 0.6 * Duo.nz(s * 14 + sd, 3)), 0, 1) : 1, hw = w * f * e; if (hw < 0.5) return Math.abs(n) < 0.6 && !eat ? C[3] : 0;
      const a = hw * 0.55, b = hw * (0.45 + 0.12 * (Duo.nz(s * L * 0.045 + sd, 7) - 0.5) * 4); if (n > a || n < -b) return 0; const d = a - n;          // (d: how deep from the lit edge)
      if (d < Math.max(1.2, hw * 0.06)) return C[4]; if (d < hw * 0.16) return C[3]; const k = d / (a + b), st = Duo.nz(s * L * 0.02 + sd, n * 0.55 + 9); return k < 0.34 + 0.2 * (st - 0.5) ? C[2] : k < 0.62 + 0.3 * (st - 0.5) ? C[1] : C[0];
    });
  },
  // fire standing along a line, one body of it: h how tall, the line's own ends low. t: its clock
  seam(q, x0, y0, x1, y1, h, t, R, o = {}) {
    if (h < 1) return; const L = x1 - x0 || 1, C = Duo.ramp(R), n = C.length, ya = Math.min(y0, y1) - h * 1.6, yb = Math.max(y0, y1) + 6, sd = o.seed || 0;
    Duo.raster(q, x0, ya, L, yb - ya, (x, y) => {
      const s = (x - x0) / L, f = Math.pow(Math.sin(Math.PI * clamp(s, 0, 1)), 0.75), b = y0 + (y1 - y0) * s + (Duo.nz(x * 0.12 + sd, 3) - 0.5) * 5 * Math.min(1, h / 16) - 3 * (1 - f), u = b - y; if (u < -2) return 0; const H = h * f * (0.35 + 0.95 * Duo.nz(x * 0.07 + sd, t * 2.6) + 0.35 * (Duo.nz(x * 0.21 + sd, t * 5.2) - 0.5)); if (H < 3 || u > H) return 0;
      const v = 1 - Math.max(0, u) / H - 0.34 * Duo.nz(x * 0.13 + sd, y * 0.1 + t * 8), k = clamp(Math.floor(v * n + (bayer(x, y) - 0.5) * 0.4), -1, n - 1); return k < 0 ? 0 : C[k];
    });
  },
  // one of him, made of something else, standing where he was: his own light and dark in the ramp's colours, a line of light down the side he's going
  copy(q, v, pose, x, y, R, o = {}) { const st = Duo.poseSt(v, pose); if (o.rim) Duo.blit(q, st, x + (o.flip ? -1 : 1), y, { col: o.rim, flip: o.flip, roll: o.roll, piv: o.piv, alpha: o.alpha }); Duo.blit(q, DuoFoe.made(st, R), x, y, { flip: o.flip, roll: o.roll, piv: o.piv, alpha: o.alpha }); },
  // his own sword, whichever he's wearing, out of his hand: cut from him holding it straight out, laid flat, with a grip put on it. The hand's end at (0, 0)
  sword(v) {
    const st = Duo.poseSt(v, 'spEnd'); if (st._sw) return st._sw; const E = v.art.edge(v.art.poses.spEnd), a = E[0], b = E[E.length - 1], an = Math.atan2(b.y - a.y, b.x - a.x), L = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)), c = document.createElement('canvas'), k = st.sc || 1; c.width = L + 16; c.height = 19;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.save(); g.beginPath(); g.rect(11, 1, L + 4, 17); g.clip(); g.translate(10, 9); g.rotate(-an); g.translate(-a.x, -a.y); g.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w * k, st.h * k); g.restore();
    const im = g.getImageData(0, 0, c.width, c.height), D = im.data; for (let i = 3; i < D.length; i += 4) D[i] = D[i] > 110 ? 255 : 0; g.putImageData(im, 0, 0);
    for (const [x, y, w, h, col] of [[3, 7, 8, 4, '#140a10'], [4, 8, 7, 2, '#4a2a26'], [5, 8, 1, 2, '#7a4a38'], [7, 8, 1, 2, '#7a4a38'], [9, 8, 1, 2, '#7a4a38'], [2, 7, 2, 4, '#140a10'], [2, 8, 2, 2, '#d8a040']]) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    return (st._sw = { c, w: c.width, h: c.height, ox: -10, oy: -9, sc: 1, drawn: 1, L });
  },
  // that sword anywhere: at (x, y), pointing along ang, turned about a place on it (about: 0 the grip, 1 the point)
  blade(q, v, x, y, ang, o = {}) { const s = this.sword(v), c = o.col ? Duo.tinted(s, o.col) : s.c; q.save(); q.imageSmoothingEnabled = false; if (o.alpha != null) q.globalAlpha *= o.alpha; q.translate(Math.round(x), Math.round(y)); q.rotate(ang); if (o.sx) q.scale(o.sx, 1); q.drawImage(c, s.ox - Math.round(s.L * (o.about || 0)), s.oy); q.restore(); },
  // THE SWORD SPINNING SO FAST IT'S A DISC: the blade is somewhere in it, and what's behind it round the circle is still burning. a: where the blade is, dir: which
  // way it goes, r: how big, k: how hot (0 dull, 1 all the way). Dark in the middle, fire at the rim, and the rim has teeth
  disc(q, x, y, r, a, R, o = {}) {
    const C = Duo.ramp(R), n = C.length, k = o.k == null ? 1 : o.k, dir = o.dir || 1, sq = o.sq || 1, P = r * 1.35, sd = o.seed || 0; if (r < 2) return;
    Duo.raster(q, x - P, y - P * sq, P * 2, P * 2 * sq, (X, Y) => {
      const dx = X + 0.5 - x, dy = (Y + 0.5 - y) / sq, d = Math.hypot(dx, dy); if (d > P) return 0; let b = (a - Math.atan2(dy, dx)) * dir % TAU; if (b < 0) b += TAU; const t = b / TAU;          // (t: how long ago the blade was here: 0 now, 1 a whole turn)
      const tooth = (b * 11 / TAU) % 1, rim = r * (1 + 0.24 * (1 - tooth) * (0.5 + 0.5 * Duo.nz(Math.floor(b * 11 / TAU) * 3.1 + sd, 5)) * k); if (d > rim) return 0; const u = d / r;
      if (t < 0.03 && u > 0.2) return C[n - 1]; const hole = o.hole == null ? 0.34 : o.hole, arc = Duo.nz(d * 0.42 + sd, b * 0.7 + 3), far = Math.pow(1 - t, 1.25);          // (thin arcs behind the blade, thinning out: what's behind it shows through)
      if (u > 0.9) { const e = 0.35 + 0.65 * far * k; return C[clamp(Math.floor(e * n - (u > 1 ? 0.6 : 0)), 1, n - 1)]; }
      if (u < hole) return 0; const v = far * (0.22 + 0.62 * (u - hole) / (0.9 - hole)) * (0.5 + 0.5 * k) + 0.5 * (arc - 0.5) - 0.05; if (v < 0.03 + (o.open || 0) * bayer(X, Y)) return arc > 0.42 && bayer(X, Y) < 0.6 - (o.open || 0) ? C[0] : 0; return C[clamp(Math.floor(v * n), 0, n - 2)];
    });
  },
  // what comes off it where it cuts: a stream thrown back along ang, L long, opening by wide (radians to each side)
  spray(q, x, y, ang, L, wide, T, R, o = {}) {
    if (L < 4) return; const C = Duo.ramp(R), n = C.length, ca = Math.cos(ang), sa = Math.sin(ang), W = Math.sin(wide) * L + 8, xs = [0, ca * L - sa * W, ca * L + sa * W], ys = [0, sa * L + ca * W, sa * L - ca * W], xa = Math.min(...xs) - 6, ya = Math.min(...ys) - 6, sd = o.seed || 0;
    Duo.raster(q, x + xa, y + ya, Math.max(...xs) - xa + 6, Math.max(...ys) - ya + 6, (X, Y) => {
      const dx = X + 0.5 - x, dy = Y + 0.5 - y, d = Math.hypot(dx, dy), u = d / L; if (u > 1 || d < 1) return 0; const g = (o.g || 0) * u * u * L; let th = Math.atan2(dy - g, dx) - ang; while (th > Math.PI) th -= TAU; while (th < -Math.PI) th += TAU; const w = wide * (0.35 + 0.65 * u), e = Math.abs(th) / w; if (e > 1) return 0;
      const line = Duo.nz(th * 26 + sd, d * 0.028 - T * 9), v = (1.12 - u * 0.95) * (1 - 0.55 * e * e) - (0.16 + 0.9 * u) * (1 - line) * 0.95; return v <= 0.02 ? 0 : C[clamp(Math.floor(v * n * 1.15), 0, n - 1)];
    });
  },
  // the way something came, still burning behind it: f(T) -> [x, y], over the last d seconds, w wide at the front and nothing at the end
  wake(q, f, T, d, w, R, o = {}) {
    const N = o.n || 12, P = []; for (let i = 0; i <= N; i++) { const p = f(T - d * i / N); if (p) P.push(p); } if (P.length < 3) return;
    R.forEach((c, j) => { const k = 1 - j / R.length, m = Math.max(2, Math.round((P.length - 1) * (1 - j * 0.17))), A = [], B = []; for (let i = 0; i <= m; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, g = w / 2 * k * Math.pow(1 - i / m, 0.8) * (1 + 0.3 * (Duo.nz(i * 1.7 + j * 5 - T * 14, 3) - 0.5) * (i ? 1 : 0)); A.push([P[i][0] + nx * g, P[i][1] + ny * g]); B.unshift([P[i][0] - nx * g, P[i][1] - ny * g]); } Duo.poly(q, A.concat(B), c); });
  },
  // SOMEBODY GOING TO ASH, from the feet up (k: 0 all there, 1 all gone), and what comes off them blown along (wx, wy). Run k backwards and they come together
  ash(q, st, x, y, k, o = {}) {
    if (!st || !st.w || k >= 1) return; const sc = st.sc || 1, wx = o.wx == null ? 70 : o.wx, wy = o.wy == null ? -26 : o.wy, X0 = Math.round(x + (o.flip ? -(st.ox + st.w * sc) : st.ox)), Y0 = Math.round(y + st.oy), W = Math.round(st.w * sc), H = Math.round(st.h * sc);
    let e = st._ash; if (!e || e.k !== st.drawn) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, W, H); const D = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer); let top = H, bot = 0; for (let i = 0; i < D.length; i++) if (D[i] >>> 24 > 100) { const r = (i / W) | 0; if (r < top) top = r; if (r > bot) bot = r; } e = st._ash = { k: st.drawn, D, top, bot, W, H }; }
    const P = Math.ceil(Math.max(Math.abs(wx), Math.abs(wy)) * 1.4) + 4, bx = X0 - P, by = Y0 - P, w = Math.min(340, e.W + P * 2), h = Math.min(200, e.H + P * 2), B = Duo.buf(w, h), D = B.D, bw = B.w; for (let j = 0; j < h; j++) D.fill(0, j * bw, j * bw + w);
    const A = Duo.ramp(['#0c0a0e', '#1c1820', '#34303a', '#5a525c', '#8a7e86']), E1 = Duo.hex('#ffb450'), E2 = Duo.hex('#d8481e'), E3 = Duo.hex('#6a1c1c'), hh = Math.max(1, e.bot - e.top), K = k * 1.42;
    for (let j = e.top; j <= e.bot; j++) for (let i = 0; i < e.W; i++) {
      const c = e.D[j * e.W + i]; if (c >>> 24 <= 100) continue; const n = Duo.nz(i * 0.21 + 3, j * 0.21), n2 = hash2(i, j, 7), th = (e.bot - j) / hh * 0.7 + 0.3 * n, a = (K - th) / 0.42; let px = P + (o.flip ? e.W - 1 - i : i), py = P + j, col = c;
      if (a > 0) { if (a >= 1) continue; const g = a * a * (0.55 + 0.75 * n2); px += Math.round(wx * g + 5 * Math.sin(a * 5 + n * 9) * a); py += Math.round(wy * g + 6 * Math.sin(a * 4 + n * 7) * a); const lum = ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255)) / 765; col = a < 0.07 ? E1 : a < 0.16 ? E2 : a < 0.26 ? E3 : A[clamp(Math.floor((0.25 + lum * 0.7 - a * 0.25) * 5), 0, 4)]; if (a > 0.5 && n2 > 1.45 - a) continue; }
      if (px < 0 || py < 0 || px >= w || py >= h) continue; D[py * bw + px] = col; if (a > 0.1 && n2 < 0.5 && px + 1 < w) D[py * bw + px + 1] = col;
    }
    B.g.putImageData(B.im, 0, 0, 0, 0, w, h); q.drawImage(B.c, 0, 0, w, h, bx, by, w, h);
  },
};

// ---------------------------------------------------------------- hooks
{
  { const tk = PairScene.tick; PairScene.tick = function (V, t) { const S0 = this.S; if (S0 && S0.ported && S0.P.film && S0.P.encore && !S0.enc && S0.a.fin && S0.K && S0.track) AE.encore(S0); return tk.apply(this, arguments); }; }
  const back = PairScene.backAt, card = PairScene.drawCard, ui = PairScene.drawUI, nd = Nums.draw, act = HeroFx.act, spot = View.spotOf;
  PairScene.backAt = function (S) { return S.P.noCard ? this.finAt(S) : back.call(this, S); };
  PairScene.drawCard = function (c, S) { if (S.P.noCard) return; return card.apply(this, arguments); };
  // (they start quietly: no white line across the picture and no rushing lines)
  PairScene.drawUI = function (t, V) { const S = this.S; if (!S || !S.P.film) return ui.apply(this, arguments); this.drawBadge(t); if (S.ported) for (const f of S.P.frames || []) this.drawFrame(t, V, f); const fin = this.finAt(S); if (t >= fin && t < fin + PS_CARD) this.drawCard(t - fin, S); };
  Nums.draw = function (t, o) { const S = AE.on(); if (!S || !S.ported || S.a.move.ult) return nd.apply(this, arguments); S.ported = false; try { return nd.apply(this, arguments); } finally { S.ported = true; } };
  // (a film has its own fire: none of what goes with every hit of his, and nothing called up out of the floor)
  HeroFx.act = function (V, a) { if (!AE.of(a)) return act.apply(this, arguments); if (!this.ult || this.ult.a !== a) this.ult = { a, t0: a.t0, hits: 0, dmg: 0, said: [], tally: ultTally, mage: false, own: a.actor.kind === 'hero' || typeof PartyFx === 'undefined' ? null : PartyFx.of(a.actor) }; };
  for (const n of ['drawBanner', 'drawCutIn', 'drawCutin', 'drawFace', 'drawTally', 'drawPrompts']) { const f = HeroFx[n]; if (typeof f === 'function') HeroFx[n] = function () { const U = this.ult; if (U && AE.of(U.a) && (n === 'drawPrompts' || !U.a.move.ult)) return; return f.apply(this, arguments); }; }
  { const f = HeroFx.drawCharge; if (f) HeroFx.drawCharge = function () { if (this.ult && AE.of(this.ult.a)) return; return f.apply(this, arguments); }; }          // (no bits drawn in onto the blade)
  { const c = View.contactAt; View.contactAt = function (a) { const S = AE.on(); if (S && a === S.a && S.J) { const b = S.J.body(Math.max(0, S.foes.indexOf(a.target)), View.F.t - S.t0); return { x: b[0] - 4, y: b[1] }; } return c.apply(this, arguments); }; }          // (what's hit is hit in the middle, wherever his sword is)
  { const h = HeroFx.heatChange; if (h) HeroFx.heatChange = function (V, u, v, n) { const S = AE.on(); if (n > 0 && S && S.a.actor === u) return; return h.apply(this, arguments); }; }          // (nor the white cross on his blade for each Heat he gains)
  const key = HeroFx.chargeKey; HeroFx.chargeKey = function (V, e) { if (!AE.of(e.act)) return key.apply(this, arguments); if (V.readout && e.d != null) { V.readout.push({ i: e.blow.i, d: e.d, grade: e.grade, what: 'note' }); if (V.readout.length > 3) V.readout.shift(); } };          // (a press is answered by the film itself)
  // (nothing kicked up off the floor by his feet, and none of the sparks off a good sword: these pictures are kept clean. Once everything has loaded: js/stir.js may come later)
  const late = () => { if (typeof Stir !== 'undefined') { const ft = Stir.feet; Stir.feet = function () { if (AE.on()) return; return ft.apply(this, arguments); }; } if (typeof lookFx === 'function') { const lf = lookFx; lookFx = function () { if (AE.on()) return; return lf.apply(this, arguments); }; } { const st = Fx.star; if (st) Fx.star = function () { if (AE.on()) return null; return st.apply(this, arguments); }; } }; // eslint-disable-line no-func-assign
  if (typeof document !== 'undefined' && document.readyState !== 'complete') addEventListener('load', late); else late();
  if (spot) View.spotOf = function (a) { return AE.of(a) ? null : spot.apply(this, arguments); };
}
// A very heavy one (the Giant, a hand as big as a house) is only thrown a little. When it was under the floor (stamped into a crater), a little wasn't enough to
// come out of it again, and the sum for where it lands had no answer: the picture lost it. Now the throw always clears the floor. Nothing else changes
if (typeof DuoJuggle !== 'undefined') {
  const P = DuoJuggle.prototype, pop = P.pop, fall = P.fall;
  P.pop = function (k, T, o = {}) { const up = this.at(k, T).up, w = this.of(k).w, h = (o.h == null ? 70 : o.h) * w; return up < 0 && o.top == null && h < 10 - up ? pop.call(this, k, T, Object.assign({}, o, { h: (10 - up) / w })) : pop.apply(this, arguments); };
  P.fall = function (L, s, d) { const vu = s.vu || 0; return fall.call(this, L, vu * vu + 2 * (s.g || 620) * s.up < 0 ? Object.assign({}, s, { up: 0 }) : s, d); };
}
