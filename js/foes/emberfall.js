'use strict';
// FALLING EMBERS, drawn (the rule: js/foes/emberfall-moves.js). One ember is one small live coal: white inside, orange skin, a lick of
// flame off the top, and a warm patch on the boards under it. It sways down like a leaf, knocks once and settles.
// Here too: the key over the one that can be caught, the catch itself, the sounds and the short lesson.

const EMF_T = ['#4c1206', '#a83408', '#f07818', '#ffc450', '#fff2b8', '#ffffff'];
// the coal: r its size, k how bright (0..1), sp how far it has turned over
function emfCoal(q, x, y, r, k, sp = 0, t = 0) {
  x = Math.round(x); y = Math.round(y); const R = Math.ceil(r + 1), c = Math.cos(sp), s = Math.sin(sp);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const a = i * c + j * s, b = j * c - i * s, d = Math.hypot(a, b * 1.18) + (hash2(Math.round(a + 9), Math.round(b + 9), 7) - 0.5) * 0.7; if (d > r + 0.35) continue;
    const v = (1 - d / (r + 0.6)) * 3.4 + k * 1.9 - 0.5 + (a < -0.5 && b < 0 ? 0.6 : 0); q.fillStyle = EMF_T[clamp(Math.round(v), 0, 5)]; q.fillRect(x + i, y + j, 1, 1);
  }
}
// its flame: one thin tongue that leans and lets go of its tip
function emfLick(q, x, y, h, t, seed, lean = 0) {
  for (let i = 0; i < h; i++) {
    const k = i / h, w = (1 - k) * 2.1 * (0.8 + 0.3 * Math.sin(t * 11 + seed + i)), X = x + lean * k * k * h * 0.5 + Math.sin(t * 8 + seed * 2 + i * 0.7) * k * 1.8; if (k > 0.72 && Math.sin(t * 9 + seed + i) < 0) continue;
    q.fillStyle = EMF_T[k < 0.28 ? 4 : k < 0.6 ? 3 : 2]; q.fillRect(Math.round(X - w / 2), Math.round(y - i), Math.max(1, Math.round(w)), 1);
  }
}
// a streak of sparks behind one that is flying. P(t): where it is
function emfTail(q, P, t, n = 9, gap = 0.018) {
  let a = P(t); for (let i = 1; i <= n; i++) { const b = P(t - i * gap), k = 1 - i / n; A1FX.ln(q, a.x, a.y, b.x, b.y, EMF_T[k > 0.7 ? 4 : k > 0.4 ? 3 : k > 0.15 ? 2 : 1], 1, k > 0.6 ? 3 : k > 0.3 ? 2 : 1); a = b; }
}
// where it is now, and how much of its fall is left (0: lying there)
function emfAt(e, t) {
  const k = clamp((t - e.t0) / (e.land - e.t0), 0, 1), since = t - e.land;
  if (e.from) { const m = k, h = 30 + Math.abs(e.x - e.from.x) * 0.14; return { x: lerp(e.from.x, e.x, m), y: lerp(e.from.y, e.y, m * m) - h * 4 * m * (1 - m) * 0.55 - emfKnock(since), up: 1 - k }; }
  const y0 = e.y - 190, s = Math.sin(k * 7 + e.id * 2) * (1 - k);          // a leaf's way down, quicker as it nears the floor
  return { x: e.x + s * 15, y: lerp(y0, e.y, 0.55 * k + 0.45 * k * k) - emfKnock(since), up: 1 - k };
}
const emfKnock = s => (s > 0 && s < 0.2 ? Math.sin(s / 0.2 * Math.PI) * 5 : s >= 0.2 && s < 0.32 ? Math.sin((s - 0.2) / 0.12 * Math.PI) * 1.6 : 0);
function emfDraw(q, e, t) {
  const p = emfAt(e, t), lying = p.up <= 0, br = 0.5 + 0.5 * Math.sin(t * 2.6 + e.id * 1.9);
  if (lying || p.up < 0.35) {          // the warm patch on the boards
    const k = lying ? 1 : 1 - p.up / 0.35, W = Math.round((9 + br) * k); for (let j = -2; j <= 2; j++) { const w = Math.round(W * Math.sqrt(1 - j * j / 6.5)); for (let i = -w; i <= w; i++) { const d = Math.abs(i) / (w + 1) + Math.abs(j) * 0.2; if (d > 0.55 && ((Math.round(e.x) + i + Math.round(e.y) + j) & 1)) continue; q.globalAlpha = d < 0.4 ? 0.75 : 0.5; q.fillStyle = d < 0.4 ? '#a83408' : '#5c1a08'; q.fillRect(Math.round(e.x + i), Math.round(e.y + 1 + j), 1, 1); } } q.globalAlpha = 1;
  }
  if (!lying) emfTail(q, s => emfAt(e, s), t, e.from ? 10 : 7, e.from ? 0.018 : 0.03);
  else emfLick(q, p.x, p.y - 3, 7 + 2 * br, t, e.id);
  emfCoal(q, p.x, p.y - 2, 2.9 + (lying ? 0.2 * br : 0), 0.55 + 0.35 * br, lying ? e.id : t * 5);
  if (lying) for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i * 0.5 + e.id * 0.37) % 1; if (u < 0.85) { q.fillStyle = EMF_T[u < 0.4 ? 3 : 2]; q.fillRect(Math.round(e.x + Math.sin(u * 6 + i * 3 + e.id) * 4), Math.round(e.y - 8 - u * 17), 1, 1); } }
}

