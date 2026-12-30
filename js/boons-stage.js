'use strict';
// Boons that put something on the stage (docs/plan/106-items-every-fight.md, section 3; 2026-12-31): Knocked Flying, Campfire, Bubble.
//   Knocked Flying   a normal or elite enemy knocked out by an attack or a skill flies into the next enemy
//   Campfire         a fire beside the party for the whole fight; CLEAN presses feed it, and it heals whoever's turn starts
//   Bubble           a water spell of Sophie's with every press CLEAN puts a bubble round an ally; it stops one hit and bursts
// The rules of each run in node too. What each looks like is under its rules, and belongs to that boon alone.

// An effect drawn among the fighters, at the row y (a number or a function), as one of FX_KINDS. (Not with Fx.kind: while a move with a front layer
// of its own is on, js/plus/party-kit.js, that layer is drawn from inside the one with the effects and wipes it.)
const bsFx = (V, kind, y, e) => { e.type = kind; if (e.seed == null) e.seed = Math.round(e.t0 * 97) & 1023; const row = typeof y === 'function' ? y : () => y; (V.props = V.props || []).push({ F: V.F, t0: e.t0, t1: e.t0 + e.life, y: row, draw: (q, t) => FX_KINDS[kind](q, e, (t - e.t0) / e.life, t - e.t0, t), e }); return e; };

// A picture that is kept until its key changes: drawn round (0, 0) of a canvas w each way across and h each way up and down, and laid at x, y.
const bsKept = (S, name, w, h, key, q, x, y, paint) => {
  const K = S[name] || (S[name] = { cv: document.createElement('canvas') }), c = K.cv; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; K.key = null; }
  if (K.key !== key) { K.key = key; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w * 2, h * 2); g.setTransform(1, 0, 0, 1, w, h); paint(g); }
  q.drawImage(c, x - w, y - h);
};

// ================================================================ KNOCKED FLYING
Object.assign(FIGHT_MODS, { knockedFlying: 0 });          // the body deals this share of its own max HP
if (typeof PARTY_MODS !== 'undefined') PARTY_MODS.push('knockedFlying');
const KF = { cap: 0.06, push: 0.3, wait: 0.13, fly: 0.34, next: 0.1, down: 0.3, lie: 0.62 };          // cap: at most this share of a boss's max HP. The rest is seconds: before it leaves the ground, in the air, before the next in a chain goes, after the hit until it lies still, how long it lies

