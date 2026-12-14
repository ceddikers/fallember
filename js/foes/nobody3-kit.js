'use strict';
// THE SECRET BOSS, FORM 3: what its combos share (plan 51, section 6): a painter for shapes too odd for the turned ones (nobody3.js), and one place each
// combo says what its camera, its row and its effects are. N3.move('nobBook', { cam, ord, act, land, stop }).
const N3 = (function () {
  const MV = {}; let pad = null, im = null, D = null;
  // a patch of the stage, a pixel at a time: fn(put), put(x, y, colour as NobMetal.C has them)
  function paint(q, x0, y0, w, h, fn) {
    x0 = Math.floor(x0); y0 = Math.floor(y0); w = Math.ceil(w); h = Math.ceil(h); if (!pad || pad.width < w || pad.height < h) { pad = document.createElement('canvas'); pad.width = Math.max(w, 420); pad.height = Math.max(h, 300); } const g = pad.getContext('2d'); im = new ImageData(w, h); D = new Uint32Array(im.data.buffer);
    fn((x, y, c) => { x = Math.floor(x) - x0; y = Math.floor(y) - y0; if (x >= 0 && y >= 0 && x < w && y < h) D[y * w + x] = c; }, D, w, h); g.putImageData(im, 0, 0); q.drawImage(pad, 0, 0, w, h, x0, y0, w, h);
  }
  // one of the shapes, pulled between two places on the stage: A where its foot is, B its other end. wd: how wide, next to itself (below 0: the other way round)
  function stretch(q, k, A, B, t, wd = 1, cut) {
    const Q = NobMetal.SH[k], C = NobMetal.C, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy); if (L < 3) return; const c = dx / L, n = dy / L, W = Q.W * Math.abs(wd), z = Q.L / L, x0 = Math.min(A.x, B.x) - W - 2, y0 = Math.min(A.y, B.y) - W - 2, w = Math.abs(dx) + W * 2 + 5, h = Math.abs(dy) + W * 2 + 5;
    paint(q, x0, y0, w, h, (put, D, pw, ph) => {
      const X0 = Math.floor(x0), Y0 = Math.floor(y0), S = new Uint8Array(pw * ph); for (let j = 1; j < ph - 1; j++) { for (let i = 1; i < pw - 1; i++) { const a = X0 + i + 0.5 - A.x, b = Y0 + j + 0.5 - A.y, v = -n * a + c * b; if (v > W || v < -W) continue; const l = (c * a + n * b) * z; if (l < 0 || l > Q.L) continue; const r = Q.at(l, v / wd, cut); if (!r) continue; const o = j * pw + i; S[o] = 1; D[o] = r[1] ? hue(r[1][0] + t * 0.9, r[1][1]) : C[r[0]]; } }
      for (let j = 1; j < ph - 1; j++) for (let i = 1; i < pw - 1; i++) { const o = j * pw + i; if (S[o]) { if (!S[o - pw]) D[o] = C[5]; } else if (S[o - 1] || S[o + 1] || S[o - pw] || S[o + pw]) D[o] = C[0]; }
    });
  }
  const hex = c => { const n = parseInt(c.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
  const hue = (u, z) => NobMetal.HUE[((Math.floor(u) % 6) + 6) % 6][z];
  // seconds into it; seconds since its last blow; how it ended: the name of the blow that stopped it, 'end', or 'early' (there was nobody left to hit)
  const now = a => View.dispTime(a, View.F.t) - a.t0, end = (a, t) => (a.done ? t - (a.lastL - a.t0) : -1), how = a => (a.done ? (a.nobBrk ? a.nobBrk.def.k : a.blows.some(b => b.def.last && b.nobT != null) ? 'end' : 'early') : null);
  const is = a => (a && a.nb && MV[a.id] && a.actor.side === 'enemy' ? MV[a.id] : null), sh = (t, w = 1) => w * (Math.floor(t * 38) % 2 ? 1 : -1);
  const mix = (p, q, k, h = 0) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), up: lerp(p.up || 0, q.up || 0, k) + h * 4 * k * (1 - k) });
  const dust = (x, y, n, at = 0) => { for (const q of [1, -1]) Fx.dust({ x, y, dir: q, n, t0: View.F.t + at }); };
  const shake = (amp, dir, len = 0.3) => { View.shake = Object.assign({ t0: View.F.t, amp, len }, dir ? { dir } : { down: true }); };
  // the keys of a camera: [from, to, { x, y, z }]
  const cam = (c, s, K) => { let z = c; for (const [f, g, w] of K) if (w && s >= f) { const k = g > f ? smooth(clamp((s - f) / (g - f), 0, 1)) : 1; z = { x: lerp(z.x, w.x, k), y: lerp(z.y, w.y, k), z: lerp(z.z, w.z, k) }; } return z; };
  return { MV, move(id, o) { MV[id] = o; }, paint, stretch, hex, hue, now, end, how, is, sh, mix, dust, shake, cam, WIDE: { x: AW / 2, y: AH / 2, z: 1 } };
})();
{
  const st0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) { st0.call(this, v, p, t, a); const M = a && a.actor === v.u && N3.is(a); if (M && M.state) M.state(v, p, View.dispTime(a, t) - a.t0, a, t); };
  const cam0 = ART.nobody.cineCam; ART.nobody.cineCam = function (V, a, t, c) { const M = N3.is(a); if (!M) return cam0.call(this, V, a, t, c); if (Settings.motion === 'reduced') return null; const s = V.dispTime(a, t) - a.t0; return M.cam ? N3.cam(c, s, M.cam(a, s, c, N3.end(a, s))) : null; };
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), a = e.act, M = N3.is(a); if (!M) return r; const u = a.target, d = this.dirOf(a.actor), Sp = (id, at) => Sfx.play(id, at);
    if (e.type === 'act' && M.act) M.act(a, d, Sp, e); else if (e.type === 'nobStop' && M.stop) M.stop(a, d, Sp, e); else if (e.type === 'land' && M.land) M.land(a, u, e.blow.def.k, !nobSafe(e.blow), d, Sp, e); return r;
  };
}
{
  const P = NOB_POSES, o = { bo: 1, adv: 0 }; P.n3Off = Object.assign({}, P.stOff, o); P.n3OffD = Object.assign({}, P.stOffD, o); P.n3Walk = Object.assign({}, P.slWalk, o); P.n3Back = Object.assign({}, P.slBack, o); P.n3Stand = Object.assign({}, P.slStand, o); P.n3Land = Object.assign({}, P.slLand, o);
}
