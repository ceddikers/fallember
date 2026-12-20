'use strict';
// EMBERS OF THE FALLEN, drawn (the rule: js/foes/fallen-moves.js). What's left burning over a fighter who has fallen: one tongue of fire with a white
// heart, in their own colours, breathing slowly. Here too: the key over it, the way it comes to a hand and goes home, the sounds and the short lesson.

// v: the fallen one. Where their ember is
const flnSpot = v => ({ x: v.x + 2 * View.dirOf(v.u), y: v.y - 19 });
const flnTones = v => View.toneOf(v.u);
// the ember at x, y. k: how big (1: as it burns by itself), T tones dark to light
function flnEmber(q, x, y, t, T, k = 1, s = 1) {
  const br = 0.5 + 0.5 * Math.sin(t * 2.1 + s), F = [T[4], T[3], T[2], T[1]]; wndFlameS(q, x, y + 5 * k, (3.6 + 0.6 * br) * k, (13 + 3 * br) * k, t, s, F); const r = 2.4 * k; for (let j = -3; j <= 3; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)); if (Math.abs(j) <= r) A1FX.ln(q, x - w, y + 1 + j, x + w, y + 1 + j, '#ffffff', 1, 1); }
  for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3 + s * 0.31) % 1; if (u < 0.9) A1FX.px(q, x + Math.sin(u * 7 + i * 2 + s) * 5 * k, y - 6 * k - u * 22 * k, T[u < 0.5 ? 3 : 2]); }
}
const flnStreak = (q, P, t, T, n = 9, gap = 0.018) => { let a = P(t); for (let i = 1; i <= n; i++) { const b = P(t - i * gap), k = 1 - i / n; A1FX.ln(q, a.x, a.y, b.x, b.y, T[k > 0.7 ? 4 : k > 0.4 ? 3 : k > 0.15 ? 2 : 1], 1, k > 0.6 ? 3 : k > 0.3 ? 2 : 1); a = b; } };
// one for everyone who's down, kept for the fight: it draws itself only while there's an ember to draw
function flnWatch(V) {
  const F = V.F; if (!flnOn(F)) return; for (const v of V.vis) if (v.u.side === 'hero' && !v.u.copy && v.flnF !== F) { v.flnF = F; let on = null, L = null;
    (V.props || (V.props = [])).push({ F, t0: F.t - 0.01, t1: 1e9, y: () => v.y + 1, draw: (q, t) => {
      const a = F.act, gone = a && a.id === 'flnCarry' && v.flnGo && t >= v.flnGo, live = v.u.down && !gone && V.vis.includes(v) && v.fallT !== null && t > v.fallT + 0.5; if (!live) { on = null; if (L) { L.life = Math.max(0, t - L.t0); L = null; } return; }
      if (on == null) { on = t; V.lights.push(L = { x: v.x, y: v.y - 18, r: 34, col: [255, 170, 80], a: 0.14, t0: t, life: 1e6 }); } const k = smooth((t - on) / 0.7), p = flnSpot(v); if (v.u.flnCap) return; flnEmber(q, p.x, p.y + (1 - k) * 10, t, flnTones(v), 0.35 + 0.65 * k, v.u.id * 1.7);
    } }); }
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), V = this, T = e.t; flnWatch(V);
    if (e.type === 'act' && e.act.id === 'flnCarry' && e.act.fln) {
      const a = e.act, v = V.of(a.actor), h = V.of(a.fln), b = a.blows[0]; if (v && h) { const A = flnSpot(h), B = emfHand(v), t0 = a.t0 + 0.2, D = flnTones(h); h.flnGo = t0; h.flnHand = B; const P = s => { const k = clamp((s - t0) / (b.L - t0), 0, 1); return { x: lerp(A.x, B.x, smooth(k)), y: lerp(A.y, B.y, k) - 30 * 4 * k * (1 - k) }; };
        edgDo(t0, b.L - t0, (q, u, dt, t) => { flnStreak(q, P, t, D); const p = P(t); flnEmber(q, p.x, p.y, t, D, 0.75, 2); }); Sfx.play('flnLift', 0.2); }
    }
    if (e.type === 'flnBack' || e.type === 'flnMiss') {
      const h = V.of(e.unit), v = V.of(e.by); if (h) { const A = h.flnHand || { x: h.x, y: h.y - 40 }, D = flnTones(h), back = e.type === 'flnBack', cl = e.grade === 'clean', B = { x: h.u.x, y: h.u.y - (back ? 16 : 19) }, P = s => { const k = clamp((s - T) / 0.26, 0, 1); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k * k) - 22 * 4 * k * (1 - k) }; }; h.flnGo = null;
        if (back) { edgDo(T, 0.26, (q, u, dt, t) => { flnStreak(q, P, t, D, 11); const p = P(t); flnEmber(q, p.x, p.y, t, D, cl ? 1.1 : 0.7, 2); }); h.fallT = null; h.rise = { t0: T + 0.24 };
          // it goes in, and the fire climbs them from the feet as they get up
          edgDo(T + 0.26, 0.75, (q, u, dt, t) => { const n = cl ? 9 : 6, k = Math.sin(Math.min(1, u * 1.15) * Math.PI); for (let i = 0; i < n; i++) { const x = h.x + (i / (n - 1) - 0.5) * 30, o = 1 - Math.abs(i / (n - 1) - 0.5) * 1.3; wndFlameS(q, x, h.y + 1, 3.4, (12 + 34 * o) * k, t, i * 2.3, [D[4], D[3], D[2], D[1]]); } }, { hitBehind: h.u });
          V.lights.push({ x: h.u.x, y: h.u.y - 20, r: 80, col: [255, 190, 100], a: cl ? 0.5 : 0.3, t0: T + 0.24, life: 0.6 }); V.num(h.u, null, 0, 'BACK UP', 'haste', T + 0.4); Sfx.play(cl ? 'flnClean' : 'flnHome', 0.2); }
        else { Sfx.play('flnDrop'); edgDo(T, 0.26, (q, u, dt, t) => { const p = P(t); flnEmber(q, p.x, p.y, t, D, 0.5, 2); }); h.flnGo = null; } if (v && cl) Fx.star({ x: A.x, y: A.y, t0: T, size: 9 }); }
    }
    return r;
  };
}

