'use strict';
// (tool pages only) &m65again=1: "Again." after every move it can follow, from full health, to film it
if (typeof location !== 'undefined' && /\/tools\//.test(location.pathname) && new URLSearchParams(location.search).get('m65again')) Object.assign(M65, { AGAIN_ODDS: 1, AGAIN_FROM: 1 });
// THE MASTER, plan 65: the young him's scene, the old man at the edge of the yard, the calls, and the young him's cuts
// (the rules: master65-moves.js; plan 64's effects, which these lean on: master64-fx.js).
//
// HE STEPS OUT (m65Out), by time from its start (M65_OUT):
//   0     the colour drains out of the yard (the picture goes grey: Lens.end's sat)
//   0.9   the young him steps out of the old man, in a burst of gold, and on two steps; the old man's knees give a little
//   2.6   a snap in on the young face; silence; a glint runs down the steel (3.4)
//   4.62  the draw: one line from his steel across the whole picture; the picture comes apart along it and the top slides
//   6.2   it snaps back with a crack and a wall of wind; the colour is back; the old man is on one knee at the edge
//   6.9   "...Go on, then."
//   8.4   the sword up before his face; gold runs up the steel (8.6); his name in the lower bar (9.2)
//   11.0  back to his place
const M65_OUT = { drain: 0.8, out: 0.9, snap: 2.6, glint: 3.4, cut: 4.62, slide: 4.75, back: 6.2, say: 6.9, up: 8.4, gold: 8.6, name: 9.2, home: 11.0, len: 12.3 };
const M65_KNEEL = Object.assign({}, MASTER_POSES.m64Lower, { drop: 11, dip: 4, ff: 3, fb: -9, pa: 3.05, rHf: 6, rHu: 6, lHf: 4, lHu: 7, look: 1 });
const m65Mix = (A, B, k) => { const o = Object.assign({}, A); for (const c in B) if (typeof B[c] === 'number' && typeof A[c] === 'number') o[c] = A[c] + (B[c] - A[c]) * k; return o; };
const M65_HALF = m65Mix(MASTER_POSES.m64Lower, M65_KNEEL, 0.35);
const M65G = ['#fffbe8', '#ffe08a', '#ffb83a', '#c8701a'];
// the act of his that is playing now, or just ended (the scene's and Both of Us's effects run past the end of the act)
const m65Act = (F, id) => { const a = F && (F.act || F.lastAct); return a && a.move === MOVES[id] && a.actor.kind === 'master' ? a : null; };
const m65Q = k => m64Stp(k, 4);

// ---------------------------------------------------------------- the old man, drawn beside the young him
// where he is and how he stands at fight time t (or null: he is the fighter himself, or gone back into him)
function m65OldAt(V, v, t) {
  const u = v.u, F = V.F, M = u.mem; if (!F || !M || !M.m64) return null;
  const hx = u.x - (M.young && u.yielded ? M65.MERGE : 0), hy = u.y, edge = { x: hx + M65.OLD.dx, y: hy + M65.OLD.dy };
  const S = m65Act(F, 'm65Out');
  if (S) {
    const s = t - S.t0; if (s < M65_OUT.out) return null;
    if (s < M65_OUT.back) { const k = smooth(clamp((s - 1.2) / 0.8, 0, 1)); return { x: hx, y: hy, d: -1, p: m65Mix(MASTER_POSES.m64Lower, M65_HALF, k) }; }
    return { x: edge.x, y: edge.y, d: -1, p: M65_KNEEL };
  }
  if (!M.young) return null;
  const B = m65Act(F, 'm65Both');
  if (B && B.blows.length) {
    const s = t - B.t0, Lz = B.blows[B.blows.length - 1].L, f0 = B.blows[0].L - 0.72 + M65.WOOD, by = hx + M65.MERGE;
    if (t >= B.m65Merge) return null;
    if (s < 0.6) return { x: edge.x, y: edge.y, d: -1, p: M65_KNEEL };
    if (s < 1.4) return { x: edge.x, y: lerp(edge.y, hy, smooth((s - 0.6) / 0.8)), d: -1, p: m65Mix(M65_KNEEL, MASTER_POSES.m64Hip, smooth((s - 0.6) / 0.8)) };
    if (s < 2.6) { const k = (s - 1.4) / 1.2, st = Math.floor(k * 6); return { x: Math.round(lerp(edge.x, by, smooth(k))), y: hy, d: -1, p: MASTER_POSES[st % 2 ? 'm64HipB' : 'm64HipA'] }; }
    if (t < f0) return { x: by, y: hy, d: -1, p: MASTER_POSES.m64Hip };
    const Y = m64PoseAt(V, B, Math.min(t - M65.WOOD, Lz + 2.1)); if (!Y) return null;
    return { x: Y.x - M65.MERGE * Y.d, y: Y.y, d: Y.d, p: Y.p };
  }
  if (u.yielded) return null;
  return { x: edge.x, y: edge.y, d: -1, p: M65_KNEEL };
}
function m65DrawOld(q, v, O, o = {}) {
  const st = m65DrawOld.st || (m65DrawOld.st = {});
  ART.master.draw(Object.assign({}, O.p, { yg: 0, sw: 0, adv: 0 }), st, {});
  sprDraw(q, st, Math.round(O.x), Math.round(O.y + (v.lift || 0)), { flip: O.d < 0, alpha: o.alpha == null ? 1 : o.alpha, rimL: 0.4, rimR: 0.2 });
  if (v.p) ART.master.draw(v.p, {}, {});          // (back to the fighter's own drawing: the body keeps one head at a time)
}
// gold running up the steel from the hand (run: how far up, 0 to 1), then burning along all of it
function m65Flame(q, X, Y, p, d, t, run = 1, len = 24) {
  const s = masterSwordAt(p), ax = X + d * s.hx, ay = Y + s.hy, bx = X + d * s.tx, by = Y + s.ty, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
  const x0 = Math.floor(Math.min(ax, bx)) - 10, x1 = Math.ceil(Math.max(ax, bx)) + 10, y0 = Math.floor(Math.min(ay, by)) - len - 14, y1 = Math.ceil(Math.max(ay, by)) + 3;
  skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
    const k = ((x - ax) * dx + (y - ay) * dy) / L2; if (k < 0.12 || k > 1 || k > run) return 0;
    return Math.hypot(x - ax - dx * k, y + 2 - ay - dy * k) < 2.1 ? 1 : 0;
  }, { len, wind: 0.04, seed: 8, t, pal: MASTER_GOLD, wisp: 0.4, minCool: 0.06 });
}
{
  const db0 = ART.master.drawBack;
  ART.master.drawBack = function (q, v, t) {
    const u = v.u, M = u.mem, F = View.F;
    const O = v.p && m65OldAt(View, v, t); if (O) m65DrawOld(q, v, O);
    const S = m65Act(F, 'm65Out'), s = S ? t - S.t0 : 99;
    if (S || M && M.young) {          // the flame he had then: gold, on the steel (none on him before the scene gives it him)
      const run = S && s < M65_OUT.gold + 0.9 ? smooth((s - M65_OUT.gold) / 0.9) : 1;
      if (v.p && !u.down && s >= M65_OUT.gold && run > 0) m65Flame(q, v.x, v.y + v.lift, v.p, m64Dir(v.flip), t, run, S && s < M65_OUT.home ? 30 : 20);
      return;
    }
    return db0.call(this, q, v, t);
  };
  // no Guard bar under the young him's health
  const b20 = KITS.master.bar2; KITS.master.bar2 = function (bx, by, BW, u, v, t) { if (m65Is(u) || u.mem && u.mem.toYoung) return; return b20.call(this, bx, by, BW, u, v, t); };
}