// the catch: up off the floor in a high hop, into the hand at L. Then it goes to them as Focus: a closing twist of light
const emfHand = v => ({ x: v.u.x + (v.u.kind === 'hero' ? 11 : 13), y: v.u.y - (v.u.kind === 'hero' ? 36 : 34) });
FX_KINDS.emfHop = (q, e, u, dt, t) => {
  const P = s => { const k = clamp((s - e.t0) / (e.L - e.t0), 0, 1), m = k * k * (3 - 2 * k) * 0.35 + k * 0.65; return { x: lerp(e.A.x, e.B.x, m), y: lerp(e.A.y, e.B.y, k) - e.h * 4 * k * (1 - k) }; };
  if (t > e.L) return; const p = P(t); emfTail(q, P, t, 8, 0.02); emfCoal(q, p.x, p.y, 3.1, 0.9, t * 9);
};
FX_KINDS.emfSoak = (q, e, u, dt) => {
  for (let i = 0; i < 11; i++) {
    const s = clamp(u * 1.5 - i * 0.035, 0, 1); if (s <= 0 || s >= 1) continue; const an = i / 11 * TAU + s * 3.4, r = (15 + 4 * (i % 3)) * (1 - s * s), X = lerp(e.x, e.bx, s * s) + Math.cos(an) * r, Y = lerp(e.y, e.by, s * s) + Math.sin(an) * r * 0.8, X2 = X + Math.sin(an) * 4 * (1 - s), Y2 = Y - Math.cos(an) * 3.4 * (1 - s);
    A1FX.ln(q, X, Y, X2, Y2, EMF_T[s < 0.3 ? 5 : s < 0.65 ? 4 : 3], 1, s < 0.4 && e.clean ? 2 : 1);
  }
  if (e.clean && u < 0.3) { const l = 15 * Math.sin(u / 0.3 * Math.PI); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) A1FX.ln(q, e.x, e.y, e.x + x * l, e.y + y * l * 0.8, '#ffffff', 1, 1); }
};
FX_KINDS.emfPop = (q, e, u, dt) => { for (let i = 0; i < (e.n || 10); i++) { const H = j => hash2(i, j, e.seed || 3), f = A1FX.fly(e.x, e.y, (H(1) - 0.5) * 120, 40 + 90 * H(2), 380, dt, e.fy); if (f.landed || H(4) < u * 1.3 - 0.4) continue; A1FX.px(q, f.x, f.y, EMF_T[u < 0.25 ? 5 : u < 0.5 ? 4 : H(3) < 0.5 ? 3 : 2]); if (H(3) > 0.6) A1FX.px(q, f.x, f.y - 1, EMF_T[3]); } };