// can this enemy be thrown (a boss is too heavy, and whatever cannot take a turn is not a body)
const kfThrown = u => u.side === 'enemy' && u.down && !u.yielded && !u.passive && !u.off && !u.minHp && enemyTurnTier(u) !== 'boss';
// who it flies into: the nearest one standing, first of those behind it as seen from the party
function kfNext(F, u) {
  const L = F.living('enemy').filter(o => o !== u && !o.off && !o.passive), far = o => Math.abs(o.x - u.x) + Math.abs(o.y - u.y) * 1.5 + (o.x < u.x ? 60 : 0);
  return L.sort((p, q) => far(p) - far(q) || p.id - q.id)[0] || null;
}
// a body felled the one this move was on, with blows still to come: a move that goes from one to the next goes on at whoever stands, any other is
// over, as when one of its own blows fells it (fightResolve: the jump back home, or its own tail, neither of them begun late)
function kfMoveOn(F, a, b) {
  const m = a.move, L = F.living('enemy'), many = m.all || m.hops; if (a.done || a.target.side !== 'enemy' || !a.target.down) { if (L.length || a.done) return; }
  else if (many && L.length) { if (m.hops) a.target = L[0]; return; }
  a.done = true; a.unmask = false; a.fin = null; a.hopBack = !many && !m.ranged && !a.multi && !m.spread && !m.song && !m.ownClock && !m.planted && !m.ally && !m.blink;
  const T = a.hopBack ? HOPBACK_TAIL : m.tail; a.tailLate = m.ownClock || !T || !T.length ? 0 : Math.max(0, F.t + freezeOf(b.grade, blowWeight(b.def)) - (b.L + (m.blink || 0) + T[0][0] - T[0][2]));
  a.endT = b.L + (a.hopBack ? HOPBACK_END : m.end || 0.6) + a.tailLate;
}
{
  const R0 = fightResolve; fightResolve = function (F, a, b) {
    const on = F.mods.knockedFlying && a.actor.side === 'hero' && !a.move.ult && !a.move.pair && !a.move.both && !a.move.scene, up = on && F.units.filter(u => u.side === 'enemy' && !u.down);
    const r = R0.apply(this, arguments); if (!on) return r;
    const fell = up.filter(kfThrown); if (!fell.length) return r;
    const hops = []; let end = 0;
    fell.forEach((from, i) => {
      let at = F.t + KF.wait + i * 0.12;
      for (let u = from; u;) {
        const o = kfNext(F, u); if (!o) break;
        const dmg = Math.max(1, Math.round(Math.min(u.hpMax * F.mods.knockedFlying, enemyTurnTier(o) === 'boss' ? o.hpMax * KF.cap : Infinity)));
        const h = Object.assign({ from: u, unit: o, at, T: at + KF.fly }, sigHit(F, o, dmg)); if (!o.down) h.tempo = fightPush(F, o, KF.push);
        hops.push(h); end = Math.max(end, h.T); u = o.down && kfThrown(o) ? o : null; at = h.T + KF.next;
      }
    });
    if (!hops.length) return r;
    F.kfEnd = end + 0.42;
    fightBoon(F, null, 'knockedFlying', hops[0].T); fightEmit(F, 'boonHit', { unit: hops[0].unit, from: a.actor, kind: 'kfThrow', dmg: hops[0].dmg, hops });
    kfMoveOn(F, a, b); return r;
  };
  // the move does not end while a body is still in the air
  const E0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act; if (F.kfEnd && a && F.t < F.kfEnd) { a.endT = F.kfEnd; F.kfEnd = 0; return; }
    F.kfEnd = 0; return E0.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- what it looks like
const KF_T = ['#fff8ea', '#ffdca4', '#d89a5e', '#7c4c34'], KF_AIR = ['#f6f0ff', '#c9bfdc', '#8d82a8', '#5f5478'], KF_DUST = ['#bbaab4', '#8e7c92', '#605272'];
const KfFx = {
  // the body of v, for the throw: its size and the middle of it (as drawn, from its feet), whether it stands taller than it is long
  shape(v) {
    const A = v.art, st = v.st || {}, sc = st.sc || 1, W = (st.w || 40) * sc, H = (st.h || 44) * sc, w = Math.min(W, (A.wide || W) * 1.4), h = Math.min(H, (A.tall || H) * 1.25);
    const mx = (st.ox || 0) + W / 2, my = Math.min(-6, (st.oy || -44) + H / 2), m = v.flip ? [-mx, my] : [mx, my], tall = h > w * 1.15, heavy = (A.mass || 1) >= 1.5 || h > 84 || w > 90;
    return { w, h, m, tall, heavy, lie: tall ? clamp(w * 0.34, 6, 17) : clamp(h * 0.2, 5, 16) };
  },
  // is it one body on a sprite of its own (a legion, a shoal and the like are painted straight onto the stage: they cannot be picked up)
  solid(v) {
    const st = v.st || {}, sc = st.sc || 1; if (v.art.ownFall || !st.c || (st.w || 0) * (st.h || 0) * sc * sc < 200) return false;
    try { const D = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data; let n = 0; for (let i = 3; i < D.length; i += 16) if (D[i] > 120) n++; return n * 4 * sc * sc > 150; } catch (e) { return true; }
  },
  start(V, h) {
    const v = V.of(h.from), o = V.of(h.unit); if (!v || !o) return;
    const c = SigFx.body(V, h.unit), dir = Math.sign(o.x - v.x) || 1, S = this.shape(v), So = this.shape(o);
    v.kf = { F: V.F, t0: h.at, t1: h.T, t2: h.T + KF.down, dir, S, row: o.y + 1, x1: c.x - dir * (So.w * 0.2 + (S.tall ? S.h * 0.24 : S.w * 0.26)), c1: Math.max(S.lie + 2, o.y - c.y + 3), o: h.unit, seed: Math.round(h.at * 97 + h.from.id) & 1023, calm: !uiMotion() };
    v.fallT = h.T; v.tagOff = [h.at - 0.05, 1e9];
    Fx.kind('kfShade', { v, t0: h.at, life: KF.fly + KF.down + KF.lie + 0.4 });
    bsFx(V, 'kfTrail', () => v.y - 0.5, { v, t0: h.at, life: KF.fly + 0.2 }); bsFx(V, 'kfLand', v.kf.row + 1, { v, t0: v.kf.t2 - 0.03, life: 0.6, seed: v.kf.seed });
  },
  hop(V, h, by) {
    const o = V.of(h.unit), v = V.of(h.from); if (!o || !v) return; const d = q => Math.max(0, q - V.F.t), c = SigFx.body(V, h.unit), solid = this.solid(v); let K;
    if (solid) { this.start(V, h); K = v.kf; }
    else {          // what cannot be picked up falls its own way, and the blow that felled it goes on through to the next
      const a = SigFx.body(V, h.from); K = { dir: Math.sign(o.x - v.x) || 1, S: { heavy: false }, seed: Math.round(h.at * 97) & 1023, t2: h.T + 0.2 }; if (v.fallT === null || v.fallT > h.at) v.fallT = h.at;
      bsFx(V, 'kfGust', 1e6, { x0: a.x, y0: a.y, x1: c.x, y1: c.y, fly: KF.fly, t0: h.at, life: KF.fly + 0.14 });
    }
    const big = K.S.heavy ? 1.25 : 1;
    if (!h.killed && o.fallT === null || h.killed) o.dues = (o.dues || []).filter(q => q.T > V.F.t).concat({ T: h.T, n: h.dmg });
    SigFx.struck(V, h, h.T, by, 'taken', K.dir); o.hit.amp = 6 * big;
    Fx.kind('kfHit', { x: c.x - K.dir * 6, y: c.y, dir: K.dir, k: big, seed: K.seed, t0: h.T, life: 0.42, hitBehind: h.unit });
    V.lights.push({ x: c.x, y: c.y, r: 58, col: [255, 214, 160], a: 0.34, t0: h.T, life: 0.22 });
    if (uiMotion()) V.shake = { t0: h.T, amp: 4 * big, dir: K.dir, len: 0.24 };
    if (h.tempo) { V.num(h.unit, null, h.unit.y - (o.art.hitY || 25) - 22, h.tempo.n <= 1e-9 ? 'PUSH LIMIT REACHED' : h.tempo.less ? 'PUSHED BACK A LITTLE' : 'TURN PUSHED BACK', 'slow', h.T + 0.14); Sfx.play('slowed', d(h.T + 0.12)); if (typeof glossMet === 'function' && GLOSS.pushFull) glossMet('pushFull'); }
    Sfx.play('kfThrow', d(h.at)); Sfx.play('kfBody', d(h.T)); Sfx.play('kfDrop', d(K.t2 - 0.03));
  },
  // where the middle of the body is (c: over the floor of its row) and how it is turned
  at(K, t) {
    const S = K.S, k = clamp((t - K.t0) / (K.t1 - K.t0), 0, 1), arc = K.calm ? 5 : 8 + Math.min(10, Math.abs(K.x1 - K.x0) * 0.08), D = K.dir;
    const spin = K.calm || S.heavy ? 0 : 360, end = S.tall ? 90 + spin : spin, hit = S.tall ? (spin ? 280 : 72) : spin ? 215 : K.calm ? 10 : 32;
    if (k < 1) { const e = Math.pow(k, 0.88); return { x: lerp(K.x0, K.x1, e), row: lerp(K.y0, K.row, smooth(k)), c: lerp(K.c0, K.c1, k) + arc * 4 * k * (1 - k), r: hit * Math.pow(k, 0.92) * D, sink: 0 }; }
    // it sticks for a blink, comes off the one it hit and drops, and settles after one short bounce
    const stick = 0.05, q = clamp((t - K.t1 - stick) / (K.t2 - K.t1 - stick), 0, 1), z = clamp((t - K.t2) / 0.2, 0, 1), back = -D * (S.heavy ? 8 : 14);
    return { x: K.x1 + back * easeOut(q) - D * 4 * easeOut(z), row: K.row, c: q < 1 ? K.c1 + 6 * Math.sin(Math.PI * Math.min(1, q * 1.6)) * (q < 0.625 ? 1 : 0) + (S.lie - K.c1) * q * q : S.lie + (K.calm ? 0 : 4 * Math.sin(Math.PI * z)), r: (hit + (end - hit) * q) * D, sink: q };
  },
};
if (typeof View !== 'undefined' && View.poseOf) {
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const K = v.kf; if (!K) return po0.apply(this, arguments);
    if (!v.u.down || K.F !== this.F) { v.kf = null; v.shK = null; v.tagOff = null; return po0.apply(this, arguments); }          // (it got up again)
    if (t < K.t0) return po0.apply(this, arguments);
    if (!K.p) {
      const r = v.p ? null : po0.apply(this, arguments), p = K.p = Object.assign({}, v.p || r.p), m = K.S.m; K.x0 = v.x + m[0]; K.y0 = v.y; K.c0 = -(v.lift || 0) - m[1];
      try { const H = v.art.hurt && v.art.hurt({ amp: 6, dir: K.dir, fl: 1 }, p); for (const c in H) if (c in p) p[c] = H[c]; } catch (e) {}
      for (const c of ['adv', 'jy', 'dz', 'hx']) if (c in p) p[c] = 0;
      K.flip = (p.fl || 0) > 0.5 ? -1 : 1; K.n = 0;
    }
    if (K.n < 3 && ++K.n === 3) K.S.m = KfFx.shape(v).m;          // (the middle of the pose it is thrown in, now that it has been drawn once)
    // turned about a point over its feet, and set so that the middle of the body is on its way
    const q = KfFx.at(K, t), p = Object.assign({}, K.p), m = K.S.m, piv = Math.round(-m[1]), an = q.r * D2R, rx = Math.cos(an) * m[0], ry = Math.sin(an) * m[0];
    for (const [n, x] of [['roll', q.r * K.flip], ['piv', piv]]) Object.defineProperty(p, n, { value: x, enumerable: false, writable: true, configurable: true });          // (out of sight of the pose's key: the sprite is drawn once and turned, and an art with a roll of its own does not bank it)
    v.shK = 0; K.now = q;
    if (q.sink > 0 && !K.S.tall) v.clipY = Math.round(q.row) + 2;          // (a low body's legs give way under it)
    return { p, dx: Math.round(q.x - rx - v.u.x), dy: Math.round(piv - ry - q.c), dz: Math.round(v.u.y - q.row), smear: null };
  };
  const fl0 = View.fallLen; View.fallLen = function (v) { return v.kf ? KF.down + KF.lie : fl0.apply(this, arguments); };
  // the win waits for the body, not for the fall it would have had
  const left0 = View.fallsLeft; View.fallsLeft = function () {
    const L = this.vis.filter(v => v && v.kf && v.fallT !== null), T = L.map(v => v.fallT); for (const v of L) v.fallT = null;
    let r; try { r = left0.apply(this, arguments); } finally { L.forEach((v, i) => { v.fallT = T[i]; }); }
    return L.length && this.F && this.F.over ? Math.max(r, Math.max(...L.map(v => v.kf.t2 + 0.5)) - this.overSeen) : r;
  };
}
if (typeof FX_KINDS !== 'undefined') {
  Object.assign(FX_KINDS, {
    // the air it tears through: three strokes behind the body, thick where it is and out to a point where it was
    kfTrail(q, e, u, dt, t) {
      const K = e.v.kf; if (!K || !K.p) return; const calm = K.calm, n = calm ? 1 : 3, a = clamp(Math.min(t, K.t1) - 0.2, K.t0, K.t1), b = Math.min(t, K.t1), late = clamp((t - K.t1) / 0.16, 0, 1);
      for (let j = 0; j < n; j++) {
        const off = (j - (n - 1) / 2) * Math.min(K.S.h, 44) * 0.34, w0 = [2.6, 4, 2.2][calm ? 1 : j] * (1 - late);
        const from = lerp(a, b, late);
        for (let i = 0; i <= 44; i++) { const k = i / 44, P = KfFx.at(K, lerp(from, b, k)), w = Math.round(w0 * k * (1 - 0.5 * k)), x = Math.round(P.x - K.dir * (K.S.w * 0.2)), y = Math.round(P.row - P.c + off * (0.5 + 0.5 * k)); if (k < 0.12 + 0.3 * hash2(i >> 2, j, K.seed)) continue;
          q.fillStyle = KF_AIR[k > 0.72 ? 1 : k > 0.4 ? 2 : 3]; q.fillRect(x, y - w, 2, w * 2 + 1); if (k > 0.6 && w > 0) fxPx(q, x, y, KF_AIR[0]); }
      }
    },
    // the force of the blow on its own, driven from one to the next: a blunt head of air with long tails
    kfGust(q, e, u, dt) {
      const k = clamp(dt / e.fly, 0, 1), late = clamp((dt - e.fly) / 0.14, 0, 1), an = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), ca = Math.cos(an), sa = Math.sin(an), at = m => [lerp(e.x0, e.x1, m), lerp(e.y0, e.y1, m) - 34 * m * (1 - m)];
      const L = [[-11, 0.5, 3], [-6, 0.72, 5], [0, 0.9, 7], [6, 0.66, 5], [11, 0.46, 3]];
      for (let j = 0; j < 5; j++) { const [o, len, w] = L[j], P = []; for (let i = 0; i <= 8; i++) { const [x, y] = at(clamp(k - (i / 8) * len * (1 - late) * Math.min(1, k * 2.2), 0, 1)); P.push([x - sa * o * (1 - i / 20), y + ca * o * (1 - i / 20), w * (1 - i / 8) * (i ? 1 : 0.5) * (1 - late)]); }
        Duo.poly(q, P.map(([x, y, r]) => [x - sa * r, y + ca * r]).concat(P.slice().reverse().map(([x, y, r]) => [x + sa * r, y - ca * r])), KF_AIR[j === 2 ? 1 : 2]); if (j === 2) Duo.poly(q, P.slice(0, 5).map(([x, y, r]) => [x - sa * r * 0.4, y + ca * r * 0.4]).concat(P.slice(0, 5).reverse().map(([x, y, r]) => [x + sa * r * 0.4, y - ca * r * 0.4])), KF_AIR[0]); }
    },
    // its shadow on the ground, small while it is high
    kfShade(q, e, u, dt, t) {
      const K = e.v.kf; if (!K || !K.now || e.v.alpha <= 0) return; const P = K.now, up = clamp(P.c / 70, 0, 1), r = lerp(K.S.tall ? K.S.h * 0.42 : K.S.w * 0.46, 8, up * 0.7), a = e.v.alpha * lerp(0.62, 0.3, up), X = Math.round(P.x), Y = Math.round(P.row) + 1, h = Math.max(2, r * 0.2);
      q.fillStyle = '#140a16'; for (let y = -Math.ceil(h); y <= h; y++) for (let x = -Math.ceil(r); x <= r; x++) { const d = (x / r) ** 2 + (y / h) ** 2; if (d < 1 && bayer(X + x, Y + y) < a * (1.25 - d * 0.7)) q.fillRect(X + x, Y + y, 1, 1); }
    },
    // body against body: one blunt wedge of force driven on through the one that was hit, split into thick blades at its front
    kfHit(q, e, u, dt) {
      const g = easeOut(clamp(dt / 0.09, 0, 1)), out = clamp((dt - 0.12) / 0.3, 0, 1), D = e.dir, L = 76 * e.k * g, seed = e.seed;
      const blades = [[-0.66, 0.66, 13], [-0.3, 0.9, 16], [0.02, 1.08, 19], [0.36, 0.84, 16], [0.7, 0.6, 12]];
      for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 5; i++) {
        const [an0, len, w] = blades[i], an = an0 + (hash2(i, seed, 1) - 0.5) * 0.12, l = L * len * (0.9 + 0.2 * hash2(i, seed, 2)), ca = Math.cos(an) * D, sa = Math.sin(an) * 0.8, s0 = 6 + l * out * 0.95, W = (w * e.k) * (1 - out * 0.8) * [1, 0.72, 0.36][pass]; if (s0 >= l) continue;
        const P = (s, o) => [e.x + ca * s - sa * o * D, e.y + sa * s + Math.abs(ca) * o * 0.9], m = s0 + (l - s0) * 0.42;
        Duo.poly(q, [P(s0, -W * 0.28), P(m, -W * 0.6), P(l * [1, 0.92, 0.74][pass], 0), P(m, W * 0.6), P(s0, W * 0.28)], KF_T[[3, 1, 0][pass]]);
      }
    },
    // where it comes down: dust pushed out low along the ground to both sides, two skirts that thin out
    kfLand(q, e, u, dt, t) {
      const K = e.v.kf; if (!K || !K.now) return; const s = dt, n = K.calm ? 6 : 14, k = clamp(s / 0.5, 0, 1), X = K.x1 - K.dir * 12, Y = K.row + 1, T = KF_DUST;
      for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, f = hash2(i, e.seed, 1), go = (6 + 40 * f) * easeOut(k) + Math.min(24, (K.S.tall ? K.S.h : K.S.w) * 0.3), r = (2.4 + 3.4 * hash2(i, e.seed, 2)) * (0.8 + 0.7 * k) * (1.15 - 0.4 * f), cx = X + sd * go, cy = Y - r * 0.55 - 5 * k * hash2(i, e.seed, 3);
        for (let y = -Math.ceil(r * 0.7); y <= r * 0.6; y++) for (let x = -Math.ceil(r); x <= r; x++) { const d = Math.hypot(x, y * 1.45) / r; if (d > 1) continue; const px = Math.round(cx + x), py = Math.round(cy + y); if (hash2(px, py, e.seed + i) < k * 1.25 - 0.22 + d * 0.22) continue; fxPx(q, px, py, T[y < -r * 0.24 ? 0 : d > 0.72 ? 2 : 1]); } }
    },
  });
  FX_FLOOR.add('kfShade');
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  kfThrow(S, t) { S.swish(t, { dur: 0.34, f0: 320, fp: 1300, f1: 420, q: 0.9, gain: 0.3, peak: 0.35, pan: 0.5 }); S.thump(t, { f0: 120, f1: 50, dur: 0.14, gain: 0.26 }); },          // a body torn off the ground
  kfBody(S, t) { S.thump(t, { f0: 165, f1: 34, dur: 0.3, gain: 0.52 }); S.burst(t, { dur: 0.07, f: 1500, f1: 500, q: 0.8, gain: 0.3 }); S.burst(t, { dur: 0.24, f: 620, f1: 90, type: 'lowpass', gain: 0.4 }); S.thump(t + 0.035, { f0: 105, f1: 40, dur: 0.18, gain: 0.26 }); },          // body into body, both of them heavy
  kfDrop(S, t) { S.burst(t, { dur: 0.26, f: 640, f1: 100, type: 'lowpass', gain: 0.28 }); S.thump(t, { f0: 96, f1: 34, dur: 0.24, gain: 0.32 }); S.burst(t + 0.14, { dur: 0.12, f: 480, f1: 110, type: 'lowpass', gain: 0.12 }); S.debris(t + 0.03, 4, 0.2, 900, 2200, 0.03); },
});
if (typeof BoonPop !== 'undefined') { const e0 = BoonPop.event; BoonPop.event = function (V, e) {
  if (e.type !== 'boonHit' || e.kind !== 'kfThrow') return e0.apply(this, arguments);
  for (const h of e.hops) KfFx.hop(V, h, e.from);
}; }

