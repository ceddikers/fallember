'use strict';
// SOPHIE'S SPELLS, PLAYED (2026-12-28, docs/plan/100-every-move-again-sophie.md). The rules of a spell are where they always were (js/moves.js, js/plus/mage.js,
// js/plus/techniques.js): its keys, when it lands, what it does. This plays what's seen of it: what she does, what each key builds, where the camera looks.
// It's the normal stage: her row of keys, the ball that hops along it and the interface stay. ?sophie=old shows the old ones.
//
//   So.add('frostLance', {
//     act: S => [[T, pose, in, ease], ...]   how she stands. pose: a name in So.P, or what's different from standing. She gets there AT T, in that long
//     path: S => [[T, x, y, ease, up], ...]  where she is (Duo.walk's). Nothing: her place
//     spin: S => [[T, degrees, ease], ...]   how far she's turned (js/plus/sophie-body.js); her skirt opens by itself with how fast it goes
//     roll: S => [[T, degrees, ease, piv]]   head over heels
//     cam: S => [[T, x, y, z], ...]          the camera, smoothly from one to the next. [T] alone: where it always is
//     dark: S => [[T, 0 .. 1], ...]          how dark the place goes behind them (tint: its colour)
//     lit(T, x, S)                           the light on the fighters: { shade, rimL, rimR }
//     back floor front over(q, T, S)         the layers. mid: S => [{ y(T, S), draw(q, T, S) }]: among the fighters, by how far down the stage it is
//     key(S, i, k, T)   hit(S, j, g, T, e)   a key pressed (k: 1 clean, 0.8 good, 0 missed). A hit landing; j is 'x' for the extra one
//     ev: S => [[T, f], ...]                 once, at T: sounds and so on
//     foes(S, J)                             what happens to the enemies' bodies (CallFoes, js/arena-call-kit.js)
//     ally(S, T, v)                          one of the others getting out of the way: { x, y, up }, or nothing
//     dye: (T, S) => [[op, alpha, f(q)], ...] laid over the fighters another way (op: a canvas blending name)
//     keys: [x, y]                           where her row of keys stands
//     empty: 1, or S => ...                  with no key hit there's nothing of it to see, so the enemies only flinch
//     after: seconds                         how long what's left of it stays after her turn is over
//   });
// T: seconds on the spell's own clock: a key in the rules at 0.74 is at 0.74 here, however long the first of them waited to be read. S.k(i): what key i built
// (0 if it was missed), S.on(i, T): how long ago (-1: not yet), S.n: how many so far, S.clean: every one of them clean. S.x: when the extra hit comes, or 0.
const So = {
  always: [],          // (F, t) => [{ y, draw(q) }]: what stands among the fighters between turns (the stones of her ward)
  OLD: typeof location !== 'undefined' && /[?&]sophie=old/.test(location.search), K: {}, L: [], P: {},
  add(id, K) { if (this.OLD && !K.fresh) return K; K.id = id; this.K[id] = K; return K; },
  calm: () => Settings.motion === 'reduced',
  has(a) { return !!(a && a.actor && a.actor.kind === 'mage' && a.actor.id !== 'nobG' && /* (the secret boss doing her spell: js/foes/nobody-take.js draws it with the old effects) */ a.move && this.K[a.id] && !this.K[a.id].bad); },
  of(a) { if (!a) return null; for (let i = this.L.length - 1; i >= 0; i--) if (this.L[i].a === a) return this.L[i]; return null; },
  T(S, t) { return t - S.a.t0 - (S.a.read || 0); },
  // the one that's hers to act in just now
  now(t) { const S = this.L[this.L.length - 1]; if (!S || S.F !== View.F) return null; return View.F.act === S.a || (!View.F.act && t < S.endT + 0.36) ? S : null; },
  fail(S, e) { console.error('Sophie: ' + S.K.id + ': ' + (e && e.stack || e)); S.K.bad = true; this.L = this.L.filter(q => q !== S); },
  list(S, n) { const c = S.cache; if (c.ver !== S.ver) S.cache = { ver: S.ver }; const L = S.cache; if (L[n] === undefined) { const f = S.K[n]; L[n] = f == null ? null : typeof f === 'function' ? f(S) : f; } return L[n]; },

  // how wide an enemy's drawn just now (wd), and how far its middle is from where it stands (cx). (CallFoes' own w is how heavy it is.) The Arena's bosses draw themselves another way: from what's written down for them
  wide(v) {
    const st = v.st, A = v.art || {}, no = () => ({ wd: /^ar[A-Z]/.test(v.u.kind) ? (A.wide || 60) * 1.5 : A.wide || 44, cx: 0 }); if (!st || !st.c || st.w < 8) return no();
    try { const D = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data, N = new Array(st.w).fill(0); for (let i = 3, k = 0; i < D.length; i += 4, k++) if (D[i] > 100) N[k % st.w]++; const m = Math.max(...N) * 0.15; if (m <= 0) return no(); const l = N.findIndex(n => n >= m), r = st.w - 1 - N.slice().reverse().findIndex(n => n >= m), sc = st.sc || 1, mid = ((l + r) / 2 + st.ox) * sc; return { wd: (r - l) * sc, cx: v.flip ? -mid : mid }; } catch (e) { return no(); }
  },
  start(V, a) {
    const K = this.K[a.id], F = V.F, me = a.actor, P = fightPresses(a), H = a.blows.filter(b => b.input === 'auto'), D = typeof HERO_FIN !== 'undefined' && HERO_FIN[a.id];
    const S = { K, a, F, V, me, v: V.of(me), tgt: a.target, foes: F.living('enemy').filter(u => !u.off), party: F.living('hero'), x0: me.x, y0: me.y, B: P, H, kt: P.map(b => b.def.at), ht: H.map(b => b.def.at), keys: [], n: 0, pow: 0, clean: false, x: 0, ver: 0, cache: {}, done: new Set(), stops: [], seed: ((F.n || 1) * 7 + Math.round(a.t0 * 10)) % 97 + 1, D: D && (D.who === 'mage') ? D : null, mem: {} };
    S.k = i => (S.keys[i] ? S.keys[i].k : 0); S.on = (i, T) => (S.keys[i] && S.keys[i].k > 0 ? T - S.keys[i].t : -1); S.last = S.ht[S.ht.length - 1] || S.kt[S.kt.length - 1]; S.endT = Infinity;
    S.fx = () => { const u = S.tgt; return { x: u.x, y: u.y, h: (V.artOf(u) || {}).hitY || 25 }; }; S.dir = V.dirOf(me);
    S.snd = (n, o, d = 0) => { if (SOUNDS[n]) Sfx.play(n, d, o); else console.warn('no sound: ' + n); }; S.shake = (amp, len = 0.3, dir = 0) => { if (!So.calm()) V.shake = { t0: V.F.t, amp, dir, len, down: !dir }; };
    S.light = (x, y, r, col, a2 = 0.3, life = 0.3) => V.lights.push({ x, y, r, col: Array.isArray(col) ? col : MFX_LIT[col] || MFX_LIT.wisp, a: a2 * 0.42, t0: V.F.t, life }); S.stop = len => { if (!So.calm()) S.stops.push([V.F.t, len]); };
    this.L = this.L.filter(q => q.F === F).concat(S); if (this.L.length > 3) this.L.shift();
    if (K.foes) { S.J = new CallFoes(S); for (const L of S.J.L) Object.assign(L, this.wide(L.v)); S.J.home = function () { const r = CallFoes.prototype.home.apply(this, arguments), L = this.of(arguments[0]), g = L.seg[L.seg.length - 1], h = g.arc; Object.defineProperty(g, 'arc', { get: () => (L.u.down ? 0 : h) }); return r; }; /* back to their place with a hop, unless they're dead */ S.J.at = function (i, T) { const o = CallFoes.prototype.at.call(this, i, T), G = this.of(i).seg; let j = G.length - 1; while (j > 0 && G[j].t0 > T) j--; const g = G[j], u = j && g.k === 'go' && !g.hit ? (T - g.t0) / 0.26 : 1; if (u < 1) o.hurt = Math.max(o.hurt || 0, (CallFoes.prototype.at.call(this, i, g.t0 - 0.001).hurt || 0) * (1 - smooth(u))); return o; }; /* and they straighten up on the way: it went from hurt to standing in one frame */ K.foes(S, S.J); } if (K.start) K.start(S, V); return S;
  },
  // what happens to the enemies, said again from the start
  again(S) { if (!S.J || !S.K.foes || S.none) return; for (const L of S.J.L) L.seg.length = 1; S.K.foes(S, S.J); },
  tick(V, t) {
    // (an Echo that comes home opens round her wherever she is by then, and stays with her: she can be on her way down out of the air)
    for (const S of this.L) { const v = S.F === V.F && V.of(S.me); if (v) for (const e of Fx.list) if (e.type === 'echoBurst' && e.floor && !e.place && t >= e.t0) { e.x = v.x; e.y = v.y + (v.lift || 0) - 21; } }
    for (const S of this.L.slice()) {
      if (S.F !== V.F) { this.L.splice(this.L.indexOf(S), 1); continue; } const T = this.T(S, t);
      try {
        if (S.a.fin && !S.x) { S.x = S.a.fin.blow.L - S.a.t0 - (S.a.read || 0); S.ver++; this.again(S); }          // (what the extra hit does to them is known only now: said again from the start)
        if (S.F.act !== S.a && S.endT === Infinity) { S.endT = Math.max(t, S.a.endT || t); if (!S.a.fin && S.clean) { S.clean = false; S.ver++; } }
        const E = this.list(S, 'ev'); if (E) E.forEach((e, i) => { const id = 'e' + i + '_' + (e[2] || ''); if (T >= e[0] && !S.done.has(id)) { S.done.add(id); if (T < e[0] + 0.4) e[1](S, T); } });
        if (S.K.empty && !S.none && (typeof S.K.empty === 'function' ? S.K.empty(S) : !S.n) && S.J && S.B.every((q, j) => S.keys[j])) { S.none = 1; S.J.L.forEach((L, i) => { if (L.own || L.seg.length < 2) return; S.J.go(i, T, { x: L.x, up: 0, t: 0.2, then: 'rest', hit: false }); S.ht.forEach(h => S.J.go(i, Math.max(h, T + 0.21), { x: L.x + S.dir * 5, up: 0, t: 0.06, then: 'rest' })); S.J.home(i, Math.max(S.last, T + 0.21) + 0.25, 0.25); }); }          // (not one key: there's nothing there to throw them)
        if (S.K.tick) S.K.tick(S, T, V, t);
      } catch (e) { this.fail(S, e); continue; }
      if (t > S.endT + Math.max(0.4, S.K.after || 0) + 0.05) this.L.splice(this.L.indexOf(S), 1);
    }
  },

  // ---------------------------------------------------------------- a key, a hit
  land(V, e) {
    const a = e.act, S = this.of(a) || this.start(V, a), b = e.blow, g = e.grade, T = this.T(S, e.t);
    if (b.input !== 'auto') {
      const i = S.B.indexOf(b), k = g === 'clean' ? 1 : g === 'good' ? 0.8 : 0; S.keys[i] = { t: T, k, g }; S.n = S.keys.filter(q => q && q.k > 0).length; S.pow = S.B.reduce((n, q, j) => n + S.k(j), 0) / S.B.length;
      const all = S.B.every((q, j) => S.keys[j]); if (all) S.clean = !!S.D && S.B.every((q, j) => S.keys[j].g === 'clean'); S.ver++; if (all) this.again(S);          // (what it does to them can depend on what she built)
      Sfx.play(k ? 'runeHit' : 'runeBad', 0, SPELL_KEYS.indexOf(b.input)); V.readout.push({ i: b.i, d: e.d, grade: g, what: 'key ' + b.input.toUpperCase() }); if (V.readout.length > 3) V.readout.shift(); if (HeroFx.ult && HeroFx.ult.a === a) HeroFx.ult.said.push({ t: e.t, g });
      if (S.K.key) S.K.key(S, i, k, T, V); return;
    }
    const j = b.fin ? 'x' : S.H.indexOf(b), d = b.def;
    if (a.echo === 'storm' && d.quicken) V.num(a.target, null, 0, '+1 FOCUS', 'haste', e.t + 0.35);
    if (d.heal) { V.num(b.struckU || a.target, null, 0, '+' + e.heal, 'mend', e.t + 0.1, { by: a.actor }); }
    else if (d.healParty) (e.heals || []).forEach((h, n) => { if (h.heal > 0) V.num(h.unit, null, 0, '+' + h.heal, 'mend', e.t + 0.06 + n * 0.05, { by: a.actor }); });
    else if (d.ward) V.F.units.filter(u => u.side === 'hero' && !u.down).forEach((u, n) => V.num(u, null, 0, e.ward, 'ward', e.t + 0.12 + n * 0.05, { by: a.actor }));
    else if (d.quicken || d.gift) { if (e.tempo) V.tempo(e.tempo, e.t); else if (d.gift && a.target === a.actor) V.num(a.actor, null, 0, '+1 FOCUS', 'haste', e.t + 0.1); }
    else { this.strike(V, e, S); if (e.tempo && e.tempo.kind === 'slow') for (const u of [a.target].concat((e.splash || []).map(q => q.unit))) if (u !== e.tempo.unit && u.slow > 0 && !u.down) V.tempo({ unit: u, kind: 'slow', n: u.slow }, e.t); if (d.ult === 'star' && (g === 'clean' || g === 'good') && d.el && typeof WeakHit !== 'undefined') for (const u of [a.target].concat((e.splash || []).map(q => q.unit))) WeakHit.show(V, u, d.el, fightElement(u, d, a.move), e.t, a); }          // (the hits of her ultimates: each says it for its own element)
    if (S.K.hit) S.K.hit(S, j, g, T, e, V);
  },
  // a hit counts, is heard and has its number, and they rock with it. What it looks like is the spell's own
  strike(V, e, S) {
    const a = e.act, n = Fx.list.length, l = V.lights.length, f = HeroFx.flashes.length, sh = V.shake, pn = V.punch, fin = a.fin, wp = V.warp; a.fin = null;
    try { V.heroLands(e); } finally { a.fin = fin; Fx.list.length = Math.min(Fx.list.length, n); V.lights.length = Math.min(V.lights.length, l); HeroFx.flashes.length = Math.min(HeroFx.flashes.length, f); V.shake = sh; V.punch = pn; V.warp = wp && wp.act !== a ? wp : null; }
  },

  // ---------------------------------------------------------------- how she stands
  EASE: { lin: u => u, in: u => u * u * u, in2: u => u * u, out: u => 1 - (1 - u) ** 3, out2: u => 1 - (1 - u) ** 2, io: u => smooth(u), back: u => { const c = 1.9, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; }, inb: u => u * u * (2.4 * u - 1.4), cut: u => (u >= 1 ? 1 : 0) },
  // what's different from standing, made whole
  full(q) { const I = MAGE_POSES.idle, n = typeof q === 'string' ? this.P[q] || (MAGE_POSES[q] ? MAGE_POSES[q] : null) : q; if (!n) { console.warn('no pose: ' + q); return Object.assign({}, SoBody.LEG, I); } return Object.assign({}, SoBody.LEG, I, n); },
  GROUP: [['drop', 1.22, 0], ['lean', 1.12, 0], ['tip', 1.06, 0], ['fRx', 1.15, 0], ['fRy', 1.15, 0], ['fLx', 1.15, 0], ['fLy', 1.15, 0], ['rHx', 1.08, 0.08], ['rHy', 1.08, 0.08], ['lHx', 1.08, 0.08], ['lHy', 1.08, 0.08], ['bx', 1.13, 0.13], ['by', 1.13, 0.13], ['br', 1.13, 0.13]],
  mix(A, B, u, ease) { const f = this.EASE[ease] || smooth, p = {}, k = f(clamp(u, 0, 1)); for (const n in B) { const a = A[n], b = B[n]; p[n] = typeof b === 'number' && typeof a === 'number' ? lerp(a, b, k) : b; } if (ease !== 'in' && ease !== 'cut') for (const [n, s, o] of this.GROUP) p[n] = lerp(A[n], B[n], f(clamp(u * s - o, 0, 1))); for (const n of ['legs', 'nob', 'sb', 'eye', 'look']) if (n in B) p[n] = u < 0.5 ? A[n] : B[n]; if (A.legs > 0.5 || B.legs > 0.5) p.legs = 1; return p; },
  poseAt(S, T, p0) {
    const L = this.list(S, 'act'); if (!L || !L.length) return null; let j = -1; for (let i = 0; i < L.length; i++) if (T >= L[i][0] - (L[i][2] == null ? 0.12 : L[i][2])) j = i; if (j < 0) return null; const q = L[j], B = q.f || (q.f = this.full(q[1])), len = q[2] == null ? 0.12 : q[2]; if (T >= q[0] || len <= 0) return Object.assign({}, B);
    const A = j ? L[j - 1].f || (L[j - 1].f = this.full(L[j - 1][1])) : Object.assign({}, SoBody.LEG, p0); return this.mix(A, B, (T - q[0] + len) / len, q[3]);
  },
  track(L, T) { if (!L || !L.length) return 0; if (T <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (T < L[i][0]) return lerp(L[i - 1][1], L[i][1], (this.EASE[L[i][2]] || this.EASE.lin)((T - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; },
  where(S, T) { const L = this.list(S, 'path'); return L ? Duo.walk(L, T) : { x: S.x0, y: S.y0, up: 0, v: 0 }; },
  // her hand, her book, on the stage (which: hand | handL | book | crystal)
  at(S, T, which) { const p = this.poseAt(S, T, MAGE_POSES.idle) || this.full('idle'), w = this.where(S, T), r = this.list(S, 'roll'); p.tn = this.track(this.list(S, 'spin'), T); const G = mageRig(p), o = G[which || 'hand'], a = this.track(r, T) * D2R; let x = o.x, y = o.y; if (a) { const pv = 20, c = Math.cos(a), s = Math.sin(a), Y = y + pv; const X = x * c - Y * s; y = x * s + Y * c - pv; x = X; } return [w.x + x, w.y - w.up + y]; },
  body(S, p, v, t) {
    const T = this.T(S, t); let q; try { q = this.poseAt(S, T, p); } catch (e) { this.fail(S, e); return null; }
    if (q) { for (const n in SoBody.LEG) if (!(n in q)) q[n] = SoBody.LEG[n]; for (const n in q) p[n] = q[n]; p.adv = 0; p.air = 0; }
    const sp = this.list(S, 'spin'); if (sp) { p.tn = this.track(sp, T); const w = Math.abs(this.track(sp, T + 0.03) - this.track(sp, T - 0.03)) / 0.06; p.flr = Math.max(p.flr || 0, clamp((w - 120) / 900, 0, 0.95)); if (w > 60) p.legs = 1; }
    const r = this.list(S, 'roll'); if (r) { const a = this.track(r, T); if (Math.abs(a % 360) > 1) { p.roll = a % 360; p.piv = S.K.piv || 20; } }
    const w = this.where(S, T); p.dz = Math.round(S.y0 - w.y); return { x: Math.round(w.x - S.x0), y: -Math.round(w.up) };          // (dz: up or down the field, so her shadow is under her and she's behind whoever is nearer)
  },

  // the gap after her turn: she does what was left of it if that fits in there, and if not she goes from where she'd got to straight home
  settle(S, p, v, t) {
    const E = this.T(S, S.endT), end = L => (L && L.length ? L[L.length - 1][0] : 0); if (Math.max(end(this.list(S, 'act')), end(this.list(S, 'path'))) <= E + 0.38) return this.body(S, p, v, t);
    const q = Object.assign({}, SoBody.LEG, p), k = smooth(clamp((t - S.endT) / 0.32, 0, 1)), w = this.body(S, p, v, S.endT); if (!w) return null; const near = a => Math.round((a || 0) / 360) * 360;
    for (const n in p) { const a = p[n], b = q[n]; if (n === 'tn' || n === 'roll') p[n] = lerp(a || 0, near(a), k); else if (typeof a === 'number' && typeof b === 'number') p[n] = ['legs', 'nob', 'sb', 'eye', 'look'].includes(n) ? (k < 0.6 ? a : b) : lerp(a, b, k); else if (k >= 0.6) p[n] = b; }
    p.dz = Math.round((p.dz || 0) * (1 - k)); return Math.abs(w.x) > 200 ? { x: 0, y: 0 } : { x: Math.round(w.x * (1 - k)), y: Math.round(w.y * (1 - k * k)) };
  },

  // ---------------------------------------------------------------- the camera, the dark, the light
  cam(S, T, b) {
    const L = this.list(S, 'cam'); if (!L || !L.length || this.calm()) return null; const pt = q => (q.length < 3 ? b : { x: q[1], y: q[2], z: q[3] }); if (T <= L[0][0]) return pt(L[0]); let i = 0; while (i + 1 < L.length && L[i + 1][0] <= T) i++; const A = pt(L[i]); if (i + 1 >= L.length) return A; const n = L[i + 1], B = pt(n), k = (this.EASE[n[4]] || smooth)(clamp((T - L[i][0]) / Math.max(0.001, n[0] - L[i][0]), 0, 1)); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k) };
  },
  darkAt(S, T) { const L = this.list(S, 'dark'); if (!L) return 0; let i = 0; if (T <= L[0][0]) return L[0][1]; while (i + 1 < L.length && L[i + 1][0] <= T) i++; if (i + 1 >= L.length) return L[i][1]; return lerp(L[i][1], L[i + 1][1], smooth((T - L[i][0]) / (L[i + 1][0] - L[i][0]))); },
  // the floor and the front are drawn while the game's pixel canvas is already open (js/main.js), and to open it again wipes it: every spark, every upgrade's effect
  // and every Echo's burst was gone for as long as she cast. So these two have a canvas of their own, laid over what's there (twice: what's see-through in them is made for that)
  own(q, fn) {
    const w = q.canvas.width, h = q.canvas.height; let b = this.pic; if (!b || b.width !== w || b.height !== h) { b = this.pic = document.createElement('canvas'); b.width = w; b.height = h; b.q = b.getContext('2d'); b.q.imageSmoothingEnabled = false; }
    const p = b.q; p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha = 1; p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, w, h); p.setTransform(q.getTransform()); p.save(); try { fn(p); } finally { p.restore(); }
    q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.drawImage(b, 0, 0); q.drawImage(b, 0, 0); q.restore();
  },
  draw(layer, g, t, open) {
    for (const S of this.L.slice()) { if (S.F !== View.F || !S.K[layer]) continue; const T = this.T(S, t); if (T < -0.6) continue; const al = g.globalAlpha; try { if (open) this.own(g, q => S.K[layer](q, T, S)); else Lens.chunky(q => { q.save(); try { S.K[layer](q, T, S); } finally { q.restore(); } }); } catch (e) { this.fail(S, e); } g.globalAlpha = al; }
  },
  // its keys: they stand still wherever the camera goes, away from her face
  drawKeys(t, S) {
    const a = S.a, k = S.K.keys || [320, 118], bar = S.foes.some(u => !u.down && (KITS[u.kind].boss || KITS[u.kind].topBar || u.aso)), top = { x: k[0], y: bar ? Math.max(k[1], 90) : k[1] }, P = S.B; /* under a boss's health bar, not over it */ if (t - a.t0 < 2.4 + (a.read || 0)) uiText(a.move.name.toUpperCase(), top.x, top.y + 25, { color: HY.cream, edge: 'line', align: 'center', track: 1 });
    if (P.length) cueBox(top.x - P.length * 12 - 6, top.x + P.length * 12 + 6, top.y - 14, top.y + 27); qteDraw(t, a, P, { at: top, hop: true });
  },
};

// ---------------------------------------------------------------- put into the game
if (typeof View !== 'undefined' && typeof MageFx !== 'undefined' && typeof Fx !== 'undefined') {
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e.type === 'act' && So.has(e.act) && !So.of(e.act)) try { So.start(this, e.act); } catch (x) { console.error(x); So.K[e.act.id].bad = true; } return r; };
  const up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments); So.tick(this, t); return r; };
  const rs0 = View.reset; View.reset = function () { So.L = []; const r = rs0.apply(this, arguments); hook(); return r; };
  const ma0 = MageFx.act; MageFx.act = function (V, a) { if (So.has(a)) return; return ma0.apply(this, arguments); };
  const ml0 = MageFx.land; MageFx.land = function (V, e) { if (So.has(e.act)) { try { return So.land(V, e); } catch (x) { const S = So.of(e.act); if (S) So.fail(S, x); else console.error(x); } return; } return ml0.apply(this, arguments); };
  const mu0 = MageFx.drawUI; MageFx.drawUI = function (t) { const a = App.F && App.F.act, S = a && So.has(a) && So.of(a); if (!S) return mu0.apply(this, arguments); if (S.K.ult) return; So.drawKeys(t, S); };
  // (the ring that closes on a blow is for pressing on it: her hits land by themselves)
  if (typeof cueRing === 'function') { const cr = cueRing; cueRing = function () { if (So.has(App.F && App.F.act)) return; return cr.apply(this, arguments); }; }
  if (typeof TechniqueFx !== 'undefined') { const ta = TechniqueFx.act; if (ta) TechniqueFx.act = function (V, a) { if (So.has(a)) return; return ta.apply(this, arguments); }; }
  if (typeof CombatAccents !== 'undefined' && CombatAccents.land) { const cl = CombatAccents.land; CombatAccents.land = function (e) { if (So.has(e.act)) return; return cl.apply(this, arguments); }; }
  if (typeof Payoff !== 'undefined' && Payoff.on.mage) { const po = Payoff.on.mage; Payoff.on.mage = function (V, e) { if (So.has(e.act)) return; return po.apply(this, arguments); }; }
  // her body
  const lf = ART.mage.liftOf; ART.mage.liftOf = function (p, v, t, a) { const S = So.has(a) && So.of(a); if (!S) return lf ? lf.apply(this, arguments) : null; return So.body(S, p, v, t); };
  // the enemies' bodies
  const J = (t, u) => { for (let i = So.L.length - 1; i >= 0; i--) { const S = So.L[i]; if (S.J && S.F === View.F && (t == null || t < S.endT || (u && u.side !== 'hero' && t < S.endT + 0.34 && !(S.F.act && (S.F.act.actor === u || S.F.act.target === u))))) return S; } return null; }, JT = (S, t, i) => { if (t < S.endT) return So.T(S, t); const E = So.T(S, S.endT), G = S.J.L[i].seg, g = G[G.length - 1]; return E + (t - S.endT) * Math.max(1, g.k === 'go' ? (g.t1 - E) / 0.32 : 1); },          // (her move can be over before they've walked back to their place: they finish it, a little quicker)
    foe = (S, v) => (v.u && v.u.side !== 'hero' ? S.J.L.findIndex(L => L.u === v.u) : -1);
  // her turn can be over a moment before she's back in her place and standing up straight: she finishes it in the gap before the next one
  const resting = (v, t) => { const S = So.L[So.L.length - 1], F = View.F; if (!S || S.F !== F || S.me !== v.u || F.act || (F.over && F.over !== 'won') || v.u.down || S.K.bad || t < S.endT || t > S.endT + 0.38) return null; const T = So.T(S, t), A = So.list(S, 'act'), P = So.list(S, 'path'); return (A && A.length && T < A[A.length - 1][0]) || (P && P.length && T < P[P.length - 1][0]) ? S : null; };
  function hook() { const h0 = View.posHook; if (h0 && h0.so) return; const h = function (v, t) { const S = J(t, v.u); if (S) { const i = foe(S, v); if (i >= 0 && !S.J.L[i].own) { const o = S.J.at(i, JT(S, t, i)); return { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(o.up), flip: null }; } if (S.K.ally && v.u && v.u.side === 'hero' && v.u !== S.me && !v.u.down) { const o = S.K.ally(S, So.T(S, t), v); if (o) return { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(o.up || 0), flip: null }; } } return h0 ? h0.call(this, v, t) : null; }; if (h0) for (const k in h0) h[k] = h0[k]; h.so = true; View.posHook = h; } hook();
  const po = View.poseOf; View.poseOf = function (v, t) { const r = po.apply(this, arguments); if (r && r.p && v.u && v.u.kind === 'mage') { const Q = resting(v, t), w = Q && So.settle(Q, r.p, v, t); if (w) { r.dx = (r.dx || 0) + w.x; r.dy = (r.dy || 0) + w.y; } return r; } const S = J(t, v.u), i = S ? foe(S, v) : -1; if (i < 0 || !r || !r.p || S.J.L[i].own) return r; const o = S.J.at(i, JT(S, t, i)), L = S.J.L[i]; let roll = o.roll; if (v.fallT !== null && t >= v.fallT) roll *= 1 - smooth(clamp((t - v.fallT) / 0.25, 0, 1)); else r.dx = 0; /* (a fall of its own can go sideways) */ if (o.up > 0 && !v.art.floats) r.dy = 0; if (Math.abs(roll) > 0.5) r.p = Object.assign({}, r.p, { roll: (r.p.roll || 0) + Math.round(roll / 5) * 5, piv: L.piv }); return r; };
  const fk = View.flinchOf; View.flinchOf = function (v, t) { const S = J(t, v.u), i = S ? foe(S, v) : -1; if (i < 0 || S.J.L[i].own) return fk.apply(this, arguments); return v.art.hurt && !(v.fallT !== null && t >= v.fallT) ? (v.hit || (v.hit = { t0: -9, amp: 0, dir: 1, fl: 0 }), S.J.at(i, JT(S, t, i)).hurt) : 0; };
  const rc = View.recoilOf; View.recoilOf = function (v, t) { const S = J(t, v.u), i = S ? foe(S, v) : -1; return i >= 0 && !S.J.L[i].own ? null : rc.apply(this, arguments); };
  const ca = View.contactAt; View.contactAt = function (a) { const S = J(this.F && this.F.t), i = S && a && a.target ? S.J.L.findIndex(L => L.u === a.target) : -1; if (i < 0 || S.J.L[i].own) return ca.apply(this, arguments); const o = S.J.at(i, So.T(S, this.F.t)); return { x: o.x, y: o.cy }; };
  // the clock on a hit, the camera
  const r0 = View.rate0; if (r0) View.rate0 = function (t) { let k = r0.apply(this, arguments); for (const S of So.L) for (const e of S.stops) if (t >= e[0] && t < e[0] + STEP) k *= STEP / Math.max(STEP, e[1]); return k; };
  const cm = HeroFx.camera; HeroFx.camera = function (t, V, base = { x: AW / 2, y: AH / 2, z: 1 }) { const S = So.now(t); if (!S) return cm.apply(this, arguments); const c = So.cam(S, So.T(S, t), base); if (c && t > S.endT) { const b = cm.apply(this, arguments) || base, k = smooth(clamp((t - S.endT) / 0.34, 0, 1)); return { x: lerp(c.x, b.x, k), y: lerp(c.y, b.y, k), z: lerp(c.z, b.z, k) }; } return c || (S.K.cam ? null : cm.apply(this, arguments)); };          // (if her turn is over before it's back, it goes the rest of the way in the gap)
  // the layers
  const db = HeroFx.drawBack; HeroFx.drawBack = function (g, t) {
    const r = db.apply(this, arguments); for (const S of So.L) { const k = So.darkAt(S, So.T(S, t)); if (k > 0.01) { g.save(); g.globalAlpha = k; g.fillStyle = S.K.tint || '#0a0818'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); } } So.draw('back', g, t); return r;
  };
  const fd = Fx.drawFloor; Fx.drawFloor = function (q, t) { const r = fd.apply(this, arguments); So.draw('floor', q, t, true); for (const S of So.L) if (S.J && t < S.endT) S.J.each((i, L) => { if (L.own || L.v.alpha === 0) return; const o = S.J.at(i, So.T(S, t)); if (o.up > 8) callShadow(q, o.x, o.y, o.up); }); return r; };
  const dr = View.draw; View.draw = function (g, t) {
    const M = []; for (const S of So.L) if (S.F === this.F && S.K.mid) { const T = So.T(S, t); let L; try { L = So.list(S, 'mid'); } catch (e) { So.fail(S, e); continue; } for (const m of L || []) M.push({ F: this.F, so: true, t0: -1, t1: 1e9, y: () => (typeof m.y === 'function' ? m.y(T, S) : m.y), draw: q => { q.save(); try { m.draw(q, T, S); } catch (e) { So.fail(S, e); } finally { q.restore(); } } }); }
    for (const f of So.always) try { for (const m of f(this.F, t) || []) M.push({ F: this.F, so: true, t0: -1, t1: 1e9, y: () => m.y, draw: q => { q.save(); try { m.draw(q, t); } catch (e) { console.error(e); } finally { q.restore(); } } }); } catch (e) { console.error(e); }
    const dye = () => { for (const S of So.L) if (S.F === this.F && S.K.dye) try { for (const [op, al, f] of S.K.dye(So.T(S, t), S) || []) if (al > 0.01) Lens.chunky(q => f(q), op, Math.min(1, al)); } catch (e) { So.fail(S, e); } };
    if (!M.length) { const r = dr.apply(this, arguments); dye(); return r; } this.props = (this.props || []).filter(p => !p.so).concat(M); try { return dr.apply(this, arguments); } finally { this.props = this.props.filter(p => !p.so); dye(); }
  };
  const df = View.drawFx; View.drawFx = function (q, t) { const r = df.apply(this, arguments); So.draw('front', q, t, true); return r; };
  const dh = HeroFx.drawFlash; HeroFx.drawFlash = function (g, t) { const r = dh.apply(this, arguments); So.draw('over', g, t); return r; };
  const la = Light.at; Light.at = function (x) { const o = la.apply(this, arguments); if (View.F) for (const S of So.L) if (S.K.lit) { const n = S.K.lit(So.T(S, View.F.t), x, S); if (n) return Object.assign({}, o, n); } return o; };
  // what stands in front of everybody in this place, and its lamps, go dark with the rest of it
  const dimmed = f => function (g) { let k = 0; if (View.F) for (const S of So.L) k = Math.max(k, So.darkAt(S, So.T(S, View.F.t))); k = smooth(clamp((k - 0.4) / 0.4, 0, 1)); if (k <= 0) return f.apply(this, arguments); if (k >= 1) return; g.save(); g.globalAlpha *= 1 - k; try { return f.apply(this, arguments); } finally { g.restore(); } }; Stage.drawFront = dimmed(Stage.drawFront);
  // (the lamps set their own strength, so they're drawn here, as faint as the dark makes them; the lights of the spell itself stay)
  const gl = Light.glow; Light.glow = dimmed(function (g, extra) {
    let k = 0; if (View.F) for (const S of So.L) k = Math.max(k, So.darkAt(S, So.T(S, View.F.t))); k = 1 - smooth(clamp((k - 0.4) / 0.4, 0, 1)); if (k >= 0.99) return gl.apply(this, arguments);
    const L = Stage.lanterns, sun = Stage.sun; Stage.lanterns = []; Stage.sun = { x: -999, y: -999 }; try { gl.apply(this, arguments); } finally { Stage.lanterns = L; Stage.sun = sun; }
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; for (const l of L) for (const [r, c, a] of [[24, [255, 170, 80], 0.32], [8, [255, 210, 140], 0.3]]) { g.globalAlpha = a * k; g.drawImage(this.grad(c), l.x - r, l.y + 4 - r, r * 2, r * 2); } g.restore();
  });
}
// Nobody she's still hitting falls before her last hit: the rest of it played on over them, without a sound, and the big one landed on nobody (the called ultimates and the
// pair moves have always done this). They're left on 1 HP till then, so who dies is the same. Not Chain Spark, which goes on to the next one, and not whoever would get up again
if (typeof fightHurt === 'function' && typeof fightResolve === 'function') {
  const later = a => a.blows.some((b, i) => i > a.bi && b.input === 'auto');
  const fh = fightHurt; fightHurt = function (F, u, dmg) {
    const a = F.act; if (a && a.actor.side === 'hero' && So.K[a.id] && !a.move.hops && u.side === 'enemy' && !u.down && u.hp > 0 && dmg >= u.hp && (a.move.all || u === a.target) && later(a) && !(u.fx && u.fx.revive) && !u.slips && !KITS[u.kind].leans && !KITS[u.kind].stare && !(a.nobMine && a.nobMine.cut)) { (a.soHeld = a.soHeld || new Set()).add(u); a.finHold = true; return fh.call(this, F, u, u.hp - 1); }
    return fh.apply(this, arguments);
  };
  // (if she's stopped before she's done, they fall then)
  const fr = fightResolve; fightResolve = function (F, a) { const r = fr.apply(this, arguments); if (a.done && a.soHeld && (a.cut || a.actor.down)) { const L = [...a.soHeld]; a.soHeld = null; for (const u of L) if (!u.down) fh.call(this, F, u, u.hp); } return r; };
}
// The secret boss (js/foes/nobody-take.js) does your spell back at you with the old effects. Her new ones have none, so he does the one before it of the same kind, hit for hit
if (typeof NobTake !== 'undefined') { const OF = { thinIce: 'frostLance', cloudNine: 'stormLattice', closedBook: 'riptide' }, mk = NobTake.make; NobTake.make = function (V, a) {
  const S = mk.apply(this, arguments), m = MOVES[OF[S.act.id]]; if (!m) return S; const key = d => d.input !== 'auto', keys = m.blows.filter(key), hits = m.blows.filter(d => !key(d)); let k = 0, h = 0;
  S.act.blows = S.act.blows.filter(b => !key(b.def) || k < keys.length && ++k); k = 0; S.act.blows.forEach((b, i) => { b.i = i; b.def = Object.assign({}, key(b.def) ? keys[k++] : hits[Math.min(h++, hits.length - 1)]); b.input = b.key = b.def.input; }); S.act.id = OF[S.act.id]; S.act.move = m; return S;
}; }
