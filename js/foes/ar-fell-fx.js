'use strict';
// THE ONE WHO FELL (docs/plan/88-arena-salt-glass-last.md 4.3): what it does, move by move, and everything round it. The small one's body: ar-fell.js, the tall one and its moves: ar-fell-up.js, the rules: ar-fell-moves.js, shapes and words: ar-fell-hooks.js.
//
// A move is a part C, written by FWN_DO[id](C, T, M) from the plan:
//   C.go(from, till, where, how)      its way through the street (fwnWay)
//   C.p(when, pose, how long, ease)   one of Ash's poses
//   C.cut(i, wind, strike, after, o)  the i-th hit: it draws back, shakes, snaps in and sticks. The last bit before a hit always takes the same time, whatever the rhythm
//   C.at(i, side, dx, z)              the place next to whoever that hit is for (side 1: in front of them)
//   C.fx(layer, fn(q, s, t, S))       what else is drawn: 'sky' behind the houses, 'wall' on them, 'floor', 'mid' just behind the one that's hit, 'front'
//   C.street(fn(st, s))               lamps and doors · C.snd / C.shake what's heard and felt
const FWN_H = { x: FWN_HOMEX, y: 288, z: 0 }, fwnLampAt = (i, dx = 0) => ({ x: FWS.lamps[i] + dx, y: FWS.ly, z: FWS.lh }), FWN_DO = {};
function fwnPart(M, H = FWN_H) {
  const C = { W: [], K: [], cuts: [], X: [], H, S: [], snd: [], cam: [], T: M.T, M }, T = M.T, who = M.who; C.at = (i, sd = 1, dx = 39, z = 0, dy = 0.7) => { const g = who[Math.min(i, who.length - 1)]; return { x: g.x + sd * dx, y: g.y + dy, z }; };
  C.go = (a, b, to, o = {}) => { C.W.push([a, b, to, o]); return C; }; C.p = (t, n, d = 0.12, e) => { C.K.push([t, n, d, e]); return C; }; C.fx = (l, fn) => { C.X.push([l, fn]); return C; }; C.street = fn => { C.S.push(fn); return C; }; C.say = (t, n, o, k) => { C.snd.push([t, n, o, k]); return C; };
  C.cut = (i, w, st, f, o = {}) => { const t = T[i], gap = i ? t - T[i - 1] : 9, h = o.h ?? Math.min(0.3, gap - 0.23), wd = o.wd ?? Math.min(0.16, Math.max(0.05, gap - h - 0.15)); if (w) C.p(t - h, w, wd, 'out'); C.p(t, st, o.d ?? 0.055, 'in'); C.p(t + 0.075, st, 0.07); if (f) C.p(t + 0.15, f, 0.075, 'out'); C.cuts.push({ i, t, a: t - 0.038, b: t + (o.tail ?? 0.13), big: o.big, reach: o.reach }); return C; };
  // home again: down, up and over, a turn in the air, and it skids
  C.look = (a, b, z = 1.55, o = {}) => { if (b - a > 0.2) C.cam.push([a, b, z, o]); return C; };          // (close on it from a, and wide again by b)
  C.home = (t, o = {}) => { const d = o.d || 0.5, L = C.W[C.W.length - 1]; C.p(t + 0.1, 'brCoil', 0.1, 'out').p(t + 0.2, 'hop', 0.07, 'out').p(t + 0.1 + d * 0.62, o.pose || 'psHang63', 0.14).p(t + 0.1 + d, 'reLow63', 0.07, 'in').p(t + 0.3 + d, 'ready', 0.16).p(t + 0.62 + d, 'idle', 0.3); C.go(t + 0.1, t + 0.1 + d, { x: H.x - 14, y: H.y, z: 0 }, { hop: o.hop ?? 46, turn: o.turn ?? -1, e: 'lin', fl: 1, fs: o.fs ?? 0.3 }); C.go(t + 0.1 + d, t + 0.32 + d, H, { e: 'out' }); C.say(t + 0.1, 'fwnLeap').say(t + 0.1 + d, 'fwnLand'); C.end = t + 0.62 + d; void L; return C; };
  return C;
}

