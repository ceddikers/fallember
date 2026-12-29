'use strict';
// SIMON'S, TESS'S AND CELESTIA'S OLDER MOVES, PLAYED AGAIN (2026-12-29, docs/plan/91-every-move-again-simon.md and the two after it). The rules of a move are where
// they always were: its presses, when each hit lands, what it does. This plays what's seen of it, on the normal stage with the normal interface.
// (Their endgame moves are films, on js/pairkit.js and js/plus/ash-end-kit.js. Ash and Sophie have kits of their own.) ?simon=old, ?tess=old, ?celestia=old: as it was.
//
//   PtK.add('tierce', {
//     back floor front over(q, T, S)         the layers: behind everybody, on the floor, in front of everybody, over the whole picture
//     mid: S => [{ y(T, S), draw(q, T, S) }] among the fighters, by how far down the stage it is (S.by(1): just in front of the enemy, S.by(-1): just behind)
//     ev: S => [[T, f], ...]                 once, at T: sounds and so on
//     hit(S, i, g, T, e)                     blow i has landed ('x' for the extra one). g: 1 clean, 0.7 good, 0 missed
//     cam: S => [[T, x, y, z, ease], ...]    the camera, from one to the next. [T] alone: where it always is. z '1.2': that much closer than it always is (it's close already in a move)
//     dark: S => [[T, 0 .. 1], ...]          how dark the place goes behind them (tint: its color)
//     slow: S => [[T0, T1, rate], ...]       the clock slowed between two times (not said: round the extra hit)
//     lit(T, x, S)                           the light on the fighters: { shade, rimL, rimR }
//     foes(S, J)                             what happens to the enemies' bodies (CallFoes, js/arena-call-kit.js). Nothing: they rock with the hits as they always do
//     act: S => [[T, pose, in, ease], ...]   how the fighter stands, if not as the move's own keys have it; path: S => [[T, x, y, ease, up], ...], roll: S => [[T, degrees, ease, piv], ...]
//     hold: seconds                          with act: how long after the last hit the move's own way home takes over again
//     hide(v, T, S)                          0 .. 1: how far gone somebody is who isn't in the shot (v.u)
//     stops: { i: seconds }                  how long the picture stands still on hit i
//     after: seconds                         how long what's left of it stays after the turn is over
//     quiet: [i, ...]                        blows with no sound of their own from the game
//     tag: true, run: (T, S) => 0 .. 1        it's the attack somebody swaps in with (js/plus/tagout.js); how much of them is running just now
//     oldLook: seconds                       everything up to that long before the extra hit is as it always was; only the extra hit is ours (js/plus/tess-lore.js)
//   });
// T is on the move's own clock: blow i lands at S.at[i], whatever the player did. While a string of keys is open the clock stands still at S.at[0], and S.held(t) says for
// how long. S.g[i]: how well blow i went (undefined: not yet), S.since(i, T): how long ago it landed (-1: not yet, or missed), S.x: when the extra hit lands, or 0,
// S.keys: how many of the string's are in, S.nk of how many. S.foe(): the enemy just now { x, y, cx, cy, h, v }. S.d: which way is forward, 1 or -1.
const PtK = {
  WHO: { duelist: 'simon', archer: 'tess', healer: 'celestia', mage: 'sophie' }, K: {}, L: [],
  always: [],          // (F, t) => [{ y, draw(q) }]: what a move leaves standing among the fighters between turns
  old(who) { return typeof location !== 'undefined' && new RegExp('[?&]' + this.WHO[who] + '=old').test(location.search); },
  add(id, K) { const m = MOVES[id], who = K.who || (m && m.who) || 'duelist'; if (this.old(who) && !K.fresh) return K; K.id = id; K.who = who; this.K[id] = K; return K; },
  calm: () => Settings.motion === 'reduced',
  has(a) { return !!(a && a.move && a.actor && this.K[a.id] && (!a.comeIn || this.K[a.id].tag) && !this.K[a.id].bad && this.K[a.id].who === a.actor.kind); },
  // is what's seen of it ours just now (fin: it's about the extra hit)
  mute(a, fin) { return this.has(a) && (!this.K[a.id].oldLook || !!fin); },
  mine(S, t) { const w = S.K.oldLook; return !w || !!(S.x && this.T(S, t == null ? S.V.F.t : t) >= S.x - w); },
  of(a) { if (!a) return null; for (let i = this.L.length - 1; i >= 0; i--) if (this.L[i].a === a) return this.L[i]; return null; },
  // the start of its clock: a string's stands still until it's answered
  base(S, t) { const a = S.a, b = a.blows[0]; if (a.str) return b.grade ? b.L - S.at[0] : Math.max(a.t0, t - S.at[0]); return a.t0 + (a.read || 0); },
  T(S, t) { return t - this.base(S, t); },
  now(t) { const S = this.L[this.L.length - 1]; if (!S || S.F !== View.F) return null; return View.F.act === S.a || (!View.F.act && t < S.endT + 0.02) ? S : null; },
  fail(S, e) { console.error('PtK ' + S.K.id + ': ' + (e && e.stack || e)); if (typeof window !== 'undefined' && window.__errs) window.__errs.push('PtK ' + S.K.id + ': ' + (e && e.message || e)); S.K.bad = true; this.L = this.L.filter(q => q !== S); },
  list(S, n) { if (S.cache.ver !== S.ver) S.cache = { ver: S.ver }; const c = S.cache; if (c[n] === undefined) { const f = S.K[n]; c[n] = f == null ? null : typeof f === 'function' ? f(S) : f; } return c[n]; },

  start(V, a) {
    const K = this.K[a.id], F = V.F, me = a.actor, D = typeof HERO_FIN !== 'undefined' && HERO_FIN[a.id];
    const S = { K, a, F, V, me, v: V.of(me), tgt: a.target, foes: F.living('enemy').filter(u => !u.off), party: F.living('hero'), x0: me.x, y0: me.y, at: a.move.song ? a.blows.map(b => b.L - a.t0 - (a.read || 0)) : a.blows.map(b => b.def.at), nn: a.blows.filter(b => b.def.answer).length, g: [], t: [], x: 0, ver: 0, cache: {}, done: new Set(), stops: [], glow: [], seed: ((F.n || 1) * 7 + Math.round(a.t0 * 10)) % 97 + 1, D: D && D.who === me.kind ? D : null, mem: {}, marks: a.target.marks || 0, gold: Math.min(a.target.marks || 0, a.target.gold || 0) };
    S.d = V.dirOf(me); S.n = a.blows.length; S.last = Math.max(...S.at); S.endT = Infinity; S.keys = 0; S.nk = a.str ? a.str.keys.length : 0; { const st = V.strikeAt(a); S.sx = st.x; S.sy = st.y; }
    S.since = (i, T) => (i === 'x' ? (S.x && T >= S.x ? T - S.x : -1) : S.g[i] > 0 ? T - S.t[i] : -1); S.held = t => (a.str ? Math.max(0, (a.blows[0].grade ? a.blows[0].L : t) - a.t0 - S.at[0]) : 0);
    S.foe = u => { u = u || a.target; const v = V.of(u) || {}, A = v.art || {}, x = v.x == null ? u.x : v.x, y = v.y == null ? u.y : v.y, h = Math.min(A.tall || 50, 130); return { u, v, x, y, cx: x, cy: y + (v.lift || 0) - (A.hitY || 25), h, up: -(v.lift || 0) }; };
    // the sword (or whatever they hold) as it's drawn just now: [[x, y] at the hand, [x, y] at the point]; and its point when blow i landed
    S.blade = () => { const v = S.v, A = v.art, p = v.p; if (!A.edge || !p) return [[v.x, v.y - 24], [v.x + S.d * 30, v.y - 24]]; const e = A.edge(p), f = v.flip ? -1 : 1, r = (p.roll || 0) * D2R, pv = p.piv || 20; return [e[0], e[e.length - 1]].map(c => { let x = c.x, y = c.y; if (r) { const X = x, Y = y + pv; x = X * Math.cos(r) - Y * Math.sin(r); y = X * Math.sin(r) + Y * Math.cos(r) - pv; } return [v.x + f * x, v.y + (v.lift || 0) + y]; }); };
    // somebody rocks once more, though no blow of the rules' lands just now (the cuts on them open); k how hard
    S.jolt = (k = 1, u = S.tgt, dir = S.d) => { const v = V.of(u); if (v && !u.down) v.hit = { t0: V.F.t, amp: 4.4 * k, dir, fl: 0.9 }; };
    S.tip = i => S.tips[i] || (S.tips[i] = S.blade()[1]); S.tips = {};
    S.by = k => () => S.tgt.y + k * 0.6; S.snd = (n, o, d = 0) => { if (SOUNDS[n]) Sfx.play(n, d, o); else console.warn('no sound: ' + n); }; S.shake = (amp, len = 0.3, dir = 0) => { if (!PtK.calm()) V.shake = { t0: V.F.t, amp, dir, len, down: !dir }; };
    S.light = (x, y, r, col, al = 0.3, life = 0.3) => V.lights.push({ x, y, r, col, a: al, t0: V.F.t, life }); S.stop = len => { if (!PtK.calm()) S.stops.push([V.F.t, len]); }; S.rim = (x, r, k, life) => S.glow.push({ x, r, k, life, t: V.F.t });
    this.L = this.L.filter(q => q.F === F).concat(S); if (this.L.length > 3) this.L.shift(); if (K.foes) { S.J = new CallFoes(S); K.foes(S, S.J); } if (K.start) K.start(S, V); return S;
  },
  tick(V, t) {
    for (const S of this.L.slice()) {
      if (S.F !== V.F) { this.L.splice(this.L.indexOf(S), 1); continue; } const T = this.T(S, t), a = S.a;
      try {
        if (a.str && a.str.i !== S.keys) { S.keys = a.str.i; if (S.K.key) S.K.key(S, S.keys - 1, V, t); }
        if (a.fin && !S.x) { S.x = a.fin.blow.L - this.base(S, t); S.ver++; if (S.J) { for (const L of S.J.L) L.seg.length = 1; S.K.foes(S, S.J); } }          // (what the extra hit does is known only now: said again from the start)
        if (S.F.act !== a && S.endT === Infinity) S.endT = Math.max(t, a.endT || t);
        const E = this.list(S, 'ev'); if (E) E.forEach((e, i) => { const id = i + (e[2] || ''); if (T >= e[0] && !S.done.has(id)) { S.done.add(id); if (T < e[0] + 0.4 && !(a.done && a.bi < a.blows.length && T > S.outAt)) e[1](S, T); } });
        if (a.done && S.outAt == null) S.outAt = a.lastL - this.base(S, t) + (a.cut || a.bi < a.blows.length ? 0.05 : S.K.hold == null ? 0.3 : S.K.hold);
        if (S.K.tick) S.K.tick(S, T, V, t);
      } catch (e) { this.fail(S, e); continue; }
      if (t > S.endT + Math.max(S.K.after || 0, S.J ? 0.4 : 0) + 0.05) this.L.splice(this.L.indexOf(S), 1);
    }
  },
  // a hit counts, is heard and has its number, and they rock with it. What it looks like is the move's own: none of the shared stars, sparks, flashes and lights
  land(V, e, go) {
    const a = e.act, S = this.of(a) || this.start(V, a), b = e.blow, i = b.fin ? 'x' : b.i, g = e.grade === 'clean' ? 1 : e.grade === 'good' ? 0.7 : 0, T = this.T(S, e.t), miss = !!e.evaded || g === 0;
    if (S.K.oldLook && i !== 'x') { S.g[i] = miss ? 0 : g; S.t[i] = T; go(); return; }
    if (i !== 'x') { S.g[i] = miss ? 0 : g; S.t[i] = T; } if (miss && i !== 'x' && S.J) { for (const L of S.J.L) L.seg.length = 1; S.K.foes(S, S.J); }          // (nobody is thrown about by what missed them)
    if (b.def.beat || e.evaded) { go(); if (S.K.hit) S.K.hit(S, i, S.g[i], T, e, V); return; }
    const n = Fx.list.length, l = V.lights.length, f = HeroFx.flashes.length, sh = V.shake, pn = V.punch, fin = a.fin, sp = Sfx.play, quiet = S.K.quiet && S.K.quiet.includes(i), v = V.of(e.unit || a.target), v2 = V.of(a.target); a.fin = null;
    try { if (quiet) Sfx.play = () => {}; go(); } finally {
      Sfx.play = sp; a.fin = fin; if (!e.finale) { Fx.list.length = Math.min(Fx.list.length, n); V.lights.length = Math.min(V.lights.length, l); HeroFx.flashes.length = Math.min(HeroFx.flashes.length, f); V.shake = sh; V.punch = pn; } for (const q of [v, v2]) if (q) q.flashT = -9;
      if (S.K.act) { V.warp = null; if (S.v) S.v.kick = null; } else if (V.warp && V.warp.act === a && S.K.stops && S.K.stops[i] != null && !e.finale) V.warp.hold = S.K.stops[i];
    }
    if (S.K.act && !e.finale) S.stop(S.K.stops && S.K.stops[i] != null ? S.K.stops[i] : 0.05 + 0.05 * blowWeight(b.def));
    if (S.K.hit) S.K.hit(S, i, S.g[i] == null ? 1 : S.g[i], T, e, V);
  },

  // ---------------------------------------------------------------- the body, when the move has a performance of its own
  EASE: { lin: u => u, in: u => u * u * u, in2: u => u * u, out: u => 1 - (1 - u) ** 3, out2: u => 1 - (1 - u) ** 2, io: u => smooth(u), back: u => { const c = 1.9, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; }, cut: u => (u >= 1 ? 1 : 0) },
  ease(L, T, k = 1) { if (!L || !L.length) return 0; if (T <= L[0][0]) return L[0][k]; for (let i = 1; i < L.length; i++) if (T < L[i][0]) return lerp(L[i - 1][k], L[i][k], (this.EASE[L[i][k + 1]] || this.EASE.lin)((T - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][k]; },
  poseAt(S, T, p0) {
    const L = this.list(S, 'act'), A = S.v.art; if (!L || !L.length) return null; const K = L.k || (L.k = L.map(k => ({ t: k[0], pose: k[1], in: k[2] == null ? 0.12 : k[2], ease: k[3] }))); if (!K.move) K.move = S.a.move; if (T < K[0].t - K[0].in) return null;
    if (!S.from) S.from = Object.assign({}, p0); const p = Object.assign({}, poseAt(K, A.poses, A.rest || 'idle', T)); if (T < K[0].t) return poseMix(S.from, A.poses[K[0].pose], smooth((T - K[0].t + K[0].in) / K[0].in)); return p;
  },
  // where they are, and how they stand: ours, and at the end the move's own again (its way home, his mask, the jump back)
  body(S, p, v, t) {
    if (!S.K.act && !S.K.path && !S.K.roll) return null; const T = this.T(S, t), V = S.V, w = S.outAt == null ? 1 : 1 - smooth(clamp((T - S.outAt) / 0.2, 0, 1)); if (w <= 0) return null; let q; try { q = this.poseAt(S, T, p); } catch (e) { this.fail(S, e); return null; }
    const P = this.list(S, 'path'), o = P ? Duo.walk(P, T) : null; if (q) { const m = w < 1 ? poseMix(p, q, w) : q, adv = p.adv || 0, bk = p.bk || 0; for (const n in m) if (n !== 'adv' && n !== 'bk') p[n] = m[n]; p.adv = o ? adv * (1 - w) : lerp(adv, q.adv || 0, w); p.bk = o ? bk * (1 - w) : lerp(bk, q.bk || 0, w); } else if (o) { p.adv = (p.adv || 0) * (1 - w); p.bk = (p.bk || 0) * (1 - w); }
    const R = this.list(S, 'roll'); if (R) { const a = this.ease(R, T) * w; if (Math.abs(a % 360) > 1) { p.roll = (p.roll || 0) + a; p.piv = R[0][3] || 24; } }
    if (!o) return null; if (o.flip != null) p.fl = o.flip ? 1 : 0; p.dz = Math.round((S.y0 - o.y) * w); return { x: Math.round((o.x - S.x0) * w), y: -Math.round(o.up * w) };
  },

  // ---------------------------------------------------------------- the camera, the dark, the layers
  cam(S, T, b) {
    const L = this.list(S, 'cam'); if (!L || !L.length || this.calm()) return null; const pt = q => (q.length < 3 ? b : { x: q[1] == null ? b.x : q[1], y: q[2] == null ? b.y : q[2], z: typeof q[3] === 'string' ? b.z * +q[3] : q[3] }); if (T <= L[0][0]) return pt(L[0]); let i = 0; while (i + 1 < L.length && L[i + 1][0] <= T) i++; const A = pt(L[i]); if (i + 1 >= L.length) return A; const n = L[i + 1], B = pt(n), k = (this.EASE[n[4]] || smooth)(clamp((T - L[i][0]) / Math.max(0.001, n[0] - L[i][0]), 0, 1)); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k) };
  },
  darkAt(S, T, t) { const L = this.list(S, 'dark'); if (!L) return 0; let k = 0, i = 0; if (T <= L[0][0]) k = L[0][1]; else { while (i + 1 < L.length && L[i + 1][0] <= T) i++; k = i + 1 >= L.length ? L[i][1] : lerp(L[i][1], L[i + 1][1], smooth((T - L[i][0]) / (L[i + 1][0] - L[i][0]))); } const a = S.a; return a.cut || a.hopBack ? k * (1 - smooth(clamp((T - (S.outAt || 0)) / 0.3, 0, 1))) : k; },
  draw(layer, g, t, raw) {
    for (const S of this.L.slice()) { if (S.F !== View.F || !S.K[layer]) continue; const T = this.T(S, t); const al = g.globalAlpha; try { if (raw) S.K[layer](g, T, S); else Lens.chunky(q => { q.save(); try { S.K[layer](q, T, S); } finally { q.restore(); } }); } catch (e) { this.fail(S, e); } g.globalAlpha = al; }
  },
};

