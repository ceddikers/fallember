'use strict';
// WET SAND, drawn (the rule: js/foes/wetsand-moves.js). They go down where they stand: boots, shins, knees. The sand closes round the legs in a raised
// collar with water in it, and it all shines from underneath, because the light is under there. Getting out pulls a rope of wet sand up after the foot.
const WS_DEEP = [0, 4, 9, 15], WS_T = ['#0b1018', '#1c2028', '#38342f', '#6a5a44', '#b8975c', '#ffe6a6'];
const wsPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
{
  const po0 = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po0.call(this, v, t); if (!wsOn(this.F)) return r; const u = v.u, big = clamp((v.art.tall || 60) / 60, 0.9, 1.5), want = u.down ? 0 : WS_DEEP[Math.min(3, wsStep(u))] * big, d = clamp(t - (v.wsT == null ? t : v.wsT), 0, 0.2);
    v.wsT = t; const was = v.wsQ || 0, k = want > was ? 12 : 17; v.wsQ = Math.abs(want - was) < 0.4 ? want : was + (want - was) * Math.min(1, d * k);
    const adv = (r.p && r.p.adv) || 0, px = Math.round(v.wsQ * (1 - clamp(adv * 4, 0, 1))); if (px > 0) { r.dy = (r.dy || 0) + px; v.clipY = u.y + 1; v.wsPx = px; } else v.wsPx = 0; return r;
  };
}
// the collar round the legs: the back half goes under them, the front half over
function wsCollar(q, v, t, front) {
  const n = v.wsPx || 0; if (n < 2 || !(v.alpha > 0)) return; const x0 = v.x, y0 = v.u.y, W = (v.u.side === 'enemy' ? (v.art.wide || 34) * 0.42 : 15) + n * 0.35, H = 3.2 + n * 0.12;
  for (let x = -Math.ceil(W); x <= Math.ceil(W); x++) {
    const e = Math.sqrt(Math.max(0, 1 - (x / W) * (x / W))), b = Math.round(y0 + (front ? 1 : -1) * e * H), nz = hash2(x + 40, v.u.id || 1, 3), lump = Math.round(1 + 2.2 * nz * e + (front ? n * 0.06 : 0));
    if (front) { for (let j = -lump; j <= 2; j++) wsPx(q, x0 + x, b + j, WS_T[j === -lump ? 5 : j < 0 ? 4 : j === 0 ? 3 : 2]); if (nz > 0.7) wsPx(q, x0 + x, b + 3, WS_T[1]); }
    else { wsPx(q, x0 + x, b - lump, WS_T[3], 1, lump); wsPx(q, x0 + x, b - lump - 1, WS_T[2]); wsPx(q, x0 + x, b, WS_T[0], 1, Math.max(1, Math.round(e * H))); }
  }
  // water in the hole, and a slow bubble
  if (front) { const s = (t * 0.6 + (v.u.id || 0) * 0.37) % 1; if (s < 0.6) { const bx = x0 + Math.sin((v.u.id || 0) * 9) * W * 0.6; wsPx(q, bx, y0 + H - 3 - s * 2, WS_T[5], 2, 1); wsPx(q, bx, y0 + H - 2 - s * 2, WS_T[3], 2, 1); } }
}
// going down: a ring of it jumps, thick and slow, and a wet hump runs outward along the floor
FX_KINDS.wsPlop = (q, e, u, dt) => {
  const W = (e.w || 16) + 16 * easeOut(Math.min(1, u * 1.4)), H = 5 + 2 * u; if (u < 0.75) for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, h = Math.round((1 - u) * 4 * (0.5 + 0.5 * hash2(i, 1, e.seed || 5))); const X = e.x + Math.cos(a) * W, Y = e.y + Math.sin(a) * H; wsPx(q, X, Y - h, WS_T[h > 2 ? 5 : 4], 2, 1); wsPx(q, X, Y - h + 1, WS_T[2], 2, Math.max(1, h)); }
  for (let i = 0; i < (e.n || 14); i++) { const z = j => hash2(i, j, e.seed || 5), f = A1FX.fly(e.x + (z(1) - 0.5) * (e.w || 16) * 1.6, e.y, (z(1) - 0.5) * 110, 60 + 90 * z(2), 520, dt, e.y + 2 + 4 * z(3)); if (f.landed && u > 0.7) continue; const L = f.landed ? 1 : 2 + Math.round(3 * z(4)); wsPx(q, f.x, f.y - L + 1, WS_T[z(5) < 0.4 ? 5 : 4], z(4) > 0.6 ? 2 : 1, L); wsPx(q, f.x + 1, f.y - L + 2, WS_T[2], 1, L); }
};
// coming out: two ropes of wet sand stretch after the feet, thin in the middle, and let go
FX_KINDS.wsPull = (q, e, u) => {
  for (const s of [-1, 1]) { const h = 26 * easeOut(Math.min(1, u * 2.2)) * (1 - Math.max(0, u - 0.5) * 1.6), x0 = e.x + s * 6, x1 = e.x + s * 6 + e.dir * 14 * u; for (let i = 0; i <= h; i++) { const k = i / Math.max(1, h), w = Math.max(1, Math.round(5 * Math.pow(Math.abs(k - 0.62) * 1.5, 1.2) * (1 - u) + 0.6)); if (u > 0.42 && Math.abs(k - 0.62) < (u - 0.42) * 0.9) continue; const X = lerp(x0, x1, k * k); wsPx(q, X - w / 2, e.y - i, WS_T[k < 0.3 ? 3 : 4], w, 1); wsPx(q, X - w / 2, e.y - i, WS_T[5], 1, 1); } }
};
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, F = V.F, v = e.unit && V.of(e.unit), T = e.t; if (!wsOn(F)) return r;
    if (F.wsDrawn !== V) { F.wsDrawn = V; const P = V.props || (V.props = []); for (const w of V.vis) { P.push({ F, t0: -1, t1: 1e9, y: () => w.y - 0.5, draw: (q, t) => wsCollar(q, w, t, false) }, { F, t0: -1, t1: 1e9, y: () => w.y + 0.5, draw: (q, t) => wsCollar(q, w, t, true) }); } }
    if (!v) return r; const u = e.unit, w = u.side === 'enemy' ? (v.art.wide || 34) * 0.45 : 15;
    if (e.type === 'wsSink') { Fx.kind('wsPlop', { x: u.x, y: u.y, w, t0: T, life: 0.62, seed: 3 + e.step }); Sfx.play('wsPlop'); V.lights.push({ x: u.x, y: u.y, r: 46, col: [255, 222, 150], a: 0.22, t0: T, life: 0.4 }); }
    if (e.type === 'wsStuck') { Fx.kind('wsPlop', { x: u.x, y: u.y, w: w + 8, n: 26, t0: T + 0.12, life: 0.9, seed: 11 }); Sfx.play('wsStuck', 0.08); V.num(u, null, 0, 'STUCK', 'slow', T); }
    if (e.type === 'wsFree' && !u.down) { Fx.kind('wsPull', { x: u.x, y: u.y, dir: u.side === 'hero' ? 1 : -1, t0: T, life: 0.5 }); Sfx.play('wsPull'); }
    return r;
  };
}
if (typeof COACH !== 'undefined') {
  COACH.wetsand = { who: 'archer', title: 'WET SAND', pages: [
    'Get hit without a clean block and you sink. Every step down, your next turn takes longer to come.',
    'Run at somebody and it pulls you out. Brace does too. If you\'re shooting from back here, watch your feet.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('wetsand');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && wsOn(F) && F.units.some(u => u.side === 'hero' && wsStep(u))) this.tryF(F, 'wetsand'); return r; };
}
Object.assign(SOUNDS, {
  wsPlop(S, t) { S.thump(t, { f0: 130, f1: 52, dur: 0.16, gain: 0.34 }); S.noise(t + 0.01, 0.3, { filter: 'bandpass', f0: 900, f1: 260, q: 2.6, gain: 0.2, attack: 0.01 }); S.noise(t + 0.12, 0.24, { filter: 'bandpass', f0: 420, f1: 1100, q: 5, gain: 0.08, attack: 0.05 }); },
  wsStuck(S, t) { S.thump(t, { f0: 100, f1: 36, dur: 0.3, gain: 0.5 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 700, f1: 160, q: 2.2, gain: 0.26, attack: 0.02 }); for (let i = 0; i < 3; i++) S.noise(t + 0.25 + i * 0.13, 0.1, { filter: 'bandpass', f0: 300 + i * 120, f1: 700 + i * 160, q: 7, gain: 0.09, attack: 0.02 }); },
  wsPull(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 260, f1: 1500, q: 4, gain: 0.2, attack: 0.12 }); S.burst(t + 0.24, { dur: 0.03, f: 520, q: 1.2, gain: 0.2 }); },
});
clbIcons(A => { A.wsDeep = { pal: { a: '#ffe6a6', b: '#b8975c', c: '#4a4238' }, rows: ['...a...', '...a...', '.a.a.a.', '..aaa..', 'b..a..b', '.bbcbb.', 'ccbbbcc'] }; });
