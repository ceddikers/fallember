'use strict';
// FOOTPRINTS, drawn (the rule: js/foes/prints-moves.js). A line of prints in the wet sand from whoever went to whoever they went for, and it stays there. Every time over it's deeper, wider and more trodden.
// Somebody who shoots from where they stand cuts a groove across the sand instead. Here too: what the rule would do to this turn, by the enemy you're pointing at; the gust; Tess's lesson.
// Every name starts with ftp. To see it:  tools/film.html?fight=...&field=lastbeach&prints=1

const FTP_V = { F: null, L: {}, gust: null, C: ['#120b22', '#2a1f46', '#5c4a74', '#dcaaa4', '#fff0e2'] };
const ftpFar = u => { const K = KITS[u.kind] || {}, A = ART[u.kind] || {}, m = MOVES[K.basic]; return !!(A.floats || (m && m.ranged)); };
function ftpNew(F) { if (FTP_V.F !== F) { FTP_V.F = F; FTP_V.L = {}; FTP_V.gust = null; } return FTP_V; }
// somebody's off: one more pass down their line, or a new line
function ftpGo(F, a, t) {
  const v = ftpAim(a); if (!v || (a.actor.side === 'enemy' && a.multi)) return; const V = ftpNew(F), id = a.actor.id; let e = V.L[id]; if (e && (e.to !== v.id || e.end != null)) { if (e.end == null) e.end = t; (V.old = V.old || []).push(e); e = null; }
  if (!e) e = V.L[id] = { u: a.actor, v, to: v.id, P: [], far: a.move.ranged != null ? !!a.move.ranged : ftpFar(a.actor), sd: id * 31 + v.id * 7 }; if (e.P.length < 6) e.P.push({ t0: t + 0.12, sd: e.sd + e.P.length * 13 }); else e.P[5].t0 = t + 0.12;
}
// one print, seen from low down: a heel, a gap, and the ball of the foot, wet at the bottom of it and lit along the near edge
function ftpPrint(q, x, y, d, k, C) {
  x = Math.round(x); y = Math.round(y); const p = (a, b, w, c) => { q.fillStyle = C[c]; q.fillRect(d > 0 ? x + a : x - a - w + 1, y + b, w, 1); };
  if (k < 0.35) { p(-3, 1, 2, 1); p(1, 1, 3, 1); return; } p(-4, -1, 2, 1); p(-5, 0, 4, 0); p(-5, 1, 4, 0); p(1, -1, 3, 1); p(0, 0, 5, 0); p(0, 1, 5, 0); p(5, 0, 1, 1); p(-4, 1, 1, 2); p(2, 1, 2, 2); if (k > 0.7) { p(-5, 2, 4, 3); p(0, 2, 5, 3); p(3, 2, 2, 4); p(5, 1, 1, 3); }
}
function ftpLine(q, e, t) {
  const u = e.u, v = e.v, d = v.x > u.x ? 1 : -1, x0 = u.x + d * 15, y0 = u.y + 3, x1 = v.x - d * 25, y1 = v.y + 4, D = Math.hypot(x1 - x0, (y1 - y0) * 2.2) || 1, C = FTP_V.C, G = FTP_V.gust, gone = (x, s) => { let k = e.end != null ? 1 - clamp((t - e.end - 0.25 * hash2(s, 1, e.sd)) / 0.5, 0, 1) : 1; if (G && t >= G) k = Math.min(k, 1 - clamp((t - G - x / 640 * 0.8 - 0.16 * hash2(s, 2, e.sd)) / 0.22, 0, 1)); return k; };
  e.P.forEach((P, n) => {
    const s = t - P.t0; if (s < 0) return; const z1 = clamp(s / 0.34, 0, 1), lane = e.P.length < 2 ? 0 : (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 2.6;
    if (e.far) { for (let i = 0; i < D * z1; i++) { const z = i / D, x = lerp(x0, x1, z), y = lerp(y0, y1, z) + lane * 1.2 + 1.4 * (flbNoise(i / 17, n, P.sd) - 0.5) * 2, k = gone(x, i >> 2); if (k < 0.3 || hash2(i / 5 | 0, n, P.sd) < 0.1) continue; const h = hash2(i / 3 | 0, 3, P.sd); q.fillStyle = C[0]; q.fillRect(Math.round(x), Math.round(y), 1, 1); if (h > 0.3) { q.fillStyle = C[1]; q.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); } if (h > 0.45 && k > 0.7) { q.fillStyle = C[h > 0.86 ? 4 : 3]; q.fillRect(Math.round(x), Math.round(y) + 1, 1, 1); } } return; }
    const N = Math.max(3, Math.round(D / 16)); for (let i = 0; i <= N; i++) { const z = (i + 0.5 * (n % 2) + 0.24 * (hash2(i, 4, P.sd) - 0.5)) / N; if (z > z1 || z > 1) continue; const side = (i + n) % 2 ? 1 : -1, x = lerp(x0, x1, z), y = lerp(y0, y1, z) + side * 3.6 + lane * 1.2 + 1.6 * (hash2(i, 5, P.sd) - 0.5), k = gone(x, i); if (k <= 0.02) continue; ftpPrint(q, x, y, d, k, C); }
  });
  // where it's been gone over more than once the sand between is churned up
  if (e.P.length > 1 && !e.far) { const m = e.P.length - 1; for (let i = 0; i < D * 0.9; i++) { const h = j => hash2(i, j, e.sd + 77); if (h(1) > 0.16 + 0.15 * m) continue; const z = h(2), x = lerp(x0, x1, z), y = lerp(y0, y1, z) + (h(3) - 0.5) * (7 + 4.6 * m), k = gone(x, i >> 1); if (k < 0.5) continue; q.fillStyle = C[h(4) > 0.7 ? 3 : h(4) > 0.35 ? 1 : 0]; q.fillRect(Math.round(x), Math.round(y), h(5) > 0.6 ? 2 : 1, 1); } }
}
function ftpDraw(q, t) { const V = FTP_V; if (!V.F || V.F !== View.F) return; if (V.old) { V.old = V.old.filter(e => t < e.end + 0.9); for (const e of V.old) ftpLine(q, e, t); } for (const id in V.L) { const e = V.L[id]; if ((e.end != null && t > e.end + 0.9) || (V.gust != null && t > V.gust + 1.4)) { delete V.L[id]; continue; } ftpLine(q, e, t); } if (V.gust != null && t > V.gust + 1.5) V.gust = null; }
// the wind over the sand: long torn streaks of it, low down, left to right
function ftpWind(t0) { sfkStand(t0, 1.5, 4.9e5, (q, s) => { const k = Math.sin(Math.PI * clamp(s / 1.5, 0, 1)); for (let i = 0; i < 46; i++) { const h = m => hash2(i, m, 9691), v = 620 + 420 * h(1), x = -160 + v * (s - 0.34 * h(2)), y = 206 + 150 * h(3), l = (50 + 120 * h(4)) * k, L = []; if (x < -150 || l < 8) continue; for (let j = 0; j <= 7; j++) { const z = j / 7; L.push([x + l * z, y + 5 * Math.sin(z * 4 + i + s * 5) - 9 * z * h(5), (0.7 + 2.1 * h(6)) * Math.sin(Math.PI * (0.08 + 0.84 * z)) * (0.5 + 0.7 * (y - 200) / 150)]); } hrStroke(q, L, A6_C.sand, 0.5 - 0.3 * k, i, 0.6); } for (let i = 0; i < 260; i++) { const h = m => hash2(i, m, 9693), x = -60 + (780 + 300 * h(1)) * (s - 0.5 * h(2)), y = 204 + 156 * h(3) + 6 * Math.sin(s * 9 + i); if (h(4) > k) continue; q.fillStyle = A6_C.sand[2 + Math.floor(3 * h(5))]; q.fillRect(Math.round(x), Math.round(y), 2 + Math.round(4 * h(6)), 1); } }); }