// ---------------------------------------------------------------- paths: the scene (a step out of him, and back), Both of Us
{
  const po0 = m64PathOf;
  m64PathOf = function (V, a) {
    if (a.m64P) return a.m64P;
    const u = a.actor, m = a.move, T0 = a.t0, hx = u.x, hy = u.y;
    if (m.m64Path === 'm65out') return (a.m64P = { me: [[T0, hx, hy, true], [T0 + 0.95, hx, hy, true], [T0 + 1.7, hx - 30, hy, true, 'lin'], [T0 + M65_OUT.home, hx - 30, hy, true], [T0 + 11.8, hx, hy, true, 'lin']], others: {} });
    if (m.m64Path === 'm65both') {
      const pts = [[T0, hx, hy, true]], front = h => (V.artOf(h).front || 0); let last = null;
      a.blows.forEach(b => {
        if (b.def.cut !== 'yBoth') return;
        const sx = b.tgt.x + 26 + front(b.tgt), sy = b.tgt.y;
        pts.push([b.L - 0.74, last ? last.x : hx, last ? last.y : hy, true], [b.L - 0.6, sx, sy, true, 'dash']); last = { x: sx, y: sy };
      });
      const Lz = a.blows[a.blows.length - 1].L;
      pts.push([Lz + 0.9, last.x, last.y, true], [Lz + 0.95, last.x, last.y, false], [Lz + 2.0, hx, hy, false, 'lin'], [Lz + 2.1, hx, hy, true], [Lz + 2.2, hx, hy, false], [Lz + 2.6, hx + M65.MERGE, hy, false, 'lin'], [Lz + 2.65, hx + M65.MERGE, hy, true]);
      return (a.m64P = { me: pts, others: {} });
    }
    return po0(V, a);
  };
}