{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), V = this, T = e.t;
    if (e.type === 'emfDrop') {
      const E = e.e, F = V.F; let L = null;
      (V.props || (V.props = [])).push({ F, t0: T, t1: 1e9, y: () => E.y - 1, draw: (q, t) => {
        const live = F.emf.L.includes(E), flying = E.by != null && F.act && F.act.id === 'emberCatch' && F.act.actor.id === E.by && t >= F.act.t0 + 0.2; if (!live) { if (L) { L.life = Math.max(0, t - L.t0); L = null; } return; }
        if (!L && t >= E.land) V.lights.push(L = { x: E.x, y: E.y - 3, r: 30, col: [255, 150, 60], a: 0.12, t0: t, life: 1e6 });
        if (!flying) emfDraw(q, E, t);
      } });
      Sfx.play(E.from ? 'emfToss' : 'emfFall', 0); Sfx.play('emfLand', E.land - T);
    }
    if (e.type === 'act' && e.act.id === 'emberCatch' && e.act.emf) {
      const a = e.act, E = a.emf, v = V.of(a.actor), b = a.blows[0]; if (v) { Fx.kind('emfHop', { A: { x: E.x, y: E.y - 2 }, B: emfHand(v), h: 26, t0: a.t0 + 0.2, L: b.L, life: b.L - a.t0 - 0.2 }); Sfx.play('emfToss', 0.2); }
    }
    if (e.type === 'emfCaught') {
      const v = V.of(e.unit); if (v) { const h = emfHand(v), cl = e.grade === 'clean'; Fx.kind('emfSoak', { x: h.x, y: h.y, bx: e.unit.x, by: e.unit.y - 20, clean: cl, t0: T, life: 0.55 }); V.lights.push({ x: h.x, y: h.y, r: 60, col: [255, 180, 80], a: cl ? 0.45 : 0.25, t0: T, life: 0.4 }); Sfx.play(cl ? 'emfClean' : 'emfCatch'); V.num(e.unit, null, 0, e.n ? '+' + e.n + ' FOCUS' : 'FOCUS FULL', 'haste', T + 0.12); }
    }
    if (e.type === 'emfMiss') { const v = V.of(e.unit); if (v) { const h = emfHand(v); Fx.kind('emfPop', { x: h.x, y: h.y, fy: e.unit.y, t0: T, life: 0.5, seed: 5 }); Sfx.play('emfOw'); } }
    return r;
  };
}

