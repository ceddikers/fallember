'use strict';
// BOTH OF US (docs/plan/76-area-5.md, section 3.3; 2026-12-24). Ash and his sister's ultimate: the form for two that the master taught her first and never
// taught him, because there was nobody to do it with. They learn it dancing on the Raft (a5Dance, js/area5-story.js), and it works in every area after that.
//   - On Ash's turn, with his ultimate ready, if she hasn't stepped in yet this fight. It uses both.
//   - His fire is red and stays low, hers is white and stays high. Six presses, his and hers in turn, and every one of them lands on every enemy.
//   - Then one cut with two swords. Nothing shows, until they put them away: his clicks, and hers clicks one beat late, on purpose.
//   - Nobody falls before that last click: the first six leave whoever they would have felled standing on 1 HP.
// The fight is the engine's own; this file has where the two of them are (BO.ash, BO.sis: plain functions of the time), the place they dance in, and what
// their fire does. She is a guest on the stage (View.mkVis), not one of the party. To try it: tools/film.html?fight=shoreAct&both=1&move=bothOfUs, or play with &both=1.

const BO_T = { h1: 2.55, h2: 3.1, h3: 4.15, h4: 5.0, h5: 6.0, h6: 6.5, go: 7.72, clickA: 8.12, h7: 8.6, back: 9.5, end: 10.12 }, BO_STR = [1.5, 1.5, 1.9, 1.9, 1.3, 1.3, 6.6];
const BO_R = ['#2a0610', '#8c1820', '#e8482a', '#ffab48', '#fff2c4'], BO_W = ['#3a2a5c', '#9a7cc8', '#f0c4dc', '#ffeed4', '#ffffff'], BO_WS = ['#2a1a50', '#7450ac', '#c078c4', '#f0b0cc', '#fff4e0'];          // (WS: the body of her cuts, which the light in the place would burn out flat if it was white)
MOVES.bothOfUs = {
  name: 'Both of Us', who: 'hero', both: true, el: 'fire', ranged: true, noCut: true, all: true, reach: 58, delay: 1, kind: 'press',
  hint: '{hero} and {sis} hit all enemies. Press on each of the 6 cuts, then they finish together. Uses his ultimate and her one turn this fight.', lead: [],
  blows: [['h1', 6, 'windA'], ['h2', 6, 'windB'], ['h3', 8, 'windA'], ['h4', 8, 'windB'], ['h5', 6, 'windA'], ['h6', 6, 'windB']].map(([k, wt, sfx], i) => ({ at: BO_T[k], input: 'press', wt, str: BO_STR[i], el: 'fire', wind: -0.22, sfx, noEvade: true, sis: i % 2 === 1, keys: [] }))
    .concat([{ at: BO_T.h7, input: 'auto', from: 5, wt: 18, str: BO_STR[6], el: 'fire', wind: -0.05, noEvade: true, keys: [] }]),
  tail: [], end: BO_T.end - BO_T.h7,
};

