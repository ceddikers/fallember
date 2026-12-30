'use strict';
// ASH AGAIN (2026-12-28, docs/plan/91-every-move-again-ash.md): new looks for levels 1 to 9 and his attack. ?ash=old shows them as they were
//   Three Cuts     three straight cuts, in in front of them and out behind, each hotter: dark red steel, orange, white. Last: a tall blade of flame up through them
//   Quick Slash    one level line round the middle of them, thin as a hair. Last: he's through, it stands there, and they come apart along it with fire going out both sides
//   Rising Ember   a hollow fire twisting up round them, then cut down the middle. Last: a lash round them twice that pulls tight
//   Cinder Wheel   a level ring of fire through all of them, then a wheel of it as tall as they are. Last: it runs along the row, each of them inside it as it goes by
//   Heartfire      the heat stays inside: a white heart that beats, and cracks them further each time. Last: it comes out, most of it through their back
//   Searing Brand  each cut burns one stroke of a sign into their body. Last: it's burnt right through them, and hangs in fire on the far side
// Fire goes round them or through them, never on top of them: the far half behind, the near half in front of their legs (js/ash-fire.js). What's on a body is cut off
// where the body ends, moves with it and cools (stick, seam, lit, lines).
// What the old ones shared is gone from these six: the sheet of fire on every cut, the white star, line and burst, the rings and loose sparks
// (js/skillfx.js, js/view.js). And a blow of his no longer whites out whoever it hits: they get a lit edge on the side it came from.
// Timing, damage, Focus and statuses are as they were. Colours turn redder with the rival's sword in his hand (js/rivalsword.js).
if (!(typeof location !== 'undefined' && /[?&]ash=old\b/.test(location.search))) (function ashAgainA() {
  if (typeof document === 'undefined' || typeof View === 'undefined' || typeof Boost === 'undefined' || typeof Duo === 'undefined' || typeof GCH === 'undefined' || typeof HERO_FIN === 'undefined') return;
  const PI = Math.PI, MINE = new Set(['heroChain', 'quickSlash', 'risingEmber', 'cinderWheel', 'heartfire', 'searBrand']), P = GCH.poses;
  const calm = () => Settings.motion === 'reduced', worn = () => typeof rsWorn === 'function' && rsWorn();

  const smooth01 = x => smooth(clamp(x, 0, 1));

  // ---------------------------------------------------------------- the tools
  const SC = {}, scr = (k, w, h) => { const e = SC[k] = SC[k] || { c: document.createElement('canvas') }; if (e.c.width < w || e.c.height < h) { e.c.width = Math.max(e.c.width, w + 20); e.c.height = Math.max(e.c.height, h + 20); } e.g = e.c.getContext('2d'); e.g.setTransform(1, 0, 0, 1, 0, 0); e.g.globalCompositeOperation = 'source-over'; e.g.clearRect(0, 0, e.c.width, e.c.height); return e; };
  // the lit edge of someone's own shape, on the side [dx, dy] comes from
  function edge(q, v, rim, col) {
    const st = v && v.st; if (!st || !st.w || v.alpha === 0) return; const w = st.w, h = st.h, S = scr('body', w, h), g = S.g, fx = v.flip ? -1 : 1, sc = st.sc || 1;
    g.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.drawImage(st.c, 0, 0, w, h, rim[0] * fx / sc, rim[1] / sc, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h);
    Duo.blit(q, { c: S.c, w, h, ox: st.ox, oy: st.oy, sc }, v.x, v.y + (v.lift || 0), { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv });
  }

  // ---------------------------------------------------------------- what the old ones shared, taken off
  // the sheet of fire on every cut (HeroFx.act: 'fire' + i, once each): marked as done. The rival's lightning stays on the blade's path
  const act0 = HeroFx.act;
  HeroFx.act = function (V, a, t, due, dir, strike) {
    if (MINE.has(a.id) && a.actor.kind === 'hero' && a.fired) a.blows.forEach((b, i) => {
      a.fired.add('fire' + i); const d = b.def, hit = d.keys && d.keys.find(k => k[0] === 0); if (!worn() || !d.slash || !hit || (a.done && i >= a.bi) || !due('aaLace' + i, b.L - hit[2])) return;
      const path = V.bladePath(a, d), k1 = d.keys.find(k => k[0] > 0); if (path) Fx.kind('rsLace', { accelerate: hit[3] === 'in', pts: path.pts, k: path.k, t1: hit[2], t2: k1 ? Math.max(0.06, k1[0]) : 0.08, t0: b.L - hit[2], life: hit[2] + 0.5, big: (d.wt || 5) >= 8, seed: 31 + i * 7 });
    });
    return act0.apply(this, arguments);
  };
  // the white cross on his blade for each Heat he gains: the blade catching fire says it already
  const heat0 = HeroFx.heatChange; HeroFx.heatChange = function (V, u, v, n) { const a = V.F && V.F.act; if (n > 0 && a && a.actor === u && MINE.has(a.id)) return; return heat0.apply(this, arguments); };
  // his moves' own extras at a landing (HeroFx.land: pillars, rings, streams, shards) go; what a weapon adds there stays (the rival's bolts, the Gate Sword's petals)
  const land0 = HeroFx.land, OLD = new Set(['pillar', 'flare', 'crack', 'tongues', 'shards', 'pierce', 'flamePath', 'rollWave', 'ring', 'sparks']);
  HeroFx.land = function (V, e) {
    const a = e.act; if (!a || !MINE.has(a.id) || a.actor.kind !== 'hero') return land0.apply(this, arguments);
    const L = new Set(Fx.list), sh = V.shake, r = land0.apply(this, arguments); Fx.list = Fx.list.filter(q => L.has(q) || !OLD.has(q.type)); V.shake = sh; return r;
  };
  // the smear of the swing itself (drawn in his sprite): cold for a cold cut, hot for a hot one
  const COLD = ['#ffe4dc', '#a87078', '#5a2c3e', '#1e1220'], WARM = ['#ffb888', '#c8482c', '#5a2030', '#1e1220'], HOT = ['#ffb050', '#dc5a20', '#9a2218', '#3a0c14'], HEAT = ['#ff9a7c', '#d83a36', '#8a1230', '#300818'];
  const SMEAR_OF = { heroChain: [COLD, WARM, HOT, HOT], quickSlash: [WARM, WARM], risingEmber: [HOT, HOT, HOT], cinderWheel: [HOT, HOT, HOT], heartfire: [HEAT, HEAT], searBrand: [WARM, WARM, HOT] };
  const smear0 = View.smearAt;
  View.smearAt = function (a) {
    const r = smear0.apply(this, arguments); if (!r || !MINE.has(a.id) || a.actor.kind !== 'hero') return r; r.tail = Math.max(r.tail, 0.46); if (worn() || r.tones) return r;          // (it stays by the blade: the cut is the shape)
    const T = SMEAR_OF[a.id], i = Math.round((r.seed - 3) / 7); r.tones = T[Math.min(i, T.length - 1)]; return r;
  };

  // ---------------------------------------------------------------- a blow lands
  const HOLD = { heroChain: [0.05, 0.07, 0.14, 0.2], quickSlash: [0.1, 0.05], risingEmber: [0.09, 0.15, 0.14], cinderWheel: [0.07, 0.12, 0.17], heartfire: [0.2, 0.24], searBrand: [0.06, 0.08, 0.2] };
  const DROP = new Set(['burst', 'star', 'cut', 'ring', 'streak', 'slash', 'sparks']);
  const told = new Set(), tempo0 = View.tempo; View.tempo = function () { const L = new Set(Fx.list), r = tempo0.apply(this, arguments); told.clear(); for (const q of Fx.list) if (!L.has(q) && !(q.type === 'ring' && q.tones && q.tones[0] === '#c8b8d8')) told.add(q); return r; };          // (HASTE keeps its ring, a push doesn't: the words say it)
  const hl0 = View.heroLands;
  View.heroLands = function (e) {
    const a = e.act, his = a && a.actor && a.actor.kind === 'hero' && !a.move.pair && !e.blow.def.beat && !e.evaded, own = his && MINE.has(a.id), n0 = this.lights.length, L = own ? new Set(Fx.list) : null, r = hl0.call(this, e);
    if (!his || !a.target || a.target.side !== 'enemy') return r;
    const V = this, g = e.grade, hit = g === 'clean' || g === 'good', u = a.target, dir = V.dirOf(a.actor);
    // whoever he hits is not whited out: the lights of the contact are turned down, and the side the blow came from is lit for a moment
    for (const [q, d] of [[u, 0]].concat((e.splash || []).map((s, i) => [s.unit, 0.03 * (i + 1)]))) { const v = V.of(q); if (!v) continue; v.flashT = -9; if (hit) Fx.kind('aaRim', { v, dir, t0: e.t + d, life: e.blow.def.fin ? 0.035 : 0.09, cold: own && (a.id === 'quickSlash' || (a.id === 'heroChain' && e.blow.i === 0)) }); }
    for (let i = n0; i < V.lights.length; i++) V.lights[i].a *= own ? 0.4 : 0.6;
    if (!own) return r;
    if (e.finale) { const f = HeroFx.flashes[HeroFx.flashes.length - 1]; if (f && f.t0 === e.t) Object.assign(f, { a: 0.16, col: '#ffc48a' }); }          // (the blow that wins the fight: the shape is not whited out)
    Fx.list = Fx.list.filter(q => L.has(q) || told.has(q) || !DROP.has(q.type));
    if (hit && V.warp && V.warp.act === a && !e.finale) { const H = HOLD[a.id], fin = e.blow.def.fin; V.warp.hold = (fin ? H[H.length - 1] : H[Math.min(e.blow.i, H.length - 2)]) * (g === 'clean' ? 1 : 0.7) + (e.crit ? 0.035 : 0); const v = V.of(u); if (v && v.hit) v.hit.hold = V.warp.hold; if (typeof H63 !== 'undefined') H63.soften(V.warp, a, e.blow); }
    return r;
  };
  FX_KINDS.aaSay = (q, e) => { if (e.say) { Sfx.play(e.say); e.say = null; } };
  FX_KINDS.aaRim = function (q, e, u) { if (e.say) { Sfx.play(e.say); e.say = null; } edge(q, e.v, [e.dir * (u < 0.4 ? 2 : 1), u < 0.4 ? 1 : 0], u < 0.4 ? (e.cold ? '#e8c8b0' : '#ffa656') : e.cold ? '#8c5a54' : '#b8401c'); };

  // ---------------------------------------------------------------- sounds: recordings the game has, laid over each other; the part after is for a page without them
  // [recording (or some, at random), how loud, how fast, seconds later]. They are the ones js/combat-accents.js decodes
  const snd = (n, layers, f) => { SOUNDS[n] = (S, t, arg) => {
    const B = typeof CombatAccents !== 'undefined' && CombatAccents.buffers, L = layers && B && layers.map(([id, ...r]) => [B.get(Array.isArray(id) ? id[Math.floor(Math.random() * id.length)] : id), ...r]); if (!L || L.some(q => !q[0])) return f(S, t, arg);
    for (const [buf, g, rate = 1, late = 0] of L) { const v = S.ac.createBufferSource(), a = S.ac.createGain(); v.buffer = buf; v.playbackRate.value = rate; a.gain.value = g; v.connect(a); a.connect(S.out); v.start(t + late * (S.k || 1)); }
  }; };
  snd('aaSteel', [[['slice', 'slash'], 0.5, 1.3], ['ting', 0.2, 1.5]], (S, t) => { S.swish(t, { dur: 0.12, f0: 2400, fp: 5200, f1: 2600, gain: 0.16 }); });
  snd('aaSteel2', [[['slash', 'slice'], 0.5, 1.1], ['fire', 0.26, 1.6]], (S, t) => { S.swish(t, { dur: 0.14, f0: 1800, fp: 4200, f1: 1800, gain: 0.17 }); });
  snd('aaChop', [['chop', 0.62, 0.8], ['fire', 0.5, 0.95], ['body', 0.5, 0.62]], (S, t) => { S.thump(t, { f0: 120, f1: 40, dur: 0.22, gain: 0.4 }); });
  snd('aaPillar', [['blast', 0.6, 0.8], ['fire', 0.6, 0.72, 0.03], ['body', 0.6, 0.5]], (S, t) => { S.thump(t, { f0: 90, f1: 30, dur: 0.4, gain: 0.5 }); S.fire(t, { dur: 0.7, f0: 200, fp: 1400, f1: 300, gain: 0.2 }); });
  snd('aaLine', [['slice', 0.6, 0.78], ['ting', 0.34, 0.86]], (S, t) => { S.swish(t, { dur: 0.2, f0: 3200, fp: 6000, f1: 3000, gain: 0.18 }); });
  snd('aaOpen', [['slash', 0.6, 0.66], ['impact', 0.5, 0.8], ['fire', 0.4, 1.2, 0.05]], (S, t) => { S.thump(t, { f0: 110, f1: 36, dur: 0.3, gain: 0.4 }); });
  snd('aaTongue', [['fire', 0.7, 0.8], ['sweep', 0.36, 0.86]], (S, t) => { S.fire(t, { dur: 0.6, f0: 260, fp: 1800, f1: 400, gain: 0.2 }); });
  snd('aaSplit', [['chop', 0.66, 0.74], ['fire', 0.5, 1.12, 0.02], ['body', 0.6, 0.6]], (S, t) => { S.thump(t, { f0: 130, f1: 40, dur: 0.26, gain: 0.45 }); });
  snd('aaWhip', [['snap', 0.9, 0.86], ['shot', 0.4, 0.8], ['fire', 0.3, 1.5, 0.02]], (S, t) => { S.burst(t, { dur: 0.05, f: 2600, q: 0.6, gain: 0.3 }); });
  snd('aaRing', [['fire', 0.62, 0.92], ['wind', 0.24, 1.3]], (S, t) => { S.fire(t, { dur: 0.6, f0: 300, fp: 1500, f1: 300, gain: 0.18 }); });
  snd('aaWheel', [['fire', 0.6, 0.68], ['stone', 0.4, 0.62], ['gravel', 0.34, 0.8, 0.08]], (S, t) => { S.noise(t, 0.7, { filter: 'lowpass', f0: 220, f1: 700, gain: 0.3 }); });
  snd('aaBeat', null, (S, t, k = 1) => { S.thump(t, { f0: 88, f1: 32, dur: 0.22, gain: 0.62 * k }); S.thump(t + 0.12, { f0: 68, f1: 28, dur: 0.26, gain: 0.34 * k }); });
  snd('aaCone', [['blast', 0.8, 0.72], ['impact', 0.7, 0.72], ['fire', 0.5, 0.9, 0.04]], (S, t) => { S.thump(t, { f0: 100, f1: 28, dur: 0.4, gain: 0.5 }); S.fire(t, { dur: 0.6, f0: 300, fp: 1700, f1: 300, gain: 0.2 }); });
  snd('aaSear', [['hiss', 0.5, 0.9], ['fire', 0.24, 1.5]], (S, t) => { S.noise(t, 0.4, { filter: 'highpass', f0: 3000, f1: 1600, gain: 0.12 }); });
  snd('aaBrand', [['blast', 0.56, 0.84], ['hiss', 0.62, 0.62, 0.05], ['embers', 0.4, 1, 0.12]], (S, t) => { S.thump(t, { f0: 100, f1: 34, dur: 0.3, gain: 0.45 }); S.noise(t + 0.04, 0.7, { filter: 'highpass', f0: 2600, f1: 1200, gain: 0.14 }); });

  // ---------------------------------------------------------------- how big they are, and what sits in or on their body
  // (from their own picture: how tall, half how wide, and where the middle of it is next to their feet)
  const dims = (V, u) => { const v = V.of(u), st = v && v.st && v.st.w ? v.st : null, sc = st && st.sc || 1, h = clamp(st ? -st.oy : V.artOf(u).tall || 50, 36, 160), w = clamp(st ? st.w * sc : 50, 28, Math.max(60, h * 1.7)); return { h, w, hw: w / 2, mx: st ? clamp((st.ox + st.w * sc / 2) * (v.flip ? -1 : 1), -w * 0.3, w * 0.3) : 0 }; };
  let DN = 0; const drawN = View.draw; View.draw = function () { DN++; return drawN.apply(this, arguments); };   // (a hit stop draws the same moment again: count the pictures, not the time)
  // drawn right after them: over their body, and under Ash when he stands nearer to us. fn(q, T, v, t)
  const stick = (V, u, t0, life, fn) => {
    let was = -1; const who = V.F.act && V.F.act.actor, go = (q, t) => { if (was === DN) return; was = DN; const v = V.of(u); if (v && v.st && !(v.alpha <= 0)) fn(q, t - t0, v, t); };
    const s = {}; Fx.kind('aaOn', { s, hitBehind: u, t0, life }); if (who) Fx.kind('aaOn', { s, go, hitBehind: who, t0, life });   // (the first one, just before their body, says they've been drawn: the order can be a picture old)
    (V.props = V.props || []).push({ F: V.F, t0, t1: t0 + life, y: () => (s.n === DN ? (V.of(u) || u).y + 0.6 : 2e9), draw: go });
  };
  FX_KINDS.aaOn = (q, e, u, dt, t) => { if (!e.go) e.s.n = DN; else if (e.s.n === DN) e.go(q, t); };
  // a map of some lines, worked out once: for each pixel near one, how far it is from it and how far along. strokes: [{ p: [[x, y] ...], s0 }], r: how far out it looks
  const lines = (x0, y0, x1, y1, strokes, r) => {
    x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, D = new Float32Array(w * h).fill(99), S = new Float32Array(w * h), R = Math.ceil(r);
    for (const { p, s0 = 0 } of strokes) { let s = s0; for (let i = 0; i + 1 < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L)); for (let j = 0; j < n; j++) { const X = lerp(ax, bx, j / n) - x0, Y = lerp(ay, by, j / n) - y0, cx = Math.round(X), cy = Math.round(Y); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const x = cx + a, y = cy + b; if (x < 0 || y < 0 || x >= w || y >= h) continue; const d = Math.hypot(x - X, y - Y), k = y * w + x; if (d < D[k]) { D[k] = d; S[k] = s + L * j / n; } } } s += L; } }
    return { D, S, x0, y0, w, h, box: [x0, y0, x0 + w - 1, y0 + h - 1], at(x, y) { x = Math.round(x) - x0; y = Math.round(y) - y0; return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; } };
  };
  // a cut in their body, straight through (x, y) (from their feet) at angle a: a line of light cut off where they end, charred along its edges, that cools. k: 1 just now .. 0
  const seam = (q, v, x, y, a, k, w, C) => {
    if (k <= 0.02) return; C = Duo.ramp(C); const ca = Math.cos(a), sa = Math.sin(a), W = w * (0.3 + 0.7 * k), ch = Duo.hex(worn() ? '#16040a' : '#170910', 150);
    // The charred edge adds 1.3 and the noise can pull it another 0.85.
    // A horizontal cut can skip the untouched rows on every enemy.
    const reach = W + 2.16;
    AF.onBody(q, v, (X, Y) => {
      const distance = Math.abs((Y - y) * ca - (X - x) * sa);
      if (distance > reach) return 0;
      const d = distance + (Duo.nz(X * 0.22 + 3, Y * 0.22) - 0.5) * 1.7;
      if (d > W + 1.3) return 0;
      if (d > W) return k > 0.25 ? ch : 0;
      const z = (1 - d / W) * (0.34 + 0.5 * k) + 0.62 * k;
      return C[clamp(z * 6.4 | 0, 1, 6)];
    }, sa === 0 ? [-1e4, y - reach, 1e4, y + reach] : null);
  };
  // light from inside them or on them, round a point: rings of a fire's colours the body shows through. k how strong, r how far
  const lit = (q, v, x, y, r, k, C) => {
    if (k <= 0.03) return;
    const P = [[2, 70], [3, 90], [4, 120], [5, 150]].map(([i, a]) => Duo.hex(C[i], a)), reach = k * 1.1 * r;
    AF.onBody(q, v, (X, Y) => {
      const a = k * 1.1 - Math.hypot(X - x, Y - y) / r - bayer(X, Y) * 0.22;
      return a <= 0 ? 0 : P[Math.min(3, a * 4.2 | 0)];
    }, reach > 0 ? [x - reach, y - reach, x + reach, y + reach] : null);
  };
  const swipeCel = (q, name, T, pts, W, o) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } Duo.cel(q, name + (o.side || 0), T, o.hz || 24, x0 - W - 4, y0 - W - (o.licks || 10) * 2.3 - 4, x1 - x0 + W * 2 + 8, y1 - y0 + W * 2 + (o.licks || 10) * 2.3 + 8, null, { paint: (g, t) => AF.swipe(g, name, t, pts, W, o), ph: o.side > 0 ? 0 : 0.5 }); };

  // ================================================================ THREE CUTS
  // the blade gets hotter: steel with a dark red glow, orange, white-hot. Each goes in in front of them and comes out behind
  const H1 = ['#150d18', '#38202e', '#6c2430', '#983238', '#bc5c50', '#dca092', '#f8e8e2'], H3 = ['#5a0e12', '#a82a16', '#ea5e1c', '#ff9c38', '#ffd274', '#fff2c4', '#fffdf4'], H3R = ['#520a14', '#a01c1c', '#e23a28', '#ff7440', '#ffb070', '#ffe2b8', '#fffaf0'];
  const heatOf = n => (n === 0 ? H1 : n === 1 ? AF.pal() : worn() ? H3R : H3);
  // the last one: one blade of flame as wide as they are and twice as tall, narrow at the floor, pointed at the top, standing along the cut he made, and they are in the middle of it
  const bigBlade = (q, T, side, o) => {
    const C = Duo.ramp(AF.pal()), nr = side > 0, up = AF.out(T / 0.1), die = clamp((T - 0.34) / (o.life - 0.36), 0, 1), H = o.H * (0.22 + 0.78 * up) * (1 + 0.07 * Math.sin(Math.min(1, T / 0.3) * PI)), W = o.W * (0.5 + 0.5 * up) * (1 - 0.25 * die), sd = o.seed, low = die * die * 0.7; if (die >= 1) return;
    Duo.cel(q, 'hcB' + side, T, T < 0.12 ? 40 : 24, o.x - W * 1.35 - 6 + Math.min(0, o.lean * H), o.y - H - 4, W * 2.7 + 12 + Math.abs(o.lean * H), H + 12, (x, y, t) => {
      const u0 = clamp((x + 0.5 - o.x) / W, -1, 1), v = (o.y + side * 5 * Math.sqrt(1 - u0 * u0) - y) / H; if (v < 0 || v > 1) return 0; const f = v < 0.24 ? 0.72 + 0.28 * smooth(v / 0.24) : 1 - Math.pow((v - 0.24) / 0.76, 1.25), s = x + 0.5 - o.x - o.lean * H * v, w = W * f * (0.9 + 0.22 * Duo.nz(v * 5 - t * 6.5, (s > 0 ? 3 : 31) + sd)), u = Math.abs(s) / Math.max(0.6, w); if (u > 1) return 0;
      const n1 = Duo.nz(s * 0.13 + sd, y * 0.018 + t * 5.6), n2 = Duo.nz(s * 0.3 + sd + 9, y * 0.05 + t * 9); let z = 0.98 - 0.72 * u ** 2.2 - 0.2 * v ** 1.6 + (n1 - 0.5) * 1.15 + (n2 - 0.5) * 0.45;
      if (die > 0) { z -= die * 0.9 + (Duo.nz(s * 0.07 + sd, y * 0.045 + t * 1.6) < die * 0.95 - 0.12 ? 9 : 0); if (v < low) z -= (low - v) * 7; }
      if (nr) { const g = v * H / o.lo; z -= 0.14 + 0.9 * g * g + 0.62 * (1 - u) * Math.min(1, v * 6); } return z < (nr ? 0.2 : 0.06) ? 0 : AF.tone(C, z * (nr ? 0.86 : 0.92), x, y);
    }, { ph: nr ? 0 : 0.5 });
  };

  // ================================================================ QUICK SLASH
  // one level line, hair thin at its ends. Across a body it dips a little, round the front of them (hw: half how wide they are, m: the middle)
  const razor = (q, x0, x1, m, y, half, C, hw = 0) => { const L = Math.max(m - x0, x1 - m, 1); for (let x = Math.max(-8, Math.round(x0)); x <= Math.min(AW + 8, x1); x++) { const f = Math.abs(x - m) / L, h = half * Math.max(0, 1 - f ** 1.3), n = h >= 1.7 ? 2 : h >= 0.8 ? 1 : 0, b = (x - m) / (hw || 1), Y = y + (hw && b > -1 && b < 1 ? Math.round(2.4 * (1 - b * b)) : 0); if (n) { q.fillStyle = C[n > 1 ? 3 : 4]; q.fillRect(x, Y - n, 1, n * 2 + 1); if (n > 1) { q.fillStyle = C[5]; q.fillRect(x, Y - 1, 1, 3); } } q.fillStyle = C[h > 0.5 ? 6 : f > 0.9 ? 2 : h > 0.2 ? 5 : 4]; q.fillRect(x, Y, 1, 1); } };
  const QS = ['#1a1420', '#5a1c1e', '#a83420', '#ee7a34', '#ffc47c', '#fff0d4', '#ffffff'];
  // the fire that comes out of the opened cut: two long flat blades of it, one to each side, level with it
  const sheet = (q, T, side, o) => {
    const C = Duo.ramp(AF.pal()), nr = side > 0, die = clamp((T - 0.2) / (o.life - 0.2), 0, 1), L = o.hw + o.reach * AF.out(T / 0.17) + 26 * die, H = nr ? o.gap + 0.5 : o.gap + 3.5, sd = o.seed, s0 = (L + 6) * die ** 1.6, curl = 3 + 14 * die; if (die >= 1 || o.gap <= 0) return;
    Duo.cel(q, 'qsO' + side, T, T < 0.12 ? 60 : 24, o.x - L - 2, o.y - H * 2.2 - curl - 4, L * 2 + 4, H * 3.6 + curl + 8, (x, y, t) => {
      const dx = x + 0.5 - o.x, s = Math.abs(dx), f = s / L; if (f >= 1) return 0; const R = dx > 0 ? 5 : 27, mouth = Math.exp(-(((s - o.hw - 6) / (o.hw * 0.3 + 16)) ** 2)), th = H * (nr ? 1 : 0.6 + 0.55 * mouth) * Math.pow(1 - f, 0.62) * (0.72 + 0.56 * Duo.nz(s * 0.045 - t * 6.5, R + sd)), dy = y + 0.5 - o.y + curl * f * f - (Duo.nz(s * 0.04 - t * 5, R + 9) - 0.5) * 7 * f, v = Math.abs(dy) / Math.max(0.5, dy < 0 ? th * 1.35 : th * 0.9); if (v > 1) return 0;
      let z = 1.16 - 0.74 * v ** 1.6 - 0.52 * f + (Duo.nz(s * 0.034 - t * 8, dy * 0.3 + R) - 0.5) * 0.8 + (Duo.nz(s * 0.1 - t * 12, dy * 0.5 + R + 7) - 0.5) * 0.4 - die * 0.35; if (s < s0) z -= (s0 - s) * 0.07; if (die > 0 && Duo.nz(s * 0.06 - t * 2, dy * 0.12 + R) < die * 0.9 - 0.15) return 0; if (nr && s > o.hw) z -= (s - o.hw) * 0.045; return z < 0.09 ? 0 : AF.tone(C, z, x, y);
    }, { ph: nr ? 0 : 0.5 });
  };
  // the light of the open cut on the two faces of it: hot at the edge, gone a few pixels in. up: how high the cut is, d: which half is it on (-1 over it)
  const faces = (q, v, up, d, dx, dy, k) => { const C = AF.pal(), P = [Duo.hex(C[k > 0.7 ? 6 : k > 0.4 ? 5 : 4]), Duo.hex(C[k > 0.4 ? 5 : 3], 220), Duo.hex(C[4], 150), Duo.hex(C[3], 100)]; AF.onBody(q, { st: v.st, flip: v.flip, p: v.p, x: v.x + dx, y: v.y + dy, lift: v.lift }, (X, Y) => { const g = (Y + up) * d; if (g < 0 || g > 11) return 0; const a = g + (bayer(X, Y) - 0.5) * 3 * smooth01((k - 0.25) / 0.6); return a < 1.2 ? P[0] : a < 2.8 * k + 0.6 ? P[1] : a < 5.5 * k ? P[2] : a < 9.5 * k ? P[3] : 0; }, [-1e4, -up - 12, 1e4, -up + 12]); };
  // half of them (up: what is over the line y), moved a little
  const half = (q, v, t, y, up, dx, dy) => { q.save(); q.beginPath(); if (up) q.rect(-4000, -4000, 8000, 4000 + y + dy); else q.rect(-4000, y + dy, 8000, 4000); q.clip(); sprDraw(q, v.st, v.x + dx, v.y + (v.lift || 0) + dy, { breath: typeof Breath !== 'undefined' ? Breath.of(View, v, t) : 0, cut: v.brh ? v.brh.cut : 0, flip: v.flip, alpha: v.alpha, shade: v.lit.shade, rimL: v.lit.rimL, rimR: v.lit.rimR, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv }); q.restore(); };

  // ================================================================ CINDER WHEEL
  // the level ring: a loop through all their middles, out in front of every one of them and home behind. Its height at x is theirs there, smoothed
  const loop = (V, foes, a, d, sx) => {
    const P = foes.map(u => { const D = dims(V, u); return { x: u.x, y: u.y - D.h * 0.5, e: (u.x - sx) * d + D.hw + D.mx * d }; }), mid = P.reduce((s, p) => s + p.y, 0) / P.length, me = a.target.y - 25; for (const p of P) p.y = lerp(p.y, mid, 0.5); P.push({ x: sx + d * 14, y: me, e: 0 });
    const far = Math.max(...P.map(p => p.e)) + 20, x0 = -26, rx = (far - x0) / 2, L = []; for (let i = 0; i <= 64; i++) { const th = lerp(0.42, PI * 2 - 0.1, i / 64), X = sx + d * (x0 + rx - Math.cos(th) * rx), z = Math.sin(th); let y = 0, w = 0; for (const p of P) { const g = Math.exp(-(((X - p.x) / 44) ** 2)) + 1e-5; y += p.y * g; w += g; } L.push([X, y / w + z * 9, z || 1e-6]); } return L;
  };
  // the wheel: fire turning on itself, nothing holding it. White along its inside, long licks dragged round off its rim. It's turned a little from us: the half that
  // leads is on our side (in front of whoever it goes through), the half that follows is on the far one
  const wheel = (q, T, side, w, d, sd) => {
    if (!w || w.R < 5 || w.die >= 1) return; const C = Duo.ramp(AF.pal()), R = w.R, cy = w.y - R, sq = 0.78, die = w.die || 0, tn = w.turn;
    Duo.cel(q, 'cwW' + side, T, 30, w.x - R * 1.45, cy - R * 1.7, R * 2.9, R * 2.7 + 5, (x, y, t) => {
      const dx = (x + 0.5 - w.x) * d / sq, dy = y + 0.5 - cy; if ((dx > 0) !== (side > 0) || y > w.y + 2) return 0;
      // The inner edge reaches at most 1.1 * (0.13 + 0.2) radii inward.
      const r = Math.sqrt(dx * dx + dy * dy); if (r > R * 1.75 || r < R * 0.63) return 0;
      const o = r - R, b = Math.atan2(dy, dx) - tn + Math.max(0, o) / R * 1.7, cb = Math.cos(b), sb = Math.sin(b);
      let f;
      if (o > 0) {
        const l = Duo.nz(cb * 2.1 + 20, sb * 2.1 + 20);
        f = o / (R * (0.1 + 0.95 * l * l));
      } else f = -o / (R * (0.13 + 0.2 * Duo.nz(cb * 2.6 + 40, sb * 2.6 + 40)));
      if (f > 1.1) return 0;
      let z = 1.1 - 0.95 * Math.pow(f, o > 0 ? 0.85 : 1.4) + (Duo.nz(cb * 1.7 + 30, sb * 1.7 + 30 + r * 0.2) - 0.5) * 0.95 + (Duo.nz(cb * 4.6 + 12, sb * 4.6 + 12 + r * 0.33) - 0.5) * 0.45; if (die > 0) z -= die * 0.8 + (Duo.nz(x * 0.08 + sd, y * 0.08 + t * 2) < die * 1.05 - 0.1 ? 9 : 0); return z < 0.08 ? 0 : AF.tone(C, z * (side > 0 ? 1 : 0.88), x, y);
    });
  };
  // the rut it burns: low fire standing up off the line it took, higher the fresher it is. y(x): the line; head: how far it has got; age(x): seconds since it was there
  let rutColumns;
  const rut = (q, name, T, o) => {
    const C = Duo.ramp(AF.pal()), x0 = Math.min(o.x0, o.head), x1 = Math.max(o.x0, o.head), ys = [o.y(x0), o.y(x1)], sd = o.seed; if (x1 - x0 < 3) return;
    // Duo.raster walks rows in order. Compute the fire's age, base and height
    // once per column on the first visible row, keeping full JS precision.
    const left = Math.floor(x0) - 3, size = 3 * (Math.ceil(x1) + 3 - left);
    if (!rutColumns || rutColumns.length < size) rutColumns = new Float64Array(size + 192);
    let firstRow;
    Duo.cel(q, name, T, 24, x0 - 3, Math.min(...ys) - o.h * 1.5, x1 - x0 + 6, Math.abs(ys[0] - ys[1]) + o.h * 1.5 + 4, (x, y, t) => {
      const i = 3 * (x - left);
      if (firstRow === undefined) firstRow = y;
      if (y === firstRow) {
        const g = o.age(x), k = g < 0 ? 0 : Math.exp(-g * o.cool) * (1 - AF.s01((g - o.keep) / 0.3));
        rutColumns[i] = k;
        if (k < 0.04) return 0;
        rutColumns[i + 1] = o.y(x) + 2 + (Duo.nz(x * 0.2, 3) - 0.5) * 3;
        const h = o.h * (0.25 + 0.75 * k) * (0.25 + 1.2 * Duo.nz(x * 0.085 + sd, t * 2.2)) * Math.sqrt(clamp(Math.min(x - x0, x1 - x) / 16, 0, 1));
        rutColumns[i + 2] = Math.max(1, h);
      }
      const k = rutColumns[i]; if (k < 0.04) return 0;
      const v = rutColumns[i + 1] - y; if (v < 0) return 0;
      const f = v / rutColumns[i + 2]; if (f > 1.2) return 0;
      const z = 0.55 + 0.5 * k - 0.85 * f + (Duo.nz(x * 0.11 + sd, y * 0.07 + t * 6) - 0.5) * 0.9; return z < 0.1 ? 0 : AF.tone(C, z, x, y);
    });
  };
  // and what stays of it on the floor: black, its middle still glowing, cooling
  FX_KINDS.aaRut = function (q, e, u, dt, t) { const F = AF.pal(), d = e.dir, cool = smooth01((u - 0.4) / 0.6), h = (e.head(t) - e.x0) * d; for (let s = 0; s < h; s++) { const x = Math.round(e.x0 + d * s), n = hash2(x >> 1, 3, e.seed), w = n > 0.7 ? 2 : 3; if (cool > 0 && hash2(x, 5, e.seed) < cool) continue; const y = Math.round(e.y(x)); q.fillStyle = 'rgba(20,8,12,0.8)'; q.fillRect(x, y - 1, 1, w + 1); if (n > 0.16) fxPx(q, x, y, h - s < 30 ? F[5] : u < 0.35 ? F[4] : u < 0.6 ? F[3] : F[2]); } };
  FX_FLOOR.add('aaRut');

  // ================================================================ HEARTFIRE
  // hot from inside: deeper than his other fire, and white at the heart of it
  const HRT = ['#22060c', '#620e14', '#b02a18', '#e85620', '#ff8c3c', '#ffc878', '#fff4da'], HRR = ['#20030e', '#580818', '#a8142a', '#e2323a', '#ff6a50', '#ffb088', '#fff0e0'], hrt = () => (worn() ? HRR : HRT);
  // cracks out from the heart to the edge of them on every side: jagged, forking, thinner as they go
  const cracks = (D, hx, hy, sd) => {
    const L = [], X = D.hw + 6, add = (x, y, a, s, lev, i) => { const p = [[x, y]], s0 = s; let k = 0; while (k < 40) { const n = 4 + 5 * hash2(i, k, sd + 1); a += (hash2(i, k, sd + 2) - 0.5) * 1.9; x += Math.cos(a) * n; y += Math.sin(a) * n; p.push([x, y]); s += n; k++; if (lev < 2 && k > 1 && hash2(i, k, sd + 3) < 0.36) add(x, y, a + (hash2(i, k, sd + 4) < 0.5 ? -1 : 1) * (0.6 + 0.6 * hash2(i, k, sd + 5)), s, lev + 1, i * 13 + k); if (Math.abs(x - D.mx) > X || y > 4 || y < -D.h - 5 || (lev && k > 7)) break; } L.push({ p, s0 }); };
    for (let i = 0; i < 8; i++) add(hx, hy, i / 8 * TAU + (hash2(i, 1, sd) - 0.5) * 0.8, 0, 0, i + 1); return lines(D.mx - D.hw - 4, -D.h - 4, D.mx + D.hw + 4, 4, L, 3);
  };
  // out of them through every crack, close round their whole shape, uneven: one body of fire with them in it. (hx, hy) the heart
  const bursts = (q, T, side, o) => {
    const C = Duo.ramp(hrt()), nr = side > 0, L = o.life, die = clamp((T - 0.12) / (L - 0.12), 0, 1), go = 1 - Math.exp(-T / 0.05), sd = o.seed, D = o.D, cx = o.x, cy = o.y - D.h * 0.5, far = (34 + D.h * 0.16) * go; if (die >= 1) return;
    const top = nr ? o.y - D.h * 0.6 : cy - D.h * 0.5 - far * 1.5 - 26 * die - 8; Duo.cel(q, 'hfB' + side, T, T < 0.12 ? 40 : 24, cx - D.hw - far - 4, top, (D.hw + far + 4) * 2, o.y + 8 - top, (x, y, t) => {   // (the near half is only round their legs)
      if (y > o.y + (nr ? 6 : 3)) return 0; const dx = x + 0.5 - cx, y0 = y + 0.5 - cy, qx = Math.abs(dx) - D.hw * 0.66, q0 = Math.max(qx, Math.abs(y0) - D.h * 0.42, 0), dy = y0 + 18 * die * die + 0.006 * q0 * q0, qy = Math.abs(dy) - D.h * 0.42, e = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0); if (e < (nr ? -7 : -14) || e > far) return 0; const px = clamp(dx, -D.hw * 0.5, D.hw * 0.5), py = clamp(dy, -D.h * 0.3, D.h * 0.3), a = Math.hypot(dx - px, dy - py) || 1, ca = px * 0.035 + (dx - px) / a * 0.55, sa = py * 0.035 + (dy - py) / a * 0.55, j = Math.abs(Duo.nz(ca * 4.2 + 20 + sd - e * 0.004, sa * 4.2 + 20 + e * 0.012 - t * 0.8) - 0.5) * 2, g = Duo.nz(ca * 1.6 + 50 + sd, sa * 1.6 + 50), len = Math.min(far * 0.9, far * (0.22 + 1.0 * (1 - j) ** 2.2 * (0.35 + 0.95 * g))), f = e / Math.max(1, len); if (f > 1.1) return 0;
      let z = 1.02 - 0.92 * Math.max(0, f) + (Duo.nz(ca * 5 + 20, sa * 5 + 20 + e * 0.07 - t * 6.5) - 0.5) * 0.9 + (Duo.nz(x * 0.13 + sd, y * 0.1 + t * 7) - 0.5) * 0.45; if (die > 0) z -= die * 0.8 + (Duo.nz(x * 0.065 + sd, y * 0.05 + t * 1.8) < die * 1.05 - 0.12 ? 9 : 0);
      if (nr) z -= 0.22 + 1.1 * clamp((o.y - 3 - y) / (D.h * 0.36), 0, 1.5) + 0.5 * clamp(-e / 7, 0, 1); else z -= 0.5 * clamp(-e / 14, 0, 1); return z < (nr ? 0.18 : 0.08) ? 0 : AF.tone(C, z * (nr ? 1 : 0.9), x, y);
    }, { ph: nr ? 0 : 0.5 });
  };
  // and most of it out of their back: one long lance of fire. It leaves them first where it began, and its point goes last
  const lance = (q, T, side, o) => {
    const C = Duo.ramp(hrt()), nr = side > 0, d = o.d, go = AF.out(T / 0.09), L = o.L * (0.3 + 0.7 * go) + 60 * Math.max(0, T - 0.1), die = clamp((T - 0.16) / (o.life - 0.16), 0, 1), s0 = (L + 10) * die ** 1.5, sd = o.seed, W = o.W * (1 - 0.35 * die), far = nr ? Math.min(L, o.root + 22) : L; if (die >= 1) return;
    Duo.cel(q, 'hfL' + side, T, T < 0.12 ? 40 : 24, d > 0 ? o.x : o.x - far, o.y - W * 1.5 - 5, far, W * 3 + 10, (x, y, t) => {
      const s = (x + 0.5 - o.x) * d; if (s < 0 || s > L) return 0; const f = s / L, w = W * (f < 0.3 ? 0.55 + 0.45 * smooth(f / 0.3) : Math.pow(1 - (f - 0.3) / 0.7, 0.72)) * (0.74 + 0.5 * Duo.nz(s * 0.045 - t * 8, (y < o.y ? 4 : 29) + sd)), p = y + 0.5 - o.y - Math.sin(s * 0.045 - t * 14) * 2.6 * f, v = Math.abs(p) / Math.max(0.5, w); if (v > 1) return 0;
      let z = 1.16 - 0.78 * v ** 1.4 - 0.42 * f + (Duo.nz(s * 0.034 - t * 9.5, p * 0.2 + sd) - 0.5) * 0.95 + (Duo.nz(s * 0.1 - t * 15, p * 0.36 + 9) - 0.5) * 0.45; if (s < s0) z -= (s0 - s) * 0.05; if (die > 0 && Duo.nz(s * 0.05 - t * 3, p * 0.13 + sd) < die * 0.85 - 0.12) return 0;
      if (nr) { if (p < -w * 0.25) return 0; z -= 0.15 + 0.6 * clamp((o.root - 10 - s) / 14, 0, 1.5) + 1.7 * clamp((s - o.root + 6) / 24, 0, 1); } return z < 0.08 ? 0 : AF.tone(C, z * (nr ? 1 : 0.92), x, y);
    }, { ph: nr ? 0 : 0.5 });
  };

  // ================================================================ SEARING BRAND
  // the sign: two long strokes that cross low and open out at the top like horns. In their body, where he cut it, and nowhere else. S: its size, w: wide, tall
  const SIGN = [[[-0.72, -1.12], [-0.6, -0.62], [-0.3, -0.1], [0.12, 0.34], [0.62, 0.86]], [[-0.62, 0.86], [-0.12, 0.34], [0.3, -0.1], [0.6, -0.62], [0.72, -1.12]]];
  const curve = P => { const R = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < 8; j++) { const s = j / 8, s2 = s * s, s3 = s2 * s; R.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * s + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * s2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * s3))); } } R.push(P[P.length - 1]); return R; }, SG = SIGN.map(curve);
  // both strokes on the body at time t: k[i] how hot each is, h[i] how far along it is burnt, w how wide. Little flames stand up off a fresh one
  const brandOn = (q, v, M, t, st, w) => {
    const C = Duo.ramp(AF.pal()), ch = [Duo.hex('#12060c', 210), Duo.hex('#1a0a10', 130)]; for (let i = 0; i < 2; i++) { const { k, h } = st[i]; if (k <= 0.02) continue; const m = M[i], D = m.D, S = m.S, W = w * (0.5 + 0.5 * Math.min(1, k * 1.6)), fl = 11 * clamp(k * 1.5 - 0.35, 0, 1);
      AF.onBody(q, v, (x, y) => { const p = m.at(x, y); if (p < 0) return 0; const n = Duo.nz(x * 0.2, y * 0.2); let d = D[p] + (n - 0.5) * 1.9; if (S[p] > h) return 0; if (d <= W) { const z = (1 - d / W) * (0.3 + 0.52 * k) + 0.1 + 0.35 * k + (Duo.nz(S[p] * 0.11 - t * 3, i * 9 + D[p] * 0.3) - 0.5) * 0.46; return C[clamp(z * 7 | 0, 1, 6)]; }
        if (fl > 1) { const b = m.at(x + (Duo.nz(x * 0.15, y * 0.06 + t * 5) - 0.5) * 5, y + 2 + fl * Duo.nz(x * 0.16 + 5, y * 0.05 + t * 4.6)); if (b >= 0 && D[b] < W * 0.8 && S[b] <= h && D[p] < 9) { const z = 0.62 * k + 0.34 - D[p] * 0.045; if (z > 0.2) return AF.tone(C, z, x, y); } } return d < W + 1.4 ? ch[0] : d < W + 2.6 && bayer(x, y) < 0.5 ? ch[1] : 0; }, m.box); }
  };
  // the same sign burnt right through: standing in fire on the far side of them, a moment, then gone from the middle out
  const brandFar = (q, T, o) => {
    const C = Duo.ramp(AF.pal()), g = AF.out(T / 0.11), z0 = lerp(0.7, 1, g) * (1 + 0.05 * Math.min(1, T * 3)), die = clamp((T - 0.2) / (o.life - 0.2), 0, 1), cx = o.x + o.d * o.go * g, m = o.map, W = o.w * (0.7 + 0.3 * g); if (die >= 1) return;
    Duo.cel(q, 'sbF', T, T < 0.12 ? 60 : 24, cx + m.x0 * z0, o.y + m.y0 * z0 - 10, m.w * z0, m.h * z0 + 10, (x, y, t) => {
      const X = (x + 0.5 - cx) / z0, Y = (y + 0.5 - o.y) / z0, n = Duo.nz(x * 0.13 + o.seed, y * 0.05 + t * 5.4), p = m.at(X + (Duo.nz(x * 0.09, y * 0.07 + t * 4) - 0.5) * 6, Y + 20 * n * n * n), p0 = m.at(X, Y); if (p < 0) return 0; const d = Math.min(m.D[p] + 2.2, p0 < 0 ? 99 : m.D[p0]), S1 = m.S[p0 < 0 ? p : p0] / o.len, w = W * (0.3 + 1.1 * Math.sin(PI * clamp(S1, 0.03, 0.97)) ** 0.7) * (0.75 + 0.5 * Duo.nz(S1 * 7 - t * 4, 5)), u = d / w; if (u > 1.1) return 0;
      let z = 1.04 - 0.92 * u ** 1.1 + (Duo.nz(S1 * 9 - t * 6, d * 0.35 + 3) - 0.5) * 0.95 + (Duo.nz(x * 0.2 + 7, y * 0.12 + t * 8) - 0.5) * 0.45; if (die > 0) { const r = Math.hypot(X, Y - o.mid) / o.R; z -= die * 0.3 + (r + (n - 0.5) * 0.5 < die * 1.35 - 0.1 ? 9 : 0) + Math.max(0, 0.2 - (r - die * 1.35)) * 0.8; } return z < 0.08 ? 0 : AF.tone(C, z * 0.94, x, y);
    });
  };

  // ---------------------------------------------------------------- his body: only where the old finishing hit no longer fits
  const add = (n, x, ...m) => { P[n] = gcFlat(ashPose(...m), Object.assign({ adv: 1, air: 0, bk: 0, dz: 0 }, x)); }, coil = { coil: 1 };
  // Heartfire: he never pulls the blade out. He steps in behind it, sinks with the pommel at his ribs, and drives his whole weight down the blade
  add('aaHfG2', { ...coil, adv: 1.06 }, [8, 9, 5], [18, -5], [31, 4, 66], [-0.05, 0.12], -0.3);
  add('aaHfA2', { ...coil, adv: 1.08 }, [2, 4, 6], [17, -9], [21, 5, 58], [-0.07, 0.16], 0.62);
  add('aaHfLoad2', { ...coil, adv: 1.08 }, [0, 3, 5], [16, -10, 3], [18, 6, 56], [-0.08, 0.17], 0.8);
  add('aaHfS2', { adv: 0.99 }, [13, 9, 12], [20, -8, 0, 5], [40, 2, 71], [-0.04, 0.05], -0.9, [-6, -16, 78]);
  add('aaHfF2', { adv: 1 }, [16, 6, 13], [20, -5, 0, 4], [43, 2, 66], [-0.04, 0.1], -1, [-9, -17, 92]);
  add('aaHfE2', { adv: 0.96 }, [9, 11, 1], [18, -5], [26, 5, 80], [-0.2, 0.42], -0.1);

  for (const k of HERO_FIN.heartfire.def.keys) k[1] = 'aaHf' + k[1].slice(4) + '2';          // (names of their own: other scenes leap with the old ones)

  // two of their first poses, as drawings of these moves' own (other moves use the old ones): the thrust stops short of putting his head inside them, and the cut goes in level with his belt, not at their shins
  const own = (id, was, n) => { for (const b of MOVES[id].blows) for (const k of b.keys || []) if (k[1] === was) k[1] = n; };
  P.aaHfT = Object.assign({}, P.hfThrust, { adv: 1.03 }); P.aaHfF = Object.assign({}, P.hfThrustF, { adv: 1.05 }); own('heartfire', 'hfThrust', 'aaHfT'); own('heartfire', 'hfThrustF', 'aaHfF');
  own('quickSlash', 'qsCut', 'aaQsC'); add('aaQsC', {}, [8, 9, 9], [17, -6, 0, 2], [35, 4, 71], [-0.14, 0.02], -0.68, [-4, -13, 88]);

  Object.assign(HERO_FIN.heroChain, { fx: 'aa' }); Object.assign(HERO_FIN.risingEmber, { fx: 'aa' }); Object.assign(HERO_FIN.cinderWheel, { fx: 'aa' }); Object.assign(HERO_FIN.searBrand, { fx: 'aa' }); Object.assign(HERO_FIN.heartfire, { fx: 'aa' });
  HERO_FIN.quickSlash.fx = 'aaSever'; delete HERO_FIN.heartfire.def.slash;

  // ================================================================ what each blow puts there (Boost.land: a clean press or a good one)
  // the one of the two drawn first: what is put behind him is behind them both (he is, as a rule; a big beast can stand further back)
  const back = (V, a) => { const row = q => { const v = V.of(q); return !v ? 1e9 : v.ord && V.F && V.F.t - v.ord.t < 0.1 ? v.ord.y : v.y; }; return row(a.actor) <= row(a.target) ? a.actor : a.target; };
  const bladeY = (V, a, d, or) => { const p = V.bladePath(a, d), P = p && p.pts[14]; return P ? Math.round((P[1] + P[3]) / 2) : or; };          // (how high the blade is as it goes in)
  const glow = (V, x, y, r, col, a, t, life) => Boost.light(V, x, y, r, col, a, t, life);
  Object.assign(Boost.MOVES, {
    // Three Cuts: three straight cuts, each hotter. In front of them where it goes in, behind them where it comes out, and its line stays in their body. The last: the huge
    // rising backhand, and the fire comes up through them along it
    heroChain(V, e, o) {
      const a = o.a, u = o.u, d = o.dir, D = dims(V, u), S = clamp(o.k, 0.85, 1.4) * (o.clean ? 1 : 0.9), cx = u.x + D.mx, cy = u.y - D.h * 0.53, X = D.hw + 25 * S, Y = D.h * 0.36 + 11, sd = o.t * 7 % 50, L = a.aaL || (a.aaL = []), fin = a.fin && a.fin.blow;
      if (o.d.fin) {
        const B = { x: cx + d * 4, y: u.y + 2, H: D.h * 1.6 + 54, lo: D.h * 0.55, W: clamp(D.hw + 9, 24, 36), lean: d * 0.09, life: 0.92, seed: sd }; for (const l of L) l.lit = o.t;
        stick(V, u, o.t, 0.8, (q, T, v) => seam(q, v, D.mx + d * 1, -D.h * 0.5, -1.57 + d * 0.16, Math.exp(-T * 4.4), 5, H3));
        AF.put(V, { t0: o.t - 0.02, life: 0.92, u, light: { x: cx, y: cy - 10, r: 125, a: T => 1.1 * AF.life(T, 0.06, 0.3, 0.88) }, heat: T => 0.85 * AF.life(T, 0.05, 0.3, 0.85), heatH: D.h * 0.8,
          back(q, T) { bigBlade(q, T, -1, B); },
          front(q, T) { bigBlade(q, T, 1, B); AF.swipe(q, 'hcU', T, AF.line([cx - d * 24, u.y + 3], [B.x + d * (B.H * 0.09 + 3), u.y - B.H - 8], d * -9, 22, 1), 8.5 * S, { to: clamp((T + 0.02) / 0.07, 0.15, 1), from: 0.92 * AF.s01((T - 0.07) / 0.2), age: Math.max(0, T - 0.05), life: 0.34, hot: d, licks: 9, seed: sd + 4, R: worn() ? H3R : H3 }); },
          floor(q, T) { AF.scorch(q, cx, u.y + 1, D.hw * 1.7 + 8, T, 0.92, sd); AF.pool(q, cx, u.y + 2, (D.hw + 62) * S, AF.life(T, 0.05, 0.3, 0.9)); } });
        Sfx.play('aaPillar'); V.shake = { t0: o.t, amp: 5.5, dir: d, down: false, len: 0.34 }; return;
      }
      const n = Math.min(2, o.i), P = [[[-X, -Y - 4], [X, Y * 0.72], 5], [[-X, Y * 0.66], [X, -Y * 0.8], -6], [[-15, -Y - 30], [9, D.h * 0.52], 7]][n], A = [cx + d * P[0][0], cy + P[0][1]], Z = [cx + d * P[1][0], cy + P[1][1]], pts = n < 2 ? AF.line(A, Z, d * P[2], 24, 1.1, -0.72) : AF.line(A, Z, d * P[2], 24, -0.42, 1.2), W = [6, 7.4, 10.5][n] * S, C = heatOf(n), life = [0.3, 0.32, 0.42][n];
      L.push({ t: o.t, a: Math.atan2(Z[1] - A[1], Z[0] - A[0]), x: (A[0] + Z[0]) / 2 - u.x, y: (A[1] + Z[1]) / 2 - u.y, w: [3, 3.6, 5][n], C });
      if (L.length === 1) { a.aaE = o.t + 2.4; stick(V, u, o.t, 4, (q, T, v, t) => { for (const l of L) { const s = t - l.t, end = a.aaE - 0.3, k = Math.max(Math.exp(-s * 4.2), 0.24) * (1 - AF.s01((t - end) / 0.3)); if (t < a.aaE) seam(q, v, l.x, l.y, l.a, l.lit != null ? Math.max(k, Math.exp(-(t - l.lit) * 5)) : k, l.w, l.C); } }); } a.aaE = fin ? fin.L + 0.5 : o.t + (n === 2 ? 0.6 : 0.75);
      const draw = side => (q, T) => AF.swipe(q, 'hc' + n, T, pts, W, { side, R: C, to: clamp((T + 0.015) / 0.05, 0.2, 1), from: 0.86 * AF.s01((T - 0.07 - 0.02 * n) / (life - 0.12)), age: Math.max(0, T - 0.06 - 0.03 * n), life: life - 0.06, hot: [-d, d, -d][n], licks: [2, 7, 15][n], seed: sd, peak: 0.66 });
      AF.put(V, { t0: o.t - 0.02, life, u, light: { x: cx, y: cy, r: [70, 85, 110][n], a: T => [0.4, 0.65, 1][n] * Math.exp(-T * 6) }, heat: n ? T => [0, 0.4, 0.8][n] * Math.exp(-T * 5) : null, heatH: D.h * 1.1, back: draw(-1), front: draw(1), floor: n < 2 ? null : (q, T) => AF.pool(q, cx, u.y + 2, D.hw + 48, 0.8 * Math.exp(-T * 6)) });
      Sfx.play(['aaSteel', 'aaSteel2', 'aaChop'][n]);
    },
    // Quick Slash: one level line at the height of their middle, across the front of them and round behind. The last: he's through, it stands there, nothing moves. Then
    // they come apart along it, and the fire inside goes out to both sides
    quickSlash(V, e, o) {
      const a = o.a, u = o.u, d = o.dir, D = dims(V, u), S = clamp(o.k, 0.85, 1.3), cx = u.x + D.mx, up = a.aaY || (a.aaY = Math.round(clamp(u.y - bladeY(V, a, o.d, u.y - D.h * 0.5), D.h * 0.44, D.h * 0.6))), y = u.y - up, sd = o.t * 7 % 50, fin = a.fin && a.fin.blow, C = QS;
      const body = (q, T, v, k) => { lit(q, v, D.mx, -up, D.hw * 0.8, 0.45 * k, AF.pal()); seam(q, v, 0, -up + 1, 0, k, 2.4, k > 0.6 ? C : AF.pal()); };
      if (o.d.fin) {
        const w = 0.13, gap = clamp(D.h * 0.075, 4, 9) * (o.clean ? 1 : 0.8), G = { x: cx, y, hw: D.hw * 0.9, reach: 84 * S, life: 0.66, seed: sd }, open = s => (s < 0 ? 0 : (s < 0.07 ? 1.15 * easeOut(s / 0.07) : 1.15 - 0.15 * clamp((s - 0.07) / 0.06, 0, 1)) * (1 - smooth01((s - 0.26) / 0.16))); a.aaE = o.t + 0.01;
        AF.put(V, { t0: o.t, life: 1.1, u, light: { x: cx, y, r: 135, a: T => (T < w ? 0.25 : 0.8 * AF.life(T - w, 0.04, 0.22, 0.72)) },
          back(q, T) {
            const s = T - w, k = open(s), v = V.of(u); if (s >= 0) { G.gap = gap * Math.max(k, 0.35); sheet(q, s, -1, G); }
            if (k > 0.04 && v && v.st && v.lit && v.alpha === 1 && !u.down) { const p = Math.round(gap * k * 1.5), b = Math.round(gap * k * 0.6), Y = Math.round(v.y + (v.lift || 0) - up), sl = Math.round(gap * k * 0.6) * d, t = o.t + T; v.clipY = -4000; half(q, v, t, Y, false, 0, b); faces(q, v, up, 1, 0, b, k); half(q, v, t, Y, true, sl, -p); faces(q, v, up, -1, sl, -p, k); }
          },
          front(q, T) {
            const s = T - w, k = open(s), ln = clamp(T / 0.03, 0, 1); if (s < 0.1) { const c = AF.s01(s / 0.1); razor(q, cx - 260 * ln * (1 - 0.6 * c), cx + 260 * ln * (1 - 0.6 * c), cx, y, 1.7 * (1 - c), C, s < 0 ? D.hw : 0); } if (s >= 0 && k > 0.02) { G.gap = gap * k * 1.05; G.y = y - gap * k * 0.45; sheet(q, s, 1, G); G.y = y; }
          },
          floor(q, T) { AF.pool(q, cx, u.y + 2, D.hw + 84, T < w ? 0 : 0.42 * AF.life(T - w, 0.05, 0.2, 0.7)); } });
        stick(V, u, o.t, 1.15, (q, T, v) => { const s = T - w; if (T < w) lit(q, v, D.mx, -up, D.hw * 0.7, 0.35, AF.pal()); else if (open(s) < 0.05) seam(q, v, 0, -up, 0, 0.75 * (1 - smooth01((s - 0.34) / 0.5)), 3.2, AF.pal()); });
        Fx.kind('aaSay', { say: 'aaOpen', t0: o.t + w, life: 0.05 }); V.shake = { t0: o.t + w, amp: 4.5, dir: d, down: true, len: 0.3 }; return;
      }
      a.aaE = fin ? fin.L + 0.05 : o.t + 0.6; const x0 = cx - d * (D.hw + 74), x1 = cx + d * (D.hw + 170), life = 0.42, edge = T => { const g = clamp((T + 0.01) / 0.04, 0, 1), r = AF.s01((T - 0.12) / 0.24); return [lerp(x0, x1, 0.94 * r), lerp(x0, x1, g)].sort((p, r) => p - r); };
      AF.put(V, { t0: o.t - 0.015, life, u, light: { x: cx, y, r: 85, a: T => 0.75 * Math.exp(-T * 7) }, front(q, T) { const [l, r] = edge(T); razor(q, l, r, clamp(cx + d * 20, l, r), y, 2.3 * S * (1 - T / life), C, D.hw); } });
      stick(V, u, o.t, (fin ? fin.L - o.t : 0) + 0.7, (q, T, v, t) => { if (t < a.aaE) body(q, T, v, Math.max(Math.exp(-T * 4), 0.34) * (1 - (fin ? 0 : smooth01((T - 0.25) / 0.35)))); });
      Sfx.play('aaLine');
    },
    // Rising Ember: the rising cut pulls the fire up out of the floor round them, taller than they are; the slam drives it all back down, and it goes out along
    // the floor from under them. The last: the lash goes round and round them, pulls tight, and what it's holding goes off
    risingEmber(V, e, o) {
      const a = o.a, u = o.u, S = clamp(o.k, 0.85, 1.5), d = o.dir, x = u.x, y = u.y, tall = clamp(o.tall, 38, 150), W = clamp((V.artOf(u).front || 24) * 1.05, 24, 90), sd = o.t * 7 % 50, fin = a.fin && a.fin.blow;
      if (o.d.fin) {
        AF.put(V, { t0: o.t, life: 1.0, u, light: { x, y: y - tall * 0.5, r: 130, a: T => Math.exp(-T * 3.4) }, heat: T => 1.05 * (1 - AF.s01((T - 0.3) / 0.55)),
          back(q, T) { AF.blast(q, 'reB', T, -1, { x, y: y - tall * 0.5, r: (54 + tall * 0.42) * S, dt: T, life: 0.72, floor: y + 5, seed: sd }); AF.ring(q, 'reC', T, -1, { x, y: y + 1, rx: W * 1.25, h: tall * 0.9, k: AF.life(T, 0.08, 0.3, 0.95), seed: sd + 3 }); },
          front(q, T) { AF.ring(q, 'reC', T, 1, { x, y: y + 1, rx: W * 1.3 + 6 * AF.out(T / 0.2), h: tall * 0.9, near: 0.66, k: AF.life(T, 0.08, 0.28, 0.95), seed: sd + 3 }); },
          floor(q, T) { AF.scorch(q, x, y + 1, W * 1.7, T, 1.0, sd); } });
        V.shake = { t0: o.t + 0.02, amp: 6.5, dir: d, len: 0.36 }; Sfx.play('aaPillar'); return;
      }
      if (o.i === 0) {
        const A = a.aaT = AF.put(V, { t0: o.t - 0.03, life: 0.95, u, light: { x, y: y - tall * 0.6, r: 105, a: T => 0.85 * AF.life(T, 0.1, 0.5, 0.9) }, heat: T => 0.8 * AF.life(T, 0.12, 0.45, 0.9),
          ring: T => ({ x, y: y + 1, rx: W * 1.12, h: (tall + 46) * (0.3 + 0.7 * AF.out(T / 0.16)), k: AF.life(T, 0.12, 0.42, 0.92), spin: 1.1, taper: 0.42, twist: 0.012, near: 0.62, gaps: 0.05, seed: sd }),
          pts: AF.line([x - d * (W + 26), y - 4], [x + d * W * 0.55, y - tall - 44], -d * 24, 20, 0),
          back(q, T) { if (A.cut == null || T < A.cut) AF.ring(q, 'reA', T, -1, A.ring(T)); },
          front(q, T) { if (A.cut == null || T < A.cut) AF.ring(q, 'reA', T, 1, A.ring(T)); AF.swipe(q, 'reS', T, A.pts, 9.5 * S, { to: clamp(T / 0.07, 0.1, 1), from: 0.85 * AF.s01((T - 0.1) / 0.3), age: Math.max(0, T - 0.07), life: 0.36, hot: d, licks: 13, seed: sd }); },
          floor(q, T) { AF.pool(q, x, y + 2, (W + 40) * S, 0.9 * AF.life(T, 0.1, 0.5, 0.94)); } });
        Sfx.play('aaTongue'); return;
      }
      if (a.aaT) a.aaT.cut = o.t - a.aaT.t0; a.aaT = null;
      AF.put(V, { t0: o.t, life: 0.95, u, light: { x, y: y - 16, r: 120, a: T => Math.exp(-T * 3) }, heat: T => 0.9 * (1 - AF.s01((T - 0.2) / 0.6)), heatH: tall * 0.7,
        ring: T => { const g = AF.out(T / 0.3); return { x, y: y + 1, rx: lerp(W, W * 1.4 + 20 * S, g), h: lerp(tall * 0.9, 40 * S, AF.out(T / 0.16)), k: AF.life(T, 0.03, 0.2, 0.85), taper: -0.16 * g, near: 0.72, seed: sd + 5 }; },
        back(q, T) { AF.ring(q, 'reD', T, -1, this.ring(T)); }, front(q, T) { AF.ring(q, 'reD', T, 1, this.ring(T)); AF.swipe(q, 'reE', T, AF.line([x - d * 16, y - tall - 40], [x + d * 5, y + 3], d * 16, 18, 0), 11 * S, { to: clamp((T + 0.03) / 0.05, 0.2, 1), from: 0.7 * AF.s01((T - 0.07) / 0.24), age: Math.max(0, T - 0.05), life: 0.36, hot: -d, licks: 14, seed: sd + 9, peak: 0.74 }); const v = V.of(u); if (v) AF.wound(q, v, d * -3, -tall * 0.5, 1.45, Math.exp(-T * 4.2), 6); },
        floor(q, T) { AF.scorch(q, x, y + 1, W * 1.5 + 16, T, 0.95, sd); AF.pool(q, x, y + 2, (W + 62) * S, Math.exp(-T * 3)); } });
      Sfx.play('aaSplit'); V.shake = { t0: o.t, amp: 5, dir: d, down: true, len: 0.32 };
      if (fin) {
        // (the lash: it leaves the blade as he throws his arm, goes round them twice and pulls tight as the blow lands)
        const v = V.of(a.actor), L0 = fin.L, C = r => AF.coil(x, y - tall * 0.16, y - tall * 0.92, r, r * 0.9, d > 0 ? -100 : 100, d * 2.1), D = 0.34, tip = () => { const E = v && v.p && v.art.edge ? v.art.edge(v.p) : null; if (!E) return [x - d * 60, y - 24]; const z = E[E.length - 1]; return [v.x + z.x * (v.flip ? -1 : 1), v.y + (v.lift || 0) + z.y]; };
        const draw = side => function (q, T) { const s = T / D, k = clamp(s, 0, 1), r = lerp(W * 1.75 + 12, W * 0.8, AF.in2((s - 0.55) / 0.45)), P = C(r), p = tip(), n = 8, lead = []; for (let i = 0; i < n; i++) { const f = i / n; lead.push([lerp(p[0], P[0][0], f), lerp(p[1], P[0][1], f) - 16 * Math.sin(Math.PI * f), 1]); } AF.swipe(q, 'reW', T, lead.concat(P), 7 * S, { side, to: clamp(AF.out(k * 1.25), 0.03, 1), from: 0, peak: 0.85, age: T > D ? T - D : 0, life: 0.16, hot: d, licks: 8, seed: sd + 2 }); };
        AF.put(V, { t0: L0 - D, life: D + 0.14, u, back: draw(-1), front: draw(1), light: { x, y: y - tall * 0.5, r: 80, a: T => 0.7 * clamp(T / D, 0, 1) }, heat: T => 0.5 * clamp(T / D, 0, 1) }); Fx.kind('aaSay', { say: 'aaWhip', t0: L0 - D * 0.9, life: 0.02 });
      }
    },
    // Cinder Wheel: his full turn throws a level ring of fire through every one of them, out in front, home behind. Then it stands up on its edge as a wheel, as tall as
    // they are. The last: it runs along the row through them, each one inside it as it goes by, and leaves a burning rut
    cinderWheel(V, e, o) {
      const a = o.a, u = o.u, d = o.dir, S = clamp(o.k, 0.9, 1.25), foes = o.foes, sd = o.t * 7 % 50, low = Math.max(...foes.map(q => q.y)), rear = foes.concat([a.actor]).reduce((m, q) => (V.of(q) && V.of(q).y < V.of(m).y ? q : m), u), D = dims(V, u), fin = a.fin && a.fin.blow, sx = V.strikeAt(a).x, far = Math.max(...foes.map(q => (q.x - sx) * d));
      if (o.i === 0) {
        const P = loop(V, foes, a, d, sx), life = 0.5, go = T => clamp((T + 0.02) / 0.17, 0.04, 1), O = (side, T) => ({ side, to: go(T), from: AF.s01((T - 0.11) / 0.26), age: Math.max(0, T - 0.17), life: life - 0.17, hot: d, licks: 13, seed: sd, peak: 0.8, hz: T < 0.2 ? 60 : 24 });
        AF.put(V, { t0: o.t - 0.02, life, u: rear, y: low, light: { x: sx + d * far * 0.6, y: u.y - 26, r: 60 + far * 0.8, a: T => 0.95 * AF.life(T, 0.06, 0.16, life) }, back(q, T) { swipeCel(q, 'cwR', T, P, 6.2 * S, O(-1, T)); } });
        AF.put(V, { t0: o.t - 0.02, life, u, y: low, front(q, T) { swipeCel(q, 'cwR', T, P, 7.4 * S, O(1, T)); }, floor(q, T) { AF.pool(q, sx + d * far * 0.6, low - 4, far * 0.75 + 30, 0.7 * AF.life(T, 0.08, 0.15, life), 0.2); } });
        a.aaE = o.t + 0.6; foes.forEach((q, i) => { const H = dims(V, q), T0 = o.t + 0.02 * i, k = P.reduce((m, p) => (p[2] > 0 && Math.abs(p[0] - q.x) < Math.abs(m[0] - q.x) ? p : m), P[1]), y = k[1] - 9 * k[2] - q.y; stick(V, q, T0, 1.6, (g, T, v, t) => { const s = Math.exp(-T * 5), w = a.aaB2 ? Math.exp(-(t - a.aaB2) * 4) : 0; seam(g, v, 0, y, 0, Math.max(s, 0.8 * w), 3.4, AF.pal()); AF.heat(g, v, 0.7 * Math.max(Math.exp(-T * 5), w), H.h); }); }); Sfx.play('aaRing'); return;
      }
      const R = clamp(D.h * 0.55 + 2, 26, 50), rowY = (() => { const n = foes.length, mx = foes.reduce((s, q) => s + q.x, 0) / n, my = foes.reduce((s, q) => s + q.y, 0) / n, vv = foes.reduce((s, q) => s + (q.x - mx) ** 2, 0), k = vv > 9 ? clamp(foes.reduce((s, q) => s + (q.x - mx) * (q.y - my), 0) / vv, -0.3, 0.3) : 0; return x => my + 4 + k * (x - mx); })();
      if (!o.d.fin) {
        // it stands up out of the floor and turns on the spot; with nothing to send it off, it burns down where it is
        const x0 = u.x - d * ((V.artOf(u).front || D.hw * 0.7) + 13), t1 = fin ? fin.L : o.t + 0.5, life = t1 - o.t + (fin ? 1.3 : 0.1), W = a.aaW = { t0: o.t, x0, go: null, v: 400, R };
        W.at = t => { if (W.go == null || t < W.go) { const s = t - W.t0, up = AF.out(s / 0.15), wait = fin ? AF.s01((t - (t1 - 0.3)) / 0.3) : 0; return { x: x0 - d * 5 * wait, y: rowY(x0), R: R * (0.25 + 0.75 * up) * (1 + 0.06 * Math.sin(Math.min(1, s / 0.3) * PI)), turn: s * 10 + wait * wait * 4, die: fin ? (t > t1 + 0.12 ? 1 : 0) : clamp((s - 0.24) / 0.3, 0, 1) }; }
          const s = t - W.go, r = R * (1 + 0.16 * AF.out(s / 0.1)), run = W.v * (s < 0.05 ? s * 0.35 : s - 0.0325); return { x: x0 - d * 5 + d * run, y: rowY(x0 + d * run), R: r, turn: (t1 - W.t0) * 10 + 4 + run / r, die: clamp((run - W.far - 24) / 130, 0, 1) }; }; W.far = Math.max(...foes.map(q => (q.x - x0) * d)); a.aaB2 = o.t;
        const lightX = { x: x0, y: u.y - 30, r: 95, a: T => { const w = W.at(o.t + T); lightX.x = w.x; return 1 - (w.die || 0); } }; AF.put(V, { t0: o.t, life, u: rear, y: low, back(q, T) { wheel(q, T, -1, W.at(o.t + T), d, sd); } }); AF.put(V, { t0: o.t, life, u, y: low + 1, light: lightX, front(q, T) { wheel(q, T, 1, W.at(o.t + T), d, sd); }, floor(q, T) { const w = W.at(o.t + T); AF.pool(q, w.x, w.y + 1, 58, 0.9 * (1 - (w.die || 0))); } });
        // (and it sets the line it'll take alight: a low fire runs along the row under all of them)
        const X1 = x0 + d * (W.far + 30), hd = T => x0 + d * (W.far + 30) * AF.out(T / 0.22); AF.put(V, { t0: o.t, life: 0.55, u, y: low + 1, front(q, T) { rut(q, 'cwL', T, { x0, head: hd(T), y: rowY, h: 13, cool: 3.5, keep: 0.24, seed: sd, age: x => T - 0.2 * Math.max(0, (x - x0) / (X1 - x0)) ** 2 }); } }); Sfx.play('aaTongue'); return;
      }
      const W = a.aaW; if (!W) return; W.go = o.t; Sfx.play('aaWheel'); V.shake = { t0: o.t, amp: 5, dir: d, len: 0.4 }; const hd = t => W.x0 + d * Math.min(W.far + 100, (W.at(t).x - W.x0) * d);
      Fx.kind('aaRut', { x0: W.x0, y: rowY, head: hd, dir: d, seed: sd, t0: o.t, life: 1.5 }); AF.put(V, { t0: o.t, life: 1.1, u, y: low + 1, front(q, T) { rut(q, 'cwF', T, { x0: W.x0, head: hd(o.t + T), y: rowY, h: 24, cool: 2.4, keep: 0.5, seed: sd, age: x => T - 0.03 - Math.max(0, (x - W.x0) * d) / W.v }); } });
      // (each one is struck when it gets to them, not all at once; they are lit from all round while they're in it)
      foes.forEach(q => { const H = dims(V, q), D1 = (q.x - W.x0) * d, T = o.t + 0.0325 + Math.max(0, D1) / W.v, v = V.of(q); if (q !== u) (a.aaLate = a.aaLate || []).push({ q, v, T }); stick(V, q, T - 0.12, 1.05, (g, s, v) => AF.heat(g, v, 1.15 * AF.life(s, 0.1, 0.2, 1), H.h)); });
    },
    // Heartfire: the point goes in and the heat stays there: a white heart inside them that beats, and every beat cracks them further. The last: he shoves, and it all
    // comes out, a little on every side and the rest through their back
    heartfire(V, e, o) {
      const a = o.a, u = o.u, d = o.dir, v = V.of(u), D = dims(V, u), S = clamp(o.k, 0.85, 1.35), fin = a.fin && a.fin.blow, sd = o.t * 7 % 50, F = hrt(), hx = D.mx - d * D.hw * 0.08, up = a.aaY || (a.aaY = clamp(u.y - bladeY(V, a, o.d, o.y) + 2, D.h * 0.47, D.h * 0.62)), y = u.y - up;
      if (o.d.fin || !fin) {
        const big = o.d.fin, L = big ? 118 * S : 66 * S, life = big ? 0.86 : 0.5, B = { x: u.x + D.mx, y: u.y, D, life: life - 0.08, seed: sd }, N = { x: u.x + hx, y, d, L: L + D.hw, W: (big ? 15 : 8) * S, root: D.hw * 0.9 + Math.abs(D.mx) * 0.5, life, seed: sd + 5 }, t0 = big ? o.t : o.t + 0.06; if (a.aaH) a.aaH.out = o.t;
        AF.put(V, { t0, life, u, light: { x: u.x + d * D.hw * 0.7, y, r: big ? 140 : 90, a: T => 1.1 * AF.life(T, 0.03, 0.2, life) }, heat: T => (big ? 0.5 : 0.4) * AF.life(T, 0.03, 0.2, life), heatH: D.h * 0.8,
          back(q, T) { if (big) bursts(q, T, -1, B); lance(q, T, -1, N); }, front(q, T) { if (big) bursts(q, T, 1, B); lance(q, T, 1, N); },
          floor(q, T) { if (big) AF.scorch(q, u.x + d * 12, u.y + 1, D.hw * 1.5 + 8, T, life, sd); AF.pool(q, u.x + d * (D.hw * 0.4 + L * 0.3), u.y + 3, L * 0.8 + 34, (big ? 0.8 : 0.5) * AF.life(T, 0.05, 0.2, life), 0.22); } });
        if (big) { Sfx.play('aaCone'); V.shake = { t0: o.t, amp: 6.5, dir: d, len: 0.4 }; } else Sfx.play('aaTongue');
      }
      if (a.aaH) return; const M = cracks(D, hx, -up, 3 + (sd | 0)), Rm = Math.hypot(D.hw, D.h * 0.6), B = fin ? [o.t + 0.02, o.t + 0.3, fin.L - 0.13] : [o.t + 0.02], RE = [0.5, 0.95, 1.5], H = a.aaH = { out: fin ? null : o.t + 0.16, rang: 0 };
      const pulse = t => { let k = 0, r = 0, i = -1; B.forEach((b, j) => { const s = t - b; if (s >= 0) { i = j; k = Math.exp(-s * 3.6) * Math.min(1, s / 0.03 + 0.4); r = lerp(j ? RE[j - 1] : 0, RE[j], AF.out(s / 0.14)); } }); if (H.out != null && t >= H.out) { k = Math.exp(-(t - H.out) * 2.6); r = 2; } return { k, r: r * Rm, i }; };
      stick(V, u, o.t, (fin ? fin.L - o.t : 0) + 1.15, (q, T, v, t) => {
        const { k, r, i } = pulse(t), out = H.out != null && t >= H.out ? t - H.out : -1, gone = out < 0 ? 0 : AF.s01((out - 0.25) / 0.7), C = Duo.ramp(F), core = out < 0 ? 4.5 + 6.5 * k * S : (6 + 3 * S) * (1 - AF.s01(out / 0.2)); while (H.rang <= i) { if (H.rang < 2) Sfx.play('aaBeat', 0, 0.8 + 0.3 * H.rang); H.rang++; } if (gone >= 1) return;
        lit(q, v, hx, -up, D.h * (0.42 + 0.3 * k), out < 0 ? 0.35 + 0.75 * k : 0.62 * k - gone, F); const al = Duo.hex('#1c060c', 170);
        AF.onBody(q, v, (x, y) => { const d0 = Math.hypot(x - hx, y + up) + (Duo.nz(x * 0.18, y * 0.18 + t * 3) - 0.5) * 3; if (d0 < core) return C[d0 < core * 0.55 ? 6 : d0 < core * 0.8 ? 5 : 4]; const p = M.at(x, y); if (p < 0) return 0; const c = M.D[p], s = M.S[p]; if (s > r || c > 2.6) return 0; const w = s < r * 0.45 ? 1.35 : 0.85, h = 0.36 + 0.62 * k - 0.24 * s / Rm + 0.6 * Math.exp(-(((r - s) / 7) ** 2)) * k - gone; if (h <= 0.2) return 0; if (c < w) return C[clamp(1 + h * 5.4 | 0, 1, 6)]; if (c < w + 0.9) return h > 0.5 ? C[clamp(h * 3.6 | 0, 1, 4)] : al; return h > 0.72 && bayer(x, y) < 0.5 ? C[2] : 0; }, M.box);
      });
      if (fin) AF.put(V, { t0: o.t, life: fin.L - o.t, u, light: { x: u.x, y, r: 92, a: T => 0.3 + 0.75 * pulse(o.t + T).k }, floor(q, T) { AF.pool(q, u.x, u.y + 2, D.hw + 40, 0.2 + 0.7 * pulse(o.t + T).k); } });
    },
    // Searing Brand: each cut burns one stroke of a sign into the body, and it stays hot. The last: the point goes in where they cross, the sign flares, and it's burnt
    // right through them: there it is again in fire on the far side
    searBrand(V, e, o) {
      const a = o.a, u = o.u, d = o.dir, D = dims(V, u), S = clamp(o.k, 0.85, 1.35), fin = a.fin && a.fin.blow, sd = o.t * 7 % 50, cx = D.mx, cy = -D.h * 0.52, sz = [D.hw * 1.02, D.h * 0.5], put = (p, k) => p.map(([x, y]) => [d * x * sz[0] * k, y * sz[1] * k]);
      let M = a.aaM; if (!M) { M = a.aaM = { t: [null, null], lit: null, end: 1e9, map: SG.map(s => lines(cx - D.hw - 3, -D.h - 3, cx + D.hw + 3, 4, [{ p: put(s, 1).map(([x, y]) => [x + cx, y + cy]) }], 10)) };
        stick(V, u, o.t, 4, (q, T, v, t) => { const gone = 1 - AF.s01((t - M.end) / 0.4); if (gone <= 0) return; const L = M.lit == null || t < M.lit ? -1 : t - M.lit, fl = L < 0 ? 0 : AF.life(L, 0.03, 0.14, 0.8), st = M.t.map(b => (b == null || t < b ? { k: 0, h: 0 } : { k: Math.max(L < 0 ? 0.36 + 0.05 * Math.sin(t * 11) : 0.3, Math.exp(-(t - b) * 2.7), fl) * gone, h: (t - b) / 0.07 * D.h * 1.3 })); if (fl > 0) lit(q, v, cx, cy + sz[1] * 0.3, D.h * (0.3 + 0.6 * AF.out(L / 0.1)), 0.8 * fl, AF.pal()); brandOn(q, v, M.map, t, st, (2.2 + 1.3 * fl) * S); }); }
      if (o.d.fin) {
        M.t = M.t.map(b => (b == null ? o.t : b)); M.lit = o.t; M.end = o.t + 0.55; const k = 1.42, wide = Math.max(1, 38 / (sz[0] * k)), w = sz[0] * k * wide + 15, G = { x: u.x + cx, y: Math.min(u.y + cy - 3, u.y - sz[1] * k * 0.8), d, go: D.hw * 0.3 + 12, w: 7.6 * S, life: 0.78, seed: sd, mid: sz[1] * 0.22 * k, len: 0, R: Math.hypot(sz[0], sz[1]) * k * 0.95, map: lines(-w, -sz[1] * 1.12 * k - 15, w, sz[1] * 0.86 * k + 12, SG.map(s => ({ p: put(s, k).map(([x, y]) => [x * wide, y]) })), 14) };
        G.len = Math.max(...G.map.S.filter(x => x < 1e4)); AF.put(V, { t0: o.t, life: 1.0, u, light: { x: u.x + d * 14, y: u.y + cy, r: 125, a: T => 1.1 * AF.life(T, 0.03, 0.28, 0.9) }, heat: T => 0.4 * AF.life(T, 0.03, 0.2, 0.75), heatH: D.h * 0.8, back(q, T) { brandFar(q, T, G); }, floor(q, T) { AF.pool(q, u.x + d * 14, u.y + 2, D.hw + 62, 0.9 * AF.life(T, 0.04, 0.25, 0.9)); AF.scorch(q, u.x + d * 10, u.y + 1, D.hw * 1.35, T, 1, sd); } });
        Sfx.play('aaBrand'); V.shake = { t0: o.t, amp: 4.5, dir: d, len: 0.3 }; return;
      }
      const i = Math.min(1, o.i), P = put(SG[i], 1.34).map(([x, y], j, L) => [u.x + cx + x, u.y + cy + y, lerp(1.1, -0.6, j / (L.length - 1))]), life = 0.26; M.t[i] = o.t; M.end = fin ? fin.L + 1 : o.t + 0.85; Sfx.play('aaSear');
      const draw = side => (q, T) => AF.swipe(q, 'sb' + i, T, P, 5 * S, { side, to: clamp((T + 0.015) / 0.055, 0.2, 1), from: 0.95 * AF.s01((T - 0.05) / 0.17), age: Math.max(0, T - 0.05), life: life - 0.05, hot: i ? -d : d, licks: 5, seed: sd, peak: 0.7 });
      AF.put(V, { t0: o.t - 0.02, life: 0.5, u, light: { x: u.x, y: u.y + cy, r: 85, a: T => 0.8 * Math.exp(-T * 5) }, heat: T => 0.45 * Math.exp(-T * 6), heatH: D.h, back: draw(-1), front: draw(1) });
    },
  });

  // the rest of the row, for Cinder Wheel's last hit: their recoil, lit edge and number wait for the wheel
  const sp0 = View.splashLands;
  View.splashLands = function (e) {
    const n0 = this.nums.length, r = sp0.apply(this, arguments), a = e.act; if (!a || a.id !== 'cinderWheel' || !e.blow.def.fin || !a.aaLate) return r;
    for (const { q, v, T } of a.aaLate) { const s = (e.splash || []).find(s => s.unit === q); if (!s || !v) continue; if (v.hit) v.hit.t0 = T; for (let i = n0; i < this.nums.length; i++) if (this.nums[i].u === q) this.nums[i].t0 = Math.max(this.nums[i].t0, T); if (q.down && v.fallT != null) v.fallT = T; for (const f of Fx.list) if (f.type === 'aaRim' && f.v === v && f.t0 >= e.t) { f.t0 = T; f.say = 'hitGood'; } }
    return r;
  };

  // the camera. Cinder Wheel strikes the whole row: Ash and all of them stay in the picture, however close it wants to be.
  // Heartfire's last hit: it goes along with what comes out on the far side. Rising Ember's: a little, for the whip behind them
  const cam0 = View.camera, AFTER = { heartfire: 40, risingEmber: 8 };
  View.camera = function (t) {
    const c = cam0.call(this, t), F = this.F, a = F && (F.act || this.shownLast(t)); if (!a || !MINE.has(a.id) || !a.actor || a.actor.kind !== 'hero' || calm()) return c;
    if (AFTER[a.id]) { const b = a.fin && a.fin.blow; if (!b || !isFinite(b.L) || t < b.L - 0.02) return c; const k = easeOut(clamp((t - b.L + 0.02) / 0.08, 0, 1)) * (1 - smooth01((t - b.L - 0.24) / 0.4)); return { x: c.x + this.dirOf(a.actor) * AFTER[a.id] * k, y: c.y, z: c.z }; }
    if (a.id !== 'cinderWheel') return c; const hv = this.of(a.actor), xs = [hv.x - 26, hv.x + 26]; for (const v of this.vis) if (v && v.u.side === 'enemy' && v.alpha !== 0) xs.push(v.x - 26, v.x + 26);
    const k = smooth01((t - a.t0) / 0.3) * (a.endT && isFinite(a.endT) ? 1 - smooth01((t - a.endT + 0.05) / 0.3) : 1), h = this.holdIn(c, xs, 10); const b0 = a.blows[0], low = 13 * smooth01((t - b0.L) / 0.16) * (1 - smooth01((t - b0.L - 0.5) / 0.25));          // (and down a little while the ring opens)
    return k <= 0 ? c : { x: lerp(c.x, h.x, k), y: c.y + low * k, z: lerp(c.z, h.z, k) };
  };
})();
