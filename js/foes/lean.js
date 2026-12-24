'use strict';
// THE DECK LEANS, drawn (the rule: js/foes/lean-moves.js). The whole picture tips with the boat and the sea stays level behind it; everyone's boots slip as it goes; a
// barrel and somebody's oranges roll from one end to the other. A big swell shows on the skyline a round early, as a hill with no stars on it, and comes over the rail.
// Whoever isn't fighting stands at the wheel. Here too: the gauge beside the turn order, the key for the wheel, the list it opens (Menu.a5, also used by the Raft's
// trade, js/foes/trade.js), the sounds, the icon and the sister's lesson.

const LN_A = [0, 0.036, 0.062], lnPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const lnAng = v => Math.sign(v) * LN_A[Math.min(2, Math.abs(v))], lnHere = () => (typeof View !== 'undefined' && View.F && leanOn(View.F) ? View.F : null);
// how far over it is at second t, in radians: above 0 with the enemies' end down. It goes a little too far and comes back
function lnAt(F, t) {
  const S = F.lnS; if (!S) return lnAng(F.roll) + 0.004 * Math.sin(t * 1.1); const T = S.big ? 1.3 : 0.95, k = clamp((t - S.t0) / T, 0, 1), e = k * k * (3 - 2 * k), over = k >= 1 ? 0 : Math.sin(k * Math.PI) * 0.1 * e, after = t > S.t0 + T ? 0.1 * Math.exp(-(t - S.t0 - T) * 2.6) * Math.sin((t - S.t0 - T) * 5) : 0;
  return lerp(S.a, S.b, e) + (S.b - S.a) * (over + after) + 0.004 * Math.sin(t * 1.1);
}
if (typeof OSEA !== 'undefined') {
  const la0 = OSEA.leanAt; OSEA.leanAt = t => { const F = lnHere(); return F ? lnAt(F, t) : la0(t); };
  OSEA.lampTo = t => { const F = lnHere(); if (!F) return 4.2 * OSEA.leanAt(t + 0.5); const S = F.lnL || { a: 0, b: F.rollNext, t0: -9 }, k = smooth(clamp((t - S.t0) / 1.1, 0, 1)), to = v => Math.sign(v) * [0, 0.42, 0.72][Math.min(2, Math.abs(v))]; return lerp(to(S.a), to(S.b), k) + 0.05 * Math.exp(-Math.max(0, t - S.t0 - 0.6) * 1.2) * Math.sin(t * 6); };
  // the big one, on the skyline: a hill with no stars on it. It comes up slowly, and goes under them when its round starts
  OSEA.mid = (q, t) => {
    const F = lnHere(); if (!F) return; const B = F.lnB; if (Math.abs(F.rollNext) > 1 && !(B && !B.t1)) F.lnB = { t0: t, d: Math.sign(F.rollNext) }; const H = F.lnB; if (!H) return; const up = smooth((t - H.t0) / 2.2), go = H.t1 ? clamp((t - H.t1) / 0.9, 0, 1) : 0; if (go >= 1) return;
    const hh = 40 * up + 60 * go * go, y1 = OSEA.hz + 12 + 60 * go * go, cx = 320 + H.d * 40; q.globalAlpha = 1 - go * go;
    for (let x = -36; x < AW + 36; x++) { const u = (x - cx) / 300, n = 2.4 * Math.sin(x * 0.045 + t * 0.7) + 1.2 * Math.sin(x * 0.11 - t), h = hh * Math.exp(-u * u * 2.6) + n; if (h < 2) continue; const y = y1 - h; lnPx(q, x, y, '#02040c', 1, Math.max(1, Math.round(h + 8))); const lip = hash2(x >> 2, 3, 81) < 0.82; lnPx(q, x, y, lip ? '#7fa6c4' : '#3a5c7e'); lnPx(q, x, y + 1, lip ? '#284a6c' : '#142a44', 1, 2); for (let j = 1; j < 4; j++) if (hash2(x >> 3, j, 83) < 0.32) lnPx(q, x, y + j * 6 + Math.sin(x * 0.07 + j) * 2, j < 2 ? '#1c3856' : '#0e1e34'); }
    q.globalAlpha = 1;
  };
}
{
  const c0 = View.camera, u0 = View.toUI, on0 = View.on, po0 = View.poseOf;
  View.camera = function (t) {
    const r = c0.apply(this, arguments), F = this.F; this.lnC = null; if (!F || !leanOn(F) || Settings.motion === 'reduced') return r; const k = lnAt(F, t); if (Math.abs(k) < 0.001) return r;
    const z = 1 + Math.max(0, 640 * Math.abs(k) - 13) / 360; Cam.zoom *= z; Lens.fx = Object.assign({}, Lens.fx && Lens.fx.t === t ? Lens.fx : {}, { t, rot: ((Lens.fx && Lens.fx.t === t && Lens.fx.rot) || 0) - k }); this.lnC = { c: Math.cos(k), s: Math.sin(k), z }; return r;
  };
  // names, numbers and rings go round with the picture
  View.toUI = function (x, y) { const p = u0.apply(this, arguments), L = this.lnC; if (!L) return p; const dx = (p.x - AW / 2) * L.z, dy = (p.y - AH / 2) * L.z; return { x: Math.round(AW / 2 + dx * L.c - dy * L.s), y: Math.round(AH / 2 + dx * L.s + dy * L.c) }; };
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, F = V.F, T = e.t; if (!leanOn(F)) return r;
    if (F.lnDrawn !== V) { F.lnDrawn = V; const P = V.props || (V.props = []); P.push({ F, t0: -1, t1: 1e9, y: () => 216, draw: (q, t) => { lnHelm(q, V, F, t); lnWash(q, F, t); } }, { F, t0: -1, t1: 1e9, y: () => FIGHT_Y + 38, draw: (q, t) => lnLoose(q, F, t) }); }
    if (e.type === 'lnRoll') {
      const a = lnAt(F, T), big = Math.abs(e.roll) > 1, moved = e.roll !== e.was; F.lnS = { t0: T, a: a - 0.004 * Math.sin(T * 1.1), b: lnAng(e.roll), big, how: e.how }; F.lnL = { t0: T + 0.5, a: F.lnNx != null ? F.lnNx : e.roll, b: e.next }; F.lnNx = e.next;
      const to = Math.sign(e.roll), from = F.lnG ? F.lnG.to : 0; F.lnG = { t0: T + 0.25, from, to, big }; if (F.lnB && !F.lnB.t1 && Math.abs(e.next) < 2) F.lnB.t1 = T - 0.1;
      if (!moved) return r; const dir = Math.sign(e.roll - e.was) || 1, hard = e.how === 'wheel' && big; F.lnP = { t0: T + 0.2, dir, far: hard ? 34 : big ? 24 : 9 };
      V.shake = { t0: T + 0.15, amp: big ? 4 : 2 }; Sfx.play('lnGroan'); Sfx.play(big ? 'lnSwell' : 'lnTip', 0.15); if (big) { F.lnW = { t0: T + 0.5, d: to }; Sfx.play('lnWave', 0.55); }
      const k = e.roll, w = k > 0 ? (big ? 'STEEPLY YOUR WAY' : 'LEANING YOUR WAY') : k < 0 ? (big ? 'STEEPLY THEIR WAY' : 'LEANING THEIR WAY') : 'LEVEL'; if (e.how !== 'start') V.num(null, AW / 2, 158, big && e.how === 'round' ? 'BIG SWELL! ' + w : w, k > 0 ? 'haste' : k < 0 ? 'bad' : 'slow', T + 0.25);
      for (const u of F.units) if (!u.down && !(ART[artOf(u.kind)] || {}).floats) for (let i = 0; i < (big ? 2 : 1); i++) Fx.dust({ x: u.x - dir * 6, y: u.y, dir: -dir, n: big ? 6 : 3, t0: T + 0.3 + i * 0.1 });
    }
    if (e.type === 'lnHard') { F.lnH = { t0: T, who: e.who, u: e.unit }; Sfx.play('lnWheel'); const n = e.unit ? e.unit.name.toUpperCase() : 'THE RIVAL'; V.num(null, 88, 150, e.who === 'rival' ? 'THE RIVAL: "THAT WAS DELIBERATE."' : n + ' HAS THE WHEEL', 'haste', T + 0.1); if (e.who === 'mage') { F.lnW = { t0: T + 0.5, d: 1, all: true }; Sfx.play('lnWave', 0.5); } }
    if (e.type === 'lnHeld') { V.num(null, AW / 2, 158, 'HELD FOR 2 MORE ROUNDS', 'haste', T + 0.3); Sfx.play('lnTip', 0.2); }
    return r;
  };
  // boots slip downhill as it goes over, and catch
  View.poseOf = function (v, t) {
    const r = po0.call(this, v, t), P = this.F && this.F.lnP; if (!P || v.art.floats) return r; const s = t - P.t0 - 0.05 * ((v.u.id || 0) % 3); if (s < 0 || s > 0.9) return r; const go = P.far > 20 ? 0.32 : 0.2, k = s < go ? 1 - Math.pow(1 - s / go, 2) : 1 - smooth((s - go - 0.06) / 0.5); if (this.actOf(v, t)) return r; r.dx = (r.dx || 0) + Math.round(P.dir * P.far * clamp(k, 0, 1)); return r;
  };
}

