'use strict';
// THE FIRST SPAR (plan 69 section 3, step 3): what it looks like. The rules, the timing and who has the fire: sister-spar-moves.js. Nothing here changes a hit.
//
// The fire is drawn the same way wherever it is: half a sun behind the head of whoever has it, their weapon alight, embers going up.
//   her          with it she is made of fire. Without it she is what a fire leaves: violet, the ring behind her head grey, her sword only steel
//   Ash's sword  dark while anybody else has it, and what his fire skills throw is ash
//   when it goes  it leaves as a small sun, over the top, once round whoever gets it, and catches behind their head
// She comes out of his sword at the start (ARRIVE.sister1), laughs when she's been hit hard, and at the end she sits down (FALL.sister1).

const S1_STEEL = ['#2a2850', '#5c5a94', '#9c98cc', '#d8d4f6', '#ffffff'], S1_IN = { pull: 0.45, dark: 0.95, form: 1.2, up: 0.95, sun: 2.3, len: 4.5 };
const S1V = { F: null, t: 0, show: null, fly: null, lit: 1, dark: false, ash: false, ashT: -9, done: null, hurt: 0, laughs: 0, later: null };
const s1Pos = (u, dy) => { const v = View.of(u); return v ? { x: v.x, y: v.y + Math.min(0, v.lift || 0) - dy } : { x: u.x, y: u.y - dy }; };
const s1HeadAt = u => { const v = View.of(u); if (!v) return { x: u.x, y: u.y - 31 }; if (u.side === 'enemy') return { x: v.x, y: v.y + Math.min(0, v.lift || 0) - 31 }; if (typeof saiHeadOf === 'function') return saiHeadOf(v); const f = v.art.face || { x: 0, y: -31 }; return { x: v.x + f.x * (v.flip ? -1 : 1), y: v.y + (v.lift || 0) + f.y }; };
// the colours of her light turned to steel while f draws
function s1Cold(f) { const keep = SLT.slice(), g = S1V.glow; S1_STEEL.forEach((c, i) => { SLT[i] = c; }); S1V.glow = true; try { return f(); } finally { keep.forEach((c, i) => { SLT[i] = c; }); S1V.glow = g; } }
{ const g0 = sfxGlow; sfxGlow = function (q, x, y, r, c, a) { return S1V.glow ? g0(q, x, y, r, '170,176,255', a * 0.5) : g0(q, x, y, r, c, a); }; }

// ---------------------------------------------------------------- who has it, frame by frame
const S1_SMEAR = { fire: HERO_SMEAR.slice(), dark: ['#e6e2f0', '#a8a2bc', '#6a647e', '#2c2838'] };
function s1Tick(V, t) {
  const F = V.F, S = F && F.s1;
  if (!S) { if (S1V.F) { S1V.F = null; s1SetDark(false); S1V.ash = false; } return; }
  const her = S.her, W = S1V; if (W.F !== F) Object.assign(W, { F, t, show: S.who, fly: null, lit: S.who === her ? 1 : 0, ashT: -9, done: null, hurt: 0, laughs: 0 });
  const dt = clamp(t - W.t, 0, 0.1); W.t = t; her.sisSolid = 1; her.sisGrow = null;
  if (W.fly && t >= W.fly.t0 + W.fly.dur) { W.show = W.fly.to; W.fly = null; }
  const at = W.fly ? null : W.show, want = at !== her ? 0 : W.done != null && t > W.done + S1_END.back ? 0.5 : 1; W.lit = W.lit < want ? Math.min(want, W.lit + dt / 0.3) : Math.max(want, W.lit - dt / 0.35);
  her.sisLit = Math.round(W.lit * 10) / 10; her.sisCold = W.done != null && at === her && want < 1 ? 0 : 1 - her.sisLit;
  s1Daze(V, her, t);
  const ash = F.units.find(u => u.kind === 'hero'), t0 = F.arrive && F.arrive[her.id], early = t0 != null && t < t0 + S1_IN.dark;
  s1SetDark(!!ash && at !== ash && !early && !(W.done != null && t > W.done + S1_END.back));
  const a = F.act; if (W.dark && a && a.actor === ash) W.ashT = t; W.ash = W.dark && t - W.ashT < 0.35 && t >= W.ashT;
  if (at && at.side === 'hero' && !F.over && !at.down) {
    for (const type of ['s1Halo', 's1Held']) if (!Fx.list.some(e => e.type === type && e.who === at)) Fx.kind(type, { who: at, x: at.x, y: at.y, hitBehind: type === 's1Halo' ? at : undefined, sis: true, t0: t, life: 1e9 });
    if (t >= (W.mote || 0)) { W.mote = t + 0.16; const h = s1Pos(at, 14); Fx.kind('sisMotes', { sis: true, x: h.x, y: h.y, r: 11, n: 2, up: 34, h: 22, seed: Math.floor(t * 50), t0: t, life: 1.1 }); V.lights.push({ x: h.x, y: h.y - 10, r: 34, col: [255, 180, 96], a: 0.13, t0: t, life: 0.24 }); }
  } else if (Fx.list.some(e => e.type === 's1Halo')) Fx.list = Fx.list.filter(e => e.type !== 's1Halo' && e.type !== 's1Held');
}
function s1SetDark(on) { if (S1V.dark === on) return; S1V.dark = on; const C = on ? S1_SMEAR.dark : S1_SMEAR.fire; C.forEach((c, i) => { HERO_SMEAR[i] = c; }); }
const s1DarkNow = () => S1V.dark && S1V.F && App.F === S1V.F && (!App.screen || App.screen === 'fight');
{
  const up = View.update; View.update = function (t) { s1Tick(this, t); return up.call(this, t); };
  // his blade with nothing in it
  const hp = Looks.heroPal, C = new Map(); Looks.heroPal = function (base) { const r = hp.call(this, base); if (!s1DarkNow()) return r; let d = C.get(r); if (!d) { d = Object.assign({}, r, { soul: ['#2c2838', '#4e485e', '#7c758e'], edgeGlow: '#4e485e' }); delete d.chars; delete d.R; delete d.lookR; C.set(r, d); } return d; };
  const lk = Looks.key; Looks.key = function (k) { return lk.call(this, k) + (k === 'hero' && s1DarkNow() ? '|dk' : ''); };
  // and what his fire skills throw is ash: everything drawn as an effect in his turn has the colour taken out of it, except the fire itself
  const ch = Lens.chunky; Lens.chunky = function (fn, op, alpha) {
    if (!S1V.ash) return ch.apply(this, arguments);
    return ch.call(this, q => { const L = S1V.later = []; try { fn(q); } finally { S1V.later = null; } const m = q.getTransform(); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'copy'; q.filter = 'saturate(0.1) brightness(0.92)'; q.drawImage(q.canvas, 0, 0); q.filter = 'none'; q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.22; q.fillStyle = '#7a70a8'; q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.restore(); q.setTransform(m); for (const f of L) f(); }, op, alpha);
  };
  const gl = View.glows; View.glows = function (t) { const L = gl.call(this, t); if (S1V.ash) for (const l of L) { const g = (l.col[0] + l.col[1] + l.col[2]) / 3; l.col = [g * 0.9, g * 0.9, g * 1.05]; l.a *= 0.6; } return L; };
}

