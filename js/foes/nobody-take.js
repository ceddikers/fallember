'use strict';
// THE SECRET BOSS DOES YOUR MOVE (plan 51, from form 2). Kit: nobTake in nobody-moves.js. Loads last, after every one of the party's effects files.
//
// None of the party's moves is coded again here. A stand-in for the fighter he took it from (never drawn) does the move for real, every press perfect,
// in a space that is the stage the other way round: the stand-in is where the fighter being hit is, and aims at where he is. Everything the move
// throws off there (Fx, lights, sounds, the light in her hands) is marked with that space (e.mir) and drawn flipped, so on the screen it comes from him.
// C: the mirror. A point x over there is C - x on the stage.
const NobTake = {
  now: null,
  // the stand-in and what it needs of the view: the view itself, with another act, its own lights, and no numbers (his hits bring their own)
  make(V, a) {
    const T = a.take, B = a.actor, U = a.target, C = Math.round(B.x + U.x), src = V.F.units.concat(V.F.bench || []).find(u => u.kind === T.kind) || U;
    const G = Object.assign(Object.create(src), { x: C - B.x, y: B.y - (T.how === 'arrow' ? 9 : 0), id: 'nobG', side: 'hero', heat: 0, echoes: [], down: false }), E = Object.assign(Object.create(U), { x: C - U.x, y: U.y, id: 'nobE', side: 'enemy', down: false, marks: 0, gold: 0 });
    const gv = Object.assign(V.mkVis(G), { x: G.x, y: G.y }), ev = Object.assign(V.mkVis(E), { x: E.x, y: E.y });
    const act = { id: T.id, move: T.move, actor: G, target: E, want: E, t0: T.t0, bi: 0, cut: false, done: false, endT: Infinity, lastL: T.t0, echo: null, echoes: null, fired: new Set(),
      blows: T.bl.map(q => ({ def: q.def, i: q.i, L: q.L, input: q.def.input, key: q.def.input, grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt: E })) };
    const gF = Object.create(V.F); gF.act = act; gF.units = [G, E]; gF.living = side => (side === 'enemy' ? [E] : [G]);
    const W = Object.create(V); Object.assign(W, { F: gF, vis: [gv, ev], readout: [], nums: [], of: u => (u === G ? gv : u === E ? ev : V.of(u)), num: () => ({}),
      lights: Object.assign([], { push: l => V.lights.push(l.follow ? Object.assign({}, l, { follow: l.follow === gv ? V.of(B) : V.of(U) }) : Object.assign({}, l, { x: C - l.x })) }) });
    W.shake = W.punch = W.warp = null; return { a, C, W, act, gv, G, E, tw: -1 };
  },
  // what is made while this runs belongs to the space over there
  within(S, f) {
    const add = Fx.add; Fx.add = function (o) { const e = add.call(this, o); e.mir = S.C; return e; }; S.W.shake = null;
    try { f(); } catch (err) { if (!this.err) { this.err = true; this.msg = err.stack; console.error('nobTake ' + S.act.id, err); } } finally { Fx.add = add; }
    const k = S.W.shake; if (k) View.shake = Object.assign({}, k, { dir: -(k.dir || 1) });
  },
  pose(S, t) { const A = S.gv.art, p = poseAt(actionKeys(S.act), A.poses, A.rest, t), st = S.W.strikeAt(S.act); S.gv.p = p; S.gv.x = lerp(S.G.x, st.x, p.adv || 0); S.gv.y = lerp(S.G.y, st.y, p.adv || 0); return p; },
  step(V, t) {
    const a = V.F.act; if (!a || !a.take) { const S = this.now; if (S && !S.act.done) { S.act.done = true; S.act.lastL = t; } return; }
    let S = this.now; if (!S || S.a !== a) S = this.now = this.make(V, a); const A = S.act; this.pose(S, t);
    const due = (key, at) => { if (t + 0.06 < at || A.fired.has(key)) return false; A.fired.add(key); return true; };
    this.within(S, () => {
      for (const b of A.blows) {
        if (b.def.sfx && due(b.i + 'w', b.L + (b.def.wind || 0))) Sfx.wind(b.def.sfx, b.L + (b.def.wind || 0) - t, b.def.mote);
        if (b.input === 'hold' && b.holdT === null && t >= b.L + (b.def.wind || -0.5)) b.holdT = b.L + (b.def.wind || -0.5);
        if (b.grade || t < b.L) continue;
        b.grade = 'clean'; b.d = 0; b.pressT = b.at = b.L; A.bi = b.i + 1; A.lastL = b.L; if (A.bi >= A.blows.length) { A.done = true; A.endT = b.L + (A.move.end || 0.5); }
        const e = { type: 'land', act: A, blow: b, grade: 'clean', dmg: 0, counter: 0, d: 0, t: b.L, splash: null, heals: null };
        if (MageFx.caster(S.G)) MageFx.land(S.W, e); else S.W.heroLands(e);
      }
      // his bow is the wind itself: every arrow she would draw is there on his palm before it goes, whatever her own bow did with it
      if (a.take.how === 'arrow') for (const b of A.blows) { const d = b.def, w = d.wind || 0; if (d.input !== 'hold' || w > -0.2 || d.arrow && !d.rain || !due('nobDraw' + b.i, b.L + w)) continue;
        Fx.kind('aDraw', { dir: 1, len: 18, T: PFX.archer, t0: b.L + w, life: -w - 0.02, at: () => { const q = PartyFx.at(S.W, S.G); return { x: S.G.x + 14, y: Math.max(q.y, S.G.y - 28) }; } }); }
      const st = S.W.strikeAt(A); HeroFx.act(S.W, A, t, due, 1, st); MageFx.act(S.W, A, t, due, 1);
    });
  },
  // his body, doing it: the sword in his hand goes where theirs goes
  body(v, p, t, a) {
    const S = this.now, T = a.take; if (!S || S.a !== a || T.how !== 'blade' || !S.gv.art.edge) return; p.rp = T.kind === 'duelist' ? 1 : 0; p.st = t;
    const s = t - a.t0; for (const [at, id] of [[0.2, 'nobCloth'], [0.5, 'nobPull'], [0.78, 'nobCloth']]) if (s >= at && !(T.sd || (T.sd = {}))[id + at]) { T.sd[id + at] = true; Sfx.play(id); if (id === 'nobCloth' && at > 0.5) { const d = v.flip ? -1 : 1; Fx.kind('nobDrops', { x: v.x + d * 20, y: v.y - 22, dx: d * 50, n: 7, pow: 0.8, floorY: v.y, t0: t, life: 0.5 }); } }
    // from the draw into the move and out of it again, never a jump: w, how much of this is theirs
    const w = smooth(clamp((t - T.t0 + 0.02) / 0.16, 0, 1)) * (a.done ? 1 - smooth(clamp((t - T.bl[T.bl.length - 1].L - 0.12) / 0.16, 0, 1)) : 1); if (w <= 0) return;
    const E = S.gv.art.edge(this.pose(S, t)), g = E[0], k = E[E.length - 1], mx = (c, b) => { p[c] = lerp(p[c], b, w); }; mx('tx', k.x - g.x + p.sx); mx('ty', k.y - g.y + p.sy); mx('rHx', g.x); mx('rHy', g.y - 7 - p.drop); mx('pk', 0); mx('ct', 0); if (w > 0.5) p.sw = 1;
  },
  // how he stands for each of their poses: their feet and their lean, at his size, the other hand still in its pocket
  poses(kind) {
    const A = ART[artOf(kind)], P = NOB_POSES; if (!A || P['g_' + kind + '_' + A.rest]) return;
    for (const n in A.poses) { const q = A.poses[n], f = (a, b, d) => (typeof q[a] === 'number' ? q[a] : typeof q[b] === 'number' ? q[b] : d); P['g_' + kind + '_' + n] = Object.assign({}, NOB_BASE, { adv: q.adv || 0, air: q.air || 0, fl: 1 - (q.fl || 0), pk: 0, gl: 1, sw: 1,
      ff: clamp(f('ff', 'fx', 5) * 1.1, -14, 17), fb: clamp(f('fb', 'bx', -4) * 1.1, -17, 14), ffy: Math.max(0, f('ffy', 'fy', 0)), fby: Math.max(0, f('fby', 'by', 0)), drop: clamp(f('drop', 'crouch', 0), 0, 7) * 0.9, rt: clamp((q.lean || 0) * 3, -25, 30), tip: -clamp((q.lean || 0) * 2, -10, 16), ey: 0, cl: 0.25 + 0.5 * clamp(q.cape || 0, 0, 1), tx: 10, ty: 2 }); }
  },
};
// HIS MARK ON IT. Whatever he took is drawn on a sheet of its own first, so the shine can get into it: a black edge with his colours sliding along it,
// a thin one at the first hit and thicker with each, and after the last the black runs through the whole thing, from his side to yours, as it dies.
const NobShine = {
  A: null, B: null, K: null, cols: ['#58e8b4', '#f080c8', '#6a8cf8'],
  sheet(n, q) { let c = this[n]; const w = q.canvas.width, h = q.canvas.height; if (!c || c.canvas.width !== w || c.canvas.height !== h) { const k = document.createElement('canvas'); k.width = w; k.height = h; c = this[n] = k.getContext('2d'); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); return c; },
  // the shape of what's on the sheet, filled: plain black, or black with slanted bands of the three colours moving across it
  shape(q, A, t, bands) {
    const B = this.sheet('B', q), w = B.canvas.width, h = B.canvas.height; B.drawImage(A.canvas, 0, 0); B.globalCompositeOperation = 'source-in'; B.fillStyle = '#07060c'; B.fillRect(0, 0, w, h); if (!bands) return B;
    B.globalCompositeOperation = 'source-atop'; const P = bands, s = Math.floor(t * 26) % (P * 3);
    for (let y = 0; y < h; y += 2) { const x0 = -P * 6 + s + (y >> 1) + Math.round((bands > 10 ? 9 : 3) * Math.sin(y * 0.11 + t * 3) + (bands > 10 ? 4 * Math.sin(y * 0.31 - t * 2) : 0)); for (let j = 0, x = x0 - (Math.ceil((x0 + P * 3) / (P * 3)) - 1) * P * 3 - P * 3; x < w; x += P, j++) { B.fillStyle = this.cols[j % 3]; B.fillRect(x, y, bands > 10 ? 2 : P - 2, 2); } } return B;
  },
  over(q, t, C, f) {
    const S = NobTake.now, T = S && S.C === C ? S.a.take : null, A = this.sheet('A', q); A.setTransform(q.getTransform()); A.translate(C, 0); A.scale(-1, 1); f(A);
    const H = T ? T.bl.filter(b => b.j >= 0) : [], done = H.filter(b => t >= b.L - 0.04).length, end = H.length ? H[H.length - 1].L : t - 9, u = clamp((t - end - (T ? NOB_SASS[T.how].turn : 0.1)) / 0.24, 0, 1), n = u >= 1 ? -1 : u > 0.5 ? 0 : u > 0 ? 1 : done >= H.length ? 3 : done ? 2 : 1;
    q.save(); q.setTransform(1, 0, 0, 1, 0, 0);
    const put = (c, r) => { for (let i = 0, k = r > 3 ? 20 : r > 1 ? 12 : 8; i < k; i++) { const a = i / k * TAU; q.drawImage(c.canvas, Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)); } };
    // (only round what has some body to it: the shape is worn down first, so a lone spark gets no edge. The colour is the outermost line, black inside it)
    const K = this.sheet('K', q); K.drawImage(A.canvas, 0, 0); K.globalCompositeOperation = 'destination-in'; for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) K.drawImage(A.canvas, x, y);
    put(this.shape(q, K, t, 9), n + 3); put(this.shape(q, K, t, 0), n + 2); q.drawImage(A.canvas, 0, 0);
    // the last of it: gone over to him
    if (u > 0) { const B = this.shape(q, A, t, 17), w = B.canvas.width, X = T ? [S.a.actor.x + 40, S.a.target.x - 70] : [w, 0], o = q.canvas === A.canvas ? 0 : LPAD / APX, x = u >= 1 ? 0 : lerp(X[0], X[1], u) + o;
      for (let y = 0; y < B.canvas.height; y += 3) { const e = Math.max(0, Math.round(x + (u >= 1 ? 0 : 7 * Math.sin(y * 0.35) + 4 * Math.sin(y * 0.9 + 2)))); if (e < w) { q.drawImage(B.canvas, e, y, w - e, 3, e, y, w - e, 3); q.globalAlpha = 0.24; q.drawImage(A.canvas, e, y, w - e, 3, e, y, w - e, 3); q.globalAlpha = 1; } } }
    q.restore();
  },
};
// the black coming off him: drops; and, as the blade goes home in the coat, the cuts he made opening once more as thin black lines
Object.assign(FX_KINDS, {
  nobLines(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) { const s = dt - i * 0.05; if (s < 0 || s > 0.3) continue; const k = easeOut(clamp(s / 0.07, 0, 1)), o = clamp((s - 0.14) / 0.16, 0, 1), a = e.angs[i] * D2R, L = 25 + 5 * hash2(i, e.seed, 4), c = Math.cos(a), y = Math.sin(a), oy = (i - (e.n - 1) / 2) * 5;
      for (let j = -L + 2 * L * o; j < -L + 2 * L * k; j++) { const X = Math.round(e.x + c * j), Y = Math.round(e.y + oy + y * j), th = Math.abs(j) < L * 0.5 ? 2 : 1; q.fillStyle = '#07060c'; q.fillRect(X, Y, 1, th); fxPx(q, X, Y - 1, NobShine.cols[(i + Math.floor((j + L) / 9)) % 3]); } }
  },
  nobDrops(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) { const a = hash2(i, e.seed, 1) * TAU, v = (14 + 46 * hash2(i, e.seed, 2)) * (e.pow || 1), x = e.x + (Math.cos(a) * v + (e.dx || 0)) * dt, y = Math.min(e.floorY, e.y + (Math.sin(a) * v - 26) * dt + 150 * dt * dt), flat = y >= e.floorY, g = u < 0.6 ? 2 : 1; if (flat && u > 0.7 + 0.3 * hash2(i, e.seed, 3)) continue;
      q.fillStyle = '#07060c'; q.fillRect(Math.round(x) - 1, Math.round(y) - (flat ? 0 : 1), g + (flat ? 3 : 1), flat ? 1 : g + 1); fxPx(q, Math.round(x), Math.round(y) - (flat ? 0 : 1), NobShine.cols[(i + Math.floor(dt * 8)) % 3]); }
  },
});
// HOW HE LEAVES IT. Not a word (the user: "less dialogue but more cool"), and his eyes shut. turn: when the black takes your effect, from the last hit: on
// the snap, on the fist. Block every hit of it perfectly and you get the one thing he says
const NOB_SASS = {
  // one flick, the point finds the coat by itself, and home. On the click the cuts open again
  blade: { turn: 0.1, tail: [[0.3, 'tkFlk', 0.16, 'out'], [0.4, 'tkFlk', 0], [0.6, 'tkPullT', 0.2], [0.66, 'tkPullT', 0], [0.8, 'tkInT', 0.14, 'in'], [0.86, 'tkClick', 0.06], [1.12, 'tkClick', 0], [1.42, 'mnOut', 0.3], [1.6, 'idle', 0.18]],
    go(V, v, t, d, a) { const n = a.take.bl.filter(b => b.j >= 0).length, u = a.target; Fx.kind('nobDrops', { x: v.x + d * 30, y: v.y - 14, dx: d * 60, n: 9, pow: 0.7, floorY: v.y, t0: t + 0.28, life: 0.5 }); Fx.kind('nobLines', { x: u.x, y: u.y - 22, n: Math.min(n, 4), angs: [-28, 24, -62, 8], t0: t + 0.82, life: 0.5 });
      Sfx.play('nobCloth', 0.24); Sfx.play('nobPull', 0.5); Sfx.play('nobClick', 0.8); Sfx.play('nobOil', 0.86); } },
  // he has turned his back on it already; he snaps his fingers, and it goes black
  spell: { turn: 0.56, tail: [[0.16, 'tkF', 0.12], [0.3, 'tkTurn', 0.14], [0.32, 'tkTurnB', 0.02], [0.46, 'tkSnap', 0.14, 'out'], [0.54, 'tkSnap', 0], [0.58, 'tkSnapD', 0.04, 'in'], [0.86, 'tkSnapD', 0], [1.08, 'tkGone', 0.22], [1.3, 'tkGone', 0], [1.4, 'turnH0', 0.1], [1.42, 'turnH', 0.02], [1.6, 'idle', 0.18]],
    go(V, v, t, d) { Fx.kind('nobDrops', { x: v.x - d * 7, y: v.y - 45, n: 8, pow: 0.8, floorY: v.y, t0: t + 0.56, life: 0.7 }); Sfx.play('nobCloth', 0.24); Sfx.play('nobSnap', 0.56); Sfx.play('nobOil', 0.6); } },
  // the open hand, after the arrow; he shuts it
  arrow: { turn: 0.24, tail: [[0.14, 'tkFist', 0.14, 'out'], [0.2, 'tkFist', 0], [0.26, 'tkFistC', 0.06, 'in'], [0.7, 'tkFistC', 0], [1.0, 'tkWait', 0.3], [1.2, 'tkWait', 0], [1.5, 'idle', 0.3]],
    go(V, v, t, d) { Fx.kind('nobDrops', { x: v.x + d * 11, y: v.y - 31, n: 10, pow: 0.8, floorY: v.y, t0: t + 0.26, life: 0.7 }); Sfx.play('nobSnap', 0.24); Sfx.play('nobOil', 0.28); } },
  none: { word: 'HUH.', turn: 0.1, tail: [[0.3, 'mnDone', 0.2], [0.8, 'mnDone', 0], [1.2, 'mnOut', 0.36], [1.5, 'idle', 0.3]], go() {} },
};
{
  const on1 = View.on; View.on = function (e) {
    const r = on1.call(this, e), a = e.act; if (e.type !== 'land' || !a || !a.take || a.take.sass || e.blow !== a.blows[a.blows.length - 1]) return r;
    const S = NOB_SASS[a.blows.every(b => b.grade === 'clean') ? 'none' : a.take.how], v = this.of(a.actor), d = this.dirOf(a.actor); a.take.sass = true; a.move.tail = a.take.how === 'blade' && S === NOB_SASS.none ? NOB_SASS.blade.tail : S.tail;
    S.go(this, v, e.t, d, a); if (S.word) this.num(a.actor, null, 0, S.word, 'taken', e.t + 0.45, { by: a.actor }); return r;
  };
  const on0 = View.on; View.on = function (e) { if (e.type === 'act' && e.act.take && e.act.take.how === 'blade') NobTake.poses(e.act.take.kind); return on0.call(this, e); };
  const up0 = View.update; View.update = function (t) { const r = up0.call(this, t); if (this.F) NobTake.step(this, t); return r; };
  const rs0 = View.reset; View.reset = function (F) { NobTake.now = null; return rs0.call(this, F); };
  // Fx, the marked ones drawn the other way round
  for (const fn of ['drawFloor', 'draw', 'drawOver']) { const f0 = Fx[fn]; Fx[fn] = function (q, t) {
    const L = this.list, M = L.filter(e => e.mir != null); if (!M.length) return f0.call(this, q, t);
    this.list = L.filter(e => e.mir == null); f0.call(this, q, t); let out = this.list;
    for (const C of new Set(M.map(e => e.mir))) { this.list = M.filter(e => e.mir === C); NobShine.over(q, t, C, p => f0.call(this, p, t)); out = out.concat(this.list); } this.list = out; }; }
  // and what hangs in their hands before it goes
  const of0 = View.of; View.of = function (u) { const S = NobTake.now; return S && u === S.G ? S.gv : S && u === S.E ? S.W.of(u) : of0.call(this, u); };
  const df0 = View.drawFx; View.drawFx = function (q, t) {
    // (what MageFx is holding for the stand-in is drawn once, the other way round, below)
    const S = NobTake.now, md = MageFx.drawFx, hide = S && MageFx.caster(S.G); if (hide) MageFx.drawFx = () => {}; let r; try { r = df0.call(this, q, t); } finally { if (hide) MageFx.drawFx = md; }
    if (!S) return r; if (S.act.done && t > S.act.lastL + 1.2) { if (this.F.act !== S.a) { if (MageFx.net && MageFx.net.a === S.act) MageFx.net = null; if (MageFx.held && MageFx.held.a === S.act) MageFx.held = null; NobTake.now = null; } return r; }
    NobShine.over(q, t, S.C, p => { try { if (MageFx.caster(S.G)) MageFx.drawFx(p, t, S.W); else HeroFx.drawCharge(p, t, S.W); } catch (err) { if (!S.err) { S.err = true; NobTake.msg = err.stack; console.error('nobTake draw', err); } } }); return r;
  };
}
