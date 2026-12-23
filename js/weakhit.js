'use strict';
// Hitting a weakness (polish, 2026-12-23). An element an enemy is weak to does half again as much, and only Sophie's spells said so, in letters
// too small to read: Ash's fire, Tess's wind, frost and lightning, the pair moves and every enemy caught beside the target did it in silence.
// Now each of them says it, in the element's own colours, with a sound of its own. The first time a weakness is found out it says to what.
const WeakHit = {
  F: null, seen: new Set(), act: null, said: new Set(),
  RAMP: {
    fire: { line: '#180502', drop: '#5e160a', fill: ['#ffffff', '#fff0b8', '#ffc24a', '#ff7a24', '#e03c1c'] },
    frost: { line: '#031218', drop: '#0c3a4c', fill: ['#ffffff', '#e6fffd', '#a8f4ee', '#58cfe0', '#2c8cb8'] },
    water: { line: '#04101c', drop: '#0c2a5a', fill: ['#ffffff', '#e8f6ff', '#a4d4ff', '#5aa2f4', '#2a6ac8'] },
    storm: { line: '#0c061c', drop: '#32206a', fill: ['#ffffff', '#f4eeff', '#d0c0ff', '#a48cff', '#7452e0'] },
    earth: { line: '#140c04', drop: '#4a2e14', fill: ['#ffffff', '#fff2dc', '#f0cc94', '#d0964a', '#96622c'] },
    wind: { line: '#04140a', drop: '#12482a', fill: ['#ffffff', '#eafff0', '#a6f4bc', '#5cd886', '#2c9c5c'] },
    light: { line: '#1c1004', drop: '#5a3a0c', fill: ['#ffffff', '#fffbe0', '#ffeaa0', '#f4c860', '#d09a30'] },
  },
  // u: who was hit, by which element, x: what it did to the damage; one word for each enemy and element in a move
  show(V, u, el, x, t, act) {
    if (!el || x === 1 || !u || u.side !== 'enemy') return;
    if (this.F !== V.F) { this.F = V.F; this.seen.clear(); this.act = null; }
    const first = this.act !== act; if (first) { this.act = act; this.said.clear(); }
    const k = u.id + ':' + el, id = u.kind + ':' + el; if (this.said.has(k)) return; this.said.add(k);
    const found = !Bank.aff[id] && !this.seen.has(id); this.seen.add(id);
    if (x < 1) { V.num(u, null, 0, found ? 'RESISTS ' + el.toUpperCase() : 'RESISTED', 'resist', t + 0.05); return; }
    // (as long as the number it goes with: left alone, it hopped about over the name for half a second)
    const N = V.nums.filter(n => n.u === u && typeof n.life === 'number' && Math.abs(n.t0 - t) < 0.12 && /^\d/.test(n.text)).pop(); if (N && found) N.life = Math.max(N.life, 1.45);
    const w = V.num(u, null, 0, found ? 'WEAK TO ' + el.toUpperCase() + '!' : 'WEAK!', (found ? 'wkf:' : 'wk:') + (this.RAMP[el] ? el : 'light'), t + 0.05); if (N && w) w.life = Math.max(0.5, N.t0 + N.life - w.t0);
    if (first || found) Sfx.play('weakHit', 0.02, found ? 1 : 0);
    const v = V.of(u), y = u.y - ((v && v.art.hitY) || 25), T = (this.RAMP[el] || this.RAMP.light).fill;
    Fx.sparks({ x: u.x, y, dx: V.dirOf(act.actor) * 0.4, dy: -1, n: found ? 18 : 10, speed: found ? 150 : 120, t0: t + 0.03, tones: T.slice(0, 4) });
    V.lights.push({ x: u.x, y, r: 60, col: [1, 3, 5].map(i => parseInt(T[2].slice(i, i + 2), 16)), a: found ? 0.4 : 0.26, t0: t + 0.02, life: 0.26 });
  },
};
for (const el in WeakHit.RAMP) NUM_STYLE['wk' + el] = Object.assign({ slant: 0.2 }, WeakHit.RAMP[el]);
{ const sp = Nums.spec; Nums.spec = function (kind, by) { const m = /^wk(f?):(.+)$/.exec(kind || ''); return m ? { style: 'wk' + m[2], n: 1, h: 18, life: m[1] ? 1.5 : 0.95 } : sp.call(this, kind, by); }; }
{ const hl = View.heroLands; View.heroLands = function (e) {
  hl.call(this, e); const d = e.blow.def, m = e.act.move, el = d.el || m.el; if (!el || d.beat || e.evaded || e.blow.parried || d.ult === 'star') return;          // (the shards of Sophie's ultimate say it in js/magefx.js)
  for (const q of [{ unit: e.act.target }].concat(e.splash || [])) if (!q.evaded) WeakHit.show(this, q.unit, el, fightElement(q.unit, d, m), e.t, e.act);
}; }
// a bright crack and a low push under it; a weakness found out rings up three notes after
Object.assign(SOUNDS, { weakHit(S, t, found = 0) {
  S.burst(t, { dur: 0.05, f: 5200, type: 'highpass', gain: 0.15 }); S.thump(t, { f0: 210, f1: 58, dur: 0.18, gain: 0.26 }); S.ring(t + 0.01, { f: 1175, dur: 0.4, gain: 0.05, parts: [1, 1.5, 2.02], vary: 0.01 });
  if (found) [0, 4, 7].forEach((n, i) => S.pluck(t + 0.08 + i * 0.07, { f: sfxNote(784, n), gain: 0.08 }));
} });
