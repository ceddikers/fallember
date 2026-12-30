'use strict';
// ASH AGAIN, levels 12 to 28 (2026-12-28, docs/plan/91-every-move-again-ash.md). ?ash=old shows them as they were. js/ash-again-a.js has levels 1 to 9
//   Blazing Rush    he is the fire: a comet of it that goes over them and out behind them, there and back, and two burning tracks that cross under them. Last: both run in and it breaks over them
//   Phoenix Spiral  the tornado as it was, driven down flat into a whirlpool of fire round their feet. Last: a phoenix made of fire climbs out of it right through them, one wing in front, and is gone
//   Sunbreaker      a real sun comes up out of the floor in the middle of them and throws an arc of itself down on each. Last: the cut he throws splits it, and the halves break over them all
//   Backdraft       every flame and the light itself goes in to one dark point at their chest, and stops. Then a door of fire goes through them, along the floor. Last: a bigger one, dragged over them on his blade
//   Wildfire Relay  the fire climbs the one he cuts, higher with each press, runs along the floor to the others and climbs them. Last: it all gets up in one wall behind the row, leans over them and comes down
//   Hearthguard     a ring of hearth fire on the floor round the party, that rises and goes round each of them like a cloak. Last: the ring is drawn in to one place and he sends it, one low wave over all of them
//   Firebreak       a straight split in the floor, and a wall of fire that gets up out of it, right through them. Last: it comes away with his blade and falls on them like a door. The ward is a piece of it
// Timing, damage, Focus, Heat and statuses are as they were. Colours turn redder with the rival's sword in his hand (js/rivalsword.js).
if (!(typeof location !== 'undefined' && /[?&]ash=old\b/.test(location.search))) (function ashAgainB() {
  if (typeof document === 'undefined' || typeof View === 'undefined' || typeof Boost === 'undefined' || typeof Duo === 'undefined' || typeof GCH === 'undefined' || typeof HERO_FIN === 'undefined') return;
  const PI = Math.PI, P = GCH.poses, MINE = new Set(['blazingRush', 'phoenixSpiral', 'sunbreaker', 'backdraft', 'wildfire', 'hearthguard', 'firebreak']);
  const calm = () => Settings.motion === 'reduced', worn = () => typeof rsWorn === 'function' && rsWorn(), hitOf = g => g === 'clean' || g === 'good';

  // ---------------------------------------------------------------- colours: dark to light. Most of any shape stays in the first four, or the glow burns it out
  const ORG = ['#1a060c', '#45101a', '#84191a', '#b83418', '#ec661c', '#ffa844', '#ffe6b4'], RED = ['#1a040a', '#470a16', '#8a1218', '#bc241c', '#ec4426', '#ff9444', '#ffe6a0'];
  const SUN = ['#22050e', '#520c16', '#8c1618', '#bc2c18', '#e2541a', '#ff9630', '#ffd67c'];
  const fire = () => (worn() ? RED : ORG), of = R => (worn() ? RED : R);
  const BLZ = blazePal([[0.95, '#ffd68a', 1], [0.8, '#ff9e3a', 1], [0.62, '#e4581c', 1], [0.44, '#a82c18', 1], [0.27, '#6c1416', 0.95], [0.14, '#360a10', 0.7]]);
  const blz = () => (worn() ? rsRed() : BLZ);
  const smooth01 = x => smooth(clamp(x, 0, 1)), out3 = x => 1 - (1 - clamp(x, 0, 1)) ** 3, in2 = x => clamp(x, 0, 1) ** 2, back1 = x => { x = clamp(x, 0, 1); const y = x - 1; return 1 + 2.4 * y * y * y + 1.4 * y * y; };          // (back1: out past it, then home)
  const px32 = (R, v, x, y) => { const C = Duo.ramp(R), n = C.length, k = v * n + (bayer(x, y) - 0.5) * 0.5; return C[k < 0 ? 0 : k >= n ? n - 1 : k | 0]; };
  const blaze = (q, x, y, w, h, ...r) => { if (w >= 2 && h >= 2) skBlaze(q, Math.round(x), Math.round(y), Math.round(w), Math.round(h), ...r); };
  // fire standing up off a line of points: [x, y] each, r how thick, I how hot. o.tip: it thins out over that much of each end
  const burn = (q, pts, r, I, len, t, seed, o = {}) => {
    if (I < 0.08 || pts.length < 2) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const S = [], N = pts.length - 1, th = i => (o.tip ? Math.min(1, (Math.min(i, N - i) + 0.2) / (N * o.tip)) : 1); for (let i = 0; i <= N; i++) { const p = pts[i]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); if (i) S.push([pts[i - 1][0], pts[i - 1][1], r * th(i - 1), p[0], p[1], r * th(i), I * (0.45 + 0.55 * th(i - 0.5))]); }
    bxBlaze(q, S, x0 - 14, y0 - len * 2.1, x1 - x0 + 28, y1 - y0 + len * 2.1 + r + 2, len, t, seed, Object.assign({ pal: blz(), wisp: 0.75, c01: 0 }, o));
  };

  // the same on the floor from x0 to x1: thickest and hottest in the middle, nothing at its ends (or at one: o.head 1 the x1 end is the hot one)
  const bed = (q, x0, x1, y, r, I, len, t, seed, o = {}) => {
    if (I < 0.08 || Math.abs(x1 - x0) < 6) return; const n = 12, S = [], P2 = []; for (let i = 0; i <= n; i++) { const s = i / n, k = o.head ? Math.min(1, s * 1.15) ** 0.8 * Math.min(1, (1 - s) * 9 + 0.4) : Math.sqrt(Math.max(0, 1 - (s * 2 - 1) ** 4)); P2.push([lerp(x0, x1, s), y + (hash2(i, 3, seed) - 0.5) * (o.wob || 3), r * (0.3 + 0.7 * k), I * (0.34 + 0.66 * k)]); }
    for (let i = 1; i <= n; i++) S.push([P2[i - 1][0], P2[i - 1][1], P2[i - 1][2], P2[i][0], P2[i][1], P2[i][2], (P2[i][3] + P2[i - 1][3]) / 2]); const a = Math.min(x0, x1); bxBlaze(q, S, a - 16, y - len * 2.1, Math.abs(x1 - x0) + 32, len * 2.1 + r + 3, len, t, seed, Object.assign({ pal: blz(), wisp: 0.75, c01: 0 }, o));
  };

  // ---------------------------------------------------------------- the tools
  const SC = {}, scr = (k, w, h) => { const e = SC[k] = SC[k] || { c: document.createElement('canvas') }; if (e.c.width < w || e.c.height < h) { e.c.width = Math.max(e.c.width, w + 20); e.c.height = Math.max(e.c.height, h + 20); } e.g = e.c.getContext('2d', k === 'ink' ? { willReadFrequently: true } : undefined); e.g.setTransform(1, 0, 0, 1, 0, 0); e.g.globalCompositeOperation = 'source-over'; e.g.clearRect(0, 0, e.c.width, e.c.height); return e; };
  function ink(q, x0, y0, x1, y1, paint) {
    x0 = Math.max(-40, Math.floor(x0)); y0 = Math.max(-140, Math.floor(y0)); const w = Math.min(AW + 40, Math.ceil(x1)) - x0 + 1, h = Math.min(AH + 40, Math.ceil(y1)) - y0 + 1; if (!(w > 0 && h > 0)) return;
    const S = scr('ink', w, h), im = S.g.createImageData(w, h), D = new Uint32Array(im.data.buffer); paint((x, y, c) => { x -= x0; y -= y0; if (x >= 0 && y >= 0 && x < w && y < h) D[y * w + x] = c; }); S.g.putImageData(im, 0, 0); q.drawImage(S.c, 0, 0, w, h, x0, y0, w, h);
  }
  // a cut: a long leaf along pts, pointed at both ends, fattest at o.peak of the way along. Dark inside, one edge lit (side: 1 or -1). T: [outline, inside, body, by the edge, the edge]
  function cut(q, pts, W, T, o = {}) {
    const from = o.from || 0, to = o.to == null ? 1 : o.to, sd = o.side || 1, n = pts.length - 1; if (to - from < 0.02 || n < 1 || W < 0.4) return;
    const len = []; let L = 0; for (let i = 0; i < n; i++) { len.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])); L += len[i]; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const C = T.map(c => Duo.hex(c)), N = Math.ceil(L * 1.6), tail = o.tail || 1.15, peak = o.peak || 0.66; ink(q, x0 - W - 2, y0 - W - 2, x1 + W + 2, y1 + W + 2, dot => {
      let i = 0, d0 = 0; for (let s = 0; s <= N; s++) {
        const u = s / N, d = u * L; if (u < from || u > to) continue; while (i < n - 1 && d > d0 + len[i]) { d0 += len[i]; i++; }
        const k = len[i] ? (d - d0) / len[i] : 0, A = pts[i], B = pts[i + 1], x = lerp(A[0], B[0], k), y = lerp(A[1], B[1], k), nx = -(B[1] - A[1]) / (len[i] || 1), ny = (B[0] - A[0]) / (len[i] || 1);
        const f = (u - from) / (to - from), w = W * (f < peak ? (f / peak) ** tail : 1 - ((f - peak) / (1 - peak)) ** 1.7), m = Math.ceil(w * 2);
        if (w < 0.55) { dot(Math.round(x), Math.round(y), w < 0.25 ? C[3] : C[4]); continue; }
        for (let j = -m; j <= m; j++) {
          const v = j / 2 * sd, a = v / w; if (Math.abs(a) > 1) continue;
          dot(Math.round(x + nx * j / 2), Math.round(y + ny * j / 2), w - v < 1.05 ? C[4] : w - v < 2.2 && w > 2.2 ? C[3] : v + w < 1.05 ? C[0] : a > 0.2 ? C[2] : C[1]);
        }
      }
    });
  }
  const line2 = (a, b, bow, n = 16) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, R = []; for (let i = 0; i <= n; i++) { const s = i / n, h = 4 * s * (1 - s) * bow; R.push([lerp(a[0], b[0], s) + nx * h, lerp(a[1], b[1], s) + ny * h]); } return R; };
  // the lit edge of someone, on the side (dx, dy) comes from
  function rim(q, v, dx, dy, col, alpha) {
    const st = v && v.st; if (!st || !st.w || v.alpha === 0) return; const w = st.w, h = st.h, S = scr('body', w, h), g = S.g, fx = v.flip ? -1 : 1, sc = st.sc || 1;
    g.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.drawImage(st.c, 0, 0, w, h, dx * fx / sc, dy / sc, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h);
    Duo.blit(q, { c: S.c, w, h, ox: st.ox, oy: st.oy, sc }, v.x, v.y + (v.lift || 0), { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv, alpha });
  }
  // whoever of them is drawn first: what is put behind him is behind them all
  const rowOf = (V, q) => { const v = V.of(q); return !v ? 1e9 : v.ord && V.F && V.F.t - v.ord.t < 0.3 ? v.ord.y : v.y; };
  const rear = (V, L) => L.slice().sort((p, q) => rowOf(V, p) - rowOf(V, q))[0];
  const glow = (V, x, y, r, col, a, t, life) => Boost.light(V, x, y, r, col, a, t, life);
  const shake = (V, t, amp, dir, len, down) => { V.shake = { t0: t, amp, dir, len, down: !!down }; };

  // ---------------------------------------------------------------- sounds: recordings the game has, laid over each other; the part after is for a page without them
  const snd = (n, layers, f) => { SOUNDS[n] = (S, t, arg) => {
    const B = typeof CombatAccents !== 'undefined' && CombatAccents.buffers, L = layers && B && layers.map(([id, ...r]) => [B.get(Array.isArray(id) ? id[Math.floor(Math.random() * id.length)] : id), ...r]); if (!L || L.some(q => !q[0])) return f(S, t, arg);
    for (const [buf, g, rate = 1, late = 0] of L) { const v = S.ac.createBufferSource(), a = S.ac.createGain(); v.buffer = buf; v.playbackRate.value = rate; a.gain.value = g; v.connect(a); a.connect(S.out); v.start(t + late * (S.k || 1)); }
  }; };
  snd('abCross', [[['slash', 'slice'], 0.56, 0.92], ['fire', 0.44, 1.2, 0.02]], (S, t) => { S.swish(t, { dur: 0.16, f0: 1600, fp: 3800, f1: 1500, gain: 0.18 }); });
  snd('abLit', [['fire', 0.6, 0.86], ['body', 0.5, 0.7]], (S, t) => { S.fire(t, { dur: 0.5, f0: 300, fp: 1600, f1: 300, gain: 0.2 }); });
  snd('abBurst', [['blast', 0.66, 0.92], [['slash', 'slice'], 0.5, 0.7], ['fire', 0.6, 0.8, 0.04]], (S, t) => { S.thump(t, { f0: 110, f1: 34, dur: 0.34, gain: 0.5 }); S.fire(t, { dur: 0.7, f0: 260, fp: 1700, f1: 300, gain: 0.2 }); });
  snd('abFall', [['chop', 0.7, 0.62], ['blast', 0.5, 0.66], ['stone', 0.4, 0.8, 0.03]], (S, t) => { S.thump(t, { f0: 100, f1: 30, dur: 0.36, gain: 0.5 }); });
  snd('abBird', [['fire', 0.7, 0.62], ['blast', 0.5, 0.74], ['sweep', 0.5, 0.7, 0.05]], (S, t) => { S.fire(t, { dur: 0.9, f0: 240, fp: 1800, f1: 400, gain: 0.22 }); });
  // (its cry: two voices a little apart, falling)
  snd('abCry', null, (S, t, k = 1) => { for (const [f, g] of [[1480, 0.05], [1510, 0.035], [2960, 0.012]]) { const o = S.ac.createOscillator(), a = S.ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.8 * k, t); o.frequency.linearRampToValueAtTime(f * k, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * 0.56 * k, t + 0.62); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.04); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.66); o.connect(a); a.connect(S.out); o.start(t); o.stop(t + 0.7); } });
  snd('abUp', [['wind', 0.6, 1.3], ['fire', 0.5, 1.05]], (S, t) => { S.swish(t, { dur: 0.5, f0: 500, fp: 2400, f1: 3400, gain: 0.16 }); });
  snd('abSeam', [['stone', 0.5, 0.56], ['gravel', 0.3, 0.7], ['hiss', 0.24, 0.6, 0.05]], (S, t) => { S.noise(t, 0.6, { filter: 'lowpass', f0: 160, f1: 420, gain: 0.3 }); });
  snd('abSun', [['blast', 0.6, 0.6], ['fire', 0.6, 0.56]], (S, t) => { S.thump(t, { f0: 80, f1: 26, dur: 0.5, gain: 0.5 }); S.fire(t, { dur: 0.8, f0: 160, fp: 900, f1: 240, gain: 0.2 }); });
  snd('abSunUp', [['blast', 0.86, 0.46], ['impact', 0.6, 0.54], ['fire', 0.7, 0.46, 0.03]], (S, t) => { S.thump(t, { f0: 74, f1: 22, dur: 0.8, gain: 0.6 }); S.fire(t, { dur: 1.2, f0: 140, fp: 900, f1: 200, gain: 0.24 }); });
  // (breath in: air and fire rising to a stop)
  snd('abGulp', null, (S, t, len = 0.5) => { S.noise(t, len, { filter: 'bandpass', f0: 260, f1: 2600, gain: 0.8 }); S.noise(t + len * 0.3, len * 0.7, { filter: 'lowpass', f0: 90, f1: 700, gain: 0.8 }); });
  snd('abOut', [['blast', 1, 0.52], ['impact', 0.8, 0.5], ['fire', 0.8, 0.52, 0.03], ['body', 0.7, 0.42]], (S, t) => { S.thump(t, { f0: 90, f1: 22, dur: 0.7, gain: 0.7 }); S.fire(t, { dur: 1.2, f0: 200, fp: 1500, f1: 200, gain: 0.26 }); });
  snd('abClimb', [['fire', 0.6, 1.06], ['snap', 0.24, 1.3]], (S, t) => { S.fire(t, { dur: 0.5, f0: 400, fp: 2000, f1: 500, gain: 0.18 }); });
  snd('abRun', [['fire', 0.5, 1.5], ['wind', 0.4, 1.7]], (S, t) => { S.fire(t, { dur: 0.5, f0: 500, fp: 2400, f1: 900, gain: 0.18 }); });
  snd('abFront', [['blast', 0.9, 0.6], ['fire', 0.86, 0.6, 0.02], ['wind', 0.5, 0.7, 0.05]], (S, t) => { S.thump(t, { f0: 96, f1: 26, dur: 0.5, gain: 0.6 }); S.fire(t, { dur: 1.3, f0: 220, fp: 1700, f1: 260, gain: 0.26 }); });
  snd('abHearth', [['fire', 0.6, 0.74], ['embers', 0.4, 0.9, 0.1]], (S, t) => { S.fire(t, { dur: 0.9, f0: 200, fp: 1100, f1: 300, gain: 0.2 }); });
  snd('abCrest', [['blast', 0.5, 0.7], ['ting', 0.4, 0.5], ['fire', 0.6, 0.66, 0.02]], (S, t) => { S.thump(t, { f0: 120, f1: 60, dur: 0.4, gain: 0.4 }); });
  snd('abWard', [['ting', 0.3, 0.76], ['fire', 0.3, 1.3]], (S, t) => { S.burst(t, { dur: 0.05, f: 1800, q: 0.6, gain: 0.16 }); });

  // ---------------------------------------------------------------- what the old ones showed, taken off
  const GONE = new Set(['brX', 'sbRing', 'sbWall', 'psBurst', 'flare', 'crack', 'shards', 'tongues', 'pillar', 'ring', 'flamePath', 'rollWave', 'finCrescent', 'finFlare', 'burst', 'star', 'cut', 'streak', 'slash']);
  for (const id of ['backdraft', 'wildfire', 'hearthguard']) { const G = AnimGen.moves[id]; if (G && G.recipe) G.recipe.cues = []; }          // (the generator's fires, rings, columns and the star on whoever is stunned: the STUNNED mark says that. The slow-down on their big blow is its too, and stays)
  for (const id of ['blazingRush', 'phoenixSpiral', 'sunbreaker', 'backdraft', 'wildfire']) HERO_FIN[id].fx = 'ab';
  // his body where the old finish no longer fits. Backdraft: the blast throws him back along the floor
  const add = (n, q, x) => { P[n] = gcFlat(q, Object.assign({ adv: 1, air: 0, bk: 0, dz: 0 }, x)); };
  Object.assign(HERO_FIN.sunbreaker, { throw: 0 });          // (he throws the cut as he did; it's drawn here now, not by js/herofin.js)
  add('abBdHit', ashPose([10, 6, 12], [17, -8], [35, 5, 66], [0, -0.12], -0.66, [-2, -12, 66]), { bk: -0.16 }); P.abBdStay = Object.assign({}, P.abBdHit, { bk: -0.2 }); add('abBdOut', ashPose([-7, 3, 14], [15, -14, 0, 2], [22, 5, 50], [-0.1, -0.1], 0.2, [-2, -11, 30]), { bk: -0.5 }); add('abBdEnd', ashPose([-2, 5, 9], [13, -12], [17, 7, 58], [-0.4, -0.3], 0.3, [2, -9, 48]), { bk: -0.72 });
  { const K = HERO_FIN.backdraft.def.keys, i = K.findIndex(k => k[0] === 0); K.splice(i, K.length, [0, 'abBdHit', 0.14, 'in'], [0.09, 'abBdStay', 0.08, 'out'], [0.24, 'abBdOut', 0.14, 'out'], [0.5, 'abBdEnd', 0.26, 'out']); HERO_FIN.backdraft.tail = [[0.56, 'abBdEnd', 0.05], [0.86, 'home', 0.3]]; HERO_FIN.backdraft.end = 0.9; }          // (he goes home from where it threw him: he used to run back in first)
  const ACT = {}, BEAT = {}, LAND = {};          // (each frame of the move; a press that strikes nobody; any blow, missed or not)
  const his = a => a && a.actor && a.actor.kind === 'hero' && MINE.has(a.id);
  const quiet = (f, keepGrey) => { const L = new Set(Fx.list), sh = View.shake, n = View.lights.length, fl = HeroFx.flashes.length, r = f(); Fx.list = Fx.list.filter(q => L.has(q) || !(GONE.has(q.type) || (q.type === 'flameArc' && q.h <= 16) || (q.type === 'sparks' && !keepGrey))); for (const q of Fx.list) if (q.type === 'flameArc' && !L.has(q)) q.type = 'abArc'; View.shake = sh; View.lights.length = Math.min(View.lights.length, n); HeroFx.flashes.length = Math.min(HeroFx.flashes.length, fl); return r; };
  const act0 = HeroFx.act; HeroFx.act = function (V, a, t, due, dir, strike) {
    if (!his(a)) return act0.apply(this, arguments); if (a.fired) a.blows.forEach((b, i) => {
      a.fired.add('fire' + i); const d = b.def, hit = d.keys && d.keys.find(k => k[0] === 0); if (!worn() || !d.slash || !hit || (a.done && i >= a.bi) || !due('abLace' + i, b.L - hit[2])) return;          // (the rival's lightning stays on the blade's path)
      const path = V.bladePath(a, d), k1 = d.keys.find(k => k[0] > 0); if (path) Fx.kind('rsLace', { accelerate: hit[3] === 'in', pts: path.pts, k: path.k, t1: hit[2], t2: k1 ? Math.max(0.06, k1[0]) : 0.08, t0: b.L - hit[2], life: hit[2] + 0.5, big: (d.wt || 5) >= 8, seed: 31 + i * 7 });
    });
    const r = quiet(() => act0.apply(this, arguments), true); if (ACT[a.id]) ACT[a.id](V, a, t, due, dir);
    // The Shrouded Man’s gaze stores its target in "at". Only Ash’s layers use it as a callback.
    for (const q of Fx.list) if (q.type === 'abLay' && q.at) q.hitBehind = q.at();
    return r;
  };
  const land0 = HeroFx.land; HeroFx.land = function (V, e) { const a = e.act; if (!his(a)) return land0.apply(this, arguments); const r = quiet(() => land0.apply(this, arguments), !hitOf(e.grade)); if (LAND[a.id]) LAND[a.id](V, e, a, hitOf(e.grade)); return r; };
  const key0 = HeroFx.chargeKey; HeroFx.chargeKey = function (V, e) { const a = e.act; if (!his(a)) return key0.apply(this, arguments); const r = quiet(() => key0.apply(this, arguments), !hitOf(e.grade)); if (BEAT[a.id]) BEAT[a.id](V, e, a, hitOf(e.grade)); return r; };
  const heat0 = HeroFx.heatChange; HeroFx.heatChange = function (V, u, v, n) { const a = V.F && V.F.act; if (n > 0 && a && a.actor === u && MINE.has(a.id)) return; return heat0.apply(this, arguments); };          // (no white cross on the blade for each Heat)
  const WARM = ['#ffb888', '#c8482c', '#5a2030', '#1e1220'], HOT = ['#ffb050', '#dc5a20', '#9a2218', '#3a0c14'], smear0 = View.smearAt;
  View.smearAt = function (a) { const r = smear0.apply(this, arguments); if (!r || !his(a)) return r; if (a.id === 'phoenixSpiral' && r.tail > 0) { r.tail = 0.46 + r.tail * 1.6; if (r.tail >= 1) return null; } r.tail = Math.max(r.tail, 0.46); if (!worn() && !r.tones) r.tones = a.id === 'backdraft' ? WARM : HOT; return r; };

  // a blow lands: how long it all holds still, and nothing white (js/ash-again-a.js turns down the light on whoever he hits, for all his moves)
  const HOLD = { blazingRush: [0.07, 0.08, 0.13, 0.2], phoenixSpiral: [0.05, 0.05, 0.05, 0.06, 0.08, 0.17, 0.2], sunbreaker: [0.1, 0.17, 0.22], backdraft: [0.1, 0.13, 0.25], wildfire: [0.07, 0.07, 0.17, 0.09, 0.24], firebreak: [0.12, 0.2, 0.27], hearthguard: [0.1, 0.1, 0.24] };
  const DROP = new Set(['burst', 'star', 'cut', 'ring', 'streak', 'slash', 'sparks', 'finCrescent', 'finFlare']);
  const told = new Set(), tempo0 = View.tempo; View.tempo = function () { const L = new Set(Fx.list), r = tempo0.apply(this, arguments); told.clear(); for (const q of Fx.list) if (!L.has(q) && !(q.type === 'ring' && q.tones && q.tones[0] === '#c8b8d8')) told.add(q); return r; };
  const hl0 = View.heroLands; View.heroLands = function (e) {
    const a = e.act; if (!his(a) || a.move.pair || e.blow.def.beat || e.evaded) return hl0.call(this, e); const L = new Set(Fx.list), n0 = this.lights.length, r = hl0.call(this, e), g = e.grade, hit = hitOf(g);
    for (let i = n0; i < this.lights.length; i++) this.lights[i].a *= 0.55; if (e.finale) { const f = HeroFx.flashes[HeroFx.flashes.length - 1]; if (f && f.t0 === e.t) Object.assign(f, { a: 0.16, col: '#ffc48a' }); }
    Fx.list = Fx.list.filter(q => L.has(q) || told.has(q) || !DROP.has(q.type));
    const H = HOLD[a.id]; if (hit && H && this.warp && this.warp.act === a && !e.finale) { const fin = e.blow.def.fin; this.warp.hold = (fin ? H[H.length - 1] : H[Math.min(e.blow.i, H.length - (HERO_FIN[a.id] ? 2 : 1))]) * (g === 'clean' ? 1 : 0.7) + (e.crit ? 0.035 : 0); const v = this.of(a.target); if (v && v.hit) v.hit.hold = this.warp.hold; if (typeof H63 !== 'undefined') H63.soften(this.warp, a, e.blow); }
    return r;
  };
  const finOf = a => a.fin && a.fin.blow && isFinite(a.fin.blow.L) ? a.fin.blow : null, endOf = a => { const f = finOf(a); return f ? f.L : a.blows[a.done ? Math.max(0, Math.min(a.bi, a.blows.length) - 1) : a.blows.length - 1].L; };

  // ---------------------------------------------------------------- fire a pixel at a time, in the shapes these moves need (the rest is js/ash-fire.js)
  // a picture a pixel at a time, kept between its drawings (Duo.cel); prep(t) once for each drawing gives what paints it
  const film = (q, name, T, hz, x, y, W, H, prep, o) => { let f = null, k = NaN; Duo.cel(q, name, T, hz, x, y, W, H, (X, Y, t) => { if (t !== k) { k = t; f = prep(t); } return f(X, Y); }, o); };
  // the moment its drawing just now is of. What grows is measured by this: a box that changed with every frame would be painted again every frame
  const tick = (T, hz, ph = 0) => (Math.floor(T * hz + ph + 1e-6) - ph) / hz;
  const bang = (q, name, T, side, o) => AF.blast(q, name, T, side, Object.assign(o, o.dt < 0.12 ? null : { dt: Math.max(0.12, o.dt - T + tick(T, 24, side > 0 ? 0 : 0.5)) }));
  // FIRE ON THE FLOOR, in whatever shape it lies there. o.src(t) gives (x, y) => how hot the floor is there (0 .. 1), and every bit of it burns up to o.len
  // high: the flames of what's further back stand behind the flames of what's nearer. side: -1 what lies behind the line o.yc, 1 what lies in front of it
  const stand = (q, name, T, side, o) => {
    const L = o.len, x0 = Math.round(o.x0), x1 = Math.round(o.x1), y0 = Math.round(o.y0 - L * 1.25), y1 = Math.round(o.y1), C = Duo.ramp(o.R || AF.pal()), sd = o.seed || 0, lean = o.lean || 0, dim = (side < 0 ? 0.88 : 1) * (o.dim || 1), gap = o.gap || (side > 0 ? 0.2 : 0.07);
    Duo.cel(q, name + side, T, o.hz || 24, x0, y0, x1 - x0, y1 - y0 + 1, null, { ph: side > 0 ? 0 : 0.5, paint: (g, t) => {
      const E = Duo.seen(), X0 = Math.max(Math.floor(E[0] / 40) * 40, x0), X1 = Math.min(Math.ceil(E[2] / 40) * 40, x1), Y0 = Math.max(Math.floor(E[1] / 40) * 40, y0), Y1 = Math.min(Math.ceil(E[3] / 40) * 40, y1 + 1), w = X1 - X0, h = Y1 - Y0; if (w <= 0 || h <= 0) return;
      const B = Duo.buf(w, h), D = B.D, bw = B.w, src = o.src(t);
      for (let i = 0; i < w; i++) {
        const X = X0 + i, dec = 1 / (L * (0.4 + 1.15 * Duo.nz(X * 0.075 + sd, t * 1.8 + 3))); let cur = 0; for (let j = h - 1; j >= 0; j--) {
          const Y = Y0 + j; cur -= dec; if (!side || (Y - o.yc) * side >= 0) { const s = src(X, Y); if (s > cur) cur = s; } if (cur <= 0) { cur = 0; D[j * bw + i] = 0; continue; }
          const xl = X + lean * Y, m = 0.5 + 0.5 * cur, z = 0.06 + cur * 0.92 + ((Duo.nz(xl * 0.1 + sd, Y * 0.045 + t * 3.6) - 0.5) * 0.98 + (Duo.nz(xl * 0.24 + sd + 9, Y * 0.1 + t * 6.6) - 0.5) * 0.5) * m; D[j * bw + i] = z < gap ? 0 : AF.tone(C, z * dim, X, Y);
        }
      }
      B.g.putImageData(B.im, 0, 0, 0, 0, w, h); g.drawImage(B.c, 0, 0, w, h, X0, Y0, w, h);
    } });
  };

  // HIM, GOING THROUGH THEM: a comet of fire, long and low. X the middle of its head, xe where its tail ends, d which way, cy how high it flies, fy the floor,
  // r how thick, mid: where they stand. It's in front of them until there and behind them after it. k: how alive
  const comet = (q, name, T, side, o) => {
    const { X, xe, d, r, mid, fy, cy } = o, k = o.k == null ? 1 : o.k, len = Math.max(14, (X - xe) * d), C = Duo.ramp(AF.pal()), nose = r * 1.5, sd = o.seed || 0; if (k < 0.04) return; let f0 = xe, f1 = X + d * nose; if (side > 0) f1 = d > 0 ? Math.min(f1, mid + 15) : Math.max(f1, mid - 15); else f0 = d > 0 ? Math.max(f0, mid - 48) : Math.min(f0, mid + 48); if ((f1 - f0) * d < 3) return; const a = Math.min(f0, f1), b = Math.max(f0, f1);
    film(q, name + side, T, 40, a - 4, cy - r * 1.9, b - a + 8, fy + 4 - cy + r * 1.9, t => (x, y) => {
      const c = (x + 0.5 - mid) * d + (Duo.nz(y * 0.13 + sd, t * 8) - 0.5) * 26; if (side > 0 ? c > 0 : c < -34) return 0; const s = (X - x) * d, f = s / len; if (f > 1 || s < -nose) return 0;
      const up = Math.max(0, f), yc = cy - 8 * up * up + (Duo.nz(s * 0.026 - t * 10, 4) - 0.5) * 13 * up, v0 = y + 0.5 - yc, hh = r * (s < 0 ? Math.sqrt(1 - (s / nose) ** 2) ** 1.3 : Math.pow(1 - f, 0.6)) * (0.7 + 0.62 * Duo.nz(s * 0.05 - t * 13 + 20, (v0 > 0 ? 9 : 2) + sd)) * (v0 < 0 ? 1.35 : 0.9) + 0.4, e = Math.abs(v0) / hh; if (e > 1.15) return 0;
      const n1 = Duo.nz(s * 0.02 - t * 9 + 30, y * 0.24 + sd), n2 = Duo.nz(s * 0.06 - t * 17 + 30, y * 0.5 + sd + 5), z = (s < 0 ? 0.8 + 0.22 * s / nose : 0.8 - 0.42 * f) - 0.5 * e ** 1.6 + (n1 - 0.5) * 1.0 + (n2 - 0.5) * 0.5 - (1 - k) * 0.9; if (z < (side > 0 ? 0.2 : 0.09)) return 0; return AF.tone(C, z * (side < 0 ? 0.92 : 0.98), x, y);
    });
  };
  // AND IT BREAKS OVER THEM: a long low arch of fire, up on his side of them, over their heads, down on the far side. x0, x1 where it stands on the floor, H how high.
  // go: how far its lip has come (0 .. 1), from: how far its foot has gone after it, k: how alive
  const breaker = (q, name, T, side, o) => {
    const { x0, x1, H, y, go, from } = o, k = o.k == null ? 1 : o.k, d = x1 > x0 ? 1 : -1, cx = (x0 + x1) / 2, rx = Math.abs(x1 - x0) / 2, C = Duo.ramp(AF.pal()), sd = o.seed || 0, top = H * (side > 0 ? 0.62 : 1.32), sk = o.skew || 0.3; if (k < 0.04 || go <= from + 0.02) return;
    film(q, name + side, T, 24, cx - rx * 1.3 - 6, y - top, rx * 2.6 + 12 + H * sk, top + 6, t => (x, py) => {
      const h0 = y + (side > 0 ? 4 : 0) - py, ex = ((x + 0.5 - cx) * d - sk * h0 + sk * 20) / rx, ey = h0 / H; if (ey < -0.02) return 0; const R = Math.hypot(ex, ey); if (R > 1.34) return 0; const s = 1 - Math.atan2(ey, ex) / PI, tear = Duo.nz(R * 9 + sd, s * 3 - t * 5) - 0.5; if (s > go + 0.16 * tear || s < from + 0.2 * tear) return 0;
      const lip = clamp((go - s) / 0.2, 0, 1), wob = Duo.nz(s * 9 - t * 7 + 20, sd) - 0.5, th1 = (0.6 - 0.26 * Math.sin(s * PI)) * (0.3 + 0.7 * lip), v = (1.02 + 0.32 * wob + 0.14 * (Duo.nz(s * 22 - t * 9 + 20, 7) - 0.5) - R) / th1; if (v < 0 || v > 2.4) return 0;
      const n1 = Duo.nz(s * 5 - t * 6.5 + 20, R * 9 + sd), n2 = Duo.nz(s * 15 - t * 12 + 20, R * 21 + 5); let z = (v < 1 ? 0.46 + 0.62 * v - 0.42 * v * v : 0.66 - 0.42 * (v - 1)) + (n1 - 0.5) * 1.0 + (n2 - 0.5) * 0.55 + 0.2 * (1 - lip) - (1 - k) * 0.95;
      if (side > 0) z -= clamp((h0 - H * 0.1) / (H * 0.42), 0, 1) * 1.0 + (1 - smooth01((Math.abs(ex + 0.1) - 0.35) / 0.4)) * clamp(h0 / 18, 0, 1) * 0.6; if (z < (side > 0 ? 0.36 : 0.08)) return 0; return AF.tone(C, z * (side < 0 ? 0.88 : 0.98), x, py);
    }, { ph: side > 0 ? 0 : 0.5 });
  };

  // what turns round a middle, looked up: the turn (0 .. 1023) and how far out each bit of the floor is, for a round of r
  const ROUND = {}, roundOf = (r, sq) => { const w = Math.ceil(r) + 2, h = Math.ceil(r * sq) + 2, k = w + '|' + h; let e = ROUND[k]; if (!e) { const W = w * 2 + 1, A = new Int16Array(W * (h * 2 + 1)), R = new Float32Array(A.length); for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++) { const i = (y + h) * W + x + w; A[i] = (Math.atan2(y / sq, x) / TAU + 1) * 1024 & 1023; R[i] = Math.hypot(x, y / sq) / r; } e = ROUND[k] = { w, h, W, A, R }; if (Object.keys(ROUND).length > 60) for (const n of Object.keys(ROUND).slice(0, 30)) if (n !== k) delete ROUND[n]; } return e; };
  const SIN = Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 1024 * TAU));
  // A WHIRLPOOL OF FIRE on the floor: two arms wound round (x, y), r out, turning. dir: which way. k: how alive; wound: how tight; eye: how far out it's still open
  const whirl = (q, name, T, side, o) => {
    const { x, y, r } = o, sq = o.sq || 0.29, k = o.k == null ? 1 : o.k, d = o.dir || 1; if (k < 0.05 || r < 8) return; const M = roundOf(Math.round(r / 6) * 6, sq), rr = M.w - 2;
    stand(q, name, T, side, { yc: y, x0: x - rr - 3, x1: x + rr + 4, y0: y - rr * sq, y1: y + rr * sq + 1, len: o.len * (0.4 + 0.6 * k), seed: o.seed, lean: 0, gap: side > 0 ? 0.26 : 0.07, src: t => {
      const cx = Math.round(x), cy = Math.round(y), off = Math.round(t * (o.spin || 1.5) * 1024) * d, wd = (o.wound || 1.5) * 1024, eye = o.eye || 0; return (X, Y) => {
        const i = X - cx + M.w, j = Y - cy + M.h; if (i < 0 || j < 0 || i >= M.W || j > M.h * 2) return 0; const n = j * M.W + i, R = M.R[n]; if (R > 1 || R < eye) return 0; const a = SIN[((M.A[n] * d * 2 - off * 2 * d + 65536 + Math.sqrt(R) * wd) | 0) & 1023];
        return (0.4 + 0.48 * a) * k * (1.12 - R * 0.42) * Math.min(1, (1 - R) * 7) * Math.min(1, (R - eye) * 9 + 0.15);
      }; } });
  };
  // THE TORNADO COMING DOWN: a spinning wedge of fire, its point under it. top, y: where it is, w how wide at the top
  const wedge = (q, name, T, side, o) => {
    const { x, y, top, w } = o, k = o.k == null ? 1 : o.k, H = y - top, C = Duo.ramp(AF.pal()), sd = o.seed || 0, d = o.dir || 1; if (H < 6 || k < 0.05) return;
    film(q, name + side, T, 40, x - w * 1.35, top - 22, w * 2.7, H + 24, t => (X, Y) => {
      const v = (y - Y) / H; if (v < 0) return 0; const hw = 5 + w * Math.pow(Math.min(v, 1), 0.8) + 7 * (Duo.nz(Y * 0.07 + t * 6, sd) - 0.5), u = (X + 0.5 - x - (o.lean || 0) * (y - Y)) / hw; if (u <= -1.12 || u >= 1.12) return 0; const a = Duo.asin(clamp(u, -1, 1)) * side, cs = Math.sqrt(Math.max(0, 1 - u * u));
      const b = Duo.nz(a * 2.1 + Y * 0.045 * d + t * 9 * -d * side + 40, Y * 0.02 + sd + (side > 0 ? 0 : 20)), n2 = Duo.nz(a * 5 + Y * 0.11 * d + t * 17 * -d * side + 40, Y * 0.05 + 7), tp = Math.max(0, v - 0.72 + 0.3 * (Duo.nz(X * 0.09, t * 6) - 0.5)) * 2.6; let z = 0.52 + 0.24 * (1 - v) + 0.12 * cs + (b - 0.5) * 1.25 + (n2 - 0.5) * 0.6 - tp - (1 - k) * 0.9 - Math.max(0, Math.abs(u) - 0.86) * 2.2; if (side > 0) z -= 0.2 + 0.3 * cs * clamp(v * 3, 0, 1); if (z < (side > 0 ? 0.4 : 0.08)) return 0; return AF.tone(C, z * (side > 0 ? 0.98 : 0.86), X, Y);
    });
  };

  // THE PHOENIX. Heat laid down in strokes in the shape of a bird, and then it burns like any other fire: upward, torn, never still.
  let HEATS = null; const heatOf = n => { if (!HEATS || HEATS.length < n) HEATS = new Float32Array(n + 8000); else HEATS.fill(0, 0, n); return HEATS; };
  // S: [x0, y0, r0, heat0, x1, y1, r1, heat1] each
  const strokes = (H, w, h, x0, y0, S) => { for (const [ax, ay, ar, ai, bx, by, br, bi] of S) { const m = Math.max(ar, br) + 1, X0 = Math.max(0, Math.floor(Math.min(ax, bx) - m - x0)), X1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + m - x0)), Y0 = Math.max(0, Math.floor(Math.min(ay, by) - m - y0)), Y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + m - y0)), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const px = x + x0 + 0.5 - ax, py = y + y0 + 0.5 - ay, s = clamp((px * dx + py * dy) / L, 0, 1), d = Math.hypot(px - dx * s, py - dy * s), r = ar + (br - ar) * s; if (d >= r) continue; const v = (ai + (bi - ai) * s) * (1 - 0.55 * (d / r) ** 2), i = y * w + x; if (v > H[i]) H[i] = v; } } };
  // one wing from its shoulder (x, y), s which side: the arm's three bones a1, a2, a3 (degrees up from level), lo the way the feathers by the body hang, sc how big
  const wingOf = (x, y, s, sc, W) => {
    const dir = a => [s * Math.cos(a * D2R), -Math.sin(a * D2R)], S = [], go = (p, a, l) => { const v = dir(a); return [p[0] + v[0] * l * sc, p[1] + v[1] * l * sc]; }, A = [x, y], B = go(A, W.a1, 27), C2 = go(B, W.a2, 31), E = go(C2, W.a3, 20), at = u => (u < 0.36 ? [lerp(A[0], B[0], u / 0.36), lerp(A[1], B[1], u / 0.36)] : u < 0.76 ? [lerp(B[0], C2[0], (u - 0.36) / 0.4), lerp(B[1], C2[1], (u - 0.36) / 0.4)] : [lerp(C2[0], E[0], (u - 0.76) / 0.24), lerp(C2[1], E[1], (u - 0.76) / 0.24)]), N = 12;
    for (let i = 0; i < N; i++) { const u = i / (N - 1), p = at(0.08 + 0.92 * u), g = lerp(W.lo, W.a3 + W.tip, u ** 1.25), v = dir(g), len = (u < 0.45 ? 34 + 26 * u : 46 + 34 * Math.sin((u - 0.45) / 0.55 * 2.2)) * (W.len || 1) * sc, b = [p[0] + v[0] * len, p[1] + v[1] * len], c = dir(g - 16), e = [p[0] + (v[0] * 0.62 + c[0] * 0.5) * len * 1.04, p[1] + (v[1] * 0.62 + c[1] * 0.5) * len * 1.04]; S.push([p[0], p[1], 7.6 * sc, 0.9, (p[0] + b[0]) / 2, (p[1] + b[1]) / 2, 6 * sc, 0.74], [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2, 6 * sc, 0.74, lerp(b[0], e[0], 0.5), lerp(b[1], e[1], 0.5), 2.4 * sc, 0.42]); }
    S.push([A[0], A[1], 9 * sc, 1.05, B[0], B[1], 6.6 * sc, 1], [B[0], B[1], 6.6 * sc, 1, C2[0], C2[1], 5 * sc, 0.98], [C2[0], C2[1], 5 * sc, 0.98, E[0], E[1], 3 * sc, 0.86]); return S;
  };
  // S burning: the heat is taken from a little way up its stream (o.fx, o.fy: which way it's blown), so its ends run out into flames
  const burnt = (q, name, T, hz, x0, y0, w, h, S, o) => { Duo.cel(q, name, T, hz, x0, y0, w, h, null, { ph: o.ph || 0, paint: (g, t) => {
    const E = Duo.seen(), X0 = Math.max(Math.round(x0), Math.floor(E[0])), Y0 = Math.max(Math.round(y0), Math.floor(E[1])), W = Math.min(Math.round(x0 + w), Math.ceil(E[2])) - X0, HH = Math.min(Math.round(y0 + h), Math.ceil(E[3]), o.floor == null ? 1e9 : Math.round(o.floor)) - Y0; if (W < 2 || HH < 2) return; const H = heatOf(W * HH), B = Duo.buf(W, HH), D = B.D, bw = B.w, C = Duo.ramp(o.R || AF.pal()), sd = o.seed || 0, k = o.k == null ? 1 : o.k, dim = o.dim || 1, fx = o.fx || 0, fy = o.fy == null ? 1 : o.fy, tear = o.tear == null ? 11 : o.tear, gap = o.gap || 0.1; strokes(H, W, HH, X0, Y0, S);
    for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const X = x + X0, Y = y + Y0, n1 = Duo.nz(X * 0.085 + sd + t * fx * 5, Y * 0.05 - t * fy * 5), a = n1 * n1 * tear, sx = x - fx * a + (n1 - 0.5) * 3 | 0, sy = y - fy * a | 0; if (sx < 0 || sy < 0 || sx >= W || sy >= HH) { D[y * bw + x] = 0; continue; } const v = H[sy * W + sx]; if (v <= 0) { D[y * bw + x] = 0; continue; } const z = v * 0.92 - 0.06 + (Duo.nz(X * 0.14 + sd + 5, Y * 0.08 - t * fy * 8) - 0.5) * 0.62 - (1 - k) * 1.0 - a * 0.008; D[y * bw + x] = z < gap ? 0 : AF.tone(C, z * dim, X, Y); }
    B.g.putImageData(B.im, 0, 0, 0, 0, W, HH); g.drawImage(B.c, 0, 0, W, HH, X0, Y0, W, HH);
  } }); };

  // THE SUN. x, y where its middle would stand on the floor, R how big, r how far up it is (0 .. 1: half of it out of the ground), rim: its near edge, in front of
  // whoever stands in it, and nothing over their knees. o.cut: { a, open, eat }: cut in two along a line through its middle (a: radians), the halves open pixels apart
  const sunny = (q, name, T, rim, o) => {
    const { x, y, R, r } = o, sq = 0.24, k = o.k == null ? 1 : o.k, C = Duo.ramp(o.pal || (AF.pal() === AF.RED ? AF.RED : SUNP)), cy = y + R * (1 - r), rf = Math.sqrt(Math.max(0, R * R - (cy - y) ** 2)), ry = rf * sq, cut = o.cut, op = cut ? cut.open : 0, eat = cut ? cut.eat || 0 : 0, W = R * 1.3 + op; if (rf < 6 || k < 0.04) return; const top = rim ? y - 8 : cy - R * 1.3 - op * 0.3, bot = y + ry + 2, ca = cut ? Math.cos(cut.a) : 0, sa = cut ? Math.sin(cut.a) : 0;
    film(q, name + rim, T, o.hz || 20, x - W, top, W * 2, bot - top, t => (px, py) => {
      let dx = px + 0.5 - x, dy = py + 0.5 - cy, seam = 9, gone = 0;
      if (cut) { const c = dx * sa - (py + 0.5 - (y - R * r * 0.5)) * ca, sd = c > 0 ? 1 : -1, m = Math.abs(c) - op; if (m < 0) return 0; const roll = cut.roll * sd, bx = dx - sd * op, by = py + 0.5 - y, cr = Math.cos(-roll), sr = Math.sin(-roll); dx = bx * cr - by * sr; dy = bx * sr + by * cr + y - cy; seam = m; gone = sd; }
      const Y = dy + cy, d2 = dx * dx + dy * dy, d = Math.sqrt(d2), fl = Math.abs(dx) < rf ? y + ry * Math.sqrt(1 - (dx / rf) ** 2) : y; if (py > (Math.abs(px + 0.5 - x) < rf + op ? y + ry * Math.sqrt(Math.max(0, 1 - ((px + 0.5 - x) / (rf + op)) ** 2)) : y) || Y > fl + (cut ? 6 : 0)) return 0;
      if (rim) { if (Math.abs(dx) >= rf - 1) return 0; const up = fl - py, lim = 9 + 20 * Duo.nz(px * 0.09, t * 1.7 + py * 0.03); if (up > lim) return 0; const z = 0.92 - 0.62 * (up / lim) + (Duo.nz(px * 0.07, py * 0.12 + t * 2.2) - 0.5) * 0.9 - (1 - k) - eat - 0.6 * Math.max(0, 1 - up / (3 + 5 * Duo.nz(px * 0.11 + 5, t * 1.3))); return z < 0.24 ? 0 : AF.tone(C, z, px, py); }
      if (d > R && Y < y) {          // (its corona: long flames that stand off it, lean and curl, and let go)
        const o2 = (d - R) / (R * 0.3); if (o2 > 1) return 0; const nx = dx / d * R * 0.05 + 20, ny = dy / d * R * 0.05 + 20, sw = o2 * 0.9, z = 0.5 - 0.66 * o2 + (Duo.nz(nx * 1.5 - sw * ny * 0.05 + t * 0.25, ny * 1.5 + sw * nx * 0.05 - o2 * 0.8) - 0.5) * 1.1 + (Duo.nz(nx * 3.6 + sw * 2 + 7, ny * 3.6 - t * 1.9 + o2 * 3) - 0.5) * 0.7 - (1 - k) - eat; return z < 0.1 ? 0 : AF.tone(C, z * 0.8, px, py);
      }
      if (d > R * 1.02) return 0; const u = Math.min(1, d / R), mu = Math.sqrt(1 - u * u), b = 1 / (0.42 + 0.58 * mu), tx = dx * b / 17 + 30, ty = dy * b / 17 + 30, wx = Duo.nz(tx * 0.45 + t * 0.35, ty * 0.45) * 2.4, wy = Duo.nz(tx * 0.45 + 9, ty * 0.45 - t * 0.3) * 2.4;
      const g1 = Math.abs(Duo.nz(tx * 1.25 + wx, ty * 1.25 + wy + t * 0.5) - 0.5) * 2, g2 = Math.abs(Duo.nz(tx * 2.7 + wy + 11, ty * 2.7 + wx - t * 0.7) - 0.5) * 2, big = Duo.nz(tx * 0.32 + 5, ty * 0.32 + t * 0.12) - 0.5; let z = 0.02 + 0.4 * Math.pow(mu, 0.75) + 0.36 * Math.min(1, g1 * 2.1) * (0.35 + 0.65 * mu) + 0.13 * Math.min(1, g2 * 2) - 0.05 + big * 0.55;
      if (seam < 16) z += 0.75 * (1 - seam / 16) ** 1.4 * (1 - eat); if (eat > 0) { const n = Duo.nz(dx * 0.05 + 30, dy * 0.05 + 30) * 0.65 + Duo.nz(dx * 0.13 + 30, dy * 0.13 + 9) * 0.35, m = n - eat * 1.15 + 0.1; if (m < 0) return 0; if (m < 0.06) z = 0.44; else z -= eat * 0.3; } z -= (1 - k); return z < 0.03 ? 0 : AF.tone(C, z, px, py);
    }, { ph: rim ? 0.5 : 0 });
  };
  const SUNP = ['#2a050c', '#5c0e12', '#9a2214', '#d24a16', '#f58222', '#ffb84a', '#ffe9b0'];

  // THE BREATH IN: everything round (x, y) drawn into one dark point: long threads of fire running inward, bent a little as they go. R how far out it reaches, dark: how big
  // the hole is, k: how hard it pulls. side: -1 behind them, 1 what crosses in front (thin, and none of it near the middle of them)
  const inhale = (q, name, T, side, o) => {
    const { x, y, R } = o, sq = o.sq || 0.72, k = o.k, C = Duo.ramp(AF.pal()), fl = o.floor == null ? 1e9 : o.floor, hole = o.dark || 6, near = o.near || 0; if (k < 0.04) return; const M = roundOf(R, sq), cx = Math.round(x), cy = Math.round(y);
    film(q, name + side, T, 30, cx - R, cy - R * sq, R * 2, Math.min(R * sq, fl - cy) + R * sq, t => (X, Y) => {
      const i = X - cx + M.w, j = Y - cy + M.h; if (i < 0 || j < 0 || i >= M.W || j > M.h * 2) return 0; const n = j * M.W + i, u = M.R[n]; if (u > 1) return 0; const d = u * R; if (d < hole) return 0; if (fl - Y < 9 * Duo.nz(X * 0.13 + 30, t * 3)) return 0; const a = M.A[n] / 1024 * 64, lg = Math.sqrt(u) * 5, z0 = Duo.nz(a * 0.75 + lg * 0.7, u * 1.9 + t * 4.4), z1 = Duo.nz(a * 1.5 + lg * 1.4 + 20, u * 3.6 + t * 8);
      const edge = u > near ? 1 : (u / near) ** 2; let z = (z0 * 0.62 + z1 * 0.5 - 0.5) * 2.3 * (1 - u * 0.62) + 0.24 - 0.5 * u - (1 - k) * 0.9; if (d < hole + 7) z += 0.3 * (1 - (d - hole) / 7); if (side > 0) z = z * (0.2 + 0.8 * edge) - 0.2; return z < (side > 0 ? 0.42 : 0.12) ? 0 : AF.tone(C, z * (side > 0 ? 0.95 : 0.86), X, Y);
    }, { ph: side > 0 ? 0 : 0.5 });
  };
  // THE DOOR OF FIRE: it goes off along the floor away from him, a wall of it with a great roll at its front. x where it starts, d which way, L how far it gets, H how high,
  // fy the floor, dt since it went. tilt: how far its top is thrown ahead of its foot. At the very end what's left of it is dark smoke with its light inside
  const SMK = ['#120a10', '#1e1016', '#34161a', '#5a201a', '#8e3018'];
  const door = (q, name, T, side, o) => {
    const { x, d, L, H, fy } = o, life = o.life || 0.9, hz = o.dt < 0.12 ? 40 : 24, dt = o.dt < 0 ? -1 : Math.max(0, o.dt - T + tick(T, hz, side > 0 ? 0 : 0.5)); if (dt < 0 || dt >= life) return; const C = Duo.ramp(AF.pal()), K = Duo.ramp(SMK), sd = o.seed || 0, go = 1 - Math.exp(-dt / (o.fast || 0.09)), F = L * (0.16 + 0.84 * go) + 26 * dt, die = clamp((dt - life * 0.2) / (life * 0.62), 0, 1), smoke = clamp((dt - life * 0.42) / (life * 0.58), 0, 1), Hh = H * (0.5 + 0.5 * go), back0 = o.back == null ? 30 : o.back, tilt = o.tilt || 0, lift = 30 * die * die, rR = Hh * 0.5, tail = L * 0.86 * smooth01((dt - life * 0.22) / (life * 0.6)), xa = Math.min(x - d * back0, x + d * (F + 50)), xb = Math.max(x - d * back0, x + d * (F + 50)), top = fy - Hh * 1.4 - lift, y0 = side > 0 ? Math.max(top, fy - H * 0.5) : top;
    film(q, name + side, T, hz, xa, y0, xb - xa, fy + 5 - y0, t => (X, Y) => {
      const h = fy + (side > 0 ? 5 : 0) - Y - 6 * Duo.nz(X * 0.07 + 9, dt * 5 + side); if (h < 0) return 0; const s = (X + 0.5 - x) * d - tilt * h * 0.6, f = s / F; if (s < -back0) return 0;
      // (its top line: up off them, higher all the way to the roll, round at the front, and it bulges)
      const p = clamp((s + back0) / (F * 0.7 + back0), 0, 1), body = Hh * (0.42 + 0.58 * Math.sin(p * PI / 2)), fr = (s - (F - rR)) / rR, cap = fr > 0 ? Math.sqrt(Math.max(0, 1 - fr * fr)) : 1, b1 = Duo.nz((s - F) * 0.036 + 30, h * 0.03 - t * 1.6 + sd), tl = (body * cap) * (0.66 + 0.62 * b1) + lift; if (h > tl * 1.12 || fr > 1.05) return 0;
      // (what's in it turns over as it goes: down at the front, back along the floor)
      const cxr = F - rR, ddx = s - cxr, ddy = h - Hh * 0.46, rr = Math.hypot(ddx, ddy) / rR, ph = rr < 1.5 ? (1.5 - rr) * 1.4 + t * 2.2 : 0, cs = Math.cos(ph), sn = Math.sin(ph), ax = rr < 1.5 ? ddx * cs - ddy * sn : ddx, ay = rr < 1.5 ? ddx * sn + ddy * cs : ddy;
      const n1 = Duo.nz(ax * 0.03 + 30, ay * 0.042 + 20 + sd - dt * 1.4), n2 = Duo.nz(ax * 0.08 + 30, ay * 0.105 + 11), n3 = Duo.nz(s * 0.12 - t * 7 + 40, h * 0.24 + sd), e = h / tl; let z = 1.0 - 0.6 * e ** 1.7 - 0.12 * Math.max(0, f) + (n1 - 0.5) * 1.15 + (n2 - 0.5) * 0.72 + (n3 - 0.5) * 0.34 - Math.max(0, fr - 0.42 + 0.9 * (n2 - 0.5) + 0.5 * (n1 - 0.5) + 0.3 * die) * 2.1 - Math.max(0, e - 0.76) * 2.2; if (s < 0) z -= 0.55 * (-s / back0) ** 1.4;
      if (s < tail) z -= 1.1 * clamp((tail - s) / (L * 0.3), 0, 1); if (die > 0) z -= die * 0.62; if (side > 0) { z -= clamp((h - 5) / (H * (s < 34 ? 0.22 : 0.36)), 0, 1) * 1.05; return z < 0.4 ? 0 : AF.tone(C, z * 0.98, X, Y); }
      const hole = n1 * 0.6 + n2 * 0.4 < die * 0.82 - 0.1; if (z > 0.34 && !hole) return AF.tone(C, z * 0.9, X, Y); if (smoke > 0) { const m = 0.7 * (1 - e) - Math.max(0, e - 0.6) * 1.4 + (n1 - 0.5) * 0.9 + (n2 - 0.5) * 0.6 + 0.42 - smoke * 1.05 - 1.5 * clamp((tail - s) / (L * 0.24), 0, 1) - 0.8 * clamp((26 - s) / 40, 0, 1) - Math.max(0, fr + 0.15 + 1.3 * (n2 - 0.5) + 0.7 * (n1 - 0.5)) * 1.5; if (m < 0.1) return 0; const lit = (1 - smoke) * 1.2 * (1 - e) + (n2 - 0.5) * 0.9; return K[clamp(lit * 4 + (bayer(X, Y) - 0.5) * 0.9 + 0.6 | 0, 0, 4)]; } return z < 0.08 || hole ? 0 : AF.tone(C, z * 0.9, X, Y);
    }, { ph: side > 0 ? 0 : 0.5 });
  };

  // ---------------------------------------------------------------- standing them in the fight
  // at() says who it's drawn just behind (nobody: over everyone), asked again every frame: who is in front changes. go(q, T, t): T since it began, t the clock
  FX_KINDS.abLay = (q, e, u, dt, t) => { if (e.go(q, dt, t) === false) e.life = 0; }; FX_KINDS.abLow = FX_KINDS.abLay; FX_FLOOR.add('abLow');
  const lay = (at, t0, life, go) => Fx.kind('abLay', { at, hitBehind: at ? at() : null, t0, life, go, x: 0, y: 0 }), low = (t0, life, go) => Fx.kind('abLow', { t0, life, go, x: 0, y: 0 });
  const lit = (V, x, y, r, t0, life, a) => AF.put(V, { t0, life, light: { x, y, r, a } });
  // the light of it on them, and where it went through them: cuts [x, y, angle, seconds since the first] from their feet
  const onThem = (V, u, at, t0, life, k, cuts = [], w = 7) => lay(at, t0, life, (q, T) => { const v = V.of(u); if (!v || !v.st || v.alpha === 0) return; if (!u.down) AF.heat(q, v, k(T)); for (const c of cuts) { const s = T - (c[3] || 0); if (s >= 0 && s < 0.6) AF.wound(q, v, c[0], c[1], c[2], 1 - s / 0.6, w); } });
  const sizeOf = (V, u) => { const A = V.artOf(u), f = A.front || 0; return { tall: clamp(A.tall || (f ? 46 : 62), 34, 104), f }; };
  // (LEVEL: on the same row as whoever he hits he was drawn behind them, and the near half of his fire with him)
  const LEVEL = new Set(['phoenixSpiral', 'backdraft', 'wildfire', 'firebreak']), draw1 = View.draw; View.draw = function (q, t) { const a = this.F && (this.F.act || (this.shownLast && this.shownLast(t))), v = a && a.actor && (a.abOrd || his(a) && LEVEL.has(a.id) && a.target) && this.of(a.actor), y = !v ? null : a.abOrd ? a.abOrd(t) : v.y > a.target.y - 0.5 ? Math.max(v.y, a.target.y + 0.6) : null; if (y != null) v.ord = { t, y }; return draw1.apply(this, arguments); };          // (he goes from in front of them to behind them inside one move)

  // ================================================================ BLAZING RUSH
  // He is the fire. Each time through he's a comet of it: over them on our side, out behind them on the far one, and it drags what burns on them along. Where he ran
  // the floor burns, low, with a crest running after him, and the two tracks cross under them. Last: both run back in to where they cross, and it breaks over them the way he goes
  const LANE = 11, laneY = (R, d, x) => R.y - d * LANE * Math.tanh((x - R.x) / 70);
  const rushAt = (V, a, t, dir) => {
    const u = a.target, hv = V.of(a.actor), z = sizeOf(V, u), S = clamp(z.tall / 58, 0.85, 1.3), R = a.abR = { x: u.x, y: u.y + 1, dir, P: [], S, tall: z.tall, over: false, t0: t }, by = () => (R.over ? null : a.actor), far = () => rear(V, [a.actor, u]), r = clamp(z.tall * 0.4, 18, 27), cy = u.y - clamp(z.tall * 0.32, 17, 24);
    R.far = far; R.by = by; R.r = r; R.cy = cy; a.abOrd = s => (R.P.length ? u.y + (R.over ? -1.3 : 1.3) : null);
    // what burns on the floor: each time through is a line, crossing the other under them. Low fire along it, the crest where he is, then it runs on by itself
    const src = s => {
      const f = finOf(a), L = endOf(a), in_ = f ? in2((s - f.L + 0.36) / 0.35) : 0, off = f ? (s > f.L ? 1 : 0) : smooth01((s - L - 0.34) / 0.6); if (off >= 1) return null; const leap = R.leap == null || s < R.leap ? 0 : Math.min(1, (s - R.leap) / 0.05) * (1 - smooth01((s - R.leap - 0.12) / 0.4));
      const W = R.P.filter(p => p.hi - p.lo > 8 && !p.fin).map(p => { const age = s - p.T, run = p.X + p.d * 46 * smooth01((age - 0.12) / 0.5), lo = lerp(p.lo, R.x, in_ * 0.96), hi = lerp(p.hi, R.x, in_ * 0.96); return { d: p.d, lo, hi, run, cr: 0.72 * (1 - smooth01((age - 0.14) / 0.5)), b: (0.5 + 0.22 * Math.exp(-Math.max(0, age) * 3) + 0.2 * in_) * (1 - off) * p.k }; }); if (!W.length) return null;
      return (x, y) => { let m = 0; for (const p of W) { if (x < p.lo - 3 || x > p.hi + 3) { if (p.cr < 0.05 || (x - p.run) * p.d > 8) continue; } const w = Math.abs(y - laneY(R, p.d, x)); if (w > 3.4) continue; const e = Math.min(1, (x - p.lo + 3) / 16) * Math.min(1, (p.hi - x + 3) / 7), c = (x - p.run) * p.d; let v = p.b * Math.max(0, e); if (p.cr > 0.02 && c < 9) v = Math.max(v, v + p.cr * Math.exp(-(((c + 7) / (c > -7 ? 9 : 26)) ** 2)) * (1 - off)); if (in_ > 0) { const g = Math.min(Math.abs(x - p.lo), Math.abs(x - p.hi)); v += 0.6 * in_ * Math.exp(-((g / 20) ** 2)); } if (leap > 0) v += 0.55 * leap * Math.exp(-(((x - R.x) / 42) ** 2)); v *= 1 - w / 6.5; if (v > m) m = v; } return m; };
    }, box = s => { let lo = 1e9, hi = -1e9; for (const p of R.P) { lo = Math.min(lo, p.lo); hi = Math.max(hi, p.hi, p.d > 0 ? p.X + 50 : -1e9); if (p.d < 0) lo = Math.min(lo, p.X - 50); } const f = finOf(a), g = f ? in2((s - f.L + 0.36) / 0.35) : 0, l = R.leap != null && s > R.leap ? 1 - smooth01((s - R.leap - 0.1) / 0.5) : 0; return { yc: R.y, x0: lo - 6, x1: hi + 8, y0: R.y - LANE - 2, y1: R.y + LANE + 3, len: 25 + 26 * g + 22 * l, seed: 5, lean: 0.3, gap: null, src: t2 => o.f }; }, o = {};
    const track = side => (q, T, s) => { if (s > R.end) return false; const f = src(s); if (!f || !R.P.length) return; o.f = f; stand(q, 'abRush', s, side, box(s)); };
    lay(far, t, 9, track(-1)); lay(null, t, 9, track(1));
    // and what that leaves: black, with the last of the fire in its cracks
    low(t, 9, (q, T, s) => {
      if (s > R.end + 1.5) return false; if (!R.P.length) return; const B = box(s), C = Duo.ramp(AF.pal()), K = Duo.hex('#150a10', 190), off = smooth01((s - R.end - 0.5) / 0.9), hot = 1 - smooth01((s - R.end + 0.3) / 1.2); Duo.cel(q, 'abRushF', s, 12, B.x0, B.y0 - 4, B.x1 - B.x0, B.y1 - B.y0 + 8, (x, y) => { let m = 9; for (const p of R.P) if (x > p.lo + 4 && x < p.hi) m = Math.min(m, Math.abs(y - laneY(R, p.d, x))); const n = Duo.nz(x * 0.12, y * 0.4 + 3); if (m > 1.6 + 4 * n || bayer(x, y) < off) return 0; const c = Math.abs(Duo.nz(x * 0.1 + 7, y * 0.3) - 0.5) * 2; return c < 0.2 * hot ? C[c < 0.07 * hot ? 5 : c < 0.13 * hot ? 4 : 3] : K; });
    });
    // him, or in the last press before his own last run, the fire he throws along his track off his blade
    const com = side => (q, T, s) => { for (let i = 0; i < R.P.length; i++) { const p = R.P[i], age = s - p.T; if (age > 0.42) continue; const k = (1 - smooth01((age - 0.14) / 0.26)) * p.k; const X = s < p.T + 0.42 ? V.of(a.actor).x : p.X; comet(q, 'abCom' + (i & 1), s, side, { X: X + p.d * 5, xe: lerp(p.x0, X, in2((age + 0.05) / 0.36)), d: p.d, r: r * (p.fin ? 1.2 : 1), mid: R.x, cy, fy: R.y, k, seed: 3 + i * 4 }); } if (R.dart) { const b = s - R.dart.T, x = lerp(R.dart.x, R.x + dir * 74, out3((b + 0.07) / 0.2)); if (b > -0.07 && b < 0.26) comet(q, 'abDart', s, side, { X: x, xe: lerp(R.dart.x, x, in2((b + 0.02) / 0.42)), d: dir, r: r * 0.72, mid: R.x, cy: cy + 1, fy: R.y, k: 1 - smooth01((b - 0.06) / 0.2), seed: 9 }); } if (s > R.end) return false; };
    lay(far, t, 9, com(-1)); lay(by, t, 9, com(1));
    lay(by, t, 9, (q, T, s) => { if (s > R.end) return false; const v = V.of(u); if (!v || v.alpha === 0) return; let k = 0; for (const h of R.H || []) { const d = s - h.t; if (d < 0) continue; k = Math.max(k, h.k * (1 - smooth01((d - 0.1) / 0.5))); if (d < 0.55) AF.wound(q, v, 0, cy - u.y + h.y, h.a, 1 - d / 0.55, h.w); } if (!u.down) AF.heat(q, v, Math.max(k, 0.34 * Math.min(1, (R.H || []).length) * (s < endOf(a) ? 1 : 0))); });
    lit(V, u.x, u.y - 12, 120, t, 9, T => { let k = 0; for (const p of R.P) k = Math.max(k, (1 - smooth01((R.t0 + T - p.T - 0.1) / 0.6)) * clamp((R.t0 + T - p.T + 0.16) / 0.12, 0, 1)); return Math.max(k, R.t0 + T < endOf(a) + 0.4 ? 0.4 * Math.min(1, R.P.length) : 0); });
    return R;
  };
  ACT.blazingRush = (V, a, t, due, dir) => {
    const hv = V.of(a.actor), b = a.blows, f = finOf(a), u = a.target; if (!hv || t < b[0].L - 0.17 || a.gone) return; let R = a.abR; if (!R) { if (a.done) return; R = rushAt(V, a, t, dir); }
    const L = endOf(a); R.end = L + (f ? 0.9 : 1);
    [[0, dir], [1, -dir], [3, dir]].forEach(([i, d], n) => { const B = i === 3 ? f : b[i]; if (!B || !isFinite(B.L) || t < B.L - (n === 0 ? 0.17 : 0.1) || (a.done && i < 3 && a.bi < i)) return; let p = R.P[n]; if (n && !R.P[n - 1]) return; if (!p) p = R.P[n] = { d, T: B.L, x0: hv.x, X: hv.x, xe: hv.x, lo: hv.x, hi: hv.x, k: 1, fin: i === 3 }; p.T = B.L; if (t < B.L + 0.42) { p.X = hv.x; const e = t > B.L + 0.24 ? R.x + d * 44 : hv.x; p.lo = Math.min(p.lo, hv.x, e); p.hi = Math.max(p.hi, hv.x, e); if (n === 0) p.lo = Math.max(p.lo, R.x - dir * 1e4, dir > 0 ? p.x0 + 34 : -1e9); if (n === 0 && dir < 0) p.hi = Math.min(p.hi, p.x0 - 34); } p.xe = lerp(p.x0, p.X, in2((t - B.L + 0.05) / 0.36)); R.over = (hv.x - R.x) * d > (p.fin ? 14 : 4); });
    const last = R.P[R.P.length - 1]; if (last && t > last.T + 0.5 && last.d < 0) R.over = false;          // (back on our side of them)
  };

  // ================================================================ PHOENIX SPIRAL
  // the pose of a thing at s, between its keys [when, {...}, how]
  const mixW = (a, b, k) => { const o = {}; for (const n in b) o[n] = typeof b[n] === 'number' && typeof a[n] === 'number' ? lerp(a[n], b[n], k) : b[n]; return o; };
  const keysAt = (K, s) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; const a = K[i], b = K[Math.min(K.length - 1, i + 1)]; if (a === b) return Object.assign({}, a[1]); let k = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); k = b[2] === 'in' ? k * k : b[2] === 'out' ? 1 - (1 - k) ** 2 : b[2] === 'back' ? back1(k) : smooth(k); return mixW(a[1], b[1], k); };
  // his cuts on the way up and the big one down, where the old fire along the blade was (it burnt out white in the middle of the tornado): the same arc, dark with one lit edge and a little fire off it. a0 -> a1 in degrees
  FX_KINDS.abArc = function (q, e, u, dt, t) {
    const F = fire(), life = 0.3, off = smooth01((dt - 0.1) / (life - 0.1)), P2 = []; if (off >= 1) return; for (let i = 0; i <= 18; i++) { const a = lerp(e.a0, e.a1, i / 18) * D2R; P2.push([e.x + e.dir * Math.cos(a) * e.r, e.y - Math.sin(a) * e.r * e.ry]); }
    const to = clamp(0.25 + dt / e.sweep, 0, 1), up = e.a1 > e.a0 ? 1 : -1, W = e.w * (e.r > 35 ? 0.62 : 0.56); burn(q, P2.slice(Math.floor(7 * off), Math.ceil(2 + 17 * to)), 2.6 + W * 0.25, 0.7 * (1 - off), e.h * 0.4, t, e.seed || 5, { wind: -e.dir * 0.25, tip: 0.35 });
    cut(q, P2, W * (1 - off) ** 0.7, [F[0], F[1], F[2], F[4], F[6]], { from: 0.6 * off, to, side: -up * e.dir, peak: 0.7, tail: 0.9 });
  };
  // the slam. The tornado stays as it was until he dives; then all of it comes down on them with him, narrow end first, and it's driven flat: a whirlpool of fire turning
  // round their feet. If there's a last hit it draws in and climbs again, and the bird comes up through them out of it
  ACT.phoenixSpiral = (V, a, t, due, dir) => {
    const n = a.blows.length - 1 - (a.fin && finOf(a) ? 1 : 0), b = a.blows[n], u = a.target; if (a.done && a.psTor && a.bi < a.blows.length - 1 - (a.fin ? 1 : 0)) for (const p of [a.psTor, a.psTorF]) if (p) p.tEnd = Math.min(p.tEnd, endOf(a) + 0.24);          // (they fell before the slam: the tornado goes with them, not on turning over nobody)
    if (!b || b.def.fin || !isFinite(b.L) || (a.done && a.bi < n) || !due('ab-fall', b.L - 0.16)) return; const z = sizeOf(V, u), S = clamp(z.tall / 58, 0.9, 1.3), W = a.abN = { x: u.x + dir * 1, y: u.y + 1, L: b.L, S, tall: z.tall }, T0 = b.L - 0.16, by = () => a.actor, far = () => rear(V, [a.actor, u]);
    const fall = side => (q, T0q, s) => { const T = Math.max(0, tick(s, 40) - T0), f = in2(T / 0.16), h = out3((T - 0.16) / 0.16), top = lerp(lerp(W.y - 158, W.y - z.tall * 0.62, f), W.y - 15, h), k = 1 - smooth01((T - 0.22) / 0.12); if (k <= 0) return false; wedge(q, 'abWedge', s, side, { x: W.x + 9 * (1 - f), y: W.y + 1, top, w: lerp(lerp(38, 52 + z.f * 0.6, f), 84 + z.f * 0.6, h) * S, k: k * clamp(T / 0.05, 0.4, 1), dir: 1, lean: 0.06, seed: 5 }); }; lay(far, T0, 0.4, fall(-1)); lay(by, T0, 0.4, fall(1));
    { const P = AF.line([u.x - dir * 34, W.y - z.tall - 62], [u.x + dir * (12 + z.f * 0.3), W.y - 2], -26 * dir, 24); lay(by, b.L - 0.07, 0.56, (q, T, s) => AF.swipe(q, 'abDown', s, P, 9.5 * S, { from: 0.74 * in2((T - 0.07) / 0.26), to: clamp(0.14 + 0.9 * T / 0.07, 0, 1), age: Math.max(0, T - 0.07), life: 0.46, hot: dir, licks: 14, seed: 6, peak: 0.8 })); }
    const eddy = side => (q, T, s) => { const f = finOf(a), g = out3((T - 0.13) / 0.3), pull = f ? in2((s - f.L + 0.36) / 0.36) : 0, gone = f ? smooth01((s - f.L - 0.02) / 0.3) : smooth01((T - 0.62) / 0.5), r = lerp(lerp(24, 88 * S + z.f * 0.6, g), 32 + z.f * 0.7, pull); if (T < 0.13) return; if (gone >= 1) return false; whirl(q, 'abEddy', s, side, { x: W.x, y: W.y + 1, r, len: lerp(lerp(side > 0 ? 46 : 86, 25, out3((T - 0.13) / 0.26)), side > 0 ? 26 : 62, pull), k: (1 - gone) * (0.92 + 0.12 * pull), dir: 1, spin: 1.3 + 1.1 * pull, seed: 3 }); }; lay(far, T0, 4, eddy(-1)); lay(by, T0, 4, eddy(1));
  };
  // THE PHOENIX. s seconds since the blow: how its wings are (three bones, degrees up from level). They're shut round them, they open, and one great beat takes it up and out
  const PH = [[0, { a1: 70, a2: 82, a3: 92, lo: 20, tip: 4, len: 0.62 }], [0.13, { a1: 38, a2: 20, a3: 44, lo: -80, tip: 12, len: 1 }, 'back'], [0.3, { a1: 54, a2: 44, a3: 68, lo: -66, tip: 10, len: 1.04 }], [0.4, { a1: 64, a2: 62, a3: 82, lo: -54, tip: 8, len: 1.04 }], [0.54, { a1: -8, a2: -32, a3: -50, lo: -86, tip: -14, len: 1.02 }, 'in'], [0.72, { a1: -34, a2: -58, a3: -74, lo: -88, tip: -8, len: 1.04 }]];
  const phoenix = (x, y, sc, W, d, st, t) => {          // (near: the wing on our side of them, its shoulder across their body. far: the other, its body, neck, head and tail)
    const near = wingOf(x + d * 9 * sc, y + 12 * sc, -d, sc * 1.16, W), far = wingOf(x + d * 5 * sc, y - 6 * sc, d, sc * 0.92, W), hx = d * lerp(13, 3, st), hy = lerp(-43, -48, st), b = [[x, y + 20 * sc, 5 * sc, 0.8, x, y + 4 * sc, 11 * sc, 1.12], [x, y + 4 * sc, 11 * sc, 1.12, x + d, y - 12 * sc, 8 * sc, 1.15], [x + d, y - 12 * sc, 7 * sc, 1.12, x + d * 5 * sc, y - 27 * sc, 5.4 * sc, 1.02], [x + d * 5 * sc, y - 27 * sc, 5.4 * sc, 1.02, x + hx * sc, y + hy * sc, 7.4 * sc, 1.12], [x + (hx + d * 2) * sc, y + (hy - 1) * sc, 5 * sc, 1.06, x + (hx + d * lerp(19, 4, st)) * sc, y + (hy + lerp(5, -18, st)) * sc, 1.3, 0.96]];
    for (const [a, l] of [[-7, 24], [-1, 29], [5, 23]]) b.push([x + (hx - d * 2) * sc, y + (hy - 3) * sc, 2.8 * sc, 0.86, x + (hx - d * (13 - a)) * sc, y + (hy - 3 - l * 0.5 * (1 - 1.5 * st)) * sc, 1.1, 0.55]);
    for (let i = -2; i <= 2; i++) { let px = x + i * 2.5 * sc, py = y + 16 * sc; for (let m = 1; m <= 4; m++) { const nx = x + i * (2.6 + m * m * 1.35 * (1 - 0.6 * st)) * sc + 6 * Math.sin(m * 1.3 + i - t * 9) * m / 4, ny = y + (16 + m * (19 + 9 * st) * (1 - Math.abs(i) * 0.08)) * sc; b.push([px, py, (6 - m * 0.75) * sc, 0.92 - m * 0.09, nx, ny, (5.4 - m * 0.8) * sc, 0.85 - m * 0.1]); px = nx; py = ny; } }
    return { near, far, body: b };
  };
  const flyUp = (V, a, o) => {
    const u = o.u, z = sizeOf(V, u), W = a.abN || { x: u.x, y: u.y + 1 }, d = o.dir, sc = 0.98 * clamp(z.tall / 60, 0.9, 1.22), x = W.x, fy = W.y, mid = z.tall * 0.62, T0 = o.t - 0.04, far = () => rear(V, [a.actor, u]);
    const at = T => { const go = Math.max(0, T - 0.45); return fy - lerp(8, mid, out3(T / 0.13)) - 30 * smooth01((T - 0.13) / 0.27) + 6 * smooth01((T - 0.36) / 0.1) - 1350 * go * go; }, wing2 = T => keysAt(PH, T), st = T => clamp((T - 0.45) * 5, 0, 1), box = (T, y) => [x - 158 * sc, y - 132 * sc, 316 * sc, 264 * sc];
    lay(far, T0, 1.1, (q, T, s) => { const y = at(T); if (y < -110) return; const B = phoenix(x, y, sc * lerp(0.7, 1, out3(T / 0.12)), wing2(T), d, st(T), s); burnt(q, 'abPhoB', s, 30, ...box(T, y), B.far.concat(B.body), { seed: 3, floor: fy + 3, dim: 0.96, ph: 0.5 }); });
    lay(() => a.actor, T0, 1.1, (q, T, s) => { const v = V.of(u), y = at(T), k = 1 - smooth01((T - 0.5) / 0.2); if (v && v.st && v.alpha !== 0) { if (!u.down) AF.heat(q, v, 0.44 * (1 - smooth01((T - 0.35) / 0.45))); if (k > 0.03) { const C = [[4, 34], [5, 44], [5, 66]].map(([i, A]) => Duo.hex(AF.pal()[i], A)), h = y - v.y; AF.onBody(q, v, (X, Y) => { const e = (1 - Math.abs(Y - h) / 19) * k + (Duo.nz(X * 0.12, Y * 0.12 - s * 5) - 0.5) * 0.3 - bayer(X, Y) * 0.2; return e < 0.12 ? 0 : C[Math.min(2, e * 3.4 | 0)]; }); } }
      if (y > -110) burnt(q, 'abPhoN', s, 30, ...box(T, y), phoenix(x, y, sc * lerp(0.7, 1, out3(T / 0.12)), wing2(T), d, st(T), s).near, { seed: 8, floor: fy + 9, gap: 0.3 }); });
    // the fire it came up out of goes up after it, round them, and burns down
    const col = side => (q, T, s) => { const k = Math.min(1, T / 0.05) * (1 - smooth01((T - 0.42) / 0.55)); if (k > 0.03) stand(q, 'abNest', s, side, { yc: fy, x0: x - 60 - z.f, x1: x + 60 + z.f, y0: fy - 16 - z.f * 0.26, y1: fy + 16 + z.f * 0.26, len: (30 + 20 * (1 - smooth01((T - 0.1) / 0.5))) * (side > 0 ? 0.5 : 1.05), seed: 12, gap: side > 0 ? 0.32 : 0.07, src: () => { const rx = 34 + z.f * 0.8 + 12 * out3(T / 0.3), ry = rx * 0.27; return (X, Y) => { const e = Math.hypot((X - x) / rx, (Y - fy) / ry); return e > 1.2 ? 0 : k * (0.86 - 1.5 * Math.abs(e - 0.86)) * (0.5 + 0.5 * Math.sqrt(Math.max(0, 1 - ((X - x) / rx / 1.2) ** 2))); }; } }); }; lay(far, T0, 1.1, col(-1)); lay(() => a.actor, T0, 1.1, col(1));
    low(o.t, 2.1, (q, T) => { AF.pool(q, x, fy, 118, 1 - smooth01((T - 0.4) / 0.6)); AF.scorch(q, x, fy, 58 + z.f, T, 2.1, 4); }); lit(V, x, fy - 50, 190, T0, 1, T => 0.46 * (1 - smooth01((T - 0.42) / 0.45))); a.abUpT = o.t + 0.44; Sfx.play('abUp', 0.42);
  };

  // ================================================================ SUNBREAKER
  // A sun comes up out of the floor in the middle of them: its body behind them, its near rim in front of their legs, and everything there is lit by it, with its shadow
  // running away from it. It throws an arc of itself down on each. Last: the cut he throws goes through it, and the two halves come apart and break over all of them
  ACT.sunbreaker = (V, a, t, due, dir) => {
    const b = a.blows, tP = b[0].L, T1 = b[1].L; if (a.done && a.bi < 1) return; const f = finOf(a);
    if (due('ab-plant', tP)) {
      const foes = V.F.living('enemy'), xs = foes.map(q => q.x), ys = foes.map(q => q.y), lo = Math.min(...xs), hi = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), tall = Math.max(...foes.map(q => sizeOf(V, q).tall + sizeOf(V, q).f * 0.3)), R0 = clamp(Math.max((hi - lo) / 2 + 48, tall * 1.18), 80, 122), X = (lo + hi) / 2 + dir * 5, Y = Math.max(y0 + 6, (y0 + y1) / 2 - 2), r1 = clamp((tall + 6) / R0, 0.62, 0.86), x0 = a.actor.x + dir * 13, yA = a.actor.y + 1;
      a.abWeak = a.abWeak || 1; const S = a.abS = { hit: null, at: Infinity, foes, X, Y, dir, over: s => { const g = finOf(a); return endOf(a) + (S.hit === false ? 0.4 : g ? 1.15 : 1); },
        rise: s => { const c0 = a.abWeak < 1 ? 0.2 : 0.42, c = c0 * smooth01((s - tP - 0.12) / (T1 - tP - 0.12)); if (S.hit == null) return c; if (!S.hit) return c0 * (1 - smooth01((s - S.at) / 0.35)); const g = finOf(a), k = lerp(c0, r1, back1((s - S.at + 0.04) / 0.24)), up = g ? 0.94 * smooth01((s - S.at - 0.25) / Math.max(0.3, g.L - S.at - 0.6)) : 0, L = endOf(a), set = g ? 1 : 1 - smooth01((s - L - 0.42) / 0.55); return lerp(k, 1, up) * set; },
        size: s => R0 * a.abWeak * (1 + (finOf(a) ? 0.1 * smooth01((s - S.at - 0.25) / 0.7) : 0)) * (1 + 0.012 * Math.sin(s * 7)), cut: s => { const g = finOf(a), z = g ? s - g.L : -1; return z < -0.01 ? null : { a: 1.5708 - dir * 0.3, open: 1 + 5 * clamp(z / 0.12, 0, 1) + 42 * out3((z - 0.12) / 0.6), roll: -0.42 * smooth01((z - 0.12) / 0.6), eat: 0.96 * in2((z - 0.2) / 0.62) }; } };
      const sun = rim => (q, T, now) => { if (now > S.over(now)) return false; const hz = S.cut(now) ? 24 : 16, s = Math.max(tP + 0.02, tick(now, hz, rim ? 0.5 : 0)), r = S.rise(s); if (r < 0.03) return; const c = S.cut(s); if (c && c.eat > 0.95) return; sunny(q, 'abSun', now, rim, { x: X, y: Y, R: S.size(s), r, k: 1, hz, cut: c }); }, back2 = () => rear(V, foes); lay(back2, tP, 7, sun(0)); lay(null, tP, 7, sun(1));
      // the floor: its light all round it, wavering, and a long shadow off everybody there
      low(tP, 7, (q, T, s) => {
        if (s > S.over(s) + 0.2) return false; const r = S.rise(s), c = S.cut(s), k = smooth01(r / 0.4) * (c ? 1 - 0.96 * smooth01((s - endOf(a) - 0.35) / 0.6) : 1); if (k < 0.03) return; const R = S.size(tick(s, 12)), W = R * 2.1, H = W * 0.27, C = [2, 3, 4, 5].map((i, m) => Duo.hex(AF.pal()[i], 84 + 26 * m));
        Duo.cel(q, 'abSunF', s, 12, X - W, Y - H * 0.8, W * 2, H * 1.8, (x, y, tq) => { const d = Math.hypot((x - X) / W, (y - Y) / H); if (d > 1) return 0; const z = (1 - d) * 3.6 * k + (Duo.nz(x * 0.03, y * 0.34 - tq * 1.6) - 0.5) * 1.5 + (bayer(x, y) - 0.5) * 0.9; return z < 0.45 ? 0 : C[Math.min(3, z | 0)]; });
        for (const v of View.vis) { if (!v || !v.st || !v.st.w || v.alpha === 0) continue; const st = v.st, z = st.sc || 1, dx = v.x - X, n = v.y >= Y ? 1 : -1, sh = clamp(dx / 62, -2.1, 2.1), up = n > 0 ? -0.62 : 0.3; q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = 0.52 * k; q.translate(Math.round(v.x), Math.round(v.y + 1)); q.transform(1, 0, -sh * (Math.abs(dx) > R ? 1 : 0.8), up * k * (Math.abs(dx) > R ? 0.55 : 1), 0, 0); if (v.flip) q.scale(-1, 1); q.drawImage(Duo.tinted(st, '#1a0610'), 0, 0, st.w, st.h, st.ox, st.oy, st.w * z, st.h * z); q.restore(); }
      });
      // from his point to them the floor cracks, and fire stands up out of the crack as it runs
      const seam = (x, s) => yA + (Y - yA) * smooth01((x - x0) * dir / Math.max(20, (X - x0) * dir)) + 5 * (Duo.nz(x * 0.07, 3) - 0.5) * 2, xe = X - dir * R0 * 0.7, len = Math.abs(xe - x0), head = s => clamp((s - tP) / Math.max(0.2, T1 - tP - 0.14), 0, 1) ** 0.9, gone = s => smooth01((s - (S.hit === false ? S.at : T1 + 0.12)) / 0.6);
      low(tP, 5, (q, T, s) => { const o = smooth01((s - T1 - 0.5) / 1); if (o >= 1) return false; const C = Duo.ramp(AF.pal()), h = head(s), g = gone(s); Duo.cel(q, 'abCrack', s, 15, Math.min(x0, xe) - 3, Math.min(yA, Y) - 8, len + 6, Math.abs(Y - yA) + 17, (x, y) => { const u = (x - x0) * dir / len; if (u < 0 || u > h) return 0; const w = Math.abs(y - seam(x)), m = 1.4 + 2.6 * Duo.nz(x * 0.2, 9); if (w > m || bayer(x, y) < o) return 0; return w < m * 0.5 * (1 - g) ? C[w < 0.8 && h - u < 0.5 ? 6 : 5 - (g * 3 | 0)] : w < m * 0.75 ? C[g > 0.6 ? 1 : 3] : C[0]; }); });
      for (const side of [-1, 1]) lay(side < 0 ? back2 : null, tP, 5, (q, T, s) => { const g = gone(s), h = head(s); if (g >= 1) return false; if (h < 0.04) return; const X1 = x0 + dir * len * h; stand(q, 'abFuse', s, side, { yc: (yA + Y) / 2 + side * -20, x0: Math.min(x0, X1) - 12, x1: Math.max(x0, X1) + 12, y0: Math.min(yA, Y) - 7, y1: Math.max(yA, Y) + 6, len: 19, seed: 6, lean: 0.3 * dir, src: () => (x, y) => { const w = Math.abs(y - seam(x)), c = (x - X1) * dir; if (w > 2.4 || c > 10 || (x - x0) * dir < 0) return 0; return Math.min(1, (10 - c) / 11) * (0.4 * (1 - 0.4 * (-c / len)) + 0.6 * Math.exp(-(((c + 6) / 15) ** 2)) * (h < 1 ? 1 : 0.2)) * (1 - g) * (a.abWeak < 1 ? 0.75 : 1); } }); });
      const lk = T => { const s = tP + T, r = S.rise(s), c = S.cut(s); return smooth01(r / 0.55) * (c ? 1.25 * (1 - smooth01((s - endOf(a) - 0.4) / 0.6)) : 1); }; lit(V, X, Y - R0 * 0.55, 250, tP, 7, lk); lay(null, tP, 7, (q, T, s) => { if (s > S.over(s)) return false; const k = lk(T); for (const u of foes) { const v = V.of(u); if (v && v.st && v.alpha !== 0 && !u.down) AF.heat(q, v, 0.4 * Math.min(1, k)); } });
      Sfx.play('abSeam'); Fx.dust({ x: x0, y: a.actor.y, dir: 1, n: 5, t0: tP }); Fx.dust({ x: x0, y: a.actor.y, dir: -1, n: 5, t0: tP }); shake(V, tP, 3.5, 0, 0.24, true);
    }
    const S = a.abS; if (!S) return;
    // an arc of fire out of it for each of them: up off its rim, over, and down on them as the blow lands
    if (S.hit !== false && a.abWeak && due('ab-arcs', T1 - 0.24)) S.foes.forEach((u, i) => {
      const z = sizeOf(V, u), hy = u.y - z.tall * 0.62, R = S.size(T1), mid = Math.abs(u.x - S.X) < R * 0.3, side = mid ? -dir : u.x < S.X ? -1 : 1, arc = s => { const v = V.of(u), X2 = v ? v.x : u.x, x0 = S.X + (mid ? dir * R * 0.66 : side * R * 0.26), y0 = S.Y + 3 - R * Math.min(mid ? 0.26 : 0.46, 0.8 * S.rise(s)), P = [], xm = (x0 + X2) / 2 + side * (mid ? 12 : 26), ym = Math.min(y0, hy) - 58 - 8 * i; for (let n = 0; n <= 22; n++) { const k = n / 22, m = 1 - k; P.push([m * m * m * x0 + 3 * m * m * k * (x0 + (xm - x0) * 0.35) + 3 * m * k * k * xm + k * k * k * X2, m * m * m * y0 + 3 * m * m * k * (ym - 8) + 3 * m * k * k * (ym - 6) + k * k * k * (hy + 12)]); } return P; };
      lay(null, T1 - 0.24, 0.72, (q, T) => { if (S.hit === false) return false; const age = Math.max(0, T - 0.26); AF.swipe(q, 'abArcs' + i, T1 + T, arc(T1 - 0.24 + T), 11 * (a.abWeak < 1 ? 0.75 : 1), { from: 0.7 * in2((T - 0.24) / 0.3), to: clamp(0.12 + 0.9 * in2(T / 0.24), 0, 1), age, life: 0.42, hot: -side, licks: 19, seed: 3 + i * 5, peak: 0.82 }); });
    });
    // the cut he throws: a crescent of fire, low over the floor, straight into the middle of it
    if (f && due('ab-throw', f.L - 0.36)) {
      const T0 = f.L - 0.36, xA = a.actor.x + dir * 34, yB = a.actor.y - 28; Sfx.play('abRun'); lay(null, T0, 0.42, (q, T, s) => { const k = clamp((s - T0) / Math.max(0.05, f.L - T0), 0, 1), x = lerp(xA, S.X - dir * 6, k ** 1.15), y = lerp(yB, S.Y - S.size(s) * 0.5, k), r = 30 + 20 * k, P = []; if (k >= 1) return false; for (let i = 0; i <= 20; i++) { const an = lerp(-72, 72, i / 20) * D2R; P.push([x + dir * (Math.cos(an) - 0.5) * r * 0.86, y + Math.sin(an) * r]); } AF.swipe(q, 'abThrown', s, P, 9 + 3 * k, { hot: -dir, licks: 5, seed: 2, peak: 0.5 }); const B = P.map(p => [p[0] - dir * (13 + 10 * (1 - Math.abs(p[1] - y) / r)), y + (p[1] - y) * 0.7]); AF.swipe(q, 'abThrown2', s, B, 6, { hot: -dir, licks: 6, seed: 7, peak: 0.5, age: 0.16, life: 0.5 }); });
    }
  };
  BEAT.sunbreaker = (V, e, a, hit) => { if (hit) { const x = a.actor.x + V.dirOf(a.actor) * 13; Sfx.play('hitGood'); glow(V, x, a.actor.y - 6, 54, [255, 140, 70], 0.24, e.t, 0.4); } else { a.abWeak = 0.82; Sfx.play('hitMiss'); } };
  LAND.sunbreaker = (V, e, a, hit) => {
    const S = a.abS; if (!S || e.blow.def.fin) return; S.hit = hit; S.at = e.t; shake(V, e.t + 0.04, hit ? 5 : 2, 0, 0.34, true); if (!hit) return; Sfx.play('abSun');
    S.foes.forEach((u, i) => { const z = sizeOf(V, u), hy = -z.tall * 0.62; for (const side of [-1, 1]) lay(side < 0 ? () => u : null, e.t - 0.02, 0.6, (q, T) => { const v = V.of(u); bang(q, 'abDrop' + i, T, side, { x: v ? v.x : u.x, y: u.y + hy + 8, r: 25 + z.f * 0.5, dt: T, life: 0.55, seed: 4 + i * 3, low: 12 }); }); });
  };

  // ================================================================ BACKDRAFT
  // The fire holds its breath. His first cut leaves them burning; then every flame, and the light itself, goes in to one dark point at their chest, and stops. Then it all
  // comes out at once: a door of fire, through them and away from him along the floor. Last: a second breath, and the big one, pulled across them on his blade
  FX_KINDS.abDim = function (q, e, u, dt, t) { const k = e.k(t); if (k < 0) { e.life = 0; return; } if (k < 0.01) return; q.globalAlpha = 0.7 * k; q.fillStyle = '#07030c'; q.fillRect(-20, -20, AW + 40, AH + 40); q.globalAlpha = 1; };
  FX_FLOOR.add('abDim');
  const breath = (V, a, u, T0, T1, big) => {          // (from T0 it pulls, harder and harder; it's all in there 0.07 s before T1, and nothing moves)
    const z = sizeOf(V, u), S = a.abB, X = () => { const v = V.of(u); return v ? v.x : u.x; }, y = u.y - z.tall * 0.52, shut = T1 - 0.075, k = s => (s >= S.out ? 1 - (s - S.out) / 0.2 : s >= shut ? 0 : smooth01((s - T0) / 0.16) * (1 - 0.25 * smooth01((s - shut + 0.1) / 0.1))), d = V.dirOf(a.actor), R = big ? 138 : 122;
    const pull = side => (q, T, s) => { if (s > T1 || s > S.out + 0.2) return false; inhale(q, 'abPull' + (big ? 2 : 1), s, side, { x: X(), y, R, k: k(s), floor: u.y + 15, dark: 4 + 5 * smooth01((s - T0) / (T1 - T0)), near: 0.24 + z.f / R }); }; lay(() => rear(V, [a.actor, u]), T0, 2, pull(-1)); lay(() => a.actor, T0, 2, pull(1));
    // on them: what lights them runs in to it too. And the point itself: black, a last thread of fire going round its edge, and in the beat of nothing that's all there is
    lay(() => a.actor, T0, 2, (q, T, s) => {
      const v = V.of(u); if (s > T1 || s > S.out + 0.2) return false; if (!v || !v.st || v.alpha === 0) return; const g = clamp((s - T0) / (shut - T0), 0, 1), kk = s > shut ? 0 : k(s), cy = y - v.y, C = [2, 3, 4, 5].map((i, m) => Duo.hex(AF.pal()[i], 90 + 30 * m)), D = Duo.hex('#07030c', 120), far = lerp(z.tall * 0.9 + z.f, 14, g * g), P = Duo.ramp(AF.pal());
      if (!u.down) AF.onBody(q, v, (x, yy) => { const dy = yy - cy, d = Math.hypot(x, dy), dk = s > shut ? 0.5 * (1 - d / 60) : 0.62 * g * (1 - d / 44); if (d < far + 12 && kk > 0.05) { const m = (Duo.nz(Math.atan2(dy, x) * 3.2 + 20, d * 0.045 + s * 5) - 0.36 + 0.3 * (1 - d / (far + 12))) * kk; if (m > 0.26) return C[Math.min(3, (m - 0.2) * 7 | 0)]; } return bayer(x, yy) < dk ? D : 0; });
      const r0 = (s > shut ? 4.5 : 2 + 4 * g) * (big ? 1.2 : 1), r1 = r0 + (s > shut ? 8 : 7), cx = Math.round(v.x), my = Math.round(y), K = Duo.hex('#05020a'), M = AF.pal().map(c => Duo.hex(c));
      Duo.raster(q, cx - r1 - 4, my - r1 - 4, r1 * 2 + 9, r1 * 2 + 9, (x, yy) => { const dx = x + 0.5 - cx, dy = yy + 0.5 - my, an = Math.atan2(dy, dx), n = Duo.nz(an * 1.6 + 20 - s * 9, s * 3), d = Math.hypot(dx, dy) - (n - 0.5) * 3; if (d < r0) return K; if (n > (s > shut ? 0.62 : 0.5) && d < r0 + (s > shut ? 1.1 : 2)) return M[s > shut ? 4 : 5]; return d < r1 && bayer(x, yy) < 0.95 - (d - r0) / (r1 - r0) ? K : 0; });
    });
    Sfx.play('abGulp', T0 - V.F.t, T1 - T0);
  };
  ACT.backdraft = (V, a, t, due, dir) => {
    const b = a.blows, L0 = b[0].L, L1 = b[1].L, u = a.target; if (a.done && a.bi < 1) return; const f = finOf(a);
    if (a.abIn != null && due('ab-in', L0 + 0.08)) {
      const S = a.abB = { out: Infinity, end: Infinity }; breath(V, a, u, L0 + 0.08, L1, false);
      const inn = (s, A, B) => (s < A || s > B ? 0 : smooth01((s - A) / 0.2)); Fx.kind('abDim', { x: 0, y: 0, t0: L0 + 0.08, life: 6, k: s => { const g = finOf(a); if (s > (g ? g.L : L1) + 0.1 && (a.done || s > L1 + 1)) return -1; let k = inn(s, L0 + 0.08, L1); if (g) k = Math.max(k, inn(s, g.L - 0.36, g.L)); return s > S.out ? k * (1 - clamp((s - S.out) / 0.2, 0, 1)) : k; } });
      // what his first cut lit round their feet: it leans in, and goes out as it's drawn up into them
      for (const side of [-1, 1]) lay(() => (side < 0 ? rear(V, [a.actor, u]) : a.actor), L0, 1, (q, T, s) => { const g = clamp((s - L0 - 0.08) / (L1 - L0 - 0.16), 0, 1), z = sizeOf(V, u), rx = lerp(38 + z.f, 9, g * g) * out3(T / 0.12), k = 0.72 * (1 - smooth01((g - 0.72) / 0.28)); if (g >= 1) return false; if (rx < 5) return; stand(q, 'abLitF', s, side, { yc: u.y + 1, x0: u.x - rx - 14, x1: u.x + rx + 14, y0: u.y - rx * 0.27, y1: u.y + rx * 0.27 + 2, len: (22 + 34 * g) * (side > 0 ? 0.5 : 1), seed: 15, gap: side > 0 ? 0.3 : 0.07, src: () => (x, y) => { const e = Math.hypot((x - u.x) / rx, (y - u.y - 1) / (rx * 0.27)); return e > 1 ? 0 : k * (1.1 - 0.95 * e * e); } }); });
    }
    if (f && a.abB && due('ab-in2', f.L - 0.36)) breath(V, a, u, f.L - 0.36, f.L, true);
    if (a.done && a.abB && a.abB.out === Infinity && !f && t > endOf(a) + 0.12) a.abB.out = t;          // (missed: it leaks away)
  };
  LAND.backdraft = (V, e, a, hit) => { if (hit && e.blow.i === 0) a.abIn = e.t; if (!hit && a.abB) a.abB.out = Math.min(a.abB.out, e.t); };
  // it goes off: big is the last one. It starts on his side of them
  const goesOff = (V, a, o, big) => {
    const u = o.u, z = sizeOf(V, u), d = o.dir, S = clamp(z.tall / 58, 0.88, 1.3) * (o.clean ? 1 : 0.88), x = u.x - d * (6 + z.f * 0.6), L = (big ? 196 : 138) * S, H = clamp(z.tall * (big ? 1.75 : 1.2), big ? 96 : 68, big ? 138 : 98), fy = u.y + 2, life = big ? 1.05 : 0.62, T0 = o.t - 0.03, n = big ? 'abDoor2' : 'abDoor', D = T => ({ x, d, L, H, fy, dt: T, life, seed: big ? 3 : 11, back: (big ? 34 : 24) + z.f * 0.5, tilt: big ? 0.3 : 0.12, fast: big ? 0.1 : 0.07 });
    lay(() => rear(V, [a.actor, u]), T0, life, (q, T, s) => door(q, n, s, -1, D(T))); lay(() => a.actor, T0, life, (q, T, s) => door(q, n, s, 1, D(T)));
    onThem(V, u, () => a.actor, T0, life, T => 0.8 - 0.8 * smooth01((T - life * 0.35) / (life * 0.5)), big ? [] : [[0, -z.tall * 0.52, 0.08]], 4); lit(V, u.x + d * 40, u.y - 36, big ? 230 : 170, T0, life, T => (big ? 1.2 : 1) * (1 - smooth01((T - life * 0.3) / (life * 0.6))));
    low(o.t, big ? 2.3 : 1.5, (q, T) => { AF.pool(q, x + d * L * 0.4 * out3(T / 0.2), fy, L * (0.3 + 0.36 * out3(T / 0.2)), 0.7 * (1 - smooth01((T - 0.25) / 0.5))); AF.scorch(q, x + d * L * 0.36, fy + 1, L * 0.52, T, big ? 2.3 : 1.5, big ? 7 : 2, 0.17); });
  };

  // ---------------------------------------------------------------- fire that has a place on the floor
  // drawn at depth y: over whoever stands further back than that, under whoever stands nearer. go(q, T, t)
  const deep = (V, y, t0, life, go) => { (V.props = V.props || []).push({ F: V.F, af: true, t0, t1: t0 + life, y: () => y, draw: (q, t) => go(q, t - t0, t) }); };
  // fire on the floor that runs in among them all: cut into strips by the rows they stand in, each strip at its own depth. get(s) gives what stand() wants, or nothing
  // his: Ash, when he stands in it: the nearest strip goes just behind him for as long as he's put in front of them
  const among = (V, us, name, t0, life, get, his) => { const Y = [...new Set(us.map(u => Math.round(u.y)))].sort((p, q) => p - q), E = [-1e9, ...Y, 1e9], ys = us.map(u => u.y), D = i => (i ? Math.min(Math.max(...ys.filter(y => Math.round(y) === E[i])) + 0.5, ...ys.filter(y => Math.round(y) > E[i]).map(y => y - 0.01)) : Math.min(...ys) - 0.5); for (let i = 0; i <= Y.length; i++) { const lo = E[i], hi = E[i + 1], at = his && i === Y.length ? () => { const v = V.of(his); return v && v.ord && V.F && V.F.t - v.ord.t < 0.3 && v.ord.y > D(i) ? his : null; } : null, go1 = (q, T, t) => { const o = get(t); if (!o || o.y1 <= lo || o.y0 > hi) return; const f = o.src, go = () => stand(q, name + i, o.T == null ? t : o.T, 0, Object.assign({}, o, { gap: o.gap || (i ? 0.2 : 0.08), y0: Math.max(o.y0, lo), y1: Math.min(o.y1, hi), src: s => { const g = f(s); return (x, y) => (y <= lo || y > hi ? 0 : g(x, y)); } })); if (!o.tilt) { go(); return; } q.save(); q.transform(1, 0, -o.tilt, 1, o.tilt * (Math.max(o.y0, lo) + Math.min(o.y1, hi)) / 2, 0); go(); q.restore(); }; if (at) lay(at, t0, life, go1); else deep(V, D(i), t0, life, go1); } };
  const spot = (x, y, r, a, t, col) => View.lights.push({ x, y, r, col: col || (worn() ? [255, 90, 60] : [255, 128, 54]), a, t0: t, life: 0.05 });

  // ================================================================ WILDFIRE RELAY
  // It spreads. FIRE CLIMBING SOMEBODY: close round them, from the floor up to o.up, hottest where it has just got to. x, y their feet, w how wide they are, tall
  const climber = (q, name, T, side, o) => {
    const { x, y, w, tall, up } = o, k = o.k == null ? 1 : o.k; if (k < 0.04 || up < 3) return; const C = Duo.ramp(AF.pal()), sd = o.seed || 0, nr = side > 0, ry = w * 0.3, lim = up * 1.28 + (nr ? 16 : 40), aw = w / 21;
    film(q, name + side, T, 24, x - w * 1.5, y - lim, w * 3, lim + ry + 3, t => (X, Y) => {
      const v0 = y - Y, g = v0 / tall, wd = w * ((nr ? 1.1 : 1.34) - 0.2 * Math.min(1.3, Math.max(0, g))), sw = (Duo.nz(v0 * 0.04 + sd, t * 2.2) - 0.5) * 10 * clamp(g, 0, 1); let u = (X + 0.5 - x - sw) / wd; u *= 1.05 + 0.3 * (Duo.nz(v0 * 0.1 + (u > 0 ? 40 : 7), t * 5 + sd) - 0.5); if (u <= -1 || u >= 1) return 0;
      const cs = Math.sqrt(1 - u * u), v = v0 + side * ry * cs; if (v < 0) return 0; const A = (nr ? Duo.asin(u) : 3.1416 - Duo.asin(u)) * aw, e = v - up * (0.74 + 0.52 * Duo.nz(A * 1.3 + sd, t * 1.4 + 5)), tip = nr ? 7 + 12 * Duo.nz(A * 3 + sd, t * 4) : 14 + 30 * Duo.nz(A * 2.1 + sd, t * 2.6); if (e > tip) return 0;
      const n1 = Duo.nz(A * 2.3 + sd + v * 0.014, v * 0.03 - t * 4.2), n2 = Duo.nz(A * 5.6 + sd + 9, v * 0.075 - t * 7.4), hot = Math.max(0, 1 - Math.abs(e + 5) / 15); let z = 0.5 + 0.1 * cs + (n1 - 0.5) * 1.3 + (n2 - 0.5) * 0.55 + 0.42 * hot + (v < 8 ? 0.16 : 0) - (1 - k) * 0.95; if (e > 0) z -= 0.6 * e / tip;
      if (nr) z -= (1 - hot * 0.75) * cs * 0.6 * clamp((v - 9) / 16, 0, 1); return z < (nr ? 0.36 : 0.07) ? 0 : AF.tone(C, z * (nr ? 0.84 : 0.79), X, Y);
    }, { ph: nr ? 0 : 0.5 });
  };
  // one of them on fire. lev(s): how far up it has got (1: over their head), S.end: when it goes out
  const alight = (V, a, S, u, t0, lev) => {
    const z = sizeOf(V, u), w = clamp(z.f * 0.8 + 11, 17, 40), v = V.of(u), n = 'abClb' + (u.id % 7), k = s => 1 - smooth01((s - S.end) / 0.34), o = s => ({ x: v ? v.x : u.x, y: (v ? v.y + (v.lift || 0) : u.y) + 1, w, tall: z.tall, up: z.tall * lev(s), k: k(s), seed: 3 + u.id * 5 }), dead = s => s > S.end + 0.36;
    lay(() => u, t0, 9, (q, T, s) => { if (dead(s)) return false; climber(q, n, s, -1, o(s)); });
    const near = (q, T, s) => { if (dead(s) || !v || v.alpha === 0) return; const p = o(s); if (!u.down) AF.heat(q, v, (S.go ? 0.22 : 0.36) * p.k, Math.max(8, p.up * 0.8)); climber(q, n, s, 1, p); }; if (u === a.target) lay(() => a.actor, t0, 9, (q, T, s) => (dead(s) ? false : near(q, T, s))); else deep(V, u.y + 0.5, t0, 9, near);
    low(t0, 9, (q, T, s) => { if (dead(s)) return false; AF.pool(q, u.x, u.y + 1, w * 2.6, 0.62 * k(s) * Math.min(1, lev(s) * 2) * (S.go ? 1 - 0.8 * smooth01((s - S.go.L + 0.5) / 0.3) : 1)); }); lit(V, u.x, u.y - z.tall * 0.5, 80, t0, 9, T => (S.go ? 0.3 : 0.6) * k(t0 + T) * Math.min(1, lev(t0 + T) * 1.6));
  };
  // THEN IT RUNS: a low fire along the floor, tall where its head is. pts: where it goes, go(s): how far it has got
  const running = (V, foes, S, pts, t0, go) => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } x0 = Math.floor(x0 - 9); x1 = Math.ceil(x1 + 9); y0 = Math.floor(y0 - 5); y1 = Math.ceil(y1 + 6); const w = x1 - x0 + 1, h = y1 - y0 + 1, G = new Float32Array(w * h), N = pts.length - 1; let k0 = NaN;
    const lay2 = s => { if (s === k0) return; k0 = s; G.fill(0); const n = Math.floor(N * go(s)), out = smooth01((s - S.end) / 0.4), run = go(s) < 1 ? 1 : 1 - smooth01((s - S.at) / 0.24); for (let i = 0; i <= n; i++) { const b = n - i, c = run * Math.exp(-((b / 15) ** 2)), v = (0.34 + 0.22 * hash2(i >> 3, 5, 3) + 0.78 * c) * (1 - out) * Math.min(1, 0.3 + i / 14), r = 1.9 + 4.6 * c, X = pts[i][0] - x0, Y = pts[i][1] - y0; for (let y = Math.max(0, Math.ceil(Y - r * 0.8)); y <= Math.min(h - 1, Y + r * 0.8); y++) for (let x = Math.max(0, Math.ceil(X - r * 1.7)); x <= Math.min(w - 1, X + r * 1.7); x++) { const j = y * w + x, q = v * (1 - 0.72 * ((x - X) / (r * 1.7 + 0.5)) ** 2); if (q > G[j]) G[j] = q; } } };
    among(V, foes, 'abRunF', t0, 9, s => (s > S.end + 0.42 ? null : { x0, x1, y0, y1, len: 42, seed: 5, lean: 0.2, dim: 0.88, src: t => { lay2(t); return (x, y) => (x < x0 || x > x1 || y < y0 || y > y1 ? 0 : G[(y - y0) * w + x - x0]); } }));
    low(t0, 9, (q, T, s) => { if (s > S.end + 1.2) return false; const n = Math.floor(N * go(s)), off = smooth01((s - S.end - 0.3) / 0.8); q.fillStyle = '#12080c'; for (let i = 0; i <= n; i += 1) { if (hash2(i, 3, 9) < off) continue; q.fillRect(Math.round(pts[i][0]) - 2, Math.round(pts[i][1]) - 1, 4, 3); } if (go(s) < 1) { const p = pts[n]; AF.pool(q, p[0], p[1], 44, 0.8); spot(p[0], p[1] - 12, 90, 0.26, s); } });
  };
  // AND ALL OF IT GETS UP: one wall behind the whole row, that leans out over them and comes down on their side of it. Every column of it is a sheet that stands up from the
  // floor, bends toward us and falls: worked out along its length, so what has come over them is in front of them. s: seconds from the blow. x0, x1, y: its foot; row: how far
  // in front of its foot the middle of the row is, reach: how far it comes down
  const SHZ = new Float32Array(201), SHD = new Float32Array(201);
  const surge = (q, name, T, side, o) => {
    const { x0, x1, y, H, d } = o, C = Duo.ramp(AF.pal()), X0 = Math.round(Math.min(x0, x1) - 34), W0 = Math.round(Math.abs(x1 - x0) + 68), Y0 = Math.round(y - H * 1.42), H0 = Math.round(H * 1.42 + o.reach + 8);
    Duo.cel(q, name + side, T, 24, X0, Y0, W0, H0, null, { ph: side > 0 ? 0 : 0.5, paint: (g, t) => {
      const s = t - o.L, up = smooth01((s + 0.54) / 0.3), lean = smooth01((s + 0.36) / 0.26), fall = clamp((s + 0.16) / 0.18, 0, 1) ** 1.8, die = smooth01((s - 0.06) / 0.34); if (up <= 0 || die >= 1) return; const E = Duo.seen(), xa = Math.max(X0, Math.floor(E[0])), xb = Math.min(X0 + W0, Math.ceil(E[2])), ya = Math.max(Y0, Math.floor(E[1])), yb = Math.min(Y0 + H0, Math.ceil(E[3])), w = xb - xa, h = yb - ya; if (w < 2 || h < 2) return;
      const Ln = H * (0.12 + 0.88 * up) * (1 + 0.26 * lean) * (1 - 0.5 * die), N = clamp(Math.ceil(Ln * 1.1), 20, 200), f0 = lerp(-0.2, 0.1, lean) + 0.5 * fall, cu = 1.1 * lean + 1.9 * fall, dn = 1 - 0.58 * fall * fall; let zz = 0, dd = 0; for (let j = 0; j <= N; j++) { const k = j / N, a = f0 + cu * k ** 2.4; SHZ[j] = zz * dn; SHD[j] = dd; zz = Math.max(0, zz + Math.cos(a) * Ln / N); dd += Math.sin(a) * Ln / N; } const fs = lerp(0.2, o.reach / Math.max(20, SHD[N]), fall), B = Duo.buf(w, h), D = B.D, bw = B.w; for (let j = 0; j < h; j++) D.fill(0, j * bw, j * bw + w);
      for (let i = 0; i < w; i++) {
        const X = xa + i, m = Math.min(X - x0 * (d > 0) - x1 * (d < 0), (d > 0 ? x1 : x0) - X), en = clamp((m + 16 + 24 * (Duo.nz(X * 0.06 + 5, t * 1.6) - 0.5)) / 54, 0, 1) ** 0.8; if (en <= 0.1) continue; const yf = y + 7 * (Duo.nz(X * 0.07 + 2, 4) - 0.5), lf = en * (0.66 + 0.5 * Duo.nz(X * 0.034 + 3, t * 1.3) + 0.26 * Duo.nz(X * 0.12 + 7, t * 3)); let py = 1e9;
        for (let j = 0; j <= N; j++) {
          const dp = SHD[j] * lf * fs, front = dp >= o.row; if (front !== side > 0) { if (side < 0) break; py = 1e9; continue; } const Y = Math.round(yf + dp - SHZ[j] * lf), k = j / N, xl = X - d * dp * 0.55, n1 = Duo.nz(xl * 0.075 + 11, k * 4.6 - t * 3.6), n2 = Duo.nz(xl * 0.21 + 9, k * 12 - t * 7);
          let z = 0.47 + (n1 - 0.5) * 1.15 + (n2 - 0.5) * 0.5 + 0.34 * en * Math.max(0, (k - 0.7) / 0.3) ** 1.3 + 0.24 * Math.max(0, 1 - k * 5) - die * (0.9 + (n1 < die * 0.8 ? 9 : 0)) - (1 - en) * 0.3; if (k > 0.86 && n2 < (k - 0.86) * 4.4) z = 0; if (z < (side > 0 ? 0.31 : 0.07)) { py = Y; continue; }
          const c0 = AF.tone(C, z * (side > 0 ? 0.94 : 0.86), X, Y); let a = Y, b = Y; if (py < 1e8) { a = Math.min(Y, py + (Y > py ? 1 : 0)); b = Math.max(Y, py - (Y < py ? 1 : 0)); } for (let r = Math.max(ya, a); r <= Math.min(yb - 1, b); r++) D[(r - ya) * bw + i] = c0; py = Y;
        }
      }
      B.g.putImageData(B.im, 0, 0, 0, 0, w, h); g.drawImage(B.c, 0, 0, w, h, xa, ya, w, h);
    } });
  };
  // a floor on fire, in the shape inside(x, y) gives (0 at its edge .. 1), that burns out in holes
  const ablaze = (V, us, his, name, t0, life, B, inside, len = 40, torn = 0) => among(V, us, name, t0, life, s => { const T = s - t0, k = Math.min(1, T / 0.07) * (1 - 0.62 * smooth01((T - 0.12) / 0.4)), die = smooth01((T - life * 0.3) / (life * 0.66)); return { x0: B[0], x1: B[1], y0: B[2], y1: B[3], len: len * (0.3 + 0.7 * k), seed: 11, dim: 0.82, src: () => (x, y) => { const e = inside(x, y) - torn * Duo.nz(x * 0.07 + 6, y * 0.15 + 2); if (e <= 0) return 0; const n = Duo.nz(x * 0.085 + 3, y * 0.17 + 8); return n < die * 0.94 ? 0 : Math.min(1, e * 2.4) * (0.36 + 0.5 * k) * (0.62 + 0.62 * n) * (1 - die * 0.5); } }; }, his);
  HERO_FIN.wildfire.gap = 0.8;
  ACT.wildfire = (V, a, t, due) => {
    const S = a.abW, f = finOf(a); if (!S) return; if (S.run && !a.done && due('abRunS', S.run)) Sfx.play('abRun'); if (!f || !due('ab-surge', f.L - 0.54)) return;
    const foes = V.F.living('enemy'), xs = foes.map(q => q.x), ys = foes.map(q => q.y), lo = Math.min(...xs), hi = Math.max(...xs), ya = Math.min(...ys), yb = Math.max(...ys), dir = V.dirOf(a.actor), tall = Math.max(...foes.map(q => sizeOf(V, q).tall)), o = { L: f.L, x0: lo - (dir > 0 ? 66 : 84), x1: hi + (dir > 0 ? 84 : 66), y: ya - 11, d: dir, H: clamp(tall * 1.55, 104, 146), reach: yb - ya + 42, row: 13 };
    S.go = o; a.abOrd = s => (s > f.L - 0.5 ? yb + 0.7 : null); lay(() => rear(V, [a.actor].concat(foes)), f.L - 0.54, 1, (q, T, s) => surge(q, 'abSurge', s, -1, o)); lay(() => a.actor, f.L - 0.54, 1, (q, T, s) => surge(q, 'abSurge', s, 1, o));
    low(f.L - 0.54, 1.3, (q, T, s) => AF.pool(q, (lo + hi) / 2, (ya + yb) / 2, (hi - lo) / 2 + 120, 0.56 * smooth01(T / 0.34) * (1 - smooth01((s - f.L - 0.3) / 0.4)))); lit(V, (lo + hi) / 2, ya - 46, 210, f.L - 0.5, 1.2, T => 0.6 * smooth01(T / 0.3) * (1 - smooth01((T - 0.62) / 0.5))); Sfx.play('abRun', Math.max(0, f.L - 0.5 - t));
  };

  // ================================================================ HEARTHGUARD
  // Warm and calm: his own fire, a deeper gold, slow. One ring of it on the floor round them all: it runs out both ways from where his point went in and shuts behind them
  const HTH = ['#1c0b09', '#46190d', '#863a10', '#bf6a18', '#e79a28', '#ffc850', '#ffeeb0'], GLD = [255, 176, 76];
  const hearthAt = (V, a, tP) => {
    const L = V.F.living('hero'), xs = L.map(u => V.of(u).x), ys = L.map(u => V.of(u).y), lo = Math.min(...xs), hi = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), dir = V.dirOf(a.actor), G = a.abH = { L, dir, x: (lo + hi) / 2 + dir * 4, y: (y0 + y1) / 2 + 1, rx: Math.max((hi - lo) / 2 + 44, ((y1 - y0) / 2 + 20) * 1.75), ry: clamp((y1 - y0) / 2 + 20, 18, 60), t0: tP, end: Infinity, up: null, low: a.abLow ? 0.6 : 1, dn: { x: a.actor.x + dir * 58, y: a.actor.y + 1 } };
    const at = s => {          // (where it is now, how tall, how hot: at the end it's drawn in to one place in front of him)
      const g = G.gather == null ? 0 : smooth01((s - G.gather) / 0.34), up = G.up == null ? 0 : smooth01((s - G.up) / 0.12) * (1 - (G.gather == null ? smooth01((s - G.up - 0.42) / 0.5) : 0.45 * smooth01((s - G.up - 0.3) / 0.3) * (1 - g))), off = G.sent == null ? smooth01((s - G.end) / 0.5) : smooth01((s - G.sent) / 0.1); if (off >= 1) return null;
      return { x: lerp(G.x, G.dn.x, g), y: lerp(G.y, G.dn.y, g), rx: lerp(G.rx, 15, g ** 1.4), ry: lerp(G.ry, 17, g), len: lerp(15 + 20 * up, 46, g) * G.low, hot: (0.66 + 0.18 * up + 0.2 * g) * (1 - off) * (0.55 + 0.45 * G.low), A: smooth01((s - G.t0) / 0.42) * PI * 1.02, th: 3 + 2.4 * g + up };
    };
    const ring = side => (q, T, s) => { const o = at(s); if (!o) return false; const o2 = { yc: o.y, x0: o.x - o.rx - 8, x1: o.x + o.rx + 8, y0: o.y - o.ry - 5, y1: o.y + o.ry + 6, len: o.len, seed: 5, R: of(HTH), gap: side > 0 ? 0.22 : 0.08, dim: 0.9, src: () => (X, Y) => { const dx = (X + 0.5 - o.x) / o.rx, dy = (Y + 0.5 - o.y) / o.ry, r2 = dx * dx + dy * dy; if (r2 < 0.5 || r2 > 1.7) { return 0; } const r = Math.sqrt(r2), th = o.th / (o.rx * dx * dx / r2 + o.ry * dy * dy / r2), e = 1 - Math.abs(r - 1) / th; if (e <= 0) return 0; const g = Math.abs(Math.atan2(dy, dx * dir)); return g > o.A ? 0 : o.hot * (0.5 + 0.5 * e) + (o.A < PI && o.A - g < 0.3 ? 0.3 * e : 0); } }; stand(q, 'abHth', s * 0.62, side, o2); };
    lay(() => rear(V, G.L), tP, 9, ring(-1)); lay(null, tP, 9, ring(1));
    low(tP, 9, (q, T, s) => { const o = at(s); if (!o) return false; const R = of(HTH); Duo.cel(q, 'abWarm', s, 12, o.x - o.rx * 1.2, o.y - o.ry * 1.3, o.rx * 2.4, o.ry * 2.6, null, { paint: g => Duo.pool(g, o.x, o.y, o.rx * 1.18, [R[1], R[2], R[3], R[4]], 0.85 * Math.min(1, T / 0.4) * o.hot, o.ry / o.rx * 1.06) }); if (o.hot > 0.1) spot(o.x, o.y - 14, 60 + o.rx, 0.13 * o.hot, s, GLD); });
    return G;
  };
  // the ring goes round each of them like a cloak: open where they face, up to their shoulders, then drawn in to them. s: seconds, side as ever
  const cloak = (q, name, T, side, o) => {
    const { x, y, h, s, face } = o, wrap = smooth01(s / 0.24), sink = smooth01((s - 0.42) / 0.3), k = 1 - sink; if (wrap <= 0 || k <= 0.03) return; const C = Duo.ramp(of(HTH)), nr = side > 0, r0 = lerp(17, 8, sink), sd = o.seed || 0, H = h * (0.3 + 0.7 * smooth01(s / 0.2));
    film(q, name + side, T, 24, x - 28, y - H * 1.3, 56, H * 1.3 + 8, t => (X, Y) => {
      const v0 = y - Y, g = clamp(v0 / H, 0, 1), w = r0 * (1.2 - 0.34 * g); let u = (X + 0.5 - x - (Duo.nz(v0 * 0.06 + sd, t * 2) - 0.5) * 8 * g) / w; u *= 1.06 + 0.42 * (Duo.nz(v0 * 0.13 + (u > 0 ? 40 : 7), t * 3 + sd) - 0.5); if (u <= -1 || u >= 1) return 0; const cs = Math.sqrt(1 - u * u), v = v0 + side * w * 0.3 * cs; if (v < 0) return 0; const f = v / (H * (0.62 + 0.62 * Duo.nz(X * 0.16 + sd + (nr ? 0 : 20), t * 2.2))); if (f > 1) return 0; const A = nr ? Duo.asin(u) : (u > 0 ? 3.1416 : -3.1416) - Duo.asin(u);
      let off = A - face * 0.75; if (off > PI) off -= TAU; else if (off < -PI) off += TAU; const op = Math.abs(off) + (Duo.nz(v * 0.14 + 3, t * 3 + sd) - 0.5) * 0.7, open = 0.34 + 0.6 * f; if (op < open || op > open + (PI + 0.2) * wrap) return 0;
      const n1 = Duo.nz(A * 2.4 + sd + v * 0.02, v * 0.03 - t * 1.6), n2 = Duo.nz(A * 6 + sd, v * 0.09 - t * 3), z = 0.66 - 0.34 * f + (n1 - 0.5) * 1.1 + (n2 - 0.5) * 0.5 + (v < 5 ? 0.12 : 0) - sink * 0.7; return z < (nr ? 0.2 : 0.05) ? 0 : AF.tone(C, z * (nr ? 1 : 0.84), X, Y);
    }, { ph: nr ? 0 : 0.5 });
  };
  const goldOn = (q, v, k) => { const R = of(HTH), P2 = [Duo.hex(R[3], 70), Duo.hex(R[4], 84), Duo.hex(R[5], 92)]; AF.onBody(q, v, (x, y) => { const a = k * 1.1 + y / 60 - bayer(x, y) * 0.3; return a <= 0 ? 0 : P2[Math.min(2, a * 3 | 0)]; }); };
  // his body when he sends it: the blade low behind him, both hands, and swept across the floor
  add('abHgG', ashPose([-1, 9, 4], [10, -10], [4, 5, 60], [-1.5, -0.3], 0.5), { adv: 0 }); add('abHgLoad', ashPose([-8, 4, 9], [8, -13], [-15, 7, 42], [-2.86, -0.18], 1.06), { adv: 0, coil: 1 }); add('abHgS', ashPose([11, 4, 13], [18, -5, 0, 4], [32, 0, 40], [-0.06, -0.1], -0.6), { adv: 0 }); add('abHgF', ashPose([12, 5, 8], [18, -4, 0, 5], [22, 12, 58], [1.3, 0.24], -0.72), { adv: 0 }); add('abHgE', ashPose([5, 9, 3], [15, -6], [14, 8, 70], [0.5, 0.3], 0.1), { adv: 0 });
  HERO_FIN.hearthguard.gap = 1.18; Object.assign(HERO_FIN.hearthguard.def, { wind: -0.62, keys: [[-0.92, 'abHgG', 0.2], [-0.66, 'abHgLoad', 0.24], [-0.44, 'abHgS', 0.15, 'in'], [-0.26, 'abHgF', 0.17, 'out'], [0.34, 'abHgE', 0.3]] });
  ACT.hearthguard = (V, a, t, due, dir) => {
    const b = a.blows, tP = b[0].L, f = finOf(a); if (a.done && a.bi < 1) return; if (due('ab-hearth', tP)) { hearthAt(V, a, tP); Sfx.play('abHearth'); shake(V, tP, 4, 0, 0.26, true); const x = a.actor.x + dir * 10; Fx.dust({ x, y: a.actor.y, dir: 1, n: 6, t0: tP }); Fx.dust({ x, y: a.actor.y, dir: -1, n: 6, t0: tP }); }
    const G = a.abH; if (!G) return; if (f) { G.gather = f.L - 0.86; G.sent = f.L - 0.46; G.end = f.L; } else if (G.end === Infinity && (a.done || t > b[1].L + 0.06)) G.end = b[1].L + (G.up != null ? 0.9 : 0.2);
    if (!f || !due('ab-hsend', f.L - 0.48)) return;
    // THE WAVE: one low front of it, as deep as the row they stand in, straight over the floor from him to them, and it breaks there
    const foes = V.F.living('enemy'), xs = foes.map(q => q.x), ys = foes.map(q => q.y), nx = dir > 0 ? Math.min(...xs) : Math.max(...xs), fx = dir > 0 ? Math.max(...xs) : Math.min(...xs), ya = Math.min(...ys), yb = Math.max(...ys), x0 = G.dn.x, y0 = G.dn.y, T0 = f.L - 0.46, X = s => (s < f.L ? lerp(x0, nx - dir * 12, ((s - T0) / 0.46) ** 1.15) : nx - dir * 12 + dir * (Math.abs(fx - nx) + 74) * out3((s - f.L) / 0.3)), bk = s => smooth01((s - f.L + 0.05) / 0.12), gone = s => smooth01((s - f.L - 0.2) / 0.4); G.X = X;
    among(V, foes.concat(a.target && foes.includes(a.target) ? [] : [a.target]).filter(Boolean), 'abWv', T0, 1.2, s => {
      const x = X(s), w = smooth01((s - T0) / 0.3), c = lerp(y0, (ya + yb) / 2 + 1, w), hh = lerp(15, (yb - ya) / 2 + 24, w), g = gone(s), br = bk(s), tail = lerp(26, 92, w); if (g >= 1) return null; return { x0: Math.min(x + dir * 8, x - dir * tail), x1: Math.max(x + dir * 8, x - dir * tail), y0: c - hh, y1: c + hh, len: 36 + 8 * w + 24 * br * (1 - g), seed: 7, R: of(HTH), T: s * 0.8, tilt: dir * (0.18 + 0.4 * br), gap: 0.15, dim: 0.88, src: () => (px, py) => { const e = 1 - ((py - c) / hh) ** 2; if (e <= 0) return 0; const m = (x - dir * 15 * (1 - e) - px) * dir; if (m < -7) return 0; const v = m < 0 ? 1 + m / 7 : m < 22 ? 1 - m * 0.012 : 0.74 * Math.exp(-(m - 22) / 17); return v < 0.24 ? 0 : v * Math.min(1, e * 3) * (1 - g) * Math.min(1, Math.max(0, (tail - m) / 24)); } }; });
    low(T0, 1.5, (q, T, s) => { const x = X(s), g = gone(s); if (g < 1) { const mx = Math.round((x0 + nx) / 2), my = Math.round((y0 + (ya + yb) / 2) / 2); q.save(); q.globalAlpha *= 1 - g; q.translate(Math.round(x - dir * 18) - mx, 0); Duo.cel(q, 'abWvP', 0, 1, mx - 96, my - 33, 192, 66, null, { paint: p => Duo.pool(p, mx, my, 96, [HTH[1], HTH[2], HTH[3], HTH[4]], 0.8, 0.34) }); q.restore(); spot(x, (ya + yb) / 2 - 22, 130, 0.3 * (1 - g), s, GLD); } }); Sfx.play('abFront', 0, 0.8); shake(V, T0, 4, dir, 0.3);
  };
  BEAT.hearthguard = (V, e, a, hit) => { if (e.blow.i === 0) { if (!hit) { a.abLow = true; if (a.abH) a.abH.low = 0.6; } Sfx.play(hit ? 'hitGood' : 'hitMiss'); glow(V, a.actor.x, a.actor.y - 8, 70, GLD, 0.18, e.t, 0.5); } };
  LAND.hearthguard = (V, e, a, hit) => {
    const G = a.abH, t = e.t; if (e.blow.i !== 1 || !hit || !G || G.up != null) return; G.up = t; Sfx.play('abCrest'); shake(V, t, 4, 0, 0.3, true); glow(V, G.x, G.y - 16, 110, GLD, 0.14, t, 0.7);
    const near = [];
    G.L.forEach((u, i) => { const v = V.of(u), T0 = t + 0.07 + 0.05 * i, o = s => ({ x: v.x, y: v.y + (v.lift || 0) + 1, h: 40, s: s - T0, face: G.dir, seed: i * 7 }), over = s => (a.endT && isFinite(a.endT) ? smooth01((s - a.endT + 0.3) / 0.3) : 0); if (!v) return;
      lay(() => u, T0, 0.75, (q, T, s) => cloak(q, 'abClk' + i, s, -1, o(s)));
      // it sinks in: gold for a moment, and then only the light on their edges, till the move is over
      const warm = (q, s) => { const T = s - T0; if (v.alpha === 0 || over(s) >= 1) return; const k = smooth01((T - 0.36) / 0.24), g = k * (1 - smooth01((T - 0.6) / 0.45)) * (1 - over(s)); if (g > 0.05) goldOn(q, v, g * 0.8); if (k > 0) { const al = k * (1 - over(s)) * (0.8 + 0.2 * Math.sin(s * 5 + i)); rim(q, v, 1, 1, of(HTH)[5], al); rim(q, v, -1, 1, of(HTH)[4], al * 0.8); } };
      deep(V, u.y + 0.4, T0, 0.75, (q, T, s) => { warm(q, s); if (v.alpha !== 0) cloak(q, 'abClk' + i, s, 1, o(s)); }); near.push([T0 + 0.75, warm]); if (i < 3) Sfx.play('abWard', T0 + 0.42 - t); });
    deep(V, Math.max(...G.L.map(u => u.y)) + 0.4, t + 0.8, 5.2, (q, T, s) => { if (a.endT && isFinite(a.endT) && s > a.endT) return; for (const [T1, warm] of near) if (s >= T1) warm(q, s); });          // (one layer for all of them: each layer costs)
  };

  // ================================================================ FIREBREAK
  // Straight lines. A line burned on purpose so a fire can't cross it: it runs over the floor from behind them on his side to in front of them on the far one, and a wall gets
  // up out of it. o: ax, ay its far end, bx, by the near one
  const breakAt = (u, d, S, z) => ({ d, S, ax: u.x - d * (58 * S + z.f * 0.4), ay: u.y - 38 * S, bx: u.x + d * (50 * S + z.f * 0.4), by: u.y + 33 * S, H: clamp(z.tall * 1.42, 92, 132), ux: u.x, uy: u.y + 0.5, f: z.f + 6, tall: z.tall });
  // the split in the floor: black lips, light down in it. run: how much of it has opened, from where the blade went in; hot: how bright
  const split = (q, t, W, run, hot, wide) => {
    if (run <= 0 || hot <= 0.02) return; const C = Duo.ramp(AF.pal()), lx = W.bx - W.ax, ly = W.by - W.ay, L = Math.hypot(lx, ly), nx = -ly / L, ny = lx / L, sg = lx > 0 ? 1 : -1; Duo.cel(q, 'abSplit', t, 24, Math.min(W.ax, W.bx) - 4, W.ay - 4, Math.abs(lx) + 8, ly + 8, (X, Y) => {
      const px = X + 0.5 - W.ax, py = Y + 0.5 - W.ay, s = (px * lx + py * ly) / L / L; if (s < 0.36 - 0.36 * run || s > 0.36 + 0.64 * run) return 0; const c = (px * nx + py * ny) * sg, w = wide * (0.62 + 0.7 * Duo.nz(s * 24, 5)) * Math.min(1, Math.min(s, 1 - s) * 12 + 0.25), m = Math.abs(c); if (m > w + 1.7) return 0; if (m > w) return bayer(X, Y) < 1.3 * (0.3 + hot) ? C[c > 0 ? 0 : 1] : 0; const z = (1 - m / w * 0.55) * hot * (0.72 + 0.5 * Duo.nz(s * 40 - t * 3, 9)); return z < 0.12 ? C[0] : AF.tone(C, z, X, Y);
    });
  };
  // THE WALL, edge on: a slab of fire as thick as his arm is long, every streak in it straight up. rise(s): how far up it is at s along it, k: how alive. In front of them it's thin
  const wall = (q, name, T, side, W, rise, k) => {
    if (k < 0.04) return; const C = Duo.ramp(AF.pal()), lx = W.bx - W.ax, d = lx > 0 ? 1 : -1, L = Math.abs(lx), th = 7, H = W.H, x0 = Math.min(W.ax, W.bx + d * th), nr = side > 0;
    film(q, name + side, T, 24, x0, W.ay - H * 1.2, L + th, W.by - W.ay + H * 1.2 + 3, t => {
      const R = new Float32Array(33); for (let i = 0; i <= 32; i++) R[i] = rise(i / 32, t); return (X, Y) => {
        const e = (X + 0.5 - W.ax) * d; if (e < 0) return 0; const face = e > L, s = face ? 1 : e / L, yb = face ? W.by - (e - L) * 0.5 : W.ay + (W.by - W.ay) * s; if (nr ? yb < W.uy : yb >= W.uy) return 0; const h = yb - Y; if (h < 0) return 0;
        const hh = H * (0.84 + 0.24 * s) * R[s * 32 | 0] * (0.7 + 0.34 * Duo.nz(X * 0.13 + 3, t * 4.4) + 0.24 * Duo.nz(X * 0.37 + 8, t * 8)), f = h / hh; if (f > 1) return 0; const n1 = Duo.nz(X * 0.19 + 5, h * 0.013 - t * 4.6), n2 = Duo.nz(X * 0.47 + 9, h * 0.03 - t * 8.5);
        let z = 0.66 - 0.4 * f ** 1.8 + (n1 - 0.5) * 1.05 + (n2 - 0.5) * 0.6 + (h < 6 ? 0.2 : 0) - (1 - k) * 0.95; if (face) z = z * 0.55 + 0.3 - 0.2 * f; const c = L - e; if (c < 1.7 && c > -1) z = Math.max(z, 0.92 - 0.5 * f - (1 - k)); if (k < 1 && n1 * 0.6 + n2 * 0.4 < (1 - k) * 0.8 - 0.1) return 0;
        if (nr) z -= 0.5 * clamp((h - 10) / 12, 0, 1) * clamp(1.7 - Math.abs(X - W.ux) / W.f, 0, 1); return z < (nr ? 0.32 : 0.06) ? 0 : AF.tone(C, z * (nr ? 0.98 : 0.88), X, Y);
      }; }, { ph: nr ? 0 : 0.5 });
  };
  // THE SAME WALL COMING DOWN, like a door on its hinge: its foot is the line (moved back by off), a: how far over it is (0 upright, a quarter turn: flat on the floor)
  const DY = 0.07, slab = (q, name, T, side, W, at, k) => {
    if (k < 0.04) return; const C = Duo.ramp(AF.pal()), d = W.d, lx = W.bx - W.ax, ly = W.by - W.ay, L = Math.abs(lx), H = W.H * 1.06, nr = side > 0, x0 = Math.min(W.ax, W.bx) - 60 - (d < 0 ? H : 0), w = L + 60 + 10 + H; film(q, name + side, T, 40, x0, W.ay - H * 1.1, w, ly + H * 1.1 + 12, t => {
      const p = at(t), sn = Math.sin(p.a), cn = Math.cos(p.a), a1 = d * sn, b1 = DY * sn - cn, det = lx * b1 - ly * a1, ax = W.ax - d * p.off, ay = W.ay, fast = clamp(p.a / 1.2, 0, 1); return (X, Y) => {
        const px = X + 0.5 - ax, py = Y + 0.5 - ay, s = (px * b1 - py * a1) / det, h = (lx * py - ly * px) / det; if (s < 0 || s > 1 || h < 0 || h > H) return 0; const yb = ay + ly * s; if (nr ? yb < W.uy : yb >= W.uy) return 0; const S = s * L, hh = H * (0.8 + 0.18 * Duo.nz(S * 0.1 + 3, t * 5) + 0.1 * Duo.nz(S * 0.33 + 3, t * 9)), lo = (1 - fast) * 15 * Math.max(0, Duo.nz(S * 0.15 + 8, t * 3) - 0.36), sd = 3.4 * Duo.nz(h * 0.12 + 4, t * 6 + (S > L / 2 ? 9 : 0)); if (h > hh || h < lo || S < sd || S > L - sd) return 0;
        const n1 = Duo.nz(S * 0.19 + 5, h * 0.014 - t * 4.6), n2 = Duo.nz(S * 0.47 + 9, h * 0.032 - t * 8.5), lip = Math.max(0, 1 - (hh - h) / 11); let z = 0.52 + (n1 - 0.5) * 1.1 + (n2 - 0.5) * 0.6 + 0.44 * lip * fast + 0.2 * Math.max(0, 1 - (h - lo) / 6) - (1 - k) * 0.95; if (nr) z -= 0.34 * (1 - lip) * clamp((h - 12) / 12, 0, 1) * clamp(1.5 - Math.abs(X - W.ux) / W.f, 0, 1); return z < (nr ? 0.3 : 0.06) ? 0 : AF.tone(C, z * (nr ? 0.98 : 0.9), X, Y);
      }; }, { ph: nr ? 0 : 0.5 });
  };
  // where it came down: inside(x, y) is over 0 in a shape with four straight sides, as wide as the line is long and as deep as the wall was tall
  const fallen = (W, off) => { const lx = W.bx - W.ax, ly = W.by - W.ay, H = W.H * 1.06, a1 = W.d, b1 = DY, det = lx * b1 - ly * a1, ax = W.ax - W.d * off, L = Math.abs(lx); return { box: [Math.min(ax, ax + lx, ax + W.d * H, ax + lx + W.d * H) - 2, Math.max(ax, ax + lx, ax + W.d * H, ax + lx + W.d * H) + 2, W.ay - 2, W.by + H * DY + 2], in(x, y) { const px = x + 0.5 - ax, py = y + 0.5 - W.ay, s = (px * b1 - py * a1) / det, h = (lx * py - ly * px) / det; return s < 0 || s > 1 || h < 0 || h > H ? 0 : Math.min(s * L, (1 - s) * L, h, H - h) / 14; } }; };
  const breaks = (V, a, u, d, t) => {
    const z = sizeOf(V, u), W = a.abK = Object.assign(breakAt(u, d, clamp(z.tall / 62, 0.92, 1.22), z), { L0: t, L1: null, end: Infinity }), far = () => rear(V, [a.actor, u]), f = () => finOf(a), OFF = 40;
    a.abOrd = () => u.y + 0.7; W.lean = s => { const F = f(), q = F ? s - F.L : -9, tear = smooth01((q + 0.5) / 0.24), go = clamp((q + 0.17) / 0.19, 0, 1) ** 2; return { off: OFF * tear, a: -0.24 * tear * (1 - go) + (PI / 2) * go + 0.02 * tear * (1 - go) * Math.sin(q * 90) * (q > -0.26 ? 1 : 0) }; }; W.OFF = OFF;
    const hot = s => { const F = f(), out = smooth01((s - W.end - 0.5) / 0.6); return (0.62 + 0.4 * Math.exp(-(s - W.L0) * 5) + (W.L1 != null ? 0.4 * Math.exp(-(s - W.L1) * 3) : 0)) * (1 - out); };
    low(t, 9, (q, T, s) => { if (s > W.end + 1.1) return false; const b = W.L1 == null ? 0 : 1; AF.pool(q, u.x, u.y - 2, 60 + 44 * b, (0.5 + 0.5 * b) * (1 - smooth01((s - W.end) / 0.5)), 0.5); split(q, s, W, out3(T / 0.13), hot(s), 1.7 + 1.5 * b); });
    // low fire all along it, from the first cut on
    const lick = side => (q, T, s) => { if (s > W.end + 0.6) return false; const lx = W.bx - W.ax, ly = W.by - W.ay, r = out3(T / 0.13), k = (W.L1 == null ? 0.5 + 0.5 * Math.exp(-T * 6) : 0.6) * (1 - smooth01((s - W.end) / 0.5)); stand(q, 'abLick', s, side, { yc: W.uy, x0: Math.min(W.ax, W.bx) - 4, x1: Math.max(W.ax, W.bx) + 4, y0: W.ay - 2, y1: W.by + 3, len: 19, seed: 4, src: () => (X, Y) => { const e = (X + 0.5 - W.ax) / lx; if (e < 0.36 - 0.36 * r || e > 0.36 + 0.64 * r) return 0; return Math.abs(Y - W.ay - ly * e) < 2.4 ? k : 0; } }); };
    lay(far, t, 9, lick(-1)); lay(() => a.actor, t, 9, lick(1));
    // and the wall, once it's up: it stands, sinks to half while he gets up off his knee, and comes away with the blade
    const up = (s, t1) => { const c = t1 - W.L1 - Math.abs(s - 0.46) * 0.07, F = f(), dn = smooth01((t1 - W.L1 - 0.32) / 0.3) * (F ? 0.4 * (1 - smooth01((t1 - F.L + 0.56) / 0.18)) : 0.62); return clamp(c / 0.06, 0, 1) ** 0.7 * (1 + 0.16 * Math.exp(-((c - 0.07) ** 2) * 700)) * (1 - dn); };
    const body = side => (q, T, s) => { if (s > W.end + 0.6) return false; if (W.L1 == null || s < W.L1 - 0.01) return; const F = f(); if (F && s > F.L - 0.5) { if (s < F.L + 0.07) slab(q, 'abDoorF', s, side, W, W.lean, 1); return; } wall(q, 'abWall', s, side, W, up, 1 - smooth01((s - W.end) / 0.42)); };
    lay(far, t, 9, body(-1)); lay(() => a.actor, t, 9, body(1));
    lay(() => a.actor, t, 9, (q, T, s) => { if (s > W.end + 0.7) return false; const v = V.of(u); if (!v || v.alpha === 0) return; const b = W.L1 == null ? 0 : s - W.L1, k = W.L1 == null ? 0.4 * Math.exp(-T * 3) : 0.56 * (1 - smooth01((s - W.end) / 0.4)); if (!u.down) AF.heat(q, v, k); if (W.L1 != null && b < 0.7) AF.wound(q, v, 0, -W.tall * 0.5, PI / 2, 1 - b / 0.7, 6); });
    lit(V, u.x, u.y - 40, 170, t, 9, T => { const s = t + T; return (W.L1 == null ? 0.5 * Math.exp(-T * 2.5) : 1.05) * (1 - smooth01((s - W.end) / 0.5)); });
    return W;
  };
  // his body for the last of it: up off his knee, the blade torn up out of the split with both hands, all the way round with it, and down; then back on his rear foot
  { const nb = { bk: 0.08 }; add('abFbG', ashPose([4, 5, 12], [14, -8], [16, 0, 44], [-0.2, -0.86], -0.3), nb); add('abFbT', ashPose([-2, 12, -5], [11, -11, 5], [4, 5, 92], [-0.5, 1.3], 0.42), Object.assign({ spin: -1.3, air: 5 }, nb)); add('abFbLoad', ashPose([-8, 9, -7], [8, -13], [-14, 5, 98], [0, 2.7], 0.8), Object.assign({ coil: 1, spin: -0.5 }, nb)); add('abFbS', ashPose([11, 7, 14], [17, -5, 0, 5], [34, 1, 62], [0, -0.2], -0.5), nb); add('abFbF', ashPose([11, 3, 13], [17, -5, 0, 2], [28, 2, 46], [0, -0.42], -0.5), nb); add('abFbE', ashPose([-5, 8, 1], [14, -11], [10, 6, 58], [-0.5, -0.36], 0.35), nb); }
  HERO_FIN.firebreak.gap = 0.98; Object.assign(HERO_FIN.firebreak.def, { wind: -0.34, keys: [[-0.56, 'abFbG', 0.18], [-0.35, 'abFbT', 0.19], [-0.16, 'abFbLoad', 0.17], [0, 'abFbS', 0.14, 'in'], [0.1, 'abFbF', 0.1, 'out'], [0.46, 'abFbE', 0.28]] });
  ACT.firebreak = (V, a, t, due) => { const W = a.abK, f = finOf(a); if (!W) return; W.end = f ? f.L + 0.1 : W.L1 != null ? W.L1 + 0.42 : a.done ? Math.min(W.end, W.L0 + 0.4) : W.end; if (a.done && W.L1 == null) W.end = Math.min(W.end, t); if (f && due('ab-tear', f.L - 0.5)) { Sfx.play('abSeam'); Sfx.play('abUp', 0.04); shake(V, t, 3.5, 0, 0.3, true); } };
  // THE WARD: a piece of the wall comes away and runs along the floor to whoever gets it, in a straight line, and stands round their feet, low
  const warden = (V, a, h, T, S) => {
    const v = V.of(h), W = a.abK, d = V.dirOf(a.actor), x0 = W ? lerp(W.ax, W.bx, 0.24) : a.target.x - d * 40, y0 = W ? lerp(W.ay, W.by, 0.24) + 6 : a.target.y, x1 = v ? v.x : h.x, y1 = (v ? v.y : h.y) + 1, D = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / D, uy = (y1 - y0) / D, go = s => clamp((s - T) / 0.5, 0, 1), P0 = k => D * (0.35 * k + 0.65 * k * k), far = Math.min(y0, y1), near = Math.max(y0, y1), box = { x0: Math.min(x0, x1) - 16, x1: Math.max(x0, x1) + 16, y0: far - 11, y1: near + 11 };
    // (it stands across the way it goes, so it comes on like a wall; what it burns goes on glowing behind it, thin and straight)
    deep(V, near + 0.6, T, 0.95, (q, t2, s) => { const p = P0(go(s)), out = smooth01((s - T - 0.5) / 0.4), fr = 1 - smooth01((s - T - 0.46) / 0.08), pk = Math.min(1, t2 / 0.08); stand(q, 'abPiece', s, 0, { x0: Math.max(box.x0, Math.min(x0 + ux * (p - 120), x0 + ux * p) - 14), x1: Math.min(box.x1, Math.max(x0 + ux * (p - 120), x0 + ux * p) + 14), y0: box.y0, y1: box.y1, len: 30, seed: 6, gap: 0.1, src: () => (X, Y) => { const rx = X + 0.5 - x0, ry = Y + 0.5 - y0, l = rx * ux + ry * uy, c = Math.abs((rx * uy - ry * ux) - (l - p) * 0.0), b = p - l; if (b < -2.6 || l < 0) return 0; if (b < 3.2) return c < 9 ? fr * pk * (1 - 0.3 * (c / 9) ** 2) : 0; return c < 1.7 ? 0.42 * (1 - out) * Math.max(0, 1 - b / 120) : 0; } }); if (go(s) < 1) spot(x0 + ux * p, y0 + uy * p - 12, 64, 0.24, s); });
    const rg = (q, s, side) => { const b = s - T - 0.47; if (b < 0) return; AF.ring(q, 'abWrdR', s, side, { x: v.x, y: v.y + (v.lift || 0) + 1, rx: 19, ry: 6.5, h: 21, k: AF.life(b, 0.1, 0.5, 1), near: 0.9, spin: 0.35, taper: 0.1, seed: 9 }); };
    // (Sophie's stones stand round whoever has a ward: these get up when the fire is there)
    low(S, 0.7, () => { const r = typeof So !== 'undefined' && So.wardOf && So.wardOf(h); if (r && !r.ab && r.b) { r.ab = true; for (const b of r.b) if (b) b.t = T + 0.48; r.set = T + 0.58; } });
    if (v) { lay(() => h, T, 1.6, (q, t2, s) => rg(q, s, -1)); deep(V, h.y + 0.5, T, 1.6, (q, t2, s) => { const b = s - T - 0.5; if (b > 0) { rim(q, v, 1, 1, AF.pal()[5], 1 - smooth01((b - 0.4) / 0.5)); rim(q, v, -1, 1, AF.pal()[4], 1 - smooth01((b - 0.4) / 0.5)); } rg(q, s, 1); }); low(T + 0.46, 1.1, (q, t2) => AF.pool(q, v.x, v.y + 1, 44, 0.8 * AF.life(t2, 0.1, 0.4, 1), 0.3)); Sfx.play('abCrest', T + 0.5 - S, 0.8); }
  };
  const tact0 = TechniqueFx.act; TechniqueFx.act = function (V, a, t, due) {
    if (!his(a) || a.id !== 'firebreak') return tact0.apply(this, arguments); const b1 = a.blows[1], h = a.wardFor; if (!b1 || b1.at == null || !hitOf(b1.grade) || !due('techniqueHit', b1.at) || !h || !h.ward) return; const T = Math.max(t, b1.L + 0.32); a.abTo = h; warden(V, a, h, T, t); Sfx.play('abUp', T - t);
    if (typeof MageFx !== 'undefined') { const B = []; for (const i of [0, 1, 2]) Object.defineProperty(B, i, { enumerable: true, get: () => (V.F ? smooth01((V.F.t - T - 0.5 - 0.06 * i) / 0.2) : 1) }); (MageFx.risen = MageFx.risen || {})[h.id] = { B }; } V.num(h, null, 0, h.ward.n, 'ward', T + 0.5, { by: a.actor });
  };

  // ================================================================ what each blow puts there (Boost.land: a clean press or a good one)
  Object.assign(Boost.MOVES, {
    blazingRush(V, e, o) {
      const a = o.a, R = a.abR; if (!R) return; (R.H = R.H || []).push({ t: o.t, k: o.d.fin ? 0.6 : 0.62, y: [0, 6, 2, -2][o.d.fin ? 3 : o.i] || 0, a: [-0.06, 0.1, -0.16, -0.05][o.d.fin ? 3 : o.i] || 0, w: o.d.fin ? 10 : 7 });
      if (!o.d.fin) { if (o.i < 2) { Sfx.play('abCross'); shake(V, o.t, 3, o.i ? -o.dir : o.dir, 0.2); return; } const f = finOf(a) || a.fin; R.dart = { T: o.t, x: V.of(a.actor).x + o.dir * 24 }; R.leap = o.t; Sfx.play('abLit'); shake(V, o.t, 4, o.dir, 0.26); return; }
      // both tracks are in under them: up on his side of them, over, and down on the far one
      const x0 = R.x - o.dir * (34 + 14 * R.S), x1 = R.x + o.dir * 128, H = clamp(R.tall * 1.28, 74, 108), w = side => (q, T, s) => breaker(q, 'abWave', s, side, { x0, x1, H, y: R.y + (side > 0 ? 5 : -3), go: out3((T + 0.03) / 0.36), from: 0.95 * smooth01((T - 0.3) / 0.46), k: 1 - smooth01((T - 0.46) / 0.44), seed: 4 }); lay(R.far, o.t - 0.04, 0.95, w(-1)); lay(null, o.t - 0.04, 0.95, w(1));
      // (where it comes down it runs on over the floor)
      const run = side => (q, T, s) => { const g = out3(T / 0.6), h = x1 - o.dir * 24 + o.dir * 92 * g, k = (1 - smooth01((T - 0.3) / 0.55)) * Math.min(1, T / 0.06); stand(q, 'abSpill', s, side, { yc: R.y + 2, x0: Math.min(x1 - o.dir * 60, h + o.dir * 12), x1: Math.max(x1 - o.dir * 60, h + o.dir * 12), y0: R.y - 9, y1: R.y + 13, len: 30 * (1 - 0.4 * g), seed: 8, lean: 0.3, src: () => (x, y) => { const c = (x - h) * o.dir, e = 1 - ((y - R.y - 2) / 11) ** 2; return c > 8 || e <= 0 ? 0 : k * Math.sqrt(e) * (0.36 + 0.62 * Math.exp(-(((c + 5) / (c > -5 ? 8 : 34)) ** 2))) * Math.min(1, ((x - x1) * o.dir + 60) / 34); } }); }; lay(R.far, o.t + 0.16, 0.9, run(-1)); lay(null, o.t + 0.16, 0.9, run(1));
      low(o.t, 2.1, (q, T) => { AF.pool(q, R.x + o.dir * 44, R.y, 112, 0.6 * (1 - smooth01((T - 0.3) / 0.6))); AF.scorch(q, R.x + o.dir * 8, R.y, 52, T, 2.1, 3); if (T > 0.2) AF.scorch(q, x1 - o.dir * 6, R.y + 2, 44, T - 0.2, 1.9, 6); }); lit(V, R.x + o.dir * 30, R.y - 30, 170, o.t - 0.02, 0.9, T => 0.55 * (1 - smooth01((T - 0.2) / 0.55)));
      Sfx.play('abBurst'); Sfx.play('abFall', 0.24); shake(V, o.t, 7, o.dir, 0.42);
    },
    phoenixSpiral(V, e, o) {
      const a = o.a; if (o.d.fin) { flyUp(V, a, o); Sfx.play('abBird'); Sfx.play('abCry', 0.14); shake(V, o.t, 6, 0, 0.36, true); return; }
      const N = a.blows.length - 1 - (a.fin ? 1 : 0), W = a.abN; if (o.i < N || !W) return; const h = clamp(W.tall, 40, 90); onThem(V, o.u, () => a.actor, o.t, 0.9, T => 0.7 * (1 - smooth01((T - 0.25) / 0.6)), [[-o.dir * 3, -h * 0.5, 1.5708 - o.dir * 0.42]], 3);
      low(o.t, 2.4, (q, T) => { const f = finOf(a); AF.pool(q, W.x, W.y, 112, f && o.t + T < f.L ? 0.9 : 1 - smooth01((T - 0.5) / 0.7)); AF.scorch(q, W.x, W.y, 62 * W.S, T, 2.4, 2); }); lit(V, W.x, W.y - 14, 150, o.t - 0.05, 1.3, T => { const f = finOf(a); return f ? 0.9 : 1 - smooth01((T - 0.5) / 0.6); });
      Sfx.play('abFall'); shake(V, o.t, 7, o.dir, 0.36, true); for (const d of [1, -1]) Fx.dust({ x: W.x, y: W.y, dir: d, n: 9, t0: o.t });
    },
    sunbreaker(V, e, o) {
      const S = o.a.abS; if (!o.d.fin || !S) return; const R = S.size(o.t), far = () => rear(V, S.foes);
      // each half breaks on the floor where it falls: over all of them, and rolling on
      [-1, 1].forEach((h, i) => { const T0 = o.t + 0.2 + 0.05 * i; for (const side of [-1, 1]) lay(side < 0 ? far : null, T0, 0.9, (q, T) => bang(q, 'abHalf' + i, T, side, { x: S.X + h * (R * 0.52 + 26 * out3(tick(T, 24, side > 0 ? 0 : 0.5) / 0.5)), y: S.Y - 20, r: R * 0.74, dt: T, life: 0.88, fast: 0.09, floor: S.Y + (side > 0 ? 46 : 12), sq: side > 0 ? 0.56 : 0.8, seed: 5 + i * 6, low: 24 })); });
      for (const u of S.foes) onThem(V, u, null, o.t, 1.1, T => 0.55 * (1 - smooth01((T - 0.4) / 0.6)), [[0, -sizeOf(V, u).tall * 0.5, o.dir * 0.12]], 4);
      low(o.t + 0.2, 2.2, (q, T) => { AF.scorch(q, S.X, S.Y, R * 1.15, T, 2.2, 5); }); Sfx.play('abSunUp'); shake(V, o.t, 8.5, 0, 0.7, true);
    },
    backdraft(V, e, o) {
      const a = o.a, fin = o.d.fin, z = sizeOf(V, o.u), y = o.fy - z.tall * 0.5, d = o.dir; if (!fin && o.i === 0) {
        // the first cut goes through them, level: from behind them round to us
        lay(() => rear(V, [a.actor, o.u]), o.t - 0.03, 0.42, (q, T) => AF.swipe(q, 'abLevel', o.t + T, AF.round(o.u.x, y, 40 + z.f, 9, 180 + d * 60, 180 - d * 60, -0.05), 6, { to: clamp(0.3 + T / 0.05, 0, 1), age: Math.max(0, T - 0.06), life: 0.34, hot: d, licks: 8, seed: 3 })); lay(() => a.actor, o.t - 0.03, 0.42, (q, T) => AF.swipe(q, 'abLevel2', o.t + T, AF.line([o.u.x - d * (42 + z.f), y + 5], [o.u.x + d * (46 + z.f), y - 4], 7 * d), 5.5, { from: 0.5 * in2(T / 0.3), to: clamp(0.4 + T / 0.05, 0, 1), age: T, life: 0.36, hot: d, licks: 9, seed: 5 }));
        onThem(V, o.u, () => a.actor, o.t, 0.6, T => 0.6 * (1 - smooth01((T - 0.1) / 0.4)), [[0, -z.tall * 0.5, -0.06]]); lit(V, o.u.x, y, 110, o.t - 0.02, 0.4, T => 1 - smooth01((T - 0.08) / 0.3)); Sfx.play('abCross'); return;
      }
      goesOff(V, a, o, !!fin); if (a.abB) a.abB.out = Math.max(a.abB.out, o.t); Sfx.play('abOut', 0, 1); shake(V, o.t, fin ? 9.5 : 6, o.dir, fin ? 0.6 : 0.4); if (!fin) return;
      // his blade, dragging it across them: over them on our side, and the fire after it
      const pts = AF.line([o.u.x - d * (40 + z.f), y - z.tall * 0.86], [o.u.x + d * (66 + z.f), y + z.tall * 0.4], 30 * d, 28); lay(() => a.actor, o.t - 0.05, 0.6, (q, T) => AF.swipe(q, 'abRake', o.t + T, pts, 13, { from: 0.86 * smooth01((T - 0.05) / 0.26), to: clamp(0.25 + T / 0.075, 0, 1), age: Math.max(0, T - 0.05), life: 0.34, hot: -d, licks: 20, seed: 8, peak: 0.78 }));
    },
    wildfire(V, e, o) {
      const a = o.a, u = o.u, foes = V.F.living('enemy').concat([...new Set([u].concat((e.splash || []).map(s => s.unit)))].filter(q => q.down)), S = a.abW || (a.abW = { end: Infinity, lev: [] }), F = finOf(a);
      if (o.d.fin) {
        // down on all of them: the floor burns from end to end, and what's left of it is black
        const G = S.go; S.end = o.t - 0.02; if (!G) return; const cx = (G.x0 + G.x1) / 2, rx = (G.x1 - G.x0) / 2 + 2, cy = G.y + G.reach * 0.54, ry = G.reach * 0.5 + 9; ablaze(V, foes, a.actor, 'abFlr', o.t + 0.03, 1.5, [cx - rx, cx + rx, cy - ry, cy + ry], (x, y) => 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2, 50, 0.6);
        for (const q of foes) onThem(V, q, q === a.target ? () => a.actor : null, o.t, 1.2, T => 0.42 * (1 - smooth01((T - 0.3) / 0.8))); low(o.t + 0.02, 2.4, (q, T) => { AF.scorch(q, cx, cy, rx * 0.98, T, 2.4, 6, ry / rx * 1.04); }); Sfx.play('abFront'); Sfx.play('abFall', 0.04); shake(V, o.t, 9, o.dir, 0.6, true); return;
      }
      // each press takes it higher up the one he cuts: their knees, their chest, over their head
      if (o.i < 3) S.lev.push([o.t, [0.4, 0.76, 1.12][o.i]]); if (!S.on) { S.on = true; alight(V, a, S, u, o.t - 0.02, s => { let k = 0; for (const [T, h] of S.lev) if (s > T - 0.02) k = lerp(k, h, back1((s - T + 0.02) / 0.24)); return k; }); }
      S.end = o.t + 1.2; if (o.i < 2) { const h = sizeOf(V, u).tall; onThem(V, u, () => a.actor, o.t, 0.6, () => 0, [[0, -h * (o.i ? 0.62 : 0.3), o.dir * (o.i ? -0.3 : 0.3)]], 5); Sfx.play('abClimb'); return; }
      if (o.i === 2) {          // down with both hands: it runs. To each in turn, there as the next blow lands
        const nx = a.blows[3], T1 = nx && isFinite(nx.L) ? nx.L : o.t + 0.48, rest = foes.filter(q => q !== u).sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x)), stops = [u, ...rest].map(q => [q.x, q.y + 1]), pts = [], wh = []; S.end = T1 + 0.9; Sfx.play('abFall'); shake(V, o.t, 5.5, o.dir, 0.34, true); if (!rest.length) return;
        for (let i = 0; i < stops.length - 1; i++) { const p0 = stops[i - 1] || [stops[i][0] - o.dir * 60, stops[i][1] + 8], p1 = stops[i], p2 = stops[i + 1], p3 = stops[i + 2] || [p2[0] + o.dir * 40, p2[1]], n = Math.max(6, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]))); for (let m = 0; m < n; m++) { const z = m / n, h = c => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * z + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * z * z + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * z * z * z); pts.push([h(0), h(1) + 19 * Math.sin(PI * z)]); } wh.push([rest[i], pts.length]); } pts.push(stops[stops.length - 1]);
        const T0 = o.t + 0.06; S.run = T0; S.at = T1; running(V, foes, S, pts, T0, s => clamp((s - T0) / (T1 - T0), 0, 1)); for (const [q, d] of wh) { const T = T0 + (T1 - T0) * d / pts.length - 0.05; alight(V, a, S, q, T, s => 1.12 * back1((s - T) / 0.26)); } return;
      }
      Sfx.play('abClimb'); S.end = F ? F.L - 0.06 : o.t + 0.7;
    },
    firebreak(V, e, o) {
      const a = o.a, u = o.u, W = a.abK || breaks(V, a, u, o.dir, o.t - 0.02);
      if (o.d.fin) {          // the wall is down on them, and it burns where it lies
        W.end = o.t + 0.1; const D = fallen(W, W.OFF), us = [u]; ablaze(V, us, a.actor, 'abDwn', o.t + 0.04, 1.3, D.box, D.in, 60); low(o.t + 0.03, 2.3, (q, T) => { const C = Duo.ramp(AF.pal()), hot = Math.max(0, 1 - T / 1.4), gone = smooth01((T - 1.4) / 0.9), K = [Duo.hex('#140a10', 205), Duo.hex('#1c0e14', 150)], B = D.box; Duo.cel(q, 'abDwnS', o.t + T, 12, B[0], B[2], B[1] - B[0], B[3] - B[2], (X, Y) => { const e2 = D.in(X, Y); if (e2 <= 0 || bayer(X, Y) < gone) return 0; const c = Math.abs(Duo.nz(X * 0.085 + 9, Y * 0.2 + 5) - 0.5) * 2, w = 0.17 * hot + (e2 < 0.14 ? 0.5 * hot : 0); return c < w ? C[clamp(2 + (1 - c / w) * 4 * hot | 0, 2, 6)] : e2 < 0.2 ? K[1] : K[0]; }); });
        onThem(V, u, () => a.actor, o.t, 1.2, T => 0.62 * (1 - smooth01((T - 0.3) / 0.7)), [[0, -W.tall * 0.5, 0.36 * o.dir]], 8); const x = u.x + o.dir * W.H * 0.5; for (const d of [1, -1]) Fx.dust({ x: x + d * 20, y: u.y + 6, dir: d, n: 12, t0: o.t + 0.05 }); Sfx.play('abFall', 0.03); Sfx.play('abOut', 0.02); shake(V, o.t + 0.03, 9.5, 0, 0.6, true); return;
      }
      if (o.i === 0) {          // out of the floor and up through them, straight
        const x = u.x - o.dir * 5, h = W.tall, pts = AF.line([x - o.dir * 12, u.y + 7], [x + o.dir * 7, u.y - h * 1.22], -3 * o.dir, 20); lay(() => a.actor, o.t - 0.05, 0.5, (q, T) => AF.swipe(q, 'abLift', o.t + T, pts, 6.5, { from: 0.7 * smooth01((T - 0.06) / 0.24), to: clamp(0.2 + T / 0.08, 0, 1), age: Math.max(0, T - 0.05), life: 0.36, hot: o.dir, licks: 9, seed: 4, peak: 0.7 }));
        onThem(V, u, () => a.actor, o.t, 0.6, () => 0, [[0, -h * 0.5, PI / 2 - 0.16 * o.dir]], 5); Sfx.play('abSeam'); Sfx.play('abLit', 0.03); shake(V, o.t, 5, 0, 0.3, true); return;
      }
      W.L1 = o.t; if (W.L0 > o.t - 0.1) W.L0 = o.t - 0.3; Sfx.play('abOut'); Sfx.play('abFront', 0.02); shake(V, o.t, 8, 0, 0.5, true); for (const d of [1, -1]) Fx.dust({ x: u.x, y: u.y + 4, dir: d, n: 12, t0: o.t + 0.04 });
    },
    hearthguard(V, e, o) {
      if (!o.d.fin) return; const G = o.a.abH, foes = V.F.living('enemy').concat([o.u].concat((e.splash || []).map(s => s.unit)).filter(q => q.down && q.side === 'enemy')).filter((q, i, L) => L.indexOf(q) === i); if (o.a.abBr === e.blow) return; o.a.abBr = e.blow; const R = of(HTH), xs = foes.map(q => q.x), near = o.dir > 0 ? Math.min(...xs) : Math.max(...xs);
      // it breaks over each of them as it gets there: up round them, over their heads, and down
      foes.forEach((u, i) => { const z = sizeOf(V, u), T0 = o.t + clamp(Math.abs(u.x - near) / 700, 0, 0.2), w = clamp(z.f * 0.9 + 17, 24, 46), g = (q, s, side) => { const b = s - T0; if (b < 0) return; AF.ring(q, 'abGld' + i, s * 0.85, side, { x: u.x + o.dir * 7 * out3(b / 0.3), y: u.y + 2, rx: w * (1 + 0.16 * out3(b / 0.4)), ry: w * 0.3, h: z.tall * 1.5, k: AF.life(b, 0.07, 0.26, 0.9), near: 0.56, spin: 0.2 * o.dir, taper: 0.12, lean: 0.16 * o.dir, seed: 3 + i * 5, gaps: 0.05, R }); }; lay(() => u, o.t, 1.1, (q, T, s) => g(q, s, -1)); deep(V, u.y + 0.5, o.t, 1.3, (q, T, s) => { const v = V.of(u); if (v && v.alpha !== 0 && s > T0) { if (!u.down) goldOn(q, v, 0.55 * (1 - smooth01((s - T0 - 0.35) / 0.8))); } g(q, s, 1); }); low(T0, 2, (q, T) => { Duo.pool(q, u.x, u.y + 1, w * 2.5, [R[1], R[2], R[3], R[4]], 0.9 * (1 - smooth01((T - 0.35) / 0.7)), 0.3); AF.scorch(q, u.x + o.dir * 8, u.y + 2, w * 1.5, T, 2, 3 + i, 0.3); }); });
      lit(V, (Math.min(...xs) + Math.max(...xs)) / 2, o.fy - 30, 180, o.t, 1, T => 0.6 * (1 - smooth01((T - 0.25) / 0.7))); Sfx.play('abBurst'); Sfx.play('abSun', 0.02); shake(V, o.t, 7.5, o.dir, 0.5);
    },
  });

  // ---------------------------------------------------------------- the camera. Whoever the move is about stays in the picture, however close it wants to be
  // (reduced motion: no swinging about, one still shot wide enough for all of it. REACH: how far the biggest shape runs past the one he hits, in front and behind)
  const REACH = { blazingRush: [60, 150], phoenixSpiral: [70, 84], sunbreaker: [60, 118], backdraft: [50, 200], wildfire: [84, 110], firebreak: [92, 150] };
  const cam0 = View.camera; View.camera = function (t) {
    const c = cam0.call(this, t), F = this.F, a = F && (F.act || this.shownLast(t)); if (!his(a)) return c; const hv = this.of(a.actor); if (!hv) return c;
    if (calm()) { const G = REACH[a.id]; if (!G || !a.target) return c; const d = this.dirOf(a.actor), xs = [a.actor.x - d * 24, a.target.x - d * G[0], a.target.x + d * G[1]]; for (const v of this.vis) if (v && v.u.side === 'enemy' && v.alpha !== 0) xs.push(v.x + d * 30); const k = smooth01((t - a.t0) / 0.5) * (a.endT && isFinite(a.endT) ? 1 - smooth01((t - a.endT) / 0.5) : 1), g = this.holdIn(c, xs.map(x => clamp(x, 0, AW)), 6); return { x: lerp(c.x, g.x, k), y: c.y, z: lerp(c.z, g.z, k) }; }
    const f = finOf(a), L = f ? f.L : endOf(a), away = a.endT && isFinite(a.endT) ? 1 - smooth01((t - a.endT + 0.05) / 0.3) : 1, puls = (T, up, hold, out) => smooth01((t - T) / up) * (1 - smooth01((t - T - up - hold) / out));
    if (a.id === 'sunbreaker' || a.id === 'wildfire') {
      const xs = [hv.x - 30, hv.x + 30]; for (const v of this.vis) if (v && v.u.side === 'enemy' && v.alpha !== 0) xs.push(v.x - 34, v.x + 34); const from = a.id === 'sunbreaker' ? a.t0 : a.blows[2] && isFinite(a.blows[2].L) ? a.blows[2].L - 0.1 : 1e9, k = smooth01((t - from) / 0.3) * away; if (k <= 0) return c; if (a.id === 'sunbreaker' && a.abS && f) { const w = smooth01((t - L + 0.5) / 0.4), G = a.abS; if (w > 0) xs.push(lerp(hv.x, Math.min(AW - 12, G.X + G.size(t) * 0.94), w)); } const h = this.holdIn(c, xs, 12), z = Math.min(h.z, a.id === 'sunbreaker' ? 1.62 : 1.7), up = a.id === 'sunbreaker' ? 16 + 14 * puls(L - 0.3, 0.3, 0.5, 0.5) : f ? 34 * puls(L - 0.52, 0.3, 0.5, 0.5) : 0; const g = this.holdIn({ x: h.x, y: c.y - up, z }, xs, 12); return { x: lerp(c.x, g.x, k), y: lerp(c.y, g.y, k), z: lerp(c.z, g.z, k) };
    }
    if (a.id === 'hearthguard') { const xs = [], es = []; let y0 = 1e9, y1 = -1e9; for (const v of this.vis) if (v && v.alpha !== 0) { if (v.u.side !== 'hero') { es.push(v.x - 40, v.x + 44); continue; } xs.push(v.x - 60, v.x + 60); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } const k = smooth01((t - a.t0 - 0.1) / 0.4) * away, g = this.holdIn({ x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (y0 + y1) / 2 - 62, z: 1.56 }, xs, 6); if (f && es.length) { const w = smooth01((t - f.L + 0.8) / 0.34), all = [...es, ...xs.map(x => (x < hv.x ? x + 40 : x - 40))], m = [Math.min(...all), Math.max(...all)], h = this.holdIn({ x: (m[0] + m[1]) / 2, y: (y0 + y1) / 2 - 58, z: Math.min(1.42, AW / (m[1] - m[0] + 12)) }, m, 4), p = 1 + 0.05 * puls(f.L - 0.04, 0.08, 0.1, 0.4); g.x = lerp(g.x, h.x, w); g.y = lerp(g.y, h.y, w); g.z = lerp(g.z, h.z, w) * p; } return { x: lerp(c.x, g.x, k), y: lerp(c.y, g.y, k), z: lerp(c.z, g.z, k) }; }
    if (a.id === 'backdraft') { const k = f ? puls(f.L - 0.02, 0.1, 0.5, 0.5) : 0; if (!k) return c; const z = lerp(c.z, Math.min(c.z, 1.66), k), hw = AW / 2 / z; return { x: lerp(c.x, clamp(c.x + this.dirOf(a.actor) * 54, hw, AW - hw), k), y: c.y - 6 * k, z }; }
    if (a.id === 'phoenixSpiral') { const k = f ? puls(f.L - 0.02, 0.14, 0.42, 0.5) : 0; return k ? { x: c.x, y: c.y - 34 * k, z: lerp(c.z, Math.min(c.z, 1.62), k) } : c; }
    if (a.id === 'blazingRush') { const k = f ? puls(f.L - 0.02, 0.1, 0.3, 0.4) : 0; return k ? { x: c.x, y: c.y - 6 * k, z: lerp(c.z, Math.min(c.z, 1.8), k) } : c; }
    if (a.id === 'firebreak') { const b1 = a.blows[1], d = this.dirOf(a.actor), k = smooth01((t - b1.L + 0.22) / 0.22) * (1 - smooth01((t - (f ? f.L + 0.34 : b1.L + 0.4)) / 0.4)), n = f ? puls(f.L - 0.2, 0.22, 0.34, 0.4) : 0; let r = k ? { x: c.x + d * (6 * k + 24 * n), y: c.y - 24 * k * (1 - 0.5 * n), z: lerp(c.z, Math.min(c.z, 1.66), k) } : c; if (a.abTo) { const w = this.of(a.abTo), g = puls(b1.L + 0.24, 0.3, 0.46, 0.4); if (w && g > 0) { const h = this.holdIn({ x: (w.x + a.target.x) / 2, y: r.y, z: Math.min(r.z, 1.62) }, [w.x - 40, w.x + 40, a.target.x + d * 60], 8); r = { x: lerp(r.x, h.x, g), y: lerp(r.y, h.y, g), z: lerp(r.z, h.z, g) }; } } return r; }
    return c;
  };
})();