const BO = {
  on: null, u: -9,          // u: how long ago the last click was, on the fight's own clock (the picture is held on it, the cut isn't)
  knows() { return !!(window.BOTH_ON || (Bank.story && Bank.story.bothOfUs)); },
  // on the menu at all: his turn, and she's here (or has gone home and it's remembered: it works in every area)
  here(F) { const u = F && F.turn; return !!(u && u.kind === 'hero' && u.side === 'hero' && this.knows() && !F.sisUsed && !(App.runKind && Run.s && Run.s.sisAway) && !(F.def && F.def.duel)); },
  ready(F) { return this.here(F) && !F.over && F.living('enemy').length > 0 && fightUltReady(F, F.turn); },
  start(F, target) {
    const u = F.turn, half = (F.mods.bothCheap || 0) || (u.mods && u.mods.bothCheap) || 0; F.sisUsed = true; u.od = half ? Math.round(OD_MAX * half) : 0; if (half) fightBoon(F, u, 'bothCheap');
    if (F.mods.sisHold) F.a5Hold = true; if (F.mods.sisTwice && !F.sis2 && F.units.some(q => q.side === 'enemy' && KITS[q.kind].boss)) { F.sis2 = true; F.sisUsed = false; }
    const E = F.living('enemy'), xs = E.map(e => e.x), mx = xs.reduce((n, x) => n + x, 0) / xs.length, Y = FIGHT_Y;
    fightStart(F, u, 'bothOfUs', target); const L = Math.max(236, Math.min(...xs) - 66), R = Math.min(608, Math.max(...xs) + 62);
    const she = { id: 900 + F.n % 97, side: 'hero', kind: 'sister', name: nameIn('{sister}'), x: 214, y: Y - 4, hp: 1, hpMax: 1, st: u.st, fx: {}, mods: {}, sisLit: 1, guest: true };
    this.on = { F, a: F.act, u, she, mx, Y, L, R, E, hx: u.x, hy: u.y, cut: null, t0: F.t, played: new Set(), v: null, cam0: null }; this.path(this.on); return true;
  },
  // the time inside it, held at each hit as the poses are
  T(t) { const S = this.on, a = S.a; if (S.F.act === a) { const T = View.dispTime(a, t) - a.t0; if (a.done && a.blows.some(b => !b.grade) && S.cut == null) S.cut = T; return this.skip(T); } return this.skip(t - a.t0); },
  // (everyone gone before the end of it: straight on to the way back)
  skip(T) { const S = this.on; return S.cut == null || T < S.cut + 0.5 ? T : Math.max(T, BO_T.back + T - S.cut - 0.5); },

  // ---------------------------------------------------------------- where they are: [time, x, y, how high, how it gets there, an arc on the way]
  path(S) {
    const { mx, Y, L, R, hx, hy } = S, LL = L - 34, LX = L - 14, RR = Math.min(612, R + 4), C = S.C = { x: R - 8, y: Y + 2 }, rx = S.rx = Math.min((R - L) / 2 + 12, mx - 60), ry = S.ry = 27;
    S.LL = LL; S.LX = LX; S.RR = RR;
    S.PA = [[0, hx, hy, 0], [0.5, hx, hy, 0], [1.0, 246, Y, 0, 'io'], [2.06, 246, Y, 0], [2.26, 230, Y + 1, 0, 'out'], [2.55, mx, Y + 9, 0, 'in'], [2.7, R - 2, Y + 11, 0, 'lin'], [2.98, R + 7, Y + 11, 0, 'out'], [3.3, C.x + 14, C.y, 0, 'io'],
      [3.95, C.x + 14, C.y, 0], [4.2, C.x + 24, C.y + 2, 0, 'out'], [4.66, C.x + 22, C.y + 2, 0], [4.72, C.x + 26, C.y + 2, 0, 'out'], [5.0, mx, Y + 3, 20, 'in'], [5.2, LL + 34, Y + 6, 0, 'lin'], [5.42, LL + 20, Y + 6, 0, 'out'], [5.75, mx - rx, Y + 1, 0, 'io'],
      [6.75, mx - rx, Y + 1, 0], [7.05, LX, Y + 8, 0, 'out'], [7.2, LX, Y + 8, 0], [7.7, LX - 9, Y + 8, 0, 'io'], [7.8, RR - 12, Y + 8, 0, 'lin'], [8.1, RR, Y + 8, 0, 'out'], [9.5, RR, Y + 8, 0], [10.02, hx, hy, 0, 'lin', 78], [99, hx, hy, 0]];
    S.PS = [[0, -46, Y - 6, 0], [0.12, -46, Y - 6, 0], [0.72, 206, Y - 5, 0, 'lin'], [0.95, 214, Y - 5, 0, 'out'], [1.02, 214, Y - 5, 0], [1.4, 292, Y - 2, 0, 'io', 9], [2.2, 292, Y - 2, 0], [2.32, 288, Y - 2, 0, 'out'], [3.1, mx - 4, Y - 5, 14, 'lin', 104], [3.18, R - 34, Y - 5, 0, 'lin'], [3.3, C.x - 24, C.y, 0, 'out'],
      [3.95, C.x - 24, C.y, 14], [4.15, mx, Y - 3, 34, 'lin'], [4.4, LL + 10, Y - 2, 0, 'lin', 10], [4.6, LL - 8, Y - 2, 0, 'out'], [4.68, LL - 8, Y - 2, 0], [4.84, LL - 20, Y - 2, 0, 'out'], [5.4, LL - 8, Y - 4, 0, 'io'], [5.75, mx - rx, Y - 1, 0, 'io'],
      [6.75, mx - rx, Y - 1, 0], [7.05, LX - 20, Y - 7, 0, 'out'], [7.2, LX - 20, Y - 7, 0], [7.7, LX - 29, Y - 7, 0, 'io'], [7.8, RR - 40, Y - 7, 0, 'lin'], [8.1, RR - 26, Y - 7, 0, 'out'], [9.5, RR - 26, Y - 7, 0], [10.06, 214, Y - 4, 0, 'lin', 96], [10.5, 214, Y - 4, 0], [11.2, -60, Y - 4, 0, 'in'], [99, -60, Y - 4, 0]];
  },
  walk(K, T) { let i = 0; while (i < K.length - 2 && T >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = clamp((T - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1), e = b[4] === 'in' ? k * k : b[4] === 'out' ? 1 - (1 - k) * (1 - k) : b[4] === 'io' ? smooth(k) : k; return { x: lerp(a[1], b[1], e), y: lerp(a[2], b[2], e), up: lerp(a[3], b[3], e) + (b[5] || 0) * 4 * k * (1 - k) }; },
  // round each other, hand in hand, faster and faster; and round the enemies, one each way
  turnA(T) { const k = clamp((T - 3.3) / 0.65, 0, 1); return -2 * TAU * (1 - k * k * (0.55 + 0.45 * k)); },
  ringS(T) { return clamp((T - 5.75) / 1.0, 0, 1); },
  ash(T) {
    const S = this.on; if (T > 3.3 && T < 3.95) { const a = this.turnA(T); return { x: S.C.x + 14 * Math.cos(a), y: S.C.y + 5 * Math.sin(a), up: 0, flip: Math.cos(a) > 0 }; }
    if (T > 5.75 && T < 6.75) { const s = this.ringS(T), th = Math.PI - s * TAU; return { x: S.mx + S.rx * Math.cos(th), y: S.Y + 1 + S.ry * Math.sin(th), up: 0, flip: s > 0.5 }; }
    const p = this.walk(S.PA, T); p.flip = (T >= 2.86 && T < 5.32) || (T >= BO_T.back - 0.1 && T < 10.04); return p;
  },
  sis(T) {
    const S = this.on; if (T > 3.3 && T < 3.95) { const a = this.turnA(T), k = clamp((T - 3.3) / 0.65, 0, 1); return { x: S.C.x - 24 * Math.cos(a), y: S.C.y - 9 * Math.sin(a), up: 14 * k * k, flip: Math.cos(a) < 0 }; }
    if (T > 5.75 && T < 6.75) { const s = this.ringS(T), th = Math.PI + s * TAU; return { x: S.mx + S.rx * Math.cos(th), y: S.Y - 1 + S.ry * Math.sin(th), up: 5 * Math.abs(Math.sin(s * TAU)), flip: s > 0.5 }; }
    const p = this.walk(S.PS, T); p.flip = (T >= 1.36 && T < 2.2) || (T >= 3.95 && T < 4.42) || (T >= 8.98 && T < 10.12) || T >= 10.5; return p;
  },
  // ---------------------------------------------------------------- how they stand: [time it is there, the pose, how long it takes, its ease]
  KA: [[0, 'idle', 0], [0.55, 'idle', 0.1], [0.95, 'ready', 0.3], [1.52, 'ready', 0.1], [1.72, 'ulCall', 0.16], [1.94, 'ulCall', 0.1], [2.02, 'cutB', 0.05, 'in'], [2.24, 'brCoil', 0.16, 'out'], [2.32, 'dash', 0.06], [2.47, 'brDart', 0.1], [2.55, 'qsCut', 0.05, 'in'], [2.68, 'cutC', 0.1], [2.82, 'brSkidA', 0.1], [2.98, 'brSkidA', 0.1], [3.2, 'cfAround', 0.16],
    [3.36, 'cfReach', 0.12], [3.6, 'cfSpin', 0.16], [3.86, 'cfWheel', 0.16], [3.96, 'cfPass', 0.06, 'in'], [4.16, 'cfPass', 0.1], [4.46, 'settle', 0.2], [4.62, 'cfAround', 0.12], [4.74, 'hurt', 0.08], [4.86, 'cfFly', 0.08], [4.99, 'hfThrust', 0.08, 'in'], [5.14, 'hfThrust', 0.1], [5.26, 'brSkidA', 0.1], [5.42, 'brSkidA', 0.1], [5.62, 'brCoil', 0.14], [5.78, 'cfSprint', 0.1],
    [5.9, 'cwLow', 0.1], [6.0, 'cwCut', 0.05, 'in'], [6.12, 'cwCutF', 0.08], [6.26, 'cfSprint', 0.1], [6.62, 'cfSprint', 0.1], [6.84, 'brSkidA', 0.12], [7.1, 'ready', 0.18], [7.4, 'brCoil', 0.24], [7.7, 'qsG', 0.24], [7.76, 'dash', 0.04], [7.82, 'cfFinish', 0.05, 'in'], [8.02, 'cfFinish', 0.1], [8.12, 'cfAround', 0.09, 'in'], [8.55, 'cfAround', 0.1], [8.9, 'tossS', 0.3], [9.42, 'settle', 0.3], [9.54, 'cfSpring', 0.1], [9.72, 'hop', 0.14], [9.9, 'hop62t', 0.14], [10.04, 'land62lo', 0.07], [10.4, 'home', 0.3]],
  KS: [[0, 'runA', 0], [0.7, 'runA', 0.1], [0.82, 'skid', 0.1], [1.0, 'ready', 0.12], [1.2, 'hopA', 0.12], [1.42, 'land', 0.08], [1.56, 'ready', 0.12], [1.74, 'hU', 0.16], [1.95, 'hU', 0.1], [2.02, 'hV', 0.05, 'in'], [2.2, 'oG', 0.12], [2.32, 'land', 0.1], [2.46, 'gJ', 0.1], [2.78, 'gG2', 0.24], [2.98, 'gU3', 0.16], [3.1, 'hTh2', 0.05, 'in'], [3.2, 'hCr', 0.07], [3.34, 'hK', 0.1],
    [3.5, 'hJ0', 0.12], [3.7, 'hJt', 0.14], [3.95, 'hS', 0.2], [4.05, 'gB', 0.08], [4.15, 'gB', 0.06], [4.34, 'gX', 0.12], [4.44, 'hSk', 0.08], [4.62, 'hSk', 0.1], [4.72, 'hPu', 0.1], [4.86, 'hW', 0.08, 'in'], [5.04, 'hW', 0.1], [5.36, 'bounce', 0.18], [5.56, 'gC0', 0.14], [5.78, 'runA', 0.1],
    [6.34, 'runB', 0.1], [6.42, 'gE', 0.06], [6.5, 'gB', 0.05, 'in'], [6.62, 'gE2', 0.08], [6.76, 'skid', 0.1], [7.1, 'ready', 0.18], [7.4, 'gA', 0.22], [7.7, 'gA2', 0.24], [7.76, 'dash', 0.04], [7.82, 'hS', 0.05, 'in'], [8.3, 'hS3', 0.3], [8.5, 'hK', 0.16], [8.6, 'up', 0.07, 'in'], [8.94, 'up', 0.1], [9.06, 'bounce', 0.12], [9.3, 'up', 0.16], [9.52, 'land', 0.12], [9.66, 'hopA', 0.12], [9.9, 'hopA', 0.1], [10.08, 'land', 0.08], [10.3, 'bounce', 0.14], [10.5, 'up', 0.12], [10.62, 'runA', 0.1]],
  pose(who, T) {
    const A = ART[who === 'ash' ? 'heroGC' : 'sister'], B = who === 'ash' ? this.KA : this.KS, key = '_' + who, K = this[key] || (this[key] = B.map(([t, pose, d, ease]) => ({ t, pose: A.poses[pose] ? pose : 'idle', in: d, ease }))); const p = Object.assign({}, poseAt(K, A.poses, A.rest || 'idle', T));
    // she runs on her own two feet, and turns right round in the air
    if (who === 'sis') { const runs = (T < 0.7) || (T > 5.8 && T < 6.36) || T > 10.62; if (runs) Object.assign(p, poseMix(SIS_POSES.runA, SIS_POSES.runB, 0.5 + 0.5 * Math.sin(T * 24))); if (T > 2.42 && T < 3.02) p.roll = (p.roll || 0) + 360 * smooth((T - 2.42) / 0.6); if (T > 3.95 && T < 4.38) p.roll = (p.roll || 0) - 720 * ((T - 3.95) / 0.43); if (T > 9.6 && T < 10.0) p.roll = (p.roll || 0) - 360 * smooth((T - 9.6) / 0.4); }
    else { if (T > 4.78 && T < 5.2) p.roll = (p.roll || 0) + 0; if (T > 5.8 && T < 6.7 && !(T > 5.86 && T < 6.16)) { p.jy = (p.jy || 0) + 2.4 * Math.abs(Math.sin(T * 12)); } if (T > 7.42 && T < 7.72) p.adv = 0; }
    return p;
  },

  // ---------------------------------------------------------------- the place: the dance floor on the Raft, the night they learned it
  ramp(C, k) { return C[clamp(Math.floor(k * C.length), 0, C.length - 1)]; },
  floorPic() {
    if (this.pic) return this.pic; const M = 60, W = AW + 2 * M, H = AH + 2 * M, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer), CC = {};
    const col = c => CC[c] || (CC[c] = (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0);
    const px = (x, y, w, h, c) => { const C = col(c), x0 = Math.max(0, Math.round(x + M)), y0 = Math.max(0, Math.round(y + M)), x1 = Math.min(W, x0 + Math.max(1, Math.round(w))), y1 = Math.min(H, y0 + Math.max(1, Math.round(h))); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) D[j * W + i] = C; };
    const line = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) px(lerp(x0, x1, i / n), lerp(y0, y1, i / n), 1, 1, c); };
    const SKY = ['#0e0820', '#120a28', '#180e32', '#20123c', '#2a1644', '#381b4a', '#4a224e', '#602c50', '#7a3a52'], BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = -M; y < 172; y += 1) for (let x = -M; x < AW + M; x += 1) { const k = Math.pow((y + M) / 232, 1.7) * (SKY.length - 1), i = Math.floor(k), d = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; px(x, y, 1, 1, SKY[Math.min(SKY.length - 1, i + (k - i > d ? 1 : 0))]); }
    for (let i = 0; i < 170; i++) { const x = -M + W * hash2(i, 1, 7001), y = -M + 190 * hash2(i, 2, 7001) ** 1.5; px(x, y, 1, 1, hash2(i, 3, 7001) > 0.8 ? '#ffe8c8' : '#7a608c'); }
    // the boats tied up round it for the night: hulls, masts, sails rolled up along the booms, a window lit here and there
    for (let r = 0; r < 2; r++) for (let i = 0; i < (r ? 7 : 11); i++) {
      const h = j => hash2(i, j, 7010 + r), big = r ? 1.25 : 0.9, x = -M + i * (r ? 116 : 74) + 40 * h(1) + r * 30, b = 156 + r * 12, L = Math.round((44 + 26 * h(2)) * big), f = h(3) > 0.5 ? 1 : -1, tall = Math.round((60 + 44 * h(4)) * big), c = r ? '#1a0e26' : '#2a1636', lo = r ? '#120a1c' : '#200f2c', e = r ? '#8a4448' : '#5e3054', at = d => x + f * d;
      for (let y = 0; y < 16 * big; y++) { const a = -L / 2 + y * 0.35, z = L / 2 + 7 - y * 0.8 + 5 * Math.pow(1 - y / (16 * big), 3); px(Math.min(at(a), at(z)), b + y - 6, z - a, 1, y > 3 && y < 6 ? lo : c); } for (let d = -L / 2; d < L / 2 + 11; d++) px(at(d), b - 6 - (d > L / 4 ? Math.round(Math.pow((d - L / 4) / (L / 4 + 10), 2) * 5) : 0), 1, 1, e);
      px(Math.min(at(-L / 2 + 4), at(-L / 2 + 22)), b - 16, 18, 10, c); px(Math.min(at(-L / 2 + 3), at(-L / 2 + 23)), b - 17, 20, 1, e); if (h(5) > 0.25) { const wx = Math.round(at(-L / 2 + 13)) - 2; px(wx - 1, b - 14, 6, 6, '#7a3420'); px(wx, b - 13, 4, 4, '#ffb458'); px(wx + 1, b - 12, 2, 2, '#fff0b8'); }
      px(at(4), b - tall, 2, tall - 6, c); px(at(4) + 1, b - tall, 1, tall - 6, e); line(at(5), b - tall, at(L / 2 + 9), b - 11, lo); line(at(5), b - tall, at(-L / 2), b - 8, lo);
      if (h(6) > 0.72) { for (let y = 0; y < tall - 26; y++) { const q = (y / tall) * L * 0.62; px(Math.min(at(2), at(2 - q)), b - tall + 6 + y, q, 1, y % 11 === 6 ? lo : c); px(at(2 - q), b - tall + 6 + y, 1, 1, e); } }
      else for (let d = 0; d < L * 0.55; d++) { const y = b - 22 - Math.round(d * 0.06), t = 3 + Math.round(1.4 * Math.abs(Math.sin(d * 0.42))); px(at(2 - d), y - t, 1, t + 1, r ? '#3a2036' : '#43244a'); px(at(2 - d), y - t, 1, 1, e); if (Math.round(d) % 8 === 4) px(at(2 - d), y - t, 1, t + 1, lo); }
      for (let d = 0; d < 9; d++) px(at(4 - d * f * 0 + d), b - tall + 1 + Math.round(1.5 * Math.sin(d * 0.8)), 1, Math.max(1, 4 - Math.floor(d / 2.4)), i % 3 ? '#8c3440' : '#a8603c');
    }
    for (let y = 172; y < 212; y++) px(-M, y, W, 1, y < 188 ? '#170c22' : '#1e1024');
    for (let i = 0; i < 90; i++) { const y = 173 + Math.floor(12 * hash2(i, 1, 7016)), x = -M + W * hash2(i, 2, 7016); px(x, y, 4 + 9 * hash2(i, 3, 7016), 1, hash2(i, 4, 7016) > 0.6 ? '#6c3a3c' : '#2e1834'); }
    // the floor: boards that run away from us, swept clean, with a round of light on it
    const FL = ['#2a1520', '#381c24', '#482628', '#5c312c', '#74402f', '#8e5336', '#a96a40', '#c4864e'];
    for (let y = 206; y < AH + M; y++) { const d = y - 120, ld = Math.log(d); for (let x = -M; x < AW + M; x++) {
      const u = (x - 320) / d * 100, b = Math.floor(u / 11), gap = Math.abs(u / 11 - b) < 0.055 * (90 / d + 0.35), rr = ld * 9 + b * 0.37, row = Math.floor(rr), joint = rr - row < 0.05;
      const e = Math.hypot((x - 330) / 330, (y - 292) / 92), lit = clamp(1.12 - e, 0, 1), grain = hash2(Math.floor(u * 3), Math.floor(ld * 60 + b * 7), 7020), k = 0.8 + 5.2 * lit + (hash2(b, row, 7021) - 0.5) * 1.1 + (grain > 0.82 ? 0.7 : grain < 0.12 ? -0.7 : 0), i = Math.floor(k), dith = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
      D[(y + M) * W + x + M] = col(gap ? FL[clamp(i - 2, 0, 7)] : joint ? FL[clamp(i - 1, 0, 7)] : FL[clamp(i + (k - i > dith ? 1 : 0), 0, 7)]); } }
    px(-M, 206, W, 2, '#120810'); g.putImageData(im, 0, 0);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) for (let s = 0; s < 3; s++) this.guest(i, r, s);
    return (this.pic = cv);
  },
  // the people round it, dark against the lamps. Eight of them, each three ways: standing, clapping, arms up
  guest(i, r, s) {
    const G = this.guests || (this.guests = {}), key = i + ':' + r + ':' + s; if (G[key]) return G[key]; const c = document.createElement('canvas'); c.width = 34; c.height = 62; const g = c.getContext('2d'), C = r ? '#140914' : '#28122c', E = r ? '#b05c40' : '#74384e', D2 = r ? '#22101e' : '#341a38', m = new Uint8Array(34 * 62);
    const row = (y, a, b) => { for (let x = Math.round(a); x <= Math.round(b); x++) if (x >= 0 && x < 34 && y >= 0 && y < 62) m[y * 34 + x] = 1; }, X = 16, wide = [0, 1, -1, 2, 0, -1, 1, 0][i], y0 = 16;
    [2, 3, 4, 4, 4, 4, 3, 2].forEach((w, j) => row(y0 + j, X - w, X + w)); row(y0 + 8, X - 1, X + 1); row(y0 + 9, X - 2, X + 2);
    if (i === 1) { row(y0 - 1, X - 4, X + 4); row(y0, X - 4, X + 6); row(y0 + 1, X - 4, X + 7); } if (i === 2) { row(y0 - 3, X - 1, X + 1); row(y0 - 2, X - 2, X + 2); row(y0 - 1, X - 2, X + 2); for (let j = 3; j < 12; j++) row(y0 + j, X - 5, X - 3); } if (i === 3) for (let j = 5; j < 13; j++) row(y0 + j, X - 4 + (j > 9 ? j - 9 : 0), X + 4 - (j > 9 ? j - 9 : 0)); if (i === 4) { row(y0 + 1, X - 8, X + 8); row(y0, X - 5, X + 5); row(y0 - 1, X - 4, X + 4); row(y0 - 2, X - 3, X + 3); } if (i === 5) for (let j = 1; j < 16; j++) row(y0 + j, X - 6 + (j < 3 ? 1 : 0), X + 6 - (j < 3 ? 1 : 0)); if (i === 6) { row(y0 - 2, X - 1, X); row(y0 - 1, X - 3, X + 3); }
    for (let j = 0; j < 40; j++) { const w = (j < 1 ? 4 : j < 2 ? 6 : j < 4 ? 7 : j < 14 ? 7.5 : 7 + (i % 3 === 2 ? (j - 14) * 0.18 : 0)) + wide; row(y0 + 10 + j, X - w, X + w); }
    if (s === 2) for (const f of [-1, 1]) for (let j = 0; j < 15; j++) { const x = X + f * (7 + wide + Math.round(3 * Math.sin(j * 0.17 + i))); row(y0 + 12 - j, x - 1, x + 1); } if (s === 2) for (const f of [-1, 1]) { const x = X + f * (7 + wide + Math.round(3 * Math.sin(2.4 + i))); row(y0 - 4, x - 1, x + 2); row(y0 - 5, x - 1, x + 1); }
    for (let y = 0; y < 62; y++) for (let x = 0; x < 34; x++) if (m[y * 34 + x]) { const top = !m[(y - 1) * 34 + x], side = x === 0 || x === 33 || !m[y * 34 + x + (i % 2 ? 1 : -1)]; g.fillStyle = top || (side && y < y0 + 20) ? E : C; g.fillRect(x, y, 1, 1); }
    // hands together in front of them; somebody's drink
    if (s === 1) { g.fillStyle = D2; g.fillRect(X - 6, y0 + 17, 13, 3); g.fillStyle = E; g.fillRect(X - 2, y0 + 14, 4, 4); g.fillRect(X - 6, y0 + 17, 4, 1); g.fillRect(X + 3, y0 + 17, 4, 1); } if (s === 0 && i % 4 === 3) { g.fillStyle = E; g.fillRect(X + 4, y0 + 17, 4, 5); g.fillStyle = '#ffce80'; g.fillRect(X + 4, y0 + 16, 4, 1); }
    return (G[key] = c);
  },
  crowd(q, T) {
    const u = this.u, up = u > 0.1 && T < 9.8; for (let r = 0; r < 2; r++) for (let i = 0; i < 36; i++) { const h = j => hash2(i, j, 7030 + r), x = -46 + i * 20.5 + 10 * r + 7 * h(1), b = (r ? 238 : 222) - 62 + 16 - Math.round(7 * h(2)), bt = T > 2.2 && T < 7.0 ? ((T - 2.3) / 0.5 + (h(3) > 0.8 ? 0.5 : 0)) % 1 : 1, clap = T > 2.2 && T < 7.0 && h(4) > 0.35, s = up && h(5) > 0.22 ? 2 : clap && bt < 0.42 ? 1 : 0, j = up ? Math.round(4 * Math.abs(Math.sin(u * 8 + i * 1.7)) * (0.4 + h(6))) : clap ? (bt < 0.2 ? 1 : 0) : Math.round(0.6 * Math.sin(T * 1.6 + i * 2)); q.drawImage(this.guest(Math.floor(h(7) * 8), r, s), Math.round(x) - 17, b - j); }
  },
  lantern(q, x, y, s, lit, c, sway) {
    const L = [['#7c2418', '#e06030', '#ffa850', '#ffe8a8'], ['#7c4418', '#e89838', '#ffd070', '#fff6d0'], ['#6c1c34', '#cc4854', '#ff9078', '#ffe0c0']][c % 3], w = Math.round(4 * s), h = Math.round(6 * s), X = Math.round(x + (sway || 0)), Y = Math.round(y), p = (a, b, W, H, C) => { q.fillStyle = C; q.fillRect(X + a, Y + b, W, H); };
    if (lit > 0.05) { q.globalAlpha = 0.09 * lit; for (const [r, z] of [[5, 0.5], [4, 1.2], [2.6, 1.8]]) p(-Math.round(w * r * 0.55), Math.round(h * (0.5 - z)), Math.round(w * r * 1.1), Math.round(h * z * 2), L[2]); q.globalAlpha = 1; }
    p(-w - 1, 0, 2 * w + 2, h * 2, '#1c0c14'); p(-w + 1, -1, 2 * w - 2, 1, '#1c0c14'); if (lit < 0.05) { p(-w, 1, 2 * w, h * 2 - 2, '#3a1c24'); return; }
    p(-w, 1, 2 * w, h * 2 - 2, L[1]); p(-w, 1, 1, h * 2 - 2, L[0]); p(w - 1, 1, 1, h * 2 - 2, L[0]); p(-w + 1, 2, 2 * w - 2, h * 2 - 4, L[2]); p(-Math.max(1, w - 2), Math.round(h * 0.7), Math.max(2, 2 * w - 4), Math.round(h * 0.8), L[3]); p(-w, Math.round(h * 0.5), 2 * w, 1, L[1]); p(-w, Math.round(h * 1.4), 2 * w, 1, L[1]);
  },
  LAMPS: (() => { const L = []; for (const [x0, y0, x1, y1, d, n, s, far] of [[-50, 20, 200, 30, 34, 6, 1.7, 0], [200, 30, 440, 24, 34, 6, 1.7, 0], [440, 24, 700, 14, 38, 6, 1.7, 0], [-70, 84, 170, 78, 30, 7, 1.25, 1], [170, 78, 420, 80, 34, 7, 1.25, 1], [420, 80, 700, 86, 32, 7, 1.25, 1], [-60, 134, 320, 130, 16, 13, 0.75, 2], [320, 130, 700, 136, 16, 13, 0.75, 2]]) for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; L.push({ x: lerp(x0, x1, k), y: lerp(y0, y1, k) + d * 4 * k * (1 - k), s, far }); } return L.sort((a, b) => a.x - b.x || a.far - b.far); })(),
  // when each lamp comes on: from the two of them outward
  lampOn(i) { return 0.72 + Math.abs(this.LAMPS[i].x - 262) / 420 * 0.72 + 0.04 * hash2(i, 1, 7040); },
  dark(T) { return T < 0.32 ? 0 : T < 0.72 ? smooth((T - 0.32) / 0.4) : T < 1.7 ? 1 - smooth((T - 0.72) / 0.98) : T < 9.62 ? 0 : T < 9.9 ? smooth((T - 9.62) / 0.28) : 1 - smooth(clamp((T - 9.9) / 0.36, 0, 1)); },
  place(q, t, T) {
    const d = this.dark(T), M = 60, on = T >= 0.72 && T < 9.9, P = { x: -M, y: -M, w: AW + 2 * M, h: AH + 2 * M }, S = this.on;
    if (on) {
      q.drawImage(this.floorPic(), -M, -M); this.crowd(q, T);
      // the strings, and the lamps on them (they are let go of at the end)
      for (let i = 0; i < this.LAMPS.length; i++) { const A = this.LAMPS[i], lit = clamp((T - this.lampOn(i)) / 0.12, 0, 1) * (0.9 + 0.1 * Math.sin(t * 7 + i * 3)), sw = 1.6 * Math.sin(t * 1.3 + i * 0.8), B = this.LAMPS.find((b, j) => j > i && b.far === A.far); if (B) { const n = Math.ceil(B.x - A.x); if (n < 70) for (let j = 0; j < n; j += 1) { q.fillStyle = '#2c1626'; q.fillRect(Math.round(A.x + j), Math.round(lerp(A.y, B.y, j / n) - 2), 1, 1); } }
        if (this.u < 0.12 + 0.5 * hash2(i, 3, 7041)) this.lantern(q, A.x, A.y, A.s, lit, i, sw); }
      // their light on the floor, breaking up on the boards
      q.globalAlpha = 0.16; for (let i = 0; i < this.LAMPS.length; i += 2) { const A = this.LAMPS[i]; if (T < this.lampOn(i)) continue; for (let j = 0; j < 9; j++) { const y = 212 + j * 6 + (A.far ? 0 : 26), w = 3 + 2 * Math.sin(j * 1.9 + t * 1.7 + i); if (w > 2) { q.fillStyle = '#ffb868'; q.fillRect(Math.round(A.x + Math.sin(t + j) * 1.5 - w), y, Math.round(2 * w), 1); } } } q.globalAlpha = 1;
      if (this.u > 0) this.risers(q, T, false);
    }
    if (d > 0) { q.globalAlpha = Math.round(d * 12) / 12 * 0.97; q.fillStyle = '#07040f'; q.fillRect(P.x, P.y, P.w, P.h); q.globalAlpha = 1; } void S;
  },
  // every lamp in the place let go of at once: the ones off the strings, and one from everybody there
  risers(q, T, front) {
    const u0 = this.u - 0.08; if (u0 < 0) return; const out = 1 - clamp((T - 9.72) / 0.5, 0, 1); if (out <= 0) return; q.globalAlpha = out;
    for (let i = 0; i < (front ? 15 : 92); i++) { const h = j => hash2(i, j, front ? 7051 : 7050), u = u0 - 0.55 * h(1); if (u < 0) continue; const sp = front ? 120 + 90 * h(2) : 60 + 80 * h(2), x = -30 + 700 * h(3) + 11 * Math.sin(u * 2.2 + i), y = (front ? 372 : 206 - 60 * h(5)) - sp * u - 26 * u * u, s = front ? 1.9 + 1.1 * h(4) : 0.55 + 0.75 * h(4); if (front && this.on && Math.abs(x - this.on.RR + 16) < 74) continue; if (y > -50) this.lantern(q, x, y, s, 0.8 + 0.2 * Math.sin(T * 8 + i), i, 0); } q.globalAlpha = 1;
  },

  // ---------------------------------------------------------------- their fire
  // the line their blades leave: his down by the floor, hers up by the shoulder
  ribbon(q, who, T) {
    if (T < 2.24 || T > 8.3) return; const f = who === 'ash' ? 'ash' : 'sis', C = who === 'ash' ? BO_R : BO_W, H = who === 'ash' ? 11 : 27, len = T > 7.7 ? 0.16 : 0.3, P = []; for (let i = 0; i <= 14; i++) { const s = T - len * (1 - i / 14), p = this[f](Math.max(2.2, s)); P.push([p.x - (p.flip ? -4 : 4), p.y - H - p.up, 0.4 + 4.4 * Math.pow(i / 14, 1.5)]); }
    let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (L < 26) return; bxStroke(q, P, C, 0, 7060);
    q.globalAlpha = 1; for (let i = 0; i < 9; i++) { const j = Math.floor(hash2(i, Math.floor(T * 30), 7061) * 13), p = P[j]; q.fillStyle = C[3]; q.fillRect(Math.round(p[0] + (hash2(i, 5, 7061) - 0.5) * 8), Math.round(p[1] - 6 * hash2(i, Math.floor(T * 15), 7062)), 1, 1); }
  },
  // where their feet have been: a line of small fires each, which add up to a figure on the floor. Before the last cut they run home into the swords
  steps() { const S = this.on; if (S.steps) return S.steps; const L = []; for (const w of ['ash', 'sis']) { let last = null; for (let s = 2.28; s < 6.95; s += 0.008) { const p = this[w](s); if (p.up > 5) { last = null; continue; } if (last && Math.hypot(p.x - last.x, (p.y - last.y) * 2) < 5) continue; last = p; const i = L.length; L.push({ w, s, x: p.x, y: p.y, h: hash2(i, 1, 7070), g: 6.98 + 0.46 * hash2(i, 2, 7070) }); } } return (S.steps = L); },
  blade(w, T) { const p = this[w](T); return w === 'ash' ? { x: p.x - 15, y: p.y - 13 } : { x: p.x - 17, y: p.y - 20 }; },
  floor(q, T) {
    const now = Math.floor(T * 15); if (T < 2.28 || T > 7.75) return; for (const e of this.steps()) {
      if (T < e.s) continue; const C = e.w === 'ash' ? BO_R : BO_W, age = T - e.s; let x = e.x, y = e.y;
      if (T > e.g) { const k = clamp((T - e.g) / 0.26, 0, 1), b = this.blade(e.w, T); if (k >= 1) continue; const z = k * k; x = lerp(e.x, b.x, z); y = lerp(e.y, b.y, z) - 34 * k * (1 - k); q.fillStyle = C[3]; q.fillRect(Math.round(x), Math.round(y), 2, 2); q.fillStyle = C[2]; q.fillRect(Math.round(lerp(e.x, x, 0.85)), Math.round(lerp(e.y, y, 0.85)), 1, 1); continue; }
      const f = hash2(Math.round(e.x), now, 7071), hgt = age < 0.4 ? 9 - 11 * age + 4 * f : 2.6 + 3 * f * e.h; q.fillStyle = C[1]; q.fillRect(Math.round(x) - 2, Math.round(y), 5, 1); q.fillStyle = C[2]; q.fillRect(Math.round(x) - 1, Math.round(y - hgt * 0.6), 3, Math.round(hgt * 0.6)); q.fillStyle = C[3]; q.fillRect(Math.round(x + (f - 0.5) * 2), Math.round(y - hgt), 1, Math.round(hgt)); if (age < 0.12) { q.fillStyle = C[4]; q.fillRect(Math.round(x) - 1, Math.round(y - 3), 2, 3); } }
  },
  arc(cx, cy, rx, ry, a0, a1, w, n = 22, tail = 0) { const P = []; for (let i = 0; i <= n; i++) { const k = i / n, a = a0 + (a1 - a0) * k; P.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a), 0.3 + w * Math.pow(Math.sin(Math.PI * Math.min(1, k * (1 - tail) + tail * k * k)), 0.8)]); } return P; },
  // one big open shape a hit, behind whoever it lands on
  shapes(q, T) {
    const S = this.on, { mx, Y } = S, B = BO_T, gone = (u, L, f = 0.45) => bxFade(clamp(u / L, 0, 1), f), G = i => { const b = S.a.blows[i], g = b && b.grade; return !g ? 1 : g === 'miss' ? 0.55 : g === 'good' ? 0.85 : 1; }; let u;
    // 1, his: a long low sickle along the floor
    u = T - B.h1; if (u > -0.1 && u < 0.5) { const k = G(0), a = clamp((u + 0.1) / 0.17, 0, 1), P = []; for (let i = 0; i <= 26; i++) { const s = i / 26 * a; P.push([lerp(S.L - 70, S.R + 26, s), Y + 3 - 15 * Math.sin(Math.PI * s * 0.8) * k + 4 * s, 0.3 + 11 * k * Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.86)), 1.3) * bxPop(u + 0.1)]); } bxStroke(q, P, BO_R, gone(u, 0.5), 7081); this.tongues(q, P, BO_R, u, 0.5, 11); }
    // 2, hers: a tall new moon coming down through them
    u = T - B.h2; if (u > -0.05 && u < 0.55) { const k = G(1), a = clamp((u + 0.05) / 0.11, 0, 1); bxStroke(q, this.arc(mx - 22, Y - 52, 66 * k, 62 * k, -2.0, -2.0 + 3.25 * a, 13 * k * bxPop(u + 0.05), 26, 0.35), BO_WS, gone(u, 0.55), 7082); }
    // 3, he throws her: four white blades going round
    u = T - B.h3; if (u > -0.12 && u < 0.5) { const k = G(2), r = 47 * k * bxPop(u + 0.12, 0.12), sp = -13 * (u + 0.12) * (1 - 0.8 * clamp(u / 0.5, 0, 1)); for (let i = 0; i < 4; i++) { const a = sp + i * TAU / 4, P = []; for (let j = 0; j <= 12; j++) { const z = j / 12; P.push([mx + Math.cos(a - z * 1.25) * r * (0.22 + 0.78 * z), Y - 36 + Math.sin(a - z * 1.25) * r * (0.22 + 0.78 * z) * 0.92, 0.3 + 7 * k * Math.sin(Math.PI * Math.min(1, z * 0.93 + 0.05))]); } bxStroke(q, P, BO_WS, gone(u, 0.5), 7083 + i); } }
    // 4, she throws him: a red drill, right through and out the other side
    u = T - B.h4; if (u > -0.2 && u < 0.5) { const k = G(3), head = this.ash(Math.min(T, B.h4 + 0.16)), x1 = S.C.x + 10, x0 = Math.min(x1 - 4, head.x - 10); for (let s = 0; s < 2; s++) { const P = [], n = 40; for (let i = 0; i <= n; i++) { const z = i / n, x = lerp(x0, x1, z), an = z * 15 + s * Math.PI - T * 26 * (1 - clamp(u / 0.4, 0, 1)); P.push([x, Y - 18 - 16 * Math.sin(Math.PI * Math.min(1, z * 1.1)) * 0.3 + Math.sin(an) * (3 + 15 * z) * k, 0.4 + 4.6 * k * (0.55 + 0.45 * Math.cos(an)) * (1 - z * 0.7)]); } bxStroke(q, P, s ? [BO_R[0], BO_R[0], BO_R[1], BO_R[2], BO_R[3]] : BO_R, gone(u, 0.5, 0.4), 7090 + s); } }
    // 5 and 6, round them: a curtain of fire along the way each of them came
    for (const [i, h, w, C] of [[4, B.h5, 'ash', BO_R], [5, B.h6, 'sis', BO_WS]]) { u = T - h; if (u < -0.22 || u > 0.6) continue; const k = G(i), P = []; for (let j = 0; j <= 24; j++) { const s = h - 0.23 + 0.44 * (j / 24); if (s > T) break; const p = this[w](s), z = Math.sin(Math.PI * j / 24); P.push([p.x, p.y - 4 - 10 * z, 0.5 + 6.5 * z * k]); } if (P.length > 2) { bxStroke(q, P, C, gone(u, 0.6), 7095 + i); this.tongues(q, P, C, u, 0.6, 26 * k); } }
  },
  tongues(q, P, C, u, L, h) { const n = Math.floor(clamp(u + 0.2, 0, 1) * 60); for (let i = 0; i < 44; i++) { const p = P[Math.floor(hash2(i, 1, 7100) * P.length)], k = clamp((u + 0.06) / L - 0.35 * hash2(i, 2, 7100), 0, 1); if (!p || k <= 0 || k >= 1) continue; const hh = h * (0.4 + 0.6 * hash2(i, 3, 7100)) * Math.sin(Math.PI * k), x = p[0] + (hash2(i, 4, 7100) - 0.5) * 12 + 3 * Math.sin(k * 7 + i), y = p[1] - p[2] * 0.7; q.fillStyle = C[2]; q.fillRect(Math.round(x) - 1, Math.round(y - hh * 0.75), 3, Math.round(hh * 0.75)); q.fillStyle = C[3]; q.fillRect(Math.round(x), Math.round(y - hh), 1, Math.round(hh)); } void n; },
  // the thread of her scarf, from her hand to his wrist, before she pulls
  thread(q, T) { if (T < 4.02 || T > 5.08) return; const A = this.ash(T), S = this.sis(T), a = { x: A.x - 6, y: A.y - 19 - A.up }, b = { x: S.x + 9, y: S.y - 25 - S.up }, sag = T < 4.68 ? 14 * (1 - clamp((T - 4.4) / 0.28, 0, 1)) + 3 * Math.sin(T * 20) * (1 - clamp((T - 4.4) / 0.28, 0, 1)) : 0, n = Math.ceil(Math.abs(a.x - b.x)); for (let i = 0; i <= n; i++) { const k = i / n, y = lerp(a.y, b.y, k) + sag * 4 * k * (1 - k); q.fillStyle = '#5c0e26'; q.fillRect(Math.round(lerp(a.x, b.x, k)), Math.round(y) + 1, 1, 1); q.fillStyle = T > 4.68 && Math.abs((T - 4.68) * 5 - (1 - k)) < 0.12 ? '#ffffff' : '#e06068'; q.fillRect(Math.round(lerp(a.x, b.x, k)), Math.round(y), 1, 1); } },
  star(q, x, y, r, C) { r = Math.round(r); if (r < 1) return; for (let i = -r; i <= r; i++) { const w = Math.abs(i) < r * 0.3 ? 3 : 1; q.fillStyle = Math.abs(i) < r * 0.4 ? '#ffffff' : C[3]; q.fillRect(Math.round(x) + i, Math.round(y) - (w >> 1), 1, w); q.fillRect(Math.round(x) - (w >> 1), Math.round(y) + i, w, 1); } },
  LINE: (x, S) => S.Y - 27 - (x - S.mx) * 0.045,
  // in front of everyone
  front(q, T) {
    const S = this.on, B = BO_T, C = (T0, len) => clamp((T - T0) / len, 0, 1); let u;
    this.thread(q, T);
    // two swords touched
    u = T - 2.02; if (u > 0 && u < 0.3) { const a = this.ash(2.02), b = this.sis(2.02), x = (a.x + b.x) / 2, y = S.Y - 24; this.star(q, x, y, 11 * (u < 0.05 ? u / 0.05 : 1 - (u - 0.05) / 0.25), BO_R); for (let i = 0; i < 12; i++) { const an = -0.3 - 2.5 * hash2(i, 1, 7110), r = 30 * easeOut(u / 0.3) * (0.4 + 0.6 * hash2(i, 2, 7110)); q.fillStyle = i % 2 ? BO_R[3] : BO_W[3]; q.fillRect(Math.round(x + r * Math.cos(an)), Math.round(y + r * Math.sin(an) + 60 * u * u), 1, 1); } }
    // the fire in their swords, held
    if (T > 7.0 && T < B.go) { const k = C(7.05, 0.6), f = 0.7 + 0.3 * Math.sin(T * 40); for (const w of ['ash', 'sis']) { const b = this.blade(w, T); this.star(q, b.x, b.y, 9 * k * k * f, w === 'ash' ? BO_R : BO_W); } }
    // gone: a hair of light across all of them
    u = T - B.go; if (u > 0 && u < 0.3) { const a = clamp(u / 0.06, 0, 1), k = 1 - C(B.go + 0.1, 0.2); q.globalAlpha = k; for (let x = -60; x < 700 * a; x++) { q.fillStyle = u < 0.1 ? '#ffffff' : '#ffd8b0'; q.fillRect(x, Math.round(this.LINE(x, S)), 1, u < 0.05 ? 2 : 1); } q.globalAlpha = 1; }
    // his click. The bottom of it catches
    u = T - B.clickA; if (u > 0 && u < 0.48) { const p = this.ash(T); this.star(q, p.x + 7, p.y - 12, 10 * (u < 0.04 ? 1 : 1 - (u - 0.04) / 0.22), BO_R); const a = clamp(u / 0.3, 0, 1); for (let x = S.RR; x > lerp(S.RR, -40, a); x--) if (hash2(x, Math.floor(T * 20), 7120) > 0.35) { q.fillStyle = hash2(x, 3, 7120) > 0.6 ? BO_R[3] : BO_R[2]; q.fillRect(x, Math.round(this.LINE(x, S)) + 1, 1, 1); } }
    // hers
    u = this.u; if (u >= 0 && u < 0.86) {
      const p = this.sis(T); if (u < 0.3) this.star(q, p.x + 5, p.y - 18, 15 * (u < 0.04 ? 1 : 1 - (u - 0.04) / 0.26), BO_W);
      const open = u < 0.05 ? u / 0.05 : u < 0.2 ? 1 : Math.pow(1 - (u - 0.2) / 0.66, 2.2), H = 30 * open, WD = 400 + 200 * clamp(u / 0.12, 0, 1), eat = clamp((u - 0.28) / 0.55, 0, 1);
      for (let x = -56; x < AW + 56; x++) { const z = 1 - Math.pow(Math.abs(x - S.mx) / WD, 1.6), y = Math.round(this.LINE(x, S)); if (z <= 0) continue; const jag = (hash2(x >> 1, Math.floor(T * 24), 7130) - 0.4) * 5 * open, hu = Math.max(0, H * z + jag), hd = Math.max(0, H * 0.85 * z + (hash2(x >> 1, Math.floor(T * 24), 7131) - 0.4) * 5 * open);
        for (const [h, s, D] of [[hu, -1, BO_W], [hd, 1, BO_R]]) { const n = Math.round(h); if (n < 1) continue; for (const [f, c] of [[1, D[1]], [0.84, D[2]], [0.6, D[3]], [0.34, D[4]]]) { if (eat > 0 && hash2(x, Math.round(f * 10), 7132) < eat * f * 1.1) continue; const m = Math.round(n * f); if (m > 0) { q.fillStyle = c; q.fillRect(x, s < 0 ? y - m : y + 1, 1, m); } } } q.fillStyle = '#ffffff'; if (hash2(x, 9, 7133) > eat) q.fillRect(x, y, 1, 1); }
      // bits of both going the way each of them went
      for (let i = 0; i < 90; i++) { const h = j => hash2(i, j, 7140), v = u * (1.1 + h(1)), up = i % 2, x = S.mx + (h(2) - 0.5) * 640 + (h(3) - 0.5) * 60 * v, y = this.LINE(x, S) + (up ? -1 : 1) * (H * 0.4 + 90 * v * h(4)) + (up ? -10 : 34) * v * v, z = 1 - clamp(u / (0.4 + 0.46 * h(5)), 0, 1); if (z <= 0) continue; q.fillStyle = (up ? BO_W : BO_R)[z > 0.6 ? 4 : z > 0.3 ? 3 : 2]; const w = z > 0.5 && h(6) > 0.5 ? 2 : 1; q.fillRect(Math.round(x), Math.round(y), w, w); }
    }
    if (this.u > 0) this.risers(q, T, true);
  },

  // ---------------------------------------------------------------- the camera: [time, x, up from the floor, how close]
  shot(T) {
    const S = this.on, { mx, Y, L, R, LL, LX, RR } = S, c0 = S.cam0 || { x: 320, y: 180, z: 1 }, K = [[0, c0.x, c0.y, c0.z], [0.95, 262, Y - 32, 1.65], [1.95, 268, Y - 32, 1.9], [2.28, 284, Y - 40, 1.4], [2.62, mx - 10, Y - 46, 1.3], [3.2, mx + 34, Y - 48, 1.36], [3.9, R - 16, Y - 36, 1.62], [4.2, mx, Y - 48, 1.32], [4.66, (LL + R) / 2, Y - 44, 1.2], [5.05, mx - 14, Y - 44, 1.36], [5.5, LL + 80, Y - 40, 1.45], [6.0, mx, Y - 42, 1.32], [6.55, mx, Y - 42, 1.36], [7.1, LX + 40, Y - 34, 1.7], [7.68, LX + 26, Y - 31, 2.0], [7.8, mx, Y - 44, 1.22], [8.56, mx + 36, Y - 42, 1.4], [8.66, mx, Y - 58, 1.1], [9.4, mx - 10, Y - 88, 1.06], [10.0, 320, 180, 1.02], [10.5, 320, 180, 1]];
    let i = 0; while (i < K.length - 2 && T >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = smooth(clamp((T - a[0]) / (b[0] - a[0]), 0, 1)), z = Math.max(1, lerp(a[3], b[3], k)); return { x: clamp(lerp(a[1], b[1], k), AW / 2 / z, AW - AW / 2 / z), y: clamp(lerp(a[2], b[2], k), AH / 2 / z, AH - AH / 2 / z), z }; void L;
  },
  camera(t) {
    const S = this.on, T = this.T(t), f = View.camNow; if (!f) return; if (!S.cam0) S.cam0 = { x: f.x, y: f.y, z: f.z }; const back = smooth(clamp((T - 10.05) / 0.45, 0, 1)), n0 = this.shot(T), n = { x: lerp(n0.x, f.x, back), y: lerp(n0.y, f.y, back), z: lerp(n0.z, f.z, back) }, jx = Cam.ox + (f.x - AW / 2) * APX * f.z, jy = Cam.oy + (f.y - AH / 2) * APX * f.z;
    View.camNow = n; Cam.zoom = n.z; Cam.ox = -(n.x - AW / 2) * APX * n.z + jx; Cam.oy = -(n.y - AH / 2) * APX * n.z + jy;
  },
  // ---------------------------------------------------------------- sounds, by the time inside it
  SND: [[0.16, 'sisLeap'], [2.02, 'boClink'], [2.3, 'whoosh'], [2.34, 'sisLeap'], [3.4, 'whoosh'], [3.62, 'whoosh'], [3.82, 'whoosh'], [3.96, 'sisLeap'], [4.7, 'boPull'], [5.76, 'whoosh'], [6.96, 'boGather'], [7.72, 'boGone'], [8.12, 'boClickA'], [8.6, 'boClickB'], [8.62, 'boCut'], [8.95, 'a5Cheer'], [9.52, 'sisLeap'], [10.06, 'step'], [10.64, 'sisLeap']].concat([0.8, 0.94, 1.06, 1.18, 1.3].map((t, i) => [t, 'boLamp', i])).concat(Array.from({ length: 10 }, (_, i) => [2.3 + i * 0.5, 'a5Clap'])),
  update(V, t) {
    const S = this.on; if (V.F !== S.F) { this.on = null; return; } if (!S.v) { S.v = V.mkVis(S.she); S.v.guest = true; V.vis.push(S.v); }
    const T = this.T(t); if (T >= BO_T.h7 - 0.001 && S.t7 == null) S.t7 = t; this.u = S.t7 == null ? -9 : t - S.t7; this.SND.forEach(([a, n, o], i) => { if (T >= a && T < a + 0.4 && !S.played.has(i)) { S.played.add(i); if (n && (typeof SOUNDS === 'undefined' || SOUNDS[n])) Sfx.play(n, 0, o != null ? { i: o } : undefined); } });
    if (this.u >= 0 && !S.shook) { S.shook = true; V.shake = { t0: t, amp: 6, dir: 1, len: 0.5 }; V.lights.push({ x: S.mx, y: S.Y - 30, r: 170, col: [255, 210, 170], a: 0.24, t0: t, life: 0.4 }); }
    this.camera(t); if (T > 11.2 && S.F.act !== S.a) { V.vis = V.vis.filter(v => v !== S.v); this.on = null; }
  },
  words(t) {
    const S = this.on, T = this.T(t); if (App.noHud) return; const say = (who, text, a, b, c) => { if (T < a || T > b) return; const p = this[who](T), P = View.toUI(p.x, p.y - p.up - 60); uiText(text, clamp(P.x, 80, AW - 80), Math.max(40, P.y), { color: c, edge: 'line', align: 'center' }); };
    say('sis', 'Both of us?', 0.82, 1.42, '#fff0e0'); say('ash', 'Both of us.', 1.44, 2.04, '#ffd8a0'); say('ash', 'You were late.', 8.98, 9.4, '#ffd8a0'); say('sis', 'I know!', 9.36, 9.86, '#fff0e0');
    // its name, in both their fires, as the cut opens
    const u = this.u - 0.1; if (u > 0 && T < 9.72) { const g = UI.g, k = u < 0.07 ? 1.35 - 0.35 * (u / 0.07) : 1, a = 1 - clamp((T - 9.5) / 0.22, 0, 1), y = 304; g.save(); g.globalAlpha = a; g.translate(AW / 2, y); g.scale(k, k); g.translate(-AW / 2, -y); const W = s => bigText(s, 3, '#ffffff').tw, w1 = W('BOTH'), w2 = W('OF'), w3 = W('US'), gp = 12, x0 = AW / 2 - (w1 + w2 + w3 + gp * 2) / 2; txt(g, 'BOTH', x0, y, 3, BO_R[3], { outline: '#2a0610' }); txt(g, 'OF', x0 + w1 + gp, y, 3, '#ffe0c0', { outline: '#2a0a1c' }); txt(g, 'US', x0 + w1 + w2 + gp * 2, y, 3, '#ffffff', { outline: '#3a2a5c' }); g.restore(); }
  },
};
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  boClink(S, t) { S.ring(t, { f: 1760, dur: 0.9, gain: 0.16, parts: [1, 1.5, 2.76, 4.1] }); S.burst(t, { dur: 0.012, f: 4200, q: 2, gain: 0.3 }); },
  boLamp(S, t, o) { const f = [392, 494, 587, 659, 784][(o && o.i) || 0]; S.tone(t, 0.5, { f0: f, f1: f, gain: 0.08, attack: 0.01 }); S.noise(t, 0.12, { filter: 'bandpass', f0: 900, f1: 1900, q: 1.2, gain: 0.1, attack: 0.02 }); },
  boPull(S, t) { S.tone(t, 0.24, { f0: 130, f1: 420, gain: 0.2, attack: 0.02 }); S.swish(t + 0.06, { dur: 0.42, f0: 500, fp: 3200, f1: 800, gain: 0.34, peak: 0.6 }); },
  boGather(S, t) { S.noise(t, 0.8, { filter: 'bandpass', f0: 300, f1: 3200, q: 1.1, gain: 0.2, attack: 0.7 }); S.tone(t, 0.78, { f0: 110, f1: 330, gain: 0.12, attack: 0.6 }); },
  boGone(S, t) { S.swish(t, { dur: 0.22, f0: 2600, fp: 7200, f1: 1800, gain: 0.42, peak: 0.25 }); S.ring(t + 0.02, { f: 2637, dur: 0.5, gain: 0.05, parts: [1, 2.01] }); },
  boClickA(S, t) { S.burst(t, { dur: 0.016, f: 1500, q: 5, gain: 0.5 }); S.thump(t, { f0: 260, f1: 150, dur: 0.06, gain: 0.35 }); S.ring(t, { f: 988, dur: 0.5, gain: 0.07, parts: [1, 2.7] }); },
  boClickB(S, t) { S.burst(t, { dur: 0.016, f: 2300, q: 5, gain: 0.55 }); S.thump(t, { f0: 330, f1: 190, dur: 0.05, gain: 0.35 }); S.ring(t, { f: 1480, dur: 0.6, gain: 0.08, parts: [1, 2.7] }); },
  boCut(S, t) { S.thump(t, { f0: 110, f1: 26, dur: 0.9, gain: 0.95 }); S.noise(t, 1.1, { filter: 'lowpass', f0: 5200, f1: 180, q: 0.8, gain: 0.5, attack: 0.005 }); S.swish(t, { dur: 0.5, f0: 6000, fp: 7600, f1: 500, gain: 0.4, peak: 0.05 }); [293.7, 440, 587.3, 880].forEach((f, i) => S.ring(t + 0.03 + i * 0.012, { f, dur: 2.4, gain: 0.09, parts: [1, 2, 3.01] })); },
});