// ---------------------------------------------------------------- the camera, the dark, the grey
{
  const cc0 = ART.master.cineCam;
  ART.master.cineCam = function (V, a, t, c) {
    if (a.move === MOVES.m65Out && Settings.motion !== 'reduced') {
      const v = V.of(a.actor); if (!v) return null;
      const s = t - a.t0, O = M65_OUT, ex = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k) }), fast = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
      const both = { x: a.actor.x - 16, y: a.actor.y - 22, z: 1.7 }, face = { x: v.x + m64Dir(v.flip) * 2, y: a.actor.y - 31, z: 4.2 }, all = { x: AW / 2, y: AH / 2, z: 1 }, gold = { x: v.x, y: a.actor.y - 34, z: 2.2 };
      let r;
      if (s < O.out) r = ex(c, both, smooth(s / O.out));
      else if (s < O.snap) r = Object.assign({}, both, { z: both.z + (s - O.out) * 0.06 });
      else if (s < O.snap + 0.14) r = ex(both, face, fast((s - O.snap) / 0.14));
      else if (s < 4.4) r = Object.assign({}, face, { z: face.z + (s - O.snap) * 0.12 });
      else if (s < O.cut) r = ex(Object.assign({}, face, { z: 4.4 }), all, fast((s - 4.4) / 0.2));
      else if (s < O.up) r = all;
      else if (s < O.up + 0.8) r = ex(all, gold, smooth((s - O.up) / 0.8));
      else if (s < O.home) r = Object.assign({}, gold, { z: gold.z + (s - O.up - 0.8) * 0.05 });
      else r = ex(gold, c, smooth((s - O.home) / 1.2));
      for (const [s0, amt] of [[O.out, 0.05], [O.snap, 0.08], [O.cut, 0.06], [O.back, 0.1], [O.gold + 0.9, 0.05]]) { const d = s - s0; if (d >= 0 && d < 0.5) r = Object.assign({}, r, { z: r.z * (1 + amt * (1 - d / 0.5) * (1 - d / 0.5)) }); }
      return r;
    }
    return cc0 ? cc0.call(this, V, a, t, c) : null;
  };
  const cd0 = ART.master.cineDark;
  ART.master.cineDark = function (V, a, t) {
    if (a.move === MOVES.m65Out) { const s = t - a.t0, O = M65_OUT; return s < O.out ? 0.25 * s / O.out : s < O.snap ? 0.3 : s < O.back ? 0.55 : s < O.up ? 0.2 : s < O.home ? 0.32 : Math.max(0, 0.32 - (s - O.home) * 0.3); }
    if (a.move === MOVES.m65All) { const s = t - (a.t0 + a.move.drawAt); return s < -1.6 ? 0 : s < -1.2 ? (s + 1.6) * 0.8 : s < 1.6 ? 0.32 : Math.max(0, 0.32 - (s - 1.6) * 0.4); }
    if (a.move === MOVES.m65Both) { const s = t - a.t0, end = a.m65Merge - a.t0; return s < 0.6 ? s / 0.6 * 0.3 : s < end ? 0.3 : Math.max(0, 0.3 - (s - end)); }
    return cd0 ? cd0.call(this, V, a, t) : 0;
  };
  // the grey: how much colour is gone (0 to 1)
  const m65Grey = t => { const S = App.screen === 'fight' && m65Act(View.F, 'm65Out'); if (!S) return 0; const s = t - S.t0; return s < 0 ? 0 : s < M65_OUT.drain ? smooth(s / M65_OUT.drain) : s < M65_OUT.back ? 1 : 0; };
  const le0 = Lens.end;
  Lens.end = function (ctx, o = {}) { const k = typeof View !== 'undefined' && View.F ? m65Grey(View.F.t) : 0; if (k > 0) o = Object.assign({}, o, { sat: lerp(o.sat === undefined ? 1.12 : o.sat, 0.06, k) }); return le0.call(this, ctx, o); };
}

