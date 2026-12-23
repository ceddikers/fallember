'use strict';
// THE PULL, drawn (the rule: js/foes/pull-moves.js). What's lifted hangs in threads of pale light with bits of the floor going up round it, over a dark
// ring where it was standing. Who goes next has dust climbing in a ring at their feet, faster as it gets nearer. Here too: the rise and the drop, the
// sounds, the icons and the short lesson.

const PUL_T = ['#ffffff', '#d8d0ff', '#a08cf0', '#5a40b0', '#1a1038'];
// how high each one is just now: v.pulL pixels off the floor (it draws them up, they sway; it lets go and they drop)
function pulRise(v, t) {
  const u = v.u, d = v.pulT == null ? 5 : clamp(t - v.pulT, 0, 5), up = pulHigh(u); v.pulT = t; v.pulQ = clamp((v.pulQ || 0) + (up ? d / 0.6 : -d / 0.28), 0, 1);
  const k = up ? easeOut(v.pulQ) : v.pulQ * v.pulQ; v.pulL = k * PUL_BY; return k * (PUL_BY + 3 * Math.sin(t * 2.1 + (u.pulId || 0) * 1.7)) - (up ? PUL_BY : 0);
}
{
  const po0 = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po0.call(this, v, t), F = this.F; if (!pulOn(F) || v.u.pulY == null) return r; const off = pulRise(v, t);
    if (Math.abs(off) > 0.5) r.dy = (r.dy || 0) - Math.round(off); if (v.pulL > 0.5) { v.pulSh = true; v.shK = 0; } else if (v.pulSh) { v.pulSh = false; v.shK = null; } return r;
  };
}
// (2026-12-23) one of them up there had its head and shoulders behind the party's plates, a third of it on average. While it's up the camera
// stands back, only as far as it takes to see all of it (never so far in a move of yours that the move is lost)
{
  const ct0 = View.camTarget;
  View.camTarget = function (t) {
    const T = ct0.apply(this, arguments), F = this.F; if (!F || F.over || !(T.z > 1) || typeof PLATE === 'undefined') return T;
    // (and one thrown up there by a move of the party's: Tess's Pop Fly shot it up behind the plates and hit it again where nobody could see)
    const on = pulOn(F), up = v => Math.min(0, v.lift || 0), L = this.vis.filter(v => v && v.u.side === 'enemy' && !v.u.down && (on && pulHigh(v.u) || F.act && F.act.actor.side === 'hero' && F.act.target === v.u && (F.act.pf || F.act.sn || F.act.th && F.act.th.cloud))); if (!L.length) return T;
    if (F.act && (F.act.pf || F.act.sn)) for (const v of L) v.thrown = Math.min(F.act === v.thrownIn ? v.thrown : 0, up(v), F.act.pf && F.act.pf.H ? -F.act.pf.H : 0); if (F.act && F.act.th && F.act.th.cloud) for (const v of L) { v.thrownIn = F.act; v.thrown = -52; }          // (and the cloud she calls up over them)
    for (const v of L) { if (v.thrownIn !== F.act) { v.thrownIn = F.act; v.thrown = up(v); } }
    const n = F.units.filter(q => q.side === 'hero').length, low = PLATE.y + (n - 1) * PLATE.step + PLATE.h + 4, least = F.act ? 1.1 : 1; if (T.z <= least) return T;
    const at = z => { const feet = lerp(FIGHT_Y, CAM.feet, Math.min(1, (z - 1) / (CAM.z - 1))); return { x: T.x, y: FIGHT_Y - (feet - AH / 2) / z, z }; };
    const hid = c => L.some(v => { const hw = AW / 2 / c.z, x = clamp(c.x, hw - LPAD / APX, AW - hw + LPAD / APX), tall = v.art.tall || 60; return (v.u.x - x + (v.art.wide || 34) * 0.7) * c.z + AW / 2 > PLATE.x && (v.u.y + (v.thrown || 0) - tall - c.y) * c.z + AH / 2 < low; });
    let z = T.z; while (z > least && hid(at(z))) z = Math.max(least, z - 0.04); return z === T.z ? T : at(z);
  };
}
const pulPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// under and round one that's up
function pulHoldDraw(q, v, t) {
  const k = clamp((v.pulL || 0) / PUL_BY, 0, 1); if (k <= 0.01 || !(v.alpha > 0)) return; const x0 = v.x, y0 = v.u.pulY, h = v.pulL, W = v.u.side === 'enemy' ? 30 : 23;
  for (let y = -7; y <= 7; y++) { const w = Math.round((W - 2) * k * Math.sqrt(1 - y * y / 64)); q.globalAlpha = 0.5; pulPx(q, x0 - w, y0 + 1 + y, PUL_T[4], w * 2); } q.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { if (i % 8 > 5) continue; const a = i / 40 * TAU + t * 0.7; pulPx(q, x0 + Math.cos(a) * W * k, y0 + 1 + Math.sin(a) * 7.4 * k, i % 8 < 2 ? PUL_T[0] : PUL_T[2], 2); }
  for (let i = 0; i < 22; i++) { const z = j => hash2(i, j, 3), s = (t * (0.5 + 0.5 * z(1)) + z(2)) % 1, y = y0 + 3 - s * (h + 62), w = W * 0.8 * (1 - 0.6 * s), x = x0 + Math.sin(z(3) * 6.3 + t * 1.4 + s * 3) * w, L = Math.max(1, Math.round((7 + 12 * z(4)) * (1 - s * 0.6))); if (z(5) > k) continue; pulPx(q, x + 1, y - L + 1, PUL_T[3], 1, L); pulPx(q, x, y - L, PUL_T[s < 0.3 ? 0 : s < 0.65 ? 1 : 2], 1, L); }
  for (let i = 0; i < 7; i++) { const z = j => hash2(i, j, 7), s = (t * 0.3 + z(1)) % 1, x = x0 + (z(2) - 0.5) * W * 2, y = y0 + 3 - s * 46 * (0.5 + z(3)) * k, r = z(4) < 0.4 ? 2 : 1; if (s > 0.85) continue; pulPx(q, x - r, y - r + 1, '#1c1430', r * 2 + 1, r * 2); pulPx(q, x - r, y - r, '#b09cc0', r * 2); }
}
// dust climbing at the feet of whoever goes next. n: turns until then
function pulNextDraw(q, v, t, n) {
  const x0 = v.u.x, y0 = v.u.pulY, near = clamp(1.25 - n * 0.18, 0.35, 1), W = v.u.side === 'enemy' ? 27 : 21, m = 16 + Math.round(14 * near);
  for (let i = 0; i < 36; i++) { if ((i + Math.floor(t * 5)) % 4 > 1) continue; const a = i / 36 * TAU; pulPx(q, x0 + Math.cos(a) * W, y0 + 1 + Math.sin(a) * 7, PUL_T[3], 2); pulPx(q, x0 + Math.cos(a) * W, y0 + Math.sin(a) * 7, PUL_T[near > 0.8 ? 0 : 1], 2); }
  for (let i = 0; i < m; i++) { const z = j => hash2(i, j, 11), s = (t * (0.35 + 0.5 * near) * (0.7 + 0.6 * z(1)) + z(2)) % 1, a = z(3) * TAU, x = x0 + Math.cos(a) * W * (1 - 0.25 * s), y = y0 + Math.sin(a) * 7 - s * (14 + 26 * near), L = 1 + Math.round(4 * near * z(4)); if (s > 0.9) continue; pulPx(q, x, y - L, s < 0.4 ? PUL_T[1] : PUL_T[2], 1, L); if (z(5) < 0.3) pulPx(q, x - 1, y - L - 2, '#6a5c78', 2, 2); }
}
// the rise: rings of the floor let go and go up past them, one after the other
FX_KINDS.pulGo = (q, e, u) => { for (let s = 0; s < 3; s++) { const k = clamp(u * 1.5 - s * 0.2, 0, 1); if (k <= 0 || k >= 1) continue; const y = e.y - easeOut(k) * 84, r = (e.w || 24) * (1 - 0.45 * k); for (let i = 0; i < 34; i++) { if (hash2(i, s, 5) < k * 0.9) continue; const a = i / 34 * TAU + k * 2; pulPx(q, e.x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3 + 1, PUL_T[3], 2); pulPx(q, e.x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, PUL_T[k < 0.4 ? 0 : 1], 2); } } };
// it can't: the threads pull, stretch and snap back down
FX_KINDS.pulNoGo = (q, e, u, dt) => { const h = 40 * Math.sin(Math.min(1, u * 1.6) * Math.PI); for (let i = 0; i < 12; i++) { const x = e.x + (i - 5.5) * 3.4, L = h * (0.5 + 0.5 * hash2(i, 1, 4)) + Math.sin(dt * 40 + i) * 2; if (L > 1) pulPx(q, x, e.y - L, u > 0.55 ? PUL_T[3] : PUL_T[i % 2], 1, Math.round(L)); } };