// ================================================================ CAMPFIRE
Object.assign(FIGHT_MODS, { campfire: 0 });          // it heals this share of max HP for each of its sizes
if (typeof PARTY_MODS !== 'undefined') PARTY_MODS.push('campfire');
const CMPF = { max: 5, start: 2, per: 3, get x() { return this.row ? (View.F.def.heroes.length > 2 ? 236 : 216) : 291; }, get y() { return this.row ? 270 : 237; }, get row() { const F = View.F; return !!(F && F.def && F.def.arRow); }, fly: 0.36, heal: 0.52, wait: 0.9 };          // per: CLEAN presses for a size. x, y: where it burns (on the floor of every field, behind Ash and in front of nobody; row: a fight where they stand side by side on a narrow place, js/arena.js). fly, heal: seconds an ember takes to it, and its warmth to a fighter; wait: until that fighter's turn goes on
const cfOf = F => F.cf || (F.cf = { size: CMPF.start, n: 0 });
{
  const R0 = fightResolve; fightResolve = function (F, a, b) {
    const r = R0.apply(this, arguments); if (!F.mods.campfire || b.input === 'auto' || !b.grade) return r;
    const hero = a.actor.side === 'hero', C = cfOf(F);
    if (b.grade === 'clean' && !b.copyTook) {
      const was = C.size; if (C.size < CMPF.max && ++C.n >= CMPF.per) { C.n = 0; C.size++; }
      fightEmit(F, 'boonRise', { unit: hero ? a.actor : b.struckU || a.target, kind: 'cfFeed', size: C.size, was, n: C.n }); if (C.size > was) fightBoon(F, null, 'campfire', F.t + CMPF.fly);
    } else if (!hero && b.dmg > 0 && b.grade !== 'good' && !b.sidestep) {
      const was = C.size; C.size = Math.max(1, C.size - 1); if (was > C.size) fightEmit(F, 'boonRise', { unit: b.struckU || a.target, from: a.actor, kind: 'cfHit', size: C.size, was });
    }
    return r;
  };
  const M0 = turnMends; turnMends = function (F, u) {
    const r = M0.apply(this, arguments); if (!F.mods.campfire || u.side !== 'hero' || u.down || u.hp >= u.hpMax) return r;
    const C = cfOf(F), heal = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * F.mods.campfire * C.size)); u.hp += heal;
    fightEmit(F, 'boonRise', { unit: u, kind: 'cfHeal', heal, size: C.size }); fightBoon(F, u, 'campfire', F.t + 0.05); return r;
  };
  // the turn waits until its warmth is with them (engine.js, TURN_FX_T)
  const T0 = turnFxTime; turnFxTime = function (type, d) { return type === 'boonRise' && d.kind === 'cfHeal' ? CMPF.wait : T0.apply(this, arguments); };
}

