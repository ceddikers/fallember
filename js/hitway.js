// Which way a blow sends whoever it lands on.
//
// The party's reactions (view.js REACT, anim63.js) all go one way: back, to the left, as if everything came from in front of
// them. A blow from behind sends them forward instead, and one from straight above puts them down on their knees where they are.
//
// An enemy says so itself, with art.hitWay = (a, b, h, i) => ({ x, y }): which way the blow (b, number i) is going as it gets to h.
// x: -1 left (what it's always been) .. 1 right. y: 1 straight down. Nothing: as it was. Only the enemies that have one are touched.
{
  const KIND = { hurt: 1, flinch63: 1, thrown63: 1, braced: 1 }, STAY = { sth: 1, drop: 1, crouch: 1, bo: 1, bx: 0, hx: 0 };
  // the blow this reaction is for: the last one that got to them (a missed block is only known up to 0.2 s after it)
  const find = (u, q) => {
    const F = View.F; let best = null, d = 0.26;
    for (const a of F ? [F.act, F.lastAct] : []) {
      if (!a || !a.blows || !a.actor || a.actor.side !== 'enemy') continue; const v = View.of(a.actor), way = v && v.art.hitWay; if (!way) continue;
      a.blows.forEach((b, i) => { if (b.L == null || (b.tgt || a.target) !== u) return; const e = Math.abs(q.t0 - b.L); if (e < d) { d = e; best = () => way(a, b, u, i); } });
    }
    if (!best) return null; let w = null; try { w = best(); } catch (e) { w = null; } return w && isFinite(w.x) && isFinite(w.y) ? w : null;
  };
  const at0 = View.reactAt; View.reactAt = function (v, t) {
    const r = at0.apply(this, arguments), q = v.react; if (!q || !v.u || v.u.side !== 'hero' || !KIND[q.kind] || !r || !r.p) return r;
    if (q.way === undefined) q.way = find(v.u, q); const w = q.way; if (!w) return r;
    const I = v.art.poses.idle, k = w.x <= 0 ? -w.x : -0.8 * w.x, dn = clamp(w.y, 0, 1), p = Object.assign({}, r.p);
    if (q.kind !== 'braced') for (const n in p) { if (typeof p[n] !== 'number' || typeof I[n] !== 'number' || P63_KEEP.has(n) || STAY[n]) continue; p[n] = I[n] + (p[n] - I[n]) * (n === 'bYaw' ? 0.35 * Math.abs(k) : k); }
    if (dn > 0.05) {          // down: the knees go, and the head goes with them. Then up out of it
      const R = this.reactOf(v, q.kind), h = Math.min(q.hold || 0, R.life * 0.6), s = t - q.t0, e = dn * (1 - smooth(clamp((s - h - 0.06) / Math.max(0.1, R.life - h - 0.06), 0, 1))) * (q.kind === 'braced' ? 0.4 : q.kind === 'flinch63' ? 0.6 : 1), lo = low63(v.art, 7 * e);
      for (const n in lo) p[n] = (p[n] || 0) + lo[n]; if ('leanF' in p) p.leanF += 0.42 * e; if ('tip' in p) p.tip += 20 * e; if ('lean' in p) p.lean += 2.4 * e;
    }
    return Object.assign({}, r, { p, dx: Math.round(Math.abs(r.dx) * w.x) });
  };
  for (const k in at0) View.reactAt[k] = at0[k];
}

// and where: the marks go on them where they are, if the move had already moved them when it hit (the Stranger's hill takes them along). art.hitMoved: it does that
{
  const to0 = View.touched; View.touched = function (t) { const F = this.F, a = F && F.act, av = a && a.actor.side === 'enemy' && this.of(a.actor); if (av && av.art.hitMoved) for (const u of F.living('hero')) { const v = this.of(u), q = v && v.react; if (v && !(q && t - q.t0 < 0.5 && t >= q.t0)) v.calmX = v.x - u.x; } return to0.apply(this, arguments); };
  const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), av = a && a.actor && a.actor.side === 'enemy' && this.of(a.actor); if (!c || !av || !av.art.hitMoved || !a.target) return c; const v = this.of(a.target), d = v && v.calmX || 0; return Math.abs(d) < 4 || Math.abs(d) > 90 ? c : Object.assign({}, c, { x: c.x + d, moved: true }); };
}

// ---------------------------------------------------------------- who has one
{
  const RIGHT = { x: 1, y: 0 }, DOWN = { x: -0.25, y: 1 }, of = (x, y, least) => { const d = Math.hypot(x, y); return d < least ? null : { x: clamp(x / d * 1.25, -1, 1), y: y / d > 0.55 ? y / d : 0 }; }, set = (k, fn) => { if (ART[k]) ART[k].hitWay = fn; };
  // the blade itself, as it goes through
  set('pendulum', (a, b) => { const z = b.L - a.t0, S = a.sf; if (!S || !S.M) return null; const P = s => { const o = pndAt(S, s); return pndV(o.x, o.y, o.A, o.L); }, p = P(z - 0.02), q = P(z + 0.02); return of(q.x - p.x, q.y - p.y, 4); });
  // it comes down on you on the way there, and on the way back
  set('hourglass', (a, b, h, i) => (/^hglRun/.test(a.id) ? { x: (i < 2) === !a.sf.rev ? -0.35 : 0.35, y: 1 } : null));
  set('siren', a => (a.id === 'srnOne' || a.id === 'srnTwo' ? DOWN : a.id === 'srnCome' ? RIGHT : null));
  set('drownedarmor', (a, b) => (b.def.drwN === 1 ? RIGHT : b.def.drwF > 0 ? DOWN : null));
  if (ART.strangerlast) ART.strangerlast.hitMoved = true;
  set('strangerlast', (a, b) => {
    const J = a.sf && a.sf.kd, s = b.def.slzS; if (J && J.m === 'two' && s && typeof slzSwTwo === 'function') { const F = View.F, p = slzSwTwo(F, a, s, b.L - 0.03), q = slzSwTwo(F, a, s, b.L + 0.03); return p && q ? of(q.x - p.x, q.y - p.y, 4) : null; }
    return b.def.slzJ === 'p' ? { x: 0.8, y: 0.8 } : b.def.back ? RIGHT : b.def.slzJ === 'o' ? DOWN : null;
  });
}