// ---------------------------------------------------------------- the fire on whoever has it
const s1On = e => { const u = e.who, v = S1V.show === u && !S1V.fly && !u.down && !u.off ? View.of(u) : null; return v && v.p && (v.alpha == null || v.alpha > 0.4) ? v : null; };
const s1Later = (q, f) => { if (S1V.later) S1V.later.push(f); else f(); };
// half a sun behind their head, the same as hers. In the last of their turns its rays burn low
FX_KINDS.s1Halo = (q, e, u, dt, t) => { const v = s1On(e); if (!v) return; s1Later(q, () => {
  const C = s1HeadAt(e.who), S = S1V.F.s1, low = S.n <= 1 ? 0.5 + 0.12 * Math.sin(t * 11) : 1, g = easeOut(clamp(dt / 0.22, 0, 1)), r = 9.4 * g; sfxGlow(q, C.x, C.y, 26 * low, SFX_G, 0.24);
  for (let k = 0; k < 7; k++) { const A = -Math.PI * (0.98 - k / 6 * 0.96), big = k % 2 ? 0.7 : 1, h = (6 * big + Math.sin(t * 8 + k * 2.1) * 0.8) * low * g, w = 0.19 * big + 0.03, p = (R, b) => ({ x: C.x + Math.cos(A + b) * R, y: C.y + Math.sin(A + b) * R }); sfxPoly(q, [p(r, -w), p(r + h, Math.sin(t * 6 + k) * 0.05), p(r, w)], k % 2 ? SLT[2] : SLT[3], SLT[0]); }
  for (let i = 0; i <= 44; i++) { const A = -Math.PI * (1.05 - i / 44 * 1.1); sfxPx(q, C.x + Math.cos(A) * (r + 1), C.y + Math.sin(A) * (r + 1), 1, 1, SLT[2]); sfxPx(q, C.x + Math.cos(A) * r, C.y + Math.sin(A) * r, 1, 1, SLT[4]); sfxPx(q, C.x + Math.cos(A) * (r - 1), C.y + Math.sin(A) * (r - 1), 1, 1, SLT[3]); }
}); };
// and their weapon alight: all along a blade; on the bow, the staff's crystal or the lantern, one flame
const s1Bow = v => { const E = archRig(v.p), H = v.art.edge ? v.art.edge(v.p) : null, B = E.bow, top = B.tipA.y < B.tipB.y ? B.tipA : B.tipB, o = H ? { x: H[1].x - B.head.x, y: H[1].y - B.head.y } : { x: 0, y: 0 }; return { x: v.x + (top.x + o.x) * (v.flip ? -1 : 1), y: v.y + (v.lift || 0) + top.y + o.y }; };          // (the top end of her bow)
FX_KINDS.s1Held = (q, e, u, dt, t) => { const v = s1On(e), w = e.who; if (!v || v.run && t < v.run.t0 + v.run.dur) return; s1Later(q, () => {
  const low = S1V.F.s1.n <= 1 ? 0.65 : 1, lean = clamp(-(v.x - (e.px == null ? v.x : e.px)) * 1.2, -7, 7); e.px = v.x;
  if (v.art.edge && (w.kind === 'hero' || w.kind === 'duelist')) {
    const E = v.art.edge(v.p), f = v.flip ? -1 : 1, P = [E[0], E[E.length - 1]].map(p => ({ x: v.x + p.x * f, y: v.y + (v.lift || 0) + p.y })), L = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y), n = Math.max(3, Math.round(L / 2.6)), fk = Math.floor(t * 20); sfxGlow(q, (P[0].x + P[1].x) / 2, (P[0].y + P[1].y) / 2, L * 0.7, SFX_G, 0.2);
    for (let i = 1; i <= n; i++) { const k = i / n, x = lerp(P[0].x, P[1].x, k), y = lerp(P[0].y, P[1].y, k), H = (2 + 5.5 * hash2(i, fk, 4)) * (0.55 + 0.6 * k) * low; for (let j = 0; j < H; j++) { const z = j / H; sfxPx(q, x + lean * z * z + Math.sin(t * 15 + i + z * 4) * z * 1.3, y - j, z < 0.45 ? 2 : 1, 1, z < 0.25 ? SLT[4] : z < 0.5 ? SLT[3] : z < 0.78 ? SLT[2] : SLT[1]); } }
  } else { const b = w.kind === 'archer' && typeof archRig === 'function' && v.p ? s1Bow(v) : View.bladeAt(v); slFlame(q, b.x, b.y + 3, 10 * low, t, lean); }
}); };
// on its way: a small sun with a tail, over the top and once round them
const s1Path = (e, k) => { const A = e.a0, B = s1HeadAt(e.to), m = k < 0.72 ? smooth(k / 0.72) : 1, r = k < 0.72 ? 17 * m : 17 * (1 - (k - 0.72) / 0.28), w = e.spin * (Math.PI * 0.9 + Math.max(0, k - 0.45) * 13); return { x: lerp(A.x, B.x, m) + Math.cos(w) * r, y: lerp(A.y, B.y, m) - 44 * 4 * m * (1 - m) + Math.sin(w) * r * 0.55 }; };
FX_KINDS.s1Fly = (q, e, u, dt, t) => {
  const k = dt / e.dur; if (k < 1) {
    for (let i = 22; i > 0; i--) { const z = k - i * 0.02; if (z < 0) continue; const P = s1Path(e, z), g = 1 - i / 23, r = 4.4 * g; for (let j = -Math.ceil(r); j <= r; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)); sfxPx(q, P.x - w, P.y + j - (1 - g) * 5 * hash2(i, Math.floor(t * 30), 2), Math.max(1, Math.round(w * 2)), 1, g > 0.75 ? SLT[4] : g > 0.5 ? SLT[3] : g > 0.25 ? SLT[2] : SLT[1]); } }
    const P = s1Path(e, k); sfxGlow(q, P.x, P.y, 34, SFX_G, 0.55); slSun(q, P, { R: 5, g: 1, f: 0, n: 10, long: 6, short: 3, W: 2, rim: 2, turn: dt * 9 }, t); return;
  }
  const B = s1HeadAt(e.to), f = clamp((dt - e.dur) / 0.34, 0, 1); if (f < 1) slSun(q, B, { R: 11 + 9 * f, g: 1, f, n: 14, long: 13, short: 7, W: 3, rim: 2, turn: e.dur * 9 + f }, t);
};
function s1Send(V, from, to, at, dur, a0) { const W = S1V; if (W.fly) W.show = W.fly.to; W.fly = { from, to, t0: at, dur }; Fx.kind('s1Fly', { sis: true, from, to, a0: a0 || s1HeadAt(from), x: from.x, y: from.y, spin: to.x < from.x ? 1 : -1, t0: at, life: dur + 0.36, dur }); }