if (typeof View !== 'undefined') {
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments), F = this.F; if (!F || !ftpOn(F)) return r; const V = ftpNew(F), T = e.t;
    if (e.type === 'act' && e.act) ftpGo(F, e.act, T);
    if (e.type === 'ftpSoon') { const p = this.of(e.unit); this.num(e.unit, null, 0, 'SOONER ' + Math.round(e.n * 100) + '%', e.unit.side === 'hero' ? 'haste' : 'slow', T + 0.3); if (e.unit.side === 'hero') Sfx.play('ui', 0.1); }
    if (e.type === 'ftpWipe') { const L = V.L[e.unit.id]; if (L && L.end == null && e.how !== 'new') { L.end = T + 0.05; if (e.how === 'block') { this.num(e.unit, null, 0, 'LINE SCUFFED OUT', 'blocked', T + 0.42); for (const z of [0.15, 0.4, 0.65, 0.9]) a6Toss(lerp(L.u.x, L.v.x, z), lerp(L.u.y, L.v.y, z) + 4, T + 0.05 + 0.1 * z, 9, A6_C.sand, { sp: 70, w: 26, life: 0.5, g: 260, seed: z * 10, y: lerp(L.u.y, L.v.y, z) + 6 }); } } }
    if (e.type === 'ftpGust') { V.gust = T + 0.1; ftpWind(T); Sfx.play('windA', 0); Sfx.play('hesSand', 0.15, { L: 1, g: 0.8 }); if (e.any) this.num(null, AW / 2, 150, 'THE SAND IS SMOOTH AGAIN', 'slow', T + 0.5); }
    if (e.type === 'fell' && e.unit) for (const id in V.L) { const L = V.L[id]; if ((L.to === e.unit.id || +id === e.unit.id) && L.end == null) L.end = T + 0.4; }
    return r;
  }; for (const k in on0) View.on[k] = on0[k];
  const sb0 = View.drawSlowBack; View.drawSlowBack = function (g, t) { const r = sb0.apply(this, arguments); try { if (ftpOn(this.F)) { g.save(); ftpDraw(g, t); g.restore(); } } catch (err) { console.error(err); } return r; }; for (const k in sb0) View.drawSlowBack[k] = sb0[k];
}
// ================================================================ in the menu: the order at the top counts it, and it says so by whoever you're pointing at
const ftpUi = () => {
  const M = Menu, aim = () => { const F = App.F; if (!F || !ftpOn(F) || M.mode !== 'target' || !F.turn) return 0; const m = M.previewMove(), v = m && F.units[M.targetId()]; return m && v && v.side === 'enemy' && !m.all && !m.ally && !m.party ? ftpSooner(F, F.turn, v) : 0; };
  const pd0 = M.previewDelay; M.previewDelay = function () { const d = pd0.apply(this, arguments), k = d === undefined ? 0 : aim(); return k ? d * (1 - k) : d; };
  const dr = M.draw; M.draw = function (t) { const r = dr.call(this, t), k = aim(); if (k) { const F = App.F, v = F.units[M.targetId()], w = View.of(v), P = View.toUI(w.x, w.y + 14); if (P) uiText('YOUR FOOTPRINTS: NEXT TURN ' + Math.round(k * 100) + '% SOONER', P.x, P.y, { color: HY.gold, align: 'center', edge: 'line' }); } return r; };
};
if (typeof Menu !== 'undefined') ftpUi(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') ftpUi(); });
if (typeof COACH !== 'undefined') {
  COACH.prints = { who: 'archer', face: 'grin', title: 'FOOTPRINTS', pages: [
    'See that? Your prints from last turn are still there.',
    'Go for the same enemy again and your next turn comes 8% sooner. Then 16%, then 24%. Go for a different one and you start a new line.',
    "They do it too. If one's got a line to you, block its last hit clean. That scuffs it out.",
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('prints');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && ftpOn(F) && F.ftp.n > 3 && F.turn && F.turn.ftp && F.living('enemy').some(e => e.id === F.turn.ftp.to)) this.tryF(F, 'prints'); return r; };
}