// ---------------------------------------------------------------- the barrel and the oranges
const lnDisc = (() => { const C = {}; return (r, i, kind) => {
  const key = kind + r + ':' + i; if (C[key]) return C[key]; const c = document.createElement('canvas'), n = r * 2 + 3; c.width = c.height = n; const g = c.getContext('2d'), a = i / 16 * TAU, W = kind === 'barrel' ? ['#1c1016', '#4c2e26', '#7c5034', '#a87048', '#d8a068'] : ['#3c1408', '#a84818', '#e07828', '#ffa848', '#ffe0a0'];
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const d = Math.hypot(x, y); if (d > r + 0.8) continue; const lit = (-x * 0.4 - y * 0.8) / r; let k = d > r - 0.3 ? W[0] : W[lit > 0.55 ? 4 : lit > 0.05 ? 3 : lit > -0.5 ? 2 : 1];
    if (kind === 'barrel' && d <= r - 0.3) { const u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a); if (d > r - 2.4) k = lit > 0.3 ? '#c0ccdc' : lit > -0.3 ? '#6c7890' : '#384258'; else if (Math.abs(((v + 40) % 4) - 2) < 0.6) k = W[1]; else if (Math.hypot(u - r * 0.45, v) < 1.4) k = '#ecb438'; }
    g.fillStyle = k; g.fillRect(x + r + 1, y + r + 1, 1, 1);
  }
  return (C[key] = c);
}; })();
function lnLoose(q, F, t) {
  const G = F.lnG || { t0: -9, from: 0, to: 0 }, at = v => (v > 0 ? 566 : v < 0 ? 96 : 330), y0 = FIGHT_Y + 38;
  const one = (kind, r, off, y, lag, sp) => {
    const T = (G.big ? 0.75 : 1.15) * sp, s = t - G.t0 - lag, a = at(G.from) + off * (G.from ? 1 : 2.2), b = at(G.to) + off * (G.to ? 1 : 2.2); let k = clamp(s / T, 0, 1), x = lerp(a, b, G.to === 0 ? 1 - Math.pow(1 - k, 2.4) : k * k);
    if (s > T && G.to) { const z = s - T; x -= G.to * 26 * Math.exp(-z * 4) * Math.abs(Math.sin(z * 6)); if (z < 0.05 && F.lnBk !== G.t0 + kind) { F.lnBk = G.t0 + kind; if (kind === 'barrel') Sfx.play('lnBarrel'); } }
    const hop = kind !== 'barrel' && s > 0 && s < T ? Math.round(3 * Math.abs(Math.sin(s * 14))) : 0, i = ((Math.round(x / (r * TAU) * 16) % 16) + 16) % 16;
    q.globalAlpha = 0.5; for (let j = -2; j <= 2; j++) { const w = Math.round((r + 2) * Math.sqrt(1 - j * j / 7)); lnPx(q, x - w, y + j, '#0a0818', w * 2 + 1); } q.globalAlpha = 1; q.drawImage(lnDisc(r, i, kind), Math.round(x) - r - 1, Math.round(y) - r * 2 - 1 - hop);
  };
  one('orange', 3, -30, y0 + 8, 0.12, 0.9); one('orange', 3, -44, y0 - 1, 0.04, 1.1); one('barrel', 10, 0, y0 + 2, 0, 1);
}
// ---------------------------------------------------------------- water over the side: it comes in across the boards with a white edge, and runs out again
function lnWash(q, F, t) {
  const W = F.lnW; if (!W) return; const s = t - W.t0; if (s < 0 || s > 2.6) { if (s > 2.6) F.lnW = null; return; }
  const far = W.all ? 700 : 250, k = s < 0.55 ? 1 - Math.pow(1 - s / 0.55, 2) : 1 - smooth((s - 0.55) / 1.9);
  for (let y = 216; y < 352; y += 2) { const n = flbNoise(y / 9, s * 1.6, 87), reach = far * k * (0.7 + 0.5 * n) + 8 * Math.sin(y * 0.21 + t * 5), e = W.d > 0 ? AW + 30 - reach : -30 + reach, x0 = W.d > 0 ? e : -40, w = W.d > 0 ? AW + 40 - e : e + 40; if (w < 2) continue;
    q.globalAlpha = 0.34; lnPx(q, x0, y, '#3c6c94', Math.round(w), 2); q.globalAlpha = 0.95; lnPx(q, e - (W.d > 0 ? 0 : 4), y, '#e8f6fc', 4, 2); q.globalAlpha = 0.7; lnPx(q, e + W.d * 6 - (W.d > 0 ? 0 : 5), y, '#9cc8dc', 6 + Math.round(8 * n), 1); for (let i = 0; i < 5; i++) { const x = e + W.d * (16 + hash2(i, y, 89) * Math.max(20, w - 20)); q.globalAlpha = 0.5; lnPx(q, x, y, hash2(i, y, 91) < 0.4 ? '#d8eef8' : '#6fa0c0', 3 + Math.round(8 * hash2(y, i, 93)), 1); } } q.globalAlpha = 1;
  // and the spray it throws up as it hits the rail
  if (s < 0.8) for (let i = 0; i < 90; i++) { const z = j => hash2(i, j, 95), d = s - z(1) * 0.14, x0 = W.d > 0 ? AW - 40 * z(2) : 40 * z(2); if (d < 0) continue; const x = x0 - W.d * (30 + 190 * z(3)) * d, y = 206 + 20 * z(4) - (90 + 190 * z(5)) * d + 330 * d * d; if (y > 300) continue; const c = z(6) < 0.4 ? '#ffffff' : z(6) < 0.75 ? '#b8dcec' : '#6fa0c0', r = d < 0.25 ? 3 : 2; lnPx(q, x, y, c, r - (i & 1), r); }
}
// ---------------------------------------------------------------- whoever isn't fighting, at the wheel
function lnHelm(q, V, F, t) {
  if (typeof OSEA === 'undefined' || F.def && F.def.field && F.def.field !== 'opensea') return; const H = F.lnH, L = (F.bench || []).filter(u => !u.down && ART[artOf(u.kind)]), u = H && t - H.t0 < 3 && H.u && L.includes(H.u) ? H.u : L[0], s = H ? t - H.t0 : 99, X = 58, Y = 176;
  if (u) {
    const S = F.lnV && F.lnV.u === u ? F.lnV : (F.lnV = { u, art: ART[artOf(u.kind)], st: {}, key: '', x: 88, y: 213, lift: 0, clo: 0 }), A = S.art, hot = s < 1.5, name = hot && A.poses.hvBrace ? 'hvBrace' : A.rest; let p = V.stanceAt(S, name, t); p = Object.assign({}, p); S.p = p; S.y = 213;
    const live = A.live ? A.live(S, p, t, false, null) : null, cloth = V.clothOf(S, p, t), key = (live ? live.key : Object.values(p).map(n => Math.round(n * 4)).join()) + (cloth ? '|' + cloth.key : ''); if (key !== S.key) { S.key = key; A.draw(p, S.st, { cloth, live }); }
    q.globalAlpha = 0.5; for (let j = -2; j <= 2; j++) { const w = Math.round(12 * Math.sqrt(1 - j * j / 7)); lnPx(q, S.x - w, S.y + j, '#0a0818', w * 2 + 1); } q.globalAlpha = 1; sprDraw(q, S.st, S.x + (hot ? Math.round(Math.sin(t * 34)) : 0), S.y, { shade: 0.34, flip: !A.mirror });
  }
  if (s < 1.6) {          // (it spins: the spokes, and light running round the rim)
    const e = 1 - Math.pow(1 - clamp(s / 1.4, 0, 1), 3), a = 9 * e; q.globalAlpha = 0.85; for (let j = -22; j <= 22; j++) { const w = Math.round(Math.sqrt(22 * 22 - j * j)); lnPx(q, X - w, Y + j, '#120e1c', w * 2 + 1); } q.globalAlpha = 1;
    for (let k = 0; k < 8; k++) for (let r = 3; r < 30; r++) { const an = a + k / 8 * TAU, x = X + Math.cos(an) * r, y = Y + Math.sin(an) * r; lnPx(q, x, y, r > 23 ? '#d8a068' : '#a87048', 2, 2); }
    for (let i = 0; i < 150; i++) { const an = i / 150 * TAU, l = ((an - a * 1.4) % TAU + TAU) % TAU / TAU; for (const r of [18, 20, 22]) lnPx(q, X + Math.cos(an) * r, Y + Math.sin(an) * r, r === 20 ? (l > 0.7 ? '#fff4c0' : '#9c6c48') : l > 0.8 ? '#ffffff' : l > 0.45 ? '#ffd878' : '#c49440'); }
  }
}