// ---------------------------------------------------------------- the picture cut in two (on the scene, before it goes to the screen)
{
  let cp = null;
  const fl0 = HeroFx.drawFlash;
  HeroFx.drawFlash = function (g, t) {
    const r = fl0.call(this, g, t), S = App.screen === 'fight' && m65Act(View.F, 'm65Out'); if (!S) return r;
    const s = t - S.t0, O = M65_OUT, sv = View.of(S.actor); if (s < O.cut || s >= O.back + 0.3 || !sv) return r;
    // the line: through the point of his sword as he finishes the draw, down to the right across the whole picture
    if (!S.m65Line) { const p = MASTER_POSES.m64YsDraw, B = m64Blade(p, sv.x, sv.y, m64Dir(sv.flip)); S.m65Line = { x: B.tx, y: B.ty, k: 0.34 }; }
    const Ln = S.m65Line, yAt = x => Ln.y + (x - Ln.x) * Ln.k, W = Lens.W, H = Lens.H, X = x => LPAD + x * APX, Y = y => LPAD + y * APX;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    if (s < O.back) {
      const grow = clamp((s - O.cut) / 0.07, 0, 1), sl = s < O.slide ? 0 : (1 - Math.pow(1 - clamp((s - O.slide) / 0.5, 0, 1), 3)), n = Math.hypot(1, Ln.k), dx = (-14 / n + 5 * Ln.k / n) * sl * APX, dy = (-14 * Ln.k / n - 5 / n) * sl * APX;          // (along the cut, and apart a little: a dark gap opens)
      if (sl > 0) {
        if (!cp || cp.width !== W) { cp = document.createElement('canvas'); cp.width = W; cp.height = H; }
        const cg = cp.getContext('2d'); cg.globalCompositeOperation = 'copy'; cg.drawImage(Lens.c, 0, 0);
        const top = (ox, oy) => { g.beginPath(); g.moveTo(ox - 40, oy - 40); g.lineTo(W + 40 + ox, oy - 40); g.lineTo(W + 40 + ox, Y(yAt((W + 40 - LPAD) / APX)) + oy); g.lineTo(ox - 40, Y(yAt((-40 - LPAD) / APX)) + oy); g.closePath(); };
        g.save(); top(0, 0); g.clip(); g.fillStyle = '#05040a'; g.fillRect(0, 0, W, H); g.restore();
        g.save(); top(dx, dy); g.clip(); g.drawImage(cp, dx, dy); g.restore();
      }
      // the line itself: white, drawn out from his sword in a few frames, the light along it
      const xa = Ln.x - (Ln.x + 40) * grow, xb = Ln.x + (AW + 40 - Ln.x) * grow;
      g.strokeStyle = '#ffffff'; g.lineWidth = APX * (sl > 0 ? 1 : 2); g.beginPath(); g.moveTo(X(xa), Y(yAt(xa))); g.lineTo(X(xb), Y(yAt(xb))); g.stroke();
      if (sl > 0) { g.beginPath(); g.moveTo(X(xa) + dx, Y(yAt(xa)) + dy); g.lineTo(X(xb) + dx, Y(yAt(xb)) + dy); g.stroke(); }          // (both lips of it lit)
      g.globalAlpha = 0.35; g.strokeStyle = '#fff4dc'; g.lineWidth = APX * 5; g.stroke(); g.globalAlpha = 1;
    } else { const k = 1 - (s - O.back) / 0.3; g.globalAlpha = m65Q(k) * 0.85; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }          // the snap back: white
    g.restore();
    return r;
  };
}