// ================================================================ your own skills, the way it does them
Object.assign(FWN_DO, {
  // off a lamp, past you, and back over you
  fwnChain(C, [a, b, c]) {
    C.p(0.14, 'brCoil', 0.13, 'out').p(0.24, 'hop', 0.07, 'out').p(0.46, 'psHang63', 0.14).p(0.6, 'brCoil', 0.08, 'in').go(0.14, 0.58, fwnLampAt(2), { hop: 42, turn: -1 }).say(0.14, 'fwnLeap').say(0.58, 'fwnPerch');
    C.look(0.34, a - 0.46).p(a - 0.56, 'gatherA63', 0.22).go(a - 0.42, a - 0.02, C.at(0, 1), { hop: 44, turn: 1, e: 'in' }).say(a - 0.42, 'fwnLeap').cut(0, 'gatherA63', 'cutA', 'followA', { h: 0.2 });
    C.go(a + 0.13, b - 0.05, C.at(1, -1), { e: 'io', cy: 9, fl: -1, fs: 0.6 }).cut(1, 'gatherB63', 'cutB', 'followB'); C.go(b + 0.13, c - 0.03, C.at(2, 1, 41), { hop: 62, turn: 1, fl: 1, fs: 0.55 }).cut(2, 'coilC63', 'cutC', 'followC63lo', { big: true, h: 0.2 }).home(c + 0.44);
  },
  // back to the far end, and through you with one step. The blade has been on the stones all the way
  fwnQuick(C, [a]) {
    const g = C.at(0), far = { x: 588, y: 290, z: 0 }; C.p(0.12, 'brCoil', 0.1, 'out').p(0.24, 'hop', 0.08).go(0.1, 0.5, far, { hop: 34, turn: -1 }).p(0.5, 'reLow63', 0.08, 'in').say(0.1, 'fwnLeap').say(0.5, 'fwnLand'); C.look(0.3, a - 0.42, 1.6, { dx: -30 }).p(0.72, 'qsG63', 0.2).go(a - 0.3, a, g, { e: 'in' }).say(a - 0.3, 'fwnDash').cut(0, null, 'qsCut', 'qsF62', { d: 0.05, tail: 0.1, reach: 2.4, big: true });
    C.go(a + 0.09, a + 0.62, { x: Math.max(30, g.x - 170), y: g.y + 6, z: 0 }, { e: 'out3', fl: -1, fs: 0.42 }).p(a + 0.42, 'qsSink63lo', 0.2).say(a + 0.12, 'fwnSkid'); C.home(a + 0.74, { hop: 96, turn: 2, d: 0.62, fs: 0.75 });
    C.fx('floor', (q, s, t, S) => { fwnDrag(q, C, s, t, 0.5, a - 0.02, 1); fwnDrag(q, C, s, t, a + 0.09, a + 0.62, -1); void S; });
  },
  // along the front of the houses, and up through you from right down on the stones
  fwnRise(C, [a, b]) {
    const g = C.at(0), y = 205, x1 = Math.min(500, g.x + 92), st = a - 1.12; C.p(0.1 + st, 'brCoil', 0.1, 'out').p(st + 0.24, 'brDart63', 0.12).go(st + 0.1, st + 0.34, { x: 520, y, z: 6 }, { hop: 14, e: 'io' }).go(st + 0.34, a - 0.36, { x: x1, y, z: 22 }, { hop: 34, run: true, r: -9 }).say(st + 0.12, 'fwnLeap').say(st + 0.36, 'fwnWall');
    C.p(a - 0.3, 'brTurnA', 0.1).go(a - 0.36, a - 0.13, C.at(0, 1, 44), { hop: 16, turn: 0, e: 'lin' }).cut(0, 'reLow63', 'reRise', 'reUp', { h: 0.13, wd: 0.1 }).go(a - 0.02, a + 0.2, C.at(0, 1, 39, 44), { e: 'out' });
    C.go(a + 0.2, b - 0.01, C.at(1, 1, 40), { hop: 34, turn: 1, e: 'in' }).cut(1, 'reApex63', 'reSlam', 'reSlamF63lo', { big: true, h: 0.17 }).home(b + 0.4); C.fx('wall', (q, s, t) => fwnWallFire(q, C, s, t, st + 0.34, a - 0.36));
  },
  // up against a door, and off it like a shot
  fwnHeart(C, [a]) {
    const d = { x: 462, y: 206, z: 22 }, g = C.at(0, 1, 41); C.p(0.12, 'brCoil', 0.1, 'out').p(0.24, 'hop', 0.08).go(0.1, 0.5, d, { hop: 40, turn: -1 }).p(0.5, 'hfCoil63', 0.1, 'in').say(0.1, 'fwnLeap').say(0.5, 'fwnDoor').look(0.3, a - 0.4, 1.6, { dx: -26 }); C.go(a - 0.2, a, g, { e: 'in' }).say(a - 0.2, 'fwnDoor', { k: 1.2 }).say(a - 0.18, 'fwnDash').cut(0, null, 'hfThrust', null, { d: 0.09, big: true, reach: 2.6 });
    C.p(a + 0.34, 'hfThrustF63lo', 0.2, 'out').go(a + 0.1, a + 0.36, C.at(0, -1, 44), { e: 'out', cy: 6 }).home(a + 0.62, { hop: 74, turn: 1, fs: 0.6, d: 0.56 }); C.street((st, s) => { st.door[3] = Math.max(st.door[3], 0.7 * fwnPulse(s, 0.5, 0.35), 0.9 * fwnPulse(s, a - 0.2, 0.4)); });
  },
  // onto the lamp in front of the moon, down in the middle of you, twice round
  fwnWheel(C, [a, b], M) {
    const L = [...new Set(M.who)], m = L.length > 1 ? { x: L.reduce((q, h) => q + h.x, 0) / L.length + 6, y: L.reduce((q, h) => q + h.y, 0) / L.length + 1, z: 0 } : C.at(0); C.p(0.14, 'brCoil', 0.13, 'out').p(0.26, 'hop', 0.08).p(0.5, 'psHang63', 0.14).go(0.14, 0.66, fwnLampAt(1), { hop: 40, turn: -2 }).p(0.68, 'brCoil', 0.09, 'in').say(0.14, 'fwnLeap').say(0.66, 'fwnPerch');
    C.look(0.4, a - 0.6, 1.6).p(a - 0.6, 'cwLow63', 0.2).go(a - 0.56, a - 0.14, m, { hop: 46, turn: 2, e: 'in' }).say(a - 0.56, 'fwnLeap').say(a - 0.5, 'fwnWhirl').cut(0, 'cwLow63', 'cwCut', 'cwCutF', { h: 0.12, wd: 0.1 }).cut(1, 'reLow63', 'reRise', 'reUp', { big: true }).go(b - 0.02, b + 0.24, Object.assign({}, m, { z: 34 }), { e: 'out' }).go(b + 0.24, b + 0.44, m, { e: 'in' }).p(b + 0.46, 'cwLand63lo', 0.1, 'in').home(b + 0.52, { hop: 92, turn: -2, d: 0.62, fs: 0.1 });
    C.fx('floor', (q, s, t) => { fwnRing(q, m, s - a, t, 1, -1); fwnRing(q, m, s - b, t, 2, -1); }).fx('front', (q, s, t) => { fwnRing(q, m, s - a, t, 1, 1); fwnRing(q, m, s - b, t, 2, 1); });
  },
  // from in front of you, then from behind: an X
  fwnBrand(C, [a, b]) {
    C.p(0.2, 'brandG63', 0.2).p(a - 0.62, 'brandG63', 0.1).go(0.06, 0.5, { x: 520, y: 288, z: 0 }, { e: 'out' }).say(0.2, 'fwnFlare').look(0.12, a - 0.5, 1.65, { dx: -24 }); C.p(a - 0.3, 'brDart63', 0.12).go(a - 0.42, a - 0.02, C.at(0, 1), { e: 'in', run: true }).say(a - 0.42, 'fwnDash').cut(0, 'brandG63', 'brandCut', 'brandF', { h: 0.15, wd: 0.1 });
    C.go(a + 0.1, b - 0.06, C.at(1, -1), { e: 'io', cy: 10, fl: -1, fs: 0.55 }).cut(1, 'brandLow63', 'brandRise', 'brandHigh62', { big: true }).go(b, b + 0.24, C.at(1, -1, 42, 40), { e: 'out' }).go(b + 0.24, b + 0.42, C.at(1, -1, 48), { e: 'in' }).p(b + 0.44, 'brandSink63lo', 0.12).home(b + 0.52, { hop: 70, turn: 1, fs: 0.6, d: 0.56 });
  },
  // three passes, and something to kick off at the end of each
  fwnRush(C, [a, b, c]) {
    const g = C.at(0), l = { x: 30, y: g.y + 2, z: 0 }, r = { x: 392, y: 219, z: 34 }; C.p(0.12, 'brCoil', 0.1, 'out').go(0.08, 0.4, { x: 524, y: 219, z: 44 }, { hop: 16, e: 'out' }).p(0.4, 'brCoil', 0.1).say(0.08, 'fwnLeap').say(0.4, 'fwnPerch'); C.p(a - 0.18, 'brDart63', 0.1).go(a - 0.26, a, g, { e: 'in' }).say(a - 0.26, 'fwnDash').cut(0, null, 'brPassA', 'brSkidA', { d: 0.07, tail: 0.09, reach: 2.2 });
    C.go(a + 0.07, a + 0.3, l, { e: 'out', fl: -1, fs: 0.7 }).p(a + 0.36, 'brTurnA', 0.1).say(a + 0.1, 'fwnSkid').p(b - 0.24, 'brDartB63', 0.12).go(b - 0.2, b, C.at(1, -1), { e: 'in' }).say(b - 0.2, 'fwnDash').cut(1, null, 'brPassB', 'brSkidB', { d: 0.07, tail: 0.09, reach: 2.2 });
    C.go(b + 0.07, b + 0.3, r, { e: 'out', hop: 12, fl: 1, fs: 0.75 }).p(b + 0.32, 'brFlickG63', 0.12).say(b + 0.3, 'fwnPerch').go(c - 0.2, c, C.at(2, 1), { e: 'in' }).say(c - 0.2, 'fwnDash').cut(2, null, 'brFlick', 'brFlickF', { d: 0.07, big: true, reach: 2.4 }).p(c + 0.4, 'brFlickS63lo', 0.16).home(c + 0.5);
  },
  // round you and up, and straight down
  fwnSpiral(C, T) {
    const n = T.length, a = T[0], N = ['ps1', 'ps2', 'ps3', 'ps4', 'ps5']; C.p(0.14, 'brCoil', 0.13, 'out').go(0.12, 0.5, { x: 420, y: 306, z: 0 }, { hop: 30, turn: -1 }).p(0.5, 'reLow63', 0.1, 'in').say(0.12, 'fwnLeap').p(a - 0.36, 'brDart63', 0.12).go(a - 0.46, a - 0.03, C.at(0, 1), { e: 'in', run: true }).say(a - 0.46, 'fwnDash');
    for (let i = 0; i < n - 1; i++) { const sd = i & 1 ? -1 : 1; if (i) C.go(T[i - 1] + 0.11, T[i] - 0.05, C.at(i, sd, 38, 3 + i * 4), { hop: 10 + i * 3, e: 'io', cy: i & 1 ? 12 : -10, fl: sd, fs: 0.5 }); C.cut(i, N[i] + 'G63', N[i] + 'C', N[i] + 'F', { h: i ? 0.17 : 0.15, wd: i ? 0.08 : 0.1, tail: 0.11 }); }
    const z = T[n - 1], y = T[n - 2]; C.go(y + 0.11, z - 0.3, C.at(n - 1, 1, 34, 104), { e: 'out', turn: 1, fl: 1, fs: 0.3 }).p(y + 0.34, 'psHang63', 0.14).p(z - 0.14, 'psCoil63', 0.1).go(z - 0.14, z, C.at(n - 1, 1, 40), { e: 'in' }).say(y + 0.12, 'fwnLeap').cut(n - 1, null, 'psSlam', 'psSlamF63lo', { big: true, d: 0.05 }).home(z + 0.46);
    C.fx('mid', (q, s, t) => fwnHelix(q, C, s, t, T));
  },
  // off a lamp and down on one knee. It pulls every light in the street together over its sword, goes up with it and brings it down on all of you
  fwnSun(C, [a], M) {
    const L = M.who, x = Math.max(...L.map(h => h.x)) + 42, y = L.reduce((q, h) => q + h.y, 0) / L.length, up = { x: 352, y: 246, z: 0 }; C.p(0.14, 'brCoil', 0.13, 'out').p(0.24, 'hop', 0.08).go(0.14, 0.5, fwnLampAt(3), { hop: 36, turn: -1 }).p(0.5, 'brCoil', 0.08).say(0.14, 'fwnLeap').say(0.5, 'fwnPerch').go(0.6, 0.98, up, { hop: 40, turn: 2 }).p(0.72, 'psHang63', 0.08).p(0.98, 'reLow63', 0.08, 'in').say(0.6, 'fwnLeap').say(0.98, 'fwnLand');
    C.look(0.8, a - 0.62, 1.4, { x: 318, y: 176 }).p(1.26, 'sbLift63', 0.24).p(a - 0.5, 'sbLift63', 0.1).p(a - 0.3, 'sbCoil63', 0.14).go(a - 0.52, a, { x, y, z: 0 }, { hop: 86, e: 'in', turn: 1 }).say(1.1, 'fwnSun', { d: a - 1.6 }).say(a - 0.5, 'fwnLeap').cut(0, null, 'sbTear', 'sbTearF62', { big: true, d: 0.06, reach: 3, tail: 0.18 }).p(a + 0.6, 'sbWatch62', 0.3).home(a + 0.72);
    C.fx('mid', (q, s, t, S) => fwnSunUp(q, C, s, t, a, S)).fx('back', (q, s, t) => fwnWave(q, s - a + 0.07, t, x + 6, 16, Math.min(...L.map(h => h.y)) - 4, 74, 0.74, 0.1)).fx('floor', (q, s, t) => fwnCrack(q, s - a + 0.05, t, x + 8, 18, y + 2)); C.dark = [1.1, a, 0.4]; C.street((st, s) => { const k = clamp((s - 1.1) / 0.8, 0, 1) * (1 - clamp((s - a - 0.5) / 0.8, 0, 1)); for (let i = 0; i < 4; i++) { st.lamp[i] *= 1 - k; st.blue[i] *= 1 - k; } });
  },
  // over you, one from behind, and then what it left behind it gets pulled back in
  fwnBack(C, [a, b]) {
    C.p(a - 1.2, 'brCoil', 0.12, 'out').p(a - 1.0, 'brDart63', 0.12).go(a - 1.2, a - 0.62, C.at(0, 1, 96), { e: 'io', run: true }).say(a - 1.2, 'fwnDash').p(a - 0.5, 'hop', 0.08).go(a - 0.62, a - 0.18, C.at(0, -1), { hop: 66, turn: 1, fl: -1, fs: 0.6 }).say(a - 0.62, 'fwnLeap').cut(0, 'ag_backdraft_2G', 'ag_backdraft_2S', 'ag_backdraft_2F', { h: 0.13, wd: 0.1 });
    C.go(a + 0.12, b - 0.03, C.at(1, 1, 40), { hop: 58, turn: -1, fl: 1, fs: 0.5 }).say(a + 0.12, 'fwnLeap').cut(1, 'ag_backdraft_3G', 'ag_backdraft_3S', 'ag_backdraft_3F', { big: true, h: 0.17 }).p(b + 0.4, 'bdLand63lo', 0.14).home(b + 0.5); C.fx('mid', (q, s, t) => fwnSuck(q, C, s, t, a, b));
  },
  // two for one of you, and the fire goes on to somebody else with it
  fwnRelay(C, [a, b, c], M) {
    const far = M.who[2] !== M.who[0]; C.p(a - 1.2, 'brCoil', 0.12, 'out').p(a - 1.0, 'brDart63', 0.12).go(a - 1.2, a - 0.04, C.at(0, 1), { e: 'in', run: true, cy: 14 }).say(a - 1.1, 'fwnDash').cut(0, 'ag_wildfire_0G', 'ag_wildfire_0S', 'ag_wildfire_0F', { h: 0.2 }).go(a + 0.12, b - 0.05, C.at(1, -1), { cy: 10, e: 'io', fl: -1, fs: 0.5 }).cut(1, 'ag_wildfire_1G', 'ag_wildfire_1S', 'ag_wildfire_1F');
    C.go(b + 0.14, c - 0.03, C.at(2, 1, 41), { hop: far ? 78 : 60, turn: 1, fl: 1, fs: 0.4 }).say(b + 0.14, 'fwnLeap').cut(2, 'ag_wildfire_3G', 'ag_wildfire_3S', 'ag_wildfire_3F', { big: true, h: 0.22 }).home(c + 0.48);
  },
  // on its knees the length of the street, up through you, and down off the top of it
  fwnBreak(C, [a, b]) {
    C.p(0.12, 'brCoil', 0.1, 'out').go(0.08, 0.42, { x: 560, y: 290, z: 0 }, { hop: 26, turn: -1 }).p(0.42, 'reLow63', 0.08, 'in').say(0.08, 'fwnLeap').look(0.25, a - 0.62, 1.6, { dx: -24 }).p(a - 0.6, 'cwLow63', 0.14).go(a - 0.62, a - 0.05, C.at(0, 1), { e: 'out' }).say(a - 0.6, 'fwnSkid').cut(0, 'cwLow63', 'brandRise', 'brandHigh62', { h: 0.12, wd: 0.1 });
    C.go(a, a + 0.36, C.at(0, 1, 30, 96), { e: 'out', turn: -1 }).p(a + 0.34, 'fbVault63', 0.14).p(b - 0.16, 'fbCrown63', 0.14).go(b - 0.17, b, C.at(1, 1, 40), { e: 'in' }).say(a + 0.04, 'fwnLeap').cut(1, null, 'reSlam', 'fbKnee63lo', { big: true, d: 0.05 }).home(b + 0.5); C.fx('floor', (q, s, t) => fwnDrag(q, C, s, t, a - 0.6, a - 0.03, 1));
  },
});
// ================================================================ that run's ultimate, and what it does that isn't yours
Object.assign(FWN_DO, {
  // LAST EMBER: from lamp to lamp, and each one goes out. All of it is in the sword by then
  fwnLast(C, T) {
    const n = T.length, a = T[0], z = T[n - 1], y = T[n - 2], at = [0.46, 0.8, 1.14, 1.48]; C.p(0.12, 'brCoil', 0.11, 'out').p(0.24, 'hop', 0.08).go(0.12, 0.46, fwnLampAt(3), { hop: 34, turn: -1 }).p(0.46, 'brCoil', 0.07, 'in').say(0.12, 'fwnLeap').say(0.46, 'fwnSnuff'); for (let i = 1; i < 4; i++) C.go(at[i] - 0.24, at[i], fwnLampAt(3 - i), { hop: 24, turn: 1 }).p(at[i] - 0.12, 'psHang63', 0.08).p(at[i], 'brCoil', 0.07, 'in').say(at[i], 'fwnSnuff', { k: 1 - i * 0.09 });
    C.go(1.62, 2.02, { x: 344, y: 286, z: 0 }, { hop: 62, turn: 2 }).p(1.78, 'psHang63', 0.1).p(2.02, 'ulLow', 0.08, 'in').say(1.62, 'fwnLeap').say(2.02, 'fwnLand').p(2.26, 'ulCall', 0.16, 'out').p(a - 0.4, 'ulCall', 0.1).say(2.1, 'fwnFlare').look(1.9, a - 0.42, 1.6, { dx: -20 }); C.go(a - 0.34, a - 0.02, C.at(0, 1), { e: 'in' }).say(a - 0.34, 'fwnDash');
    fwnFlurry(C, T, n - 1); C.go(y + 0.12, z - 0.34, C.at(n - 1, 1, 30, 108), { e: 'out', turn: 1, fl: 1, fs: 0.2 }).p(y + 0.34, 'ulHang', 0.14).p(z - 0.15, 'ulCoil', 0.12).go(z - 0.15, z, C.at(n - 1, 1, 41), { e: 'in' }).say(y + 0.12, 'fwnLeap').cut(n - 1, null, 'ulSlam', 'ulSlamF', { big: true, d: 0.05, reach: 2.8 }).home(z + 0.6);
    C.hot = s => (s > 0.4 && s < z + 0.3 ? 1 : null); C.dark = [0.5, z, 0.34]; C.fx('front', (q, s, t, S) => at.forEach((T1, i) => fwnToBlade(q, s, t, T1 - 0.05, FWS.lamps[3 - i], FWS.ly - 88, C, S, i))); C.street((st, s) => { for (let i = 0; i < 4; i++) { const k = clamp((s - at[i]) / 0.14, 0, 1) * (1 - clamp((s - z - 0.7) / 0.7, 0, 1)); st.lamp[3 - i] *= 1 - k; st.blue[3 - i] *= 1 - k; } });
  },
  // TWIN EMBERS: fire out from under two of the doors, one for each hand
  fwnTwin(C, T) {
    const [a, b, c] = T, h = { x: 486, y: 288, z: 0 }; C.p(0.12, 'brCoil', 0.11, 'out').p(0.22, 'hop', 0.08).go(0.1, 0.44, h, { hop: 30, turn: -1 }).p(0.44, 'kneel', 0.08, 'in').say(0.1, 'fwnLeap').say(0.44, 'fwnLand').say(0.7, 'fwnDoor').say(1.1, 'fwnDoor').look(1.3, a - 0.5, 1.6, { dx: -26 }); C.p(1.5, 'kneel', 0.1).p(1.66, 'ulLow', 0.1, 'out').p(2.0, 'ulCall', 0.16, 'out').say(1.5, 'fwnFlare').say(1.95, 'fwnFlare').p(a - 0.4, 'ulCall', 0.1);
    C.go(a - 0.36, a - 0.02, C.at(0, 1), { e: 'in' }).say(a - 0.36, 'fwnDash').cut(0, 'flG', 'fl1', 'fl1h', { h: 0.16, reach: 2.2 }).go(a + 0.13, b - 0.05, C.at(1, -1), { e: 'io', cy: 10, fl: -1, fs: 0.5, hop: 16 }).cut(1, 'flG', 'fl2', 'fl2h', { reach: 2.2 }).go(b + 0.12, c - 0.3, C.at(2, 1, 30, 100), { e: 'out', turn: 1, fl: 1, fs: 0.3 }).p(b + 0.34, 'ulHang', 0.14).p(c - 0.14, 'ulCoil', 0.12).go(c - 0.14, c, C.at(2, 1, 41), { e: 'in' }).say(b + 0.12, 'fwnLeap').cut(2, null, 'ulSlam', 'ulSlamF', { big: true, d: 0.05, reach: 2.8 }).home(c + 0.6);
    C.twin = [1.52, c + 0.9]; C.hot = s => (s > 1.52 && s < c + 0.3 ? 1 : null); C.dark = [0.6, c, 0.3]; C.fx('floor', (q, s, t) => [[1, 0.7, 1.52], [4, 1.1, 1.96]].forEach(([d, p, e], i) => fwnRunFire(q, s, t, FWS.doors[d], p, e, h, i))); C.street((st, s) => [[1, 0.7], [4, 1.1]].forEach(([d, p]) => { st.door[d] = Math.max(st.door[d], clamp((s - p + 0.3) / 0.3, 0, 1) * (1 - clamp((s - p - 0.9) / 0.4, 0, 1))); }));
  },
  // FURNACE HEART: it walks at you, hotter with every beat, and then it doesn't stop
  fwnFurn(C, T) {
    const n = T.length, a = T[0], B = [0.5, 1.05, 1.55, 2.0, 2.35], X = i => lerp(FWN_H.x, C.at(0).x + 120, i / 4); B.slice(0, 4).forEach((t, i) => C.go(t - 0.3, t, { x: X(i + 1), y: lerp(288, C.at(0).y, (i + 1) / 4), z: 0 }, { e: 'out', run: true }).p(t + 0.04, i & 1 ? 'brDart63' : 'brDartB63', 0.12, 'in').say(t, 'fwnBeat', { k: 0.9 + i * 0.1 })); C.say(B[4], 'fwnBeat', { k: 1.4 }).p(2.35, 'ulCall', 0.18, 'out').p(a - 0.36, 'ulCall', 0.1).look(1.5, a - 0.42, 1.7, { dx: -16 });
    C.go(a - 0.3, a - 0.02, C.at(0, 1), { e: 'in' }).say(a - 0.3, 'fwnDash'); const N = [4, 5, 6, 18, 25, 45], sd = [1, -1, 1, 1, -1, 1]; for (let i = 0; i < n; i++) { const g = i ? T[i] - T[i - 1] : 0, k = 'ag_furnace_' + N[i]; if (i) C.go(T[i - 1] + 0.12, T[i] - 0.04, C.at(i, sd[i], 40), { e: 'io', cy: i & 1 ? 12 : -10, fl: sd[i], fs: 0.5, hop: g > 0.6 ? 74 : 8, turn: g > 0.6 ? 1 : 0 }); C.cut(i, k + 'G', k + 'S', k + 'F', { big: i === n - 1, h: i ? 0.17 : 0.14, wd: i ? 0.08 : 0.1, reach: i === n - 1 ? 2.6 : 2 }); } C.home(T[n - 1] + 0.6);
    C.hot = s => clamp(s / 2.4, 0.2, 1); C.fire = s => 1 + 0.35 * clamp(s / 2.4, 0, 1); C.dark = [0.4, T[n - 1], 0.36]; C.fx('mid', (q, s, t, S) => { const m = S.men[0]; for (const b of B) { const g = s - b; if (g < 0 || g > 0.5 || !m) continue; const k = g / 0.5; fwnFire0(m.x - 70, m.y - 96, 140, 104); const P = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; P.push([m.x + u * (16 + 34 * k), m.y - 5 + 5 * (1 - u * u), (74 - 52 * Math.abs(u)) * Math.sin(Math.PI * Math.min(1, 0.24 + k * 0.8)), 1.02 - 0.5 * k]); } fwnCurtain(P, t, 3, 0); fwnFire1(q, FWN_B, 0.27); } });
  },
  // FIRST FALL: it comes at you, its knees go, and it's up out of that with the sword already moving
  fwnFirst(C, [a]) {
    const g = C.at(0), k = { x: Math.min(430, g.x + 104), y: g.y, z: 0 }; C.go(0.06, 0.5, { x: lerp(FWN_H.x, k.x, 0.62), y: lerp(288, k.y, 0.6), z: 0 }, { run: true, e: 'out' }).p(0.2, 'brDart63', 0.14).p(0.52, 'slip', 0.14).go(0.5, 0.84, k, { e: 'out' }).p(0.86, 'kneel', 0.16, 'in').say(0.06, 'fwnDash').say(0.52, 'fwnStumble').say(0.84, 'fwnKnee').look(0.5, a - 0.42, 1.7, { dx: -18 });
    C.p(a - 0.34, 'ulLow', 0.2).p(a - 0.16, 'reLow63', 0.14).go(a - 0.17, a, C.at(0, 1, 40), { e: 'in' }).cut(0, null, 'reRise', 'reUp', { big: true, d: 0.05, reach: 3, tail: 0.16 }).go(a, a + 0.26, C.at(0, 1, 40, 38), { e: 'out' }).go(a + 0.26, a + 0.46, C.at(0, 1, 46), { e: 'in' }).p(a + 0.48, 'cwLand63lo', 0.1, 'in').say(a - 0.5, 'fwnGather').home(a + 0.62);
    C.fire = s => (s < 0.8 ? 1 : lerp(lerp(1, 0.18, clamp((s - 0.8) / 0.3, 0, 1)), 1.5, FWN_EZ.in(clamp((s - a + 0.55) / 0.5, 0, 1)))); C.fx('floor', (q, s, t) => fwnGather(q, s - a + 0.6, t, k.x, k.y));
  },
  // CARRIED HOME: what's left of it lies about in the street behind you, and wants to go back
  fwnHome(C, T, M, a, v) {
    const h = { x: 474, y: 288, z: 0 }, E = M.who.map((g, i) => [clamp(g.x - 92 - (i & 1) * 18, 12, 300), g.y + (i & 1 ? 9 : -9)]); C.p(0.12, 'brCoil', 0.11, 'out').p(0.24, 'hop', 0.08).go(0.1, 0.46, h, { hop: 32, turn: -1 }).p(0.46, 'bracing', 0.1, 'in').say(0.1, 'fwnLeap').say(0.46, 'fwnLand').p(0.86, 'ulCall', 0.2, 'out').say(0.8, 'fwnCall'); const S0 = ['ps1', 'ps2', 'ps3', 'ps4'];
    T.forEach((t, i) => { C.say(t - 0.34, 'fwnEmber', { k: 1 + i * 0.07 }); const on = t + 0.3; C.p(on - 0.02, S0[i] + 'G63', 0.1).p(on + 0.06, S0[i] + 'C', 0.06, 'in').p(on + 0.13, S0[i] + 'F', 0.07); }); const z = T[3]; C.p(z + 0.8, 'ready', 0.3).p(z + 1.2, 'idle', 0.3).go(z + 0.7, z + 1.1, FWN_H, { e: 'io' });
    C.fx('front', (q, s, t) => fwnEmbers(q, s, t, T, M.who, E, h, a)); C.fire = s => { let k = 1; T.forEach((t, i) => { const b = a.blows[i], g = s - t - 0.3; if (g > 0 && b && arThrough(b)) k += 0.5 * Math.exp(-g * 2.2); }); return k; };
  },
  // WHERE YOU FELL: it runs the name of it into the house fronts, and then it does that to you
  fwnFell(C, T, M) {
    const w = String(M.by || '').toUpperCase(), W = fwnWordW(w), n = T.length, a = T[0], x0 = clamp(300 - W, 40, 90), y = 204, st = a - 1.6; C.p(st + 0.12, 'brCoil', 0.11, 'out').p(st + 0.24, 'hop', 0.08).go(st + 0.1, st + 0.5, { x: x0 - 8, y, z: 20 }, { hop: 78, turn: -1, fl: -1, fs: 0.85 }).p(st + 0.5, 'brCoil', 0.08, 'in').say(st + 0.1, 'fwnLeap').say(st + 0.5, 'fwnDoor', { k: 1.3 }); C.go(st + 0.54, st + 1.12, { x: x0 + W + 14, y, z: 20 }, { run: true, e: 'lin', r: -8 }).p(st + 0.6, 'brDart63', 0.08).say(st + 0.56, 'fwnWord').p(st + 1.14, 'brCoil', 0.08);
    C.go(a - 0.42, a - 0.03, C.at(0, 1), { hop: 30, turn: 1, fl: 1, e: 'in' }).say(a - 0.42, 'fwnLeap'); const P = { a: ['gatherA63', 'cutA', 'followA'], b: ['gatherB63', 'cutB', 'followB'], r: ['brandLow63', 'brandRise', 'brandHigh62'], c: ['coilC63', 'cutC', 'followC63lo'] }; for (let i = 0; i < n; i++) { const sd = i & 1 ? -1 : 1, q = P[M.C[i]] || P.a; if (i) C.go(T[i - 1] + 0.13, T[i] - 0.04, C.at(i, sd), { hop: 34 + 12 * (i & 1), turn: i & 1 ? 1 : -1, e: 'io', fl: sd, fs: 0.55 }).say(T[i - 1] + 0.13, 'fwnLeap'); C.cut(i, q[0], q[1], q[2], { h: i ? undefined : 0.18, wd: i ? undefined : 0.12, big: i === n - 1 }); } C.home(T[n - 1] + 0.5);
    C.fx('wall', (q, s, t) => { let hits = 0; for (const h of T) if (s > h) hits++; fwnWord(q, w, x0, 188, s, t, st + 0.56, 0.58 / Math.max(1, w.length), hits / n, T[Math.max(0, hits - 1)]); });
  },
  // GETS UP AGAIN: down on its back, and out. And up, all in one go
  fwnUp(C, [a], M) {
    const x = 474; C.K.push([0, 'hurt', 0.001]); C.p(0.1, 'hurt', 0.1).go(0.02, 0.3, { x: 486, y: 288, z: 0 }, { e: 'out' }).p(0.44, 'kneel', 0.16).say(0.42, 'fwnKnee').p(0.66, 'kneel', 0.1).p(0.86, 'ulCall', 0.16).say(0.84, 'fwnFall'); C.lie = [0.68, 0.86, a - 0.5, a - 0.32]; C.p(a - 0.48, 'ulCall', 0.1).p(a - 0.38, 'hop', 0.07).go(a - 0.5, a - 0.17, { x: x - 24, y: 288, z: 0 }, { hop: 44, e: 'lin' }).p(a - 0.24, 'reApex63', 0.08).p(a - 0.16, 'reSlam', 0.05, 'in').p(a + 0.12, 'reSlamF63lo', 0.14).p(a + 0.8, 'reSlamF63lo', 0.1).p(a + 1.1, 'ready', 0.25).p(a + 1.5, 'idle', 0.3).go(a + 0.8, a + 1.15, FWN_H, { e: 'io' });
    C.cuts.push({ i: 0, t: a - 0.16, a: a - 0.2, b: a - 0.04, big: true, reach: 2.6 }); C.say(a - 0.9, 'fwnSpark').say(a - 0.5, 'fwnWhoomp').say(a - 0.16, 'fwnSlam'); C.fire = s => (s < 0.5 ? 1 : s < a - 0.9 ? 1 - clamp((s - 0.5) / 0.4, 0, 1) : s < a - 0.5 ? 0.14 + 0.12 * Math.sin(s * 30) : lerp(0.4, 1.8, clamp((s - a + 0.5) / 0.12, 0, 1)) - 0.8 * clamp((s - a - 0.3) / 0.6, 0, 1)); C.out = s => clamp((s - 0.6) / 0.4, 0, 1) * (1 - clamp((s - a + 0.52) / 0.08, 0, 1)) * 0.72;
    C.look(0.3, a - 0.56, 1.7, { dx: -20 }); C.dark = [0.7, a - 0.5, 0.42]; C.fx('back', (q, s, t) => fwnWave(q, s - a + 0.16, t, x - 44, 16, Math.min(...M.who.map(h => h.y)) - 4, 74, 0.95)).fx('floor', (q, s, t) => fwnCrack(q, s - a + 0.16, t, x - 40, 20, 292)); C.street((st, s) => { const k = clamp((s - 0.5) / 0.5, 0, 1) * (1 - clamp((s - a + 0.5) / 0.15, 0, 1)); for (let i = 0; i < 4; i++) { st.lamp[i] *= 1 - 0.85 * k; st.blue[i] *= 1 - 0.85 * k; } });
  },
});
// cuts from side to side, each one going past you
function fwnFlurry(C, T, n) { const N = ['fl1', 'fl2', 'fl3', 'fl4']; for (let i = 0; i < n; i++) { const sd = i & 1 ? -1 : 1; if (i) C.go(T[i - 1] + 0.11, T[i] - 0.04, C.at(i, sd, 39, 4 + (i & 1) * 6), { e: 'io', cy: i & 1 ? 12 : -10, fl: sd, fs: 0.5, hop: 12 }); C.cut(i, i ? null : 'flG', N[i % 4], N[i % 4] + 'h', { h: 0.16, tail: 0.1, reach: 2.1, d: 0.07 }); } }
// ================================================================ what goes with them
const fwnPulse = (s, at, d) => (s < at || s > at + d ? 0 : 1 - (s - at) / d);
// sparks where its blade is dragged over the stones: short bright lines, thrown out behind it
function fwnDrag(q, C, s, t, a, b, side) {
  if (s < a || s > b + 0.35) return; const N = 34; for (let i = 0; i < N; i++) { const at = a + (b - a) * (i + hash2(i, 1, 7201)) / N, g = s - at; if (g < 0 || g > 0.3) continue; const w = C.way(at), dir = w.fl > 0 ? 1 : -1, x = w.x + dir * 24 * side, y = w.y + 1, vx = dir * side * (50 + 130 * hash2(i, 2, 7201)), vy = -(40 + 110 * hash2(i, 3, 7201)), X = x + vx * g, Y = Math.min(y + 2, y + vy * g + 420 * g * g), k = 1 - g / 0.3, l = Math.max(2, 9 * k), d = Math.hypot(vx, vy + 840 * g) || 1; for (let j = 0; j < l; j++) { q.fillStyle = j < l * 0.35 ? '#fff0d8' : j < l * 0.7 ? '#ff9a50' : '#e23a24'; q.fillRect(Math.round(X - vx / d * j), Math.round(Y - (vy + 840 * g) / d * j), 1, 1); } }
}
// fire along the wall it ran over: one line of it, dying down behind it
function fwnWallFire(q, C, s, t, a, b) {
  if (s < a || s > b + 0.7) return; const P = []; for (let T = Math.min(b, s); T >= a; T -= 0.012) { const w = C.way(T), g = s - T; if (g > 0.7) break; P.push([w.x, w.y - w.z + 1, g]); } if (P.length < 3) return; const B = fwnBox(P.map(p => [p[0], p[1] - 12]), 22); if (!(B.w > 2 && B.h > 2)) return; fwnHeat(P, 3.6, t, 4, 0.74, 0.6);
  fwnCurtain(P.map(([x, y, g]) => { const k = 1 - g / 0.7; return [x, y + 2, 34 * Math.sin(Math.PI * Math.min(1, 0.2 + (1 - k) * 0.95)), 0.62 + 0.4 * k]; }), t, 2, 24); fwnFire1(q, FWN_B, 0.26);
}
// a ring of fire on the ground round it, thrown off the blade. half -1: the far half, 1: the near one
function fwnRing(q, m, s, t, n, half) {
  if (s < -0.07 || s > 0.42) return; const k = clamp((s + 0.07) / 0.13, 0, 1), f = clamp(s / 0.42, 0, 1), R = (n === 1 ? 74 : 92) * (0.45 + 0.55 * FWN_EZ.out(k)) + 16 * f, ry = R * 0.36, up = n === 1 ? 13 : 13 + 34 * FWN_EZ.out(clamp(s / 0.3, 0, 1)), B = fwnFire0(m.x - R - 20, m.y - up - ry - 34, 2 * R + 40, 2 * ry + 76), N = 46; void B; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI + (half > 0 ? 0 : Math.PI), sw = ((a + s * 16) % TAU) / TAU, x = m.x + Math.cos(a) * R, y = m.y + Math.sin(a) * ry - up; fwnFlame(x, y + 3, 7.5 * (1 - 0.6 * f), (15 + 10 * sw) * (1 - f) + 4, -Math.sin(a) * 9 * -half, t, i % 9, (0.58 + 0.42 * sw) * (1 - f * 0.55)); } fwnFire1(q, n === 1 ? FWN_B : FWN_R, 0.25 + 0.3 * f, half > 0 ? 0.92 : 1);
}
// a rope of fire winding up round you, from cut to cut
function fwnHelix(q, C, s, t, T) {
  const a = T[0], z = T[T.length - 1]; if (s < a || s > z + 0.3) return; const g = C.at(0, 0, 0, 0, 0), P = [], e = Math.min(s, z - 0.12), dn = clamp((s - z + 0.1) / 0.3, 0, 1); for (let u = e; u > Math.max(a, e - 0.85); u -= 0.03) { const k = (u - a) / (z - a), an = k * 15.5, r = 30 + 6 * Math.sin(k * 9); P.push([g.x + Math.cos(an) * r, g.y - 8 - 72 * k + Math.sin(an) * r * 0.3]); } if (P.length < 3) return; fwnBox(P, 14); fwnHeat(P, 6.5 * (1 - dn), t, 5, 0.95 * (1 - 0.7 * dn), 0.5); fwnFire1(q, FWN_B, 0.26);
}
// the sun over its sword, and what's left of it when it comes down
function fwnSunUp(q, C, s, t, a, S) {
  const k = clamp((s - 1.15) / (a - 0.55 - 1.15), 0, 1); if (s < 1.15 || s > a + 0.1 && !FWN_LAG || s > a + 0.5) return; const w = C.way(Math.min(s, a + 0.1)), m = S.men[0], e = m && m.K && m.K.edge, hold = { x: w.x, y: w.y, z: w.z, fl: w.fl, roll: w.roll }, p = e && m.P ? fwnPt(hold, e[1].x, e[1].y) : [w.x, w.y - w.z - 70], r = (6 + 25 * smooth(k)) * (1 + 0.04 * Math.sin(t * 23)) * (1 - smooth(clamp((s - a - 0.1) / 0.4, 0, 1))), fly = clamp((s - a + 0.46) / 0.46, 0, 1), x = p[0], y = p[1] - (6 + 25 * smooth(k)) * 0.72; if (r < 1.5) return; fwnSunAt(q, x, y, r, t, 34 * fly * w.fl, 1 + 0.6 * fly);
  // the light in the lamps goes up to it
  for (let i = 0; i < 4; i++) { const T0 = 1.1 + i * 0.13, u = clamp((s - T0) / 0.5, 0, 1); if (u <= 0 || u >= 1) continue; const lx = FWS.lamps[i], ly = FWS.ly - 88, P = []; for (let g = 0; g < 0.34; g += 0.03) { const z = clamp(u - g, 0, 1), zz = smooth(z); P.push([lerp(lx, x, zz), lerp(ly, y, zz) - 34 * Math.sin(Math.PI * zz)]); } fwnBox(P, 10); fwnHeat(P, 5, t, i, 1, 0.6); fwnFire1(q, FWN_AMB, 0.24); }
}
// arms of fire that wind out of it the same way, and the ball itself: a bright rim, streaks turning in it
function fwnSunAt(q, x, y, r, t, lean = 0, long = 1) {
  fwnFire0(x - 90, y - 90, 180, 180); for (let i = 0; i < 7; i++) { const a0 = i / 7 * TAU + t * 1.5, P = [], l = r * (0.8 + 0.7 * hash2(i, 1, 7221)) * long; for (let g = 1; g >= 0; g -= 0.1) { const rr = r * 0.8 + l * (1 - g), an = a0 - (1 - g) * 1.15; P.push([x + Math.cos(an) * rr + lean * (1 - g), y + Math.sin(an) * rr - 10 * (1 - g)]); } fwnHeat(P, r * 0.36, t, i, 0.86, 0.8); } fwnCoal(x, y, r * 1.18, 0.62); fwnFire1(q, FWN_B, 0.24);
  const R = Math.ceil(r); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.sqrt(i * i + j * j) / r; if (d > 1) continue; const an = Math.atan2(j, i) + (1 - d) * 2.6 - t * 2.2, n = 1 - Math.abs(2 * flbNoise(an * 2.2 + 20, d * 5 + t, 7223) - 1), v = d > 0.86 ? 7.2 : 4.3 + 2.9 * n * (1.1 - 0.5 * d) - 1.2 * Math.max(0, d - 0.6) * 2.5; q.fillStyle = FWN_BC[clamp(Math.floor(v + bayer((Math.round(x) + i) & 7, (Math.round(y) + j) & 7) * 0.9), 1, 7)]; q.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); }
}
const FWN_BC = ['#081036', '#0e2068', '#173aa4', '#2a66e4', '#4c98ff', '#86c8ff', '#c4ecff', '#ffffff'];
const FWN_AMB = ['#3a1a08', '#7a3c10', '#c06a1c', '#f0a038', '#ffd074', '#fff0b8', '#ffffff'].map(PK);
// the fire it left in the air when it went over you, and the way that comes back
function fwnSuck(q, C, s, t, a, b) { if (s < a - 0.4 || s > b + 0.12) return; const g = C.at(0, 0, 0, 0, 0), k = clamp((s - b + 0.24) / 0.24, 0, 1), P = [], w = C.way(s); for (let u = 0; u <= 1; u += 0.06) { const T = lerp(a - 0.18, a - 0.62, u), p = C.way(T), X = lerp(p.x, w.x, FWN_EZ.in(k)), Y = lerp(p.y - p.z - 18, w.y - w.z - 24, FWN_EZ.in(k)); if (T <= s) P.push([X, Y]); } void g; if (P.length < 3) return; fwnBox(P, 16); fwnHeat(P, 8 + 4 * k, t, 6, 0.9 + 0.25 * k, 0.25); fwnFire1(q, FWN_B, 0.28); }