// ---------------------------------------------------------------- what it looks like
const CF_T = ['#fff6d8', '#ffd98a', '#f7a24a', '#c25f2c', '#6d2f22'];
const CfFx = {
  L: null,
  // the fire of this fight: from, to: its size before and after the last change, at: when; puffs: embers that fell in; bend: a blow's wind
  of(V) {
    const F = V.F; if (!F || !F.mods || !F.mods.campfire) return null; let S = V.cfv; if (S && S.F === F) return S;
    const n = (F.cf || { size: CMPF.start }).size; S = V.cfv = { F, from: 0, to: n, at: F.t + 0.15, len: 0.7, puffs: [], bend: null, A: 1, last: F.t, lamp: { x: CMPF.x, y: CMPF.y - 14, r: 0, col: [255, 158, 78], a: 0, t0: 0, life: 0.2 }, rim: { x: CMPF.x, r: 60, t0: 0, t1: 0, a: () => 0 } };
    (V.props = V.props || []).push({ F, cf: true, t0: -1, t1: Infinity, y: () => CMPF.y + 1, draw: (q, t) => this.draw(V, q, t) });
    return S;
  },
  size(S, t) { return S.from + (S.to - S.from) * easeOut(clamp((t - S.at) / S.len, 0, 1)); },
  set(S, n, at, len) { if (n === S.to) return; S.from = this.size(S, at); S.to = n; S.at = at; S.len = len; S.up = n > S.from ? at : null; S.down = n < S.from ? at : null; },
  // out of sight while a move has the whole screen to itself (an ultimate, a move of two)
  away(F) { const a = F.act, m = a && !a.done && a.actor.side === 'hero' && a.move; return !!(m && (m.ult || m.pair || m.both || m.scene)); },
  draw(V, q, t) {
    const S = this.of(V); if (!S) return; const dt = clamp(t - S.last, 0, 0.1); S.last = t; const off = this.away(V.F); S.A = clamp(S.A + (off ? -dt / 0.25 : dt / 0.35), 0, 1); if (S.A <= 0.01) return;
    if (S.next && S.next.act) { if (V.F.act !== S.next.act) { S.next.act = null; S.next.at = Math.max(S.next.at, t + 0.22); Sfx.play('cfGrow', S.next.at - t); } } else if (S.next && t >= S.next.at) { const n = S.next; S.next = null; this.set(S, n.size, n.at, n.len); }          // (act: it grows once their move is over and the fire is in the picture again)
    const calm = !uiMotion(), s = this.size(S, t), X = CMPF.x, Y = CMPF.y, lit = clamp(s, 0, 1); q.save(); q.globalAlpha *= S.A;
    // the light on the floor round it, wider the bigger it is
    const R = 20 + 8.5 * s, fl = calm ? 0 : 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23.7), H = R * 0.3;
bsKept(S, 'pool', 74, 24, Math.round(s * 20) + ',' + Math.round(fl * 40), q, X, Y, g => { for (let y = -Math.ceil(H * 0.55); y <= H; y++) for (let x = -Math.ceil(R); x <= R; x++) { const d = Math.hypot(x / R, y / H); if (d >= 1) continue; const k = (1 - d) * (0.62 + fl) * lit; if (bayer(X + x, Y + y) < k) { g.fillStyle = d < 0.34 ? '#d98a48' : d < 0.62 ? '#a65a38' : '#74382f'; g.fillRect(x, y, 1, 1); } } });
    this.hearth(q, X, Y, s, t, false);
    if (s > 0.05) this.flame(q, S, s, t, calm);
    this.hearth(q, X, Y, s, t, true);
    q.restore();
    const L = S.lamp, a = S.A * lit; Object.assign(L, { t0: t, r: 40 + 13 * s, a: a * (0.12 + 0.028 * s + fl * 0.3) }); if (!V.lights.includes(L)) V.lights.push(L);
    const M = S.rim; M.t0 = t; M.t1 = t + 0.3; M.r = 82 + 12 * s; const k = a * (0.24 + 0.13 * s); M.a = () => k; if (typeof AF !== 'undefined' && !AF.L.includes(M)) AF.L.push(M);
  },
  // flat stones and logs: another log lies in it at sizes 2 and 4
  hearth(q, X, Y, s, t, front) {
    for (let i = 0; i < 9; i++) { const an = (i / 9) * 6.283 + 0.3, sy = Math.sin(an); if ((sy > 0.1) !== front) continue; const x = Math.round(X + Math.cos(an) * 16), y = Math.round(Y + sy * 4.6), w = 2 + (i % 3 === 1 ? 1 : 0), hot = sy > 0 ? 0 : 1;
      q.fillStyle = '#241a24'; q.fillRect(x - w - 1, y - 1, w * 2 + 3, 3); q.fillStyle = hot ? '#c98d62' : '#8a6a6a'; q.fillRect(x - w, y - 2, w * 2 + 1, 1); q.fillStyle = hot ? '#8d5a4c' : '#5c4a56'; q.fillRect(x - w, y - 1, w * 2 + 1, 1); q.fillStyle = '#3d2f3c'; q.fillRect(x - w, y, w * 2 + 1, 1); }
    if (front) return;
    for (let x = -11; x <= 11; x++) for (let j = -2; j <= 2; j++) { if (Math.hypot(x / 11.5, j / 2.6) > 1) continue; const h = hash2(x, j + Math.floor(t * 4) * 3, 41); q.fillStyle = h < 0.22 ? '#ffc050' : h < 0.55 ? '#e0481c' : h < 0.85 ? '#9a2018' : '#4a0c10'; q.fillRect(X + x, Y + j, 1, 1); }
    const log = (x0, y0, x1, y1, sd) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = Math.round(X + lerp(x0, x1, i / n)), y = Math.round(Y + lerp(y0, y1, i / n)), hot = hash2(i, sd + Math.floor(t), 43), end = i < 2 || i > n - 2; q.fillStyle = '#1e1210'; q.fillRect(x, y - 2, 1, 5); q.fillStyle = end ? '#b98a5c' : '#5f3c2a'; q.fillRect(x, y - 1, 1, 1); q.fillStyle = end ? '#8a5c3c' : hot < 0.3 ? '#ff8a2e' : hot < 0.42 ? '#ffc050' : '#3a2018'; q.fillRect(x, y, 1, 2); } };
    if (s > 3.5) log(-7, -5, 3, 1, 4); if (s > 1.5) log(8, -5, -2, 1, 3); log(-13, 1, 9, -3, 1); log(-9, -3, 13, 1, 2);
  },
  flame(q, S, s, t, calm) {
    const X = CMPF.x, Y = CMPF.y, up = S.up != null ? t - S.up : 9, dn = S.down != null ? t - S.down : 9; let puff = 0; S.puffs = S.puffs.filter(p => t < p + 0.4); for (const p of S.puffs) if (t > p) puff += Math.sin(Math.PI * clamp((t - p) / 0.4, 0, 1));
    const flare = calm ? 0 : up < 0.7 ? Math.sin(Math.PI * Math.pow(clamp(up / 0.7, 0, 1), 0.55)) : 0, low = dn < 0.45 ? Math.sin(Math.PI * clamp(dn / 0.45, 0, 1)) : 0;
    const hw = (3 + 2.1 * s) * (1 + 0.14 * flare), len = (7 + 4.5 * s + 2 * s * s) * (1 - 0.4 * low) + 15 * flare + (calm ? 0 : 3 * Math.min(1.5, puff)), W = Math.round(hw + 12) * 2, H = Math.round(len * 1.6 + 12), blow = S.bend && !calm ? S.bend * low : 0, seedT = Math.floor(t * 2);
    skBlaze(q, X - W / 2, Y + 2 - H, W, H, (x, y) => { const dy = Y - y; if (dy < -1 || dy > 4 + s) return 0; const dx = (x - X) / Math.max(1, hw - dy * 0.6); return Math.abs(dx) >= 1 ? 0 : (1 - dx * dx) * (0.93 + 0.07 * hash2(x >> 1, seedT, 45)) * (1.02 + 0.12 * flare); },
      { len, wind: 0.025 * Math.sin(t * 0.7) + 0.35 * blow, seed: 19, t: t * (calm ? 0.35 : 0.62), wisp: 0.6, minCool: 1 });
    if (calm) return;
    const n = Math.round(1 + s); for (let i = 0; i < n; i++) { const life = 1.7 + hash2(i, 1, 47) * 1.2, c = Math.floor((t + hash2(i, 2, 47) * life) / life), ph = ((t + hash2(i, 2, 47) * life) % life) / life; if (hash2(i, c, 48) > 0.55 || ph > 0.82) continue; const x = Math.round(X + (hash2(i, c, 49) - 0.5) * hw * 1.5 + Math.sin(ph * 5 + i) * 4), y = Math.round(Y - len * 0.7 - ph * (18 + 7 * s)); q.fillStyle = ph < 0.3 ? '#ffe2a0' : ph < 0.6 ? '#ff9a3a' : '#c0401c'; q.fillRect(x, y, 1, 1); }
  },
  // where its name comes up: over the flame, whoever it helps (over a fighter it lay on the number)
  spot: { kind: 'hero', get x() { return CMPF.x; }, get y() { const S = View.cfv; return CMPF.y + 46 - 9 * (S ? S.to : CMPF.start); } },
  on(V, e) {
    const S = this.of(V), t = V.F.t, v = V.of(e.unit); if (!S || !v) return; const d = q => Math.max(0, q - t), c = SigFx.body(V, e.unit), top = CMPF.y - 6 - 3 * S.to;
    if (e.kind === 'cfFeed') {
      const at = e.t + CMPF.fly;
      if (!this.away(V.F)) { bsFx(V, 'cfEmber', 1e6, { x0: c.x, y0: c.y - 4, x1: CMPF.x, y1: top, t0: e.t + 0.02, life: CMPF.fly }); S.puffs.push(at); Sfx.play('cfFeed', d(at)); }
      if (e.size !== e.was) { const act = e.unit.side === 'hero' && V.F.act && V.F.act.actor === e.unit ? V.F.act : null; S.next = { size: e.size, at: act ? at + 0.1 : at, len: 0.5, act }; if (!act) Sfx.play('cfGrow', d(at)); }
    } else if (e.kind === 'cfHit') {
      const at = e.t + 0.1; S.next = { size: e.size, at, len: 0.35 }; S.bend = -1; bsFx(V, 'cfSmoke', CMPF.y + 1.5, { x: CMPF.x, y: CMPF.y - 8, k: 0.7 + e.was * 0.12, t0: at, life: 1 }); Sfx.play('cfShrink', d(at));
    } else if (e.kind === 'cfHeal') {
      const at = e.t + CMPF.heal; v.hpHold = { hp: e.unit.hp - e.heal, t0: e.t, until: at }; const x1 = v.x, y1 = v.y - 20;
      bsFx(V, 'cfWarm', 1e6, { x0: CMPF.x, y0: CMPF.y - 7 - 3 * e.size, x1, y1, k: 0.7 + e.size * 0.1, t0: e.t + 0.04, life: CMPF.heal + 0.18, at: CMPF.heal - 0.04 });
      if (typeof AF !== 'undefined') AF.L.push({ x: v.x + 4, r: 20, t0: at - 0.08, t1: at + 0.7, a: T => 0.95 * Math.sin(Math.PI * clamp(T / 0.78, 0, 1)) });
      V.num(e.unit, null, 0, '+' + e.heal, 'heal', at + 0.02); Sfx.play('cfHeal', d(at - 0.1));
    }
  },
};
if (typeof View !== 'undefined' && View.draw) { const d0 = View.draw; View.draw = function () { CfFx.of(this); return d0.apply(this, arguments); }; }
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // one ember, from whoever pressed to the fire
  cfEmber(q, e, u) {
    const at = k => [lerp(e.x0, e.x1, smooth(k)), lerp(e.y0, e.y1, k) - 26 * 4 * k * (1 - k) * 0.6];
    for (let i = 7; i >= 0; i--) { const k = u - i * 0.032; if (k < 0) continue; const [x, y] = at(k), X = Math.round(x), Y = Math.round(y); if (i > 2) { fxPx(q, X, Y, CF_T[i > 5 ? 4 : 3]); continue; } q.fillStyle = CF_T[i ? 2 : 1]; q.fillRect(X - 1, Y, 3, 1); q.fillRect(X, Y - 1, 1, 3); if (!i) fxPx(q, X, Y, CF_T[0]); }
  },
  // it was beaten down: one dark puff off the logs, thinning out as it goes up
  cfSmoke(q, e, u, dt) {
    const n = uiMotion() ? 7 : 3; for (let i = 0; i < n; i++) { const f = hash2(i, e.seed, 1), k = clamp(u * (0.8 + 0.4 * f), 0, 1), cx = e.x + (f - 0.5) * 16 * e.k - 16 * k, cy = e.y - (8 + 34 * hash2(i, e.seed, 2)) * easeOut(k) * e.k, r = (3 + 5 * k) * e.k * (0.7 + 0.5 * f);
      for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) { const d = Math.hypot(x, y) / r, px = Math.round(cx + x), py = Math.round(cy + y); if (d < 1 && bayer(px, py) < (1 - d * 0.7) * (1 - k) * 0.85) fxPx(q, px, py, y < -r * 0.2 ? '#7d7288' : '#4b4358'); } }
  },
  // its warmth goes to whoever is up: one ribbon of firelight, which winds round them from the feet up and is gone
  cfWarm(q, e, u, dt) {
    const go = clamp(dt / e.at, 0, 1), round = clamp((dt - e.at + 0.1) / (e.life - e.at + 0.08), 0, 1), D = e.x1 < e.x0 ? -1 : 1, P = [], N = 22;
    const at = m => { const k = Math.min(1, m), x = lerp(e.x0, e.x1 - D * 12, smooth(k)), y = lerp(e.y0, e.y1 + 14, k) - 18 * Math.sin(Math.PI * k) + 3 * Math.sin(k * 9); if (m <= 1) return [x, y]; const w = m - 1, an = Math.PI - w * 5.4; return [e.x1 + D * Math.cos(an) * 12 * (1 - 0.35 * w), e.y1 + 14 - w * 34 + Math.sin(an) * 3]; };
    const head = go < 1 ? go : 1 + round, len = 0.62; for (let i = 0; i <= N; i++) { const m = head - len * (i / N); if (m < 0 && i) break; const [x, y] = at(Math.max(0, m)); P.push([x, y, e.k * 3.4 * Math.sin(Math.PI * Math.min(1, 0.16 + (i / N) * 0.84)) * (round > 0.6 ? 1 - (round - 0.6) / 0.4 : 1)]); }
    if (P.length < 3) return; for (let z = 0; z < 3; z++) { const L = [], R = []; P.forEach(([x, y, w], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, W = w * [1, 0.66, 0.3][z]; L.push([x + nx * W, y + ny * W]); R.unshift([x - nx * W, y - ny * W]); }); Duo.poly(q, L.concat(R), CF_T[[3, 2, 0][z]]); }
  },
});
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  cfFeed(S, t) { S.burst(t, { dur: 0.06, f: 2400, f1: 1100, q: 1.2, gain: 0.2 }); S.debris(t + 0.02, 3, 0.09, 1600, 3200, 0.14); },          // an ember dropped into a fire
  cfGrow(S, t) { S.burst(t, { dur: 0.5, f: 260, f1: 900, type: 'lowpass', gain: 0.34 }); S.thump(t, { f0: 90, f1: 46, dur: 0.22, gain: 0.22 }); S.swish(t + 0.04, { dur: 0.4, f0: 300, fp: 900, f1: 500, q: 0.7, gain: 0.16, peak: 0.4 }); S.debris(t + 0.12, 5, 0.35, 1500, 3200, 0.07); },          // it catches: a deep breath of flame, and crackling
  cfShrink(S, t) { S.burst(t, { dur: 0.34, f: 4200, f1: 900, q: 0.7, gain: 0.12 }); S.burst(t, { dur: 0.3, f: 420, f1: 110, type: 'lowpass', gain: 0.24 }); },          // beaten down, hissing
  cfHeal(S, t) { S.burst(t, { dur: 0.45, f: 500, f1: 1100, type: 'lowpass', gain: 0.22 }); S.tone(t + 0.03, 0.5, { type: 'triangle', f0: 392, f1: 440, gain: 0.11, attack: 0.08, air: 0.5 }); S.tone(t + 0.12, 0.5, { type: 'triangle', f0: 587, f1: 587, gain: 0.09, attack: 0.08, air: 0.5 }); },          // warm air, and two soft notes in it
});
if (typeof BoonPop !== 'undefined') { const e0 = BoonPop.event; BoonPop.event = function (V, e) { if (e.type === 'boonRise' && (e.kind === 'cfFeed' || e.kind === 'cfHit' || e.kind === 'cfHeal')) return CfFx.on(V, e); return e0.apply(this, arguments); }; const o0 = BoonPop.on; BoonPop.on = function (V, e) { return o0.call(this, V, e.key === 'campfire' ? Object.assign({}, e, { unit: CfFx.spot }) : e); }; }