// ---------------------------------------------------------------- what is said, the bars, the wind, the name (over everything)
function m65Words(t) {
  const F = View.F; if (!F) return null;
  const S = m65Act(F, 'm65Out');
  if (S) return { bars: [S.t0, S.t0 + M65_OUT.len], lines: [[S.t0 + M65_OUT.say, S.t0 + M65_OUT.say + 1.5, '...Go on, then.']], name: S.t0 + M65_OUT.name, wind: S.t0 + M65_OUT.back };
  const B = m65Act(F, 'm65Both');
  if (B && B.m65Merge) { const Lz = B.blows[B.blows.length - 1].L; return { bars: [Lz + 0.4, B.m65Merge + 0.8], lines: [[Lz + 0.9, Lz + 2.4, 'Enough.']] }; }
  return {};
}
{
  const ui0 = HeroFx.drawUI;
  HeroFx.drawUI = function (t) {
    const r = ui0.apply(this, arguments);
    if (App.screen !== 'fight' || !View.F || typeof UI === 'undefined' || !UI.g) return r;
    const g = UI.g, F = View.F, W = m65Words(t); if (!W) return r;
    g.save();
    let h = 0;
    if (W.bars) { const k = Math.min(smooth(clamp((t - W.bars[0]) / 0.5, 0, 1)), smooth(clamp((W.bars[1] - t) / 0.5, 0, 1))); h = Math.round(26 * k); if (h > 0) { g.fillStyle = '#050304'; g.fillRect(0, 0, AW, h); g.fillRect(0, AH - h, AW, h); } }
    // the wall of wind as the picture snaps back: streaks across the whole screen, from him toward the party
    if (W.wind) { const d = t - W.wind; if (d >= 0 && d < 0.7) for (let i = 0; i < 110; i++) {
      const sp = 700 + 500 * hash2(i, 1, 650), x0 = hash2(i, 2, 651) * (AW + 120), y = Math.round(30 + hash2(i, 3, 652) * (AH - 60)), x = Math.round(AW + 60 - (x0 + d * sp) % (AW + 120)), L = 20 + Math.round(60 * hash2(i, 4, 653));
      g.globalAlpha = m65Q((1 - d / 0.7) * (0.4 + 0.4 * hash2(i, 5, 654))); g.fillStyle = i % 3 ? '#f6ead0' : '#ffffff'; g.fillRect(x, y, L, 1);
    } g.globalAlpha = 1; }
    // the old man's lines, in the bar under the picture, a letter at a time
    for (const [s0, s1, w] of W.lines || []) { if (t < s0 || t >= s1 || h < 20) continue; const n = Math.min(w.length, Math.floor((t - s0) * 30) + 1), W2 = uiTextW(w, { font: 'M' });
      g.globalAlpha = Math.min(1, (s1 - t) / 0.2); uiText(w.slice(0, n), Math.round(AW / 2 - W2 / 2), AH - 19, { font: 'M', color: '#f4e6cc' }); g.globalAlpha = 1; }
    // his name, as the gold reaches the point
    if (W.name && t >= W.name && t < W.name + 2.4 && h >= 20) { const w = 'THE MASTER, YOUNG', n = Math.min(w.length, Math.floor((t - W.name) * 24) + 1), W2 = uiTextW(w, { font: 'M', n: 2, track: 2 });
      g.globalAlpha = Math.min(1, (W.name + 2.4 - t) / 0.3); uiText(w.slice(0, n), Math.round(AW / 2 - W2 / 2), AH - 46, { font: 'M', n: 2, track: 2, color: '#ffe8b0', edge: 'line' }); g.globalAlpha = 1; }
    // the calls: one word over the old man, big; it pops in and fades
    const a = F.act && F.act.actor.kind === 'master' && F.act.m65Call ? F.act : null;
    if (a) { const C = a.m65Call, d = t - C.at, mv = View.of(a.actor), O = mv && m65OldAt(View, mv, C.at);
      if (O && d >= 0 && d < 1.1) { const p = View.toUI(O.x, O.y - (O.p === M65_KNEEL ? 50 : 66)), k = d < 0.08 ? 3 : 2, w = C.word.toUpperCase(), W2 = uiTextW(w, { font: 'M', n: k, track: 1 });
        g.globalAlpha = Math.min(1, (1.1 - d) / 0.25); uiText(w, clamp(Math.round(p.x - W2 / 2), 6, AW - W2 - 12), Math.round(p.y), { font: 'M', n: k, track: 1, color: d < 0.08 ? '#ffffff' : '#f4e6cc', edge: 'line' }); g.globalAlpha = 1; } }
    g.restore();
    return r;
  };
}

