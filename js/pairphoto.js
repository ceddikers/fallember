'use strict';
// THE ARENA'S BOSSES IN A PAIR MOVE (2026-12-28, docs/plan/89-pair-moves-storm.md, "Against every boss"). Most of them have no picture of their own: they
// paint themselves into their arena, in front of it or behind it. A pair move is somewhere else, so there was nobody there to hit. Here each of them has
// its picture taken while the names are on the screen (a second of it standing there, in up to eight pictures), and for as long as the move lasts it's
// that picture that's thrown about, turned round, lit, cut in two or made of ice. It leans back for a blow, throws itself forward, and is knocked back.
// When the move's over it's itself again.
//
//   DuoPhoto.KIND[kind] = f(q, v, t), or { f, crop: [x0, y0, x1, y1], tall, wide, fx, fy }    how to paint it alone. tall, wide: no bigger than that in
//                                     the scene. fx, fy: where its feet are on the screen (found from the picture if it's not said)
const DuoPhoto = {
  W: 900, H: 540, OX: 130, OY: 110, N: 8, DT: 0.13, TALL: 176, WIDE: 236, out: [], KIND: {},
  need(v) { return !!(v && v.u.side === 'enemy' && this.KIND[v.u.kind]); },
  // one of the things it has on the stage all fight long, by the name it was given (js/foes/flatfoot.js, sfkProp). 'name*': all that begin like that
  props(v, names, q, t) {
    const L = (View.props || []).filter(p => p.of === v), K = Object.keys(v).filter(k => k.startsWith('sfP_') && v[k] === View.F).map(k => k.slice(4)); if (L.length !== K.length) return;
    const ok = k => names.some(n => (n.endsWith('*') ? k.startsWith(n.slice(0, -1)) : k === n)); L.map((p, i) => ({ p, k: K[i], y: p.y(t) })).filter(e => ok(e.k) && e.y > -9e3).sort((a, b) => a.y - b.y).forEach(e => { q.save(); try { e.p.draw(q, t); } finally { q.restore(); } });
  },
  pic: null,
  raw(v, t) {
    const c = this.pic || (this.pic = document.createElement('canvas')); c.width = this.W; c.height = this.H; const q = c.getContext('2d', { willReadFrequently: true }), D = this.KIND[v.u.kind], f = D.f || D, ck = Lens.chunky, al = v.alpha; q.imageSmoothingEnabled = false; q.translate(this.OX, this.OY);
    Lens.chunky = g => { q.save(); try { g(q); } finally { q.restore(); } }; if (!(v.alpha > 0)) v.alpha = 1; try { f(q, v, t); } catch (e) { if (typeof location !== 'undefined' && /film|debug/.test(location.href)) console.warn('no photo of ' + v.u.kind + ': ' + (e && e.message)); return null; } finally { Lens.chunky = ck; v.alpha = al; } return c;
  },
  // what of that is the boss: no glow, no sparks, nothing off by itself. Then small enough for the scene, with its shade and its two lit edges as every sprite has them
  frame(v, c) {
    const D = this.KIND[v.u.kind], W = this.W, H = this.H, im = c.getContext('2d').getImageData(0, 0, W, H), P = new Uint32Array(im.data.buffer), M = this.M || (this.M = new Int32Array(W * H)), Q = this.Q || (this.Q = new Int32Array(W * H)), D8 = [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]; M.fill(0); let x0 = W, y0 = H, x1 = -1, y1 = -1;
    const C = D.crop, a0 = C ? Math.max(1, C[0] + this.OX) : 1, b0 = C ? Math.max(1, C[1] + this.OY) : 1, a1 = C ? Math.min(W - 1, C[2] + this.OX) : W - 1, b1 = C ? Math.min(H - 1, C[3] + this.OY) : H - 1;
    for (let y = b0; y < b1; y++) for (let x = a0; x < a1; x++) { const i = y * W + x; if (P[i] >>> 24 > 120) M[i] = -1; }
    const L = [0]; for (let s = b0 * W; s < b1 * W; s++) { if (M[s] !== -1) continue; const id = L.length; let n = 0, m = 0; Q[m++] = s; M[s] = id; while (n < m) { const i = Q[n++]; for (let k = 0; k < 8; k++) { const j = i + D8[k]; if (M[j] === -1) { M[j] = id; Q[m++] = j; } } } L.push(m); }
    let big = 0; for (let i = 1; i < L.length; i++) big = Math.max(big, L[i]); if (big < 260) return null; const least = Math.max(50, big * 0.03);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { if (M[i] < 1 || L[M[i]] < least) { if (P[i]) P[i] = 0; continue; } P[i] |= 0xff000000; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    let w = x1 - x0 + 1, h = y1 - y0 + 1; const ph = v._ph || (v._ph = { L: [] });
    if (!ph.k) { ph.k = Math.min(1, (D.tall || this.TALL) / h, (D.wide || this.WIDE) / w); let s = 0, n = 0; for (let y = y1 - Math.max(3, h * 0.12); y <= y1; y++) { const Y = Math.round(y); for (let x = x0; x <= x1; x++) if (P[Y * W + x]) { s += x; n++; } } ph.fx = D.fx != null ? D.fx + this.OX : n ? s / n : (x0 + x1) / 2; ph.fy = D.fy != null ? D.fy + this.OY : y1 + 1; }
    const k = ph.k, mk = (a, b) => { const e = document.createElement('canvas'); e.width = a; e.height = b; return e; }; let s = mk(w, h), g = s.getContext('2d'); g.putImageData(im, -x0, -y0, x0, y0, w, h);
    const ox = Math.round((x0 - ph.fx) * k), oy = Math.round((y0 - ph.fy) * k); if (k < 1) { const e = mk(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))), f = e.getContext('2d'); f.imageSmoothingEnabled = true; f.imageSmoothingQuality = 'high'; f.drawImage(s, 0, 0, w, h, 0, 0, e.width, e.height); s = e; g = f; w = e.width; h = e.height; }
    const A = g.getImageData(0, 0, w, h), I = new Uint32Array(A.data.buffer), pad = Math.ceil(h * 0.3) + 6, top = Math.ceil(h * 0.08) + 2, S = w + pad * 2, R = h + top, O = new ImageData(S * 4, R), U = new Uint32Array(O.data.buffer), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && I[y * w + x] >>> 24 > 128;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!on(x, y)) continue; const d = (y + top) * S * 4 + pad + x, up = !on(x, y - 1); U[d] = I[y * w + x] | 0xff000000; U[d + S] = SIL; if (!on(x - 1, y) || (up && x < w / 2)) U[d + S * 2] = 0xffffffff; if (!on(x + 1, y) || (up && x >= w / 2)) U[d + S * 3] = 0xffffffff; }
    const o = mk(S * 4, R); o.getContext('2d').putImageData(O, 0, 0); ph.L.push({ c: o, w: S, h: R, ox: ox - pad, oy: oy - top, tall: -oy, bw: w }); return ph;
  },
  // ---------------------------------------------------------------- it, for as long as the move lasts
  // ln: how far over it leans, in hundredths of its height (more than 0: away from the party). sq: how far down it goes, in hundredths. ps: pushed along. fr: which picture
  POSES: { idle: [0, 0, 0], wind: [17, 7, 6], hit: [-26, -4, -20], after: [-12, 2, -12], guard: [6, 4, 2], hurt: [15, 5, 5], daze: [-7, 9, 0], fallen: [22, 34, 8] },
  TRACK: { K: [{ t: 0.05, pose: 'idle', in: 0.05 }, { t: 0.5, pose: 'wind', in: 0.4, ease: 'out' }, { t: 1, pose: 'hit', in: 0.1, ease: 'in' }, { t: 1.3, pose: 'after', in: 0.24, ease: 'out' }, { t: 1.95, pose: 'idle', in: 0.45 }], at: 1, last: 1, move: { name: 'photo' } },
  art(v, ph) {
    const A0 = v.art, me = this, F = ph.L[0], tall = Math.max(30, Math.round(F.tall)), P = {}; for (const n in this.POSES) { const [ln, sq, ps] = this.POSES[n]; P[n] = { ln, sq, ps, fr: 0, fl: 0 }; }
    return {
      photo: ph, poses: P, rest: 'idle', tall, wide: Math.round(F.bw * 0.6), front: Math.min(46, Math.round(F.bw * 0.3)), mass: A0.mass || 2.4, camTall: A0.camTall, hitX: 0, hitY: Math.round(tall * 0.5), planted: true, hz: 30, blurK: () => 0, face: A0.face, hurt: () => ({ ln: P.hurt.ln, sq: P.hurt.sq, ps: P.hurt.ps }), draw: (p, st, o) => me.draw(ph, p, st, o),
      base(t) {
        const n = ph.L.length, i = Math.floor(t / me.DT), m = n > 1 ? i % (2 * n - 2) : 0, p = Object.assign({}, P.idle, { fr: m < n ? m : 2 * n - 2 - m }); if (n < 3) p.sq += 1.3 + 1.3 * Math.sin(t * 2.3); const f = View.flinchOf(v, t); if (f > 0) for (const c of ['ln', 'sq', 'ps']) p[c] += (P.hurt[c] - p[c]) * f;
        if (v.fallT != null && t >= v.fallT) { const k = smooth(clamp((t - v.fallT) / 0.6, 0, 1)); for (const c of ['ln', 'sq', 'ps']) p[c] += (P.fallen[c] - p[c]) * k; } return { p, dx: 0, dy: 0, dz: 0, smear: null };
      },
    };
  },
  draw(ph, p, st, o = {}) {
    const f = ph.L[clamp(Math.round(p.fr || 0), 0, ph.L.length - 1)], W4 = f.w * 4, H = f.tall || 1, foot = -f.oy, R = f.h; if (!st.c) { st.c = document.createElement('canvas'); st.g = st.c.getContext('2d'); } if (st.c.width < W4 || st.c.height < R) { st.c.width = Math.max(st.c.width, W4 + 40); st.c.height = Math.max(st.c.height, R + 10); }
    const g = st.g, ln = clamp(p.ln || 0, -30, 30) / 100 * H, sq = 1 - clamp(p.sq || 0, -7, 50) / 100; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, st.c.width, st.c.height); g.imageSmoothingEnabled = false;
    if (Math.abs(ln) < 0.6 && Math.abs(sq - 1) < 0.004) g.drawImage(f.c, 0, 0); else { const Y = y => Math.round(foot + (y - foot) * sq), n = 3; for (let y = 0; y < R; y += n) { const m = Math.min(n, R - y), u = clamp((foot - y - 1) / H, 0, 1.05), a = Y(y), b = Y(y + m); if (b > a) g.drawImage(f.c, 0, y, W4, m, Math.round(ln * Math.pow(u, 1.4)), a, W4, b - a); } }
    const T = o && o.tint; if (T && T.a > 0) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = Math.min(1, T.a); g.fillStyle = T.color; g.fillRect(0, 0, f.w, R); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    st.w = f.w; st.h = R; st.ox = f.ox + Math.round(p.ps || 0); st.oy = f.oy; st.sc = 1; st.drawn = (st.drawn || 0) + 1; return st;
  },
  // ---------------------------------------------------------------- when
  // the pictures, one every DT seconds: painted on one frame of the game, worked out on the next
  tick(S, t) {
    const J = this.job; if (J) { this.job = null; if (J.F === View.F && View.of(J.v.u) === J.v) this.frame(J.v, this.pic); return; } if (t < (S.phT || 0)) return; const L = View.F.living('enemy').map(u => View.of(u)).filter(v => this.need(v)); if (!L.length) { S.phT = 1e9; return; }
    const v = L.sort((a, b) => ((a._phS === S ? a._ph && a._ph.L.length : 0) || 0) - ((b._phS === S ? b._ph && b._ph.L.length : 0) || 0))[0]; if (v._phS !== S) { v._phS = S; v._phOld = v._ph || v._phOld; v._ph = null; } if (v._ph && v._ph.L.length >= this.N) { S.phT = 1e9; return; } S.phT = t + this.DT / L.length; if (this.raw(v, t)) this.job = { v, F: View.F };
  },
  on(S) {
    this.job = null; for (const u of S.foes) { const v = View.of(u); if (!this.need(v) || v._phWas) continue; if (v._phS !== S) { v._phS = S; v._phOld = v._ph; v._ph = null; } if (!v._ph || !v._ph.L.length) { const c = this.raw(v, View.F.t); if (c) this.frame(v, c); } const ph = v._ph && v._ph.L.length ? v._ph : v._phOld; if (!ph || !ph.L.length) continue; v._ph = ph;
      v._phWas = { art: v.art, st: v.st, key: v.key, shK: v.shK, alpha: v.alpha }; v.art = this.art(v, ph); v.st = {}; v.key = ''; v.shK = null; v.lift = 0; v._dfT = null; v._dfP = v._dfFrom = v._dfE = null; v.art.draw(v.art.poses.idle, v.st, {}); this.out.push(v); }
  },
  off() { for (const v of this.out) { const w = v._phWas; if (!w) continue; Object.assign(v, w); v.key = ''; v.gst = null; v.ghosts = []; v._phWas = null; v._dfT = null; v._dfP = v._dfFrom = v._dfE = null; } this.out = []; },
  // of a boss with something beside it that's only a part of the place (the drums), the ones that can be seen are in the scene
  seen(L) { const G = L.filter(u => { const v = View.of(u); return this.need(v) || (v && v.st && v.st.w > 3 && v.st.h > 3); }); return G.length ? G : L; },
};