// ================================================================ BUBBLE
Object.assign(FIGHT_MODS, { bubble: 0 });          // hers: how hard the burst hits, in her MAG
const BB = { push: 0.15, make: 0.5, pop: 0.06, fly: 0.2 };          // push: of its next turn. The rest is seconds: until it is round them, from the touch to the burst, until the drops arrive
// who gets it: of those standing without one, whoever has the lowest share of their HP
const bbNext = F => F.living('hero').filter(u => !u.bubble && !u.off && !u.passive).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0] || null;
const bbWater = m => !!m && m.el === 'water' && !m.ult && !m.pair && !m.both && !m.scene;
{
  const R0 = fightResolve; fightResolve = function (F, a, b) {
    const r = R0.apply(this, arguments), u = a.actor; if (F.bbHit) { if (a.callOut === F.bbHit.t) a.callOut = null; F.bbHit = null; }
    if (u.side !== 'hero' || a.bbDone || a.counter || !bbWater(a.move) || !modsOf(F, u).bubble || b.i !== a.blows.length - 1) return r;
    a.bbDone = true; const P = fightPresses(a); if (P.length && !P.every(q => q.grade === 'clean')) { F.bbAuto = 0.4; return r; } if (u.down || F.over || !P.length || !F.living('enemy').length) return r;          // (bbAuto: the auto fighter tries it less after a press that was not CLEAN)
    F.bbAuto = 0;
    const t = bbNext(F); if (!t) return r;
    t.bubble = { by: u, at: F.t }; fightEmit(F, 'boonRise', { unit: t, from: u, kind: 'bbMake' }); fightBoon(F, u, 'bubble', F.t + BB.make); return r;
  };
  // a hit that would have cost them HP (what a CLEAN block or a dodge turns aside never reaches the bubble)
  const G0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    dmg = G0.apply(this, arguments); const t = a.target, e = a.actor; if (!(dmg > 0) || !t || t.side !== 'hero' || t.down || !t.bubble || e.side !== 'enemy') return dmg;
    const B = t.bubble; t.bubble = null; b.sidestep = b.bubble = true; F.bbHit = { t, e };          // (sidestep, bbHit: no Slow or status of that hit either)
    const n = e.down || e.off ? 0 : fightDamage(B.by, e, { mag: modsOf(F, B.by).bubble }, { el: 'water' }, 1, F.K), h = sigHit(F, e, e.minHp ? Math.min(n, Math.max(0, e.hp - e.minHp)) : n), tempo = e.down || !n ? null : fightPush(F, e, BB.push);
    fightEmit(F, 'boonRise', { unit: t, from: B.by, foe: e, kind: 'bbPop', dmg: h.dmg, killed: h.killed, tempo }); fightBoon(F, t, 'bubble', F.t + BB.pop); return 0;
  };
  const A0 = fightAfflict; fightAfflict = function (F, u, id, o) { const B = F.bbHit; return B && u === B.t && o && o.by === B.e && FX[id] && FX[id].bad ? null : A0.apply(this, arguments); };          // (some land through a good block)
  const H0 = fightHurt; fightHurt = function (F, u) { const r = H0.apply(this, arguments); if (u.down && u.bubble) u.bubble = null; return r; };          // (it goes with whoever falls)
  // the auto fighter: it wants one bubble standing, and a second one less
  if (typeof autoOptions === 'function') { const O0 = autoOptions; autoOptions = function (F) { const L = O0.apply(this, arguments), u = F.turn; if (u && u.side === 'hero' && modsOf(F, u).bubble && bbNext(F)) { const A = Math.max(1, ...L.filter(o => o.cmd === 'attack').map(o => o.v)); const w = F.bbAuto || (F.living('hero').some(h => h.bubble) ? 0.5 : 1.05); for (const o of L) if (bbWater(MOVES[o.move])) o.v += A * w; L.sort((p, q) => q.v - p.v); } return L; }; }
}

