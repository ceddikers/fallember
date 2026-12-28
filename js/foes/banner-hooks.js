'use strict';
// THE BANNER (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with bnr.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { banner: 'She' });
if (typeof sfkHook === 'function') sfkHook('banner', {
  elite: true, tones: ['#04050e', '#1e243e', '#5c6490', '#ffd898', '#fffce8'], drops: ['raceRibbon', 'netCork', 'starterBell'],
  note: "You'll see her outline where the cloth's pulled tight. Shoot at that. She moves, so look again every time.",
  tells: { bnrThru: '{N} stabs through the flag', bnrWrap: 'The flag wraps around you', bnrColors: '{N} cracks the flag', bnrPlant: '{N} drops from the sky', bnrFin: 'The flag comes down on all of you' },
  shapes: { bnrThru: ['bnrRip', { R: 62, life: 0.86 }], bnrWrap: (V, o) => o.put(o.b.def.bnrN ? 'bnrYank' : 'bnrCinch', { R: o.b.def.bnrN ? 60 : 46, life: 0.84 }), bnrColors: (V, o) => o.put('bnrCrack', { R: o.b.def.bnrN === 3 ? 66 : 52, life: o.b.def.bnrN === 3 ? 0.9 : 0.72, n: o.b.def.bnrN }), bnrPlant: ['bnrDrop', { R: 70, y: 'floor', life: 1 }], bnrFin: (V, o) => (o.b.def.bnrAll ? null : o.put('bnrDent', { R: 52, life: 0.8, n: o.b.def.bnrF })) },
  snd: { bnrThru: 'fhBlade', bnrWrap: 'fhWing', bnrColors: 'fhWing', bnrPlant: 'fhBlade', bnrFin: 'fhClub' }, hits: { bnrWrap: 2, bnrColors: 4, bnrFin: 6 }, rhythm: { bnrThru: 3, bnrWrap: 3, bnrColors: 3, bnrPlant: 3, bnrFin: 3 },
});
if (typeof clbIcons === 'function') clbIcons(A => { const P = { p: '#8c94bc', k: '#2c3454', d: '#4c5680', w: '#ffffff', o: '#ffd898' }; A.bnrHid = { pal: P, rows: ['kkdkkkp', 'dkoookp', 'kkowokp', 'kkoookp', 'dkwowkp', 'kdkkk.p', 'k.k...p'] }; A.bnrOut = { pal: P, rows: ['..ww..p', '..wo..p', '.wwww.p', '..ww..p', '..ww.kp', '.w..wkp', '.w..wkk'] }; });
if (typeof ART !== 'undefined' && ART.banner) {
  // she stays sharp while it's her turn (the picture is soft above the fighters), and so does her flag
  ART.banner.blurK = (v, t) => { const F = View.F, a = F && F.act, d = clamp(t - (v.sfBt ?? t), 0, 0.1), on = a && a.actor === v.u ? 0 : 0.12; v.sfBt = t; v.sfBl = (v.sfBl ?? 0) + clamp(on - (v.sfBl ?? 0), -d * 3, d * 1.6); return v.sfBl; };
  // which way each blow goes. Down on you, round behind you and back to her, or from wherever that one came in
  ART.banner.hitWay = (a, b) => { const d = b.def; if (a.id === 'bnrPlant') return { x: -0.25, y: 1 }; if (a.id === 'bnrWrap') return d.bnrN ? { x: 1, y: 0.2 } : { x: 0.25, y: 0.45 }; if (a.id === 'bnrColors') return [{ x: -0.8, y: 0.7 }, { x: -1, y: 0 }, { x: -1, y: -0.2 }, { x: -0.7, y: 0.9 }][d.bnrN]; if (a.id === 'bnrFin' && d.bnrF != null) return [{ x: -1, y: 0.1 }, { x: 0, y: 1 }, { x: 1, y: 0.1 }, { x: -1, y: 0 }, { x: -0.6, y: 0.9 }][d.bnrF]; return null; };
}
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); return a && bnrIs(a.actor) && a.id === 'bnrFin' && a.sf ? k * (F.t < a.t0 + a.sf.stop || F.t > a.t0 + a.sf.wind ? 0.8 : F.t < a.t0 + a.sf.TF ? 0.06 : 0.3) : k; }; }

// ---------------------------------------------------------------- pointing at one of the three
// While you're choosing who to go for, she's in the list three times, once for each place. Everything else about her is hers. The arrows, the mouse and a finger all go by that list
if (typeof Menu !== 'undefined') {
  const on = M => M.mode === 'target' && M.pick && !M.pick.item && M.pick.move && bnrPts(M.pick.move) && !(M.pick.choice && (M.pick.choice.cmd === 'item' || M.pick.choice.cmd === 'swap'));
  const f0 = Menu.foes; Menu.foes = function () { const L = f0.apply(this, arguments); if (!on(this)) return L; const i = L.findIndex(bnrHid); if (i < 0) return L; const u = L[i], P = [0, 1, 2].map(k => { const q = Object.create(u); Object.defineProperty(q, 'x', { value: bnrX(u, k), enumerable: true }); q.bnrK = k; return q; }); return L.slice(0, i).concat(P, L.slice(i + 1)); };
  const at = M => { const f = M.foes(), q = f.length ? f[clamp(M.tIndex, 0, f.length - 1)] : null; return q && q.bnrK != null ? q.bnrK : null; }; Menu.bnrAim = function () { return on(this) ? at(this) : null; };
  const c0 = Menu.confirm; Menu.confirm = function () { const k = this.bnrAim(), c = this.pick && this.pick.choice; if (k == null || !c) return c0.apply(this, arguments); this.pick.choice = Object.assign({}, c, { bnrK: k }); try { return c0.apply(this, arguments); } finally { if (this.pick && this.pick.choice) this.pick.choice = c; } };
  if (typeof MENU2 !== 'undefined' && MENU2.corners) { const m0 = MENU2.corners; MENU2.corners = function (u) { const k = bnrIs(u) ? Menu.bnrAim() : null, v = k != null && View.of(u); if (!v) return m0.apply(this, arguments); const x = v.x, y = v.y, g = v.tag; v.x = bnrX(u, k); v.y = u.y; v.tag = { x: v.x, y: u.y - 128 }; try { return m0.apply(this, arguments); } finally { v.x = x; v.y = y; v.tag = g; } }; }
}
// the water shows what's over it: the flag, and not her behind it
if (typeof a6WetDraw === 'function') { const w0 = a6WetDraw; a6WetDraw = function (q, t) { const V = typeof View === 'undefined' ? null : View, L = V && V.vis, v = L && L.find(e => e && bnrIs(e.u)); if (!v || !v.bnrA) return w0.apply(this, arguments); const up = v.bnrA.up, o = v.bnrA; if (up || o.fin) V.vis = L.filter(e => e !== v); try { w0.apply(this, arguments); } finally { V.vis = L; } if (up && v.bnrPd && v.bnrPd.x1 > v.bnrPd.x0) bnrWet(q, v.bnrPd, v.u.y + 15, t); }; }
// the camera keeps the whole flag in, and it's the same picture wherever she is behind it
if (typeof ART !== 'undefined' && ART.banner) Object.defineProperty(ART.banner, 'wide', { configurable: true, get() { const F = typeof View !== 'undefined' && View.F, u = F && bnrHer(F); return u && u.bnrH != null && !u.down ? u.bnrH + 126 - u.x : 70; }, set() {} });