// ---------------------------------------------------------------- the key over it, while they choose
const emfKey = code => code === 'KeyC' || (App.padUsed && code === 'KeyA');
// (Menu is js/main.js's, which loads after this in the game: put on once everything is in)
const emfMenu = () => {
  const draw0 = Menu.draw;
  Menu.draw = function (t) {
    const r = draw0.call(this, t), F = App.F, u = F && F.turn; this.emfR = null;
    if (this.mode !== 'main' || !emfCan(F, u)) return r;
    const e = emfNear(F, u.x), p = View.toUI(e.x, e.y), y = p.y - 21 - Math.round(1.5 * Math.sin(UIA.now() * 4)), label = 'CATCH';
    cueKey(p.x, y, 13, { letter: App.padUsed ? (typeof PAD_NAME !== 'undefined' ? PAD_NAME.KeyA : 'LT') : 'C', next: true });
    uiText(label, p.x, y + 19, { color: HY.gold, align: 'center', edge: 'line' });
    this.emfR = [p.x - 18, y - 12, 36, 42]; Tips.add(...this.emfR, 'FALLING EMBER', GLOSS.embers.short, 'embers');
    return r;
  };
  const key0 = Menu.key;
  Menu.key = function (code) { if (this.mode === 'main' && emfKey(code) && emfCan(App.F, App.F.turn)) { if (emfCatch(App.F)) { Sfx.play('ui'); this.mode = null; } return true; } return key0.call(this, code); };
  const click0 = Menu.click;
  Menu.click = function (x, y, b) { const R = this.emfR; if (this.mode === 'main' && b === 0 && R && x >= R[0] && x < R[0] + R[2] && y >= R[1] && y < R[1] + R[3] && emfCatch(App.F)) { Sfx.play('ui'); this.mode = null; return; } return click0.call(this, x, y, b); };
};
if (typeof Menu !== 'undefined') emfMenu(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') emfMenu(); });
if (typeof COACH !== 'undefined') {
  COACH.fallingEmbers = { who: 'hero', title: 'FALLING EMBERS', pages: [
    'Embers come down between us and them. On your turn, press C to catch one. It doesn\'t use up the turn.',
    'A clean press gives 2 Focus. If we leave them lying there, the enemies get them.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('fallingEmbers');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && emfCan(F, F.turn)) this.tryF(F, 'fallingEmbers'); return r; };
}

Object.assign(SOUNDS, {
  emfFall(S, t) { S.noise(t, 1.0, { filter: 'bandpass', f0: 2600, f1: 900, q: 1.4, gain: 0.03, attack: 0.5 }); },
  emfLand(S, t) { S.burst(t, { dur: 0.02, f: 2100, q: 2, gain: 0.1 }); S.burst(t + 0.2, { dur: 0.015, f: 2700, q: 2, gain: 0.05 }); S.noise(t + 0.02, 0.3, { filter: 'highpass', f0: 3800, f1: 2400, gain: 0.035, attack: 0.01 }); },
  emfToss(S, t) { S.swish(t, { dur: 0.22, f0: 600, fp: 1700, f1: 900, q: 1, gain: 0.1, peak: 0.4 }); S.noise(t, 0.25, { filter: 'highpass', f0: 3200, f1: 4200, gain: 0.03, attack: 0.02 }); },
  emfCatch(S, t) { S.burst(t, { dur: 0.03, f: 900, q: 1, gain: 0.16 }); for (const [i, f] of [587, 880].entries()) S.ring(t + 0.03 + i * 0.06, { f, dur: 0.5, gain: 0.06, parts: [1, 2.76] }); },
  emfClean(S, t) { S.burst(t, { dur: 0.03, f: 1200, q: 1, gain: 0.2 }); for (const [i, f] of [587, 880, 1175].entries()) S.ring(t + 0.02 + i * 0.055, { f, dur: 0.75, gain: 0.08, parts: [1, 2, 2.76] }); },
  emfOw(S, t) { S.noise(t, 0.28, { filter: 'highpass', f0: 4800, f1: 2600, gain: 0.1, attack: 0.004 }); S.burst(t, { dur: 0.03, f: 1500, q: 1, gain: 0.12 }); },
});

// ---------------------------------------------------------------- a foe on its way to one: first to the ember (m.takesX: how far off it stands), then, without
// stopping, on to whoever it's for. Its stride follows the ground it covers
{
  const sa0 = View.strikeAt;
  View.strikeAt = function (a) {
    const S = sa0.call(this, a); if (!a.emfGo || !a.emf || a.actor.side === 'hero') return S;
    const t = this.F ? this.F.t : 0, e = a.emfSpot || (a.emfSpot = { x: a.emf.x - this.dirOf(a.actor) * (a.move.takesX || 44), y: a.emf.y }), k = smooth(clamp((t - a.emfGo - 0.03) / (a.move.takesGo || 0.45), 0, 1));
    return { x: lerp(e.x, S.x, k), y: lerp(e.y, S.y, k) };
  };
  const ga0 = View.gaitOf;
  View.gaitOf = function (v, a, strike) { return a && a.emfGo && v.art.stride ? Math.round((v.x - v.u.x) * this.dirOf(v.u) / v.art.stride * 32) / 32 : ga0.call(this, v, a, strike); };
}