// ---------------------------------------------------------------- what it looks like
const BB_T = ['#f6feff', '#b8ecf8', '#6cc4e6', '#3a86be', '#1f4a7c'], BB_RIM = ['#d8fbff', '#9fe4f6', '#c9c4f6', '#f4c8ea', '#fbeec2', '#b6f2dc'];
const BbFx = {
  W: 25, H: 29,          // half its size
  // the bubble of u as it stands now: c, its middle; k: how big (1: round them); a: how much of it shows
  at(V, u, t) {
    const v = V.of(u), S = v && v.bb; if (!S) return null; const calm = !uiMotion(), g = clamp((t - S.t0) / 0.42, 0, 1), k = g < 1 ? easeOut(g) * (1 + (calm ? 0 : 0.09 * Math.sin(g * Math.PI))) : 1;
    const act = V.F.act && !V.F.act.done && V.F.act.actor === u; S.a = clamp((S.a == null ? 1 : S.a) + (act ? -0.05 : 0.05), 0.4, 1);
    return { v, x: v.x + 1, y: v.y + Math.min(0, v.lift || 0) - 24 - (calm ? 0 : Math.round(Math.sin(t * 1.7 + u.id) * 0.7)), k, a: S.a * v.alpha, calm, S };
  },
  sync(V, t) {
    const F = V.F; if (!F) return;
    for (const v of V.vis) { const u = v && v.u; if (!u || u.side !== 'hero') continue;
      if (v.bb && (v.bb.F !== F || !u.bubble && (v.bb.pop == null || t > v.bb.pop + 0.02) || u.down)) v.bb = null;
      if (u.bubble && !v.bb) v.bb = { F, t0: Math.max(u.bubble.at + BB.make - 0.12, 0), seed: u.id * 7 + 3 };
      const S = v.bb; if (S && !(V.props || []).some(p => p.bb === S)) (V.props = V.props || []).push({ F, bb: S, on: () => v.bb === S && V.vis.includes(v), t0: S.t0, t1: Infinity, y: () => v.y + 0.7, draw: (q, T) => { if (v.bb === S && !CfFx.away(F)) this.draw(V, q, u, T); } }); }
    if (V.props) V.props = V.props.filter(p => !p.bb || p.on());          // (gone with its bubble, or with a fighter who went to the bench)
  },
  // a thin skin with the colours of the light sliding round it, a bright window up on the side the light comes from and a small one across from it
  draw(V, q, u, t) {
    const P = this.at(V, u, t); if (!P || P.a <= 0.02) return; const { k, calm, S } = P, dent = S.pop != null ? clamp((t - S.pop + 0.06) / 0.06, 0, 1) : 0, T = Math.floor(t * 20) / 20;
    q.save(); q.globalAlpha *= P.a; bsKept(S, 'pic', 32, 36, k < 1 || dent ? t : calm ? 0 : T, q, Math.round(P.x), Math.round(P.y), g => this.paint(g, S, k, calm, calm ? 0 : k < 1 || dent ? t : T, dent)); q.restore();
  },
  paint(q, S, k, calm, t, dent) {
    const sd = S.seed, w0 = calm ? 0 : 1, rad = an => 1 + w0 * (0.022 * Math.sin(an * 2 + t * 3.1 + sd) + 0.018 * Math.sin(an * 3 - t * 2.3 + sd)) - dent * 0.2 * Math.max(0, Math.cos(an - (S.from || 0))) ** 3;
    const W = this.W * k, H = this.H * k, x0 = -Math.ceil(W * 1.1), y0 = -Math.ceil(H * 1.1);
    for (let j = y0; j <= -y0; j++) for (let i = x0; i <= -x0; i++) {
      const nx = i / W, ny = j / H, rr = nx * nx + ny * ny; if (rr > 1.26 || rr < 0.46) continue; const r = Math.sqrt(rr), an = Math.atan2(ny, nx), d = (rad(an) - r) * Math.min(W, H); if (d < 0 || d > 7) continue;
      if (d < 1.15) { q.fillStyle = BB_RIM[((((an / 6.283 + t * 0.07 + 0.08 * Math.sin(an * 3 + t)) * 6) % 6) + 6) % 6 | 0]; q.fillRect(i, j, 1, 1); }
      else if (d < 2.3) { if (bayer(i, j) < 0.45 + 0.3 * ny) { q.fillStyle = BB_T[2]; q.fillRect(i, j, 1, 1); } }
      else if (bayer(i, j) < 0.24 * (1 - (d - 2.3) / 4.7) * (1 + 0.5 * ny)) { q.fillStyle = BB_T[1]; q.fillRect(i, j, 1, 1); }
    }
    // the two windows of light: they slide a little along the skin as it turns
    const sl = calm ? 0 : 0.16 * Math.sin(t * 0.9 + sd), arc = (a0, a1, f, w, c) => { const n = Math.ceil(Math.abs(a1 - a0) * W); q.fillStyle = c; for (let i = 0; i <= n; i++) { const m = i / n, an = a0 + (a1 - a0) * m, th = w * Math.sin(Math.PI * (0.12 + 0.76 * m)), R = rad(an) * f; for (let z = 0; z < th; z++) q.fillRect(Math.round(Math.cos(an) * (W * R - z)), Math.round(Math.sin(an) * (H * R - z)), 1, 1); } };
    if (k > 0.4) { arc(-2.75 + sl, -1.95 + sl, 0.86, 3.4, BB_T[0]); arc(-1.8 + sl, -1.66 + sl, 0.86, 2.4, BB_T[0]); arc(0.5 + sl, 0.95 + sl, 0.88, 2, BB_T[1]); }
  },
  on(V, e) {
    const t = V.F.t, u = e.unit, v = V.of(u), d = q => Math.max(0, q - t); if (!v) return;
    if (e.kind === 'bbMake') { const c = SigFx.body(V, e.from), o = SigFx.body(V, u); this.sync(V, t); bsFx(V, 'bbSend', 1e6, { x0: c.x + 8, y0: c.y - 6, u, v, self: u === e.from, x1: o.x, y1: o.y, t0: e.t + 0.04, life: BB.make - 0.12 }); Sfx.play('bbMake', d(e.t + 0.06)); Sfx.play('bbRound', d(e.t + BB.make - 0.1)); return; }
    const f = V.of(e.foe), c = SigFx.body(V, u), T = e.t + BB.pop, at = T + BB.fly, D = f ? Math.sign(f.x - v.x) || 1 : 1, o = f ? SigFx.body(V, e.foe) : { x: c.x + 60 * D, y: c.y };
    if (!v.bb) v.bb = { F: V.F, t0: e.t - 1, seed: u.id * 7 + 3 }; v.bb.pop = T; v.bb.from = Math.atan2((o.y - c.y) / this.H, (o.x - c.x) / this.W);
    bsFx(V, 'bbPop', 1e6, { x: v.x + 1, y: v.y + Math.min(0, v.lift || 0) - 24, tx: o.x, ty: o.y, foe: e.foe, f, D, fly: BB.fly, t0: T, life: BB.fly + 0.12 });
    V.lights.push({ x: c.x, y: c.y, r: 54, col: [150, 226, 255], a: 0.3, t0: T, life: 0.25 }); Sfx.play('bbPop', d(T));
    if (!f || !e.dmg) return;
    if (!e.killed) f.dues = (f.dues || []).filter(q => q.T > t).concat({ T: at, n: e.dmg });
    Fx.kind('bbHit', { x: o.x, y: o.y, D, t0: at, life: 0.42, seed: Math.round(e.t * 97) & 1023, hitBehind: e.foe }); SigFx.struck(V, { unit: e.foe, dmg: e.dmg, killed: e.killed }, at, e.from, 'mend', D);
    if (e.tempo && e.tempo.n > 1e-9) { V.num(e.foe, null, e.foe.y - (f.art.hitY || 25) - 22, e.tempo.less ? 'PUSHED BACK A LITTLE' : 'TURN PUSHED BACK', 'slow', at + 0.14); Sfx.play('slowed', d(at + 0.12)); if (typeof glossMet === 'function' && GLOSS.pushFull) glossMet('pushFull'); }
    Sfx.play('bbHit', d(at));
  },
};
if (typeof View !== 'undefined' && View.draw) {
  const d0 = View.draw; View.draw = function (g, t) { if (this.F && (this.F.units.some(u => u.bubble) || this.vis.some(v => v && v.bb))) BbFx.sync(this, t); return d0.apply(this, arguments); };
  // what the bubble took: they feel a jolt, no more, as when a ward takes all of it
  const l0 = View.enemyLands; View.enemyLands = function (e) {
    if (!e.blow || !e.blow.bubble) return l0.apply(this, arguments); const w = e.warded, M = typeof MageFx !== 'undefined' ? MageFx : null, sh = M && M.shellHit; e.warded = 1; if (M) M.shellHit = () => {};
    try { return l0.apply(this, arguments); } finally { e.warded = w; if (M) M.shellHit = sh; }
  };
}
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // it leaves her book as a small one and swells on the way
  bbSend(q, e, u, dt, t) {
    const v = e.v, k = smooth(u), x1 = v ? v.x + 1 : e.x1, y1 = v ? v.y - 24 : e.y1, x = lerp(e.x0, x1, k), y = lerp(e.y0, y1, k) - (e.self ? 14 : 30) * 4 * k * (1 - k) * 0.5, r = 3 + 6 * Math.sin(Math.PI * Math.min(1, u * 0.7)) ;
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) { const d = r - Math.hypot(i, j); if (d < 0) continue; const X = Math.round(x + i), Y = Math.round(y + j), an = Math.atan2(j, i); if (d < 1.1) fxPx(q, X, Y, BB_RIM[(((an / 6.283 + t * 0.6) * 6) % 6 + 6) % 6 | 0]); else if (i < -r * 0.25 && j < -r * 0.25 && d < 3) fxPx(q, X, Y, BB_T[0]); else if (d < 3 && bayer(X, Y) < 0.34) fxPx(q, X, Y, BB_T[2]); }
    for (let i = 1; i < 5; i++) { const m = smooth(Math.max(0, u - i * 0.07)), X = Math.round(lerp(e.x0, x1, m)), Y = Math.round(lerp(e.y0, y1, m) - (e.self ? 14 : 30) * 2 * m * (1 - m) + 3); if (u > i * 0.07) { q.fillStyle = BB_T[i < 3 ? 1 : 2]; q.fillRect(X, Y, i < 3 ? 2 : 1, i < 3 ? 2 : 1); } }
  },
  // the skin tears open and all of it goes at the one that hit it: long drops, each from its own place on the rim, drawn together as they go
  bbPop(q, e, u, dt) {
    const n = uiMotion() ? 13 : 6, fl = e.f, tx = fl ? SigFx.body(View, e.foe).x : e.tx, ty = fl ? SigFx.body(View, e.foe).y : e.ty;
    for (let i = 0; i < n; i++) { const an = (i / n) * 6.283 + 0.24, late = 0.035 * (0.5 - 0.5 * Math.cos(an)) * (e.D > 0 ? -1 : 1) + 0.03 + 0.02 * hash2(i, 3, e.seed), k = clamp((dt - Math.max(0, late)) / e.fly, 0, 1); if (k >= 1) continue;
      const ax = e.x + Math.cos(an) * 25, ay = e.y + Math.sin(an) * 29, bx = tx - e.D * 6, by = ty + Math.sin(an) * 9, at = m => { const s = m * m * (2 - m), out = 7 * Math.sin(Math.PI * Math.min(1, m * 1.6)); return [lerp(ax, bx, s) + Math.cos(an) * out, lerp(ay, by, s) + Math.sin(an) * out]; }, r = 2.3 + 1.5 * hash2(i, 1, e.seed), P = [];
      for (let z = 0; z <= 13; z++) { const [x, y] = at(Math.max(0, k - z * 0.026 * (0.5 + 1.2 * k))); P.push([x, y, r * Math.pow(1 - z / 13.5, 0.9)]); }
      for (let c = 0; c < 3; c++) for (let z = P.length - 1; z >= 0; z--) { const [x, y, w] = P[z], R = w * [1.15, 0.78, 0.36][c]; if (R < 0.5) { if (c < 2) fxPx(q, Math.round(x), Math.round(y), BB_T[[3, 2, 0][c]]); continue; } if (c === 2 && z > 4) continue; q.fillStyle = BB_T[[3, 1, 0][c]]; const m = Math.ceil(R); for (let j = -m; j <= m; j++) { const h = Math.floor(Math.sqrt(Math.max(0, R * R - j * j))); if (Math.abs(j) <= R) q.fillRect(Math.round(x) - h, Math.round(y) + j, h * 2 + 1, 1); } } }
  },
  // the water breaks over it: one sheet thrown up and past it, ragged at the edge, that falls back in drops
  bbHit(q, e, u, dt) {
    if (!e.on) { e.on = true; const c = SigFx.body(View, e.hitBehind); e.x = c.x; e.y = c.y; }          // (where it is by now: it may be on its way home)
    const g = easeOut(clamp(dt / 0.1, 0, 1)), out = clamp((dt - 0.1) / 0.32, 0, 1), D = e.D, F = [[-1.45, 24, 4], [-1.05, 45, 5.5], [-0.72, 31, 4.5], [-0.34, 54, 6.5], [0.06, 36, 5], [0.34, 47, 5.5], [0.72, 24, 4]], disc = (x, y, r, c) => { q.fillStyle = c; const m = Math.ceil(r); for (let j = -m; j <= m; j++) { const h = Math.floor(Math.sqrt(Math.max(0, r * r - j * j))); if (Math.abs(j) <= r) q.fillRect(Math.round(x) - h, Math.round(y) + j, h * 2 + 1, 1); } };
    // each tongue of it: broad at the root, thin in the middle, a round drop at its end that comes loose, all of it bent over by its weight
    for (let c = 0; c < 3; c++) F.forEach(([an, l, w], i) => {
      const A = an + (hash2(i, e.seed, 1) - 0.5) * 0.18, L = l * (0.88 + 0.24 * hash2(i, e.seed, 2)) * g * (1 + 0.22 * out), ca = Math.cos(A) * D, sa = Math.sin(A), at = s => [e.x - D * 6 + ca * L * s, e.y + sa * L * s + (10 * out + 34 * out * out) * s * s], m = [1, 0.7, 0.34][c];
      for (let z = 0; z <= 22; z++) { const s = z / 22, gone = out * 1.25; if (s < gone - 0.3 && s < 0.86 || c === 2 && s < 0.3) continue; const neck = s > 0.84 ? 0.95 * Math.sin(Math.PI * clamp((s - 0.8) / 0.24, 0, 1)) + 0.12 : 1.15 * Math.pow(1 - s / 0.92, 0.9) + 0.2 * (1 - out), r = w * neck * m * (1 - 0.55 * out); if (out > 0.35 && s > 0.62 && s < 0.84) continue; if (r < 0.45) { if (c < 1) { const [x, y] = at(s); fxPx(q, Math.round(x), Math.round(y), BB_T[3]); } continue; } const [x, y] = at(s); disc(x - (c ? D * 0.6 : 0), y - (c ? 0.8 : 0), r, BB_T[[3, 2, 0][c]]); }
    });
    const n = uiMotion() ? 12 : 5; for (let i = 0; i < n; i++) { const A = -1.4 + 2 * hash2(i, e.seed, 5), sp = 60 + 90 * hash2(i, e.seed, 6), x = Math.round(e.x + Math.cos(A) * D * sp * dt * 1.6), y = Math.round(e.y + Math.sin(A) * sp * dt * 1.5 + 190 * dt * dt); if (u > 0.92) continue; q.fillStyle = BB_T[i % 3 ? 2 : 1]; q.fillRect(x, y, i % 3 ? 1 : 2, 2); }
  },
});
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  bbMake(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 300, f1: 820, gain: 0.13, attack: 0.02, air: 0.5 }); S.drop(t + 0.05, 520, 0.05); S.drop(t + 0.14, 700, 0.045); },          // blown: a round note going up
  bbRound(S, t) { S.tone(t, 0.42, { type: 'sine', f0: 240, f1: 520, gain: 0.13, attack: 0.05, air: 0.6 }); S.ring(t + 0.1, { f: 1240, dur: 0.5, gain: 0.03 }); },          // it closes round them
  bbPop(S, t) { S.tone(t, 0.09, { type: 'sine', f0: 900, f1: 180, gain: 0.16, attack: 0.002 }); S.burst(t, { dur: 0.06, f: 3200, f1: 1200, q: 0.8, gain: 0.2 }); for (let i = 0; i < 5; i++) S.drop(t + 0.03 + i * 0.03, 480 + 130 * (i * 7 % 5), 0.05); },          // it bursts
  bbHit(S, t) { S.burst(t, { dur: 0.3, f: 1800, f1: 380, q: 0.6, gain: 0.3 }); S.thump(t, { f0: 130, f1: 48, dur: 0.16, gain: 0.26 }); S.debris(t + 0.08, 6, 0.3, 1400, 3000, 0.04); },          // a slap of water
});
if (typeof BoonPop !== 'undefined') { const e0 = BoonPop.event; BoonPop.event = function (V, e) { if (e.type === 'boonRise' && (e.kind === 'bbMake' || e.kind === 'bbPop')) return BbFx.on(V, e); return e0.apply(this, arguments); }; }