{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, v = e.unit && V.of(e.unit), T = e.t, F = V.F;
    if (pulOn(F) && F.pul.drawn !== V) { F.pul.drawn = V; F.units.forEach((u, i) => { u.pulId = i; });
      (V.props || (V.props = [])).push({ F, t0: -1, t1: 1e9, y: () => -900, draw: (q, t) => { for (const w of V.vis) pulHoldDraw(q, w, t); const n = F.pul.next, nv = n && V.of(n); if (nv && !n.down && !F.over) pulNextDraw(q, nv, t, F.pul.left + 1); } }); }
    if (!v || !pulOn(F)) return r; const u = e.unit, y = u.pulY, w = u.side === 'enemy' ? 30 : 23;
    if (e.type === 'pulUp' && !e.kept) { Fx.kind('pulGo', { x: u.x, y, w, t0: T, life: 1.0 }); Sfx.play('pulUp'); Fx.dust({ x: u.x - 8, y, dir: -1, n: 5, t0: T }); Fx.dust({ x: u.x + 8, y, dir: 1, n: 5, t0: T }); V.lights.push({ x: u.x, y: y - 30, r: 80, col: [196, 180, 255], a: 0.3, t0: T, life: 0.6 }); }
    if (e.type === 'pulDown') { Sfx.play('pulDown', e.why === 'haul' ? 0.06 : 0.24); for (const s of [-1, 1]) Fx.dust({ x: u.x + s * 6, y, dir: s, n: 6, t0: T + 0.25 }); }
    if (e.type === 'pulMark') Sfx.play('pulMark');
    if (e.type === 'pulHeld') { Fx.kind('pulNoGo', { x: u.x, y, t0: T, life: 0.9 }); Sfx.play('pulHeld'); }
    return r;
  };
}
if (typeof COACH !== 'undefined') {
  COACH.pull = { who: 'hero', title: 'THE PULL', pages: [
    'The wound lifts one of us, or one of them, every round. Dust climbs round whoever goes next.',
    'Swords only do half between the ground and the air. Up there, a sword can hit what\'s up there too.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('pull');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && pulOn(F)) this.tryF(F, 'pull'); return r; };
}
Object.assign(SOUNDS, {
  pulUp(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 260, f1: 1800, q: 1.5, gain: 0.17, attack: 0.3 }); S.thump(t, { f0: 90, f1: 46, dur: 0.3, gain: 0.26 }); for (const [i, f] of [294, 440, 587, 880].entries()) S.ring(t + 0.06 + i * 0.09, { f, dur: 0.8, gain: 0.045, parts: [1, 2] }); },
  pulDown(S, t) { S.thump(t, { f0: 150, f1: 44, dur: 0.2, gain: 0.42 }); S.burst(t, { dur: 0.02, f: 1500, q: 1.2, gain: 0.16 }); },
  pulMark(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 700, f1: 1500, q: 2, gain: 0.05, attack: 0.25 }); S.ring(t + 0.1, { f: 587, dur: 0.6, gain: 0.04, parts: [1, 2] }); },
  pulHeld(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 300, f1: 900, q: 1.6, gain: 0.13, attack: 0.15 }); S.ring(t + 0.4, { f: 210, dur: 0.4, gain: 0.14, parts: [1, 2.76] }); S.thump(t + 0.4, { f0: 170, f1: 60, dur: 0.14, gain: 0.3 }); },
});
clbIcons(A => {
  A.pulUp = { pal: { a: '#ffffff', b: '#d8d0ff', c: '#8a7ac8' }, rows: ['...a...', '..aab..', '.aabbb.', 'a.ab..c', '..ab...', '.......', '.cbbbc.'] };
  A.pulNext = { pal: { a: '#ffffff', b: '#a08cf0', c: '#5a40b0' }, rows: ['...a...', '..aaa..', '...a...', 'b..b..b', '..c.c..', 'c..b..c', '.cbbbc.'] };
  A.pulPin = { pal: { a: '#d8dcec', b: '#787c90', c: '#3a3c4a' }, rows: ['..aa...', '..ab...', '.aabb..', '...b...', 'a..b..b', 'ab.b.bc', '.bbbcc.'] };
});