// ---------------------------------------------------------------- the young him's moves
{
  const af0 = ART.master.actFx;
  ART.master.actFx = function (V, a, t, due, dir) {
    if (!a.move.m65) return af0.call(this, V, a, t, due, dir);
    const v = V.of(a.actor); if (!v) return;
    const u = a.actor, m = a.move, T0 = a.t0, play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), LATE = M65.LATE;
    // the call: the old man's word, and a low note under it
    if (a.m65Call && due('m65call', a.m65Call.at)) play('m65Call', a.m65Call.at);
    // ---- the scene
    if (m === MOVES.m65Out) {
      const O = M65_OUT, at = s => T0 + s;
      if (due('o0', at(0.05))) play('m65Drain', at(0.05));
      if (due('o1', at(O.out))) { play('m65Out', at(O.out)); V.lights.push({ x: v.x, y: v.y - 26, r: 70, col: [255, 226, 160], a: 0.55, t0: at(O.out), life: 0.5 });
        for (let k = 1; k <= 4; k++) Fx.kind('m65Echo', { who: u, t0: at(O.out) + k * 0.12, life: 0.5, k, seed: k }); }
      if (due('o2', at(O.snap))) play('m65Snap', at(O.snap));
      if (due('o3', at(O.glint))) { Fx.kind('m64Glint', { who: u, t0: at(O.glint), life: 0.6 }); play('m64Glint', at(O.glint)); }
      if (due('o4', at(O.cut))) play('m65Cut', at(O.cut));
      if (due('o5', at(O.back))) { play('m65Crack', at(O.back)); V.shake = { t0: at(O.back), amp: 4, dir: -1, len: 0.45 };
        for (let i = 0; i < 9; i++) Fx.dust({ x: 60 + i * 64 + Math.round(hash2(i, 3, 660) * 30), y: FIGHT_Y + Math.round((hash2(i, 4, 661) - 0.5) * 40), dir: -1, n: 4, t0: at(O.back) + i * 0.02, tones: M64C.dust }); }
      if (due('o6', at(O.up))) play('m64Kindle', at(O.up));
      if (due('o7', at(O.gold))) { play('m65Gold', at(O.gold)); V.lights.push({ follow: v, r: 60, col: [255, 214, 140], a: 0.4, t0: at(O.gold), life: 2.2, grow: true }); }
      return;
    }
    // ---- every blow: the cut, small, where it happens (a gold line where the blade went); the hit a beat later, with everything
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const D = b.def, L = b.L, h = V.of(b.tgt || a.target); if (!h) return;
      if (D.cut === 'yWood') {          // Both of Us: the old man's wood, the same cut a beat behind
        if (due(i + 'w', L)) { Fx.dust({ x: h.x, y: h.y, dir, n: 4, t0: L, tones: M64C.dust }); V.lights.push({ x: h.x, y: h.y - 22, r: 30, col: [255, 236, 200], a: 0.25, t0: L, life: 0.12 }); }
        return;
      }
      if (D.fire) {          // High's gold fire down the line the steel left
        if (due(i + 'f', L - 0.12)) { const c = { x: h.x, y: h.y - 22 }, C = m64CutLine(V, a, L - 0.5 - LATE - 0.13, L - 0.5 - LATE + 0.085, 0.75, 6) || { x0: c.x + dir * 18, y0: c.y - 16, x1: c.x - dir * 10, y1: c.y + 10 };
          Fx.kind('m64Fire', Object.assign({}, C, { t0: L - 0.12, life: 0.8, run: 0.12, seed: 20 + i, len: 18, gold: true })); V.lights.push({ x: c.x, y: c.y, r: 50, col: [255, 214, 140], a: 0.35, t0: L, life: 0.3 }); }
        return;
      }
      if (D.cut === 'yAll') return;          // (All Three: its own, below)
      const c0 = L - LATE;
      if (due(i + 'sm', c0 - 0.08)) Fx.kind('m64Smear', { pts: m64Swept(V, a, c0 - 0.12, c0 + 0.085), t0: c0 - 0.04, life: 0.2, seed: i * 7 + 5, tones: M64C.white });
      if (due(i + 'ln', c0)) { const C = m64CutLine(V, a, c0 - 0.06, c0 + 0.085, 0.8, 4); if (C) Fx.kind('m64Line', { x0: C.x0, y0: C.y0, x1: C.x1, y1: C.y1, t0: c0, open: L, life: LATE + 0.55, seed: 30 + i, tones: M65G }); play('m65Tick', c0); }
      if (due(i + 'hit', L)) { const c = { x: h.x, y: h.y - 22 };
        Fx.kind('m65Burst', { x: c.x, y: c.y, t0: L, life: 0.36, seed: 40 + i }); V.lights.push({ x: c.x, y: c.y, r: 56, col: [255, 236, 200], a: 0.4, t0: L, life: 0.16 });
        V.shake = { t0: L, amp: 2.6, dir, len: 0.2 }; Fx.dust({ x: h.x, y: h.y, dir, n: 6, t0: L, tones: M64C.dust }); }
    });
    // ---- the step: dust where he left from, and a streak where he went
    a.blows.forEach((b, i) => { const D = b.def; if (D.fire || D.cut === 'yWood' || D.cut === 'yAll' || D.cut === 'yBoth' || i && a.blows[i - 1].tgt === b.tgt) return; const g0 = b.L - LATE - 0.44;
      if (due(i + 'go', g0)) { play('m65Step', g0); Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 5, t0: g0, tones: M64C.dust }); const hv = V.of(b.tgt); if (hv) Fx.add({ type: 'streak', x0: Math.min(v.x, hv.x + 26), x1: Math.max(v.x, hv.x + 26), y: v.y - 24, t0: g0 + 0.08, life: 0.18, tones: ['#ffffff', '#fff4dc', '#e8c890', '#7a6448'] }); } });
    // ---- All Three: the stroke through them, the lines that open in the order he went
    if (m === MOVES.m65All) {
      const Dw = T0 + m.drawAt;
      if (due('aHush', T0 + 0.6)) play('m64Hush', T0 + 0.6);
      if (due('aGo', Dw - 0.06)) {
        play('m64Draw', Dw); play('m64Cut', Dw + 0.06);
        const hs = a.blows.map(b => b.tgt).filter(Boolean), far = Math.min(...hs.map(q => q.x)) - 46;
        Fx.add({ type: 'streak', x0: far, x1: v.x, y: v.y - 22, t0: Dw, life: 0.34, tones: ['#ffffff', '#fffbe8', '#ffe08a', '#c8701a'] });
        Fx.dust({ x: v.x, y: v.y, dir, n: 10, t0: Dw, tones: M64C.dust });
        { const mx = Math.round((v.x + far) / 2), hl = Math.round(Math.abs(v.x - far) / 2); Fx.kind('m64Crack', { x: mx, y: v.y + 1, n: 6, len: hl, t0: Dw + 0.05, life: 4.5, seed: 78, floor: true });
          for (let k = 0; k < 5; k++) Fx.dust({ x: lerp(v.x, far, (k + 0.5) / 5), y: v.y, dir: k % 2 ? 1 : -1, n: 4, t0: Dw + 0.05 + k * 0.02, tones: M64C.dust }); }
        a.blows.forEach((b, i) => { const c = { x: b.tgt.x, y: b.tgt.y - 22 }; Fx.kind('m64Line', { x0: c.x - 14, y0: c.y - 8 + (i % 2) * 4, x1: c.x + 14, y1: c.y + 6 - (i % 2) * 4, t0: Dw + 0.04 + i * 0.04, open: b.L, life: b.L - Dw + 0.5, seed: 70 + i, tones: M65G }); });
        V.shake = { t0: Dw + 0.06, amp: 2.4, dir, len: 0.22 };
      }
      a.blows.forEach((b, i) => { if (due('aHit' + i, b.L)) { Fx.kind('m65Burst', { x: b.tgt.x, y: b.tgt.y - 22, t0: b.L, life: 0.36, seed: 80 + i }); play('m65Open', b.L); } });
    }
    // ---- Both of Us: the old man stands; the merge
    if (m === MOVES.m65Both) {
      if (due('bUp', T0 + 0.6)) play('m64Set', T0 + 0.6);
      if (a.m65Merge && due('bIn', a.m65Merge)) { play('m65Out', a.m65Merge); V.lights.push({ x: v.x, y: v.y - 26, r: 70, col: [255, 226, 160], a: 0.55, t0: a.m65Merge, life: 0.6 }); }
    }
  };
}
// the young him's echoes as he steps out of the old man: his body, fading, a little further out each
FX_KINDS.m65Echo = (q, e, u) => {
  const v = View.of(e.who); if (!v || !v.p) return;
  const st = e.st || (e.st = {}); if (!e.drawn) { ART.master.draw(Object.assign({}, v.p), st, { tint: { color: '#ffd890', a: 0.7, in: true } }); ART.master.draw(v.p, {}, {}); e.drawn = true; e.x = v.x; e.y = v.y; e.d = m64Dir(v.flip); }
  sprDraw(q, st, Math.round(e.x - e.d * e.k * 5), e.y, { flip: e.d < 0, alpha: m65Q((1 - u) * 0.5) });
};
// the hit that comes a beat after the cut: a short white-gold cross and a ring of chips
FX_KINDS.m65Burst = (q, e, u) => {
  const f = m65Q(1 - u), r = 4 + 22 * Math.sqrt(u); if (f <= 0) return;
  const L = Math.round(16 * (1 - u)); for (let i = -L; i <= L; i++) { m64Px(q, e.x + i, e.y, Math.abs(i) < L / 2 ? '#ffffff' : M65G[1]); m64Px(q, e.x + i * 0.5, e.y + i * 0.5, M65G[0]); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + hash2(i, e.seed, 1) * 0.4, rr = r * (0.7 + 0.5 * hash2(i, e.seed, 2)); m64Px(q, e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr * 0.8, f > 0.5 ? M65G[0] : M65G[2]); }
};