// ================================================================ the cards
if (typeof BOONS !== 'undefined') Object.assign(BOONS, {
  knockedFlying: { party: true, tier: 2, set: true, name: 'Knocked Flying', text: 'Normal and elite enemies knocked out by an attack or skill fly into the next enemy, deal 25% of their own max HP and delay its turn by 30%. Bosses take less.', mod: { knockedFlying: 0.25 } },
  campfireBoon: { party: true, tier: 2, set: true, name: 'Campfire', text: 'A campfire heals each ally by 1% to 5% of max HP at the start of their turn. It grows with every 3 CLEAN presses and shrinks with every unblocked hit.', mod: { campfire: 0.01 } },
  bubble: { for: 'mage', tier: 2, set: true, name: 'Bubble', text: 'A water spell with every press CLEAN gives the ally with the lowest HP a bubble. It stops one hit, deals water damage to the attacker and delays its turn by 15%.', mod: { bubble: 1 } },
});
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a body thrown head first, at the moment it hits
    knockedFlying: ['...........y...', '...r.....nnnyy.', '...rr...nnnnny.', '....rr..nnnnnyy', '.....rrrnnnnny.', '.....rrrrnnnyy.', '....rrrrrr.y...', '...rrrrrrrr....', '..rrrrRRR.rr...', '.rrr.RRR...rr..', '.rr..RRR.......', '..w...RRR......', '.w..w..RRR.....', 'w..w....RR.....', '..w............'],
    // a flame standing on crossed logs
    campfireBoon: ['.......e.......', '......ee.......', '..e...eee......', '......eFee..e..', '.....eeFFe.....', '....eeFfFee....', '....eFFfFFe....', '...eeFffFFee...', '...eFFfffFFe...', '...eFfffffFe...', '...eeFfffFee...', '.cb.eeFFFee.bc.', '..bbbBeeeBbbb..', '.cbBBbbbbbBBbc.', '.bB..BBBBB..Bb.'],
    // a bubble with somebody in it
    bubble: ['.....iiiii.....', '...iiJJJJJii...', '..iwwJJJJJJJi..', '.iwwJJnnnJJJJi.', '.iwJJnnnnnJJJi.', 'iwJJJnnnnnJJJJi', 'iJJJJJnnnJJJJJi', 'iJJJrrrrrrrJJJi', 'iJJrrrrrrrrrJJi', 'iJJrJrrrrrJrJwi', '.iJJJrrRrrJJwi.', '.iJJJrrJrrJJwi.', '..iJJrrJrrJwi..', '...iiJJJJJii...', '.....iiiii.....'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
