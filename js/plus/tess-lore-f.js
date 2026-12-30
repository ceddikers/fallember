'use strict';
// WHO TURNS UP AFTER A CLEAN SHOT, AREAS 3 TO 6 (2026-12-30, docs/plan/105-study-moves-areas-3-to-6.md): the enemy she learned the move from, made of leaves and wood, does its own thing to them once.
// This has to be loaded before the moves themselves (js/plus/tess-lore-g.js, -h.js): what's here goes on the end of them. The machine: TeM.learnt (js/plus/tess-lore.js).
//   Deep Water      the Diver comes down on them, boots first
//   Oil and Fire    the Oil Man turns his hose on them
//   Side Door       the Night Clerk steps out of a door and swings her keys
//   All I've Got    the Clockwork strikes the hour
//   Prism Shot      Iris goes through all of them in one long sweep
// Sapling is a kindness and What Goes Up has its second arrow; Own Shadow ends with their own. Those three have nobody.
if (typeof TeM !== 'undefined' && TeM.learnt && !TeM.OLD && typeof MOVES !== 'undefined' && MOVES.deepWater) (() => {
  const { learnt, camNear: near, camWide: wide, midOf: mid } = TeM, { hw, out, s01, H2, KIND, flat, RP } = TeM.kit, puff = TeM.kit.dust, tx = S => S.tgt.x, ty = S => S.tgt.y;
  const dust = (S, x, n = 10) => puff(x, ty(S), 1, n), SEA = ['#041424', '#0f4664', '#22708e', '#53a8bc', '#a6dfe2', '#d8f6f4', '#f0fdfa'];

  // ---------------------------------------------------------------- the Diver: straight down, all that brass on two boots
  learnt('deepWater', {
    k: 'diver', gap: 1.0, def: { str: 0.95, wt: 16, el: 'water' }, from: -0.56, gone: 0.6, blow: -90, w: 34, h: 34, z: 6,
    keys: [[-0.5, 'lcUp', 0.16], [-0.1, 'lcUp', 0.2], [0, 'lcDn', 0.07, 'in'], [0.44, 'lcDn', 0.2]],
    pose: [[-0.56, 'dvHop', 0.1], [-0.05, 'dvHop', 0.1], [0, 'dvLand', 0.04, 'in'], [0.16, 'dvLandF', 0.1], [0.5, 'dvLandF', 0.1]],
    at(S, z) { const h = S.foe().h, u = clamp((z + 0.56) / 0.56, 0, 1); return { x: tx(S) - S.d * 3, y: ty(S) + 1, up: z < 0 ? lerp(230, h * 0.42, u * u) : lerp(h * 0.42, 9, out(z / 0.08)) + 5 * Math.sin(clamp((z - 0.08) / 0.2, 0, 1) * Math.PI), sc: 1.4 }; },
    foes(S, J, X) { const i = TeM.me(S, J); flat(S, J, i, X, { h: 6 }); J.home(i, X + 0.92, 0.4); }, cam: S => near(S, { dx: 14, dy: 56, z: 1.7 }), end: 1.36, tail: [[0.66, 'settle', 0.24], [0.96, 'idle', 0.24]],
    ev: [[-0.42, s => s.snd('teStarFall')]], hit(S) { S.snd('teLgSlam', 0); S.snd('teSlam', 1); S.shake(9, 0.46); dust(S, tx(S), 12); },
    front(B, S, z) { if (z < 0 || z > 0.9) return; const K = RP(SEA); for (let i = 0; i < 34; i++) { const h = n => H2(i, n, 921), s = i % 2 ? 1 : -1, vx = s * (50 + 130 * h(1)), vy = 120 + 170 * h(2), x = tx(S) + s * hw(S) * 0.7 + vx * z, y = ty(S) + 3 - vy * z + 460 * z * z, r = (1 + 2.6 * h(3)) * (1 - z); if (y > ty(S) + 8) continue; const a = Math.atan2(-vy + 920 * z, vx); for (let u = 0; u < 8; u++) for (let v = -r; v <= r; v += 0.8) B.put(x - Math.cos(a) * u - Math.sin(a) * v * (1 - u / 8), y - Math.sin(a) * u + Math.cos(a) * v * (1 - u / 8), K[u < 2 ? 6 : v < 0 ? 5 : 3], 0.5); } },
  });

  // ---------------------------------------------------------------- the Oil Man: feet planted, hose up, everything in the tank
  learnt('oilFire', {
    k: 'oilman', gap: 1.36, def: { str: 0.85, mag: 0.3, wt: 12, el: 'fire' }, from: -0.66, gone: 0.52, blow: -60, w: 30, h: 34, z: 2,
    keys: [[-0.6, 'teWh', 0.16], [-0.3, 'teWh', 0.1], [-0.02, 'lcHlA', 0.1, 'in'], [0.5, 'lcHlA', 0.2]],
    pose: [[-0.66, 'jtA', 0.1], [-0.12, 'jtA', 0.2], [-0.05, 'jtB', 0.05, 'in'], [0.4, 'jtC', 0.3]],
    at: (S, z) => ({ x: tx(S) - S.d * (hw(S) + 84) - S.d * 5 * out((z + 0.06) / 0.2) * (z > -0.06 ? 1 : 0), y: ty(S) + 2, sc: 1.35 }),
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i), D = S.d; J.carry(i, X, T => { const z = T - X; return { x: L.x + D * L.w * 26 * out(z / 0.4), up: 0, roll: (KIND(S, L) === 3 ? D * 16 : D * 5) * L.w * Math.min(1, z / 0.08) * (1 + 0.14 * Math.sin(z * 60)), hurt: 1 }; }); J.home(i, X + 0.7, 0.36); },
    cam: S => near(S, { dx: 54, dy: 46, z: 1.7, wide: 1.45 }), end: 1.3, tail: [[0.66, 'settle', 0.24], [0.94, 'idle', 0.24]],
    ev: [[-0.6, s => s.snd('ogStep')], [-0.5, s => s.snd('teLgOil')], [-0.09, s => s.snd('teLgRun')]], hit(S) { const f = S.foe(); S.snd('teLgRoar'); S.shake(7, 0.6); S.light(f.cx, f.cy, 130, [255, 150, 60], 0.4, 0.6); },
    front(B, S, z, q) { if (z < -0.1 || z > 0.86) return; const D = S.d, f = S.foe(), T = S.x + z, n = [tx(S) - D * (hw(S) + 84 - 40), ty(S) - 42], e = [f.x, ty(S) - Math.min(f.h * 0.46, 54)], go = clamp((z + 0.1) / 0.1, 0, 1), end = clamp((z - 0.44) / 0.18, 0, 1), L = [], N = 9, on = z > 0 ? 1 - s01((z - 0.5) / 0.32) : 0; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; if (a > go || b < end) continue; const w = u => lerp(3, 15, u) * (0.86 + 0.24 * Math.sin(u * 9 - T * 40)), y = u => lerp(n[1], e[1], u) - 9 * Math.sin(Math.PI * u) + 3 * Math.sin(u * 7 - T * 26); L.push([lerp(n[0], e[0], a), y(a), w(a), lerp(n[0], e[0], b), y(b), w(b), 0.82]); } if (on > 0.04) for (const [i, k, w] of [[-0.62, 0.5, 0.3], [-0.1, 0.92, 0.42], [0.55, 0.66, 0.34]]) { const X = f.x + hw(S) * i, l = Math.min(f.h, 110) * k * (0.85 + 0.3 * H2(i * 10 + 9, Math.floor(T * 10), 3)); L.push([X, ty(S) - hw(S) * w * 0.8, hw(S) * w * on + 1, X + 5 * Math.sin(T * 11 + i * 4), ty(S) - l * on, hw(S) * w * 0.4 * on + 1, 0.66 * on]); } if (!L.length) return; const x0 = Math.min(n[0], e[0] - hw(S)) - 24, x1 = Math.max(n[0], e[0] + hw(S)) + 34, y0 = Math.max(-8, e[1] - Math.min(f.h, 110) * 0.6 - 60); Duo.blaze(q, L, Math.max(-8, x0), y0, Math.min(AW + 8, x1) - Math.max(-8, x0), ty(S) + 10 - y0, 26 + 20 * on, T, 41, { wind: 0.06 * D }); },
  });

  // ---------------------------------------------------------------- the Night Clerk: out of a door, and round with the keys
  learnt('sideDoor', {
    k: 'nightclerk', gap: 1.16, def: { str: 1.0, wt: 14 }, from: -0.46, gone: 0.5, blow: -20, w: 26, h: 40, z: 3, burst: true,
    keys: [[-0.62, 'teWh', 0.14], [-0.3, 'teWh', 0.1], [0, 'lgSdH', 0.06, 'in'], [0.4, 'lgSdH', 0.2]],
    pose: [[-0.46, 'dorOut', 0.1], [-0.28, 'kyBack', 0.14], [-0.07, 'kyBack', 0.1], [0, 'kyHit', 0.05, 'in'], [0.12, 'kyThru', 0.08, 'out'], [0.44, 'kyThru', 0.1]],
    at: (S, z) => { const a = tx(S) - S.d * (hw(S) + 74), b = tx(S) - S.d * (hw(S) + 30); return { x: z < -0.1 ? lerp(a, a + (b - a) * 0.4, s01((z + 0.46) / 0.3)) : lerp(a + (b - a) * 0.4, b, clamp((z + 0.1) / 0.1, 0, 1) ** 2), y: ty(S) + 1, sc: 1.2 }; },
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i), K = KIND(S, L); J.up(i, X, { t: 0.32, h: K === 1 ? 30 : 48, dx: S.d * 30, spin: S.d * (K === 3 ? 240 : 14) }); J.home(i, X + 0.86, 0.36); }, cam: S => near(S, { dx: 42, dy: 52, z: 1.75 }), end: 1.3, tail: [[0.64, 'settle', 0.24], [0.92, 'idle', 0.24]],
    ev: [[-0.72, s => { s.snd('twnDoorUp'); dust(s, tx(s) - s.d * (hw(s) + 78), 4); }], [-0.5, s => s.snd('twnOpen')], [-0.2, s => s.snd('twnKeys')], [0.52, s => s.snd('twnSlam', { k: 0.9 })]], hit(S) { S.snd('teSlam', 0.9); S.snd('twnKeys'); S.shake(8, 0.4); dust(S, tx(S)); },
    back(B, S, z, q) { const k = Math.min(out((z + 0.72) / 0.16), 1 - s01((z - 0.62) / 0.16)); if (k <= 0.02) return; const x = tx(S) - S.d * (hw(S) + 80), y = Math.round(ty(S) - 2 + (1 - k) * 122), o = Math.min(out((z + 0.5) / 0.14), 1 - s01((z - 0.42) / 0.1)); q.save(); q.beginPath(); q.rect(x - 90, ty(S) - 180, 180, k > 0.98 ? 220 : 178); q.clip(); twnFrame(q, x, y, 48, 112, o, 0, S.x + z, 1); twnLeaf(q, twnDoorPic(48, 112, 9, 'wood'), x - S.d * 24, y, o * 0.93, S.d); q.restore(); },
    front(B, S, z) { if (z < -0.03 || z > 0.3) return; const f = S.foe(), D = S.d, K = RP(['#2a1808', '#6a4418', '#a87428', '#dca840', '#f4d070', '#fff0b4', '#ffffff']), gz = s01((z - 0.06) / 0.22), go = out((z + 0.03) / 0.07), R = 62, cx = tx(S) - D * (hw(S) + 26), cy = ty(S) - 46; for (let i = 0; i <= 140 * go; i++) { const u = i / 140, a = lerp(-128, 40, u) * D2R, w = 13 * Math.sin(Math.PI * u ** 0.7) * (1 - gz); if (w < 0.6 || u < gz * 0.8) continue; for (let j = -w; j <= w * 0.4; j += 0.7) { const l = R + j, tooth = Math.floor(u * 26) % 2 && j < -w * 0.4; if (tooth) continue; B.put(cx + D * Math.cos(a) * l * 1.1, cy + Math.sin(a) * l * 0.8, K[j > w * 0.4 - 1.4 ? 6 : j > -w * 0.2 ? 4 : 2], 0.6); } } B.chips(f.x, f.cy, z, 18, { a: D > 0 ? -20 : 200, fan: 110, v: 200, g: 420, s: 2.4, R: ['#2a1808', '#6a4418', '#a87428', '#dca840', '#f4d070', '#fff0b4', '#ffffff'], life: 0.6, floor: ty(S) + 5, seed: 7 }); },
  });

  // ---------------------------------------------------------------- the Clockwork: four ticks, and the hour
  learnt('allIveGot', {
    k: 'tickman', gap: 1.4, def: { str: 1.25, wt: 18 }, from: -0.86, gone: 0.62, blow: -90, w: 36, h: 46, z: 3,
    keys: [[-0.8, 'teWh', 0.14], [-0.5, 'teWh', 0.1], [-0.1, 'lcBk', 0.26], [0, 'lcDn', 0.07, 'in'], [0.44, 'lcDn', 0.2]],
    pose: [[-0.86, 'h1', 0.05], [-0.68, 'h2', 0.05], [-0.5, 'h3', 0.05], [-0.32, 'h4', 0.05], [-0.1, 'h4b', 0.14], [0, 'hB', 0.07, 'in'], [0.6, 'hB', 0.2]],
    at: (S, z) => ({ x: tx(S) - S.d * (hw(S) + 48 - (z > -0.08 ? 14 * s01((z + 0.08) / 0.08) : 0)), y: ty(S) + 2, up: z > -0.12 && z < 0 ? 8 * Math.sin((z + 0.12) / 0.12 * Math.PI) : 0, sc: 1.25 }),
    foes(S, J, X) { const i = TeM.me(S, J); flat(S, J, i, X, { h: 12, dx: 10 }); J.home(i, X + 0.96, 0.38); }, cam: S => near(S, { dx: 40, dy: 62, z: 1.6, t0: 0.92, t1: 0.6 }), end: 1.4, tail: [[0.7, 'settle', 0.24], [1.0, 'idle', 0.24]],
    ev: [[-0.86, s => s.snd('teLhTick', 0)], [-0.68, s => s.snd('teLhTick', 1)], [-0.5, s => s.snd('teLhTick', 0)], [-0.32, s => s.snd('teLhTick', 1)], [-0.12, s => s.snd('ogSwoosh')]], hit(S) { S.snd('teLhLast'); S.snd('teSlam', 1); S.shake(10, 0.5); dust(S, tx(S), 13); },
    floor(B, S, z, q) { if (z > 0) Duo.rupture(q, tx(S), ty(S) + 4, 56, out(z / 0.07) * (1 - s01((z - 0.62) / 0.3)), TeM.kit.soil().R, 6); },
    front(B, S, z) { if (z < 0 || z > 0.8) return; B.chips(tx(S), ty(S), z, 30, { a: -90, fan: 130, v: 240, g: 500, s: 3, R: TeL.W, life: 0.8, floor: ty(S) + 6, seed: 9, w: 40 }); const K = RP(['#1a0e08', '#3e2612', '#6e481e', '#a67832', '#d8ac54', '#f6dc94', '#fffbe0']), k = 1 - z / 0.8; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = 26 + 74 * out(z / 0.3), L = (i % 3 ? 7 : 13) * k; for (let u = 0; u < L; u += 0.6) for (let v = -1.6 * k; v <= 1.6 * k; v += 0.6) { const l = r0 + u, X = tx(S) + Math.cos(a) * l - Math.sin(a) * v, Y = ty(S) + (Math.sin(a) * l + Math.cos(a) * v) * 0.3; B.put(X, Y, K[v < 0 ? 5 : 3], 0.5); } } },
  });

  // ---------------------------------------------------------------- Iris: one sweep through everybody, all her colors behind the blade
  learnt('prismShot', {
    k: 'iris', gap: 1.16, def: { str: 0.5, mag: 0.2, wt: 9, all: true, el: 'light' }, from: -0.6, gone: 0.34, blow: -30, w: 24, h: 34, z: 12,
    keys: [[-0.56, 'teWh', 0.14], [-0.3, 'lcWgU', 0.12], [-0.08, 'lcWgU', 0.2], [0, 'lcWgD', 0.08, 'in'], [0.36, 'lcWgD', 0.2]],
    pose: [[-0.6, 'spA', 0.1], [-0.2, 'spA', 0.2], [-0.04, 'spB', 0.07, 'in'], [0.14, 'spC', 0.1, 'out'], [0.4, 'spC', 0.1]],
    at(S, z) { const m = mid(S), D = S.d, a = (D > 0 ? m.x0 : m.x1) - D * (hw(S) + 70), b = (D > 0 ? m.x1 : m.x0) + D * 46, u = clamp((z + 0.16) / 0.34, 0, 1); return { x: z < -0.16 ? a - D * 9 * s01((z + 0.4) / 0.2) : lerp(a - D * 9, b, u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2), y: m.y + 3, sc: 1.35 }; },
    foes(S, J, X) { J.each(i => { const L = J.of(i), K = KIND(S, L); J.up(i, X + 0.02 * i, { t: 0.28, h: 34, dx: S.d * 16, spin: S.d * (K === 3 ? 60 : 12) }); J.home(i, X + 0.74, 0.34); }); }, cam: S => wide(S), end: 1.24, tail: [[0.6, 'settle', 0.24], [0.88, 'idle', 0.24]],
    ev: [[-0.5, s => s.snd('teLhGlass')], [-0.16, s => s.snd('teLfSweep')]], hit(S) { if (S.mem.irs) return; S.mem.irs = 1; S.snd('teLhRay', 1); S.snd('teLhRay', 2); S.shake(6, 0.34, S.d); const m = mid(S); S.light(m.x, m.y - 40, 170, [255, 240, 255], 0.3, 0.3); },
    front(B, S, z) { if (z < -0.16 || z > 0.42) return; const m = mid(S), D = S.d, a = (D > 0 ? m.x0 : m.x1) - D * (hw(S) + 90), x1 = learntAt(S, z), gz = s01((z - 0.08) / 0.32), C = [['#1c0404', '#c8321c', '#ff9a70'], ['#6a1c04', '#d88a1c', '#ffd884'], ['#0c3010', '#2c8c44', '#8ae09a'], ['#04203c', '#1c74b8', '#8ad0ff'], ['#0c0424', '#6a34c0', '#c0a0ff']].map(r => r.map(c => Duo.hex(c))); const W = Math.abs(x1 - a); for (let i = 0; i < W; i++) { const u = i / W, x = a + D * i, th = Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)) * (1 - gz), dn = s01((z - 0.02) / 0.12), y0 = lerp(m.y - 58, m.y - lerp(112, 34, dn), u) - 34 * Math.sin(Math.PI * u) * (0.5 + 0.5 * dn); if (th < 0.05 || H2(i >> 2, 3, 5) < gz * 0.7) continue; for (let k = 0; k < 5; k++) { const h = 6.6 * th, y = y0 + (k - 2) * 6.4 * th; for (let j = -h / 2; j < h / 2; j++) B.put(x, y + j, C[k][j < -h / 2 + 1 ? 2 : j > h / 2 - 1.2 ? 0 : 1], 0.6); } } },
  });
  if (typeof SOUNDS !== 'undefined') SOUNDS.teLfSweep = (S, t) => { S.swish(t, { dur: 0.36, f0: 700, fp: 3400, f1: 1200, q: 1.3, gain: 0.34, peak: 0.14 }); for (let i = 0; i < 5; i++) S.ring(t + 0.05 * i, { f: 523 * [1, 1.125, 1.25, 1.5, 1.667][i], dur: 0.5, gain: 0.03, parts: [1, 2, 3], air: 1 }); };
  function learntAt(S, z) { const m = mid(S), D = S.d, a = (D > 0 ? m.x0 : m.x1) - D * (hw(S) + 79), b = (D > 0 ? m.x1 : m.x0) + D * 46, u = clamp((z + 0.16) / 0.34, 0, 1); return lerp(a, b, u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2) + D * 74; }
})();
