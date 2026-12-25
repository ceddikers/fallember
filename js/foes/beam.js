'use strict';
// THE LIGHT GOES ROUND, drawn (the rule: js/foes/beam-moves.js). A bar of light comes down from the lens and wanders over the wall. When the lit turn comes up it swings
// round, stops on whoever it is and goes with them, and their shadow lies right across the floor. On the turn order the lit place is
// a bright slot with light falling on it from above. Here too: the sounds, the icon and the sister's lesson.

const bmPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const bmHere = () => (typeof View !== 'undefined' && View.F && bmOn(View.F) ? View.F : null), bmOut = () => typeof Stage !== 'undefined' && Stage.field === 'rockfoot'; // (out on the rock, Nell's got the lamp: nell2-fx.js)
// where the bar falls and how strong it is. It's led along by whoever is in it
function bmBar(F, t) {
  const S = F.bmS || (F.bmS = { x: 420, y: FIGHT_Y, k: 0, t: null }), u = F.bm.who, v = u && View.of(u), dark = F.bm.dark > 0; if (S.t === t) return S; const dt = S.t == null || t < S.t || t - S.t > 0.5 ? 1 : t - S.t; S.t = t;
  const wx = 320 + 210 * Math.sin(t * 0.32), wy = 214, tx = v ? v.x : wx, ty = v ? v.u.y : wy, tk = dark ? 0 : v ? 1 : 0.3, e = 1 - Math.exp(-dt * (v ? 7 : 1.6)); S.x += (tx - S.x) * e; S.y += (ty - S.y) * e; S.k += (tk - S.k) * (1 - Math.exp(-dt * 5)); return S;
}
const bmGlow = (g, t) => {
  const F = bmHere(); if (!F || bmOut()) return; const S = bmBar(F, t), k = S.k; if (k < 0.02) return; const gold = F.bm.mul > 1.6, C = gold ? [255, 226, 150] : [255, 244, 212], w = 22 + 12 * k, Y = S.y + 6;
  g.save(); g.translate(Math.round(S.x), Math.round(Y)); g.scale(1, 0.27); for (const [r, a] of [[w * 1.35, 0.14], [w * 1.02, 0.16], [w * 0.7, 0.12]]) { g.globalAlpha = a * k; g.fillStyle = `rgb(${C})`; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); } g.restore();
};
if (typeof FIELD_ANIM !== 'undefined') for (const id of ['towerstair', 'lamproom', 'lightrock', 'towerlift']) { const A = FIELD_ANIM[id]; if (!A) continue; const g0 = A.glow; A.glow = function (g, t) { if (g0) g0.call(this, g, t); bmGlow(g, t); }; }
// the bar: three widths of it, one inside the other, its edges broken up; brighter further down
function bmShaft(q, F, t, o) {
  const S = bmBar(F, t), k = S.k * o; if (k < 0.02 || bmOut()) return; const gold = F.bm.mul > 1.6, C = gold ? ['#ffd886', '#ffe6a8', '#fff4d0'] : ['#ffeab8', '#fff2d0', '#fffaec'], w = 22 + 12 * S.k, Y = Math.round(S.y + 6), top = -34;
  for (let i = 0; i < 3; i++) { const f = [1, 0.62, 0.3][i]; q.fillStyle = C[i]; for (let y = top; y < Y; y += 2) { const u = (y - top) / (Y - top), h = lerp(7, w, u) * f, x = lerp(320, S.x, u), e = hash2(y >> 1, i, 6103) * 1.6; q.globalAlpha = k * (0.05 + 0.15 * u); q.fillRect(Math.round(x - h - e), y, Math.round(h * 2 + e * 2), 2); } } q.globalAlpha = 1;
}
// motes in the bar, and the long shadow
function bmUnder(q, V, F, t) {
  bmShaft(q, F, t, 1);
  const u = F.bm.who, v = u && V.of(u), S = bmBar(F, t); if (!v || !v.st || !v.st.w || v.alpha <= 0 || S.k < 0.4) return; const st = v.st, k = clamp((S.k - 0.4) / 0.6, 0, 1), lean = clamp((v.x - 320) / 150, -1.2, 1.2), sc = st.sc || 1;
  if (!bmUnder.c) bmUnder.c = document.createElement('canvas'); const c = bmUnder.c; if (c.width < st.w || c.height < st.h) { c.width = Math.max(c.width, st.w); c.height = Math.max(c.height, st.h); } const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05060f'; g.fillRect(0, 0, c.width, c.height);
  q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = 0.5 * k; q.translate(Math.round(v.x), Math.round(v.y)); q.transform(v.flip ? -1 : 1, 0, -lean * 1.15 * (v.flip ? -1 : 1), -1.25, 0, 0); q.drawImage(c, 0, 0, st.w, st.h, st.ox, st.oy, st.w * sc, st.h * sc); q.restore();
}
function bmOver(q, V, F, t) {
  const S = bmBar(F, t); if (S.k < 0.1 || bmOut()) return; bmShaft(q, F, t, 0.34);
  for (let i = 0; i < 22; i++) { const z = j => hash2(i, j, 6101), T = 3 + 3 * z(1), u = ((t + z(2) * T) % T) / T, y = lerp(-10, S.y, z(3)) + 14 * Math.sin(u * 6 + i), k = (y + 30) / (S.y + 30), x = lerp(320, S.x, k) + (z(4) - 0.5) * 2 * (10 + 26 * k) + 5 * Math.sin(t + i); q.globalAlpha = S.k * Math.sin(Math.PI * u) * 0.9; bmPx(q, x, y, i % 3 ? '#fff2cc' : '#ffffff'); } q.globalAlpha = 1;
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, F = V.F, T = e.t; if (!bmOn(F)) return r;
    if (F.bmDrawn !== V) { F.bmDrawn = V; const P = V.props || (V.props = []); P.push({ F, t0: -1, t1: 1e9, y: () => 212, draw: (q, t) => bmUnder(q, V, F, t) }, { F, t0: -1, t1: 1e9, y: () => 1e5, draw: (q, t) => bmOver(q, V, F, t) }); }
    if (e.type === 'bmLit') { Sfx.play('bmSwing'); Sfx.play('bmLight', 0.32); const v = V.of(e.unit); if (v) V.num(e.unit, null, 0, F.bm.mul > 1.6 ? 'IN THE LIGHT: DOUBLE' : 'IN THE LIGHT +50%', e.unit.side === 'hero' ? 'haste' : 'bad', T + 0.35); }
    if (e.type === 'bmDark') { V.num(null, AW / 2, 150, 'NOBODY IS IN THE LIGHT', 'slow', T + 0.2); Sfx.play('bmDark'); }
    if (e.type === 'bmMove') { F.bmJ = { w: UIA.now(), n: e.n }; Sfx.play('bmTick'); }
    return r;
  };
}
// ---------------------------------------------------------------- the lit slot on the turn order
if (typeof drawStrip === 'function') {
  const ds0 = drawStrip;
  drawStrip = function (t) {
    const r = ds0.apply(this, arguments), F = App.F; if (!bmOn(F) || F.over) return r; const B = F.bm, S = 20, big = 26, gap = 4, W = big + 7 * (S + gap) + gap, x0 = Math.round(AW / 2 - W / 2), y = 6 - Math.round((1 - uiEase(UIA.since('fight', F) - 0.36, 0.15)) * 40), g = UI.g, now = UIA.now();
    if (B.dark > 0) { uiText('NO LIGHT', x0 + W + 10, y + 12, { color: '#8ca0c8', edge: 'line' }); return r; }
    const at = B.who ? 0 : clamp(B.at - (F.phase === 'gap' || !F.turn ? 1 : 0), 0, 7), X = i => x0 + (i ? big + gap + 4 + (i - 1) * (S + gap) : 0), P = F.bmP || (F.bmP = { x: X(at), t: now }), dt = clamp(now - P.t, 0, 0.1); P.t = now; P.x += (X(at) - P.x) * (1 - Math.exp(-dt * 14)); const x = Math.round(P.x), s = at ? S : big, lean = at ? 4 : 6, yy = y + (at ? 3 : 0), pulse = 0.5 + 0.5 * Math.sin(now * 4);
    // light from above, falling on the slot
    g.save(); g.globalCompositeOperation = 'lighter'; for (let j = -yy; j < s; j++) { const k = (j + yy) / (yy + s), w = lerp(0.35, 1.12, k); g.globalAlpha = (j < 0 ? 0.3 : 0.08) + 0.06 * pulse; g.fillStyle = '#ffe9a8'; const cx = x + lean / 2 + s / 2 + lean * (0.5 - j / s) * (j > 0 ? 1 : 0); g.fillRect(Math.round(cx - w * s / 2), yy + j, Math.round(w * s), 1); } g.restore();
    for (const [o, c] of [[2, '#5c3c10'], [1, pulse > 0.5 ? '#fff8d8' : '#ffd878']]) { for (let j = -o; j < s + o; j++) { const l = Math.round(lean * (1 - j / s)); uiBox(x + l - o, yy + j, 1, 1, c); uiBox(x + l + s + o - 1, yy + j, 1, 1, c); } uiBox(x + lean - o, yy - o, s + 2 * o, 1, c); uiBox(x - o, yy + s + o - 1, s + 2 * o, 1, c); }
    uiText(B.mul > 1.6 ? 'x2' : '+50%', x + s / 2 + lean / 2, yy + s + 11, { color: '#ffe9a8', edge: 'line', align: 'center' });
    Tips.add(x, yy + s, s + 8, 12, 'IN THE LIGHT', 'Whoever\'s turn comes up in this place does ' + (B.mul > 1.6 ? 'twice as much' : '50% more') + ' with everything they do that turn.', 'bmLight'); return r;
  };
}
if (typeof COACH !== 'undefined') {
  COACH.beam = { who: 'sister', face: 'calm', title: 'THE LIGHT GOES ROUND', pages: [
    'See the bright place in the turn order? The light\'s on that place. Whoever\'s turn comes up there does 50% more that turn.',
    'It doesn\'t care whose side you\'re on. So get one of us into it, and knock them out of it. A quick move, a push, a swap, anything that changes the order.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('beam');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && bmOn(F)) this.tryF(F, 'beam'); return r; };
}
Object.assign(SOUNDS, {
  bmSwing(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 260, f1: 900, q: 3, gain: 0.12, attack: 0.16 }); for (let i = 0; i < 6; i++) S.burst(t + i * 0.055, { dur: 0.012, f: 1700 + 60 * i, q: 7, gain: 0.07 }); },
  bmLight(S, t) { for (const [i, f] of [1047, 1319, 1568, 2093].entries()) S.ring(t + i * 0.03, { f, dur: 1.1, gain: 0.045, parts: [1, 2.01, 3.02] }); S.thump(t, { f0: 160, f1: 90, dur: 0.16, gain: 0.2 }); },
  bmTick(S, t) { S.burst(t, { dur: 0.014, f: 1900, q: 8, gain: 0.16 }); S.ring(t, { f: 740, dur: 0.3, gain: 0.05, parts: [1, 2.7] }); S.burst(t + 0.1, { dur: 0.012, f: 1400, q: 8, gain: 0.1 }); },
  bmDark(S, t) { S.ring(t, { f: 392, dur: 0.9, gain: 0.07, parts: [1, 1.5] }); S.noise(t, 0.6, { filter: 'lowpass', f0: 900, f1: 160, gain: 0.14, attack: 0.02 }); },
});
clbIcons(A => { A.bmLight = { pal: { a: '#ffffff', b: '#ffe9a8', c: '#d8a040' }, rows: ['..aaa..', '..bbb..', '.bbabb.', '.babab.', 'bbabbbb', 'babbbab', 'ccccccc'] }; });