// a wall of fire that goes the length of the street: s from when it sets off, from x0 to x1 in d seconds, h high. It's at its full height the moment it gets anywhere
function fwnWave(q, s, t, x0, x1, y, h, life, d = 0.15) {
  if (s < 0 || s > life) return; const X = lerp(x0, x1, clamp(s / d, 0, 1)), dr = Math.sign(x1 - x0), L = Math.abs(X - x0), D = Math.abs(x1 - x0), P = []; if (L < 4) return; fwnFire0(Math.min(x0, X) - 40, y - h * 1.7 - 10, L + 80, h * 1.7 + 24); for (let u = 0; u <= L; u += 8) { const x = X - dr * u, g = s - d * Math.abs(x - x0) / D, k = clamp(1 - g / (life - d), 0, 1), front = Math.exp(-u / 40); P.push([x, y + 3 * Math.sin(x * 0.05), h * (0.8 + 0.55 * front) * Math.pow(k, 0.6), 0.55 + 0.45 * k + 0.12 * front]); } fwnCurtain(P, t, 5, dr * 30); fwnFire1(q, FWN_B, 0.27);
}
// the stones split along it, and it's burning down there
function fwnCrack(q, s, t, x0, x1, y) {
  if (s < 0 || s > 1.5) return; const n = 34, f = clamp(s / 0.12, 0, 1), a = clamp((1.5 - s) / 0.9, 0, 1); q.save(); for (let i = 0; i < n * f; i++) { const u = i / n, v = (i + 1) / n, X0 = lerp(x0, x1, u), X1 = lerp(x0, x1, v), Y0 = y + 7 * (hash2(i, 1, 7241) - 0.5) * (i ? 1 : 0), Y1 = y + 7 * (hash2(i + 1, 1, 7241) - 0.5), w = 3.4 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.8)) * (0.6 + 0.6 * hash2(i, 2, 7241)); const m = Math.ceil(Math.hypot(X1 - X0, Y1 - Y0)); for (let j = 0; j < m; j++) { const k = j / m, x = Math.round(lerp(X0, X1, k)), yy = lerp(Y0, Y1, k); for (let e = -Math.ceil(w); e <= w; e++) { const an = Math.abs(e) / w; if (an > 1) continue; const l = (1 - an) * a * (0.75 + 0.25 * Math.sin(t * 11 + i)); q.fillStyle = l > 0.62 ? '#dff2ff' : l > 0.4 ? '#6cb4ff' : l > 0.2 ? '#2458d0' : e < 0 ? '#04060f' : '#101a3c'; if (a > bayer(x & 7, Math.round(yy + e) & 7)) q.fillRect(x, Math.round(yy + e * 0.7), 1, 1); } } } q.restore();
}
// a lamp's light, on its way into the sword
function fwnToBlade(q, s, t, T0, lx, ly, C, S, i) { const u = clamp((s - T0) / 0.34, 0, 1); if (u <= 0 || u >= 1) return; const m = S.men[0], e = m && m.K && m.K.edge, p = e ? fwnPt({ x: m.x, y: m.y, z: m.z, fl: m.fl, roll: m.roll }, (e[0].x + e[1].x) / 2, (e[0].y + e[1].y) / 2) : [lx, ly - 30], P = []; for (let g = 0; g < 0.7; g += 0.06) { const z = clamp(u * 1.6 - g, 0, 1), an = z * 7 + i; P.push([lerp(lx, p[0], z) + Math.cos(an) * 15 * (1 - z), lerp(ly, p[1], z) + Math.sin(an) * 9 * (1 - z)]); } fwnBox(P, 12); fwnHeat(P, 5.4 * (1 - 0.5 * u), t, i, 1.05, 0.5); fwnFire1(q, FWN_AMB, 0.24); }
// fire over the stones from under a door to where it's kneeling
function fwnRunFire(q, s, t, dx, a, b, h, i) {
  if (s < a || s > b + 0.5) return; const at = k => [lerp(dx, h.x, k * k * (1.6 - 0.6 * k)) + 16 * Math.sin(k * 7 + i) * (1 - k), lerp(209, h.y, k)], f = clamp((s - a) / (b - a), 0, 1), dn = clamp((s - b) / 0.5, 0, 1), P = []; for (let k = f; k > Math.max(dn * f, f - 0.75); k -= 0.02) P.push(at(k)); if (P.length < 3) return; fwnBox(P.map(p => [p[0], p[1] - 12]), 24); fwnHeat(P, 4.2, t, i, 0.8, 0.4); fwnCurtain(P.map((p, j) => { const u = j / P.length; return [p[0], p[1] + 2, 34 * (1 - u * 0.72) * Math.min(1, 0.22 + j * 0.26), 0.94 - 0.36 * u]; }), t, i, 14); if (f < 1) { const p = P[0], d = P[2][0] < p[0] ? -1 : 1; fwnFlame(p[0] - 1 * d, p[1] + 2, 6.5, 25, 20 * d, t, i + 2, 0.86); } fwnFire1(q, FWN_B, 0.27);
}
// it's pulled in from all round, low over the stones, up to the moment it comes up
function fwnGather(q, s, t, x, y) { if (s < 0 || s > 0.66) return; const k = s / 0.6; fwnFire0(x - 110, y - 34, 220, 62); for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU + 0.4, P = []; for (let g = 0; g < 0.5; g += 0.05) { const z = clamp(k * 1.5 - g, 0, 1), r = 100 * (1 - z), an = a0 + z * 2.4; P.push([x + Math.cos(an) * r, y - 3 + Math.sin(an) * r * 0.26]); } fwnHeat(P, 5.5 * Math.sin(Math.PI * clamp(k, 0.1, 1)), t, i, 0.9, 0.5); } fwnFire1(q, FWN_B, 0.27); }
// the four embers. They lie there, they shiver, and then they go: through whoever's in the way, and into its hand if nobody stops them
function fwnEmbers(q, s, t, T, W, E, h, a) {
  T.forEach((T1, i) => {
    const b = a.blows[i], g = W[i], [ex, ey] = E[i], up = 0.42 + i * 0.09; if (s < up) return; const c = [g.x - 3, g.y - 23], hand = [h.x - 22, h.y - 34], ok = b && b.grade && !arThrough(b), end = T1 + 0.3; if (s > end + 0.02 && !ok || s > T1 + 0.34 && ok) return; const at = z => { if (z < T1 - 0.34) { const r = smooth(clamp((z - up) / 0.4, 0, 1)); return [ex + 1.2 * Math.sin(z * 31 + i) * r, ey - 26 * r + 2 * Math.sin(z * 5 + i)]; } if (z < T1) { const k = FWN_EZ.in((z - T1 + 0.34) / 0.34); return [lerp(ex, c[0], k), lerp(ey - 26, c[1], k) - 6 * Math.sin(Math.PI * k)]; } if (ok) { const k = (z - T1) / 0.34; return [c[0] - 34 * k, c[1] - 46 * k + 40 * k * k]; } const k = (z - T1) / 0.3; return [lerp(c[0], hand[0], k), lerp(c[1], hand[1], k) - 26 * Math.sin(Math.PI * k)]; };
    const p = at(s), P = []; for (let z = 0; z < 0.2; z += 0.0125) P.push(at(s - z)); const r = (i === 3 ? 12 : 9.5) * (ok && s > T1 ? 1 - (s - T1) / 0.34 : 1); let L = 0; for (let j = 1; j < P.length; j++) L += Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]); fwnBox(P.concat([[p[0], p[1] - 24]]), 20); if (L > 14) fwnHeat(P, r * 0.95, t, i, 1, 0.6); fwnCoal(p[0], p[1], r, 1.3); if (L < 60) fwnFlame(p[0], p[1] + 3, r * 0.82, 24 * (1 - L / 80), 0, t, i, 1.05); fwnFire1(q, FWN_AMB, 0.24);
  });
}
// a word burnt into the house fronts, a letter at a time. gone: how much of it has been used up
const fwnWordW = (w, z = fwnWordZ(w)) => { let x = 0; for (const ch of w) x += ch === ' ' ? 5 * z : ((FONT_E.g[ch] || { w: 4 }).w + 1) * z; return x; }, fwnWordZ = w => (fwnWordW(w, 3) > 350 ? 2 : 3);
function fwnWord(q, w, x0, y, s, t, a, step, gone, last) {
  if (s < a || !w) return; const n = w.length, Z = fwnWordZ(w), W = fwnWordW(w, Z); fwnFire0(x0 - 14, y - 66, W + 40, 80); const F = FWN_F, H = F.H, S = F.W, bb = F.b; let x = x0; [...w].forEach((ch, i) => {
    const G = FONT_E.g[ch], wd = ch === ' ' ? 5 * Z : ((G || { w: 4 }).w + 1) * Z, on = clamp((s - a - i * step) / 0.12, 0, 1), off = i / n < gone - 1e-6 ? clamp((s - last) / 0.4, 0, 1) : 0, k = on * (i / n < gone - 1 / 6 ? 0 : 1 - off); if (G && k > 0.02) { G.rows.forEach((row, j) => { for (let c = 0; c < row.length; c++) if (row[c] === '#') for (let e = 0; e < Z * Z; e++) { const X = Math.round(x + c * Z + (e % Z) - F.ox), Y = Math.round(y - 10 * Z + (G.y + j) * Z + Math.floor(e / Z) - F.oy), v = k * (0.78 + 0.34 * flbNoise(X / 5, Y / 6 + t * 6, 7261)) + 0.5 * (1 - on) * on; if (X < 0 || Y < 0 || X >= F.w || Y >= F.h) continue; const o = Y * S + X; if (v > H[o]) H[o] = v; if (X < bb[0]) bb[0] = X; if (X > bb[2]) bb[2] = X; if (Y < bb[1]) bb[1] = Y; if (Y > bb[3]) bb[3] = Y; } }); fwnFlame(x + wd * 0.42, y - 10 * Z + 6, wd * 0.34, (13 + 9 * hash2(i, 2, 7262)) * k + 16 * (1 - on), 5, t, i % 9, 0.7 * k); } x += wd;
  }); fwnFire1(q, FWN_B, 0.27);
}
// ================================================================ what's going on now
let FWN_SCENE = () => null, FWT_MAKE = null;          // (v, t) -> { id: 'come' or 'fall', s } · the tall one's part for a move (ar-fell-up.js)
let FWN_LAG = 0;          // how far the clock it moves by is behind the real one (a counter holds it up)
const FWN_MORE = [], fwnV = () => { const F = typeof View !== 'undefined' && View.F, u = F && F.units.find(fwnIs); return u ? View.of(u) : null; }, fwnActOf = v => { const F = View.F, a = F && (F.act || View.shownLast && View.shownLast(F.t)); return a && a.actor === v.u && a.sf && a.sf.st && a.sf.st.T ? a : null; };
// when a counter got to it, after its last hit
const fwnHitAt = (v, a) => { if (!a || !a.done) return null; const S = v.stagger, h = v.hit; let z = null; if (S && S.t0 >= a.lastL - 0.02) z = S.t0 + S.hitAt; if (h && h.t0 >= a.lastL + 0.03) z = Math.max(z || 0, h.t0); if (z != null) a.fwnThr = z; return a.fwnThr ?? null; };
// a lamp's head, s seconds after the sword went through under it: it slides, it falls, it rolls over once
const FWN_TOP = (i, s) => { const k = clamp(s / 0.42, 0, 1), f = clamp((s - 0.34) / 0.34, 0, 1), b = clamp((s - 0.68) / 0.24, 0, 1); return { x: -7 * k * k - 13 * f - 7 * b, y: 2 * k + 66 * f * f - 7 * Math.sin(Math.PI * b), r: -0.1 * k - 1.25 * f - 0.24 * b }; };
function fwnNow(v, t) {
  let S = v.fwS; if (!S || S.F !== View.F) S = v.fwS = { F: View.F, t: -1, men: [] }; if (S.t === t) return S; S.t = t; const u = v.u, sc = FWN_SCENE(v, t), a = sc && sc.id === 'fall' ? null : fwnActOf(v), M = a ? a.sf.st : null, id = M ? M.id : sc ? sc.id : null; S.a = a; S.M = M; S.id = id; S.s = a ? arS(v, a, t) : sc ? sc.s : 0; FWN_LAG = a && a.done && a.lastL ? Math.max(0, t - a.t0 - S.s) : 0; S.tall = null; S.men = []; S.sc = sc;
  const key = a || id; if (S.for !== key) { S.for = key; S.C = null; const T = M || { T: [], who: [] }, tall = M ? M.tall && !['fwnBig', 'fwnAll'].includes(id) : false; if (id && !tall && FWN_DO[id]) { S.C = fwnPart(T); FWN_DO[id](S.C, T.T, T, a, v); } else if (tall && FWT_MAKE) S.C = FWT_MAKE(id, T, a, v); }
  // the street: lamps and doors go by which life it's in
  const n = u.fwnLife || 0, st = (S.st = { lamp: [1, 1, 1, 1], blue: [0, 0, 0, 0], door: [0, 0, 0, 0, 0], open: [0, 0, 0, 0, 0], top: [null, null, null, null] }), fk = i => 0.86 + 0.14 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i); for (let i = 0; i < 4; i++) { const b = n === 0 ? 0 : n === 1 ? (i & 1 ? 1 : 0) : 1; st.blue[i] = b * fk(i); st.lamp[i] = (1 - b) * fk(i); } if (n === 2) for (let i = 0; i < 5; i++) st.door[i] = 0.3 * fk(i + 4);
  if (S.C && S.C.list) { S.men = S.C.list(S.s, t); S.x = u.x; S.y = u.y; S.z = 0; }
  else if (S.C ? S.C.W : !u.fwnTall && !(sc && sc.id === 'fall')) {
    const C = S.C || S.R || (S.R = fwnPart({ T: [], who: [] })), zh = fwnHitAt(v, a), zc = zh != null && C !== S.R ? t - zh : -1; let F;
    if (zh != null && C.cuts.length && C !== S.R) {          // a counter: held till it lands, then thrown back up the street
      const L = a.lastL - a.t0; if (zc < 0) F = fwnFig(C, L + 0.02, t, 'me'); else { const p = C.way(L + 0.02); if (!S.Th || S.Th.a !== a) { const D = fwnPart({ T: [], who: [] }, { x: p.x, y: p.y, z: p.z, fl: p.fl }); D.a = a; D.K.push([0, 'hurt', 0.001]); D.p(0.05, 'hurt', 0.05).go(0, 0.52, { x: FWN_H.x + 8, y: FWN_H.y, z: 0 }, { hop: p.x < 150 ? 60 : 36, turn: p.fl > 0 ? -1 : 1, e: 'out', fl: 1, fs: 0.4 }).p(0.4, 'hop', 0.16).p(0.54, 'reLow63', 0.1, 'in').go(0.52, 0.72, FWN_H, { e: 'out' }).p(0.78, 'ready', 0.18).p(1.15, 'idle', 0.3); S.Th = D; } F = fwnFig(S.Th, zc, t, 'me'); }
    } else F = fwnFig(C, S.s, t, 'me');
    if (v.hit && t - v.hit.t0 >= 0 && t - v.hit.t0 < 0.22 && C === S.R) { const k = 1 - (t - v.hit.t0) / 0.22, h = fwnPz('hurt'); for (const c of FWN_CH) F.P[c] = lerp(F.P[c], h[c], k); F.x += 5 * k; }
    { const d = typeof lmnDaze === 'function' ? lmnDaze(v, t) : 0; if (d > 0 && C === S.R) { const k = fwnPz('kneel'); for (const c of FWN_CH) F.P[c] = lerp(F.P[c], k[c], d); F.fire = lerp(F.fire, 0.45, d); } } S.men.push(F); S.x = F.x; S.y = F.y; S.z = F.z;
  } else { S.x = u.x; S.y = u.y; S.z = 0; }
  { const C = S.C, F = S.men[0]; if (C && F && F.C === C) { if (C.hot) { const h = C.hot(S.s); if (h != null) F.hot = Math.max(F.hot, h); } if (C.lie) { const [p, q, a1, b1] = C.lie, k = Math.min(FWN_EZ.in(clamp((S.s - p) / (q - p), 0, 1)), 1 - FWN_EZ.out(clamp((S.s - a1) / (b1 - a1), 0, 1))); if (k > 0) { F.roll = -88 * k; F.z -= 15 * k; F.wind = 1 - 0.55 * k; F.sag = 1.6 * k; } } if (C.wind) F.wind = C.wind(S.s); if (C.sag) F.sag = C.sag(S.s); if (C.give && (F.give = C.give(S.s)) > 0) F.twin = -1; if (C.out) F.dim = C.out(S.s); if (C.vis) F.a = C.vis(S.s); if (C.twin && S.s > C.twin[0] && S.s < C.twin[1]) F.twin = Math.min(1, (S.s - C.twin[0]) / 0.2, (C.twin[1] - S.s) / 0.3); } }
  // (after the last cut of the big one there are no heads on the lamps any more)
  if (v.fwCut) for (let i = 0; i < 4; i++) { st.lamp[i] = st.blue[i] = 0; st.top[i] = FWN_TOP(i, 9); st.door[i] = st.door[i + 1] = 0.55 * fk(i + 4); }
  if (S.C) for (const f of S.C.S) f(st, S.s + FWN_LAG, v); for (const f of FWN_MORE) f(S, v, t); return S;
}
const fwnShade = (q, F) => { if (F.sh === 0) return; const z = F.z, k = clamp(1 - z / 120, 0, 1); if (F.y < 212 && z > 4 || k <= 0) return; const rx = 15 * (0.55 + 0.45 * k), ry = 4.4 * k + 1; q.fillStyle = '#05060f'; for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const d = (i / rx) ** 2 + (j / ry) ** 2; if (d <= 1 && bayer((Math.round(F.x) + i) & 7, (Math.round(F.y) + j) & 7) < 0.75 * k * (1.3 - d)) q.fillRect(Math.round(F.x) + i, Math.round(F.y) + j, 1, 1); } };
function fwnDrawMan(q, F) { if (!F || F.a === 0) return; fwnShade(q, F); if (F.C && F.moving) fwnComet(q, F); fwnMan(q, F); }
if (typeof a5Art === 'function' && typeof View !== 'undefined') {
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND), Pz = edgPoser(st), POSES = { idle: Pz({}), guard: Pz({}), hurt: Pz({ lean: -4 }), daze: Pz({}) }, none = p => { void p; prBegin(-1, -1, 1, 1); }, big = () => { const v = fwnV(); return !!(v && v.u.fwnTall); };
  const A = a5Art('arFell', POSES, none, { dark: true, hitY: 27, hitX: 6, smooth: { hold: {} }, state: (v, p, t) => { v.shK = 0; if (!View.F || !v.u || !fwnIs(v.u)) return; const S = fwnNow(v, t); if (S.tag) { v.x = Math.round(S.x); v.tag = { x: S.tag[0], y: S.tag[1], t }; } else { v.x = Math.round(S.x); arTag(v, t, 58); } }, art: {
    tall: 48, wide: 26, front: 8, mass: 1.8, camTall: 270, planted: true, blurK: () => 0, face: { x: 72, y: 78, size: 66 }, hurt: () => ({}),
    glowOf: (v, t, out) => { const S = v.fwS; if (!S) return; for (const F of S.men) if ((F.a ?? 1) > 0.4 && F.hd) out.push({ x: F.hd[0], y: F.hd[1] - 4, r: 46, col: [90, 150, 255], a: 0.3 }); if (S.glow) for (const g of S.glow) out.push(g); },
    cineCam(V, a, t, c) {
      if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null; const v = V.of(a.actor), S = fwnNow(v, t), C = S.C; if (!C || !C.cam.length) return null; let k = 0, z = 1, o = null; for (const [p, q, zz, oo] of C.cam) { const e = smooth(clamp((S.s - p) / 0.28, 0, 1)) * (1 - smooth(clamp((S.s - q + 0.3) / 0.3, 0, 1))); if (e > k) { k = e; z = zz; o = oo; } } if (k <= 0.001) return null;
      const w = AW / z / 2, h = AH / z / 2, [x, y] = o.at ? o.at(S.s) : [o.x ?? S.x, o.y ?? S.y - (S.z || 0) - 26], G = v.fwC && v.fwC.C === C && t >= v.fwC.t ? v.fwC : (v.fwC = { C, x, y, t }), d = 1 - Math.exp(-clamp(t - G.t, 0, 0.1) * 9); G.x += (x - G.x) * d; G.y += (y - G.y) * d; G.t = t; return { z: lerp(c.z, z, k), x: lerp(c.x, clamp(G.x + (o.dx || 0), w, AW - w), k), y: lerp(c.y, clamp(G.y + (o.dy || 0), h, AH - h), k) };
    },
    actFx(V, a, t, due) { const v = V.of(a.actor), S = fwnNow(v, t), C = S.C; if (!C || !C.snd) return; if (!C.sorted) { C.sorted = true; C.snd.sort((p, q) => p[0] - q[0]); } C.snd.forEach(([T, n, o], i) => { if (T > (a.lastL - a.t0) + 0.02 && (fwnHitAt(v, a) != null || !a.done)) return; const at = a.t0 + T + (T > a.lastL - a.t0 + 0.02 ? a.tailLate || 0 : 0); if (typeof n === 'function') { if (due('fz' + i, at)) n(V, at); } else if (due('fz' + i, at)) Sfx.play(n, 0, o); }); },
  } });
  for (const [k, s, b] of [['front', 8, 54], ['hitX', 6, 40], ['hitY', 27, 64], ['tall', 48, 178], ['wide', 26, 90], ['mass', 14, 60]]) Object.defineProperty(A, k, { get: () => (big() ? b : s), set: () => {}, configurable: true });
  const hook = () => { const h0 = View.posHook; if (h0 && h0.fwn) return; const h = function (v, t) { const r = h0 ? h0.call(this, v, t) : null; if (r || !v.u || !fwnIs(v.u) || !this.F) return r; const S = fwnNow(v, t); return { x: S.x, y: S.y, up: S.z || 0 }; }; if (h0) for (const k in h0) h[k] = h0[k]; h.fwn = true; View.posHook = h; }; hook();
  const rs0 = View.reset; View.reset = function () {
    hook(); const r = rs0.apply(this, arguments), u = this.F && this.F.units.find(fwnIs); if (!u) return r; const v = this.of(u); v.fwS = null; v.fwCut = false; v.shK = 0; const now = () => fwnNow(v, View.F.t), lay = n => (q, t) => { const S = fwnNow(v, t); const w = S.s + FWN_LAG; if (S.C) for (const [l, f] of S.C.X) if (l === n) f(q, w, t, S); if (S.X) for (const [l, f] of S.X) if (l === n) f(q, w, t, S); };
    sfkProp(v, '!fwnW', () => 203.4, lay('wall')); sfkProp(v, '!fwnB', () => 236, lay('back')); sfkProp(v, '!fwnP', () => 291.4, lay('body')); sfkProp(v, '!fwnG', () => -9e4, (q, t) => { const S = fwnNow(v, t), D = S.C && S.C.dark || S.dark; if (D) { const w = S.s + FWN_LAG, k = Math.min(clamp((w - D[0]) / 0.5, 0, 1), 1 - clamp((w - D[1]) / 0.4, 0, 1)); if (k > 0) { q.globalAlpha = D[2] * k; q.fillStyle = '#03040c'; q.fillRect(-20, -20, AW + 40, AH + 40); q.globalAlpha = 1; } } lay('floor')(q, t); }); sfkProp(v, '!fwnF', () => 5e4, lay('front')); sfkProp(v, '!fwnM', () => { const S = now(), M = S.M, g = M && M.who && (M.who[Math.max(0, M.T.findIndex(T => S.s < T + 0.3))] || M.who[M.who.length - 1]); return g ? g.y - 0.7 : 230; }, (q, t) => { lay('mid')(q, t); const S = fwnNow(v, t); for (const F of S.men) if (F.C) for (const c of F.C.cuts) fwnSlash(q, F, c); });
    for (let i = 0; i < 10; i++) sfkProp(v, '!fwn' + i, () => { const F = now().men[i]; return F ? F.y + 0.3 : 1e9; }, (q, t) => fwnDrawMan(q, fwnNow(v, t).men[i])); return r;
  };
  if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.arstreet = { back(q) { const v = fwnV(), t = View.F ? View.F.t : 0; if (!v) { fwsDraw(q, { lamp: [1, 1, 1, 1], blue: [0, 0, 0, 0], door: [0, 0, 0, 0, 0], open: [0, 0, 0, 0, 0], top: [] }, t); return; } const S = fwnNow(v, t); if (S.X) for (const [l, f] of S.X) if (l === 'sky') f(q, S.s, t, S); fwsDraw(q, S.st, t); } };
}
Object.assign(SOUNDS, {
  fwnSnuff(S, t, o = {}) { const k = o.k || 1; S.tone(t, 0.26, { type: 'triangle', f0: 660 * k, f1: 610 * k, gain: 0.156, attack: 0.002 }); S.noise(t + 0.02, 0.24, { filter: 'bandpass', f0: 1900 * k, f1: 380, q: 1, gain: 0.384, attack: 0.01 }); S.thump(t, { f0: 170 * k, f1: 76, dur: 0.07, gain: 0.312 }); },
  fwnCall(S, t) { S.tone(t, 0.7, { type: 'sine', f0: 196, f1: 294, gain: 0.13, attack: 0.16 }); S.tone(t + 0.04, 0.7, { type: 'triangle', f0: 392, f1: 588, gain: 0.05, attack: 0.18 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 400, f1: 1400, q: 0.8, gain: 0.2, attack: 0.2 }); },
  fwnBeat(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 86 * k, f1: 36, dur: 0.2, gain: 0.7 }); S.thump(t + 0.15, { f0: 74 * k, f1: 34, dur: 0.18, gain: 0.45 }); S.noise(t, 0.26, { filter: 'lowpass', f0: 600 * k, f1: 200, q: 0.8, gain: 0.22, attack: 0.01 }); },
  fwnStumble(S, t) { S.noise(t, 0.18, { filter: 'bandpass', f0: 1700, f1: 700, q: 1.1, gain: 0.374, attack: 0.01 }); S.thump(t + 0.05, { f0: 140, f1: 70, dur: 0.06, gain: 0.408 }); },
  fwnKnee(S, t) { S.thump(t, { f0: 120, f1: 44, dur: 0.14, gain: 0.5 }); S.noise(t, 0.09, { filter: 'bandpass', f0: 1100, f1: 500, q: 1, gain: 0.22, attack: 0.002 }); S.tone(t + 0.01, 0.34, { type: 'triangle', f0: 1240, f1: 1190, gain: 0.05, attack: 0.002 }); },
  fwnFall(S, t) { S.thump(t, { f0: 96, f1: 34, dur: 0.24, gain: 0.6 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 200, q: 0.7, gain: 0.3, attack: 0.004 }); S.noise(t + 0.1, 0.8, { filter: 'bandpass', f0: 1500, f1: 260, q: 0.8, gain: 0.18, attack: 0.04 }); },
  fwnGather(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 260, f1: 2200, q: 0.8, gain: 0.42, attack: 0.42 }); S.tone(t, 0.48, { type: 'sawtooth', f0: 60, f1: 190, gain: 0.05, attack: 0.4 }); },
  fwnSpark(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.13, 0.05, { filter: 'bandpass', f0: 2600 + i * 400, f1: 1600, q: 1.6, gain: 1 + i * 0.16, attack: 0.002 }); },
  fwnWhoomp(S, t) { S.thump(t, { f0: 110, f1: 32, dur: 0.34, gain: 0.7 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 300, f1: 1500, q: 0.6, gain: 0.5, attack: 0.03 }); S.noise(t + 0.02, 0.7, { filter: 'lowpass', f0: 420, f1: 120, q: 0.7, gain: 0.4, attack: 0.05 }); },
  fwnSlam(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.3, gain: 0.8 }); S.noise(t, 0.12, { filter: 'bandpass', f0: 1300, f1: 400, q: 0.9, gain: 0.44, attack: 0.002 }); S.noise(t + 0.03, 0.6, { filter: 'bandpass', f0: 420, f1: 1300, q: 0.7, gain: 0.4, attack: 0.05 }); },
  fwnEmber(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.36, f0: 420 * k, fp: 2100 * k, f1: 900, q: 1.1, gain: 0.42, peak: 0.85 }); S.tone(t, 0.36, { type: 'sine', f0: 330 * k, f1: 660 * k, gain: 0.08, attack: 0.2 }); },
  fwnWord(S, t) { S.noise(t, 0.62, { filter: 'bandpass', f0: 1500, f1: 2600, q: 1.1, gain: 0.364, attack: 0.03 }); for (let i = 0; i < 7; i++) S.noise(t + i * 0.085, 0.12, { filter: 'bandpass', f0: 520 + i * 60, f1: 1100, q: 0.9, gain: 0.308, attack: 0.01 }); },
  fwnLeap(S, t) { S.swish(t, { dur: 0.2, f0: 500, fp: 2400, f1: 900, q: 1, gain: 0.34, peak: 0.35 }); S.noise(t, 0.12, { filter: 'lowpass', f0: 700, f1: 200, q: 0.8, gain: 0.22, attack: 0.005 }); },
  fwnLand(S, t) { S.thump(t, { f0: 130, f1: 46, dur: 0.12, gain: 0.4 }); S.noise(t, 0.16, { filter: 'bandpass', f0: 1500, f1: 500, q: 0.8, gain: 0.2, attack: 0.004 }); },
  fwnPerch(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 690, f1: 655, gain: 0.163, attack: 0.002 }); S.tone(t, 0.22, { type: 'sine', f0: 1730, f1: 1690, gain: 0.075, attack: 0.002 }); S.thump(t, { f0: 180, f1: 80, dur: 0.07, gain: 0.325 }); },
  fwnDash(S, t) { S.swish(t, { dur: 0.32, f0: 320, fp: 3200, f1: 700, q: 0.9, gain: 0.5, peak: 0.7 }); S.noise(t, 0.34, { filter: 'bandpass', f0: 240, f1: 1200, q: 0.8, gain: 0.3, attack: 0.1 }); },
  fwnSkid(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 2600, f1: 900, q: 1.4, gain: 0.54, attack: 0.01 }); S.scrape && S.scrape(t, { dur: 0.36, gain: 0.216 }); },
  fwnWall(S, t) { for (let i = 0; i < 5; i++) { S.thump(t + i * 0.085, { f0: 210, f1: 90, dur: 0.05, gain: 0.26 }); S.noise(t + i * 0.085, 0.05, { filter: 'bandpass', f0: 1500, f1: 800, q: 1, gain: 0.16, attack: 0.003 }); } },
  fwnDoor(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 150 * k, f1: 52, dur: 0.2, gain: 0.55 }); S.noise(t, 0.1, { filter: 'bandpass', f0: 760, f1: 300, q: 1.2, gain: 0.32, attack: 0.002 }); for (let i = 0; i < 3; i++) S.noise(t + 0.07 + i * 0.05, 0.03, { filter: 'bandpass', f0: 1900 - i * 300, f1: 1200, q: 1.6, gain: 0.12, attack: 0.002 }); },
  fwnTiles(S, t) { S.thump(t, { f0: 160, f1: 70, dur: 0.1, gain: 0.45 }); for (let i = 0; i < 4; i++) S.noise(t + i * 0.035, 0.05, { filter: 'bandpass', f0: 2400 + i * 260, f1: 1700, q: 1.8, gain: 0.24, attack: 0.002 }); },
  fwnFlare(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 300, f1: 1700, q: 0.7, gain: 0.34, attack: 0.09 }); S.noise(t + 0.05, 0.5, { filter: 'lowpass', f0: 500, f1: 160, q: 0.7, gain: 0.26, attack: 0.08 }); },
  fwnWhirl(S, t) { for (let i = 0; i < 4; i++) S.swish(t + i * 0.1, { dur: 0.12, f0: 500 + i * 120, fp: 2300 + i * 300, f1: 800, q: 1, gain: 0.3, peak: 0.5 }); },
  fwnSun(S, t, o = {}) { const d = clamp(o.d || 0.8, 0.5, 1.4); S.noise(t, d + 0.3, { filter: 'bandpass', f0: 180, f1: 900, q: 0.8, gain: 0.36, attack: d }); S.tone(t, d + 0.3, { type: 'sawtooth', f0: 55, f1: 165, gain: 0.07, attack: d }); },
});