{
  const on0 = View.on; View.on = function (e) {
    const S = this.F && this.F.s1; if (S) try { s1Event(this, S, e); } catch (err) { console.error(err); }
    return on0.call(this, e);
  };
}
function s1Event(V, S, e) {
  const t = e.t, her = S.her, W = S1V, soft = Settings.motion === 'reduced';
  if (e.type === 's1Fire') {
    const took = e.why === 'took', at = t + (took ? 0.03 : e.why === 'hit' ? 0.06 : 0.12), dur = e.why === 'swap' ? 0.85 : 0.52, B = took ? V.contactAt && V.F.act ? V.contactAt(V.F.act) : null : null; s1Send(V, e.from, e.unit, at, dur, B || undefined);
    Sfx.play(took ? 's1Take' : 's1Back', at - t); if (!soft && took) V.shake = { t0: t, amp: 4, len: 0.2 };
    const land = at + dur; if (e.why !== 'swap') V.num(e.unit, null, 0, took ? 'TOOK THE FIRE' : e.why === 'hit' ? 'TOOK IT BACK' : 'THE FIRE IS BACK', 'word', land); V.lights.push({ x: e.unit.x, y: e.unit.y - 30, r: 90, col: [255, 180, 96], a: 0.3, t0: land, life: 0.4 }); Sfx.play('ignite', land - t);
  }
  // hit hard, she laughs: a hand up in front of her face and her shoulders going
  if (e.type === 'land' && e.act.actor.side === 'hero' && e.act.target === her) W.hurt += e.dmg || 0;
  if (e.type === 'actEnd' && e.act.actor.side === 'hero') { const v = V.of(her); if (v && W.hurt > her.hpMax * 0.018 && !her.down && !her.broken && W.laughs++ % 2 === 0) { v.react = { kind: 's1Laugh', t0: t }; Sfx.play('s1Laugh', 0.12); } W.hurt = 0; }
  if (e.type === 'yield' && e.unit === her) { const v = V.of(her); W.done = t; v.fallT = t + 0.05; Fx.list = Fx.list.filter(q => q.type !== 's1Halo' && q.type !== 's1Held'); const w = W.fly ? W.fly.to : W.show; if (w && w !== her) { s1Send(V, w, her, t + 0.1, 0.55); Sfx.play('s1Back', 0.1); Sfx.play('ignite', 0.65); } }
}

