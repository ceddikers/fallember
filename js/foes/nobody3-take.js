'use strict';
// THE SECRET BOSS, FORM 3: MINE, with the black metal (plan 51, section 3): your own move, the size of a house. Rules: nobTake (nobody-moves.js); who does
// the move: NobTake (nobody-take.js). Two things are different here. The metal turns into your weapon before he starts. And everything is far too big:
//   a blade    he pulls it out of his coat as if it fitted in there, and swings it where yours goes. It is NOB_LONG times as long as yours, and so is everything that comes
//              off it, and he stands that much further back: the trail is always where the blade was (in form 4 it's one of his own three: nobody4-all.js)
//   the rest   the effects are drawn NT_BIG times the size, round him as they leave and round you as they land
const NT_BIG = { spell: 1.75, arrow: 1.9 }, NT_LEN = { hero: 34, duelist: 27 }, NT_OF = { hero: { k: 'hero', wd: 0.55 }, duelist: { k: 'duelist', wd: 1 } };          // (NT_LEN: how long theirs is, hand to point)
const ntK = a => NOB_LONG[nobForm(KITS[a.actor.kind])] || 1;
// how much of its length you see just now: a cut that comes round at you is short while it points at you
const ntLx = (a, p, t) => { const T = a.take, w = smooth(clamp((t - T.t0 + 0.02) / 0.16, 0, 1)) * (a.done ? 1 - smooth(clamp((t - T.bl[T.bl.length - 1].L - 0.12) / 0.16, 0, 1)) : 1), F = T.kind === 'hero' ? 31 : 25.5; return lerp(1, clamp(Math.hypot(p.tx - p.sx, p.ty - p.sy) / F, 0.2, 1.05) * 0.45 + 0.55, w); };          // (not all the way: it's as wide as a door, and you always see most of it)
const ntForm3 = a => !!(a && a.take && a.actor && KITS[a.actor.kind].form === 3);
{
  // the first thing he does: it is your weapon now
  const on0 = View.on; View.on = function (e) {
    const a = e.act; if (e.type === 'act' && ntForm3(a)) { const u = a.actor; if (!KITS[u.kind].four) { nobMetal(this.F, u, a.take.kind); a.take.hm = u.mem.metal.t; } if (a.take.how === 'blade' && !KITS[u.kind].four) { Sfx.play('nobWet', 0.1); Sfx.play('nmRing', 0.84); Sfx.play('tbWhirl', 0.66); } }
    const r = on0.call(this, e); if (e.type === 'land' && ntForm3(a)) { const k = a.take.how === 'blade' ? 1 : 1.3; N3.shake((e.blow.i === a.blows.length - 1 ? 12 : 7) * k, this.dirOf(a.actor), 0.32); Sfx.play('nmRing'); for (const q of [0, 1]) N3.dust(a.target.x + (q ? 26 : -14), a.target.y, 6, 0.03 * q); } return r;
  };
  // how big, and round what: him, and then you, going over in the last third of a second before it lands
  const ov0 = NobShine.over; NobShine.over = function (q, t, C, f) {
    const S = NobTake.now, a = S && S.C === C ? S.a : null; if (!ntForm3(a)) return ov0.call(this, q, t, C, f); const T = a.take, B = a.actor, U = a.target, H = T.bl.filter(b => b.j >= 0).map(b => b.L), n = H.find(L => L > t - 0.25), L = n == null ? t : n, bl = T.how === 'blade', go = smooth(clamp((t - L + 0.34) / 0.3, 0, 1)), k = bl ? ntK(a) : NT_BIG[T.how]; let x = C - lerp(B.x, U.x, go), y = lerp(B.y, U.y, go);
    // (a blade: round whatever point puts the hand of the one it's borrowed from on his, until the first of them lands; from then on that point is you)
    if (bl) { const P = T.piv; x = P ? P.x : C - U.x; y = P ? P.y : U.y; if (H.length && t < H[0]) { const v = View.of(B), f = View.dirOf(B), g = C - S.gv.x + f * NOB_HX, b = v.x + f * NOB_HX; x = C - (k * g - b) / (k - 1); y = (k * S.gv.y - v.y) / (k - 1); T.piv = { x, y }; } y -= 18 - 7 / (k - 1); }
    return ov0.call(this, q, t, C, p => { p.save(); p.translate(x, y); p.scale(k, k); p.translate(-x, -y); try { f(p); } finally { p.restore(); } });
  };
  // the sword in the sprite is put away; the real one is drawn among the fighters
  const bd0 = NobTake.body; NobTake.body = function (v, p, t, a) { bd0.call(this, v, p, t, a); if (!ntForm3(a) || a.take.how !== 'blade') return; if (p.sw > 0.5) { const G = nobRig(p), M = G.B(2.6, -5), c = smooth(clamp(p.ct || 0, 0, 1)), f = v.flip !== (p.fl < 0.5) ? -1 : 1; a.take.hold = { t, c, f, lx: ntLx(a, p, t), hx: G.hand.x, hy: G.hand.y, an: Math.atan2(p.ty - p.sy, p.tx - p.sx), bx: M.x, by: M.y }; } else a.take.hold = null; p.sw = 0; };
}
NobMetal.AT.nobTake = function (a, t, u) {
  const N = NobMetal, M = u.mem.metal, T = a.take; if (!T || T.how !== 'blade' || KITS[u.kind].four) return null; const E = a.done ? t - (a.lastL - a.t0) : -1; if (E > 1.12) return { home: E - 1.12 };
  return { row: t > 0.6 ? Math.min(a.target.y, View.of(u).y) - 1.2 : u.y - 1.5, draw(g, TT) {
    if (t < 0.5) { const k = M.was && M.t >= a.t0 - 0.2 ? M.was : M.k, w = N.foot(u, k), s = t / 0.24; if (s < 1) N.standing(g, u, k, w.x, w.y, TT, 1 - s * s); N.pool(g, w.x, w.y, 17 * Math.sin(Math.min(1, t / 0.46) * Math.PI) ** 0.6, TT); }
    const h = T.hold, O = NT_OF[T.kind]; if (!h || !O || KITS[u.kind].four) return; const v = View.of(u), r = View.recoilOf(v, View.F.t), X = v.x + (r ? r.dx : 0), x = X + h.f * h.hx, y = v.y - (v.lift || 0) + h.hy, out = 1 - h.c; if (out < 0.04) return;
    const c = h.f * Math.cos(h.an), s = Math.sin(h.an), L = NT_LEN[T.kind] * ntK(a) * h.lx * (0.1 + 0.9 * out); g.save(); g.beginPath(); g.rect(-200, -300, 1200, Math.round(Math.max(v.y, a.target.y)) + 316); g.clip();          // (what is too long for the road goes into it)
    N3.stretch(g, O.k, { x: x - c * L * 0.06, y: y - s * L * 0.06 }, { x: x + c * L, y: y + s * L }, TT, O.wd * (0.5 + 0.5 * out) * (h.f < 0 ? -1 : 1)); g.restore();
  } };
};
// WHOEVER IT LANDS ON STAYS IN SIGHT (the user's rule): from the first hit on, all of it is drawn behind them and not over them
{
  let behind = false; const landed = t => { const S = NobTake.now, a = S && S.a; if (!ntForm3(a)) return null; const H = a.take.bl.find(b => b.j >= 0); return H && t >= H.L - 0.01 ? S : null; };
  for (const fn of ['draw', 'drawOver']) { const f0 = Fx[fn]; Fx[fn] = function (q, t) { const L = this.list, S = landed(t); if (!S || behind) return f0.call(this, q, t); this.list = L.filter(e => e.mir !== S.C); const K = this.list.slice(); f0.call(this, q, t); this.list = L.filter(e => e.mir === S.C || this.list.includes(e) || !K.includes(e)); }; }
  const db0 = Fx.drawBehind; Fx.drawBehind = function (q, u, t) {
    const S = landed(t); if (S && u === S.a.target) { const L = this.list; this.list = L.filter(e => e.mir === S.C && !e.hitBehind); const K = this.list.slice(); behind = true; try { this.draw(q, t); this.drawOver(q, t); } finally { behind = false; } const gone = K.filter(e => !this.list.includes(e)); this.list = L.filter(e => !gone.includes(e)); }
    return db0.call(this, q, u, t);
  };
  // (view.js only looks behind a fighter who has something there)
  const on0 = View.on; View.on = function (e) { const a = e.act; if (e.type === 'act' && ntForm3(a)) Fx.kind('ntMark', { hitBehind: a.target, t0: e.t, life: 14 }); return on0.call(this, e); }; FX_KINDS.ntMark = () => {};
}
