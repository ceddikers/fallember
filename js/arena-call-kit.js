'use strict';
// THE BOSSES YOU CAN CALL: what plays them (docs/plan/86-arena.md 7.1). One of these ultimates (js/arena-calls.js) is a normal move of the engine's: its keys, its hits and its damage work like in any other. This file shows the scene that goes with it, wherever the fight is: what's drawn behind everybody, on the floor, between them and in front, where the camera looks, how dark it gets, what's heard, and where the enemies get thrown.
//
//   ArCallKit.add('callPeacock', {
//     who: 'healer', need: ['arglass']      whose it is, and the places whose painted parts it uses (they get painted when somebody who can call it comes into a fight)
//     song: true                            it's pressed like one of Celestia's songs: the notes lie in the black bar at the bottom
//     start(S)   foes(S, J)                 once, as it starts: what it works out ahead, and what happens to the enemies (CallFoes)
//     count: 'TAP'                          what its keys are called under the picture (TAP 3 / 6)
//     exit: 2.2, bars: 0.6                  when the name goes, and how long before the end the black bars do
//     cam: [[T, x, y, z], ...]              or S => the list. It moves smoothly from one to the next ('cut' as a fifth: at once)
//     dark: [[T, 0..1], ...]                how dark the place gets behind everybody      lit(T, x, S)  the light on the fighters there: { shade, rimL, rimR }
//     back floor front over: (q, T, S)      the layers. mid: [{ y(T, S), draw(q, T, S) }] between the fighters, by how far down the stage they stand
//     snd: [[T, name, opts]]                or S => the list, like the next three. A name can also be a function
//     shakes: [[T, amp, len, dir]]   lights: [[T, x, y, r, [r, g, b], a, life]]   stops: [[T, how long the picture stands still]]
//     neg: [[T, len]]                       black for white, for a hundredth of a breath (never with reduced motion)
//     pos(v, T, S)                          where one of the party is, if not in their place: { x, y, up, flip }
//   });
// T: seconds since the move began. S.L[i]: when key or hit i comes, S.T1: the last of them, S.len: when all of it is over. S.z(T): seconds since the last hit.
const ArCallKit = {
  K: {}, S: null,
  add(id, K) { K.id = id; this.K[id] = K; return K; },
  calm: () => Settings.motion === 'reduced',
  live() { const s = this.S; return s && View.F === s.F ? s : null; },
  T(s) { return View.F.t - s.t0; },
  has(id) { return !!this.K[id]; },
  // is all of it painted that it needs? If not, it's next in line for the painting worker (js/fieldwork.js), and nobody waits for it
  asked: new Set(), missing(id) { const K = this.K[id]; return !K || typeof FIELDS === 'undefined' ? [] : (K.need || []).filter(f => FIELDS[f] && !Stage.cache[f]); },
  ready(id) { const L = this.missing(id); for (const f of L) this.asked.add(f); return !L.length; },
  // (behind a shut door, or at the very last moment: painted on the spot)
  now(id) { for (const f of this.missing(id)) Stage.warmOne(f); }, parts(f) { return FIELDS[f] && FIELDS[f].parts; },
  start(V, a) {
    const K = this.K[a.id]; if (!K) return; this.stop(); this.now(a.id); const F = V.F, S = this.S = { F, a, K, t0: a.t0, done: new Set(), mem: {}, hero: V.of(a.actor), L: a.blows.map(b => b.L - a.t0), foes: F.living('enemy').filter(u => !u.off), n: 0 };
    S.T1 = S.L[S.L.length - 1]; S.tail = a.move.end || 1; S.len = S.T1 + S.tail; S.J = new CallFoes(S); S.z = T => T - S.T1; if (K.start) K.start(S, V); for (const k of ['snd', 'shakes', 'lights', 'stops', 'cam', 'dark', 'neg']) S[k] = typeof K[k] === 'function' ? K[k](S) : K[k] || []; if (K.foes) K.foes(S, S.J);
  },
  stop() { const s = this.S; if (!s) return; this.S = null; if (HeroFx.ult && HeroFx.ult.a === s.a) HeroFx.ult = null; if (s.K.end) s.K.end(s); },
  tick(V, t) {
    const s = this.live(); if (!s) { if (this.S) this.stop(); return; } const T = t - s.t0; if (T > s.len + 0.05 || (V.F.act !== s.a && T > s.T1 + 0.3)) return this.stop();
    const due = (L, k, f) => L.forEach((e, i) => { const id = k + i; if (T >= e[0] && !s.done.has(id)) { s.done.add(id); if (T < e[0] + 0.4) f(e); } });
    due(s.snd, 's', e => { if (typeof e[1] === 'function') e[1](s); else if (SOUNDS[e[1]]) Sfx.play(e[1], 0, e[2]); else console.warn('no sound: ' + e[1]); });
    due(s.shakes, 'k', e => { if (!this.calm()) V.shake = { t0: t, amp: e[1], dir: e[3] || 0, len: e[2] || 0.3, down: !e[3] }; });
    due(s.lights, 'l', e => V.lights.push({ x: e[1], y: e[2], r: e[3], col: e[4], a: e[5], t0: t, life: e[6] }));
    if (s.K.song) this.bells(s, t);
    if (s.K.tick) s.K.tick(s, T, V, t);
  },
  // Celestia's bell: the call, two ticks to count it in, and every answer the moment it's pressed
  bells(s, t) {
    const a = s.a, once = (k, T, f) => { if (t >= T && !s.done.has(k)) { s.done.add(k); if (t < T + 0.3) f(); } }; once('t1', a.answer0 - 0.5, () => Sfx.play('ui')); once('t2', a.answer0 - 0.25, () => Sfx.play('ui')); a.call.forEach((c, i) => once('c' + i, c.t, () => Chimes.ring(c.m, 0)));
    a.call.forEach((c, i) => { const b = a.blows[i], k = 'r' + i; if (s.done.has(k) || (b.pressT === null && !b.grade)) return; s.done.add(k); const g = b.grade && b.grade !== 'clean' && b.grade !== 'good' ? 'miss' : b.pressT !== null ? fightGrade(s.F, b.pressT - b.L) : b.grade; if (g === 'clean' || g === 'good') Chimes.ring(b.note, 0, g === 'clean'); else Sfx.play('hitMiss'); if (s.K.rang) s.K.rang(s, i, g, t - s.t0); });
  },
  // the clock on a hit: one step of the fight held for that long
  rate(t) { const s = this.live(); if (!s || this.calm()) return 1; const T = t - s.t0; for (const e of s.stops) if (T >= e[0] && T < e[0] + STEP) return STEP / Math.max(STEP, e[1]); return 1; },
  key(L, T, k) { let i = 0; if (!L.length || T <= L[0][0]) return L.length ? L[0][k] : 0; while (i + 1 < L.length && L[i + 1][0] <= T) i++; if (i + 1 >= L.length) return L[i][k]; const a = L[i], b = L[i + 1]; return b[4] === 'cut' ? a[k] : lerp(a[k], b[k], (b[0] - a[0]) < 0.01 ? 1 : (k === 1 && L.lin ? 1 : 1) * smooth(clamp((T - a[0]) / (b[0] - a[0]), 0, 1))); },
  cam(s, T) { return { x: this.key(s.cam, T, 1), y: this.key(s.cam, T, 2), z: this.key(s.cam, T, 3) }; },
  // the black bars at the top and bottom, and everything that goes with them: in at the start, out at the end
  cut(s, t) { const T = t - s.t0, o = s.K.bars == null ? 0.6 : s.K.bars; return smooth(clamp(T / 0.3, 0, 1)) * (1 - smooth(clamp((T - (s.len - o)) / (o * 0.8), 0, 1))); },
  draw(k, g, t) { const s = this.live(); if (!s || !s.K[k]) return; const T = t - s.t0; if (T < 0) return; Lens.chunky(q => s.K[k](q, T, s)); },
};
// ---------------------------------------------------------------- the enemies
// Each has a list of what happens to it, and each thing starts from wherever the one before had got it to. Heavy ones only rock and lift a little. The Arena's own bosses, and anybody else whose body isn't simply where they stand, stay where they are: they've got their own way of being hit.
class CallFoes {
  constructor(S) {
    this.S = S; this.L = S.foes.map(u => { const v = View.of(u), A = v.art || {}, K = KITS[u.kind] || {}, st = v.st || {}, tall = A.tall || st.h || 50, own = /^ar[A-Z]/.test(u.kind) || tall > 190, w = own ? 0 : tall > 150 || (K.boss && tall > 110) ? 0.2 : tall > 96 || K.boss ? 0.45 : tall > 74 ? 0.8 : 1; return { u, v, own, w, x: u.x, y: u.y, tall: Math.min(tall, 150), hy: A.hitY || 25, lie: st.w && st.w > st.h * 1.12 ? 0 : -84, piv: Math.round(Math.min(tall * 0.45, 40)), seg: [{ t0: -99, k: 'rest', x: u.x, y: u.y, up: 0, roll: 0 }] }; });
    this.n = this.L.length;
  }
  each(f) { for (let i = 0; i < this.n; i++) f(i, this.L[i]); }
  of(i) { return this.L[((i % this.n) + this.n) % this.n]; }
  add(i, T, s) { const o = this.of(i), G = o.seg; while (G.length > 1 && G[G.length - 1].t0 > T - 1e-6) G.pop(); const a = this.at(i, T); G.push(Object.assign({ t0: T, x: a.x, y: a.y, up: a.up, roll: a.roll }, s)); return this; }
  // thrown up: at its highest after t seconds, h over the floor, and then it falls. dx, dy how far along it is by then, spin how far round (degrees)
  up(i, T, o = {}) { const w = this.of(i).w, t = o.t || 0.36, h = Math.max(10 * w, (o.h == null ? 80 : o.h) * w - this.at(i, T).up), r = w < 0.7; return this.add(i, T, { k: 'fly', vu: 2 * h / t, g: 2 * h / (t * t), vx: (o.dx || 0) * w / t, vy: (o.dy || 0) * w / t, vr: r ? 0 : (o.spin == null ? 180 : o.spin) / t, rock: r ? 12 : 0, hit: true }); }
  // knocked to a place, up off the floor or down on it, in t seconds. then: 'fall' | 'hang' | 'bounce' | 'rest'
  go(i, T, o) { const L = this.of(i), a = this.at(i, T), w = L.w, up = (o.up || 0) * w; return this.add(i, T, { k: 'go', t1: T + (o.t || 0.16), x1: o.x == null ? a.x : w < 1 ? lerp(L.x, o.x, w) : o.x, y1: o.y == null ? L.y : o.y, up1: up, roll1: a.roll + (w < 0.7 ? 0 : o.spin || 0), ease: o.ease || 'out', arc: (o.arc || 0) * w, then: o.then || (up > 0 ? 'fall' : 'bounce'), hit: o.hit !== false, rock: w < 0.7 ? 10 : 0 }); }
  // wherever f(T, i) says: { x, y, up, roll, hurt }
  carry(i, T, f) { return this.add(i, T, { k: 'fn', f, hit: true }); }
  home(i, T, t = 0.45) { const L = this.of(i), a = this.at(i, T); return this.add(i, T, { k: 'go', t1: T + t, x1: L.x, y1: L.y, up1: 0, roll1: Math.round(a.roll / 360) * 360, ease: 'io', arc: a.up > 4 || Math.abs(a.x - L.x) > 20 ? 14 : 0, then: 'rest', hit: false }); }
  lieTo(L, r) { return Math.round((r - L.lie) / 360) * 360 + L.lie; }
  seg(L, s, T, i) {
    const d = T - s.t0; if (s.k === 'rest') return { x: s.x, y: s.y, up: s.up, roll: s.roll, air: false };
    if (s.k === 'fn') { const o = s.f(T, i) || {}; return { x: o.x == null ? s.x : o.x, y: o.y == null ? L.y : o.y, up: o.up || 0, roll: L.w < 0.7 ? clamp(o.roll || 0, -10, 10) : o.roll || 0, air: o.air !== false, hurt: o.hurt }; }
    if (s.k === 'go') {
      const D = s.t1 - s.t0, E = { lin: k => k, in: k => k * k, out: k => 1 - (1 - k) * (1 - k), io: smooth }; if (d < D) { const u = d / D, e = (E[s.ease] || E.lin)(u); return { x: lerp(s.x, s.x1, e), y: lerp(s.y, s.y1, e), up: Math.max(0, lerp(s.up, s.up1, e) + 4 * s.arc * u * (1 - u)), roll: lerp(s.roll, s.roll1, e) - (s.rock ? s.rock * Math.sin(u * 3) : 0), air: s.hit }; }
      const q = d - D; if (s.then === 'hang') return { x: s.x1, y: s.y1, up: s.up1 + 2 * Math.sin(q * 3), roll: s.roll1 + 3 * Math.sin(q * 2.1), air: true }; if (s.then === 'rest') return { x: s.x1, y: s.y1, up: s.up1, roll: s.roll1, air: false };
      return this.fall(L, { x: s.x1, y: s.y1, up: s.up1, roll: s.roll1, vu: s.then === 'bounce' ? 150 * Math.sqrt(L.w) : 0, vx: clamp((s.x1 - s.x) / D * (s.ease === 'in' ? 0.35 : 0.2), -120, 120), g: 620, vr: L.w < 0.7 ? 0 : 90 * Math.sign(s.roll1 - s.roll || 1) }, q);
    }
    return this.fall(L, s, d);
  }
  // up and over, down, one bounce, a slide, and still
  fall(L, s, d) {
    const g = s.g || 620, vu = s.vu || 0, up0 = s.up, disc = Math.sqrt(vu * vu + 2 * g * up0), tf = (vu + disc) / g, vy = s.vy || 0; if (d < tf) return { x: s.x + s.vx * d, y: s.y + vy * d, up: up0 + vu * d - g * d * d / 2, roll: s.roll + (s.vr || 0) * d - (s.rock ? s.rock * Math.sin(Math.min(1, d / tf) * Math.PI) : 0), air: true };
    const vb = Math.min(170, (g * tf - vu) * 0.3), tb = vb > 45 ? 2 * vb / 700 : 0, e = d - tf, X = s.x + s.vx * tf, R = s.roll + (s.vr || 0) * tf, lie = L.w < 0.7 ? 0 : this.lieTo(L, R), k = smooth(clamp(e / Math.max(0.12, tb), 0, 1)); return { x: X + (e < tb ? s.vx * 0.4 * e : s.vx * 0.4 * (tb + 0.18 * (1 - Math.exp(-Math.max(0, e - tb) * 6)))), y: s.y + vy * tf, up: e < tb ? vb * e - 350 * e * e : 0, roll: lerp(R, lie, k), air: e < tb, down: e >= tb };
  }
  at(i, T) {
    const L = this.of(i); if (L.own) { const c = this.S.F && callContact(this.S, L.u); return { x: c.x, y: L.u.y, up: 0, roll: 0, cy: c.y, hurt: 0, own: true }; }
    const G = L.seg; let j = G.length - 1; while (j > 0 && G[j].t0 > T) j--; const o = this.seg(L, G[j], T, i); o.x = clamp(o.x, 26, AW - 22); let h = o.hurt; if (h == null) { if (o.air || o.down) h = 1; else { h = 0; for (let k = j; k >= 0; k--) if (G[k].hit) { h = 1 - smooth(clamp((T - G[k].t0 - 0.2) / 0.3, 0, 1)); break; } } } o.hurt = h; o.cy = o.y - o.up - L.hy; return o;
  }
  // the middle of its body
  body(i, T) { const o = this.at(i, T); return [o.x, o.cy]; }
  // the middle of all of them, on the floor
  mid(T) { let x = 0, y = 0; if (!this.n) return [452, FIGHT_Y]; this.each(i => { const o = this.at(i, T); x += o.x; y += o.y; }); return [x / this.n, y / this.n]; }
}
let CALL_C0 = null; const callContact = (S, u) => { const c = CALL_C0.call(View, { actor: S.a.actor, target: u, move: S.a.move, blows: S.a.blows }); return c && isFinite(c.x) ? c : { x: u.x, y: u.y - 40 }; };
// ---------------------------------------------------------------- put into the picture
if (typeof View !== 'undefined' && typeof HeroFx !== 'undefined') {
  const S = () => ArCallKit.live(), mine = a => { const s = ArCallKit.live(); return s && s.a === a ? s : null; }, foe = (s, v) => s.J.L.findIndex(L => L.u === v.u);
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e.type === 'act' && e.act && ArCallKit.K[e.act.id]) ArCallKit.start(this, e.act); return r; };
  const up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments); ArCallKit.tick(this, t); return r; };
  const rs0 = View.reset; View.reset = function (F) { const r = rs0.apply(this, arguments); ArCallKit.S = null; try { if (F && F.units) for (const u of F.units.concat(F.bench || [])) if (u.side === 'hero' && KITS[u.kind] && ArCallKit.K[KITS[u.kind].ult]) { ArCallKit.ready(KITS[u.kind].ult); if (typeof FieldWork === 'undefined' || !FieldWork.w) ArCallKit.now(KITS[u.kind].ult); } } catch (e) { console.warn(e); } hook(); return r; };
  function hook() { const h0 = View.posHook; if (h0 && h0.arCall) return; const h = function (v, t) { const s = S(); if (s && v.u) { const T = t - s.t0; if (v.u.side === 'hero') { const o = s.K.pos && s.K.pos(v, T, s); if (o) return o; } else { const i = foe(s, v); if (i >= 0 && !s.J.L[i].own) { const o = s.J.at(i, T); return { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(o.up), flip: null }; } } } return h0 ? h0.call(this, v, t) : null; }; if (h0) for (const k in h0) h[k] = h0[k]; h.arCall = true; View.posHook = h; }
  hook();
  if (typeof FieldWork !== 'undefined') { const lf = FieldWork.left; FieldWork.left = function () { const L = lf.apply(this, arguments), w = [...ArCallKit.asked].filter(f => L.includes(f)); return w.length ? w.concat(L.filter(f => !w.includes(f))) : L; }; }
  // what stands in front of everybody in this place, and its lamps, go dark with the rest of it
  const dimmed = (n, f) => function (g) { const s = S(), [d0, d1] = s && s.K.lamps || [0.4, 0.85], k = s ? smooth(clamp((ArCallKit.key(s.dark, View.F.t - s.t0, 1) - d0) / (d1 - d0), 0, 1)) : 0; if (k <= 0) return f.apply(this, arguments); if (k >= 1) return; g.save(); g.globalAlpha *= 1 - k; try { return f.apply(this, arguments); } finally { g.restore(); } };
  Stage.drawFront = dimmed('front', Stage.drawFront); Light.glow = dimmed('glow', Light.glow);
  const po = View.poseOf; View.poseOf = function (v, t) { const r = po.apply(this, arguments), s = S(), i = s && v.u.side !== 'hero' ? foe(s, v) : -1; if (i < 0 || !r || !r.p || s.J.L[i].own) return r; const o = s.J.at(i, t - s.t0), L = s.J.L[i]; let roll = o.roll; if (v.fallT !== null && t >= v.fallT) roll *= 1 - smooth(clamp((t - v.fallT) / 0.25, 0, 1)); r.dx = 0; if (o.up > 0 && !v.art.floats) r.dy = 0; if (Math.abs(roll) > 0.5) r.p = Object.assign({}, r.p, { roll: (r.p.roll || 0) + Math.round(roll / 5) * 5, piv: L.piv }); return r; };
  const fk = View.flinchOf; View.flinchOf = function (v, t) { const s = S(), i = s && v.u.side !== 'hero' ? foe(s, v) : -1; if (i < 0 || s.J.L[i].own) return fk.apply(this, arguments); return v.art.hurt && !(v.fallT !== null && t >= v.fallT) ? (v.hit || (v.hit = { t0: -9, amp: 0, dir: 1, fl: 0 }), s.J.at(i, t - s.t0).hurt) : 0; };
  const rc = View.recoilOf; View.recoilOf = function (v, t) { const s = S(), i = s && v.u.side !== 'hero' ? foe(s, v) : -1; return i >= 0 && !s.J.L[i].own ? null : rc.apply(this, arguments); };
  CALL_C0 = View.contactAt; View.contactAt = function (a) { const s = S(), i = s && a && a.target ? s.J.L.findIndex(L => L.u === a.target) : -1; if (i < 0 || s.J.L[i].own) return CALL_C0.apply(this, arguments); const o = s.J.at(i, this.F.t - s.t0); return { x: o.x, y: o.cy }; };
  // a hit counts and is heard and has its number. What it looks like is the scene's own
  const hl = View.heroLands; View.heroLands = function (e) {
    const s = e.act && mine(e.act); if (!s) return hl.apply(this, arguments); const n = Fx.list.length, l = this.lights.length, f = HeroFx.flashes.length, sh = this.shake, pn = this.punch, v = this.of(s.a.actor), k = v && v.kick, sp = Sfx.play, quiet = e.blow.def.quiet;
    try { if (quiet) Sfx.play = () => {}; return hl.apply(this, arguments); } finally { Sfx.play = sp; Fx.list.length = Math.min(Fx.list.length, n); this.lights.length = Math.min(this.lights.length, l); HeroFx.flashes.length = Math.min(HeroFx.flashes.length, f); this.shake = sh; this.punch = pn; this.warp = null; if (v) v.kick = k || null; if (s.K.land) s.K.land(s, e, this.F.t - s.t0); }
  };
  const r0 = View.rate0; if (r0) View.rate0 = function (t) { return r0.apply(this, arguments) * ArCallKit.rate(t); };
  const sk = View.sharpK; if (sk) View.sharpK = function (t) { const s = S(), k = sk.apply(this, arguments); return s ? k * (1 - ArCallKit.cut(s, t)) : k; };
  const dr = View.draw; View.draw = function (g, t) { const s = S(); if (!s || !s.K.mid) return dr.apply(this, arguments); const T = t - s.t0, keep = (this.props || []).filter(p => !p.arCall); this.props = keep.concat(s.K.mid.map(m => ({ F: this.F, arCall: true, t0: -1, t1: 1e9, y: () => m.y(T, s), draw: q => m.draw(q, T, s) }))); try { return dr.apply(this, arguments); } finally { this.props = this.props.filter(p => !p.arCall); } };
  const df = View.drawFx; View.drawFx = function (q, t) { const r = df.apply(this, arguments), s = S(); if (s && s.K.front && t >= s.t0) s.K.front(q, t - s.t0, s); return r; };
  const fd = Fx.drawFloor; Fx.drawFloor = function (q, t) { const r = fd.apply(this, arguments), s = S(); if (s) { const T = t - s.t0; if (s.K.floor && T >= 0) s.K.floor(q, T, s); s.J.each((i, L) => { if (L.own || L.v.alpha === 0) return; const o = s.J.at(i, T); if (o.up > 8) callShadow(q, o.x, o.y, o.up); }); } return r; };
  for (const n of ['star', 'cut', 'burst', 'slash', 'ring', 'streak']) { const f = Fx[n]; if (f) Fx[n] = function () { const s = S(); if (s && s.F.act === s.a && !s.K.plain) return; return f.apply(this, arguments); }; }
  // the party's own effects for these moves, and the ultimate's own staging
  if (typeof PartyFx !== 'undefined') for (const n of ['act', 'beat', 'land']) { const f = PartyFx[n]; if (f) PartyFx[n] = function (V, a) { const m = n === 'act' ? a : a && a.act, K = m && ArCallKit.K[m.id]; if (K && !K.partyFx) return; return f.apply(this, arguments); }; }
  const ha = HeroFx.act; HeroFx.act = function (V, a) { if (!ArCallKit.K[a.id]) return ha.apply(this, arguments); const own = typeof PartyFx !== 'undefined' && PartyFx.of(a.actor); if (!this.ult || this.ult.a !== a) this.ult = { a, t0: a.t0, hits: 0, dmg: 0, said: [], tally: ultTally, mage: !!V.artOf(a.actor).caster, own }; if (own) PartyFx.act.apply(PartyFx, arguments); };
  const ck = HeroFx.chargeKey; HeroFx.chargeKey = function (V, e) { const K = ArCallKit.K[e.act.id]; if (!K) return ck.apply(this, arguments); if (V.readout && e.d != null) { V.readout.push({ i: e.blow.i, d: e.d, grade: e.grade, what: 'note' }); if (V.readout.length > 3) V.readout.shift(); } if (K.partyFx) PartyFx.beat(V, e); };
  const ld = HeroFx.land; HeroFx.land = function (V, e) { const K = ArCallKit.K[e.act.id]; if (!K) return ld.apply(this, arguments); if (this.ult && this.ult.a === e.act) this.ult.tally(e); if (K.partyFx && PartyFx.of(e.act.actor)) PartyFx.land(V, e); };
  const dc = HeroFx.drawCharge; if (dc) HeroFx.drawCharge = function () { const U = this.ult; if (U && ArCallKit.K[U.a.id]) return; return dc.apply(this, arguments); };
  const cu = HeroFx.cut; HeroFx.cut = function (t) { const s = this.ult && mine(this.ult.a); return s ? ArCallKit.cut(s, t) : cu.apply(this, arguments); };
  const ca = HeroFx.camera; HeroFx.camera = function (t, V, base = { x: AW / 2, y: AH / 2, z: 1 }) { const s = this.ult && mine(this.ult.a); if (!s) return ca.apply(this, arguments); const w = ArCallKit.cut(s, t); if (w <= 0) return null; const c = ArCallKit.cam(s, t - s.t0); return { x: lerp(base.x, c.x, w), y: lerp(base.y, c.y, w), z: lerp(base.z, Math.max(1, c.z), w) }; };
  const dk = HeroFx.dark; HeroFx.dark = function (t) { const s = this.ult && mine(this.ult.a); return s ? ArCallKit.key(s.dark, t - s.t0, 1) : dk.apply(this, arguments); };
  const ex = HeroFx.exitAt; HeroFx.exitAt = function (a) { const K = ArCallKit.K[a.id]; return K && K.exit ? a.t0 + K.exit : ex.apply(this, arguments); };
  const db = HeroFx.drawBack; HeroFx.drawBack = function (g, t) { const r = db.apply(this, arguments); ArCallKit.draw('back', g, t); return r; };
  const dh = HeroFx.drawFlash; HeroFx.drawFlash = function (g, t) { const r = dh.apply(this, arguments), s = S(); if (s) { ArCallKit.draw('over', g, t); const T = t - s.t0; if (s.neg.length && T > 0.15 && !s.done.has('neg0')) { s.done.add('neg0'); g.save(); for (const c of ['saturation', 'difference']) { g.globalCompositeOperation = c; g.fillStyle = '#808080'; g.globalAlpha = 0.01; g.fillRect(-LPAD, -LPAD, 2, 2); } g.restore(); } if (!ArCallKit.calm()) for (const e of s.neg) if (T >= e[0] && T < e[0] + e[1]) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); } } return r; };
  // one of Celestia's: the notes she answers lie in the black bar under the picture, and there's no row of keys besides
  const pr = HeroFx.drawPrompts; HeroFx.drawPrompts = function (t, H) { const U = this.ult, s = U && mine(U.a); if (s && s.K.count) {          // (count: what its keys are called, so what's written under them is 'TAP 3 / 6' and nothing else)
    const m = U.a.move, k = U.a.blows.filter(b => b.input !== 'auto'), n = k.filter(b => b.pressT !== null || b.grade).length; U.a.move = Object.create(m, { team: { value: true } }); try { pr.apply(this, arguments); } finally { U.a.move = m; } if (H >= 30 && n < k.length) uiText(s.K.count + ' ' + (n + 1) + ' / ' + k.length, AW / 2, AH - H + 22, { color: '#b9c0dc', align: 'center', track: 1 }); return;
  } if (!s || !s.K.song) return pr.apply(this, arguments); if (H < 30) return; this.drawTally(U, t, AH - H + 12); if (typeof PartyFx !== 'undefined' && PartyFx.drawSong) { ArCallKit.inBar = true; try { PartyFx.drawSong(t, U.a); } finally { ArCallKit.inBar = false; } } };
  if (typeof PartyFx !== 'undefined' && PartyFx.drawSong) { const ds = PartyFx.drawSong; PartyFx.drawSong = function (t, a) { const K = ArCallKit.K[a.id]; if (!K || !K.song) return ds.apply(this, arguments); const s = mine(a); if (!s || !ArCallKit.inBar || t > a.answer0 + (a.call[a.call.length - 1].t - a.call[0].t) + 0.9) return; const c0 = View.cueSpot, y = AH - 13; View.cueSpot = () => ({ x: AW / 2, y }); try { return ds.apply(this, arguments); } finally { View.cueSpot = c0; } }; }
  const la = Light.at; Light.at = function (x) { const o = la.apply(this, arguments), s = S(); if (s && s.K.lit && View.F) { const n = s.K.lit(View.F.t - s.t0, x, s); if (n) return Object.assign({}, o, n); } return o; };
  // nobody falls before the last hit
  const fh = fightHurt; fightHurt = function (F, u, dmg) { const a = F.act; if (a && ArCallKit.K[a.id] && u.side === 'enemy' && u.hp > 0 && dmg >= u.hp && a.bi < a.blows.length - 1) arguments[2] = dmg = Math.max(0, u.hp - 1); return fh.call(this, F, u, dmg); };
}
// the shadow under somebody off the floor
function callShadow(q, x, y, up, w = 17) { const r = w * (1 - clamp(up / 260, 0, 0.55)); q.fillStyle = '#0a0614'; for (let j = -4; j <= 4; j++) { const n = Math.round(r * Math.sqrt(1 - (j / 4.6) ** 2)); for (let i = -n; i <= n; i++) if (up < 70 || bayer(Math.round(x + i), Math.round(y + j)) > 0.35) q.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); } }