// ---------------------------------------------------------------- in the fight
{
  const mf = makeFight; makeFight = function (def) {
    const F = mf.apply(this, arguments), ch = F.choose; if (!F.def) F.def = def;
    F.choose = c => { if (c.cmd !== 'both') return ch(c); const T = F.units[c.target]; if (F.phase !== 'menu' || !BO.ready(F) || !T || T.side !== 'enemy' || T.down) return false; F.inputs.push([F.t, 'both', '', T.id]); return BO.start(F, T); };
    return F;
  };
  // (nobody goes down before the last click)
  const fh = fightHurt; fightHurt = function (F, u, dmg) { const S = BO.on; if (S && S.F === F && F.act === S.a && u.side === 'enemy' && S.a.bi < 6 && dmg >= u.hp && u.hp > 0) dmg = Math.max(0, u.hp - 1); return fh.call(this, F, u, dmg); };
  if (typeof autoOptions === 'function') { const ao = autoOptions; autoOptions = function (F) { const out = ao.apply(this, arguments); if (!BO.ready(F)) return out; const E = F.living('enemy'), one = Object.assign({}, MOVES.bothOfUs, { blows: [{ at: 1, input: 'press', str: BO_STR.reduce((n, k) => n + k, 0), el: 'fire' }] }), v = E.reduce((n, e) => n + Math.min(e.hp, autoDamage(F, F.turn, one, e).dmg), 0); out.push({ cmd: 'both', target: E[0].id, v: v * 0.9 }); out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0)); return out; }; }
}
// ---------------------------------------------------------------- in the view
{
  const mine = V => BO.on && V.F === BO.on.F && !(typeof SisStep !== 'undefined' && SisStep.inG), who = v => (BO.on && v.u === BO.on.u ? 'ash' : BO.on && v.u === BO.on.she ? 'sis' : null);
  const up = View.update; View.update = function (t) { const r = up.apply(this, arguments); if (mine(this)) BO.update(this, t); return r; };
  const ph = View.posHook, hook = function (v, t) { const w = mine(View) && who(v); if (w) { const T = BO.T(t); if (w === 'sis' || T < 10.05) return BO[w](T); } return ph ? ph.call(this, v, t) : null; }; if (ph) for (const k in ph) hook[k] = ph[k]; View.posHook = hook;
  const po = View.poseOf; View.poseOf = function (v, t) { const w = mine(this) && who(v), T = w ? BO.T(t) : 0; if (w === 'sis' || (w && T < 10.3)) return { p: BO.pose(w, T), dx: 0, dy: 0, dz: 0, smear: null }; return po.apply(this, arguments); };
  // the rest of the party step out of the light
  const dr = View.draw; View.draw = function (g, t) {
    if (!mine(this)) return dr.apply(this, arguments); const S = BO.on, T = BO.T(t), n = Math.min(smooth(clamp((T - 0.34) / 0.3, 0, 1)), 1 - smooth(clamp((T - 9.94) / 0.24, 0, 1))), H = n > 0.01 ? this.vis.filter(v => v && v.u.side === 'hero' && !who(v)) : [], was = H.map(v => Object.getOwnPropertyDescriptor(v, 'alpha'));
    for (const v of H) { let x = 1; Object.defineProperty(v, 'alpha', { configurable: true, enumerable: true, get: () => x * (1 - n), set(k) { x = k; } }); }
    const A = BO.ash(T), B = BO.sis(T); const keep = (this.props || []).filter(p => !p.bo), on = T > 0.7 && T < 9.9; this.props = (on ? [] : keep).concat(['ash', 'sis'].map((w, i) => ({ F: S.F, bo: true, t0: -1, t1: 1e9, y: () => (i ? B.y : A.y) - 0.5, draw: q => BO.ribbon(q, w, T) })));
    try { return dr.apply(this, arguments); } finally { this.props = keep; H.forEach((v, i) => { delete v.alpha; if (was[i] && 'value' in was[i]) v.alpha = was[i].value; }); }
  };
  const db = HeroFx.drawBack; HeroFx.drawBack = function (g, t) { const r = db.apply(this, arguments); if (mine(View)) { const T = BO.T(t); Lens.chunky(q => { BO.place(q, t, T); BO.floor(q, T); BO.shapes(q, T); }); } return r; };
  const df = View.drawFx; View.drawFx = function (q, t) { const r = df.apply(this, arguments); if (mine(this)) BO.front(q, BO.T(t)); return r; };
  // the last click cuts the picture in two for a moment, and each half slides
  const di = View.drawImpact; View.drawImpact = function (g, t) {
    const r = di.apply(this, arguments); if (!mine(this) || !uiMotion()) return r; const u = BO.u; if (u < 0 || u > 0.34) return r; const S = BO.on, k = u < 0.06 ? 1 : 1 - smooth((u - 0.06) / 0.28), d = Math.round(7 * k) * APX; if (!d) return r;
    let B = BO.half; if (!B) { B = BO.half = document.createElement('canvas'); } if (B.width !== Lens.c.width || B.height !== Lens.c.height) { B.width = Lens.c.width; B.height = Lens.c.height; } const b = B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(Lens.c, 0, 0); const M = g.getTransform(), y = x => (BO.LINE(x, S)) * M.d + M.f, X = x => x * M.a + M.e;
    for (const s of [-1, 1]) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); const xa = -80, xb = AW + 80; g.moveTo(X(xa), y(xa)); g.lineTo(X(xb), y(xb)); g.lineTo(X(xb), s < 0 ? -999 : B.height + 999); g.lineTo(X(xa), s < 0 ? -999 : B.height + 999); g.closePath(); g.clip(); g.drawImage(B, s * d, 0); g.restore(); } return r;
  };
  const r0 = View.rate0; View.rate0 = function (t) { const r = r0.apply(this, arguments); if (!mine(this) || !uiMotion()) return r; return BO.u > 0.04 && BO.u < 0.14 ? Math.min(r, 0.3) : r; };
  const sh = View.sceneHide; View.sceneHide = function (F, t) { const h = sh ? sh.apply(this, arguments) || 0 : 0; if (!BO.on || BO.on.F !== F) return h; const T = BO.T(t); return Math.max(h, Math.min(smooth(clamp((T - 0.3) / 0.3, 0, 1)), 1 - smooth(clamp((T - 9.9) / 0.3, 0, 1)))); };
  const ui = HeroFx.drawUI; HeroFx.drawUI = function (t) { const r = ui.apply(this, arguments); if (mine(View)) BO.words(t); return r; };
  const sp = View.spotOf; if (sp) View.spotOf = function (a) { return a && a.move && a.move.both ? null : sp.apply(this, arguments); };
  // the floor and the lamps are painted before they are first needed, so nothing waits for them
  const rs = View.reset; View.reset = function (F) { const r = rs.apply(this, arguments); if (F && !F.sisStep) { BO.on = null; if (!BO.pic && BO.knows() && F.units.some(u => u.kind === 'hero')) setTimeout(() => BO.floorPic(), 60); } return r; };
}
// ---------------------------------------------------------------- the menu: one row under his ultimate, only while it can be used
{
  const M = Menu, ro = M.rows, cf = M.confirm, ca = M.can, hi = M.prompt;
  M.rows = function () { const L = ro.apply(this, arguments); if (!this.mode || this.mode === 'main') { const i = L.findIndex(r => r.id === 'ult'); if (i >= 0 && BO.ready(App.F)) L.splice(i + 1, 0, { id: 'both', label: 'Both of Us', move: MOVES.bothOfUs, both: true, col: 0, line: L[i].line + 1, span: 2 }); } return L; };
  M.can = function (c) { return c.id === 'both' ? BO.ready(App.F) : ca.apply(this, arguments); };
  M.confirm = function () { const c = this.mode === 'target' || this.mode === 'analyze' ? null : this.cur(); if (!c || c.id !== 'both') return cf.apply(this, arguments); this.flashR = this.selRect ? { r: this.selRect.slice(), t: UIA.now() } : null; if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; } Sfx.play('ui'); this.pick = { from: 'main', move: MOVES.bothOfUs, choice: { cmd: 'both' } }; this.mode = 'target'; const f = this.foes(), i = f.findIndex(u => u.id === this.lastTarget); this.tIndex = Math.max(0, i); };
  if (hi) M.prompt = function () { const c = this.mode && this.mode !== 'target' && this.mode !== 'analyze' ? this.cur() : null; return c && c.id === 'both' ? MOVES.bothOfUs.hint : hi.apply(this, arguments); };
}
if (typeof location !== 'undefined' && /[?&]both=1/.test(location.search)) window.BOTH_ON = true;
