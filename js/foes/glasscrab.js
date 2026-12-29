'use strict';
// THE GLASSCRAB (area 6's rare runaway; docs/plan/103-runaways.md). Its body: poses, paint, how it comes in, how it falls. Names of its own start with gcr.
//
// A ghost crab. You can see right through the shell of it, to the warm bit in the middle. Two eyes on stalks, and each of them is watching somebody. Its rules and what it does with its turns: runaways-moves.js. Drawn from the front: it doesn't go forward.
//   h tl      how high its shell is, and which end of it's up · el e1 e2  its eyes: how far up, and which way each leans
//   nx ny na  its big claw, from its shell, and which way it points (0 out, 90 up) · fx fy fa the small one · no fo  how far open they are
//   wd        its feet apart · dg how much of it's under the sand · rn it's running
const GCR_GL = rwRamp(['#0a101a', '#1a2a38', '#345060', '#5e8890', '#98c4c0', '#d4f2e6', '#ffffff']), GCR_WM = rwRamp(['#38180f', '#7a3a1a', '#c87830', '#f8bc60', '#ffeab0', '#fffdf0']), GCR_LG = rwRamp(['#101a24', '#2a4450', '#548088', '#94c0b8', '#d8f4e4', '#ffffff']), GCR_MO = rwRamp(['#080c14', '#101a26', '#1e303c', '#34505a', '#54787c']), GCR_CL = rwRamp(['#1c1c24', '#4c4c54', '#94908c', '#d8d0c0', '#fff8ea', '#ffffff']);
function gcrBody(p, S) {
  const d = S ? S.d : p.ph || 0, sink = p.dg * 21, O = { x: p.bx, y: -p.h + sink }, at = (x, y) => rwAdd(O, rwT(x, y, p.tl)), q = d / 21 * TAU, L = [];
  // four legs a side. They go in turns: two down, two on their way
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = q + (i % 2) * Math.PI + (s > 0 ? 0.7 : 0) + i * 0.35, hip = at(s * (10.4 - i * 1.1), 2.6 - i * 1.5), f = { x: O.x + s * (15 + [3, 8, 9, 4][i]) * p.wd + p.rn * 6 * Math.cos(w), y: Math.min(-0.8 - i * 1.5 - p.rn * 5 * Math.max(0, Math.sin(w)) + sink * 0.7, 4) }, K = rwBend(hip, f, 9.6, 12.4, s < 0 ? 1 : -1); L.push({ s, i, hip, K });
  }
  const leg = l => ({ m: [[l.hip.x, l.hip.y, l.K.J.x, l.K.J.y, 2.3, 1.8, 0, 0, 0.45], [l.K.J.x, l.K.J.y, l.K.B.x, l.K.B.y, 1.7, 0.6, 0, 0.45, 1]], z: 2 - l.i * 2.4, tone: 0.02 - l.i * 0.06, k: 1.2, T: GCR_LG });
  // a claw: its arm, its hand, and two fingers that close on each other
  const claw = (n, s, big) => { const sh = at(s * 9, 4), hd = at(p[n + 'x'], p[n + 'y']), K = rwBend(sh, hd, big ? 7 : 6, big ? 7.6 : 6.4, s < 0 ? 1 : -1), a = p[n + 'a'], W = K.B, r = big ? 4.6 : 3.1, l = big ? 6 : 4.4, pal = rwGo(W, a, l), o = p[n === 'n' ? 'no' : 'fo'], f1 = rwGo(rwGo(pal, a + 90 * s, r * 0.5), a + s * (6 + 30 * o), l * 1.15), f2 = rwGo(rwGo(pal, a - 90 * s, r * 0.55), a - s * (4 + 12 * o), l * 1.1), b1 = rwGo(pal, a + 90 * s, r * 0.5), b2 = rwGo(pal, a - 90 * s, r * 0.55); return { m: [[sh.x, sh.y, K.J.x, K.J.y, 2.4, 2.2, 0, 0, 0.2], [K.J.x, K.J.y, W.x, W.y, 2.2, 2, 0, 0.2, 0.4], [W.x, W.y, pal.x, pal.y, r * 0.86, r, 1, 0.45, 0.7], [b1.x, b1.y, f1.x, f1.y, r * 0.46, 0.7, 1, 0.75, 1], [b2.x, b2.y, f2.x, f2.y, r * 0.56, 0.7, 1, 0.75, 1]], z: 9, k: 1.6, T: GCR_CL }; };
  const g = [...L.filter(l => l.i > 1).map(leg), ...L.filter(l => l.i <= 1).map(leg)].sort((a, b) => a.z - b.z), n = g.length;
  g.push({ m: [[...Object.values(at(-8.4, -1.4)), ...Object.values(at(8.4, -1.4)), 7.4, 7.4, 0, 0, 1], [...Object.values(at(-6.4, 2.4)), ...Object.values(at(6.4, 2.4)), 6.2, 6.2, 0, 0.12, 0.88]], z: 5, k: 4 });
  g.push(claw('f', -1, false), claw('n', 1, true));
  a6Sculpt(g, GCR_GL, (u, v, id, x, y) => {
    if (id > n) return u > 0.93 ? GCR_WM : null; if (id !== n) return null;
    // the warm bit: a round one and two small ones, and it gets fainter toward the outside of the shell
    const c = rwT(x - O.x, y - O.y, -p.tl), D = (a, b, r, k) => Math.hypot(c.x - a, (c.y - b) * k) / r, r = Math.min(D(0, -2.2, 6.4, 1.35), D(-7.6, -1, 2.6, 1), D(7.6, -1, 2.6, 1)), h = 0.62 + 0.55 * bayer(Math.round(x), Math.round(y)); return r < h ? GCR_WM : c.y > 4.6 && Math.abs(c.x) < 5.4 ? GCR_MO : null;
  }, { amb: 0.4 });
  // through the shell: a line of light round the top of it
  { prPart(); prNoRim(); for (let i = 0; i <= 10; i++) { const k = i / 10, a = at(lerp(-10, 6, k), -6.6 - 1.4 * Math.sin(Math.PI * k)); if (hash2(i, 3, 5) < 0.75) prDot({ x: Math.round(a.x), y: Math.round(a.y) }, GCR_GL[k > 0.2 && k < 0.7 ? 6 : 5]); } }
  // its eyes. One that's watching somebody is lit up
  const E = [], eye = (s, a, on) => { const b = at(s * 4.2, -7.4), up = { x: b.x, y: b.y + Math.min(sink, 0) }, tp = rwGo(up, 90 - a, p.el), top = rwGo(tp, 90 - a, 5.4); prPart(); prCap(up, tp, 1.5, 1.2, GCR_RR.st); prPart(); prCap(tp, top, 2.3, 2, GCR_RR.eye); const h = rwGo(tp, 90 - a, 3.6); prPart(); prNoRim(); prDot({ x: Math.round(h.x) - 1, y: Math.round(h.y) - 1 }, PK('#ffffff')); if (on) { for (const [x, y] of [[0, 1], [1, 0], [1, 1], [0, 0]]) prDot({ x: Math.round(h.x) + x, y: Math.round(h.y) + y }, PK(x + y ? '#ffb030' : '#fff0a0')); } prCap(top, rwGo(top, 90 - a, 1.6), 0.6, 0.5, GCR_RR.st); E.push(top); };
  if (!GCR_RR.st) Object.assign(GCR_RR, { st: a5R(['#1c2c38', '#4c747c', '#98c4bc', '#e0f8ea']), eye: a5R(['#020206', '#0c0c18', '#242438', '#5c6088']) });
  eye(-1, p.e1 - 12, S ? S.on > 0 : p.on > 0); eye(1, p.e2 + 12, S ? S.on > 1 : p.on > 1);
  // what's under the sand's under the sand
  if (p.dg > 0.02) { const y0 = Math.max(0, Math.round(-PR.oy - 1)); for (let y = y0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; PR.col[i] = 0; PR.id[i] = 0; } }
  return { O, at, E };
}
const GCR_RR = {}, GCR_B = Object.assign({}, EDG_STAND, { bx: 0, h: 13, tl: 0, el: 6.4, e1: 0, e2: 0, nx: 14.4, ny: 5, na: 104, no: 0.5, fx: -12.4, fy: 5.4, fa: 74, fo: 0.5, wd: 1, dg: 0, rn: 0, on: 0, ph: 0, lean: 0, tip: 0, drop: 0 }), GCR_POSES = {};
{
  const W = (n, o, m) => { GCR_POSES[n] = Object.assign({}, GCR_B, m && GCR_POSES[m], o); };
  W('idle', {}); W('home', {}); W('guard', { h: 10, wd: 1.12, nx: 15, ny: 2, na: 96, no: 1, fx: -14, fy: 2, fa: 84, fo: 1, el: 5 });
  W('low', { h: 8.4, wd: 1.16, el: 4, e1: -16, e2: 16 }); W('run', { h: 14, tl: -7, rn: 1, wd: 0.94, el: 6, e1: 16, e2: 16, nx: 12.6, ny: 4, fx: -11, fy: 5 }); W('stop', { h: 11, tl: 5, wd: 1.14, el: 7.4, e1: -6, e2: -6, no: 0.8 });
  // the big claw, up over its head and down again: here I am, and don't
  W('waveU', { h: 15, tl: -6, nx: 17, ny: -11, na: 74, no: 1, fx: -11, fy: 5, el: 7.4, e2: 8 }); W('waveD', { h: 12, tl: 3, nx: 18, ny: 5, na: 40, no: 0.1, el: 6 });
  // down it goes, tail first, sand coming up on both sides
  W('digA', { h: 11, tl: -9, dg: 0.45, wd: 0.9, el: 7, nx: 14, ny: -1, na: 80, fx: -12, fy: 3, fa: 110 }); W('digB', { h: 11, tl: 0, dg: 1, wd: 0.8, el: 7.6, nx: 13, ny: 2, na: 88, fx: -12, fy: 2, fa: 92 }); W('gone', { h: 4, dg: 1.5 }, 'digB');
  W('hurt', { h: 17, tl: 17, nx: 17, ny: -4, na: 60, no: 1, fx: -16, fy: -2, fa: 120, fo: 1, el: 5, e1: -36, e2: 30, wd: 0.86 }); W('daze', { h: 7.6, tl: 4, wd: 1.2, el: 3.6, e1: -44, e2: 40, nx: 17, ny: 6, na: 20, fx: -15, fy: 6, fa: 160, no: 0.2 });
  W('lie', { h: 7, tl: -5, wd: 0.6, el: 3, e1: -60, e2: 56, nx: 15, ny: 7, na: 200, fx: -13, fy: 7, fa: -20, no: 0.7 });
}
function gcrPaint(p, st) { const v = st.a5V, S = v && v.gcrS; prBegin(p.bx - 56, -62, p.bx + 56, 10); const q = S ? Object.assign({}, p, { e1: p.e1 + S.e1, e2: p.e2 + S.e2 }) : p, G = gcrBody(q, S); if (v) v.gcrG = G; }
if (typeof a5Art === 'function') rwArt('glasscrab', GCR_POSES, gcrPaint, { piv: 13, hitY: 14, hitX: 0, light: { k: 0.5 }, rim: '#fff0c8', smooth: { hold: {} },
  live(p, q, k) { p.h += 0.5 * Math.sin(q * 2.2) * k; p.no += 0.3 * Math.max(0, Math.sin(q * 3.4)) * k; p.fo += 0.4 * Math.max(0, Math.sin(q * 3.4 + 2)) * k; p.fy -= 2 * Math.max(0, Math.sin(q * 1.7 + 2)) * k; const a = ((q % 5.1) + 5.1) % 5.1; p.e1 += 9 * Math.sin(q * 0.9) * k; p.e2 += 9 * Math.sin(q * 0.73 + 2) * k; if (a < 0.2) p.el -= 3 * Math.sin(Math.PI * a / 0.2) * k; },
  state(v, p, t) {
    // each eye leans to the one it's watching
    const S = rwLag(v, t, 'gcrS'), u = v.u, W = (u && u.rwEyes) || [], F = View.F, lean = i => { const h = W[i] != null && F && F.units.find(q => q.id === W[i]); if (!h) return 0; const w = View.of(h); return clamp(((h.y - u.y) * 0.8 + ((w ? w.x : h.x) - 232) * 0.16) + 14, -26, 30); }, dt = clamp(t - (S.et || t), 0, 0.06), k = 1 - Math.exp(-dt * 13); S.et = t; if (p.rn > 0.2) { const D = clamp(S.vx / 60, -1, 1); p.tl = -7 * D * p.rn; p.e1 = p.e2 = 16 * D * p.rn; } S.on = W.length; S.e1 = (S.e1 || 0) + (lean(0) - (S.e1 || 0)) * k; S.e2 = (S.e2 || 0) + (lean(1) - (S.e2 || 0)) * k;
  },
  art: { mass: 0.8, tall: 34, wide: 54, front: 18, camTall: 48, face: { x: 0, y: -22, size: 26 }, shoulder: () => ({ x: 0, y: -14 }), hurt: (h, p) => ({ h: p.h + 4, tl: p.tl + 16, el: 4.6, e1: p.e1 - 30, e2: p.e2 + 28, no: 1, fo: 1 }) } });
