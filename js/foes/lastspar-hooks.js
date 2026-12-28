'use strict';
// THE LAST SPAR, part four (2026-12-28): what it's hooked into, and what he keeps. Names start with osp. Her stop on the road is js/flatbit.js.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { lastsis: 'She' });
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, { ospShow: 'A turn, a turn, and then the cut' });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.ospRing = { pal: { d: '#8a2c5c', r: '#e8487c', p: '#ff9a7c', y: '#ffd890', w: '#fff8e0' }, rows: ['.....r......', '....rr......', '....rpr.....', '...rppr.....', '...rpyr..r..', '..rpyypr.rr.', '..rpyypr.rpr', '.rrpywypdrpr', '.rpywwypdpyr', '.rpywwyprpyr', '..rpyypr.rp.', '...dddd..dd.'] };
  A.ospMine = { pal: { d: '#8c2a14', r: '#d8481c', p: '#ff8c30', y: '#ffc850', w: '#fff6d0' }, rows: ['......r.....', '.....rr.....', '.....rpr....', '....rppr....', '...rrpyr.r..', '...rpyypr.r.', '..rpyyypr...', '..rpywyypr..', '.rpyywwypr..', '.rpywwwypr..', '..rpywypr...', '...dddddd...'] };
});

// ---------------------------------------------------------------- THE SPINNY ONE, his for good: the extra hit on the end of Three Cuts, once they've fought it out up there, whoever won
const ospHis = () => { const P = typeof Bank !== 'undefined' && Bank.story && Bank.story.flatbit; return !!(P && (P.won || P.lost)); };
if (typeof HERO_FIN !== 'undefined') {
  const D0 = HERO_FIN.heroChain, D1 = { fx: 'ospSpin', def: { wt: 8, str: 0.9, wind: -0.3, sfx: 'windC', fin: 'heroChain', keys: [[-0.74, 'osqG', 0.16], [-0.6, 'osqG', 0], [-0.4, 'osqA', 0.2, 'in'], [-0.2, 'osqB', 0.2, 'lin'], [0, 'osqS', 0.2, 'lin'], [0.14, 'osqF', 0.13, 'out'], [0.26, 'osqE', 0.001], [0.46, 'fnHcE', 0.2]] } };
  Object.defineProperty(HERO_FIN, 'heroChain', { get: () => (ospHis() && typeof GCH !== 'undefined' && GCH.poses.osqS ? D1 : D0), enumerable: true, configurable: true });
}
// what it looks like out of the sand: the fire comes off the blade, a turn, a turn wider, and one ring of it goes out past whoever's there
if (typeof View !== 'undefined' && View.on) {
  let last = null; const ask = V => { const F = V.F, a = F && (F.act || F.lastAct); return a && a.fin && a.fin.D && a.fin.D.fx === 'ospSpin' ? a : null; };
  const up0 = View.update; View.update = function (t) {
    const r = up0.apply(this, arguments), a = ask(this); if (a && a !== last && !a.done) {
      last = a; const V = this, L = a.fin.blow.L, v = V.of(a.actor), F = V.F, X = () => v.x + 2, Y = v.y, red = typeof Settings !== 'undefined' && Settings.motion === 'reduced';
      const half = h => (q, s, T) => { const S = V.F === F && a.fin.blow.at != null ? a.fin.blow.at : L, e = T - S; if (e > 0.62) return; const w1 = easeOut(clamp((T - L + 0.6) / 0.2, 0, 1)), w2 = easeOut(clamp((T - L + 0.36) / 0.2, 0, 1)), g = easeOut(clamp(e / 0.26, 0, 1)), k = 1 - smooth(clamp((e - 0.24) / 0.38, 0, 1)); if (w1 <= 0 || k <= 0) return; const rx = (13 + 9 * w1 + 13 * w2 + 62 * g) * w1; ospHoop(q, X() + 10 * g, Y, rx, rx * 0.33, (11 + 6 * w2 + 13 * g) * w1 * k, h, T, red ? 0 : (T - L + 0.6) * 11, { fat: 2 }); };
      if (typeof ospHoop === 'function') { sfkStand(t, L - t + 1.1, Y - 4, half(0)); sfkStand(t, L - t + 1.1, Y + 5, half(1)); } for (const [i, d] of [[0, 0.58], [1, 0.36]]) se5Due(F, L - d, () => Sfx.play('ospTurn', 0, { i }));
    } return r;
  }; for (const k in up0) View.update[k] = up0[k];
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); try { if (e.type === 'land' && e.blow && e.blow.fin && e.act.fin && e.act.fin.D.fx === 'ospSpin') { const v = this.of(e.act.target), t = e.t == null ? this.F.t : e.t; if (v) { const f = a => Fx.list.filter(q => q.type !== a); Fx.list = f('bxCrest'); a6Pic(t, 0.5, 'back', (C, s) => { const u = s / 0.5, p = bxPop(s, 0.05), P = []; for (let i = 0; i <= 22; i++) { const a = (-200 + 240 * i / 22 * p) * D2R, r = 52 + 14 * u; P.push([v.x + Math.cos(a) * r, v.y - 26 + Math.sin(a) * r * 0.4, 9 * Math.sin(Math.PI * Math.pow(i / 22, 0.7)) * (1 - u * 0.4)]); } hrStroke(C.g, P, OSP_HIS, u * u, 13); }); } Sfx.play('ospBeat', 0, { i: 2 }); } } catch (err) { console.error(err); } return r; }; for (const k in on0) View.on[k] = on0[k];
}