// ---------------------------------------------------------------- how each of them is painted
(function () {
  const K = DuoPhoto.KIND, P = (...n) => (q, v, t) => DuoPhoto.props(v, n, q, t);
  // the ten who fight for iron and light: one body each
  for (const [k, pre] of Object.entries({ arTerminus: 'tml', arLatch: 'ltc', arMarrow: 'mwr', arPulse: 'pls', arMantle: 'mtl', arSalvo: 'slv', arWeir: 'wer', arMargin: 'mgn', arGambit: 'gmb', arLancet: 'lnc' })) K[k] = P('!' + pre + 'B');
  Object.assign(K, {
    arAmmonite: P('!ammB', '!ammM'), arBlacksun: P('!blxD*'), arGale: P('!gwkM'), arHare: P('!harB', '!harE'), arLode: P('!ldhM'), arNadir: P('!nadB'), arScald: P('!sclM'),
    // (without the smoke out of his chimney, which was a third of the picture and stood up out of him like a stick)
    arSmith: (q, v, t) => { const f = smiSmoke; smiSmoke = () => {}; try { DuoPhoto.props(v, ['!smiB', '!smiM', '!smiF'], q, t); } finally { smiSmoke = f; } },
    // (where it stands is under the bird, not half-way down its tail)
    arPeacock: { fx: 446, f(q, v, t) { const S = pckNow(v, t), r = S.refl; S.refl = 0; try { DuoPhoto.props(v, ['!pckT', '!pckB'], q, t); } finally { S.refl = r; } } },
    arDrummer: (q, v, t) => { const S = drmNow(v, t), n = S.noSh; S.noSh = true; try { drmDrawHim(q, v, S, t); } finally { S.noSh = n; } },
    arDiver: (q, v, t) => { const S = awdNow(v, t), n = S.noSh, h = S.shade; S.noSh = true; S.shade = null; try { awdDrawHim(q, v, S, t); } finally { S.noSh = n; S.shade = h; } },
    arGolem: (q, v, t) => { const A = v.art; if (A.drawBack) A.drawBack(q, v, t); sprDraw(q, v.st, v.x, v.y + (v.lift || 0), {}); if (A.drawOver) A.drawOver(q, v, t); },
    arKnight: (q, v, t) => { const f = aknShade; aknShade = () => {}; try { DuoPhoto.props(v, ['!aknM'], q, t); } finally { aknShade = f; } },
    arFell: (q, v, t) => { const F = fwnNow(v, t).men[0]; if (F && F.a !== 0 && !v.u.fwnTall) fwnMan(q, F); else DuoPhoto.props(v, ['!fwnT'], q, t); },
    // (its keeper walks beside it, in front of its shoulder)
    arLion: (q, v, t) => { const S = lmnNow(v, t); DuoPhoto.props(v, ['!lmnL'], q, t); q.translate(0, Math.round(S.P.y - S.Q.y) + 3); DuoPhoto.props(v, ['!lmnM'], q, t); },
    arShaft: (q, v, t) => { const S = shPose(v, t); for (const l of [-1, 0, 1]) shtDraw(q, v, S, t, l); },
    arSpider: (q, v, t) => { const S = wvPose(v, t); wvDraw(q, v, S, t, 0); wvDraw(q, v, S, t, 1); },
    arOutrider: (q, v, t) => { const R = galRun(v, t), S = galPose(v, t); galWhere(v, S, t, R); galBody(q, v, S, t); galLanceDraw(q, v, S, t); if (S.hid < 0.5) galFootDraw(q, v, S, t); },
    // (in its own snow it's too big for the screen: here it's further off, with its head up)
    arStag: (q, v, t) => { const A = wsaPose(v, t), S = Object.assign({}, wsaRest(t, { u: {} }), { gx: 320, K: 0.42, yaw: -0.85, hb: 1, hf: 250, hh: 330, hs: 0, ty: 0.25, tp: 0.8, tr: 0, dim: 0, ga: A.ga, gb: A.gb, gc: A.gc, gd: A.gd }); wsaStag(q, v, S, t, null, { live: true }); },
    // (its head and neck, reared up out of the ground, and a loop of it behind)
    arEel: { crop: [0, -90, 640, 332], f(q, v, t) {
      const n = aelNow(v, t).tn, w = Math.sin(n * 0.8), R = { t, tn: n, s: 0, a: null, M: null, up: false, st: [], sink: 0, lt: [], fl: 0, gl: [], dp: [], wv: 1, sailLay: -9 }, h = R.hd = { x: 262 + 5 * w, y: 84 + 4 * Math.sin(n * 1.15 + 1), a: 0.1 + 0.035 * Math.sin(n * 0.8 + 0.7), k: 0.95, fr: 0.5 + 0.1 * Math.sin(n * 1.1), eye: t % 4.7 < 0.13 ? 0.1 : 1, g: 0, lay: 4, flip: false, near: 0, wh: 0.5 };
      aelRope(R, 'far1', AEL_ARCH(430, 300, 190, 118 + 3 * w, 27), { lay: 3, flow: 1.1 + n * 0.55 }); aelRope(R, 'neck', [[h.x + 34, 392, 44, 0], [h.x + 22, 318, 43, 0], [h.x + 60 + 3 * w, 236, 41, -2], [h.x + 116 + 3 * w, 160, 39, -4], [h.x + 112, 84, 37, -8], [h.x + 66, 52, 35.5, -12], [h.x + 33, h.y - 12, 33.5, -16], [h.x, h.y, 30.5, -20]], { lay: 4, side: -1, key: AEL_KL, h: 1.9, fold: 0.8, fade: [0, 42], flow: 0.3 + 0.12 * w });
      for (const l of [3, 4]) { AEL_KEEP[l] = null; aelPaint(q, v, R, l); AEL_KEEP[l] = null; }
    } },
    arMammoth: (q, v, t) => { const S = mmPose(v, t); mmBehind(q, v, S, t); mmTrunk(q, v, S, t); if (S.fk > 0.5) mmTusks(q, S, 0); },
    arGiant: { crop: [-130, -110, 770, 296], f(q, v, t) { const B = FIELDS.arpalm.parts, S = giaNow(v, t), bx = Math.round(S.hx * 0.4), by = Math.round(S.hy * 0.5 + S.by * 0.86), X = Math.round(B.at[0] - 105 + S.hx), Y = Math.round(B.at[1] - 122 + S.hy + S.by); q.drawImage(B.body, -70 + bx, 40 + by); q.drawImage(B.head, X, Y); if (S.ey > 0.02) giaEyes(q, X + 105, Y + 122, 72, S.lk, S.ey, t); } },
    arLights: (q, v, t) => { luxBody(q, v, t); DuoPhoto.props(v, ['!luxL*'], q, t); },
    // (and the giant nobody's seen, in the last area: only ever a foot as big as the screen. In here there's room for all of it, in the sand that's running off it)
    // (two men, and one enemy: whatever happens to one of them happens to both. Half a stage apart they'd be two specks: here they've closed in, blade to blade)
    theduel: (q, v, t) => { const S = v.tdu; if (!S) return; for (const M of [S.M.w, S.M.b]) if (M.x != null) { const at = [M.x, M.y, M.z, M.ro, M.al]; M.x = v.x - 43 * M.f; M.y = v.y - (M === S.M.w ? 5 : 0); M.z = M.ro = 0; M.al = 1; try { tduShow(q, M); } finally { [M.x, M.y, M.z, M.ro, M.al] = at; } } },
    // (the others in the last two areas that are more than one body, or that are made of something: four men of wet sand, three dogs of light, nine jellies, everybody's own shadow)
    legion: (q, v, t) => { const S = v.lgnS; if (S) for (const o of S.pr.slice().sort((a, b) => a.yy - b.yy)) o.draw(q, S.t); },
    sundogs: (q, v, t) => { const S = v.sdg; if (S) for (const M of S.M.slice().sort((a, b) => a.y - b.y)) if (M.x != null && M.al > 0) sdgShow(q, S, M, t); },
    jellies: (q, v, t) => { const M = v.jlM; if (M) M.map((b, i) => [b.g, i]).sort((a, b) => a[0] - b[0]).forEach(e => jlyPut(v, e[1], q, t)); },
    shades: (q, v, t) => { const S = v.shw; if (S) for (const B of [...S.B.values()].sort((a, b) => a.y - b.y)) if (!B.hid) shwDraw(q, B, t); },
    // (nobody can see them till there's sand on them, and there's a lot of it about in one of these)
    unseen: (q, v, t) => { const st = {}; usnDraw(Object.assign({}, USN_POSES.idle, v.p, { raw: 1, hid: 0 }), st, {}); sprDraw(q, st, v.x, v.y, {}); },
    colossus: (q, v, t) => { const n = v.cloPt, st = { a5V: v }; v.cloPt = 'all'; try { cloDraw({ br: 0 }, st, {}); sprDraw(q, st, 320, 330, {}); } finally { v.cloPt = n; } },
  });
})();

// ---------------------------------------------------------------- hooks
(function () {
  const tk = PairScene.tick;
  PairScene.tick = function (V, t) {
    const S = this.S; if (S && S.P && S.P.kit && !S.ported && !S.returned && V.F && t < this.portAt(S)) DuoPhoto.tick(S, t); const r = tk.apply(this, arguments); if (DuoPhoto.out.length && !(this.S && this.S.ported)) DuoPhoto.off(); return r;
  };
})();