// ---------------------------------------------------------------- the gauge beside the turn order
const lnWord = v => (v > 1 ? 'DOWNHILL +50%' : v > 0 ? 'DOWNHILL +25%' : v < -1 ? 'UPHILL -33%' : v < 0 ? 'UPHILL -17%' : 'LEVEL'), LN_COL = v => (v > 0 ? '#ffd27a' : v < 0 ? '#ff8a78' : '#c8d4e8');
function lnBoat(x, y, ang, w, dim) { const k = Math.tan(ang * 3.4), rows = [[1, 0], [0.96, 1], [0.86, 2], [0.7, 3], [0.46, 4]]; for (const [f, j] of rows) for (let i = -Math.round(w * f / 2); i <= Math.round(w * f / 2); i++) uiBox(x + i, y + j + Math.round(i * k), 1, 1, j === 0 ? (dim ? '#a87048' : '#ffd8a0') : dim ? '#5a3c2c' : j < 2 ? '#c08050' : '#8a5438'); const mh = Math.round(w * 0.5); for (let j = 1; j <= mh; j++) uiBox(x + Math.round(j * k), y - j, 1, 1, dim ? '#8a7a70' : '#f0e0c0'); if (!dim) { for (let j = 3; j < mh; j++) uiBox(x + 1 + Math.round(j * k), y - j, Math.round((mh - j) * 0.8) + 1, 1, '#d8c8a8'); } for (let i = -Math.round(w / 2) - 4; i <= Math.round(w / 2) + 4; i++) uiBox(x + i, y + 5 + Math.round(0.8 * Math.sin(i * 0.7 + UIA.now() * 3)), 1, 1, dim ? '#3a5c7e' : '#6fa8d0'); }
if (typeof drawStrip === 'function') {
  const ds0 = drawStrip;
  drawStrip = function (t) {
    const r = ds0.apply(this, arguments), F = App.F; if (!leanOn(F) || F.over) return r; const y = 6 - Math.round((1 - uiEase(UIA.since('fight', F) - 0.36, 0.15)) * 40), x = 442, ang = lnAt(F, F.t), v = F.roll, n = F.rollNext, hold = F.ln.hold;
    lnBoat(x, y + 14, ang, 22, false); uiText(lnWord(v), x + 20, y + 10, { color: LN_COL(v), edge: 'line' });
    uiText('NEXT', x + 20, y + 22, { color: HY.dim, edge: 'line' }); if (hold > 0) uiText('HELD ' + hold, x + 46, y + 22, { color: '#a8c4e8', edge: 'line' }); else { lnBoat(x + 56, y + 18, lnAng(n), 13, true); uiText(n > 0 ? 'YOUR WAY' + (n > 1 ? ', BIG' : '') : n < 0 ? 'THEIR WAY' + (n < -1 ? ', BIG' : '') : 'LEVEL', x + 68, y + 22, { color: n > 0 ? '#d8b070' : n < 0 ? '#d07868' : HY.dim, edge: 'line' }); }
    Tips.add(x - 16, y, 150, 26, 'THE LEAN', (v > 0 ? 'It leans your way: your hits do ' + Math.round((lnMul(v, F.mods.lnSail) - 1) * 100) + '% more, theirs do ' + Math.round((1 - lnMul(-v)) * 100) + '% less.' : v < 0 ? 'It leans their way: their hits do ' + Math.round((lnMul(-v) - 1) * 100) + '% more, yours do ' + Math.round((1 - lnMul(v)) * 100) + '% less.' : 'It is level: nobody gains anything.') + ' It changes once a round.', 'lnLean');
    return r;
  };
}