// the camera keeps the old man in the picture: while he kneels at the edge, the young him reaches that far back (view.js camTarget)
{ const w0 = ART.master.wide; Object.defineProperty(ART.master, 'wide', { configurable: true, get() { const u = View.F && m64Of(View.F); return m65Is(u) ? M65.OLD.dx + 24 : w0; } }); }
// the HUD out of the way while the bars are up (main.js asks View.sceneHide)
function m65Hide(F, t) { if (!F || F !== View.F) return 0; const W = m65Words(t); if (!W || !W.bars) return 0; return Math.min(smooth(clamp((t - W.bars[0]) / 0.4, 0, 1)), smooth(clamp((W.bars[1] - t) / 0.4, 0, 1))); }
{ const hk = () => { if (View.sceneHide && View.sceneHide.m65) return; const h0 = View.sceneHide, f = function (F, t) { return Math.max(h0 ? h0.call(this, F, t) : 0, m65Hide(F, t)); }; for (const k in h0 || {}) f[k] = h0[k]; f.m65 = true; View.sceneHide = f; };
  hk(); const rs0 = View.reset; View.reset = function (F) { hk(); return rs0.call(this, F); }; }
// (tool pages, &m64st=young) the young him from the start: swapped as the fight is set up
{ const rs0 = View.reset; View.reset = function (F) { const r = rs0.call(this, F); if (F && M64.startY === 'young') for (const u of F.units) if (u.kind === 'master' && !m65Is(u)) { m64M(u).y0 = true; m65Swap(F, u); } return r; }; }

