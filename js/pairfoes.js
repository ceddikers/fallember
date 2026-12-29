'use strict';
// THE ENEMIES IN A PAIR MOVE (2026-12-27, docs/plan/89-pair-moves-storm.md, "Every fight its own"). The user, on the ten moves side by side: "i am
// seeing a lot of like the same enemies being tossed around type deal". They all used the same juggle (js/pairkit.js, DuoJuggle). With this file an
// enemy can stand its ground, wind up and swing its own attack, turn round, be held in the middle of a step, throw a long shadow, be made of ice or
// bronze, or be cut in two. Everything works on any enemy in the game: what it plays is its own first attack, read out of its own move.
//
// In setup(S, api, J):
//   DuoFoe.act(S, i, T, 'strike', { n, speed, lead })   its own attack (n: which one), its first blow landing at T; it starts lead seconds before
//   DuoFoe.act(S, i, T, 'wind', { n, t, shake })        it winds up for that attack (t: how long it takes) and holds it there, straining
//   DuoFoe.act(S, i, T, 'hold')                         stopped dead as it is, until its next act
//   DuoFoe.act(S, i, T, 'hurt', { k })                  its own hurt pose, k of the way (0 .. 1), held
//   DuoFoe.act(S, i, T, 'free')                         back to its own idle
//   DuoFoe.face(S, i, T, away)                          it turns round (away: its back to the party's side) from T on
//   DuoFoe.step(J, i, T, { x, y, t, ease, arc })        it walks or runs there on its own feet
//   DuoFoe.shove(J, i, T, { dx, t })                    knocked back along the ground, still standing
// To draw (hide the real one with kit.hides while a copy stands in for it):
//   DuoFoe.snap(v)                        its picture as it is now, kept: { c, w, h, ox, oy, sc }, for Duo.blit
//   DuoFoe.made(st, ramp)                 that picture made of something else: its own light and dark in the ramp's colours (ice, bronze, stone, ink)
//   DuoFoe.wash(st, colour, a)            that picture with a colour over it
//   DuoFoe.halves(st, px, py, ang, o)     cut along a line through (px, py) from its feet, ang in radians: { up, dn } to Duo.blit apart from each other.
//                                         o.roll, o.piv: turned first. o.edge: the colour of the fresh cut (o.w: how wide)
//   DuoFoe.shadow(q, st, x, y, o)         its shadow thrown over the floor from its feet: o.dx, o.dy per pixel of its height, o.col, o.a, o.from, o.to
const DuoFoe = {
  // its own attack as one line of poses from 0: { K, at: when its first blow lands, last }
  track(v, n = 0) {
    if (v.art.photo) return DuoPhoto.TRACK;
    const L = v._dfT || (v._dfT = {}); if (n in L) return L[n]; const A = v.art, kit = KITS[v.u.kind] || {}, P = A.poses || {};
    const M = (kit.moves || []).map(k => MOVES[typeof k === 'string' ? k : k && (k.move || k.id)]).filter(m => m && !m.pair && m.blows && m.blows.length && m.lead && m.blows[0].at > 0.3 && m.lead.some(k => P[k[1]])); if (!M.length) return (L[n] = this.planned(v, n));
    const m = M[n % M.length], K = [], add = (t, k) => { if (P[k[1]]) K.push({ t: t + k[0], pose: k[1], in: k[2], ease: k[3] }); };
    for (const k of m.lead) add(0, k); for (const b of m.blows) for (const k of b.keys || []) add(b.at, k); const last = m.blows[m.blows.length - 1].at; for (const k of m.tail || []) add(last, k); if (!K.length) return (L[n] = null);
    K.sort((a, b) => a.t - b.t); K.move = m; return (L[n] = { K, at: m.blows[0].at, last, move: m });
  },
  // the later places' enemies work their attack out as it starts (m.prep), so its poses are read out of that: the ones up to the first that snaps in, and two after
  planned(v, n) {
    const A = v.art, P = A.poses || {}, kit = KITS[v.u.kind] || {}, G = []; for (const k of kit.moves || []) {
      const m = MOVES[typeof k === 'string' ? k : k && (k.move || k.id)]; if (!m || !m.prep) continue; const K = []; for (const g of String(m.prep).matchAll(/\[[^\[\]']*,\s*'(\w+)',\s*[^\[\]']*(?:,\s*'(\w+)')?\s*\]/g)) if (P[g[1]]) K.push([g[1], g[2]]);
      const h = K.findIndex((q, i) => i > 0 && q[1] === 'in'); if (h > 0) G.push([K.slice(Math.max(0, h - 3), h).map(q => q[0]), K[h][0], K.slice(h + 1, h + 3).map(q => q[0])]);
    }
    if (!G.length) { const N = Object.keys(P).filter(k => !k.startsWith('_') && !['idle', 'home', 'ready', 'settle', 'guard', 'hurt', 'daze', 'down', 'kneel', 'lie', 'sit'].includes(k)); if (N.length < 3) return null; G.push([[N[0]], N[1], [N[2]]]); }
    const [w, hit, f] = G[n % G.length], K = []; w.forEach((k, i) => K.push({ t: 0.28 + 0.2 * i, pose: k, in: 0.22, ease: 'out' })); const at = 1; K.push({ t: at, pose: hit, in: 0.1, ease: 'in' }); f.forEach((k, i) => K.push({ t: at + 0.12 + 0.24 * i, pose: k, in: 0.12, ease: 'out' })); K.push({ t: at + 0.9, pose: A.rest || 'idle', in: 0.35 }); K.move = { name: 'planned' };
    return { K, at, last: at, move: K.move };
  },
  act(S, i, T, kind, o = {}) { const A = S.foeActs || (S.foeActs = {}), k = S.J.i(i), t0 = kind === 'strike' ? T - (o.lead || 0.6) : T; (A[k] || (A[k] = [])).push(Object.assign({ T: t0, hit: T, kind }, o)); A[k].sort((a, b) => a.T - b.T); return this; },
  face(S, i, T, away = true) { const A = S.foeFace || (S.foeFace = {}), k = S.J.i(i); (A[k] || (A[k] = [])).push([T, !!away]); A[k].sort((a, b) => a[0] - b[0]); return this; },
  step(J, i, T, o = {}) { const a = J.at(i, T); return J.add(i, T, { k: 'go', t1: T + (o.t || 0.4), x1: o.x == null ? a.x + (o.dx || 0) : o.x, y1: o.y == null ? J.of(i).y : o.y, up1: 0, roll1: 0, ease: o.ease || 'io', arc: o.arc || 0, then: 'rest', hit: false }); },
  shove(J, i, T, o = {}) { const a = J.at(i, T); return J.add(i, T, { k: 'go', t1: T + (o.t || 0.3), x1: a.x + (o.dx == null ? 40 : o.dx) * J.of(i).w, y1: J.of(i).y, up1: 0, roll1: 0, ease: 'out', arc: 0, then: 'rest', hit: true }); },
  // the pose an act gives at T (null: its own idle)
  poseAct(v, e, T, was) {
    if (e.kind === 'free') return null; if (e.kind === 'hold') return e.p || (e.p = Object.assign({}, was)); const A = v.art, tr = this.track(v, e.n || 0), rest = A.poses[A.rest] || was;
    if (e.kind === 'hurt') { const k = e.k == null ? 1 : e.k; if (!A.hurt) return rest; const p = Object.assign({}, was), H = A.hurt(v.hit || { t0: -9, amp: 0, dir: 1, fl: 0 }, p); for (const c in H) if (c in p) p[c] += (H[c] - p[c]) * k; return p; }
    if (!tr) return null; const w = tr.at - 0.12;
    if (e.kind === 'wind') { const d = T - e.T, u = 1 - (1 - clamp(d / (e.t || 0.35), 0, 1)) ** 2, p = Object.assign({}, poseAt(tr.K, A.poses, A.rest, w * u)); return p; }
    const q = tr.at + (T - e.hit) * (e.speed || 1); return q < 0 ? null : Object.assign({}, poseAt(tr.K, A.poses, A.rest, Math.floor(q * 60 + 1e-6) / 60));
  },
  acting(S, i, T) { const L = S.foeActs && S.foeActs[i]; if (!L) return null; let e = null; for (const a of L) if (T >= a.T) e = a; return e; },

  // ---------------------------------------------------------------- pictures of them
  snap(v) { const s = v.st, c = document.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').drawImage(s.c, 0, 0, s.w, s.h, 0, 0, s.w, s.h); return { c, w: s.w, h: s.h, ox: s.ox, oy: s.oy, sc: s.sc, drawn: 0 }; },
  kept(st, k, fn) { const L = st._df || (st._df = {}); let e = L[k]; if (e && e.k === st.drawn) return e.v; const ks = Object.keys(L); if (ks.length > 24) delete L[ks[0]]; L[k] = { k: st.drawn, v: fn() }; return L[k].v; },
  px(st) { const c = document.createElement('canvas'); c.width = Math.max(1, st.w || 1); c.height = Math.max(1, st.h || 1); const g = c.getContext('2d', { willReadFrequently: true }); if (st.c && st.c.width && st.w && st.h) g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); return { c, g, im: g.getImageData(0, 0, Math.max(1, st.w || 1), Math.max(1, st.h || 1)) }; },
  made(st, R) {
    return this.kept(st, 'made' + R.join(), () => {
      const { c, g, im } = this.px(st), D = new Uint32Array(im.data.buffer), B = im.data, n = R.length, C = R.map(h => Duo.hex(h)), W = st.w; let lo = 255, hi = 0; const Y = new Uint8Array(D.length);
      for (let i = 0; i < D.length; i++) { if (B[i * 4 + 3] < 40) continue; const y = Y[i] = B[i * 4] * 0.35 + B[i * 4 + 1] * 0.5 + B[i * 4 + 2] * 0.15; if (y < lo) lo = y; if (y > hi) hi = y; }
      for (let i = 0; i < D.length; i++) { if (B[i * 4 + 3] < 40) continue; const u = Math.pow((Y[i] - lo) / Math.max(1, hi - lo), 0.7), x = i % W, y = (i / W) | 0, k = Math.floor(u * n + (bayer(x, y) - 0.5) * 0.5); D[i] = C[clamp(k, 0, n - 1)]; }
      g.putImageData(im, 0, 0); return { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy, sc: st.sc, drawn: 0 };
    });
  },
  wash(st, col, a) { return this.kept(st, 'wash' + col + a, () => { const { c, g } = this.px(st); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, st.w, st.h); return { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy, sc: st.sc, drawn: 0 }; }); },
  halves(st, px, py, ang, o = {}) {
    return this.kept(st, 'half' + [px, py, ang, o.roll || 0, o.piv || 0, o.edge || '', o.w || 0].map(n => (typeof n === 'number' ? n.toFixed(2) : n)).join(), () => {
      const sc = st.sc || 1, R = Math.ceil(Math.hypot(st.w, st.h) * sc) + 6, W = R * 2, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = W; return c; }, a = mk(), g = a.getContext('2d', { willReadFrequently: true }); Duo.blit(g, st, R, R, { roll: o.roll, piv: o.piv });
      const im = g.getImageData(0, 0, W, W), U = new Uint32Array(im.data.buffer), b = mk(), h = b.getContext('2d'), jm = h.createImageData(W, W), V = new Uint32Array(jm.data.buffer), nx = -Math.sin(ang), ny = Math.cos(ang), e = o.edge ? Duo.hex(o.edge) : 0, w = o.w || 2;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!U[i]) continue; const d = (x - R - px) * nx + (y - R - py) * ny, c = e && Math.abs(d) < w && (U[i] >>> 24) > 100 ? e : U[i]; if (d < 0) U[i] = c; else { V[i] = c; U[i] = 0; } }
      g.putImageData(im, 0, 0); h.putImageData(jm, 0, 0); const as = c => ({ c, w: W, h: W, ox: -R, oy: -R, sc: 1, drawn: 0 }); return { up: as(a), dn: as(b) };
    });
  },
  shadow(q, st, x, y, o = {}) {
    if (!st || !st.w) return; const c = Duo.tinted(st, o.col || '#05060f'), sc = st.sc || 1, H = Math.round(-st.oy), dx = o.dx == null ? 1 : o.dx, dy = o.dy == null ? -0.3 : o.dy, h0 = Math.round((o.from || 0) * H), h1 = Math.round((o.to == null ? 1 : o.to) * H), t = Math.max(1, Math.ceil(Math.abs(dy)) + (Math.abs(dy) > 0.02 ? 0 : 0));
    q.save(); q.imageSmoothingEnabled = false; if (o.a != null) q.globalAlpha *= o.a; let py = null; for (let h = h0; h < h1; h++) { const r = Math.round(h / sc), sy = Math.round(-st.oy / 1) - 1 - r; if (sy < 0 || sy >= st.h) continue; const Y = Math.round(y + dy * h); if (Y === py) continue; py = Y; q.drawImage(c, 0, sy, st.w, 1, Math.round(x + st.ox + dx * h), Y, Math.round(st.w * sc), t); } q.restore();
  },
};