// ---------------------------------------------------------------- without the fire: quick, plain, in the half light
const s1Bare = k => /B$/.test(k || '');
Object.assign(SIS_PATH, {
  threeB(a) { const { hx, hy } = slHome(a), [b, c, z] = a.blows.map(q => q.L); return [[a.t0 + 0.42, hx, hy, 0], [b - 0.15, 86, 0, 0, 'in'], [b, 27, -1, 0, 'lin'], [b + 0.12, -72, -3, 0, 'lin'], [b + 0.32, -94, 2, 0, 'out3'], [c - 0.14, -92, 3, 0, 'io'], [c, -27, 1, 10, 'in'], [c + 0.14, 44, 0, 70, 'lin'], [c + 0.34, 58, 0, 88, 'out'], [z - 0.14, 40, 0, 94, 'io'], [z, 25, 1, 14, 'in'], [z + 0.05, 23, 2, 0, 'lin'], [z + 0.38, 26, 2, 0, 'lin'], [z + 0.76, hx, hy, 0, 'arc', 34]]; },
  elbowB(a) { const { hx, hy } = slHome(a), t0 = a.t0, [b, z] = a.blows.map(q => q.L); return [[t0 + 0.14, hx, hy, 0], [t0 + 0.5, 30, 3, 0, 'io'], [t0 + 0.66, 6, 13, 0, 'in'], [t0 + 0.82, -20, 4, 0, 'out'], [b - 0.1, -31, 1, 0], [b, -20, -1, 0, 'in'], [z - 0.34, -21, -1, 0], [z - 0.14, -44, 1, 0, 'out'], [z - 0.08, -44, 1, 0], [z, -7, 9, 0, 'in'], [z + 0.3, 78, 7, 0, 'out3'], [z + 0.5, 80, 7, 0], [z + 1.22, hx, hy, 0, 'io']]; },
  roofB(a) { const { hx, hy } = slHome(a), t0 = a.t0, z = a.blows[0].L; return [[t0 + 0.5, hx, hy, 0], [t0 + 0.9, 46, 0, 92, 'out'], [z - 0.16, 32, 0, 104, 'io'], [z, 27, 1, 0, 'in'], [z + 0.5, 27, 1, 0], [z + 0.92, hx, hy, 0, 'arc', 50]]; },
});
SIS_TURN.elbowB = (a, T, p) => {
  const z = a.blows[1].L, t0 = a.t0, H = Math.PI / 2, set = (fl, hd) => Object.assign({}, p, { fl, hd }); if (T < t0 + 0.84) return T > t0 + 0.5 ? set(1, TAU * slK(T, t0 + 0.5, 0.34)) : p;
  if (!slWhole(a) || T < z - 0.34) return p; if (T < z - 0.22) return set(1, H * slK(T, z - 0.34, 0.12)); if (T < z - 0.1) return set(0, H * (1 - slK(T, z - 0.22, 0.12))); if (T < z + 0.5) return set(0, 0);
  if (T < z + 1.12) return set(0, -0.5 * slK(T, z + 0.5, 0.2)); const k = (T - z - 1.12) / 0.26; return k < 0.55 ? set(0, lerp(-0.5, H, smooth(k / 0.55))) : set(1, H * (1 - slK(k, 0.55, 0.45)));
};
for (const k of ['threeB', 'elbowB', 'roofB']) {
  const z = a => a.blows[a.blows.length - 1].L; SIS_NIGHT[k] = () => 0;
  SIS_LIT[k] = (a, T) => ({ len: slWhole(a) ? slK(T, a.t0 + 0.24, 0.12) * (1 - slK(T, z(a) + 0.34, 0.2)) : 1 - slK(T, a.lastL, 0.2), tip: 0 });
  SIS_SKY[k] = (V, g, a, t) => { const n = slK(t, a.t0, 0.3) * (1 - slK(t, slWhole(a) ? z(a) + 0.5 : a.lastL + 0.1, 0.4)); if (n > 0.01) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.62 * n; g.fillStyle = '#6a63b4'; g.fillRect(-LPAD - 60, -LPAD - 60, AW + LPAD * 2 + 120, AH + LPAD * 2 + 120); g.restore(); } return true; };
}
for (const k of ['three', 'elbow', 'roof']) { const l0 = SIS_LIT[k]; if (l0) SIS_LIT[k] = function (a, T) { const l = l0(a, T); return s1Is(a.actor) && S1V.lit < 0.5 ? Object.assign({}, l, { tip: 0, pool: 0 }) : l; }; }
SIS_CAM.threeB = a => { const g = a.target, X = g.x, Y = g.y, [b, c, z] = a.blows.map(q => q.L); return [[a.t0 + 0.4, 'm', 0, -28, 1.3, 1], [b, 'x', X, Y - 30, 1.5, 1], [c + 0.2, 'x', X + 8, Y - 46, 1.45, 1], [z + 0.04, 'x', X + 8, Y - 32, 1.6, 1], [z + 0.4, 'x', X + 20, Y - 30, 1.45, 1], [z + 0.95, 'h', 0, -22, 1.15, 0]]; };
SIS_CAM.elbowB = a => { const g = a.target, X = g.x, Y = g.y, [b, z] = a.blows.map(q => q.L); return [[a.t0 + 0.3, 'm', 0, -28, 1.35, 1], [b - 0.1, 'x', X, Y - 27, 1.8, 1], [Math.max(b, z - 0.4), 'x', X - 4, Y - 27, 1.95, 1], [z + 0.02, 'x', X + 10, Y - 29, 1.55, 1], [z + 0.4, 'x', X + 30, Y - 29, 1.45, 1], [z + 1.2, 'h', 0, -22, 1.15, 0]]; };
SIS_CAM.roofB = a => { const g = a.target, X = g.x, Y = g.y, z = a.blows[0].L; return [[a.t0 + 0.4, 'h', -20, -28, 1.4, 1], [a.t0 + 0.9, 'x', X + 30, Y - 62, 1.35, 1], [z - 0.14, 'x', X + 20, Y - 58, 1.35, 1], [z + 0.04, 'x', X + 12, Y - 30, 1.7, 1], [z + 0.45, 'x', X + 16, Y - 30, 1.5, 1], [z + 1.05, 'h', 0, -22, 1.15, 0]]; };
// one thin bright line through them for each cut, gone almost at once
FX_KINDS.s1Cut = (q, e, u, dt) => { const C5 = e.hot == null ? (e.hot = S1V.lit >= 0.5) && SLT || S1_STEEL : e.hot ? SLT : S1_STEEL, g = easeOut(clamp(dt / 0.06, 0, 1)), f = smooth(clamp((dt - 0.07) / (e.life - 0.07), 0, 1)), c = Math.cos(e.ang), s = Math.sin(e.ang), N = Math.round(e.R * 2); for (let i = 0; i <= N; i++) { const k = i / N; if (k > g || k < f * 0.9) continue; const w = (e.w || 3.2) * Math.pow(Math.sin(Math.PI * clamp(k, 0.02, 0.98)), 1.2) * (1 - f * 0.7), d = k * 2 * e.R - e.R, b = (e.bow || 0) * Math.sin(Math.PI * k), x = e.x + c * d - s * b, y = e.y + s * d + c * b; sfxPx(q, x - 1, y - w / 2 - 1, 3, Math.round(w) + 2, C5[1]); sfxPx(q, x, y - w / 2, 2, Math.max(1, Math.round(w)), C5[3]); if (w > 1.6) sfxPx(q, x, y - w / 5, 2, Math.max(1, Math.round(w * 0.4)), C5[4]); } };
SIS_ACT.threeB = ({ a, v, g, B, T0, S, on, K, dust, cue, shake }) => {
  const C = slCB(a), [b, c, z] = B.map(q => q.L), cut = (i, ang, bow) => { if (on(i) && cue('c' + i, B[i].L - 0.05)) { S('s1Steel', B[i].L - 0.06, { i }); K('s1Cut', { hitBehind: a.target, x: C.x, y: C.y, ang, bow, R: 46 + 6 * i, t0: B[i].L - 0.04, life: 0.3 }); shake(B[i].L, 2 + i * 0.6, 0.14); } };
  if (cue('go', T0 + 0.42)) { S('sisGo', T0 + 0.42); dust(v.x + 8, v.y, T0 + 0.42, 1, 7, 9); } cut(0, Math.PI, 5); cut(1, -Math.PI / 4, -8); cut(2, Math.PI / 2 + 0.25, 6);
  if (cue('s1', b + 0.13)) S('sisSkid', b + 0.13, { short: 1 }); for (let i = 0; i < 3; i++) if (cue('sa' + i, b + 0.12 + i * 0.06)) dust(v.x - 6, v.y, b + 0.12 + i * 0.06, -1, 3, 6 - i);
  if (on(1) && cue('k2', c - 0.13)) { S('sisHop', c - 0.13, { i: 1 }); dust(v.x - 4, v.y, c - 0.13, -1, 5, 8); } if (on(2) && cue('l3', z + 0.05)) { S('sisLand', z + 0.05); dust(g.x + 24, g.y, z + 0.05, 1, 6, 8); }
  if (a.done && slWhole(a) && cue('h', z + 0.4)) { S('sisHop', z + 0.4, { i: 2 }); } if (a.done && slWhole(a) && cue('hl', z + 0.76)) { S('sisLand', z + 0.76); dust(a.actor.x, a.actor.y, z + 0.76, 0, 5, 7); }
};
SIS_ACT.elbowB = ({ a, v, g, B, T0, S, on, K, dust, cue, shake }) => {
  const C = slCB(a), [b, z] = B.map(q => q.L); if (cue('go', T0 + 0.14)) { S('sisGo', T0 + 0.14); dust(v.x + 6, v.y, T0 + 0.14, 1, 7, 9); } if (cue('tw', T0 + 0.52)) S('sisSpin', T0 + 0.52);
  if (on(0) && cue('t', b)) { S('sisBonk', b); K('s1Pop', { hitBehind: a.actor, x: g.x - 7, y: g.y - 26, t0: b, life: 0.3 }); shake(b, 2.4, 0.14); }
  if (on(1)) { if (cue('c', z - 0.05)) { S('s1Steel', z - 0.06, { i: 2 }); K('s1Cut', { hitBehind: a.target, x: C.x + 4, y: C.y, ang: -0.12, bow: -7, R: 56, w: 4, t0: z - 0.04, life: 0.32 }); shake(z, 3.6, 0.18); } if (cue('sk', z + 0.14)) S('sisSkid', z + 0.14, { short: 1 }); for (let i = 0; i < 4; i++) if (cue('sd' + i, z + 0.12 + i * 0.05)) dust(v.x - 6, v.y, z + 0.12 + i * 0.05, -1, 3, 7 - i); }
  if (a.done && slWhole(a)) [0.62, 0.88, 1.12].forEach((T, i) => { if (cue('b' + i, z + T)) S('sisStep', z + T); });
};
SIS_ACT.roofB = ({ a, v, g, B, T0, S, on, K, dust, cue, shake }) => {
  const C = slCB(a), z = B[0].L; if (cue('up', T0 + 0.5)) { S('sisLeap', T0 + 0.5); dust(v.x - 4, v.y, T0 + 0.5, -1, 6, 9); dust(v.x + 4, v.y, T0 + 0.5, 1, 6, 9); }
  if (on(0)) { if (cue('dv', z - 0.14)) S('sisDive', z - 0.14); if (cue('c', z - 0.04)) { S('s1Steel', z - 0.05, { i: 1 }); K('s1Cut', { hitBehind: a.target, x: C.x + 6, y: C.y - 4, ang: Math.PI / 2 + 0.42, bow: 9, R: 52, w: 4.4, t0: z - 0.04, life: 0.34 }); S('sisLand', z, { big: 1 }); for (const m of [-1, 1]) dust(g.x + 22 + 10 * m, g.y + 2, z + 0.03, m, 6, 9); shake(z, 5, 0.24); } }
  if (a.done && slWhole(a) && cue('fh', z + 0.52)) { S('sisHop', z + 0.52, { i: 1 }); dust(v.x, v.y, z + 0.52, -1, 5, 7); } if (a.done && slWhole(a) && cue('ln', z + 0.92)) { S('sisLand', z + 0.92); dust(a.actor.x, a.actor.y, z + 0.92, 0, 6, 7); }
};
FX_KINDS.s1Pop = (q, e, u, dt, t) => s1Cold(() => FX_KINDS.sisPop(q, e, u, dt, t));
{ const A = ART.sister, ov = A.drawOver; A.drawOver = function (q, v, t) { const a = View.F && View.F.act; if (a && a.actor === v.u && a.move && S1V.lit < 0.5 && s1Is(v.u)) return s1Cold(() => ov.call(this, q, v, t)); return ov.call(this, q, v, t); }; }

