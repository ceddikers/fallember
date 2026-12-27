'use strict';
// THE SHROUDED MAN, AND THE NIGHT: his body. He looks exactly as he does every day (js/foes/shroud.js: his bones, his sword, his wing and all his old poses), with a sharper light on him for this place, and the poses his new moves need.
// The giant isn't in here: ar-shroud-fx.js draws it, from the same bones (nigGiant).
//   NIG_SHK          his colors, a step lighter at the edges       · nigV() him, if he's there      · nigActOf(v) the attack of his that's on, if it's one of the new ones
//   nigAt(P, s)      where a path { P: [[seconds, x, lanes down, ease, height off the floor, a hop on the way], ..] } has got to    · nigRoad(v, t) where he is, for the view (View.posHook)
const nigV = () => (typeof View !== 'undefined' && View.vis && View.vis.find(v => v && v.u && nigIs(v.u))) || null;
const nigActOf = v => { const a = v && typeof View !== 'undefined' && View.F && View.F.act; return a && a.actor === v.u && a.sf && a.sf.st ? a : null; };
const NIG_SHK = Object.assign({}, SHK, {
  R: null, ch: null, pal: Object.assign({}, SHK.pal, { 3: '#262a46', 4: '#5a6696', 5: '#a9b6e4', S: '#ecdad8' }),
  ramps: Object.assign({}, SHK.ramps, { steel: ['#0b0d18', '#222a44', '#4a5680', '#c2ccec'], coat: ['#05050b', '#0f111d', '#212540', '#6a769e'], cloak: ['#0a0710', '#1b1328', '#362449', '#84649c'], cloakF: ['#060409', '#120c1a', '#241930', '#523a62'], leg: ['#08080f', '#161826', '#2a2d44', '#56597a'], boot: ['#06060b', '#12131d', '#232636', '#686e8e'], hair: ['#06060f', '#161a32', '#38406c', '#a4b2e2'] }),
});
// ---------------------------------------------------------------- his new poses. (They're added to the old list too: the old effects look poses up in there by name)
const NIG_POSES = (() => {
  const P = SHR_POSES, N = {}, W = (n, from, o) => { N[n] = Object.assign({}, N[from] || P[from], o); }, cut = (n, from, o, each = {}) => { for (const k of 'GTKFE') W(n + k, from + k, Object.assign({ adv: 0, bk: 0 }, o, each[k])); };
  // Late Arrival: the same cut as ever, from too far away, and then the same again with nothing in his hand
  cut('lt', 'shWc', {}, { G: { lean: -13, drop: 10 }, K: { ln: 5, sp: 0.1 }, F: { ln: 0, fg: 1, fa: 20, lean: 24 } }); cut('lu', 'shWu', { ln: 0, fg: 1 }, { G: { lHx: -14, lHy: -31, lean: 14 }, F: { drop: 5, lean: 0, tip: -12, lHx: 20, lHy: -68, fa: -50 } });
  W('ltC', 'ltF', { ln: 5, pa: 156, drop: 6, lean: 6, tip: 8, lHx: 12, lHy: -40, cl: -4, sp: 0, fg: 0, eye: 1.4 });
  // Five Steps: thrown out in front of him, up them, and down with them
  W('stW', 'shRcW', { pa: -170, drop: 11, lean: -13 }); W('stO', 'shRc', { ln: 0, fa: -20, fg: 0, lHx: 32, lHy: -58, drop: 7, lean: 12, cl: 9 });
  const run = { sf: 0, ln: 0, eye: 2.2, tip: -6, cl: 15, lHx: -9, lHy: -36, fa: 70 }; W('stA', 'idle', Object.assign({}, run, { drop: 8, lean: 15, ff: 12, fb: -16, ffy: 0, fby: 11 })); W('stB', 'idle', Object.assign({}, run, { drop: 6, lean: 13, ff: -9, fb: 12, ffy: 12, fby: 0 }));
  W('stC', 'stA', { drop: 15, lean: 11, ff: 7, fb: -7, fby: 0, tip: 0, cl: 4 }); W('stU', 'stA', { drop: -1, lean: 3, ff: 4, fb: -9, ffy: 12, fby: 3, tip: -16, lHx: 6, lHy: -76, fa: -110, cl: -9 }); W('stH', 'stU', { drop: 2, lean: -6, ff: 10, fb: -4, ffy: 15, fby: 6, tip: 4, lHx: -8, lHy: -66, fa: -130, cl: -4 });
  for (let i = 1; i <= 5; i++) W('stI' + i, 'shWcG', { adv: 0, bk: 0, ln: i, sp: i === 5 ? -0.36 : 0.12, drop: 2, lean: -9 + i, ff: 10, fb: -6, ffy: 14, fby: 7, pa: -158 + 2 * i, cl: -10, tip: 4, eye: 2.4, lHx: -8, lHy: -64 });
  W('stT', 'shWcT', { adv: 0, ffy: 6, fby: 4 }); W('stK', 'shWcK', { adv: 0, drop: 14, lean: 19, ff: 23, fb: -22 }); W('stF', 'shWcF', { adv: 0, drop: 18, lean: 24, ff: 24, fb: -23, cl: -8 });
  // Change Hands: halfway round it comes apart, runs across his back, and his other hand has it
  const far = { sh: 1, out: 1, sf: 1, sp: -0.36, eye: 2 }; W('haG', 'shWcG', { adv: 0 }); W('haT', 'shWcT', { adv: 0 }); W('haM', 'shWcK', { adv: 0, ln: 0, lean: 6, drop: 8, lHx: 27, lHy: -60, fa: -10, fg: 0, cl: 4 });
  W('haX', 'haM', Object.assign({}, far, { ln: 5, pa: 128, rHx: -8, rHy: -26, lean: 9, drop: 12, lHx: 20, lHy: -62 })); W('haK', 'haX', { pa: 8, rHx: 21, rHy: -33, lean: 14, drop: 12, ff: 20, fb: -20, cl: 10, lHx: -6, lHy: -52, fa: -120 }); W('haF', 'haK', { pa: -58, rHx: 15, rHy: -58, lean: 5, drop: 6, tip: -8, cl: 14 });
  W('hbG', 'haX', { pa: 160, rHx: -13, rHy: -28, lean: 11, drop: 14, lHx: 14, lHy: -44, fa: 10, cl: -5 }); W('hbT', 'hbG', { pa: 96, rHx: 2, rHy: -28, lean: 12, drop: 13, cl: -1 }); W('hbM', 'hbT', { ln: 0, sh: 0, out: 1, rHx: 16, rHy: -34, lean: 7, drop: 9, lHx: 4, lHy: -72, fa: -100 });
  W('hbX', 'shWcT', { adv: 0, sp: -0.36, lean: 1 }); W('hbK', 'shWcK', { adv: 0, drop: 12, lean: 18 }); W('hbF', 'shWcF', { adv: 0 });
  // The Ladle: the sword up, and let go of. His hand stays up there; and then it turns over
  W('ldW', 'shHdW', { lHx: 15, lHy: -58, pa: -88, tip: 0, drop: 4 }); W('ldO', 'shStU', { sh: 0, sf: 1, ln: 0, lHx: 15, lHy: -80, fa: -112, tip: -16, lean: -2, cl: 5, eye: 2 }); W('ldT', 'ldO', { lHx: 24, lHy: -68, fa: 48, tip: -8, lean: 4, cl: 1, fg: 1 }); W('ldC', 'ldO', { ln: 5, pa: -70, lHx: 18, lHy: -56, fa: 0, fg: 1, tip: 2, cl: -2, eye: 1.4 });
  // Back and Forth: with the flat of it, from over his head
  W('ryU', 'ngB', { jy: 34, wf: 0.8, sf: 1, pa: -120, lHx: 12, lHy: -58, fa: 0, tip: -14, eye: 2.2 }); W('ryG', 'ryU', { jy: 40, wf: 1.05, pa: -168, lHx: -9, lHy: -62, lean: -9, tip: -10, cl: -6 }); W('ryK', 'ryG', { jy: 36, wf: -0.5, pa: -30, lHx: 24, lHy: -66, lean: 11, tip: 0, cl: 9, sp: -0.36 }); W('ryF', 'ryK', { wf: -0.9, pa: 48, lHx: 22, lHy: -38, lean: 16, tip: 8, cl: 13 });
  // The Night Cuts: it does what he does
  W('cuU', 'chUp', { lHx: 14, lHy: -76, pa: -96, tip: -14, lean: -4, wf: 0.7, eye: 2, cl: -4, sp: -0.36 }); W('cuV', 'cuU', { lHx: 6, lHy: -78, pa: -132, lean: -10, tip: -10, wf: 1 }); W('cuD', 'shWcF', { adv: 0, drop: 17, lean: 22, tip: 12, wf: -0.8, sp: -0.36 });
  // GOING UP: the wing goes into the ground up to the shoulder, and he pulls
  W('upO', 'chOp', { ln: 1, jy: 12 }); W('upR', 'chOp', { ln: 1, jy: 4, wf: 1.25, lean: -8, drop: 4, tip: -4, ff: 14, fb: -12, ffy: 0, fby: 0, cl: -4 }); W('upD', 'upR', { jy: 0, wf: -1.25, lean: 17, drop: 20, tip: 10, ff: 21, fb: -20, cl: 11, lHx: 18, lHy: -16, fa: 80 }); W('upP', 'upD', { lean: 6, drop: 13, tip: -10, ff: 22, fb: -16, cl: -6, hk: 4, lHx: 8, lHy: -30, fg: 5 });
  W('upT', 'upD', { jy: 0, wf: 0.9, lean: -2, drop: 6, tip: -12, ff: 13, fb: -12, cl: -12, lHx: 14, lHy: -50, fa: -60, fg: 0, eye: 2.4 }); W('upE', 'chHold', { ln: 5, wf: 0.2 });
  // THE FALL: it won't beat. The pieces come back out of it, one at a time, onto the sword he's holding out; and the night goes round all five of them
  const air = { ff: 5, fb: -9, ffy: 11, fby: 5, cl: -13 }; W('faS', 'chHold', { wf: 1, lean: 5, tip: 12, drop: 5, sf: 0 }); W('faL', 'chHold', { wf: -0.8, lean: -5, tip: -8, drop: 7, cl: -4 }); W('faH', 'faL', Object.assign({}, air, { wf: 0.7, lean: -4, tip: -4, ln: 1, sf: 1, pa: -20, lHx: 26, lHy: -48, eye: 2 }));
  for (let i = 2; i <= 5; i++) { W('faI' + i, 'faH', { ln: i, lean: 5, tip: i & 1 ? 14 : 0, hk: 3, wf: 0.9 - 0.3 * i, pa: -24 }); W('faJ' + i, 'faI' + i, { lean: 1, tip: 6, hk: 0, pa: -16 }); } W('faW', 'faH', { ln: 5, wc: 1, wf: 0, lHx: 4, lHy: -72, pa: -82, tip: -10, lean: -5, fg: 1, eye: 2.4 });
  const fall = Object.assign({ wc: 1, sp: -0.36 }, air); cut('fd', 'shWc', fall, { F: { cl: -4 }, K: { cl: -6 } }); cut('fu', 'shWu', Object.assign({ el: 0 }, fall), { F: { cl: -4 }, K: { cl: -6 } }); cut('ff', 'shWu', Object.assign({ el: 0 }, fall), { G: { pa: 178, lHx: -14, lHy: -42 }, T: { pa: 140, lHx: 4, lHy: -42 }, K: { pa: 3, lHx: 31, lHy: -44, lean: 15 }, F: { pa: -20, lHx: 27, lHy: -52, lean: 19, cl: -4 } });
  W('faR', 'faH', { ln: 5, wc: 1, pa: -96, lHx: 8, lHy: -78, sp: -0.36, tip: -12, lean: -4, eye: 2.4 }); W('faQ', 'faR', { pa: -118, lHx: -4, lHy: -78, lean: -13, tip: -2, ff: 12, fb: -10, ffy: 9, fby: 6, cl: -15 });
  W('fzT', 'faQ', { pa: -80, lHx: 14, lHy: -72, lean: 4, ff: 18, fb: -14, ffy: 4, fby: 4 }); W('fzK', 'shWcK', { adv: 0, wc: 1, drop: 18, lean: 21, pa: 34, lHx: 27, lHy: -36, ff: 25, fb: -23, cl: -12, sp: -0.36 }); W('fzF', 'fzK', { drop: 21, lean: 24, tip: 14, pa: 52, lHx: 22, lHy: -22, cl: 8 }); W('fzS', 'flS', { wc: 1, pa: 66, eye: 1.4 }); W('niK', 'flK', { eye: 0.5 }); W('niE', 'flK', { eye: 0.1, tip: 27, lean: 10, drop: 20, cl: 2 });
  // coming in, down the same steps; and at the end on his knees, with the sword in front of him
  W('niS', 'shGl', { adv: 0, jy: 0, ln: 0, sf: 0, drop: 4, lean: 1, tip: 14, ff: 7, fb: -7, cl: -6, eye: 0.4, lHx: 11, lHy: -33 }); W('niT', 'niS', { drop: 7, ff: -4, fb: 9, fby: 6, tip: 16 }); W('niH', 'niS', { jy: 0, drop: 0, tip: 10, cl: 2 }); for (let i = 1; i <= 5; i++) W('niC' + i, 'niH', { sf: 1, ln: i, lHx: 18, lHy: -46, pa: 60 + 18 * i, sp: 0.2, eye: 0.6 + 0.3 * i, tip: 6 });
  for (const n in N) if (!P[n]) P[n] = N[n]; const Q = Object.assign({}, P, N); return Q;
})();
// ---------------------------------------------------------------- where he is. (Everything with a path of its own; the old moves go the way they always have)
const NIG_EZ = { in: k => k * k, out: k => 1 - (1 - k) * (1 - k), lin: k => k, walk: k => k * k * (3 - 2 * k) };
function nigAt(P, s) { let i = 0; while (i < P.length - 1 && P[i + 1][0] <= s) i++; const A = P[i], B = P[Math.min(P.length - 1, i + 1)], k = B[0] > A[0] ? clamp((s - A[0]) / (B[0] - A[0]), 0, 1) : 1, e = (NIG_EZ[B[3]] || smooth)(k); return { x: lerp(A[1], B[1], e), gy: lerp(A[2] || 0, B[2] || 0, e), z: lerp(A[4] || 0, B[4] || 0, e) + (B[5] || 0) * 4 * k * (1 - k), k }; }
// NIG_SELF[id](a, st, s): where he is in an attack that doesn't stay on the ground, { x, gy, z }. nigWhere: where he is at a time, whichever it is
// (standing still, he holds it up in front of him here and not behind his cloak: you have to be able to count the pieces on it)
for (const n of ['idle', 'chIdle']) if (NIG_POSES[n]) NIG_POSES[n] = Object.assign({}, NIG_POSES[n], { pa: -50, sf: 1 });
const NIG_SELF = {}, nigWhere = (a, s) => { const f = a.sf.st && NIG_SELF[a.sf.st.id]; return f ? f(a, a.sf.st, s) : nigAt(a.sf.P, s); };
function nigRoad(v, t) {
  if (!v || !v.u || !nigIs(v.u)) return null; const a = nigActOf(v), K = v.nigKeep; if (!a && K && K.F === View.F && v.u.nigP === 2 && !v.u.down) { const o = NIG_SELF.fall(K.a, K.a.sf.st, Math.min(K.s + t - K.t, NIG_ULT.last - 1.4)); return { x: o.x, y: v.u.y, up: o.z, flip: null }; } if (!a || !a.sf.P || v.u.down) return null; const P = a.sf.P, s = arS(v, a, t); if (P.length < 2 && !NIG_SELF[a.sf.st.id]) return null; const o = nigWhere(a, s); return { x: o.x, y: v.u.y + o.gy, up: o.z, flip: null };
}
// ---------------------------------------------------------------- the drawing itself: his own, in lighter ramps
function nigDraw(p, st, o) {
  castRamps(NIG_SHK); castRamps(SHK); const R = SHK.R, ch = SHK.ch; SHK.R = NIG_SHK.R; SHK.ch = NIG_SHK.ch; const c0 = castRamps; try { castRamps = C => (C === SHK ? SHK.ch : c0(C)); return shrDraw(p, st, o); } finally { castRamps = c0; SHK.R = R; SHK.ch = ch; }
}
const NIG_OLD = /^shr/;
ART.arShroud = Object.assign({}, ART.shroud, {
  poses: NIG_POSES, draw: nigDraw, face: { x: 2, y: -60, size: 30 },
  blurK: () => 0.08,          // (the giant's a long way up, and it has to be sharp)
  state(v, p, t, a) {
    const u = v.u, me = a && a.actor === u, S = me && a.sf && a.sf.st, wc = p.wc, wg = p.wg; ART.shroud.state.call(ART.shroud, v, p, t, a);
    if (S && (S.id === 'up' || S.id === 'fall')) { p.wg = S.id === 'up' ? wg : u.shrWing ? clamp(1 - wc, 0, 1) : 0; p.wn = p.wg > 0.3 && p.ln < 2 ? 0 : p.wn; } if (S && S.id === 'fall') p.wn = 0;
    if (u.down && u.shrWing && !me) { const N = nigNow(v, t); if (N && N.id === 'out') { const k = nigE(N.s, 0.35, 1.25); p.wg *= 1 - k; if (k > 0.6) p.wn = 5; } }          // (it folds away as he goes down)
    // (he holds it out while you're choosing. When one of you comes at him it goes back over his shoulder, out of your way)
    const F = View.F, back = !me && !u.down && F && F.act && F.act.actor.side === 'hero' ? 1 : 0, dt = v.nigBt == null ? 9 : clamp(t - v.nigBt, 0, 0.1); v.nigBt = t; v.nigBk = me ? 0 : clamp((v.nigBk || 0) + (back ? dt / 0.24 : -dt / 0.34), 0, 1);
    if (v.nigBk > 0 && !me) { const k = smooth(v.nigBk), q = p.pa > 114 ? p.pa - 360 : p.pa; p.pa = lerp(q, -190, k); if (k > 0.72) p.sf = 0; }
    if (typeof nigState === 'function') nigState(v, p, t, me ? a : null, S);
  },
  glowOf(v, t, out) { const n = out.length; ART.shroud.glowOf(v, t, out); for (let i = n; i < out.length; i++) out[i].a *= 0.7; },
});
smoothArt(ART.arShroud, { lag: { cl: 0.14 }, hold: { tip: 0.6, lean: 0.3 } }); if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.arShroud = NUM_STYLE.shroud;
if (typeof View !== 'undefined') {
  const hook = () => { if (View.posHook && View.posHook.nig) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || nigRoad(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.nig = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); if (this.F && nigOf(this.F)) hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
}