// ---------------------------------------------------------------- put into the game
if (typeof View !== 'undefined' && typeof PartyFx !== 'undefined' && typeof Fx !== 'undefined') {
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e.type === 'act' && PtK.has(e.act) && !PtK.of(e.act)) try { PtK.start(this, e.act); } catch (x) { console.error(x); PtK.K[e.act.id].bad = true; } return r; };
  const up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments); PtK.tick(this, t); return r; };
  const rs0 = View.reset; View.reset = function () { PtK.L = []; const r = rs0.apply(this, arguments); hook(); return r; };
  const hl0 = View.heroLands; View.heroLands = function (e) { if (!PtK.has(e.act)) return hl0.apply(this, arguments); let r; try { PtK.land(this, e, () => { r = hl0.call(this, e); }); } catch (x) { const S = PtK.of(e.act); if (S) PtK.fail(S, x); else console.error(x); } return r; };
  // the old effects of these moves: only his mask, and what a song sounds like, are left of them
  const pa = PartyFx.act; PartyFx.act = function (V, a, ...r) { if (!PtK.mute(a) || PtK.K[a.id].oldAct) return pa.apply(this, arguments); const q = Object.create(a, { id: { value: '' }, blows: { value: PtK.K[a.id].song ? a.blows : [] }, str: { value: null }, move: { value: Object.assign({}, { name: a.move.name, who: a.move.who }) } }); return pa.call(this, V, q, ...r); };
  for (const n of ['land', 'beat', 'spendSet', 'whirl', 'curtainCall', 'ally']) { const f = PartyFx[n]; if (f) PartyFx[n] = function (V, a) { const m = n === 'spendSet' || n === 'curtainCall' ? a : n === 'whirl' ? (View.F && View.F.act) : a && a.act; if (PtK.mute(m, a && a.blow && a.blow.fin) && !(PtK.K[m.id].keep || []).includes(n)) { if (n === 'beat' && a.blow) { const g = a.grade; Sfx.play(g === 'clean' ? 'hitClean' : g === 'good' ? 'hitGood' : 'hitMiss'); V.readout.push({ i: a.blow.i, d: a.d, grade: g, what: 'note' }); if (V.readout.length > 3) V.readout.shift(); } return; } return f.apply(this, arguments); }; }
  const ld = HeroFx.land; HeroFx.land = function (V, e) { if (!PtK.mute(e.act, e.blow && e.blow.fin)) return ld.apply(this, arguments); const U = this.ult; if (U && U.a === e.act && U.tally) U.tally(e); };
  for (const who in PtK.WHO) if (typeof Payoff !== 'undefined' && Payoff.on[who]) { const f = Payoff.on[who]; Payoff.on[who] = function (V, e) { if (PtK.mute(e.act, e.blow && e.blow.fin)) return; return f.apply(this, arguments); }; }
  for (const n of ['slash', 'star', 'cut', 'burst']) { const f = Fx[n]; if (f) Fx[n] = function () { const a = View.F && View.F.act; if (a && PtK.mute(a, a.fin && a.fin.blow && View.F.t >= a.fin.blow.L - 0.02) && !PtK.K[a.id].oldAct) return; return f.apply(this, arguments); }; }
  for (const who in PtK.WHO) { const A = ART[(KITS[who] || {}).art || who]; if (!A) continue; const lf = A.liftOf; A.liftOf = function (p, v, t, a) { const S = PtK.has(a) && PtK.of(a), o = S && PtK.body(S, p, v, t); return o || (lf ? lf.apply(this, arguments) : null); }; }
  // the enemies' bodies, for a move that says what happens to them
  // (2026-12-29: the turn can be over before they're all the way back. They go the rest of the way, HOME seconds, instead of being there from one picture to the next. Who has fallen stays where they fell)
  const HOME = 0.34, dead = u => u.down || (View.of(u) || {}).fallT != null, still = (S, t, v) => t == null || t < S.endT || !!v && (dead(v.u) || t < S.endT + HOME) && !(S.F.act && S.F.act.actor === v.u);
  const AT = (S, i, t) => { const L = S.J.L[i], o = S.J.at(i, PtK.T(S, t)); if (t <= S.endT || dead(L.u)) return o; const k = smooth(clamp((t - S.endT) / HOME, 0, 1)); return Object.assign({}, o, { x: lerp(o.x, L.x, k), y: lerp(o.y, L.y, k), up: (o.up || 0) * (1 - k), roll: lerp(o.roll || 0, Math.round((o.roll || 0) / 360) * 360, k), hurt: (o.hurt || 0) * (1 - k) }); };
  const J = (t, v) => { for (let i = PtK.L.length - 1; i >= 0; i--) { const S = PtK.L[i]; if (S.J && S.F === View.F && still(S, t, v) && PtK.mine(S, t)) return S; } return null; }, foe = (S, v) => (v.u && v.u.side !== 'hero' ? S.J.L.findIndex(L => L.u === v.u) : -1);
  function hook() { const h0 = View.posHook; if (h0 && h0.pk) return; const h = function (v, t) { const S = J(t, v); if (S) { const i = foe(S, v); if (i >= 0 && !S.J.L[i].own) { const o = AT(S, i, t); return { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(o.up), flip: null }; } } return h0 ? h0.call(this, v, t) : null; }; if (h0) for (const k in h0) h[k] = h0[k]; h.pk = true; View.posHook = h; } hook();
  const po = View.poseOf; View.poseOf = function (v, t) { const r = po.apply(this, arguments), S = J(t, v), i = S ? foe(S, v) : -1; if (i < 0 || !r || !r.p || S.J.L[i].own) return r; const o = AT(S, i, t), L = S.J.L[i]; let roll = o.roll; if (v.fallT !== null && t >= v.fallT) roll *= 1 - smooth(clamp((t - v.fallT) / 0.25, 0, 1)); r.dx = 0; if (o.up > 0 && !v.art.floats) r.dy = 0; if (Math.abs(roll) > 0.5) r.p = Object.assign({}, r.p, { roll: (r.p.roll || 0) + Math.round(roll / 5) * 5, piv: L.piv }); return r; };
  const fk = View.flinchOf; View.flinchOf = function (v, t) { const S = J(t, v), i = S ? foe(S, v) : -1; if (i < 0 || S.J.L[i].own) return fk.apply(this, arguments); return v.art.hurt && !(v.fallT !== null && t >= v.fallT) ? (v.hit || (v.hit = { t0: -9, amp: 0, dir: 1, fl: 0 }), AT(S, i, t).hurt) : 0; };
  const rc = View.recoilOf; View.recoilOf = function (v, t) { const S = J(t, v), i = S ? foe(S, v) : -1; return i >= 0 && !S.J.L[i].own ? null : rc.apply(this, arguments); };
  const ca = View.contactAt; View.contactAt = function (a) { const S = J(this.F && this.F.t), i = S && a && a.target ? S.J.L.findIndex(L => L.u === a.target) : -1; if (i < 0 || S.J.L[i].own) return ca.apply(this, arguments); const o = S.J.at(i, PtK.T(S, this.F.t)); return { x: o.x, y: o.cy }; };
  // the clock: it stands still on a hit, and goes slowly where the move says so
  const r0 = View.rate0; if (r0) View.rate0 = function (t) { let k = r0.apply(this, arguments); for (const S of PtK.L) { for (const e of S.stops) if (t >= e[0] && t < e[0] + STEP) k *= STEP / Math.max(STEP, e[1]); if ((S.K.slow || S.x) && !PtK.calm() && S.F.act === S.a) { const T = PtK.T(S, t); for (const e of S.K.slow ? PtK.list(S, 'slow') || [] : [[S.x - 0.12, S.x + 0.24, 0.36]]) if (T >= e[0] && T < e[1]) { const n = Math.min(1, (T - e[0]) / 0.05, (e[1] - T) / 0.05 + 0.25); k *= lerp(1, e[2], clamp(n, 0, 1)); } } } return k; };
  const cm = HeroFx.camera; HeroFx.camera = function (t, V, base = { x: AW / 2, y: AH / 2, z: 1 }) { const S = PtK.now(t); if (!S || !S.K.cam) return cm.apply(this, arguments); if (S.K.oldLook) { const c = cm.apply(this, arguments); return PtK.mine(S, t) ? PtK.cam(S, PtK.T(S, t), c || base) || c : c; } return PtK.cam(S, PtK.T(S, t), base); };
  const all = () => Math.max(0, ...PtK.L.map(S => (View.F && S.F === View.F ? PtK.darkAt(S, PtK.T(S, View.F.t)) : 0)));
  const db = HeroFx.drawBack; HeroFx.drawBack = function (g, t) { const r = db.apply(this, arguments); for (const S of PtK.L) { const k = PtK.darkAt(S, PtK.T(S, t)); if (k > 0.01) { g.save(); g.globalAlpha = k; g.fillStyle = S.K.tint || '#0b0716'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); } } PtK.draw('back', g, t); return r; };
  const fd = Fx.drawFloor; Fx.drawFloor = function (q, t) { const r = fd.apply(this, arguments); PtK.draw('floor', q, t); for (const S of PtK.L) if (S.J && PtK.mine(S, t)) S.J.each((i, L) => { if (L.own || L.v.alpha === 0 || !still(S, t, L.v)) return; const o = AT(S, i, t); if (o.up > 8) callShadow(q, o.x, o.y, o.up); }); return r; };
  const dr = View.draw; View.draw = function (g, t) {
    const M = []; for (const S of PtK.L) if (S.F === this.F && S.K.mid) { const T = PtK.T(S, t); let L; try { L = PtK.list(S, 'mid'); } catch (e) { PtK.fail(S, e); continue; } for (const m of L || []) M.push({ F: this.F, pk: true, t0: -1, t1: 1e9, y: () => (typeof m.y === 'function' ? m.y(T, S) : m.y), draw: q => { q.save(); try { m.draw(q, T, S); } catch (e) { PtK.fail(S, e); } finally { q.restore(); } } }); }
    for (const f of PtK.always) try { for (const m of f(this.F, t) || []) M.push({ F: this.F, pk: true, t0: -1, t1: 1e9, y: () => m.y, draw: q => { q.save(); try { m.draw(q, t); } catch (e) { console.error(e); } finally { q.restore(); } } }); } catch (e) { console.error(e); }
    if (!M.length) return dr.apply(this, arguments); this.props = (this.props || []).filter(p => !p.pk).concat(M); try { return dr.apply(this, arguments); } finally { this.props = this.props.filter(p => !p.pk); }
  };
  const df = View.drawFx; View.drawFx = function (q, t) { const r = df.apply(this, arguments); PtK.draw('front', q, t); return r; };
  const dh = HeroFx.drawFlash; HeroFx.drawFlash = function (g, t) { const r = dh.apply(this, arguments); PtK.draw('over', g, t); return r; };
  // whoever isn't in the shot: hide(v, T, S), 0 .. 1 how far gone they are
  const fo = View.fadeOf; View.fadeOf = function (v, t) { let k = fo ? fo.apply(this, arguments) : 1; for (const S of PtK.L) if (S.K.hide && S.F === this.F && t < S.endT + 0.02) { let h = 0; try { h = S.K.hide(v, PtK.T(S, t), S) || 0; } catch (e) { PtK.fail(S, e); return k; } k *= 1 - clamp(h, 0, 1); } return k; };
  const la = Light.at; Light.at = function (x) {
    let o = la.apply(this, arguments); const F = View.F; if (!F) return o; for (const S of PtK.L) if (S.F === F) { const T = PtK.T(S, F.t); if (S.K.lit) { const n = S.K.lit(T, x, S); if (n) o = Object.assign({}, o, n); } for (const l of S.glow) { const dt = F.t - l.t, k = dt < 0 || dt >= l.life ? 0 : l.k * (1 - dt / l.life) * clamp(1 - Math.abs(l.x - x) / l.r, 0, 1); if (k > 0.02) { const d = l.x - x, m = clamp(1 - Math.abs(d) / 24, 0, 1); o = Object.assign({}, o, { rimL: Math.min(1.1, (o.rimL || 0) + k * (d < 0 ? 1 : m)), rimR: Math.min(1.1, (o.rimR || 0) + k * (d >= 0 ? 1 : m)) }); } } } return o;
  };
  const dim = f => function (g) { const k = smooth(clamp((all() - 0.4) / 0.4, 0, 1)); if (k <= 0) return f.apply(this, arguments); if (k >= 1) return; g.save(); g.globalAlpha *= 1 - k; try { return f.apply(this, arguments); } finally { g.restore(); } }; Stage.drawFront = dim(Stage.drawFront);
  const gl = Light.glow; Light.glow = function () { const k = smooth(clamp((all() - 0.4) / 0.4, 0, 1)); if (k <= 0) return gl.apply(this, arguments); const L = Stage.lanterns, sun = Stage.sun; if (k > 0.5) { Stage.lanterns = []; Stage.sun = { x: -999, y: -999 }; } try { return gl.apply(this, arguments); } finally { Stage.lanterns = L; Stage.sun = sun; } };
}