// ---------------------------------------------------------------- out of his sword
// It is only his sword, burning as it always does. The fire stands up off it, goes over to where she'll be, and turns into somebody
sisPose('s1T', [[-2, 14, 3], [5, -6, 0, 2], [-7, 11, 50], [-2.8, -0.1], 0.3, [10, -12, 74]], { adv: 0, face: 0.2 });
FX_KINDS.s1Pull = (q, e, u, dt, t) => {          // the stream of it, off the blade and round into her
  const v = View.of(e.ash), her = e.her, E = v && v.p && v.art.edge ? v.art.edge(v.p) : null, f = v && v.flip ? -1 : 1, P = E ? [E[0], E[E.length - 1]].map(p => ({ x: v.x + p.x * f, y: v.y + p.y })) : [{ x: e.ash.x + 10, y: e.ash.y - 20 }, { x: e.ash.x + 26, y: e.ash.y - 30 }];
  for (let i = 0; i < 170; i++) { const h = j => hash2(i, j, 91), t0 = 1.05 * Math.pow(i / 170, 0.85), s = (dt - t0) / (0.5 + 0.25 * h(1)); if (s < 0 || s > 1) continue; const k = s * s * (3 - 2 * s), a = P[0], b = P[1], z = 0.2 + 0.8 * h(2), x0 = lerp(a.x, b.x, z), y0 = lerp(a.y, b.y, z), w = t0 * 5 + s * 7, R = (1 - s) * 5 + 13 * Math.sin(Math.PI * Math.min(1, s * 1.02)) * (0.5 + h(3)), x = lerp(x0, her.x, k) + Math.cos(w) * R * k, y = lerp(y0, her.y - 4 - 34 * clamp((dt - 0.6) / 0.9, 0, 1) * h(4), k) - 38 * 4 * k * (1 - k) * (0.6 + 0.5 * h(5)) + Math.sin(w) * R * 0.4, r = (h(6) < 0.3 ? 3 : 2) * (1 - 0.3 * s); sfxPx(q, x - r / 2, y - r / 2, Math.round(r), Math.round(r), s < 0.25 ? SLT[4] : s < 0.6 ? SLT[3] : h(7) < 0.5 ? SLT[2] : SLT[1]); if (h(8) < 0.4) sfxPx(q, x - 3 * (1 - s), y + 2, 1, 1, SLT[1]); }
  const g = clamp(dt / 0.3, 0, 1) * (1 - smooth(clamp((dt - 1.1) / 0.5, 0, 1))); sfxGlow(q, (P[0].x + P[1].x) / 2, (P[0].y + P[1].y) / 2, 30, SFX_G, 0.45 * g); sfxGlow(q, her.x, her.y - 20, 46, SFX_G, 0.4 * smooth(clamp((dt - 0.5) / 0.5, 0, 1)) * (1 - smooth(clamp((dt - 1.5) / 0.6, 0, 1))));
};
// (the camera: on Ash and his sword, over with the fire as it goes, and in on her)
// Each row: when, where the middle of the picture is from her, how close. The fight's own camera is under this one, so it is taken out again.
const S1_SHOT = [[0, -184, -26, 2.2], [0.6, -184, -26, 2.45], [1.35, -96, -36, 1.8], [2.2, -5, -29, 2.6], [3.6, -4, -29, 2.95]];
function s1Shot(i) {
  const F = App.F, her = F && F.s1 && F.s1.her, t0 = her && F.arrive && F.arrive[her.id], s = t0 == null ? 0 : F.t - t0, K = S1_SHOT; if (!her) return i === 3 ? 1 : 0; let k = 0; while (k < K.length - 2 && s > K[k + 1][0]) k++;
  const at = j => lerp(K[k][j], K[k + 1][j], smooth(clamp((s - K[k][0]) / (K[k + 1][0] - K[k][0]), 0, 1))), c = View.camNow || { x: AW / 2, y: AH / 2, z: 1 }, I = F.intro;
  if (i === 1) return AW / 2 + (her.x + at(1) - c.x) * c.z - her.x; if (i === 2) return AH / 2 + (her.y + at(2) - c.y) * c.z - her.y;
  return at(3) / c.z / (I ? lerp(1.6, 1.75, clamp((F.t - I.open) / (I.pull - I.open), 0, 1)) : 1.7);
}
ARRIVE.sister1 = {
  len: S1_IN.len, star: true, cam: { get dx() { return s1Shot(1); }, get dy() { return s1Shot(2); }, get z() { return s1Shot(3); } },
  keys: [[0, 's1T'], [1.95, 's1T'], [2.3, 'n5b', 0.3], [2.62, 'eS1', 0.2, 'out'], [2.78, 'eS2', 0.12, 'out'], [2.92, 'eS1', 0.14, 'in'], [3.2, 'eP', 0.2, 'out'], [3.85, 'eP'], [4.1, 'up', 0.2], [4.4, 'idle', 0.24]],
  at(v, s, p) {
    const u = v.u, k = clamp((s - S1_IN.form) / S1_IN.up, 0, 1); u.sisGrow = k < 1 ? k : null; u.sisCold = 0; u.sisLit = s < S1_IN.sun ? 0 : Math.round(clamp((s - S1_IN.sun) / 0.12, 0, 1) * 10) / 10;
    if (s < 2.15) p.hd = (p.hd || 0) - TAU * 1.75 * Math.pow(1 - clamp((s - S1_IN.form) / 0.95, 0, 1), 1.6); return { alpha: s < S1_IN.form ? 0 : 1 };
  },
  cues: [
    [S1_IN.pull, (V, v, t) => { const h = V.F.units.find(q => q.kind === 'hero') || V.F.living('hero')[0]; Fx.kind('s1Pull', { sis: true, ash: h, her: v.u, x: h.x, y: h.y, t0: t, life: 1.9 }); Sfx.play('s1Form'); Sfx.play('sisLight', 0.1); }],
    [S1_IN.form, (V, v, t) => { Fx.kind('sisPrint', { sis: true, floor: true, x: v.u.x, y: v.u.y + 1, k: 2.6, seed: 1, t0: t, life: 1.3 }); Fx.kind('sisMotes', { sis: true, x: v.u.x, y: v.u.y, r: 22, n: 40, up: 90, h: 10, lag: 0.9, seed: 4, t0: t, life: 2 }); Sfx.play('sisSpin', 0.3); }],
    [S1_IN.sun, (V, v, t) => { Fx.kind('s1Catch', { sis: true, hitBehind: v.u, who: v.u, x: v.u.x, y: v.u.y - 31, t0: t, life: 0.5 }); Sfx.play('sisGlint', 0, { long: 1 }); Sfx.play('ignite'); V.lights.push({ x: v.u.x, y: v.u.y - 31, r: 120, col: [255, 180, 96], a: 0.35, t0: t, life: 0.6 }); if (Settings.motion !== 'reduced') V.shake = { t0: t, amp: 2, len: 0.2 }; }],
    [2.92, (V, v, t) => { Sfx.play('sisHop', 0, { i: 1 }); Fx.kind('sisPrint', { sis: true, floor: true, x: v.u.x, y: v.u.y + 1, seed: 2, t0: t, life: 0.9 }); }], [3.2, () => Sfx.play('sisHm')],
  ],
};
FX_KINDS.s1Catch = (q, e, u, dt, t) => { const C = s1HeadAt(e.who), f = clamp(dt / e.life, 0, 1); slSun(q, C, { R: 11 + 12 * f, g: 1, f, n: 14, long: 16, short: 8, W: 3.4, rim: 2, turn: f * 0.8 }, t); };