// ---------------------------------------------------------------- the key over it, while they choose
const flnKey = code => code === 'KeyV' || (App.padUsed && code === 'KeyA');
const flnMenu = () => {
  const near = F => flnFree(F)[0];
  const draw0 = Menu.draw;
  Menu.draw = function (t) {
    const r = draw0.call(this, t), F = App.F, u = F && F.turn; this.flnR = null; if (this.mode !== 'main' || !flnOn(F) || !flnCan(F, u)) return r; const v = View.of(near(F)); if (!v) return r;
    const s = flnSpot(v), p = View.toUI(s.x, s.y), y = p.y - 30 - Math.round(1.5 * Math.sin(UIA.now() * 4)); cueKey(p.x, y, 13, { letter: App.padUsed ? (typeof PAD_NAME !== 'undefined' ? PAD_NAME.KeyA : 'LT') : 'V', next: true }); uiText('CARRY BACK', p.x, y + 19, { color: HY.gold, align: 'center', edge: 'line' });
    this.flnR = [p.x - 24, y - 12, 48, 52]; Tips.add(...this.flnR, 'EMBERS OF THE FALLEN', GLOSS.fallen.short, 'fallen'); return r;
  };
  const key0 = Menu.key; Menu.key = function (code) { if (this.mode === 'main' && flnKey(code) && flnCan(App.F, App.F.turn)) { if (flnCarryBack(App.F)) { Sfx.play('ui'); this.mode = null; } return true; } return key0.call(this, code); };
  const click0 = Menu.click; Menu.click = function (x, y, b) { const R = this.flnR; if (this.mode === 'main' && b === 0 && R && x >= R[0] && x < R[0] + R[2] && y >= R[1] && y < R[1] + R[3] && flnCarryBack(App.F)) { Sfx.play('ui'); this.mode = null; return; } return click0.call(this, x, y, b); };
};
if (typeof Menu !== 'undefined') flnMenu(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') flnMenu(); });
if (typeof COACH !== 'undefined') {
  COACH.fallen = { who: 'hero', title: 'EMBERS OF THE FALLEN', pages: [
    'Somebody\'s down, but they\'re not gone. In here their ember stays lit. On your turn, press V to carry them back. It costs 2 Focus, and you still get your turn.',
    'Press clean and they get up with more health. If the same person keeps falling, there\'s less to bring back each time.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('fallen');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && flnCan(F, F.turn)) this.tryF(F, 'fallen'); return r; };
}
Object.assign(SOUNDS, {
  flnLift(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 500, f1: 1500, q: 0.9, gain: 0.13, attack: 0.15 }); for (const [i, f] of [294, 440, 587].entries()) S.ring(t + i * 0.16, { f, dur: 0.9, gain: 0.05, parts: [1, 2] }); },
  flnHome(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 600, f1: 1800, q: 0.7, gain: 0.2, attack: 0.02 }); S.thump(t, { f0: 150, f1: 60, dur: 0.16, gain: 0.3 }); for (const [i, f] of [587, 740, 880].entries()) S.ring(t + 0.04 + i * 0.07, { f, dur: 0.8, gain: 0.06, parts: [1, 2, 3] }); },
  flnClean(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 600, f1: 2400, q: 0.7, gain: 0.26, attack: 0.02 }); S.thump(t, { f0: 160, f1: 50, dur: 0.22, gain: 0.42 }); for (const [i, f] of [587, 740, 880, 1175].entries()) S.ring(t + 0.03 + i * 0.065, { f, dur: 1.2, gain: 0.08, parts: [1, 2, 3] }); },
  flnDrop(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 1400, f1: 350, q: 0.9, gain: 0.14, attack: 0.02 }); S.ring(t, { f: 294, dur: 0.6, gain: 0.07, parts: [1, 1.5] }); },
});
clbIcons(A => {
  A.fallen = { pal: { a: '#fff8dc', b: '#ffc450', c: '#f07818', d: '#a83408' }, rows: ['...c...', '..cb...', '..bbc..', '.cbabc.', '.cbaab.', '..bab..', 'dd.b.dd'] };
  A.flnCap = { pal: { a: '#ffe498', b: '#b07820', c: '#643c0c' }, rows: ['...b...', '..abb..', '..abb..', '.cccccc'.slice(0, 7), '.abbbb.', 'abbbbbb', 'ccccccc'] };
});