// ---------------------------------------------------------------- the fight's events
{
  const on0 = View.on;
  View.on = function (e) {
    // One Lesson done, and the young him to come: no words now (the scene has its own)
    if (e.type === 'm64Done' && e.young) return;
    const r = on0.call(this, e);
    if (e.type === 'm65Swap') Sfx.play('m65Swap');
    return r;
  };
}

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  // the cut: a thin high tick (it looks small); the hit, a beat later: a deep crack and the air going
  m65Tick(S, t) { S.burst(t, { dur: 0.012, f: 3400, q: 3, gain: 0.22 }); },
  m65Hit(S, t) { S.burst(t, { dur: 0.03, f: 1500, q: 2, gain: 0.5 }); S.thump(t, { f0: 150, f1: 40, dur: 0.32, gain: 0.8 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 2400, f1: 300, gain: 0.26, attack: 0.002 }); },
  m65Draw(S, t) { S.burst(t, { dur: 0.025, f: 2200, q: 2.4, gain: 0.42 }); S.thump(t, { f0: 170, f1: 50, dur: 0.26, gain: 0.7 }); S.noise(t, 0.24, { filter: 'highpass', f0: 3000, f1: 1200, gain: 0.2, attack: 0.002 }); },
  m65Open(S, t) { S.noise(t, 0.22, { filter: 'highpass', f0: 2600, f1: 900, gain: 0.32, attack: 0.002 }); S.thump(t, { f0: 160, f1: 50, dur: 0.24, gain: 0.6 }); },
  m65Step(S, t) { S.thump(t, { f0: 130, f1: 50, dur: 0.12, gain: 0.45 }); S.noise(t, 0.16, { filter: 'bandpass', f0: 1800, f1: 600, q: 0.8, gain: 0.14, attack: 0.002 }); },
  m65Call(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 82, f1: 80, gain: 0.1, attack: 0.02 }); },
  m65Drain(S, t) { S.noise(t, 1.2, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.12, attack: 0.3 }); S.tone(t, 1.6, { type: 'sine', f0: 110, f1: 55, gain: 0.08, attack: 0.2 }); },
  m65Out(S, t) { S.tone(t, 0.9, { type: 'triangle', f0: 440, f1: 446, gain: 0.05, attack: 0.01 }); S.tone(t + 0.04, 0.9, { type: 'triangle', f0: 660, f1: 666, gain: 0.035, attack: 0.01 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 1200, f1: 3000, q: 0.8, gain: 0.08, attack: 0.05 }); },
  m65Snap(S, t) { S.burst(t, { dur: 0.02, f: 2600, q: 2, gain: 0.25 }); },
  m65Cut(S, t) { S.noise(t, 0.08, { filter: 'highpass', f0: 5200, f1: 2600, gain: 0.3, attack: 0.002 }); S.tone(t, 1.4, { type: 'sine', f0: 3500, f1: 3480, gain: 0.03, attack: 0.004 }); },
  m65Crack(S, t) { S.burst(t, { dur: 0.05, f: 900, q: 1.4, gain: 0.7 }); S.thump(t, { f0: 100, f1: 30, dur: 0.6, gain: 0.95 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 3000, f1: 200, gain: 0.4, attack: 0.002 }); },
  m65Gold(S, t) { S.noise(t, 1.0, { filter: 'bandpass', f0: 400, f1: 1400, q: 0.9, gain: 0.2, attack: 0.2 }); S.tone(t, 1.4, { type: 'sine', f0: 196, f1: 196, gain: 0.05, attack: 0.3 }); S.tone(t + 0.3, 1.2, { type: 'sine', f0: 294, f1: 294, gain: 0.04, attack: 0.3 }); },
  m65Swap(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 392, f1: 392, gain: 0.05, attack: 0.004 }); S.tone(t + 0.12, 0.4, { type: 'triangle', f0: 587, f1: 587, gain: 0.05, attack: 0.004 }); },
});