// ---------------------------------------------------------------- hit hard; and had enough
sisPose('s1La', [[-3, 13, -6], [5, -5], [-7, 10, 46], [-2.7, -0.35], 0.1, [7, -3, 66]], { adv: 0, face: 0.9 });
sisPose('s1Lb', [[-1, 12, 4], [5, -5], [-7, 10, 43], [-2.7, -0.3], 0.1, [7, -2, 60]], { adv: 0, face: 0.8, jy: 1 });
REACT.s1Laugh = { life: 1.1, keys: [[0, 'idle'], [0.14, 's1La'], [0.28, 's1Lb'], [0.4, 's1La'], [0.52, 's1Lb'], [0.64, 's1La'], [0.86, 's1La'], [1.1, 'idle']] };
sisPose('s1Wa', [[-5, 13, -9], [7, -9], [-9, 14, 58], [-2.2, 0.3], 0.3, [11, -14, 76]], { adv: 0, face: 0.6 });          // (going back a step, arms out)
sisPose('s1Wb', [[-7, 11, -7], [6, -8, 5, 0], [-10, 15, 52], [-2.3, 0.1], 0.2, [12, -14, 66]], { adv: 0, face: 0.8 });
sisPose('s1Sa', [[-6, 3, -7], [16, 12, 1, 2], [-12, 13, 20], [-2.9, -0.12], 0.1, [-9, -12, 20]], { adv: 0, face: 0.8 });          // (down she goes: sat on the floor, legs out in front, both hands behind her)
sisPose('s1Sb', [[-6, 3.4, -12], [16, 12, 3, 1], [-13, 13, 20], [-2.9, -0.12], 0.1, [-10, -12, 20]], { adv: 0, face: 1 });          // (head back, laughing)
sisPose('s1Sc', [[-5, 3, 0], [16, 11, 1, 3], [-12, 13, 20], [-2.9, -0.12], 0.1, [6, -4, 40]], { adv: 0, face: 1 });          // (wiping her eyes)
// off balance: down on one knee on her sword, getting her breath back, until she's up again
{ const P = ART.sister.poses, K = P.kneel; if (K) P.s1Kn = Object.assign({}, K, { crouch: (K.crouch || 0) + 1.6, head: (K.head || 0) + 4 }); REACT.s1Down = { life: 0.5, keys: [[0, 'hurt'], [0.24, 'kneel', 0.24, 'out'], [0.5, 'kneel']] }; REACT.s1Pant = { life: 1.3, keys: [[0, 'kneel'], [0.45, P.s1Kn ? 's1Kn' : 'kneel', 0.45], [1.3, 'kneel', 0.7]] }; }
function s1Daze(V, her, t) { const v = V.of(her), W = S1V; if (!v || !her.broken || her.down) { W.dz = false; return; } if (v.dazeT != null && t < v.dazeT) return; const r = v.react; if (r && REACT[r.kind] && t < r.t0 + (r.kind === 's1Down' || r.kind === 's1Pant' ? REACT[r.kind].life : 0.3)) return; v.react = { kind: W.dz ? 's1Pant' : 's1Down', t0: t }; W.dz = true; }
const S1_END = { sit: 0.95, back: 3.1 };
// (the camera at the end: in on her as she sits, then out far enough for Ash too, as the spark goes to him)
{ const c0 = View.camera; View.camera = function (t) {
  const c = c0.call(this, t), S = this.F && this.F.s1, d = S && S1V.F === this.F && S1V.done != null ? t - S1V.done : -1; if (d < 0.3 || Settings.motion === 'reduced') return c; const v = this.of(S.her), h = this.F.units.find(q => q.kind === 'hero'); if (!v) return c;
  const k = smooth(clamp((d - 0.3) / 0.7, 0, 1)) * (1 - smooth(clamp((d - 4.7) / 0.9, 0, 1))), m = h ? smooth(clamp((d - 2.15) / 0.6, 0, 1)) : 0, x = lerp(v.x - 14, h ? (v.x + h.x) / 2 : v.x, m), y = lerp(v.y - 24, v.y - 34, m), z = lerp(2.5, 1.95, m); return { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) };
}; }
FALL.sister1 = {
  len: 5.2, lie: 1e9,
  keys: [[0, 'hurt'], [0.22, 's1Wa', 0.18, 'out'], [0.5, 's1Wb', 0.24], [0.66, 's1Wa', 0.16], [S1_END.sit, 's1Sa', 0.24, 'in'], [1.25, 's1Sa'], [1.42, 's1Sb', 0.17], [1.54, 's1Sa', 0.12], [1.66, 's1Sb', 0.12], [1.78, 's1Sa', 0.12], [1.9, 's1Sb', 0.12], [2.06, 's1Sa', 0.16], [2.3, 's1Sc', 0.24], [2.75, 's1Sc'], [3.05, 's1Sa', 0.3], [5.2, 's1Sa']],
  at(v, s) { return { dx: 12 * smooth(clamp(s / 0.66, 0, 1)), alpha: 1 }; },
  cues: [
    [0.22, (V, v, t) => { Sfx.play('sisStep'); Fx.kind('sisDust', { sis: true, x: v.x, y: v.y, d: 1, n: 4, r: 6, seed: 1, t0: t, life: 0.4 }); }], [0.5, () => Sfx.play('sisStep')],
    [S1_END.sit, (V, v, t) => { Sfx.play('s1Plop'); for (const d of [-1, 1]) Fx.kind('sisDust', { sis: true, x: v.x + d * 4, y: v.y + 1, d, n: 7, r: 10, seed: 3 + d, t0: t, life: 0.6 }); Fx.kind('sisMotes', { sis: true, x: v.x, y: v.y, r: 18, n: 26, up: 70, h: 10, seed: 9, t0: t, life: 1.6 }); if (Settings.motion !== 'reduced') V.shake = { t0: t, amp: 2.4, len: 0.18 }; }],
    [1.4, () => Sfx.play('s1Laugh', 0, { long: 1 })],
    // and one spark of it goes home
    [S1_END.back - 0.72, (V, v, t) => { const h = V.F.units.find(q => q.kind === 'hero'); if (!h || h.down) return; Fx.kind('s1Fly', { sis: true, from: v.u, to: h, a0: s1Pos(v.u, 24), x: v.x, y: v.y, spin: 1, t0: t, life: 0.7 + 0.36, dur: 0.7 }); Sfx.play('s1Take'); Sfx.play('ignite', 0.7); }],
  ],
};