// ---------------------------------------------------------------- hooks
(function () {
  const po = View.poseOf, at = PairScene.posAt;
  View.poseOf = function (v, t) {
    const r = po.apply(this, arguments), S = Duo.live(); if (!S || !S.foeActs || !r || !r.p) return r; const i = S.foes.indexOf(v.u); if (i < 0 || v.fallT !== null && t >= v.fallT) return r;
    const T = t - S.t0, L = S.foeActs[i], e = DuoFoe.acting(S, i, T); if (!e) return r; const own = r.p, last = v._dfP || own; let p = DuoFoe.poseAct(v, e, T, e.kind === 'hold' ? last : own) || own;
    // from one act into the next without a jump
    if (v._dfE !== e) { v._dfE = e; v._dfFrom = last; } const u = clamp((T - e.T) / (e.blend || 0.12), 0, 1); if (u < 1 && v._dfFrom && e.kind !== 'hold') p = poseMix(v._dfFrom, p, smooth(u)); if (p === own) { v._dfP = own; return r; }
    p = Object.assign({}, p); v._dfP = Object.assign({}, p); if (e.kind === 'wind' && e.shake !== 0) r.dx = (r.dx || 0) + (Math.floor(T * 24) % 2 ? 1 : 0) * (T - e.T > (e.t || 0.35) * 0.7 ? 1 : 0);
    const f = this.flinchOf(v, t); if (f > 0 && v.art.hurt && e.kind !== 'hurt') { const H = v.art.hurt(v.hit, p); for (const c in H) if (c in p) p[c] += (H[c] - p[c]) * Math.min(1, f); }
    if (own.roll) { p.roll = own.roll; p.piv = own.piv; } if ('adv' in p) p.adv = 0; r.p = p; r.smear = null; return r;
  };
  PairScene.posAt = function (u, t) {
    const o = at.apply(this, arguments), S = this.S; if (!o || !S || !S.foeFace || !S.ported) return o; const L = S.foeFace[S.foes.indexOf(u)]; if (!L) return o; let f = null; for (const e of L) if (t - S.t0 >= e[0]) f = e[1]; if (f != null) o.flip = f; return o;
  };
})();
