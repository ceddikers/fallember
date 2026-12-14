'use strict';
// THE SECRET BOSS, FORM 4: ALL OF IT (plan 51, section 7). Every move he has taken from you in this fight, one after another, each on the fighter it came from. Rules:
// nobody4b-moves.js. The moves themselves are nobTake's (nobody-take.js). Here: the shapes of whoever he took them from come up out of the road behind him, black, with his
// shine round the edge, and one of them goes into him each time he does one. If he has never taken anything: he claps.
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, gl: 0, bo: 1 }, ...o, { adv: 0 });
  P.alLook = A({ pk: 1, pl: 1, rt: 2, tip: 14, ey: 1, cl: 0.2 }); P.alLow = A({ rHx: 4, rHy: -16, lHx: 14, lHy: -17, rt: 16, drop: 3, ff: 7, fb: -6, tip: 6, ey: 1, cl: 0.3 }); P.alLift = A({ rHx: -12, rHy: -38, lHx: 17, lHy: -39, rt: -14, ff: 8, fb: -7, tip: -16, ey: 1, cl: 1.6 });
  P.alNeck = A({ pk: 1, rHx: -6, rHy: -24, pl: 0, lHx: 7, lHy: -41, rt: -4, tip: 22, ey: 1, cl: 0.4 }); P.alNeck2 = A({ pk: 1, rHx: -6, rHy: -24, pl: 0, lHx: 7, lHy: -41, rt: 2, tip: -18, ey: 1, cl: 0.4 }); P.alSee = A({ pk: 1, pl: 1, rt: 6, tip: 10, ey: 2, ff: 7, fb: -6, cl: 0.5 });
  P.alSeeAt = Object.assign({}, P.alSee, { adv: 1 }); P.alOpen = A({ rHx: 7, rHy: -29, lHx: 17, lHy: -30, rt: -6, tip: 4, ey: 1, cl: 0.2 }); P.alClap = A({ rHx: 12, rHy: -29, lHx: 13, lHy: -30, rt: -2, tip: 9, ey: 1, cl: 0.2 });
}
// (the wing goes up with his hands, over the top of them, and settles; while he claps it just hangs)
N4.WING.nobAll = (a, s) => a.all && a.all.L.length ? { an: nobKeyed([[0, 236], [0.6, 224, smooth], [1.02, 284, easeOut], [2.3, 276], [2.75, 236, smooth]], s), sc: nobKeyed([[0, 1], [0.6, 0.9], [1.02, 1.12, easeOut], [2.3, 1.06], [2.75, 1]], s), m: smooth(N4.U(s, 0.35, 0.65)) * (1 - smooth(N4.U(s, 2.35, 2.75))), sp: 0.8 } : { an: 236, sc: 1, m: 0, sp: 0.7 };
const n4AlShape = {          // one of you, as the picture has you now, nearly black, and a line of his three colours round it
  make(v) {
    const mk = () => { const c = document.createElement('canvas'); c.width = 140; c.height = 130; return c; }, a = mk(), g = a.getContext('2d'); if (v && v.st) sprDraw(g, v.st, 70, 112, {}); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.76; g.fillStyle = '#07060c'; g.fillRect(0, 0, 140, 130); g.globalAlpha = 1; return { a, b: mk() };
  },
  // up: how much of it is out of the road; go: how far it is into him
  draw(q, S, x, y, t, up, go, sd, flip) {
    const b = S.b.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, 140, 130); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.drawImage(S.a, i, j); b.globalCompositeOperation = 'source-in'; for (let r = 0; r < 130; r += 3) { b.fillStyle = N4.oil(r / 13 + t * 5 + sd); b.globalCompositeOperation = 'source-atop'; b.fillRect(0, r, 140, 3); } b.globalCompositeOperation = 'source-over'; b.drawImage(S.a, 0, 0);
    const h = Math.round(112 * up), k = 1 - go; if (h < 2 || k <= 0.02) return; q.save(); q.translate(Math.round(x), Math.round(y)); q.scale((flip ? -1 : 1) * k, 1); q.globalAlpha *= Math.min(1, k * 1.6); q.imageSmoothingEnabled = false;
    // (it comes up in strips, each a little out of line with the next, and they settle)
    for (let r = 0; r < h; r += 2) { const w = (1 - up) * 7 * Math.sin(r * 0.4 + t * 18 + sd) + (h - r < 10 && up < 1 ? 3 * Math.sin(t * 40 + r) : 0) + go * 10 * Math.sin(r * 0.2 + t * 20); q.drawImage(S.b, 0, r, 140, 2, -70 + Math.round(w), r - h, 140, 2); } q.restore();
    if (up < 1) for (let i = 0; i < 12; i++) { const z = n => hash2(i, sd, n), s = (z(1) - 0.5) * 44; q.fillStyle = z(2) > 0.6 ? N4.oil(i) : '#07060c'; q.fillRect(Math.round(x + s), Math.round(y - 3 - 16 * Math.abs(Math.sin(up * Math.PI * (1 + z(3))))), 2, 3); }
  },
};
{
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), a = e.act, F = this.F; if (e.type !== 'act' || !a || a.actor.side !== 'enemy' || !KITS[a.actor.kind].four) return r; const H = a.actor, d = this.dirOf(H), Sp = (id, at) => Sfx.play(id, at);
    if (a.id === 'nobAll') {
      if (!a.all.L.length) { for (const t of N4_ALL.clap) Sp('alClapS', t); return r; } Sp('nobCloth', 0.5); Sp('alUp', 0.55); a.all.L.forEach((m, i) => Sp('nobOil', 0.7 + 0.1 * i)); Sp('alNeckS', 1.62); Sp('alNeckS', 1.95);
      const n = a.all.L.length, G = F.n4Sh = a.all.L.map((m, i) => { const row = [1, 2, 0][i % 3], j = Math.floor(i / 3); return { m, S: n4AlShape.make(this.of(m.to)), x: H.x - d * (44 + 34 * j + 9 * row), y: H.y - 27 + 21 * row, t0: a.t0 + 0.65 + 0.1 * i, go: null }; }); this.props = this.props || [];
      for (const [i, g] of G.entries()) this.props.push({ F, t0: g.t0, t1: 1e9, y: () => (F.n4Sh === G && !F.over ? g.y : -1e9), draw: (q, t) => { if (F.n4Sh !== G || F.over) return; const go = g.go == null ? 0 : clamp((t - g.go) / 0.34, 0, 1), v = this.of(H); if (go >= 1) return; const k = go * go; n4AlShape.draw(q, g.S, lerp(g.x + 1.5 * Math.sin(t * 1.6 + i * 2), v.x, k), lerp(g.y, v.y, k), t, easeOut(clamp((t - g.t0) / 0.4, 0, 1)), k, i, d < 0); } });
      N3.dust(H.x - d * 60, H.y + 4, 8, 0.6); return r;
    }
    if (a.id === 'nobTake' && F.n4Sh && H.mem.all) { const g = F.n4Sh.find(z => z.m === H.mem.mine); if (g) { g.go = e.t; Sp('nobOil', 0.1); } } return r;
  };
  // (done, or cut short: whatever is left of them goes back down)
  const up0 = View.update; View.update = function (t) { const r = up0.call(this, t), F = this.F, u = F && F.n4Sh && nobOf(F); if (u && !u.mem.all && !(F.act && F.act.id === 'nobAll') && !(F.act && F.act.id === 'nobTake')) F.n4Sh = null; return r; };
  // (more of them to come: he doesn't stop to enjoy it)
  const on1 = View.on; View.on = function (e) { const r = on1.call(this, e), a = e.act; if (e.type === 'land' && a && a.take && a.n4More && e.blow === a.blows[a.blows.length - 1]) a.move.tail = a.take.how === 'blade' ? [[0.18, 'alSeeAt', 0.16], [0.36, 'alSeeAt', 0], [0.74, 'alSee', 0.36, smooth], [0.88, 'idle', 0.16]] : [[0.18, 'alSee', 0.16], [0.46, 'alSee', 0], [0.7, 'idle', 0.2]]; return r; };
  const cc = ART.nobody.cineCam; ART.nobody.cineCam = function (V, a, t, c) { if (!a || a.id !== 'nobAll' || Settings.motion === 'reduced') return cc.call(this, V, a, t, c); const s = t - a.t0, H = a.actor, d = V.dirOf(H); return N3.cam(c, s, [[0.1, 0.7, { x: H.x - d * (a.all.L.length ? 50 : 0), y: H.y - 38, z: a.all.L.length ? 2 : 2.2 }], [2.2, 2.6, c]]); };
}
// WHAT HE DOES YOUR SWORD MOVES WITH: one of the three that go round him. He puts a hand up, it leaves the ring and drops into it, and after the last cut it goes back. The heavy
// one for the hero's, the long one for the duelist's. As long as what the move throws off is big (NOB_LONG), and its edge in front of every cut.
const N4_LEND = { hero: { i: 2, L: 36 }, duelist: { i: 0, L: 42 } };
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 });
  P.n4Call = A({ rHx: 4, rHy: -50, rt: -8, tip: -18, ey: 1, cl: 0.4 }); P.n4Got = A({ rHx: 8, rHy: -38, rt: 4, tip: 4, ey: 1, drop: 2, ff: 8, fb: -7, cl: 0.9 });
  P.n4Done = Object.assign(A({ rHx: 12, rHy: -34, rt: 2, tip: 10, ey: 1, ff: 8, fb: -6, cl: 0.5 }), { adv: 1 }); P.n4Gone = Object.assign(A({ rHx: 6, rHy: -49, rt: -8, tip: -14, ey: 1, ff: 6, fb: -5, cl: 0.4 }), { adv: 1 });          // (both where he hit you: he goes home after)
  // which way round each of their cuts goes: 1, the angle goes up (on the stage), -1 down
  const ways = a => {
    const S = NobTake.now, T = a.take; if (T.ways || !S || S.a !== a) return T.ways; const A = S.gv.art, f = View.dirOf(a.actor), an = L => { const E = A.edge(poseAt(actionKeys(S.act), A.poses, A.rest, L)), g = E[0], k = E[E.length - 1]; return Math.atan2(k.y - g.y, f * (k.x - g.x)) / D2R; }; let was = 0;
    const R = T.bl.filter(b => !b.def.beat).map(b => { const z = ((an(b.L) - an(b.L - 0.05)) % 360 + 540) % 360 - 180; if (Math.abs(z) > 6) was = Math.sign(z); return { L: b.L, w: was }; }); const g = R.find(r => r.w); for (const r of R) r.w = r.w || (g ? g.w : 1); return (T.ways = R);
  };
  N4.OWN.nobTake = (a, t, v) => {
    const T = a.take, O = T && T.how === 'blade' && N4_LEND[T.kind]; if (!O || t < 0.14 || !v.p) return null; const E = a.done ? t - (a.lastL - a.t0) : -1, e0 = a.n4More ? 0.2 : 0.52, k = E > e0 ? 1 - N4.U(E, e0, e0 + 0.5) : N4.U(t, 0.14, 0.62); if (k <= 0) return null;
    const p = v.p, G = nobRig(p), f = v.flip !== (p.fl < 0.5) ? -1 : 1, TT = a.t0 + t, on = smooth(N4.U(t, 0.6, 0.86)), z = Math.atan2(p.ty - p.sy, f * (p.tx - p.sx)) / D2R, up = f > 0 ? -62 : -118, an = up + (((z - up) % 360 + 540) % 360 - 180) * on, lx = lerp(1, ntLx(a, p, TT), on); let sd = null;
    const W = ways(a); if (W && W.length) { sd = -W[0].w; for (let i = 1; i < W.length; i++) { const g = W[i].L - W[i - 1].L; sd = lerp(sd, -W[i].w, smooth(N4.U(TT, W[i - 1].L + g * 0.35, W[i - 1].L + g * 0.65))); } }
    const r = View.recoilOf(v, View.F.t), o = { k, x: v.x + (r ? r.dx : 0) + f * G.hand.x, y: v.y + (v.lift || 0) + G.hand.y, a: an, sc: 1.18 * NT_LEN[T.kind] * ntK(a) / O.L, wk: 1, lx, side: sd, row: Math.min(a.target.y, v.y) - 1.2, arc: E > 0 ? 34 : 26, spin: E > 0 ? -f : f, floor: Math.max(v.y, a.target.y) + 5 }; return [0, 1, 2].map(i => (i === O.i ? o : null));
  };
  const go0 = NOB_SASS.blade.go; NOB_SASS.blade.go = function (V, v, t, d, a) { if (!KITS[a.actor.kind].four) return go0.apply(this, arguments); const n = a.take.bl.filter(b => b.j >= 0).length, u = a.target; Fx.kind('nobLines', { x: u.x, y: u.y - 22, n: Math.min(n, 4), angs: [-28, 24, -62, 8], t0: t + (a.n4More ? 0.24 : 0.6), life: 0.5 }); Sfx.play('n4Back', a.n4More ? 0.3 : 0.62); };
  const on2 = View.on; View.on = function (e) {
    const a = e.act, mine = a && a.take && a.take.how === 'blade' && a.actor.side === 'enemy' && KITS[a.actor.kind].four; if (e.type === 'act' && mine) a.take.sd = { nobCloth0: 1, 'nobCloth0.2': 1, 'nobPull0.5': 1, 'nobCloth0.78': 1 }; const r = on2.call(this, e);
    if (e.type === 'act' && mine) { Sfx.play('n4Leave', 0.14); Sfx.play('nobGrip', 0.6); } if (e.type === 'land' && mine && !a.n4More && e.blow === a.blows[a.blows.length - 1]) a.move.tail = [[0.26, 'n4Done', 0.16], [0.42, 'n4Done', 0], [0.54, 'n4Gone', 0.1, 'out'], [0.95, 'n4Gone', 0], [1.36, 'mnOut', 0.4, smooth], [1.52, 'idle', 0.2]]; return r;
  };
}
Object.assign(SOUNDS, {
  alUp(S, t) { S.swish(t, { dur: 0.9, f0: 120, fp: 620, f1: 260, q: 0.7, gain: 0.4, peak: 0.6 }); S.tone(t, 1.2, { type: 'sawtooth', f0: 49, f1: 65, gain: 0.07, attack: 0.5 }); },
  alNeckS(S, t) { for (let i = 0; i < 3; i++) S.burst(t + i * 0.035, { dur: 0.02, f: 1700 - 300 * i, q: 2, gain: 0.3 }); },
  alClapS(S, t) { S.burst(t, { dur: 0.05, f: 1300, f1: 700, q: 0.9, gain: 0.5 }); S.burst(t + 0.012, { dur: 0.07, f: 2400, q: 0.8, gain: 0.18 }); },
});