// ================================================================ a short list of the party's own choices, opened from the menu: Menu.a5 = { title, rows: [{ label, note, hint, go }], from }
const a5List = (rows, o = {}) => { Menu.a5 = Object.assign({ rows }, o); Menu.a5Row = o.row || 0; Menu.mode = 'a5'; Sfx.play('ui'); };
const a5Menu = () => {
  const M = Menu, w = (name, fn) => { const f0 = M[name]; M[name] = function (...a) { return this.mode === 'a5' && this.a5 ? fn.apply(this, a) : f0.apply(this, a); }; };
  w('rows', function () { return this.a5.rows.map(r => ({ id: 'a5', a5: r, label: r.label, note: r.note || '' })).concat([{ id: 'back', label: 'Back' }]); });
  w('sel', function () { return this.a5Row; }); w('curRow', function () { return this.a5Row; }); w('setRow', function (i) { this.a5Row = i; });
  w('move', function (d) { const n = this.rows().length; this.a5Row = (this.a5Row + d + n) % n; Sfx.play('uiMove'); });
  w('can', function (c) { return !c || !c.a5 || c.a5.ok !== false; });
  w('whyNot', function (c) { return c && c.a5 && c.a5.ok === false ? c.a5.why || 'Not right now' : null; });
  w('back', function () { const from = this.a5.from; this.a5 = null; if (from) from(); else this.mode = 'main'; Sfx.play('uiBack'); return true; });
  w('prompt', function () { const c = this.cur(); return c && c.a5 ? (c.a5.ok === false ? c.a5.why : c.a5.hint) || c.label : 'Back'; });
  w('confirm', function () { const c = this.cur(); if (!c || c.id === 'back') return this.back(); if (c.a5.ok === false) { Sfx.play('deny'); this.denyT = UIA.now(); return; } this.flashR = this.selRect ? { r: this.selRect.slice(), t: UIA.now() } : null; const A = this.a5; this.a5 = null; this.mode = 'main'; Sfx.play('ui'); if (c.a5.go() === 'stay') { this.a5 = A; this.mode = 'a5'; } });
  const k0 = M.key; M.key = function (code) { const d = this.mode === 'a5' && this.a5 && /^(?:Digit|Numpad)([1-9])$/.exec(code); if (d) { if (d[1] <= this.a5.rows.length) { this.a5Row = d[1] - 1; this.selRect = this.cells()[this.a5Row]; this.confirm(); } return true; } return k0.call(this, code); };
  const up0 = M.update; M.update = function () { if (this.mode === 'a5' && !this.a5) this.mode = 'main'; return up0.apply(this, arguments); };
  if (typeof MENU2 !== 'undefined') { const a0 = MENU2.at; MENU2.at = function (mode) { const r = a0.apply(this, arguments); if (mode === 'a5') r.selTag = true; return r; }; }
  // ---- the wheel's key
  const key = code => code === 'KeyC' || (App.padUsed && code === 'KeyA');
  const open = F => { const L = lnHands(F); if (!L.length) { lnWheel(F, null); return; } const rows = []; for (const u of L) { const K = LN_WHEEL[u.kind]; if (K.pick) for (const [way, s] of [[1, 'YOUR WAY'], [0, 'FLAT']]) rows.push({ label: u.name, note: s, hint: u.name + ' at the wheel: the deck ' + (way ? 'leans your way' : 'goes flat') + ' for 2 rounds. Once a fight', go: () => lnWheel(F, u.kind, way) }); else rows.push({ label: u.name, note: K.short, hint: u.name + ' at the wheel. ' + K.text + '. Once a fight', go: () => lnWheel(F, u.kind) }); } a5List(rows); };
  M.lnOpen = open;
  const kk = M.key; M.key = function (code) { if (this.mode === 'main' && key(code) && lnCanWheel(App.F, App.F.turn)) { open(App.F); return true; } return kk.call(this, code); };
  const cl = M.click; M.click = function (x, y, b) { const R = this.lnR; if (this.mode === 'main' && b === 0 && R && x >= R[0] && x < R[0] + R[2] && y >= R[1] && y < R[1] + R[3] && lnCanWheel(App.F, App.F.turn)) { open(App.F); return; } return cl.call(this, x, y, b); };
  const dr = M.draw; M.draw = function (t) {
    const r = dr.call(this, t), F = App.F; this.lnR = null; if (this.mode !== 'main' || !lnCanWheel(F, F && F.turn)) return r;
    const L = lnHands(F), x = 590, y = 18; cueKey(x, y, 13, { letter: App.padUsed ? (typeof PAD_NAME !== 'undefined' ? PAD_NAME.KeyA : 'LT') : 'C', next: true }); uiText('WHEEL', x + 12, y + 4, { color: HY.gold, edge: 'line' });
    this.lnR = [x - 10, y - 8, 54, 18]; Tips.add(...this.lnR, 'TAKE THE WHEEL', L.length ? 'Once a fight, someone on the bench goes hard over. ' + L.map(u => u.name + ': ' + LN_WHEEL[u.kind].text.toLowerCase() + '.').join(' ') : 'Nobody is on the bench, so the rival has it.', 'lnLean'); return r;
  };
};
if (typeof Menu !== 'undefined') a5Menu(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') a5Menu(); });

// ---------------------------------------------------------------- his sister explains it. She has no drawn picture of her own yet: her face off the turn order, bigger
if (typeof uiPortrait === 'function' && typeof PORTRAIT_LAYOUT !== 'undefined' && !PORTRAIT_LAYOUT.sister) {
  const p0 = uiPortrait; uiPortrait = function (who, mood, x, y, size, o = {}) {
    if (who !== 'sister' || PORTRAIT_LAYOUT.sister) return p0.apply(this, arguments); const s = size === 32 ? 32 : 64, g = UI.g; x = Math.round(x); y = Math.round(y);
    uiBox(x + 3, y + 3, s, s, 'rgba(5,4,10,0.8)'); uiBox(x - 1, y - 1, s + 2, s + 2, HY.coal[0]); uiBox(x, y, s, s, '#232c48'); uiBox(x, y + Math.round(s * 0.5), s, Math.round(s * 0.5), '#1a2038'); g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); if (typeof Portraits !== 'undefined') Portraits.draw({ kind: 'sister', id: 99, side: 'hero', mem: {} }, x, y, s); g.restore(); uiBox(x - 1, y + s, s + 2, 1, HY.hot[3]); uiBox(x + 2, y + s, s - 4, 1, HY.hot[1]);
  };
}
if (typeof COACH !== 'undefined') {
  COACH.lean = { who: 'sister', face: 'calm', title: 'THE DECK LEANS', pages: [
    'Boats lean. If it\'s leaning your way you\'re hitting downhill, and that\'s 25% more. If it\'s leaning their way, they are.',
    'Watch the lamp on the mast. It swings toward the next one a round early. So does the little boat up by the turn order.',
    'Once a fight somebody can pull the wheel right over. Press C. They all steer differently. None of them have done it before.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('lean');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && leanOn(F)) this.tryF(F, 'lean'); return r; };
}
Object.assign(SOUNDS, {
  lnGroan(S, t) { for (let i = 0; i < 7; i++) S.noise(t + i * 0.09 + 0.02 * (i % 2), 0.09, { filter: 'bandpass', f0: 210 + 34 * (i % 4), f1: 180 + 40 * (i % 3), q: 14, gain: 0.2, attack: 0.02 }); S.noise(t, 0.9, { filter: 'bandpass', f0: 140, f1: 260, q: 6, gain: 0.14, attack: 0.3 }); },
  lnTip(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.3, gain: 0.34 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 700, f1: 200, gain: 0.14, attack: 0.08 }); S.ring(t + 0.2, { f: 1174, dur: 0.5, gain: 0.03, parts: [1, 2.7] }); },
  lnSwell(S, t) { S.thump(t, { f0: 80, f1: 26, dur: 0.8, gain: 0.7 }); S.noise(t, 1.3, { filter: 'lowpass', f0: 300, f1: 1100, gain: 0.26, attack: 0.5 }); },
  lnWave(S, t) { S.noise(t, 0.25, { filter: 'lowpass', f0: 3200, f1: 1200, gain: 0.4, attack: 0.005 }); S.noise(t + 0.1, 1.5, { filter: 'bandpass', f0: 1800, f1: 400, q: 0.8, gain: 0.22, attack: 0.1 }); S.thump(t, { f0: 130, f1: 40, dur: 0.35, gain: 0.45 }); },
  lnBarrel(S, t) { S.thump(t, { f0: 190, f1: 90, dur: 0.12, gain: 0.3 }); S.burst(t, { dur: 0.03, f: 700, q: 2, gain: 0.14 }); S.thump(t + 0.24, { f0: 170, f1: 90, dur: 0.08, gain: 0.14 }); },
  lnWheel(S, t) { for (let i = 0; i < 12; i++) S.burst(t + 0.02 + i * i * 0.008, { dur: 0.014, f: 900 + 60 * (i % 3), q: 4, gain: 0.16 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 500, f1: 900, q: 3, gain: 0.1, attack: 0.02 }); S.thump(t + 1.15, { f0: 160, f1: 70, dur: 0.16, gain: 0.4 }); },
});
clbIcons(A => { A.lnLean = { pal: { a: '#ffd8a0', b: '#a86840', c: '#6fa8d0', d: '#f0e0c0' }, rows: ['...d...', 'a..dd..', 'aaad...', '.baaa..', '..bbbaa', 'c..c.bb', '.cc.cc.'] }; });
