'use strict';
// SUPER ???: how he comes, what he puts down after each of his healths, and how it ends. Loads after ar-nobody-fx.js. When what happens: ANB_DOWN and ANB_GIVEB (ar-nobody-moves.js), ANB_COME and ANB_GONE here.
const ANB_COME = { see: 1.5, up: 1.9, off: 2.35, down: 3.8, wing: 4.0, len: 5.2 }, ANB_GONE = { sit: 0.34, glad: 0.9, up: 2.5, past: 3.3, sky: 4.1, side: 5.0, len: 6.2 };
{
  const { E, U, key, HOME, STICK, ST, SW } = ANB, HX = HOME.x, D = ANB_DOWN, G = ANB_GIVEB, WIDE = N3.WIDE, CL = { x: ST.x - 42, y: ST.y - 116 }, AT = { x: ST.x - 57, y: ST.y + 1, up: 90 };          // (CL: the handle, in the dragon's hand. AT: where he stands for it, on nothing)
  { const P = NOB_POSES, B = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 }), O = { pk: 0, pl: 0, rHx: -13, rHy: -4, lHx: -9, lHy: -5 }; P.anbSit = B({ ff: 9, fb: 6, drop: 8, hx: -5, rt: -8, tip: 12, cl: 0.1 }); P.anbSitL = B({ ff: 10, fb: 5, drop: 8, hx: -5, rt: 2, tip: -6, ey: 2, cl: 0.1 }); P.anbBump = B(O, { drop: 17, ff: 15, ffy: 3, fb: 11, fby: 1, hx: -5, rt: -16, tip: 14, cl: 0.6 }); P.anbGlad = B(O, { drop: 17, ff: 15, ffy: 2, fb: 11, hx: -5, rt: -24, tip: 26, ey: 1, cl: 0.1 }); P.anbHead = B(O, { drop: 17, ff: 15, ffy: 2, fb: 11, hx: -5, rt: -10, tip: -4, ey: 1, cl: 0.1 }); }
  const stairs = (k, n) => { const z = clamp(k, 0, 1) * n, i = Math.floor(z); return Math.min(1, (i + smooth(z - i)) / n); };
  // a hand of his, while it isn't a move with blows in it
  const hand = (a, s, w) => { const p = poseAt(actionKeys(a), NOB_POSES, 'idle', a.t0 + s), H = nobRig(p), f = View.dirOf(a.actor) * w.face; return { x: w.x + f * H.hand.x, y: w.y - w.up + H.hand.y }; };
  const walk = (id, fn) => { NOB_WAY[id] = (a, T) => { const w = fn(a, T - a.t0), d = View.dirOf(a.actor); return { x: w.x, y: w.y, up: w.up, flip: w.face > 0 ? d < 0 : d > 0 }; }; };
  const due = (a, s, fn) => se5Due(View.F, a.t0 + s, fn), claw = o => Object.assign({ x: CL.x, y: CL.y, phi: 0, e: -90, f: -1, floor: ST.y - 2, row: ST.y + 0.6 }, o);
  // ---- PUTS THEM DOWN. Three swords into the ground, the wing back wherever he keeps it, and over to the one on its knees
  const wd = (a, s) => {
    const H = a.actor; if (s < D.go) return { x: H.x, y: H.y, up: 0, face: 1 }; if (s < D.at) { const k = U(s, D.go, D.at); return { x: lerp(H.x, AT.x, k), y: lerp(H.y, AT.y, k), up: AT.up * stairs(U(s, D.go + 0.45, D.at), 5), face: -1 }; }
    if (s < D.back) return { x: AT.x, y: AT.y, up: AT.up + 1.5 * Math.sin(s * 2) + 28 * smooth(U(s, D.pull, D.out)), face: s < 7.24 ? -1 : 1 }; const k = U(s, D.back, D.plant - 0.14), up = AT.up + 28;
    if (s < D.plant) return { x: lerp(AT.x, HX + 5, k), y: lerp(AT.y, H.y, k), up: s < D.plant - 0.14 ? lerp(up, 110, k) + 46 * Math.sin(Math.PI * k) : lerp(110, 99, U(s, D.plant - 0.14, D.plant)), face: 1 }; const f = U(s, D.plant + 0.12, D.plant + 0.28); return { x: lerp(HX + 5, H.x, smooth(U(s, D.plant + 0.12, D.end))), y: H.y, up: 99 * (1 - f * f), face: 1 };
  };
  walk('anbDown', wd);
  SW.anbDown = (a, s) => {
    if (s < D.open) return null; if (s < D.pull) return claw(); if (s >= D.plant) return ANB.stand({ hit: s - D.plant }); const w = wd(a, s), h = hand(a, s, w), k = U(s, D.pull, D.pull + 0.14); return { x: lerp(CL.x, h.x, k), y: lerp(CL.y, h.y, k), phi: 0, f: -1, on: true, row: ST.y + 1.4 + U(s, D.back, D.home) * 34, floor: s < D.pull + 0.2 ? ST.y - 2 : null, e: key([[D.pull + 0.16, -90], [D.out, 90, 0.42, 'out'], [D.back, 90], [D.back + 0.34, 146, 0.34], [D.plant - 0.16, 270, 0.6]], s, -90) };
  };
  N4.OWN.anbDown = (a, s) => D.stick.map((T, i) => (s < T - 0.46 ? null : s < T ? { k: U(s, T - 0.46, T) ** 2, ease: true, x: STICK[i][0], y: STICK[i][1] - 36, a: 90, arc: 74, spin: 1, sc: 1.24, row: STICK[i][1] } : { k: 1, x: STICK[i][0], y: STICK[i][1], a: 90, draw() {} }));
  { const at0 = NobTurn.at; NobTurn.at = function (u) { const F = View.F, a = F && F.act; if (u && anbIs(u) && a && a.id === 'anbDown' && a.actor === u && u.wing != null) { const s = N3.now(a), k = smooth(U(s, D.wing, D.wing + 0.7)); return s < D.wing ? null : { s, k: 0, h: 0, up: 0, n: 1 - k, o: 1 - k, dim: 0, shv: 0, out: 0, stir: 0, g: 1, b: [1, 1, 1], m: 0 }; }
    const z = u && anbIs(u) && F && F.arrive && F.arrive[u.id] != null ? F.t - F.arrive[u.id] : null; if (z != null && z < ANB_COME.len && u.wing != null) { const k = U(z, ANB_COME.wing, ANB_COME.wing + 0.45); return { s: z, k: 0, h: 0, up: 0, n: k > 0 ? Math.min(1, 0.2 + k * 1.2) : 0, o: easeOut(k) * (1 + 0.12 * Math.sin(Math.PI * k)), dim: 0, shv: 0, out: 0, stir: 0, g: 1, b: [0, 1, 2].map(i => { const q = U(z, ANB_COME.wing + 0.2 + 0.12 * i, ANB_COME.wing + 0.6 + 0.12 * i); return q > 0 ? q : -1; }), m: 0.5 * (1 - k) }; } return at0.apply(this, arguments); }; }
  N3.move('anbDown', {
    cam: (a, s, c) => [[0.2, 0.8, { x: 484, y: 214, z: 1.7 }], [2.6, 3.8, { x: 512, y: 176, z: 1.5 }], [4.3, 5.2, { x: 532, y: 150, z: 2.1 }], [6.2, 6.7, { x: 470, y: 158, z: 1.16 }], [8.4, 8.8, { x: 440, y: 200, z: 1.24 }], [9, 9.4, c]],
    act(a, d, Sp) {
      const F = View.F, u = a.actor; F.anbSw = D.stick.map(T => a.t0 + T); D.stick.forEach((T, i) => { Sp('anbWh', T - 0.24); Sp('anbPin', T, { i }); due(a, T, () => { N3.shake(3 + i, 0, 0.16); N3.dust(STICK[i][0], STICK[i][1] + 1, 5); }); });
      Sp('nobCloth', D.wing); due(a, D.wing + 0.34, () => { for (let i = 0; i < 2; i++) Fx.kind('ntPlume', { x: u.x + 14 + 16 * i, y: u.y - 34, hitBehind: u, n: 9, sd: 5 + i, v: 90, t0: F.t, life: 3 }); }); due(a, D.wing + 0.72, () => { u.wing = null; const v = View.of(u); if (v) v.nw = null; });
      for (let i = 0; i < 5; i++) { const T = D.go + 0.45 + (D.at - D.go - 0.45) * (i + 0.7) / 5; Sp('anbAirStep', T, { i }); due(a, T, () => { const w = wd(a, T); Fx.kind('anbRip', { x: w.x + 5, y: w.y - w.up, t0: F.t, life: 0.7 }); }); }
      Sp('anbTouch', D.hand); Sp('anbOpenS', D.open); due(a, D.open, () => { F.anbHand = 0; F.anbJolt = F.t; Fx.kind('anbAsh', { x: CL.x, y: CL.y + 40, w: 30, h: 60, n: 60, t0: F.t, life: 2.4, front: ST.y + 2 }); }); Sp('anbOut', D.pull); Sp('anbTossS', D.pull + 0.14); Sp('anbLiftS', D.out - 0.06);
      due(a, D.out, () => { N3.shake(6, 0, 0.5); Fx.kind('anbAsh', { x: CL.x, y: CL.y + 60, w: 60, h: 30, n: 40, t0: F.t, life: 2.2 }); }); Sp('anbYank', D.back); Sp('anbRideS', D.plant); due(a, D.plant, () => { N3.shake(14, 0, 0.5); Fx.kind('anbRing', { floor: true, x: HX, y: HOME.y, R: 130, t0: F.t, life: 0.55 }); Fx.kind('anbRocks', { x: HX, y: HOME.y + 3, n: 12, v: 170, w: 40, sd: 9, big: 1, t0: F.t, life: 1.4 }); for (let i = 0; i < 3; i++) N3.dust(HX + (i - 1) * 16, HOME.y + 2, 9, 0.02 * i); });
    },
  });
  // ---- GIVES IT BACK. Into its hand, and closes the fingers one at a time. Then his own hands come out
  const wb = (a, s) => {
    const H = a.actor; if (s < 0.46) return Object.assign({ face: 1 }, ANB.take(a, s)); if (s < G.at) { const k = U(s, G.go, G.at); return { x: lerp(H.x, AT.x, k), y: lerp(H.y, AT.y, k), up: AT.up * stairs(U(s, G.go + 0.3, G.at), 4), face: s < G.go - 0.04 ? 1 : -1 }; }
    if (s < G.back) return { x: AT.x, y: AT.y, up: AT.up + 1.2 * Math.sin(s * 2), face: -1 }; const k = U(s, G.back, G.home); return { x: lerp(AT.x, H.x, k), y: lerp(AT.y, H.y, k), up: AT.up * (1 - stairs(U(s, G.back + 0.1, G.home - 0.15), 5)), face: 1 };
  };
  walk('anbBack', wb);
  SW.anbBack = (a, s) => {
    if (s < 0.46) { const o = ANB.takeAt(s); if (o) return o; const w = wb(a, s), h = hand(a, s, w); return { x: h.x, y: h.y, phi: 180, f: -1, on: true, e: lerp(-90, -Math.asin(clamp((a.actor.y + 1 - h.y) / 138, 0, 1)) / D2R, U(s, 0.2, 0.34)), floor: s < 0.34 ? HOME.y + 1 : null }; }
    if (s >= G.put) return s < G.fing[2] + 0.12 ? claw() : null; const w = wb(a, s), h = hand(a, s, w), k = U(s, G.put - 0.14, G.put); return { x: lerp(h.x, CL.x, k), y: lerp(h.y, CL.y, k), phi: 180, f: -1, on: true, row: s > 1.2 ? ST.y + 1.4 : null, floor: s > G.put - 0.1 ? ST.y - 2 : null, e: key([[0.52, -7], [1.0, 142, 0.44], [G.at, 142], [G.at + 0.22, 98, 0.2], [G.put, 270, 0.2, 'in']], s, -7) };
  };
  N3.move('anbBack', {
    cam: (a, s, c) => [[0.3, 1.2, { x: 500, y: 176, z: 1.4 }], [2.0, 2.7, { x: 532, y: 152, z: 2.2 }], [3.9, 4.8, { x: 470, y: 210, z: 1.6 }], [5.2, 5.9, { x: 452, y: 252, z: 2.5 }], [6.6, 6.74, WIDE], [7.3, 7.8, c]],
    act(a, d, Sp) {
      const F = View.F, u = a.actor; Sp('anbOut', 0.17); for (let i = 0; i < 4; i++) Sp('anbAirStep', G.go + 0.3 + (G.at - G.go - 0.3) * (i + 0.7) / 4, { i }); Sp('anbStuck', G.put); due(a, G.put, () => { N3.shake(5, 0, 0.3); Fx.kind('anbAsh', { x: CL.x, y: CL.y + 100, w: 34, h: 16, n: 26, t0: F.t, life: 1.6 }); });
      G.fing.forEach((T, i) => { Sp('anbFing', T, { i }); due(a, T, () => { Fx.kind('anbAsh', { x: CL.x + 3, y: CL.y + 36 + 7 * i, w: 14, h: 8, n: 12, t0: F.t, life: 1.2 }); if (i === 2) { F.anbHand = 1; F.anbJolt = F.t; } }); }); for (let i = 0; i < 5; i++) Sp('anbAirStep', G.back + 0.1 + (G.home - G.back - 0.25) * (i + 0.6) / 5, { i: 4 - i });
      Sp('nobCloth', G.out + 0.1); Sp('anbHandsS', G.dust); due(a, G.dust, () => { N3.shake(17, 0, 0.8); Fx.kind('anbRing', { floor: true, x: u.x, y: u.y, R: 300, t0: F.t, life: 0.9 }); Fx.kind('anbRing', { floor: true, x: u.x, y: u.y, R: 170, t0: F.t + 0.08, life: 0.7 }); Fx.kind('anbSplit', { floor: true, x: u.x, y: u.y + 1, d: -1, n: 5, short: true, t0: F.t, life: 5, sd: 3 }); Fx.kind('anbRocks', { x: u.x, y: u.y + 3, n: 14, v: 150, w: 70, sd: 21, big: 1, t0: F.t, life: 1.4 }); for (let i = -3; i < 4; i++) if (i) Fx.dust({ x: u.x + i * 22, y: u.y + 2, dir: Math.sign(i), n: 9, t0: F.t + 0.02 * Math.abs(i) }); });
    },
  });
  // ================================================================ how he comes: on the dragon's shoulder, hands in his pockets. Then he steps off it, and the air holds him
  const SE = { x: ST.x + 4, y: ST.y + 1, up: 98 }, play = (n, o) => () => Sfx.play(n, 0, o);
  const come = (u, s) => { const C = ANB_COME; if (s < C.off) return { x: SE.x - 10 * smooth(U(s, C.up, C.off)), y: SE.y, up: SE.up + 10 * smooth(U(s, C.up, C.up + 0.24)), flip: true }; const k = U(s, C.off, C.down), n = stairs(k, 6); return { x: lerp(SE.x - 10, u.x, k), y: lerp(SE.y, u.y, k), up: (SE.up + 10) * (1 - stairs(U(k, 0.18, 1), 5)), flip: true, n }; };
  // ---- how it ends: he sits down, with a bump. It's the best thing that's happened to him in a long time. Then up, and out of your way
  const gone = (u, s, v) => { const K = ANB_GONE, k = smooth(U(s, K.side, K.side + 0.8)), z = v.anbF0 || (v.anbF0 = { x: v.x - u.x, y: v.y - u.y }), w = 1 - E.out(U(s, 0, K.sit)); return { x: u.x + 34 * k + z.x * w, y: u.y - 26 * k + z.y * w, up: s < K.sit ? 0 : s < K.sit + 0.16 ? 3 * Math.sin(Math.PI * U(s, K.sit, K.sit + 0.16)) : 0, flip: true }; };
  const C = ANB_COME, K = ANB_GONE, by = (p, q) => p[0] - q[0];
  ARRIVE.arNobody = { len: C.len, there: true, own: true, keys: [[0, 'anbSit', 0], [C.see - 0.2, 'anbSit', 0], [C.see, 'anbSitL', 0.16], [C.up, 'anbSitL', 0], [C.up + 0.2, 'n3Stand', 0.18], [C.off, 'n3Stand', 0], [C.off + 0.16, 'n3Walk', 0.16], [C.down - 0.1, 'n3Walk', 0], [C.down + 0.1, 'idle', 0.2]], at: () => ({}), cues: [
    ...[0, 1, 2, 3, 4].map(i => { const T = C.off + (C.down - C.off) * (0.18 + 0.82 * (i + 0.6) / 5); return [T, (V, v, Q) => { Sfx.play('anbAirStep', 0, { i: 4 - i }); const w = come(v.u, T - 0.02); Fx.kind('anbRip', { x: w.x - 4, y: w.y - w.up, t0: Q, life: 0.7 }); }]; }), [C.see, play('nobCloth')],
    [C.wing, (V, v, Q) => { Sfx.play('anbWingS', 0); V.shake = { t0: Q, amp: 6, dir: 0, len: 0.4 }; Fx.kind('ntPlume', { x: v.u.x + 12, y: v.u.y - 60, hitBehind: v.u, n: 22, sd: 3, v: 170, t0: Q, life: 3 }); }], ...[0, 1, 2].map(i => [C.wing + 0.3 + 0.12 * i, play('anbPin', { i, g: 0.7 })])].sort(by) };
  ARRIVE.arNobodyB = ARRIVE.arNobodyC = { len: 0.01, there: true, own: true, keys: [], at: () => ({}), cues: [] };
  FALL.arNobody = FALL.arNobodyB = FALL.arNobodyC = { len: K.len, lie: 99, keys: [[0, 'n3Off', 0], [0.16, 'anbCrouch', 0.14], [K.sit, 'anbBump', 0.14, 'in'], [K.glad - 0.1, 'anbBump', 0], [K.glad + 0.3, 'anbGlad', 0.36], [K.glad + 0.94, 'anbGlad', 0], [K.glad + 1.2, 'anbHead', 0.22], [K.up - 0.1, 'anbHead', 0], [K.up + 0.26, 'n3Land', 0.3], [K.up + 0.6, 'idle', 0.28], [K.sky, 'idle', 0], [K.sky + 0.4, 'anbLookU', 0.36], [K.side - 0.1, 'anbLookU', 0], [K.side + 0.14, 'n3Walk', 0.2], [K.side + 0.7, 'n3Walk', 0], [K.side + 0.94, 'idle', 0.22]], at: () => ({}), cues: [
    [0.1, play('anbStepS')], [K.sit, (V, v, Q) => { Sfx.play('anbBumpS', 0); V.shake = { t0: Q, amp: 5, dir: 0, len: 0.3, down: true }; N3.dust(v.u.x, v.u.y + 2, 8); }], [K.up + 0.1, play('nobCloth')], [K.side + 0.2, play('anbStepS', { g: 0.7 })], [K.side + 0.5, play('anbStepS', { g: 0.7 })]] };
  const scene = (v, t) => { const u = v.u, F = View.F; if (!anbIs(u) || !F) return null; if (v.fallT != null) return v.fallFromT === v.fallT && v.fallShownT != null ? gone(u, Math.max(0, t - Math.max(v.fallT, v.fallShownT)), v) : null; const t0 = F.arrive && F.arrive[u.id]; return u.kind === 'arNobody' && t0 != null && t < t0 + C.down ? come(u, Math.max(0, t - t0)) : null; };
  // (the camera: on him up there until he has noticed, down with him, and out as the wing comes)
  if (typeof introCam === 'function') { const ic = introCam; introCam = function (F, t) {
    const I = F && F.intro, u = I && I.foe, t0 = u && u.kind === 'arNobody' && F.arrive ? F.arrive[u.id] : null; if (t0 == null || I.reduced || t >= I.end) return ic.apply(this, arguments); const s = t - t0, w = come(u, clamp(s, 0, C.down)), k = smooth(U(s, C.off, C.off + 0.5)), a = smooth(U(s, C.wing - 0.1, C.wing + 0.3)), b = smooth(clamp((t - t0 - C.len + 0.35) / Math.max(0.1, I.end - t0 - C.len + 0.35), 0, 1));
    const A = { x: lerp(500, w.x - 24, k), y: lerp(152, w.y - w.up - 34, k), z: lerp(2.1 + 0.16 * U(s, -0.4, C.off), 2, k) }; const z = lerp(lerp(A.z, 1.4, a), 1, b); return { x: Math.min(lerp(lerp(A.x, 430, a), AW / 2, b), AW - AW / 2 / z), y: lerp(lerp(A.y, 222, a), AH / 2, b), z };
  }; }
  { const c0 = View.camTarget; View.camTarget = function (t) { const F = this.F, I = F && F.intro, u = I && I.foe, t0 = u && u.kind === 'arNobody' && F.arrive ? F.arrive[u.id] : null; return t0 != null && !I.reduced && t < Math.min(I.end, t0 + C.len + 0.3) ? { x: AW / 2, y: AH / 2, z: 1 } : c0.apply(this, arguments); }; }
  const hook = () => { if (View.posHook && View.posHook.anbU) return; const h0 = View.posHook, h = function (v, t) { return scene(v, t) || (h0 ? h0.call(this, v, t) : null); }; if (h0) for (const k in h0) h[k] = h0[k]; h.anbU = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); if (this.F && anbOf(this.F)) hook(); return r; };
  const on0 = View.on; View.on = function (e) { const r = on0.call(this, e); if (e.type === 'anbForm' && !e.quick) { Sfx.play('anbFormS', 0); const v = this.of(e.unit); if (v) this.lights.push({ x: v.x, y: v.y - (v.lift || 0) * -1 - 30, r: 130, col: [255, 246, 226], a: 0.2, t0: this.F.t, life: 0.8 }); } return r; };
  // ================================================================ the pictures and the sounds
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
  Object.assign(FX_KINDS, {
    // where he puts his foot, and there's nothing there: the air gives a little, in his colours
    anbRip(q, e, u, dt) { const k = U(dt, 0, e.life), OIL = ['#58e8b4', '#f080c8', '#6a8cf8']; for (let j = 0; j < 2; j++) { const r = 3 + (15 - 5 * j) * E.out(k), n = 34; for (let i = 0; i < n; i++) { if (hash2(i, j, 5) < k * 1.15 - 0.1) continue; const g = i / n * TAU; px(q, e.x + Math.cos(g) * r, e.y + Math.sin(g) * r * 0.32, 2, 1, i % 3 ? '#ffffff' : OIL[(i / 3 | 0) % 3]); } } },
    anbAsh(q, e, u, dt) { for (let i = 0; i < e.n; i++) { const h = k => hash2(i, Math.round(e.x), k), t = dt - h(1) * 0.7; if (t < 0) continue; const x = e.x + (h(2) - 0.5) * e.w + (h(3) - 0.5) * 16 * t, y = e.y - (h(4) - 0.5) * e.h + 20 * t + 62 * t * t, f = ST.y + 2 + 8 * h(5); if (dt > e.life - 0.8 && h(6) < (dt - e.life + 0.8) / 0.8) continue; const s = h(7) > 0.7 ? 3 : 2; px(q, x, Math.min(y, f), s, s - 1, h(8) > 0.6 ? '#a49a9e' : h(8) > 0.3 ? '#6e646c' : '#453c48'); } },
  });
  Object.assign(SOUNDS, {
    anbPin(S, t, o = {}) { const g = o.g || 1, i = o.i || 0; S.thump(t, { f0: 190, f1: 60, dur: 0.16, gain: 0.26 * g }); S.ring(t, { f: 523 * Math.pow(2, i / 6), dur: 0.9, gain: 0.03 * g }); S.burst(t, { dur: 0.03, f: 1800, q: 1, gain: 0.1 * g }); },
    anbAirStep(S, t, o = {}) { const f = [392, 440, 523, 587, 659][(o.i || 0) % 5]; S.tone(t, 0.5, { type: 'sine', f0: f, f1: f, gain: 0.065, attack: 0.01 }); S.burst(t, { dur: 0.04, f: 900, q: 1, gain: 0.065 }); },
    anbTouch(S, t) { S.ring(t, { f: 147, dur: 2.2, gain: 0.03 }); S.ring(t + 0.02, { f: 220, dur: 1.8, gain: 0.016 }); },
    anbOpenS(S, t) { S.scrape(t, { dur: 0.7, f0: 130, f1: 90, q: 1.2, gain: 0.13, flutter: 18 }); S.debris(t + 0.1, 16, 1.1, 260, 1200, 0.035); S.thump(t, { f0: 80, f1: 40, dur: 0.4, gain: 0.24 }); },
    anbLiftS(S, t) { [147, 220, 294, 440].forEach((f, i) => S.ring(t + 0.03 * i, { f, dur: 2.2, gain: 0.022 })); S.noise(t, 0.7, { filter: 'bandpass', f0: 1200, f1: 300, gain: 0.16 }); S.thump(t, { f0: 70, f1: 30, dur: 0.7, gain: 0.3 }); },
    anbFing(S, t, o = {}) { S.burst(t, { dur: 0.03, f: 900 - 90 * (o.i || 0), q: 1.4, gain: 0.91 }); S.scrape(t, { dur: 0.14, f0: 220, f1: 150, q: 1.4, gain: 0.49, flutter: 14 }); S.debris(t + 0.04, 4, 0.3, 500, 1500, 0.02); },
    // (his hands come out, and that's all it is)
    anbHandsS(S, t) { S.thump(t, { f0: 90, f1: 20, dur: 1.4, gain: 0.55 }); S.noise(t, 1.2, { filter: 'lowpass', f0: 900, f1: 90, gain: 0.36 }); S.burst(t, { dur: 0.06, f: 500, q: 0.6, gain: 0.15 }); S.debris(t + 0.12, 16, 1, 240, 1400, 0.04); S.noise(t + 0.1, 1.4, { filter: 'highpass', f0: 5200, f1: 2600, gain: 0.02 }); },
    anbFormS(S, t) { S.ring(t, { f: 196, dur: 2.4, gain: 0.03 }); S.ring(t + 0.01, { f: 294, dur: 2, gain: 0.02 }); S.tone(t, 1.4, { type: 'sine', f0: 98, f1: 98, gain: 0.06, attack: 0.02 }); },
    anbWingS(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 300, f1: 1300, gain: 0.4 }); S.thump(t, { f0: 120, f1: 44, dur: 0.4, gain: 0.3 }); S.noise(t + 0.1, 0.8, { filter: 'highpass', f0: 3600, f1: 5200, gain: 0.03 }); },
    anbBumpS(S, t) { S.thump(t, { f0: 120, f1: 46, dur: 0.26, gain: 0.36 }); S.burst(t, { dur: 0.05, f: 520, q: 0.8, gain: 0.12 }); S.debris(t + 0.03, 5, 0.3, 400, 1200, 0.02); },
  });
}