// ---------------------------------------------------------------- the words
if (typeof FOE_WORD !== 'undefined') FOE_WORD.sister1 = 'She';
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  s1Take(S, t) { S.noise(t, 0.55, { filter: 'bandpass', f0: 420, f1: 3400, q: 0.9, gain: 0.3, attack: 0.3 }); [587, 740, 880, 1175].forEach((f, i) => S.tone(t + i * 0.11, 0.7, { type: 'sine', f0: f, f1: f, gain: 0.05, attack: 0.004 })); S.thump(t, { f0: 160, f1: 60, dur: 0.14, gain: 0.4 }); },
  s1Back(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 2600, f1: 480, q: 0.9, gain: 0.26, attack: 0.2 }); [1175, 880, 740, 587].forEach((f, i) => S.tone(t + i * 0.1, 0.5, { type: 'sine', f0: f, f1: f, gain: 0.04, attack: 0.004 })); },
  s1Steel(S, t, o = {}) { const f = [1, 1.12, 0.84][(o.i || 0) % 3]; S.noise(t, 0.13, { filter: 'bandpass', f0: 1500 * f, f1: 5600 * f, q: 1.4, gain: 0.26, attack: 0.05 }); S.burst(t + 0.06, { dur: 0.01, f: 4800 * f, q: 1.6, gain: 0.3 }); for (const [m, a] of [[1, 0.026], [2.76, 0.014]]) S.tone(t + 0.06, 0.26, { type: 'sine', f0: 1720 * f * m, f1: 1705 * f * m, gain: a, attack: 0.001 }); },
  s1Laugh(S, t, o = {}) { const n = o.long ? 6 : 4; for (let i = 0; i < n; i++) { const w = t + i * 0.12, f = 900 - i * 34 + (i % 2) * 60; S.tone(w, 0.085, { type: 'triangle', f0: f * 1.12, f1: f * 0.9, gain: 0.045, attack: 0.008 }); S.tone(w, 0.07, { type: 'sine', f0: f * 2.1, f1: f * 1.8, gain: 0.014, attack: 0.008 }); S.noise(w, 0.05, { filter: 'bandpass', f0: 1700, f1: 1300, q: 2, gain: 0.05, attack: 0.006 }); } },
  s1Form(S, t) { S.noise(t, 1.5, { filter: 'bandpass', f0: 260, f1: 1900, q: 0.8, gain: 0.3, attack: 0.9 }); S.thump(t, { f0: 130, f1: 50, dur: 0.24, gain: 0.5 }); [294, 440, 587].forEach((f, i) => S.tone(t + 0.5 + i * 0.22, 1.5, { type: 'sine', f0: f, f1: f, gain: 0.035, attack: 0.2 })); },
  s1Plop(S, t) { S.thump(t, { f0: 190, f1: 60, dur: 0.14, gain: 0.6 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 1000, f1: 240, gain: 0.2, attack: 0.004 }); S.burst(t + 0.1, { dur: 0.012, f: 2600, q: 2.4, gain: 0.16 }); },
});
