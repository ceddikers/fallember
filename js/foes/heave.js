'use strict';
// HEAVE, drawn (the rule: js/foes/heave-moves.js). A rope as thick as a leg runs along the front of the pier into the fog. It creaks, lifts off the planks, the
// water jumps out of it, and it goes straight as a rail. Everyone gets low. Then the whole deck goes: everything on it slides toward whoever is pulling, wet
// lines under every pair of boots. Whoever holds on stops dead and rocks back. Whoever doesn't goes a long way and has to walk back.
const HV_T = ['#0a0c12', '#201e22', '#43392f', '#66553c', '#8c7550', '#b89c6c'],          // (in the shade: the line that says what to press is written across it)
  HV_ROPE_Y = 44;
const hvPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// how tight the rope is just now (0 lying on the planks, 1 straight), and how far the deck has gone (0..1)
function hvTight(F, t) { const S = F.hvS; if (!S) return 0; const up = clamp((t - S.t0) / 0.5, 0, 1), dn = S.done ? clamp((t - S.done - 0.75) / 0.7, 0, 1) : 0; return up * (1 - dn); }
function hvSlide(F, u, t) {
  const S = F.hvS; if (!S || !S.done) return 0; const s = t - S.done, far = S.far.get(u); if (far == null || s < 0 || s > 1.5) return 0;
  const go = far > 24 ? 0.34 : 0.13, k = s < go ? 1 - Math.pow(1 - s / go, 2.2) : 1, back = far > 24 ? clamp((s - 0.62) / 0.62, 0, 1) : clamp((s - 0.24) / 0.34, 0, 1), b = back * back * (3 - 2 * back); return far * k * (1 - b);
}
{
  for (const k of ['hero', 'mage', 'duelist', 'archer', 'healer']) { const A = typeof ART !== 'undefined' && KITS[k] && ART[KITS[k].art]; if (!A || A.poses.hvBrace) continue; const P = A.poses, B = P.bracing || P.guard || P.ready || P[A.rest]; P.hvBrace = B; P.hvLow = B; }
  const po0 = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po0.call(this, v, t), F = this.F; if (!hvOn(F) || !F.hvS) return r; const S = F.hvS, tight = hvTight(F, t), s = Math.round(hvSlide(F, v.u, t));
    if (s) { r.dx = (r.dx || 0) + s; v.hvSl = s; } else v.hvSl = 0;
    if (tight > 0.2 && !S.done && !v.u.down) { const q = Math.floor(t * 24); r.dx = (r.dx || 0) + (hash2(q, v.u.id || 0, 9) < 0.18 * tight ? 1 : 0); }          // (the planks hum under them)
    return r;
  };
  // the camera stays back with all of them in it, and whoever is pulled: the deck goes under everybody. The ring closes over his head, not on his face
  const sp0 = View.spotOf; View.spotOf = function (a) { return a && a.heave ? null : sp0.apply(this, arguments); };
  const co0 = View.contactAt; View.contactAt = function (a) { const c = co0.apply(this, arguments), b = a && a.heave && a.blows[0]; return b && !b.grade ? { x: a.target.x, y: a.target.y - 66 } : c; };
  // the others brace too while it's coming (the press is for all of them)
  const ic0 = View.idleCtx; View.idleCtx = function (v) { const r = ic0.apply(this, arguments), a = this.F.act; if (a && a.heave && v.u.side === 'hero' && !v.u.down && v.art.poses.hvBrace) { r.stance = 'hvBrace'; r.braced = true; } return r; };
}
// the rope: two strands laid round each other, sagging between where it's tied and where it goes off the stage
function hvRope(q, F, t) {
  const k = hvTight(F, t), S = F.hvS, hum = S && !S.done && k > 0.4 ? Math.sin(t * 74) * 1.1 * k : 0, slid = S && S.done ? Math.max(0, 1 - (t - S.done) / 0.5) : 0, y0 = FIGHT_Y + HV_ROPE_Y, run = S && S.done ? 90 * Math.min(1, (t - S.done) / 0.2) : 0;
  for (let x = -24; x < AW + 24; x++) {
    const u = (x % 214 + 214) % 214 / 214, sag = 9 * Math.sin(u * Math.PI) * (1 - k), y = Math.round(y0 - 11 * k + sag + hum * Math.sin(x * 0.05) - (slid > 0 ? Math.sin(x * 0.09 - t * 60) * 3 * slid : 0));
    if (k < 0.4) { q.globalAlpha = 0.45; hvPx(q, x, y0 + 9, HV_T[0], 1, 2); q.globalAlpha = 1; } else { q.globalAlpha = 0.3; hvPx(q, x, y0 + 11, HV_T[0], 1, 2); q.globalAlpha = 1; }
    const w = ((x + run) % 9 + 9) % 9; for (let j = -4; j <= 4; j++) { const s = (w + (j + 4) * 0.8) % 9, edge = s < 1.2, c = j === -4 || j === 4 ? 0 : edge ? 1 : j < -2 ? 5 : j < 0 ? 4 : j < 3 ? 3 : 2; hvPx(q, x, y + j, HV_T[c]); }
  }
  // the water wrung out of it as it goes tight
  if (S && k > 0.1 && t - S.t0 < 1.4) for (let i = 0; i < 40; i++) { const z = j => hash2(i, j, S.n || 1), d = t - S.t0 - z(1) * 0.7; if (d < 0 || d > 0.6) continue; const x = z(2) * AW, y = y0 - 8 - 46 * z(3) * d + 190 * d * d; hvPx(q, x + (z(4) - 0.5) * 40 * d, y, d < 0.2 ? '#ffffff' : '#a8c8d8', 1, 2 + Math.round(3 * z(5) * (1 - d))); }
}
// the wet lines their boots leave
FX_KINDS.hvSkid = (q, e, u, dt) => { const L = e.w * Math.min(1, dt / 0.2); for (const s of [-5, 4]) for (let i = 0; i < Math.abs(L); i++) { if (hash2(i, s + 9, 3) < u * 1.2 - 0.1) continue; const X = e.x + s + Math.sign(L) * i; hvPx(q, X, e.y + 1 + (s > 0 ? 2 : 0), i % 3 ? '#cfe4ea' : '#ffffff'); hvPx(q, X, e.y + 2 + (s > 0 ? 2 : 0), '#28343e'); } };
FX_KINDS.hvSpray = (q, e, u, dt) => { for (let i = 0; i < (e.n || 16); i++) { const z = j => hash2(i, j, e.seed || 1), f = A1FX.fly(e.x + (z(1) - 0.5) * 16, e.y, (e.dir || 1) * (40 + 120 * z(2)), 50 + 110 * z(3), 470, dt, e.y + 3); if (f.landed && u > 0.6) continue; const w = z(4) > 0.7; hvPx(q, f.x, f.y, w ? '#b08a5c' : z(5) < 0.5 ? '#ffffff' : '#a8c8d8', w ? 3 : 1, w ? 1 : 2); } };
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, F = V.F, T = e.t; if (!hvOn(F)) return r;
    if (F.hvDrawn !== V) { F.hvDrawn = V; (V.props || (V.props = [])).push({ F, t0: -1, t1: 1e9, y: () => FIGHT_Y + HV_ROPE_Y, draw: (q, t) => hvRope(q, F, t) }); }
    if (e.type === 'hvGo') { F.hvS = { t0: T, at: e.at, n: (F.hvS ? F.hvS.n : 0) + 1, done: 0, far: new Map() }; Sfx.play('hvCreak'); Sfx.play('hvTight', 0.42); const H = F.living('hero')[0]; if (H) V.num(null, H.x + 46, FIGHT_Y - 170, 'HEAVE!', 'haste', T + 0.1); }
    if (e.type === 'hvDone') {
      const S = F.hvS || (F.hvS = { t0: T - 1, n: 1, far: new Map() }), miss = e.grade === 'miss'; S.done = T; S.grade = e.grade; S.far = new Map();
      for (const h of e.held) S.far.set(h, miss ? 74 : e.grade === 'clean' ? 9 : 17); for (const u of F.units) if (u.side === 'enemy' && !u.down) S.far.set(u, e.loose.includes(u) ? 46 : KITS[u.kind].hvNo ? 0 : 7);
      for (const [u, far] of S.far) { if (far < 6) continue; Fx.kind('hvSkid', { x: u.x, y: u.y, w: far, t0: T, life: 0.9 }); Fx.kind('hvSpray', { x: u.x + 8, y: u.y, n: far > 24 ? 22 : 10, seed: 3 + (u.id || 0), t0: T, life: 0.55 }); }
      V.shake = { t0: T, amp: miss ? 5 : 3 }; Sfx.play('hvPull'); Sfx.play(miss ? 'hvSlip' : 'hvHold', 0.08);
      for (const h of e.held) if (e.grade === 'clean') { V.num(h, null, 0, '+1 FOCUS', 'haste', T + 0.18); V.lights.push({ x: h.x, y: h.y - 24, r: 44, col: [255, 226, 160], a: 0.25, t0: T, life: 0.4 }); } else if (miss) V.num(h, null, 0, 'SLID', 'slow', T + 0.3);
    }
    if (e.type === 'hvSlid') V.num(e.unit, null, 0, e.dmg || 'SLID', e.dmg ? 'good' : 'slow', T + 0.24);
    if (e.type === 'hvLoose') { Fx.kind('hvSpray', { x: e.unit.x, y: e.unit.y, n: 8, dir: 1, seed: 7, t0: T, life: 0.4 }); Sfx.play('hvLoose', 0.08); }
    return r;
  };
}
if (typeof COACH !== 'undefined') {
  COACH.heave = { who: 'archer', title: 'HEAVE', pages: [
    'Something\'s pulling on those ropes. When you hear one creak, get ready. Press as the planks tilt, once for all of us.',
    'Hold on cleanly and we all get 1 Focus. Hit one of them hard before it comes and they\'ll slide instead.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('heave');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && hvOn(F) && F.hv.left <= 1) this.tryF(F, 'heave'); return r; };
}
Object.assign(SOUNDS, {
  hvCreak(S, t) { for (let i = 0; i < 9; i++) S.noise(t + i * 0.055 + 0.012 * (i % 3), 0.05, { filter: 'bandpass', f0: 420 + i * 46, f1: 520 + i * 52, q: 12, gain: 0.16, attack: 0.008 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 180, f1: 420, q: 5, gain: 0.12, attack: 0.25 }); },
  hvTight(S, t) { S.ring(t, { f: 73, dur: 1.4, gain: 0.2, parts: [1, 1.5, 2, 3] }); S.thump(t, { f0: 120, f1: 60, dur: 0.18, gain: 0.3 }); },
  hvPull(S, t) { S.thump(t, { f0: 120, f1: 30, dur: 0.5, gain: 0.6 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 1400, f1: 200, gain: 0.3, attack: 0.01 }); for (let i = 0; i < 7; i++) S.burst(t + 0.03 + i * 0.04, { dur: 0.02, f: 500 + 90 * (i % 3), q: 2, gain: 0.12 }); },
  hvHold(S, t) { S.thump(t, { f0: 200, f1: 90, dur: 0.12, gain: 0.34 }); S.ring(t + 0.03, { f: 440, dur: 0.6, gain: 0.07, parts: [1, 2, 3] }); },
  hvSlip(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 2200, f1: 700, q: 3, gain: 0.2, attack: 0.02 }); S.thump(t + 0.36, { f0: 150, f1: 60, dur: 0.16, gain: 0.34 }); },
  hvLoose(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 1500, f1: 900, q: 5, gain: 0.1, attack: 0.01 }); },
});
clbIcons(A => { A.hvLoose = { pal: { a: '#f4dca4', b: '#8c7450', c: '#a8c8d8' }, rows: ['.....a.', '....aba', 'aaabab.', 'bbbab..', '.......', 'cc.cc.c', '.c..c..'] }; });
