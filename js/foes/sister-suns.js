'use strict';
// ASH'S SISTER (plan 69): her other six moves, made again the way Three Cuts was (2026-12-23, "looks great can you redo all her moves with
// the same love"). The night, the blade of light and the path she takes are sister-light.js. Here each move has a light of its own:
//   Elbow          a pinwheel: she whirls round them, and what is left spinning is hers
//   Off the Roof   a star that is too bright: it is her, and she gets bigger all the way here. The splash is her crown, and it goes out through everybody
//   Made You Look  the scarf catches fire and is a bird; it follows her home and is a scarf again
//   Full Circle    fire stands up where she has run, and when it closes they are standing on a sun
//   Up             a coil of light, as high as she can take them; she comes down by stairs that are not there
//   (First Light has a file of its own: sister-dawn.js)
// The keys are in sister-moves.js. Nothing here changes a hit.

const slHome = a => ({ hx: a.actor.x - a.target.x, hy: a.actor.y - a.target.y });
// in her night the stage's own lamp and the wound over it are out too
const slDark = () => { const F = View.F, a = F && (F.act || F.lastAct), f = a && a.move && SIS_NIGHT[a.move.sis]; return f && F.t >= a.t0 ? f(a, F.t) : 0; };
{ const lg = Light.glow; Light.glow = function (g, e) { if (slDark() < 0.5) return lg.call(this, g, e); const s = Stage.sun; Stage.sun = { x: -900, y: -900 }; try { return lg.call(this, g, e); } finally { Stage.sun = s; } }; if (typeof WoundLive !== 'undefined') { const wg = WoundLive.glow; WoundLive.glow = function (g, t) { if (slDark() < 0.5) return wg.call(this, g, t); }; } }
const slK = (T, t0, d) => smooth(clamp((T - t0) / d, 0, 1));
// the turns that are not in the keys: her own, and her afterimages'
{
  const turnOf = (V, v, t) => { const a = V.F && V.F.act, f = a && a.actor === v.u && a.move && SIS_TURN[a.move.sis]; return f && t >= a.t0 ? p => f(a, sisT(a, V.dispTime(a, t)), p) : null; };
  const po = View.poseOf; View.poseOf = function (v, t) { const r = po.call(this, v, t), f = turnOf(this, v, t); if (f && r && r.p) r.p = f(r.p); return r; };
  const go = View.ghostsOf; View.ghostsOf = function (v, t) { let L = go.call(this, v, t); if (L.length && sisIs(v.u) && this.posHook) { const p = this.posHook(v, t), q = this.posHook(v, t - 0.05); if (p && q && Math.hypot(p.x - q.x, p.y - p.up - q.y + q.up) < 15) return []; }          // (walking, she leaves none)
    if (L.length && turnOf(this, v, t)) for (const g of L) { const f = turnOf(this, v, t - g.k * GHOST_GAP); if (f) { g.p = f(g.p); g.flip = (g.p.fl || 0) > 0.5; } }
    return L; };
}
// a sun drawn open, lying any way: B is where its own right and its own down point on the picture. g grown, f gone
function slSun(q, C, o, t) {
  const B = o.B || [1, 0, 0, 1], R = o.R * o.g, f = o.f || 0, N = o.n || 16; for (let i = 0; i < N; i++) {
    const long = i % 2 === 0, A = i / N * TAU + (o.turn || 0), own = clamp(f * 1.35 - hash2(i, 1, o.seed || 3) * 0.35, 0, 1), l = (long ? o.long : o.short) * o.g, r0 = R + own * own * o.long * 0.7 + own * 4; if (own < 1) slRay(q, C, A, r0, R + l + own * own * o.long * 0.5, (long ? o.W : o.W * 0.8) * (1 - own), long ? 0 : 1, 0, i, t * 7 + i, { B });
  }
  const n = Math.ceil(TAU * R * 1.2), br = clamp(f / 0.45, 0, 1); if (br < 1) for (let i = 0; i < n; i++) { const A = i / n * TAU, sg = Math.abs(((A * 8 / TAU + (o.turn || 0) * 2) % 1) - 0.5) * 2; if (sg > 1 - br) continue; const w = (o.rim || 2.6) * (1 + 0.4 * Math.sin(A * 5 + t * 12) + 0.25 * Math.sin(A * 9 - t * 17)) * o.g; for (let j = -1; j < w; j++) { const r = R - j, x = Math.cos(A) * r, y = Math.sin(A) * r; sfxPx(q, C.x + x * B[0] + y * B[2], C.y + x * B[1] + y * B[3], 1, 1, j < 0 ? SLT[0] : j < 1 ? SLT[4] : j < 2 ? SLT[3] : j < 3 ? SLT[2] : SLT[1]); } }
}
// where she has put her feet: a sun no bigger than a coin
FX_KINDS.sisPrint = (q, e, u, dt, t) => { const g = easeOut(clamp(dt / 0.08, 0, 1)), f = clamp((dt - 0.25) / (e.life - 0.25), 0, 1), al = 1 - f * f; if (al <= 0) return; sfxGlow(q, e.x, e.y, 15 * g * (e.k || 1), SFX_G, 0.3 * al); q.globalAlpha = al; for (let i = 0; i < 8; i++) { const A = i / 8 * TAU + e.seed, z = e.k || 1, r0 = (3.2 * g + 3 * f) * z, r1 = r0 + (i % 2 ? 2.2 : 4) * z * g * (1 - f); for (let r = r0; r <= r1; r += 0.6) sfxPx(q, e.x + Math.cos(A) * r, e.y + Math.sin(A) * r * 0.45, 1, 1, r < r0 + 1.4 ? SLT[3] : SLT[2]); } for (let i = 0; i < 16; i++) { const A = i / 16 * TAU; sfxPx(q, e.x + Math.cos(A) * 2.6 * g, e.y + Math.sin(A) * 1.3 * g, 1, 1, SLT[4]); } q.globalAlpha = 1; };
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('sisPrint');
// a note, when she hums
FX_KINDS.sisNote = (q, e, u, dt) => { const x = Math.round(e.x + Math.sin(dt * 5 + e.seed) * 3 - dt * 8), y = Math.round(e.y - 22 * easeOut(u)), al = Math.min(1, u * 8) * (1 - smooth(clamp((u - 0.6) / 0.4, 0, 1))); q.globalAlpha = al; const P = e.two ? ['.####', '.#..#', '.#..#', '##.##', '##.##'] : ['..#..', '..##.', '..#.#', '.##..', '.##..']; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (P[j][i] === '#') { sfxPx(q, x + i + 1, y + j + 1, 1, 1, SLT[0]); } for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (P[j][i] === '#') sfxPx(q, x + i, y + j, 1, 1, j < 2 ? SLT[4] : SLT[3]); q.globalAlpha = 1; };

// ================================================================ Elbow
// She skips over, looks up at them, slips round behind, and bumps them with her back; leans there; then goes once and a quarter round them
const SL_WHIRL = 0.44, sisWhirl = (a, T) => { const L = a.blows[1].L, k = clamp((T - L + SL_WHIRL) / SL_WHIRL, 0, 1); return (180 - 450 * Math.pow(k, 1.6)) * D2R; };
SIS_PATH.elbow = a => {
  const { hx, hy } = slHome(a), t0 = a.t0, b = a.blows[0].L, z = a.blows[1].L;
  return [[t0 + 0.16, hx, hy, 0], [t0 + 1.0, 27, 2, 0, 'lin'], [t0 + 1.2, 26, 2, 0], [t0 + 1.36, 6, 13, 0, 'in'], [t0 + 1.52, -20, 4, 0, 'out'], [b - 0.1, -31, 1, 0], [b, -20, -1, 0, 'in'], [z - 0.6, -21, -1, 0], [z - SL_WHIRL, -24, 0, 0],
    [z, 0, 11, 0], [z + 0.42, 94, 7, 0, 'out3'], [z + 0.62, 96, 7, 0], [z + 1.66, hx, hy, 0, 'lin']];
};
SIS_AT.elbow = (a, T) => { const z = a.blows[1].L; if (!slWhole(a) || T < z - SL_WHIRL || T >= z) return null; const A = sisWhirl(a, T), k = (T - z + SL_WHIRL) / SL_WHIRL, R = lerp(24, 26, Math.min(1, k * 2)); return { x: a.target.x + Math.cos(A) * R, y: a.target.y + Math.sin(A) * 11, up: 0 }; };
SIS_TURN.elbow = (a, T, p) => {
  const z = a.blows[1].L, t0 = a.t0, H = Math.PI / 2, set = (fl, hd) => Object.assign({}, p, { fl, hd }); if (T < t0 + 1.52) return T > t0 + 1.18 ? set(1, TAU * slK(T, t0 + 1.18, 0.34)) : p;
  if (!slWhole(a) || T < z - 0.6) return p; if (T < z - SL_WHIRL) return set(1, H * slK(T, z - 0.6, 0.16)); if (T < z) return set(0, sisWhirl(a, T) - H);
  if (T < z + 0.62) return set(0, 0); if (T < z + 1.66) return set(0, -0.5 * slK(T, z + 0.62, 0.2)); const k = (T - z - 1.66) / 0.3; return k < 0.55 ? set(0, lerp(-0.5, H, smooth(k / 0.55))) : set(1, H * (1 - slK(k, 0.55, 0.45)));
};
SIS_NIGHT.elbow = (a, t) => { const z = a.blows[1].L, out = slWhole(a) ? z + 1.35 : a.lastL + 0.1; return slK(t, a.t0 + 0.1, 0.8) * (slWhole(a) && t > z ? lerp(1, 0.8, slK(t, z + 0.3, 0.6)) : 1) * (1 - slK(t, out, 0.5)); };
SIS_LIT.elbow = (a, T) => { const z = a.blows[1].L; if (!slWhole(a)) return { len: 0, tip: 0, pool: 0.6 * (1 - slK(T, a.lastL, 0.3)) }; return { len: slK(T, z - 0.4, 0.14) * (1 - slK(T, z + 0.66, 0.3)), tip: 0, pool: 0.6 }; };
SIS_FLOORLIT.elbow = (a, t) => { const z = a.blows[1].L, C = slCB(a); return slWhole(a) && t > z ? { x: C.x, y: C.y + 24, r: 250, k: clamp((t - z) / 0.05, 0, 1) * Math.pow(1 - clamp((t - z) / 0.95, 0, 1), 1.3) } : null; };
SIS_CAM.elbow = a => { const g = a.target, X = g.x, Y = g.y, b = a.blows[0].L, z = a.blows[1].L, t0 = a.t0; return [[t0 + 0.3, 'h', -20, -24, 1.7, 1], [t0 + 0.8, 'h', -26, -26, 1.9, 1], [t0 + 1.06, 'x', X + 14, Y - 42, 2.05, 1], [b - 0.1, 'x', X - 2, Y - 44, 2.0, 1], [b + 0.04, 'x', X + 2, Y - 40, 2.2, 1], [Math.max(b + 0.05, z - 0.62), 'x', X - 4, Y - 40, 2.35, 1], [z - 0.3, 'x', X + 2, Y - 42, 1.8, 1], [z + 0.02, 'x', X + 8, Y - 50, 1.44, 1], [z + 0.45, 'x', X + 26, Y - 54, 1.36, 1], [z + 0.95, 'h', -14, -26, 1.8, 1], [z + 1.6, 'h', -4, -26, 2.1, 1], [z + 2.1, 'h', 0, -22, 1.2, 0]]; };
SIS_ACT.elbow = ({ a, t, v, g, B, T0, S, on, K, dust, cue, shake, late, lit }) => {
  const b = B[0].L, z = B[1] && B[1].L, C = slCB(a);
  [0.34, 0.62, 0.9].forEach((T, i) => { if (cue('w' + i, T0 + T)) { S('sisStep', T0 + T); S('sisHop', T0 + T, { i }); K('sisPrint', { floor: true, x: v.x - 2, y: v.y + 1, t0: T0 + T, life: 0.9 }); } });
  if (cue('n1', T0 + 0.4)) K('sisNote', { x: v.x + 8, y: v.y - 44, t0: T0 + 0.4, life: 0.9, two: true }); if (cue('n2', T0 + 0.8)) K('sisNote', { x: v.x + 10, y: v.y - 46, t0: T0 + 0.8, life: 0.8 });
  if (cue('hm', T0 + 1.02)) S('sisHm', T0 + 1.02); if (cue('tw', T0 + 1.2)) S('sisSpin', T0 + 1.2);
  if (cue('t', b)) { S('sisBonk', b); K('sisPop', { hitBehind: a.actor, x: g.x - 7, y: g.y - 26, t0: b, life: 0.36 }); shake(b, 2.6, 0.14); }
  if (on(1) && z - b > 0.9 && cue('n3', b + 0.3)) K('sisNote', { x: v.x - 6, y: v.y - 46, t0: b + 0.3, life: 0.9, two: true });
  if (on(1)) {
    if (cue('ig', z - 0.5)) { S('sisLight', z - 0.72); dust(v.x, v.y, z - 0.5, 0, 6, 8); } if (cue('sp', z - 0.26)) S('sisSpin', z - 0.26); for (let i = 0; i < 6; i++) if (cue('wd' + i, z - 0.36 + i * 0.06)) dust(v.x, v.y, z - 0.36 + i * 0.06, 0, 3, 6);
    if (cue('c', z - 0.04)) { S('sisCut', z - 0.05, { big: 1 }); S('sisWheel', z); K('sisPinwheel', { hitBehind: a.target, x: C.x, y: C.y, t0: z - 0.03, life: 1.0 }); K('sisMotes', { x: C.x, y: C.y + 14, r: 60, n: 36, up: 90, h: 40, lag: 0.5, t0: z + 0.05, life: 1.5 }); K('sisWake', { floor: true, x0: g.x - 10, x1: g.x + 92, y: g.y + 10, t0: z, life: 0.6 }); shake(z, 5.5, 0.28); lit(C.x, C.y, 150, 0.1, z, 0.5); }
    if (cue('sk', z + 0.12)) S('sisSkid', z + 0.12, { short: 1 }); for (let i = 0; i < 5; i++) if (cue('sd' + i, z + 0.12 + i * 0.05)) dust(v.x - 6, v.y, z + 0.12 + i * 0.05, -1, 3, 8 - i);
  }
  if (a.done && slWhole(a)) [0.8, 1.08, 1.36, 1.6].forEach((T, i) => { if (cue('b' + i, late + T)) { S('sisStep', late + T); K('sisPrint', { floor: true, x: v.x, y: v.y + 1, t0: late + T, life: 0.8 }); } });
};
// where her back goes into theirs: a star off a comic's page
FX_KINDS.sisPop = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.05, 0, 1)), f = smooth(clamp((dt - 0.1) / (e.life - 0.1), 0, 1)); for (let i = 0; i < 9; i++) { const big = i % 2 === 0, A = -Math.PI / 2 + i / 9 * TAU + 0.2, r0 = 9 + 14 * f, r1 = r0 + (big ? 17 : 9) * g * (1 - f), w = big ? 0.2 : 0.14, p = (r, b) => ({ x: e.x + Math.cos(A + b) * r, y: e.y + Math.sin(A + b) * r }); if (r1 - r0 > 1) sfxPoly(q, [p(r0, -w), p(r1, 0), p(r0, w)], big ? SLT[3] : SLT[2], SLT[0]); } };
// her pinwheel: seven curved sails, set going by the way she went round
FX_KINDS.sisPinwheel = (q, e, u, dt, t) => {
  const g = dt < 0.09 ? 1.12 * easeOut(dt / 0.09) : 1 + 0.12 * Math.max(0, 1 - (dt - 0.09) / 0.12), f = clamp((dt - 0.42) / (e.life - 0.42), 0, 1), spin = -(3.4 * (1 - Math.exp(-dt * 4.2)) + dt * 0.5), N = 7, C = { x: e.x, y: e.y };
  sfxGlow(q, C.x, C.y, 96, SFX_G, 0.13 * (1 - f)); for (let i = 0; i < N; i++) { const own = clamp(f * 1.3 - hash2(i, 4, 8) * 0.3, 0, 1); if (own >= 1) continue; const A = i / N * TAU + spin, out = own * own * 56; slRay(q, C, A, 21 * g + out, (88 - 18 * own) * g + out, 9.5 * (1 - own) * g, 0, 0, i, 0, { bend: 1.05, belly: true }); }
};
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a paper wheel let go: ticks that slow down, over the fire
  sisWheel(S, t) { S.thump(t, { f0: 150, f1: 38, dur: 0.4, gain: 0.8 }); S.noise(t, 0.7, { filter: 'bandpass', f0: 2400, f1: 500, q: 0.8, gain: 0.24, attack: 0.004 }); let w = 0; for (let i = 0; i < 11; i++) { S.tone(t + w, 0.09, { type: 'triangle', f0: 1175 * [1, 1.26, 1.5][i % 3], f1: 1175 * [1, 1.26, 1.5][i % 3], gain: 0.034 * (1 - i / 13), attack: 0.002 }); w += 0.045 + i * 0.009; } },
});

// ================================================================ Off the Roof
// Up out of the picture. It is a clear night, and one of the stars is too bright. It is her, a very long way off, and she is coming.
// (2026-12-23, the user: "id love if it looked as if she was coming from that star, like progressively getting larger as she flies in from space
// to hit the team, and make sure the impacts reflect that".) So she is drawn as far off as she is: twice the size every fifth of a second, out of
// one point in the sky. She comes down on one of them, and what she throws up goes out through the rest
const SL_FAR = 1.35, SL_BIG = 1.9, SL_GROW = 3.4;          // how long she is on her way, how big she is as she gets here, how fast she grows
const slR0 = a => a.blows[0].tgt || a.target;
const SL_STAR = a => { const g = slR0(a); return { x: clamp(g.x + 74, 210, 430), y: 42 }; };          // where the star is
const slFar = (a, T) => { const z = a.blows[0].L, g = slR0(a), S = SL_STAR(a), k = clamp((T - z + SL_FAR) / SL_FAR, 0, 1), s0 = SL_BIG * Math.exp(-SL_GROW), s = SL_BIG * Math.exp(-SL_GROW * (1 - k)), w = (s - s0) / (SL_BIG - s0); return { k, s, w, x: lerp(S.x, g.x + 26 * SL_BIG, w), y: lerp(S.y, g.y - 27, w) }; };          // (the middle of her)
const slAway = (a, T) => !!(a && a.move && a.move.sis === 'roof' && slWhole(a) && T >= a.blows[0].L - SL_FAR && T < a.blows[0].L + 0.09);
const slShrink = a => { const F = View.F; return slK(F ? F.t : 0, a.blows[0].L + 0.03, 0.07); };          // (she is her own size again before the light of it is gone, whatever holds still)
SIS_PATH.roof = a => {
  const { hx, hy } = slHome(a), t0 = a.t0, g = slR0(a), o = g.x - a.target.x, p = g.y - a.target.y, z = a.blows[0].L, Z = a.blows[a.blows.length - 1].L; return [[t0 + 0.64, hx, hy, 0], [t0 + 1.0, hx - 8, hy, 340, 'out'], [z - SL_FAR, hx - 8, hy, 340], [z - SL_FAR + 0.001, o + 26, p + 1, 340], [z, o + 27, p + 1, 0], [Z + 0.54, o + 27, p + 1, 0], [Z + 1.1, hx, hy, 0, 'arc', 64]];
};
SIS_AT.roof = (a, T) => { if (!slAway(a, T)) return null; const g = slR0(a), f = slFar(a, T), k = T > a.blows[0].L - 0.001 ? slShrink(a) : 0; return { x: lerp(f.x, g.x + 27, k), y: g.y + 1, up: lerp(g.y + 1 - (f.y + 20 * f.s), 0, k) }; };
const slSize = (a, T) => { if (!slAway(a, T)) return 1; const z = a.blows[0].L; return T > z - 0.001 ? lerp(SL_BIG, 1, slShrink(a)) : slFar(a, T).s; };
// end over end while she is only a spark; then straight at us, behind the point of her sword; then over, and down
SIS_TURN.roof = (a, T, p) => { const z = a.blows[0].L; if (!slAway(a, T) || T > z) return p; const s = T - z; return Object.assign({}, p, { fl: 1, hd: s < -0.7 ? 0.85 + TAU * 2 * Math.pow((-0.7 - s) / 0.65, 1.2) : 0.85 * (1 - slK(T, z - 0.12, 0.1)) }); };
// (and as she lands they are all black against it, for as long as the light lasts)
{ const at0 = Light.at; Light.at = function (x) { const L = at0.call(this, x), F = View.F, a = F && F.act; if (!a || !a.move || a.move.sis !== 'roof' || !slWhole(a)) return L; const s = F.t - a.blows[0].L; if (s < 0 || s > 0.05 || Settings.motion === 'reduced') return L; return Object.assign({}, L, { shade: 1, rimL: 0, rimR: 0 }); }; }
// how big she is drawn, about her feet; and so far off she leaves no afterimages
{
  const small = f => function (g, st, x, y) { const k = st && st.sisS; if (!k || k === 1) return f.apply(this, arguments); const A = Array.prototype.slice.call(arguments), X = Math.round(x), Y = Math.round(y); g.save(); g.translate(X, Y); g.scale(k, k); A[2] = 0; A[3] = 0; const r = f.apply(this, A); g.restore(); return r; };
  sprDraw = small(sprDraw); sprShadow = small(sprShadow);
  const s0 = ART.sister.state; ART.sister.state = function (v, p, t, a) { if (s0) s0.apply(this, arguments); const n = a || (View.F && View.F.act); v.st.sisS = n && n.actor === v.u ? slSize(n, sisT(n, View.dispTime(n, t))) : 1; };
  const go = View.ghostsOf; View.ghostsOf = function (v, t) { const a = View.F && View.F.act; return a && a.actor === v.u && (slAway(a, View.dispTime(a, t)) || (a.move.sis === 'light' && typeof dyOn === 'function' && dyOn(a, t) && t > DY(a).drain)) ? [] : go.call(this, v, t); };
}
SIS_NIGHT.roof = (a, t) => { const z = a.blows[0].L, Z = a.blows[a.blows.length - 1].L, out = slWhole(a) ? Z + 2.0 : a.lastL + 0.1; return slK(t, a.t0 + 0.3, 0.6) * (slWhole(a) && t > Z ? lerp(1, 0.72, slK(t, Z + 0.4, 0.6)) : 1) * (1 - slK(t, out, 0.5)); };
// (a clear night: more of them, and some big enough to have points. In Off the Roof they go by, faster and faster, the way she is coming; and as she lands, some are shaken loose)
SIS_SKY.roof = SIS_SKY.up = (V, g, a, t) => {
  const k = SIS_NIGHT[a.move.sis](a, t) * 0.9; if (k <= 0.02) { a._stars = null; return false; } const roof = a.move.sis === 'roof' && slWhole(a), z = a.blows[0].L, S = roof ? SL_STAR(a) : null, run = T => (roof ? 2.6 * Math.pow(clamp((T - z + SL_FAR + 0.15) / (SL_FAR + 0.15), 0, 1), 2.6) + 0.12 * clamp(T - z, 0, 0.8) : 0);
  a._stars = () => {
    const n0 = run(t), n1 = run(t - 0.045), away = n0 - n1 > 0.004, own = typeof SisNights !== 'undefined';
    if (!own || (roof && away)) for (let i = 0; i < 150; i++) {
      const h = j => hash2(i, j, 57), s = 0.5 + 0.5 * Math.sin(t * (1 + 2.5 * h(1)) + i), big = h(4) < 0.13; let x = h(2) * AW, y = -4 + h(3) * 205; const c = h(5) < 0.3 ? '#ffd9b0' : h(5) < 0.6 ? '#b9b4ff' : '#f4efff';
      if (roof && n0 > 0.001) {          // (out from where she is: each of them at its own distance)
        const dx = x - S.x, dy = y - S.y, r = Math.hypot(dx, dy) || 1, d = 0.5 + h(7), W = Math.log(560 / 14), r0 = 14 * Math.exp((Math.log(Math.max(1, r / 14)) + n0 * d * 0.9) % W), r1 = Math.max(14, r0 * Math.exp(-(n0 - n1) * d * 0.9)); x = S.x + dx / r * r0; y = S.y + dy / r * r0; if (away && r0 > r1 + 1.5) { const X1 = S.x + dx / r * r1, Y1 = S.y + dy / r * r1; g.globalAlpha = k * 0.7 * clamp((r0 - 24) / 90, 0, 1) * (1 - clamp((y - 150) / 70, 0, 1)); g.strokeStyle = c; g.lineWidth = big ? 2 : 1; g.beginPath(); g.moveTo(X1, Y1); g.lineTo(x, y); g.stroke(); continue; }
      }
      x = Math.round(x); y = Math.round(y); g.globalAlpha = k * (0.3 + 0.6 * s) * (1 - clamp((y - 120) / 90, 0, 1)); if (g.globalAlpha <= 0.01) continue; g.fillStyle = c; g.fillRect(x, y, big ? 2 : 1, big ? 2 : 1); if (big && s > 0.5) { g.globalAlpha *= 0.5; g.fillRect(x - 2, y, 6, 1); g.fillRect(x, y - 2, 1, 6); }
    }
    // the instant she lands: everything behind them is light, and they stand black against it
    if (roof && t >= z && t < z + 0.05 && Settings.motion !== 'reduced') { g.globalAlpha = 0.9; g.fillStyle = '#e8743c'; g.fillRect(-LPAD - 60, -LPAD - 60, AW + 200, AH + 200); }
    g.globalAlpha = 1;
  }; return false;
};
SIS_LIT.roof = (a, T) => { const z = a.blows[0].L, Z = a.blows[a.blows.length - 1].L, t0 = a.t0; if (!slWhole(a)) return { len: 0, tip: 0 }; if (slAway(a, T)) return { len: 0, tip: 0 }; return { len: T < z - 0.6 ? slK(T, t0 + 0.56, 0.12) : 1 - slK(T, Z + 0.4, 0.3), tip: 0, pool: T > z ? 0.6 : 0, still: T > z + 0.12 }; };
SIS_FLOORLIT.roof = (a, t) => { const z = a.blows[0].L, g = slR0(a); if (!slWhole(a)) return null; if (t > z) return { x: g.x + 10, y: g.y, r: 400, sq: 0.45, k: 0.75 * clamp((t - z) / 0.03, 0, 1) * (0.25 + 0.75 * Math.pow(1 - clamp((t - z) / 1.0, 0, 1), 1.2)) * (1 - slK(t, z + 1.3, 0.8)) }; const f = slFar(a, t); return f.k > 0 ? { x: lerp(g.x + 60, g.x + 20, f.w), y: g.y, r: 420 - 150 * f.w, sq: 0.42, k: 0.75 * Math.pow(f.s / SL_BIG, 0.7) } : null; };
SIS_CAM.roof = a => {
  const g = slR0(a), X = g.x, Y = g.y, B = a.blows, z = B[0].L, Z = B[B.length - 1].L, t0 = a.t0, S = SL_STAR(a), cx = B.reduce((s, b) => s + b.tgt.x, 0) / B.length;
  return [[t0 + 0.28, 'h', -6, -30, 2.0, 1], [t0 + 0.6, 'h', -4, -26, 2.2, 1], [t0 + 0.98, 'x', a.actor.x - 40, 110, 1.6, 1], [t0 + 1.36, 'x', S.x, S.y + 28, 2.1, 1], [Math.max(t0 + 1.37, z - SL_FAR), 'x', S.x, S.y + 26, 2.35, 1], [z - 0.8, 'x', S.x - 4, S.y + 44, 1.75, 1], [z - 0.4, 'x', lerp(S.x, X, 0.4), 122, 1.22, 1], [z - 0.06, 'x', lerp(S.x, X, 0.7), Y - 78, 1.2, 1], [z + 0.03, 'x', X + 14, Y - 34, 1.62, 1], [z + 0.2, 'x', X + 8, Y - 44, 1.4, 1], [Math.max(z + 0.5, Z - 0.15), 'x', cx + 14, Y - 48, 1.2, 1], [Z + 0.2, 'x', cx + 20, Y - 46, 1.24, 1], [Z + 0.52, 'x', X + 20, Y - 40, 1.6, 1], [Z + 1.06, 'h', -10, -30, 1.7, 1], [Z + 1.4, 'h', -4, -27, 2.2, 1], [Z + 2.3, 'h', -4, -30, 2.4, 1], [Z + 2.66, 'h', 0, -22, 1.2, 0]];
};
SIS_ACT.roof = ({ a, t, v, B, n, T0, S, on, K, dust, cue, shake, late, lit }) => {
  const z = B[0].L, P = SL_STAR(a), g = slR0(a);
  if (cue('up', T0 + 0.64)) { S('sisLeap', T0 + 0.64); dust(v.x - 4, v.y, T0 + 0.64, -1, 7, 12); dust(v.x + 4, v.y, T0 + 0.64, 1, 7, 12); K('sisLeapUp', { x: v.x, y: v.y, t0: T0 + 0.64, life: 0.75 }); shake(T0 + 0.64, 2.4, 0.16); }
  const go = z - SL_FAR; if (cue('st', T0 + 1.05)) { S('sisTwinkle', T0 + 1.2); K('sisStar', { x: P.x, y: P.y, end: go + 0.1, t0: T0 + 1.05, life: go - T0 - 0.9 }); }
  if (cue('wk', go - 0.2)) S('sisTwinkle', go - 0.2, { up: 1 });
  // on her way: three times she goes faster, and the last of them is close
  if (cue('go', go)) { S('sisComing', go, { d: SL_FAR }); K('sisNear', { hitBehind: a.actor, S: P, land: z, t0: go, life: SL_FAR + 0.6 }); }
  [0.42, 0.68, 0.86].forEach((k, i) => { const T = go + SL_FAR * k; if (cue('b' + i, T)) { S('sisBoom', T, { i }); const f = slFar(a, T); K('sisRing', { hitBehind: a.actor, x: f.x, y: f.y, s: f.s, i, t0: T, life: 0.5 }); shake(T, 0.8 + i * 1.1, 0.16 + 0.05 * i); } });
  for (let i = 0; i < 5; i++) if (cue('wd' + i, z - 0.34 + i * 0.06)) { dust(g.x + 40, g.y, z - 0.34 + i * 0.06, 1, 3, 5 + i); dust(g.x - 10, g.y, z - 0.34 + i * 0.06, -1, 3, 5 + i); }          // (the wind of her, before she is here)
  if (cue('hit', z)) {
    S('sisSun', z, { low: 1 }); S('sisSplash', z); S('sisCrash', z); K('sisCrater', { floor: true, x: g.x + 14, y: g.y + 1, t0: z, life: 3.2 }); for (const part of [0, 1]) K('sisCrown', { part, k: 1.3, hitBehind: part ? null : g, x: g.x + 8, y: g.y + 2, t0: z, life: 1.0 });
    K('sisSlabs', { x: g.x + 12, y: g.y, t0: z, life: 1.5 }); K('sisMotes', { x: g.x, y: g.y, r: 90, n: 70, up: 190, h: 40, lag: 0.6, t0: z + 0.05, life: 1.9 }); for (const m of [-1, 1]) dust(g.x + 34 * m, g.y + 3, z + 0.05, m, 6, 11);
    if (n > 1) for (const part of [0, 1]) K('sisWave', { part, floor: false, hitBehind: part ? null : slBackmost(B), x: g.x + 10, y: g.y + 1, t0: z + 0.04, life: B[n - 1].L - z + 0.55 }); K('sisStarfall', { t0: z + 0.25, life: 2.0, seed: 5 }); shake(z, 11, 0.5); lit(g.x + 10, g.y - 26, 230, 0.06, z, 0.7);
  }
  B.forEach((b, i) => { if (i && on(i) && cue('w' + i, b.L - 0.05)) { const m = b.tgt.x < g.x + 10 ? -1 : 1; S('sisSplash', b.L - 0.03); S('sisLand', b.L, { big: 1 }); K('sisCrest', { hitBehind: b.tgt, m, x: b.tgt.x, y: b.tgt.y, t0: b.L - 0.06, life: 0.62 }); K('sisMotes', { x: b.tgt.x, y: b.tgt.y, r: 26, n: 16, up: 90, h: 24, t0: b.L, life: 1.1 }); shake(b.L, 4.4, 0.24); } });
  if (a.done && slWhole(a)) {
    if (cue('fh', late + 0.56)) { S('sisHop', late + 0.56, { i: 1 }); dust(v.x, v.y, late + 0.56, -1, 6, 8); } if (cue('ln', late + 1.1)) { S('sisLand', late + 1.1); dust(a.actor.x, a.actor.y, late + 1.1, 0, 7, 8); }
    for (const T of [1.38, 1.58]) if (cue('d' + T, late + T)) { S('sisPat', late + T); dust(v.x, v.y - 10, late + T, 0, 3, 3); }
    if (cue('tk', late + 1.58)) { K('sisTink', { x: a.actor.x, y: a.actor.y - 47, at: 0.3, t0: late + 1.58, life: 1.15 }); S('sisTink', late + 1.88); }
  }
};
const slBackmost = B => B.map(b => b.tgt).sort((p, q) => p.y - q.y)[0];
// the way she went up: one long flame off the floor, and the floor's breath after it
FX_KINDS.sisLeapUp = (q, e, u, dt, t) => { const g = easeOut(clamp(dt / 0.16, 0, 1)), f = smooth(clamp((dt - 0.14) / (e.life - 0.14), 0, 1)), H = 300 * g; for (let y = H * f; y < H; y++) { const k = y / 300, w = 7 * Math.pow(1 - k, 0.7) * (1 - f * 0.7) * (0.8 + 0.2 * Math.sin(y * 0.2 - t * 30)); if (w < 0.5) continue; const x = e.x - 8 * k + Math.sin(y * 0.05 + t * 9) * 2 * k; sfxPx(q, x - w - 1, e.y - y, Math.round(w * 2) + 2, 1, SLT[1]); sfxPx(q, x - w, e.y - y, Math.max(1, Math.round(w * 2)), 1, SLT[2]); if (w > 1.6) sfxPx(q, x - w * 0.6, e.y - y, Math.max(1, Math.round(w * 1.2)), 1, SLT[3]); if (w > 3) sfxPx(q, x - w * 0.25, e.y - y, Math.max(1, Math.round(w * 0.5)), 1, SLT[4]); } };
// the star that is too bright. Four points, turning up and down; just before the end, a wink
FX_KINDS.sisStar = (q, e, u, dt, t) => {
  const T = e.t0 + dt, w = clamp((T - e.end + 0.4) / 0.4, 0, 1), wink = w > 0 && w < 1 ? Math.abs(Math.cos(w * Math.PI)) : 1, on = slK(dt, 0, 0.35), r = on * (9 + 2.5 * Math.sin(t * 5) + 9 * w * w) * (0.15 + 0.85 * wink), d = r * 0.42; if (T > e.end + 0.1) return; sfxGlow(q, e.x, e.y, 14 + r * 2.4, SFX_G, 0.42 * on * wink);
  const arm = (ax, ay, L, c0, c1) => { for (let s = 0; s <= L; s++) { const k = s / L, n = k < 0.25 ? 1 : 0; for (let j = -n; j <= n; j++) for (const m of [-1, 1]) sfxPx(q, e.x + m * ax * s + ay * j, e.y + m * ay * s + ax * j, 1, 1, k < 0.55 ? c0 : c1); } };
  arm(1, 0, r * 0.8, SLT[4], SLT[3]); arm(0, 1, r * 1.25, SLT[4], SLT[3]); const c = Math.SQRT1_2; arm(c, c, d, SLT[3], SLT[2]); arm(c, -c, d, SLT[3], SLT[2]); sfxPx(q, e.x - 1, e.y - 1, 3, 3, '#ffffff');
};
// all the way from there to here: what burns off her is as thin as a hair where she was, and wider than she is where she is now
FX_KINDS.sisNear = (q, e, u, dt, t) => {
  const a = e.a, T = e.t0 + dt, F = slFar(a, Math.min(T, e.land)), H = e.H && T > e.land ? e.H : (e.H = { x: e.v.x - 2 * F.s, y: e.v.y + e.v.lift - 24 * F.s }), dx = e.S.x - H.x, dy = e.S.y - H.y, L = Math.hypot(dx, dy), A = Math.atan2(dy, dx), f = clamp((T - e.land) / 0.34, 0, 1), ca = Math.cos(A), sa = Math.sin(A), s1 = F.s, on = clamp(dt / 0.12, 0, 1); if (f >= 1) return;
  // her own light, and four points of it while she is still a star
  const R = 9 + 24 * s1 + 9 * clamp(1 - (s1 - 0.05) / 0.4, 0, 1); sfxGlow(q, H.x, H.y, R * 2.1, SFX_G, (0.62 - 0.26 * F.w) * on * (1 - f)); const far = clamp(1 - (s1 - 0.1) / 0.5, 0, 1); if (far > 0) { const r = (13 + 3 * Math.sin(t * 23)) * (0.5 + 0.5 * far); for (const [x, y, l] of [[1, 0, 0.8], [0, 1, 1.25]]) for (let i = -r * l; i <= r * l; i++) { const k = Math.abs(i) / (r * l); if (k > 0.96) continue; sfxPx(q, H.x + x * i, H.y + y * i, k < 0.25 && x ? 1 : 1, 1, k < 0.5 ? SLT[4] : SLT[3]); if (k < 0.3) { sfxPx(q, H.x + x * i + y, H.y + y * i + x, 1, 1, SLT[3]); sfxPx(q, H.x + x * i - y, H.y + y * i - x, 1, 1, SLT[3]); } } }
  if (L > 3) for (let s = f > 0 ? 26 : 0; s <= L; s += 0.7) { const k = s / L, cut = 1 - f * 1.05; if (k > cut) break; const sc = s1 * Math.pow(1 - k, 1.5), w = (17 * sc + 0.7) * (0.86 + 0.14 * Math.sin(s * 0.17 / Math.max(0.3, s1) - t * 40)) * (1 - 0.8 * f) * (f > 0 ? Math.min(1, (cut - k) * 5) : 1), n = Math.ceil(w * 1.4); for (let j = -n; j <= n; j++) { const e1 = Math.abs(j) / (n || 1), h = hash2(Math.round(s * 0.35), j, 6); if (e1 > 0.7 && h < k * 0.8 + f * 0.5 + 0.1) continue; const c = e1 * 1.05 + k * 0.7 + f * 0.4; sfxPx(q, H.x + ca * s - sa * j / 1.4, H.y + sa * s + ca * j / 1.4, 1, 1, c < 0.26 ? SLT[4] : c < 0.62 ? SLT[3] : c < 1 ? SLT[2] : c < 1.4 ? SLT[1] : SLT[0]); } }
  // the air she is pushing in front of her: a bow of it, once she is near
  const nr = clamp((s1 - 0.35) / 0.5, 0, 1); if (nr > 0 && f <= 0) for (let i = -30; i <= 30; i++) { const b = A + Math.PI + i / 30 * 1.5, r = (25 + 3 * Math.sin(t * 50 + i)) * s1, w = (1 - Math.abs(i) / 31) * 3 * nr; for (let j = 0; j < w; j++) sfxPx(q, H.x + Math.cos(b) * (r - j), H.y + Math.sin(b) * (r - j), 1, 1, j < 1 ? SLT[4] : j < 2 ? SLT[3] : SLT[2]); for (const m of [0.72, 0.9]) if (Math.abs(i) === Math.round(m * 30)) { const l = 26 * s1 * nr; for (let o = 0; o < l; o++) sfxPx(q, H.x + Math.cos(b) * r + ca * o, H.y + Math.sin(b) * r + sa * o, 1, 1, o < l * 0.5 ? SLT[3] : SLT[1]); } }
  for (let i = 0; i < 34; i++) { const h = j => hash2(i, j, 19), T1 = h(1) * SL_FAR, d = dt - T1; if (d < 0 || d > 0.45) continue; const P = slFar(a, e.t0 + T1), o = (h(2) - 0.5) * (10 + 90 * d) * P.s; sfxPx(q, P.x - sa * o, P.y + ca * o + d * d * 80 * P.s, P.s > 0.5 && h(3) < 0.4 ? 2 : 1, P.s > 0.5 && h(3) < 0.4 ? 2 : 1, d < 0.2 ? SLT[3] : SLT[1]); }
};
// each time she goes faster, a ring is left where she was. As big as she was then, and it opens
FX_KINDS.sisRing = (q, e, u, dt) => { const g = easeOut(clamp(u, 0, 1)), R = (10 + 66 * g) * e.s + 3, w = Math.max(1, 5 * e.s * (1 - u)); for (let i = 0, n = Math.ceil(TAU * R * 1.1); i < n; i++) { const A = i / n * TAU; if (hash2(i >> 2, e.i, 11) < u * 1.25 - 0.3) continue; for (let j = 0; j < w; j++) sfxPx(q, e.x + Math.cos(A) * (R - j), e.y + Math.sin(A) * (R - j) * 0.62, 1, 1, j < 1 ? (u < 0.5 ? SLT[4] : SLT[3]) : j < 2 ? SLT[2] : SLT[1]); } void dt; };
// where she came down: the floor has gone in, and cracked as far as it could. White hot, then gold, then only a groove
const SL_CRACKS = []; { for (let i = 0; i < 13; i++) { const h = j => hash2(i, j, 131), A = (i + 0.2 + 0.6 * h(1)) / 13 * TAU, L = 52 + 78 * h(2), P = [{ r: 15, a: A }]; let a = A; for (let r = 15; r < L;) { r += 7 + 9 * h(r + 3); a += (h(r + 5) - 0.5) * 0.34; P.push({ r, a }); if (h(r + 7) < 0.24 && r < L * 0.7) { const b = a + (h(r + 8) < 0.5 ? -1 : 1) * (0.3 + 0.3 * h(r + 9)); SL_CRACKS.push([{ r, a }, { r: r + 12, a: a + (b - a) * 0.5 }, { r: r + 24 * h(r + 10) + 12, a: b }]); } } SL_CRACKS.push(P); } }
FX_KINDS.sisCrater = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.14, 0, 1)), hot = 1 - smooth(clamp((dt - 0.1) / 1.5, 0, 1)), al = 1 - smooth(clamp((dt - e.life + 0.9) / 0.9, 0, 1)), at = p => ({ x: e.x + Math.cos(p.a) * p.r, y: e.y + Math.sin(p.a) * p.r * 0.36 }), far = 130 * g; q.globalAlpha = al;
  for (const pass of [0, 1]) for (const P of SL_CRACKS) for (let i = 1; i < P.length; i++) { if (P[i - 1].r > far) break; const A = at(P[i - 1]), k = clamp((far - P[i - 1].r) / Math.max(1, P[i].r - P[i - 1].r), 0, 1), b = at(P[i]), B = { x: lerp(A.x, b.x, k), y: lerp(A.y, b.y, k) }, w = P[i].r < 48 ? 3 : 2, h = hot - P[i].r / 420; if (!pass) sfxLine(q, { x: A.x, y: A.y + 1 }, { x: B.x, y: B.y + 1 }, w + 1, '#1a0c26'); else sfxLine(q, A, B, w - 1, h > 0.78 ? SLT[4] : h > 0.5 ? SLT[3] : h > 0.24 ? SLT[2] : h > 0.08 ? SLT[1] : '#3a1c44'); }
  for (let y = -9; y <= 9; y++) { const w = 27 * g * Math.sqrt(1 - (y / 9.5) * (y / 9.5)); sfxPx(q, e.x - w, e.y + y, Math.round(w * 2), 1, y < -5 ? '#12081e' : y < 1 ? '#2a1434' : hot > 0.5 ? '#c8446c' : hot > 0.2 ? '#7a2c58' : '#3e2046'); if (y > 3 && hot > 0.12) sfxPx(q, e.x - w * 0.7, e.y + y, Math.round(w * 1.4), 1, hot > 0.6 ? SLT[3] : hot > 0.35 ? SLT[2] : SLT[1]); }
  q.globalAlpha = 1;
};
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('sisCrater');
// pieces of that floor, on their way up and down again: lit from under, each turning over by itself
FX_KINDS.sisSlabs = (q, e, u, dt) => { for (let i = 0; i < 17; i++) { const h = j => hash2(i, j, 77), m = i % 2 ? 1 : -1, vx = m * (22 + 118 * h(1)), vy = -(150 + 210 * h(2)), G = 560, fl = -2 * vy / G, s = Math.min(dt, fl); if (dt > fl + 0.25) continue; const x = e.x + m * 10 + vx * s, y = e.y + (h(3) - 0.5) * 14 + vy * s + G * s * s / 2, R = 3 + 6 * h(4), A = h(5) * 6 + dt * (dt < fl ? 5 + 8 * h(6) : 0) * m, n = 5, P = []; for (let j = 0; j < n; j++) { const b = A + j / n * TAU, r = R * (0.7 + 0.5 * h(10 + j)); P.push({ x: x + Math.cos(b) * r, y: y + Math.sin(b) * r * 0.7 }); } q.globalAlpha = dt > fl ? 1 - (dt - fl) / 0.25 : 1; sfxPoly(q, P, dt < 0.5 ? '#c86a58' : '#8a5a78', '#1a0c26'); sfxPoly(q, P.map(p => ({ x: x + (p.x - x) * 0.8, y: y + (p.y - y) * 0.66 - R * 0.2 })), '#5c3c64'); } q.globalAlpha = 1; };
// and what it threw up goes out through everybody: a wall of flame in a ring on the floor, which gets to each of them as they are hit
const slWaveR = (a, T) => { const B = a.blows, z = B[0].L, g = slR0(a), D = B.slice(1).map(b => [b.L, Math.hypot(b.tgt.x - g.x - 10, (b.tgt.y - g.y - 1) / 0.36)]).sort((p, q) => p[0] - q[0]); let p = [z, 22]; for (const d of D) { const r = Math.max(d[1], p[1] + 6); if (T < d[0]) return lerp(p[1], r, (T - p[0]) / (d[0] - p[0])); p = [d[0], r]; } return p[1] + 170 * (T - p[0]); };
FX_KINDS.sisWave = (q, e, u, dt, t) => {
  const T = e.t0 + dt, Z = e.a.blows[e.a.blows.length - 1].L, R = slWaveR(e.a, T), f = clamp((T - Z - 0.1) / 0.4, 0, 1), H = 25 * (1 - f) * (0.75 + 0.25 * Math.min(1, dt / 0.1)), n = Math.ceil(TAU * R / 5); if (f >= 1) return;
  for (let i = 0; i < n; i++) { const A = i / n * TAU, s = Math.sin(A); if ((s > 0) !== (e.part === 1)) continue; const h = j => hash2(i, j, 43), x = e.x + Math.cos(A) * R, y = e.y + s * R * 0.36, hh = H * (0.35 + 0.65 * h(1)) * (0.7 + 0.3 * Math.sin(t * 17 + i * 1.9)) * (e.part ? 0.6 : 1); if (h(2) < 0.16 + f * 0.6) continue; for (let j = 0; j < hh; j++) { const k = j / hh, w = 3.4 * Math.pow(1 - k, 0.8), X = x - Math.cos(A) * 7 * k * k + Math.sin(t * 13 + i + k * 3) * k * 1.6; sfxPx(q, X - w, y - j, Math.max(1, Math.round(w * 2)), 1, k > 0.6 ? SLT[1] : k > 0.25 ? SLT[2] : SLT[3]); if (w > 1.6 && k < 0.4) sfxPx(q, X - w * 0.4, y - j, Math.max(1, Math.round(w * 0.8)), 1, SLT[4]); } }
};
// it breaks over whoever it gets to. m: the way it is going
FX_KINDS.sisCrest = (q, e, u, dt, t) => {
  const g = easeOut(clamp(dt / 0.11, 0, 1)), f = smooth(clamp((dt - 0.2) / (e.life - 0.2), 0, 1)), m = e.m, N = 46; for (let i = 0; i <= N; i++) { const k = i / N; if (k > g || k < f * 0.9) continue; const A = lerp(-0.25, 2.55, k), R = 47 - 9 * k, cx = e.x - m * 6, cy = e.y - 22, x = cx - m * Math.cos(A) * R * 0.9, y = cy + 18 - Math.sin(A) * R - 6 * k, w = (11 * Math.sin(Math.PI * Math.pow(k * 0.94 + 0.05, 0.8)) + 1) * (1 - f * 0.8), nx = -m * Math.cos(A), ny = -Math.sin(A); for (let j = 0; j < w * 1.4; j++) { const v = j / (w * 1.4), rag = v > 0.75 && hash2(i, j, 8) < 0.5; if (rag) continue; sfxPx(q, x - nx * j / 1.4, y - ny * j / 1.4, 2, 2, v < 0.14 ? SLT[4] : v < 0.42 ? SLT[3] : v < 0.72 ? SLT[2] : SLT[1]); } }
  for (let i = 0; i < 14; i++) { const h = j => hash2(i, j, 27), s = (dt - 0.08 - 0.05 * h(1)) / 0.42; if (s < 0 || s > 1) continue; sfxPx(q, e.x + m * (14 + 40 * h(2) * s), e.y - 58 - 22 * h(3) * s + 74 * s * s, 2, h(4) < 0.4 ? 3 : 2, s < 0.4 ? SLT[4] : s < 0.7 ? SLT[3] : SLT[1]); } void t;
};
// some of the stars came loose. All but one are down before she has stood up
FX_KINDS.sisStarfall = (q, e, u, dt) => { for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, e.seed), s = (dt - 1.4 * Math.pow(h(1), 0.8)) / (0.42 + 0.16 * h(2)); if (s < 0) continue; const y1 = 214 + 120 * h(3), x1 = 20 + 600 * h(4), x = x1 + 46 * (1 - Math.min(1, s)), y = y1 - 260 * (1 - Math.min(1, s)); if (s < 1) { for (let j = 0; j < 16; j++) sfxPx(q, x + j * 0.18, y - j, 1, 1, j < 3 ? SLT[4] : j < 8 ? SLT[3] : SLT[1]); continue; } const r = s - 1; if (r > 0.5) continue; for (let j = -4; j <= 4; j++) { const o = 1 - r / 0.5; if (Math.abs(j) > 4 * o) continue; sfxPx(q, x1 + j, y1, 1, 1, SLT[3]); sfxPx(q, x1, y1 + j * 0.7, 1, 1, SLT[4]); } } };
// the splash of it: the floor throws up her crown. part 0 stands behind whoever it is, part 1 is the near edge, and low
FX_KINDS.sisCrown = (q, e, u, dt, t) => {
  const z = e.k || 1, g = easeOut(clamp(dt / 0.12, 0, 1)), rx = (14 + 44 * g + 10 * u) * z, ry = rx * 0.3, N = 13, f = clamp((dt - 0.36) / (e.life - 0.36), 0, 1); if (e.part === 0) sfxGlow(q, e.x, e.y - 20, 110, SFX_G, (z > 1 ? 0.07 : 0.14) * (1 - u));
  for (let i = 0; i < N; i++) {
    const A = i / N * TAU + 0.12, c = Math.cos(A), s = Math.sin(A), front = s > 0.12; if (front !== (e.part === 1)) continue; const own = clamp(f * 1.25 - hash2(i, 1, 5) * 0.25, 0, 1); if (own >= 1) continue; const H = (front ? 17 : 64) * z * (i % 2 ? 0.66 : 1) * g * (1 + 0.12 * Math.sin(t * 15 + i)), x0 = e.x + c * rx, y0 = e.y + s * ry, W = (front ? 5 : 7.5) * (1 - own * 0.7), lift = own * own * 46;
    for (let y = 0; y < H * (1 - own * 0.35); y += 1) { const k = y / H, w = W * Math.pow(1 - k, 0.75) * (0.7 + 0.3 * Math.min(1, k * 6)), x = x0 + c * (Math.pow(k, 1.7) * H * 0.62 + own * 16) + Math.sin(t * 11 + i * 2 + k * 4) * k * 2.2; const yy = y0 - y - lift; sfxPx(q, x - w - 1, yy, Math.round(w * 2) + 2, 1, SLT[k > 0.6 ? 1 : 0]); const l = Math.max(1, Math.round(w * 2)); sfxPx(q, x - w, yy, l, 1, k > 0.66 ? SLT[1] : SLT[2]); if (w > 1.2) sfxPx(q, x - w * 0.7, yy, Math.max(1, Math.round(w * 1.3)), 1, k > 0.55 ? SLT[2] : SLT[3]); if (w > 2.2 && k < 0.6) sfxPx(q, x - w * 0.35, yy, Math.max(1, Math.round(w * 0.6)), 1, SLT[4]); }
    if (own > 0.1) sfxPx(q, x0 + c * (H * 0.62 + own * 24), y0 - H - lift - 6 * own, 2, 2, SLT[3]);          // (the drop off the end of it)
  }
  // the rim they stand on, in dashes once it goes
  if (f < 0.6) for (let i = 0; i < 150; i++) { const A = i / 150 * TAU, s = Math.sin(A); if ((s > 0.12) !== (e.part === 1) || hash2(i >> 1, 3, 4) < f * 1.7) continue; sfxPx(q, e.x + Math.cos(A) * rx, e.y + s * ry, 2, 2, SLT[1]); sfxPx(q, e.x + Math.cos(A) * rx, e.y + s * ry - 1, 1, 1, SLT[4]); }
};
// one small star is late. It lands on her head
FX_KINDS.sisTink = (q, e, u, dt, t) => { const k = dt / e.at; let x, y, al = 1; if (k < 1) { x = e.x + 16 * (1 - k); y = e.y - 150 * (1 - k * k); } else { const s = dt - e.at; x = e.x - 26 * s / 0.5; y = e.y - 60 * s + 150 * s * s; al = 1 - smooth(clamp((s - 0.4) / 0.3, 0, 1)); } if (al <= 0) return; q.globalAlpha = al; const r = 2 + (Math.floor(t * 12) % 2) + (k >= 1 && k < 1.25 ? 3 : 0); sfxGlow(q, x, y, 12, SFX_G, 0.45 * al); for (let i = -r; i <= r; i++) { sfxPx(q, x + i, y, 1, 1, Math.abs(i) < r ? SLT[4] : SLT[3]); sfxPx(q, x, y + i, 1, 1, Math.abs(i) < r ? SLT[4] : SLT[3]); } if (k < 1) for (let i = 1; i < 7; i++) sfxPx(q, x + i * 0.7, y - i * 3, 1, 2, i < 3 ? SLT[3] : SLT[1]); q.globalAlpha = 1; };
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  sisTwinkle(S, t, o = {}) { (o.up ? [1760, 2349, 3520] : [3520, 2637, 3520]).forEach((f, i) => S.tone(t + i * 0.09, 0.7, { type: 'sine', f0: f, f1: f, gain: 0.022, attack: 0.003 })); },
  sisSplash(S, t) { S.noise(t, 0.8, { filter: 'bandpass', f0: 600, f1: 3400, q: 0.7, gain: 0.24, attack: 0.02 }); S.noise(t + 0.02, 0.35, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.4, attack: 0.002 }); },
  // from very far off: a note that slides up as it gets nearer, and the air
  sisComing(S, t, o = {}) { const d = o.d || 1.3; S.noise(t, d, { filter: 'bandpass', f0: 260, f1: 2600, q: 0.8, gain: 0.34, attack: d * 0.92 }); S.tone(t, d, { type: 'sawtooth', f0: 92, f1: 370, gain: 0.03, attack: d * 0.9 }); S.tone(t, d, { type: 'sine', f0: 587, f1: 1175, gain: 0.03, attack: d * 0.8 }); },
  sisBoom(S, t, o = {}) { const g = [0.3, 0.55, 0.9][o.i || 0]; S.thump(t, { f0: 120 + 20 * (o.i || 0), f1: 36, dur: 0.24 + 0.08 * (o.i || 0), gain: g }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1500, f1: 200, gain: 0.16 * g, attack: 0.004 }); S.tone(t, 0.4, { type: 'sine', f0: [880, 1175, 1480][o.i || 0], f1: [880, 1175, 1480][o.i || 0], gain: 0.03, attack: 0.002 }); },
  sisCrash(S, t) { S.thump(t, { f0: 90, f1: 22, dur: 0.8, gain: 1 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 1800, f1: 90, gain: 0.5, attack: 0.002 }); for (let i = 0; i < 11; i++) { const w = 0.25 + i * 0.07 + 0.03 * (i % 3); S.thump(t + w, { f0: 240 - 9 * i, f1: 90, dur: 0.06, gain: 0.2 * (1 - i / 14) }); S.burst(t + w, { dur: 0.02, f: 900 + 170 * (i % 4), q: 1.2, gain: 0.14 * (1 - i / 14) }); } },
  sisTink(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 3136, f1: 3136, gain: 0.05, attack: 0.001 }); S.tone(t, 0.25, { type: 'sine', f0: 4699, f1: 4699, gain: 0.025, attack: 0.001 }); S.tone(t + 0.1, 0.35, { type: 'sine', f0: 2349, f1: 2349, gain: 0.02, attack: 0.001 }); },
});

// ================================================================ Made You Look
// Her scarf over their head, and a look at them from underneath. Then she isn't there. The cut comes from behind; what the scarf does next is its own idea
SIS_PATH.scarf = a => {
  const { hx, hy } = slHome(a), t0 = a.t0, z = a.blows[0].L; return [[t0 + 0.8, hx, hy, 0], [t0 + 1.12, 30, 3, 0, 'io'], [t0 + 1.62, 29, 3, 0], [t0 + 1.9, 8, 14, 0], [t0 + 2.16, -30, 5, 0], [z - 0.2, -36, 1, 0], [z - 0.14, -36, 1, 0], [z, -10, 3, 6, 'in'], [z + 0.12, 40, 2, 54, 'lin'], [z + 0.42, 104, 1, 92, 'out'], [z + 0.96, hx, hy, 0, 'arc', 26]];
};
SIS_TURN.scarf = (a, T, p) => {
  const t0 = a.t0, z = a.blows[0].L, H = Math.PI / 2, set = (fl, hd) => Object.assign({}, p, { fl, hd }); if (T < t0 + 1.62 || !slWhole(a)) return p; if (T < t0 + 1.88) return set(1, H * slK(T, t0 + 1.62, 0.14) * (T < t0 + 1.76 ? 1 : 0.55 + 0.45 * (1 - slK(T, t0 + 1.76, 0.12)))); if (T < t0 + 2.06) return set(1, H * 0.55); if (T < t0 + 2.16) return set(1, lerp(H * 0.55, H, slK(T, t0 + 2.06, 0.1))); if (T < z + 0.42) return set(0, H * (1 - slK(T, t0 + 2.16, 0.12))); return p;
};
SIS_NIGHT.scarf = (a, t) => { const z = a.blows[0].L, out = slWhole(a) ? z + 2.35 : a.lastL + 0.1; return slK(t, a.t0 + 0.1, 0.5) * 0.55 + (t > a.t0 + 0.92 ? 0.45 : 0) > 0 ? (slK(t, a.t0 + 0.1, 0.5) * 0.6 + 0.4 * slK(t, a.t0 + 0.9, 0.08)) * (slWhole(a) && t > z ? lerp(1, 0.8, slK(t, z + 0.3, 0.6)) : 1) * (1 - slK(t, out, 0.5)) : 0; };
SIS_LIT.scarf = (a, T) => { const z = a.blows[0].L; if (!slWhole(a)) return { len: 0, tip: 0, pool: 0.5 * (1 - slK(T, a.lastL, 0.3)) }; return { len: slK(T, z - 0.3, 0.14) * (1 - slK(T, z + 0.9, 0.3)), tip: 0, pool: 0.55 }; };
SIS_FLOORLIT.scarf = (a, t) => { const z = a.blows[0].L, g = a.target; if (!slWhole(a) || t < z) return null; const b = sisBirdAt(a, t); return { x: b.x, y: lerp(g.y, a.actor.y, clamp((b.x - g.x) / Math.max(1, a.actor.x - g.x), 0, 1)), r: 210, sq: 0.4, k: 0.75 * clamp((t - z) / 0.05, 0, 1) * (1 - slK(t, z + 1.75, 0.4)) }; };
// where the bird is, which way it is going, how big, how far its wings are open. It comes up off them, opens, looks for her, and goes to her hand
function sisBirdAt(a, T) {
  const z = a.blows[0].L, s = T - z, g = a.target, u = a.actor, P0 = { x: g.x, y: g.y - 40 }, P1 = { x: g.x + 2, y: g.y - 98 }, H = { x: u.x - 1, y: u.y - 49 };
  if (s < 0.62) { const k = easeOut(clamp(s / 0.34, 0, 1)); return { x: lerp(P0.x, P1.x, k), y: lerp(P0.y, P1.y, k) + 3 * Math.sin(Math.max(0, s - 0.34) * 9), an: 0, sc: 0.25 + 0.75 * k, open: s < 0.3 ? smooth(clamp(s / 0.2, 0, 1)) : 1, flap: s < 0.3 ? 0.2 : Math.sin((s - 0.3) * 13) * 0.55, s }; }
  if (s < 1.6) { const k = (s - 0.62) / 0.98, e = smooth(k), at = q => { const w = 1 - q, C1 = { x: P1.x - 70, y: P1.y - 66 }, C2 = { x: H.x - 40, y: H.y - 150 }; return { x: w * w * w * P1.x + 3 * w * w * q * C1.x + 3 * w * q * q * C2.x + q * q * q * H.x, y: w * w * w * P1.y + 3 * w * w * q * C1.y + 3 * w * q * q * C2.y + q * q * q * H.y }; }, p = at(e), n = at(Math.min(1, e + 0.02)), o = at(Math.max(0, e - 0.02)), dx = n.x - o.x, dy = n.y - o.y, way = Math.atan2(dx, -dy), b = slK(s, 0.62, 0.16) * (1 - slK(s, 1.42, 0.2)); return { x: p.x, y: p.y, an: way * b, sc: lerp(1, 0.42, e), open: 1, flap: Math.sin((s - 0.3) * 15) * (k < 0.7 ? 0.7 : 0.35), s }; }
  return { x: H.x, y: H.y, an: 0, sc: 0.42, open: 1 - slK(s, 1.6, 0.12) * 0.7, flap: -0.3 * (1 - slK(s, 1.6, 0.12)), s, sat: s > 1.7 };
}
// a bird made of a scarf that is on fire: seen from behind it, head up. an: turned that way. open 1 wings wide .. 0 folded
function sfxBird(q, B, t, al) {
  const S = B.sc * 1.16, ca = Math.cos(B.an), sa = Math.sin(B.an), at = (x, y) => ({ x: B.x + (x * ca - y * sa) * S, y: B.y + (x * sa + y * ca) * S }), up = B.flap, CR = ['#5c0e26', '#c03648', '#ee4458'];
  q.globalAlpha = al;
  // its tail: three ends of a scarf, longer than it is
  for (const m of [-1, 0, 1]) { const P = []; for (let i = 0; i <= 9; i++) { const k = i / 9; P.push(at(m * (2 + 9 * k * (0.5 + 0.5 * B.open)) + Math.sin(t * 8 - k * 5 + m) * 5 * k, 6 + (m ? 34 : 46) * k)); } for (let i = 0; i < 9; i++) { const k = i / 9, w = Math.max(1, (m ? 3 : 4.4) * (1 - k * 0.75) * S * 1.1); sfxLine(q, P[i], P[i + 1], Math.round(w) + 2, SLT[0]); } for (let i = 0; i < 9; i++) { const k = i / 9, w = Math.max(1, (m ? 3 : 4.4) * (1 - k * 0.75) * S * 1.1); sfxLine(q, P[i], P[i + 1], Math.round(w), k < 0.3 ? SLT[2] : k < 0.65 ? CR[2] : CR[1]); } }
  // wings: a bone out and up, and seven feathers off it, the furthest the longest
  const O = B.open; for (const m of [-1, 1]) for (let pass = 0; pass < 2; pass++) for (let i = 6; i >= 0; i--) {
    const k = i / 6, bx = (4 + 40 * k * O), by = -4 - 15 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.08)) * O - up * 26 * k, L = (17 + 21 * k) * (0.6 + 0.4 * O), A = lerp(1.42, 0.16, k * O) + up * 0.55 * k + 0.05 * Math.sin(t * 12 + i), c = Math.cos(A), d = Math.sin(A), n = { x: -d, y: c }, w = (5.4 - k * 1.2), p = (l, o) => at(m * (bx + c * l + n.x * o), by + d * l + n.y * o);
    if (!pass) { sfxPoly(q, [p(-3, -w), p(L * 0.6, -w * 0.8), p(L, w * 0.2), p(L * 0.6, w * 0.8), p(-3, w)], k > 0.6 ? CR[2] : CR[1], SLT[0]); continue; }
    sfxPoly(q, [p(-3, -w * 0.9), p(L * 0.5, -w * 0.6), p(L * 0.8, 0), p(L * 0.5, w * 0.45), p(-3, w * 0.7)], SLT[2]); sfxPoly(q, [p(-3, -w * 0.9), p(L * 0.3, -w * 0.5), p(L * 0.52, -w * 0.1), p(-2, w * 0.4)], SLT[3]);
  }
  // the light along the front of them, the body, the head, a crest like her crown's
  for (const m of [-1, 1]) { let P = null; for (let i = 0; i <= 12; i++) { const k = i / 12, bx = 2 + 44 * k * O, by = -5 - 16 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.08)) * O - up * 26 * k, c = at(m * bx, by); if (P) sfxLine(q, P, c, S > 0.7 ? 2 : 1, SLT[4]); P = c; } }
  sfxPoly(q, [at(-5, -6), at(-3, -13), at(3, -13), at(5, -6), at(3, 6), at(0, 11), at(-3, 6)], SLT[3], SLT[0]); sfxPoly(q, [at(-2, -8), at(2, -8), at(1.4, 3), at(0, 7), at(-1.4, 3)], SLT[4]);
  sfxPoly(q, [at(-3.4, -13), at(-2.6, -19), at(0, -24), at(2.6, -19), at(3.4, -13)], SLT[4], SLT[0]); for (const [x, y] of [[-4, -25], [0, -31], [4, -25]]) sfxPoly(q, [at(x * 0.4 - 1.1, -19), at(x + Math.sin(t * 9 + x) * 0.8, y), at(x * 0.4 + 1.1, -19)], SLT[3], SLT[0]);
  q.globalAlpha = 1;
}
// the same bird sitting: no bigger than her hand
const SL_SMALL = ['.....h.h........', '...h..hh.h......', '....hgwwg.......', '....gwwwwg......', '....gwwkwgoo....', '....gwwwwgo.....', '...ggwwwwg......', '..oggwwwwgg.....', '.roggggwwgg.....', '.roogggwwgo.....', 'rroooggwwgo.....', 'rrrooogggo......', 'rr.rroooo.......', 'rr..r.k.k.......'], SL_SCOL = { h: SLT[3], g: SLT[3], w: SLT[4], o: SLT[2], r: '#ee4458', k: SLT[0] };
function sfxSmall(q, x, y, t, al) {          // x, y: where its feet are
  const cock = Math.sin(t * 2.6) > 0.35 ? 1 : 0, bob = Math.sin(t * 6) > 0.6 ? 1 : 0, X = Math.round(x) - 7, Y = Math.round(y) - 14; q.globalAlpha = al;
  const on = (i, j) => SL_SMALL[j] && SL_SMALL[j][i] && SL_SMALL[j][i] !== '.', at = (i, j) => [X + i + (j < 6 ? cock : 0), Y + j + (j < 12 ? bob : 0)];
  { const P = []; for (let i = 0; i <= 8; i++) P.push({ x: X + 2 - i * 0.5 + Math.sin(t * 5 - i * 0.7) * i * 0.3, y: Y + 12 + i * 2.4 }); for (let i = 0; i < 8; i++) sfxLine(q, P[i], P[i + 1], 4, SLT[0]); for (let i = 0; i < 8; i++) sfxLine(q, P[i], P[i + 1], 2, i < 3 ? '#ee4458' : '#c03648'); }
  for (let j = 0; j < 14; j++) for (let i = 0; i < 16; i++) if (on(i, j)) { const [a, b] = at(i, j); for (const [m, n] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!on(i + m, j + n)) sfxPx(q, a + m, b + n, 1, 1, SLT[0]); }
  for (let j = 0; j < 14; j++) for (let i = 0; i < 16; i++) if (on(i, j)) { const [a, b] = at(i, j); sfxPx(q, a, b, 1, 1, SL_SCOL[SL_SMALL[j][i]]); } q.globalAlpha = 1;
}
FX_KINDS.sisBird = (q, e, u, dt, t) => {
  const a = e.a, T = sisT(a, e.t0 + dt), B = sisBirdAt(a, T), out = slK(B.s, 2.06, 0.1); if (B.s < 0) return; sfxGlow(q, B.x, B.y, 90 * B.sc, SFX_G, 0.16 * (1 - out)); if (out < 1) { if (B.sat) sfxSmall(q, B.x, B.y + 9, t, 1 - out); else sfxBird(q, B, t, 1); }
  // embers off its wings
  for (let i = 0; i < 40; i++) { const h = j => hash2(i, j, 41), d = (B.s * 1.5 + h(1)) % 1, at = B.s - d / 1.5; if (at < 0.05 || at > 1.75) continue; const p = sisBirdAt(a, T - d / 1.5), w = 46 * p.sc * p.open; q.globalAlpha = 1 - d; sfxPx(q, p.x + (h(2) - 0.5) * 2 * w, p.y + 4 + (h(3) - 0.3) * 24 * p.sc + d * 16, h(4) < 0.3 ? 2 : 1, h(4) < 0.3 ? 2 : 1, d < 0.35 ? SLT[3] : d < 0.7 ? SLT[2] : SLT[1]); } q.globalAlpha = 1;
};
// and then it is a scarf again: off her hand, up, round her twice, and in under her chin
FX_KINDS.sisTie = (q, e, u, dt) => {
  const v = e.v, B = { x: e.a.actor.x - 1, y: e.a.actor.y - 46 }, N = { x: v.x - 1, y: v.y - 17 }, k = u * 1.3, at = s => { s = clamp(s, 0, 1); if (s < 0.25) { const j = s / 0.25; return { x: lerp(B.x, N.x - 20, Math.sin(j * Math.PI / 2)), y: lerp(B.y, N.y, 1 - Math.cos(j * Math.PI / 2)) }; } const j = (s - 0.25) / 0.75, A = Math.PI + j * 2 * TAU, R = lerp(20, 6, j); return { x: N.x + Math.cos(A) * R, y: N.y - Math.sin(A) * R * 0.32, back: Math.sin(A) > 0.15 && j > 0.05 }; };
  const P = []; for (let i = 0; i <= 26; i++) P.push(at(k - i * 0.013)); let run = []; const C = ['#5c0e26', '#c03648', '#ee4458', '#ff8e84'], put = () => { if (run.length > 1) sfxCloth(q, run, 5, C); run = []; }; for (const p of P) { if (!!p.back === !!e.behind) run.push(p); else put(); } put();
};
SIS_CAM.scarf = a => { const g = a.target, X = g.x, Y = g.y, u = a.actor, z = a.blows[0].L, t0 = a.t0; return [[t0 + 0.3, 'h', -2, -28, 2.1, 1], [t0 + 0.6, 'h', -6, -30, 2.2, 1], [t0 + 0.92, 'x', X + 26, Y - 40, 1.85, 1], [t0 + 1.25, 'x', X + 14, Y - 40, 2.2, 1], [t0 + 1.6, 'x', X + 14, Y - 40, 2.25, 1], [t0 + 2.2, 'x', X - 12, Y - 42, 2.05, 1], [Math.max(t0 + 2.21, z - 0.3), 'x', X - 14, Y - 40, 2.25, 1], [z - 0.02, 'x', X + 4, Y - 50, 1.6, 1], [z + 0.3, 'x', X + 10, Y - 86, 1.4, 1], [z + 0.62, 'x', X + 12, Y - 92, 1.42, 1], [z + 1.1, 'x', (X + u.x) / 2 + 20, Y - 90, 1.34, 1], [z + 1.6, 'x', u.x - 10, u.y - 40, 2.1, 1], [z + 1.9, 'x', u.x - 4, u.y - 32, 2.6, 1], [z + 2.56, 'x', u.x - 4, u.y - 30, 2.6, 1], [z + 2.9, 'h', 0, -22, 1.2, 0]]; };
SIS_ACT.scarf = ({ V, a, v, g, B, T0, S, on, K, dust, cue, shake, late, lit }) => {
  const z = B[0].L, C = slCB(a); void V;
  if (cue('w', T0 + 0.4)) S('sisCloth', T0 + 0.4); if (cue('w2', T0 + 0.54)) S('sisCloth', T0 + 0.54);
  if (cue('th', T0 + 0.7)) { S('sisCloth', T0 + 0.7, { big: 1 }); K('sisScarf', { x: v.x - 24, y: v.y - 40, t0: T0 + 0.7, life: z - T0 - 0.68 }); }
  if (cue('dk', T0 + 0.9)) S('sisHushed', T0 + 0.9);
  if (cue('rn', T0 + 0.84)) { S('sisGo', T0 + 0.84); dust(v.x + 6, v.y, T0 + 0.84, 1, 6, 8); }
  if (cue('hm', T0 + 1.24)) S('sisHm', T0 + 1.24);
  [1.76, 1.9, 2.04, 2.18].forEach((T, i) => { if (cue('tp' + i, T0 + T)) S('sisStep', T0 + T); });
  if (on(0)) {
    if (cue('ig', z - 0.32)) S('sisLight', z - 0.5);
    if (cue('c', z - 0.04)) { S('sisCut', z - 0.04, { big: 1 }); S('sisRip', z); S('sisBird', z + 0.04); K('sisBird', { t0: z, life: 2.6 }); K('sisSplit', { hitBehind: a.target, x: g.x, y: g.y - 30, t0: z - 0.03, life: 0.5 }); K('sisMotes', { x: C.x, y: C.y - 6, r: 44, n: 40, up: 120, h: 30, lag: 0.4, t0: z + 0.03, life: 1.5 }); shake(z, 5.5, 0.28); lit(C.x, C.y, 150, 0.1, z, 0.5); dust(v.x, v.y, z - 0.04, -1, 7, 10); }
  }
  if (a.done && slWhole(a)) { [0.42, 0.9, 1.3].forEach((T, i) => { if (cue('fl' + i, late + T)) S('sisFlap', late + T); }); if (cue('ln', late + 0.96)) { S('sisLand', late + 0.96); dust(a.actor.x, a.actor.y, late + 0.96, 0, 7, 8); } if (cue('pr', late + 1.62)) { S('sisTink', late + 1.62); } if (cue('wr', late + 2.06)) { S('sisCloth', late + 2.06, { big: 1 }); for (const behind of [true, false]) K('sisTie', { behind, hitBehind: behind ? a.actor : null, t0: late + 2.06, life: 0.42 }); } }
};
// the cut through it: one line, up and across, open at both ends
FX_KINDS.sisSplit = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.06, 0, 1)), f = smooth(clamp((dt - 0.1) / (e.life - 0.1), 0, 1)), L = 150; for (let i = 0; i <= L; i++) { const k = i / L; if (k > g || k < f) continue; const x = e.x - 70 + 140 * k, y = e.y + 44 - 92 * k - 14 * Math.sin(k * Math.PI), w = 8 * Math.pow(Math.sin(Math.PI * clamp(k * 0.94 + 0.03, 0, 1)), 0.8) * (1 - 0.6 * f); if (w < 0.6) continue; sfxPx(q, x, y - w / 2 - 1, 2, Math.ceil(w) + 2, SLT[0]); sfxPx(q, x, y - w / 2, 2, Math.ceil(w), SLT[1]); sfxPx(q, x, y - w / 2, 2, Math.ceil(w * 0.75), SLT[2]); sfxPx(q, x, y - w / 2, 2, Math.ceil(w * 0.45), SLT[3]); if (w > 4) sfxPx(q, x, y - w / 2 + 1, 2, 1, SLT[4]); } };
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  sisHushed(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 1400, f1: 140, gain: 0.26, attack: 0.004 }); S.thump(t, { f0: 90, f1: 40, dur: 0.2, gain: 0.35 }); },
  sisBird(S, t) { S.thump(t, { f0: 160, f1: 40, dur: 0.4, gain: 0.8 }); S.noise(t, 0.9, { filter: 'bandpass', f0: 700, f1: 3000, q: 0.7, gain: 0.26, attack: 0.05 }); for (const [w, f0, f1] of [[0.12, 1760, 2637], [0.3, 2349, 3136], [0.36, 3136, 2349]]) S.tone(t + w, 0.28, { type: 'sine', f0, f1, gain: 0.04, attack: 0.02 }); [587, 880, 1175].forEach((f, i) => S.tone(t + i * 0.05, 1.5, { type: 'sine', f0: f, f1: f, gain: 0.035, attack: 0.01 })); },
  sisFlap(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 900, f1: 260, q: 0.8, gain: 0.26, attack: 0.05 }); },
});

// ================================================================ Full Circle
// Round all of them with the point of the sword on the floor: once to draw it, once more (or twice) to cut. When it closes they are standing on a sun.
// Where she is: sisLapAt (sister-moves.js), because the blows are timed by it
SIS_PATH.circle = a => { const { hx, hy } = slHome(a); return [[a.t0, hx, hy, 0]]; };
const slLapEnd = a => a.t0 + sisLapEnd(a);
SIS_AT.circle = (a, T) => { const E = slLapEnd(a), P = sisLapAt(a, Math.min(T, E)), u = a.actor, k = 1 - Math.pow(1 - clamp((T - E) / 0.7, 0, 1), 2.6); return { x: lerp(P.x, u.x, k), y: lerp(P.y, u.y, k), up: 0 }; };
SIS_TURN.circle = (a, T, p) => {          // (she faces the way she goes. Going right she is mirrored whole; it turns over where she is seen from the front or the back, so nothing jumps)
  const E = slLapEnd(a), t = clamp(T, a.t0 + 0.2, E - 0.04), P = sisLapAt(a, t), Q = sisLapAt(a, t + 0.03), dx = Q.x - P.x, dy = (Q.y - P.y) * 1.5, h = Math.atan2(dy, Math.abs(dx)), e = clamp((T - E + 0.04) / 0.34, 0, 1), way = dx > 0 ? 0 : 1; if (T < a.t0 + 0.2) return p;
  if (e <= 0) return Object.assign({}, p, { fl: way, hd: h * slK(T, a.t0 + 0.24, 0.16) }); const from = way ? h : Math.PI - h; return Object.assign({}, p, { fl: 1, hd: from * (1 - smooth(e)) });
};
SIS_NIGHT.circle = (a, t) => { const E = slLapEnd(a), out = slWhole(a) ? E + 1.06 + (a.done ? a.tailLate || 0 : 0) : a.lastL + 0.1; return slK(t, a.t0 + 0.05, 0.5) * (1 - slK(t, out, 0.22)); };
SIS_LIT.circle = (a, T) => { const E = slLapEnd(a); return { len: slK(T, a.t0 + 0.16, 0.16) * (1 - (slWhole(a) ? slK(T, E + 1.04, 0.1) : slK(T, a.lastL, 0.3))), tip: 0 }; };
SIS_FLOORLIT.circle = (a, t) => { const E = slLapEnd(a), L = sisLapPts(a), S0 = a.t0 + 0.6, k = slWhole(a) ? (t < E ? 0.42 * slK(t, S0, 1.2) : (0.5 + 0.5 * Math.exp(-(t - E) * 4)) * (1 - slK(t, E + 1.04 + (a.done ? a.tailLate || 0 : 0), 0.14))) : 0; return k > 0 ? { x: L.cx, y: L.cy, r: 300, sq: 0.6, k } : null; };
SIS_CAM.circle = a => { const L = sisLapPts(a), E = slLapEnd(a), t0 = a.t0; return [[t0 + 0.2, 'h', -10, -22, 1.8, 1], [t0 + 0.6, 'x', L.cx + 16, L.cy - 34, 1.5, 1], [(t0 + E) / 2, 'x', L.cx + 8, L.cy - 46, 1.5, 1], [E - 0.1, 'x', L.cx, L.cy - 40, 1.6, 1], [E + 0.12, 'x', L.cx + 22, L.cy - 48, 1.26, 1], [E + 0.62, 'x', L.cx + 58, L.cy - 50, 1.22, 1], [E + 0.98, 'x', a.actor.x - 60, a.actor.y - 26, 1.6, 1], [E + 1.3, 'h', -10, -24, 2.3, 1], [E + 2.0, 'h', -8, -24, 2.5, 1], [E + 2.5, 'h', 0, -20, 1.2, 0]]; };
SIS_ACT.circle = ({ V, a, t, v, B, T0, S, on, K, dust, cue, shake, late, lit }) => {
  const L = sisLapPts(a), dl = a.done ? late - a.lastL : 0, E = slLapEnd(a) + dl; void V;
  if (cue('go', T0 + 0.24)) { S('sisLight', T0 + 0.1); S('sisGo', T0 + 0.24); S('sisLap', T0 + 0.5, { d: E - T0 - 0.5 }); dust(v.x + 6, v.y, T0 + 0.24, 1, 8, 10); K('sisWake', { floor: true, x0: a.actor.x, x1: L.cx + L.rx, y: a.actor.y + 1, t0: T0 + 0.28, life: 0.6 }); for (const part of [0, 1]) K('sisWall', { part, floor: part === 0, t0: T0 + 0.5, life: E - T0 + 3 }); }
  for (let i = 0; i < 40; i++) { const T = T0 + 0.6 + i * 0.09; if (T < E && cue('gr' + i, T)) dust(v.x, v.y, T, 0, 2, 5); }
  B.forEach((b, i) => { if (on(i) && cue('c' + i, b.L - 0.06)) { const q = b.tgt; S('sisCut', b.L - 0.06, { i }); K('sisSwipe', { hitBehind: q, x: q.x, y: q.y - 24, up: Math.sign(v.x - q.x) || 1, t0: b.L - 0.03, life: 0.42 }); lit(q.x, q.y - 24, 70, 0.1, b.L, 0.3); shake(b.L, 3, 0.16); K('sisMotes', { x: q.x, y: q.y, r: 18, n: 12, up: 70, h: 20, t0: b.L, life: 0.9 }); } });
  if (!slWhole(a)) return;
  if (cue('cl', E)) { S('sisSun', E, { huge: 1 }); K('sisFloorSun', { floor: true, x: L.cx, y: L.cy, t0: E - 0.02, life: 3 }); K('sisMotes', { x: L.cx, y: L.cy + 6, r: L.rx, n: 110, up: 170, h: 30, lag: 0.7, t0: E, life: 2.0 }); shake(E, 7, 0.34); }
  if (cue('sk', E - 0.02)) S('sisSkid', E - 0.02); for (let i = 0; i < 8; i++) if (cue('sd' + i, E + i * 0.05)) dust(v.x - 6, v.y, E + i * 0.05, -1, 3, 9 - i * 0.7);
  if (a.done) {
    if (cue('ck', E + 1.04)) { S('sisClick', E + 1.04); S('sisOut', E + 1.06); K('sisGlint', { x: v.x - 13, y: v.y - 1, r: 11, t0: E + 1.04, life: 0.3 }); K('sisLeft', { x: v.x - 20, y: v.y + 3, till: 0.92, t0: E + 1.1, life: 1.9 }); }
    if (cue('st', E + 2.02)) { S('sisStep', E + 2.02); S('sisPuff', E + 2.02); }
  }
};
// the fire: one wall of it along the way she has been, higher each time she comes round. part 0 is behind them, part 1 in front and low
FX_KINDS.sisWall = (q, e, u, dt, t) => {
  const a = e.a, T = sisT(a, e.t0 + dt), E = slLapEnd(a), L = sisLapPts(a), whole = slWhole(a), end = whole ? E + 1.04 : a.lastL + 0.05, gone = clamp((T - end) / 0.26, 0, 1), front = e.part === 1, N = 260, Am = sisLapAng(a, Math.min(T, E)); if (gone >= 1) return;
  if (!e.pts) { e.pts = []; for (let i = 0; i < N; i++) { const A = i / N * TAU, s = Math.sin(A); if ((s > 0.1) === front) e.pts.push({ A, x: L.cx + Math.cos(A) * L.rx, y: L.cy + s * L.ry, s, i }); } e.pts.sort((p, r) => p.y - r.y); }
  const surge = T > E ? Math.exp(-(T - E) * 2.6) * clamp((T - E) / 0.07, 0, 1) : 0, cell = Math.floor(t * 24) / 24;
  for (const p of e.pts) {
    const laps = Math.floor((Am - p.A) / TAU) + 1; if (Am < p.A) continue; const since = (Am - p.A) % TAU, fresh = Math.exp(-since * 2.2), all = laps + (T > E ? 1 : 0), x01 = p.A * L.rx, n1 = Math.sin(x01 * 0.21 + cell * 9) + Math.sin(x01 * 0.37 - cell * 13 + 2) * 0.7 + Math.sin(x01 * 0.83 + cell * 21) * 0.45, n = clamp(0.5 + n1 * 0.24, 0.05, 1), lick = Math.pow(n, 1.5);
    let h = (front ? 5 + 2.5 * Math.min(all, 3) : 8 + 9 * Math.min(all, 3)) * (0.35 + 1.05 * lick) * (1 + 0.8 * fresh) * (1 + (front ? 0.7 : 1.7) * surge) * Math.pow(1 - gone, 1.4); if (since < 0.12 && laps === 1) h *= since / 0.12; if (h < 1) continue;
    const lean = Math.sin(x01 * 0.11 + cell * 6) * 2.5, S = [[1, SLT[1]], [0.8, SLT[2]], [0.52, SLT[3]], [0.2, SLT[4]]]; let top = null;
    for (let k = 0; k < S.length; k++) { const hh = h * S[k][0] * (k === 3 ? clamp(h / 26, 0.3, 1) : 1); if (hh < 1) continue; for (let y = 0; y < hh; y += 3) { const f = y / h; sfxPx(q, p.x + lean * f * f, p.y - y - Math.min(3, hh - y), 2, Math.ceil(Math.min(3, hh - y)), S[k][1]); } if (top == null) top = hh; }
    if (n > 0.86 && hash2(p.i, Math.floor(t * 12), 5) < 0.25) sfxPx(q, p.x + lean, p.y - h - 3 - 14 * ((t * 12) % 1), 1, 2, SLT[3]);
  }
};
// they are standing on it: the sun off an old card, laid on the floor
FX_KINDS.sisFloorSun = (q, e, u, dt, t) => { const a = e.a, L = sisLapPts(a), T = e.t0 + dt, dl = a.done ? a.tailLate || 0 : 0, f = clamp((T - slLapEnd(a) - 1.04 - dl) / 0.42, 0, 1); if (f >= 1) return; const g = dt < 0.12 ? 1.08 * easeOut(dt / 0.12) : 1 + 0.08 * Math.max(0, 1 - (dt - 0.12) / 0.12); slSun(q, { x: L.cx, y: L.cy }, { R: L.rx, long: 104 * (0.3 + 0.7 * g), short: 54 * (0.3 + 0.7 * g), W: 11, rim: 4, n: 20, g: 1, f, turn: dt * 0.3, B: [1, 0, 0, L.ry / L.rx] }, t); };
// a cut in passing
FX_KINDS.sisSwipe = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.06, 0, 1)), f = smooth(clamp((dt - 0.08) / (e.life - 0.08), 0, 1)), L = 104; for (let i = 0; i <= L; i++) { const k = i / L; if (k > g || k < f) continue; const x = e.x - e.up * (52 - 104 * k), y = e.y + 12 - 22 * k - 9 * Math.sin(k * Math.PI), w = 7 * Math.pow(Math.sin(Math.PI * clamp(k * 0.94 + 0.03, 0, 1)), 0.8) * (1 - 0.6 * f); if (w < 0.6) continue; sfxPx(q, x, y - w / 2 - 1, 1, Math.ceil(w) + 2, SLT[0]); sfxPx(q, x, y - w / 2, 1, Math.ceil(w), SLT[1]); sfxPx(q, x, y - w / 2, 1, Math.ceil(w * 0.75), SLT[2]); sfxPx(q, x, y - w / 2, 1, Math.ceil(w * 0.45), SLT[3]); if (w > 4) sfxPx(q, x, y - w / 2 + 1, 1, 1, SLT[4]); } };
// one bit of it that did not go out. She has seen it
FX_KINDS.sisLeft = (q, e, u, dt, t) => { if (dt < e.till) { slFlame(q, e.x, e.y, 9 * Math.min(1, dt / 0.1) * (1 + 0.12 * Math.sin(t * 9)), t, 0); return; } const s = dt - e.till; for (let i = 0; i < 26; i++) { const k = i / 26, y = -k * 26 * easeOut(Math.min(1, s / 0.6)), x = Math.sin(k * 7 - s * 5) * (1 + 4 * k); if (hash2(i, 2, 9) < s * 1.3 - 0.2) continue; q.globalAlpha = 0.7 * clamp(1 - s, 0, 1) * (1 - k * 0.4); sfxPx(q, e.x + x, e.y + y, k > 0.5 ? 2 : 1, 1, k < 0.3 ? '#f0d8e8' : '#a890c8'); } q.globalAlpha = 1; };
if (typeof FX_FLOOR !== 'undefined') { FX_FLOOR.add('sisFloorSun'); FX_FLOOR.add('sisLeft'); }
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  sisOut(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 2200, f1: 160, gain: 0.34, attack: 0.003 }); S.tone(t, 0.4, { type: 'sine', f0: 587, f1: 196, gain: 0.05, attack: 0.004 }); },
});

// ================================================================ Up
// Under the guard and up, taking them with her: round and round them as they go, and what her sword leaves is a coil of light with them inside it.
// Among the stars she stops, and thinks about it. Then down it all comes, and she takes the stairs
SIS_PATH.up = a => {
  const { hx, hy } = slHome(a), t0 = a.t0, [b, c, z] = a.blows.map(q => q.L), S = z + 0.62; return [[t0 + 0.2, hx, hy, 0], [t0 + 0.62, 112, 3, 0, 'in'], [t0 + 0.92, 29, 3, 0, 'out'], [b - 0.12, 26, 3, 0], [b, 24, 2, 4, 'in'], [c, -26, 2, 78], [c + 0.44, 26, 2, 190], [c + 0.6, 32, 2, 194, 'out'], [z - 0.14, 33, 2, 197], [z, 21, 2, 116, 'in'], [z + 0.05, 20, 2, 112, 'lin'], [z + 0.34, 36, 2, 146, 'out'], [S, 40, 2, 149],
    [S + 0.22, 74, 2, 122, 'arc', 13], [S + 0.42, 110, 1, 92, 'arc', 12], [S + 0.62, 146, 1, 62, 'arc', 12], [S + 0.82, 182, hy, 32, 'arc', 12], [S + 1.06, hx, hy, 0, 'arc', 16]];
};
// (round them as she rises: from the right behind them to the left, and on; then the same again higher up)
const slCoilAng = (a, T) => { const [b, c] = a.blows.map(q => q.L); if (T < c - 0.08) return -540 * easeOut(clamp((T - b) / (c - 0.08 - b), 0, 1)); return -180 - 540 * easeOut(clamp((T - c) / 0.44, 0, 1)); };
SIS_AT.up = (a, T) => { const [b, c, z] = a.blows.map(q => q.L); void z; if (!slWhole(a) || T <= b || T >= c + 0.44) return null; const A = slCoilAng(a, T) * D2R, g = a.target, k = clamp((T - b) / (c - 0.08 - b), 0, 1), up = T < c ? 4 + 92 * easeOut(clamp(k * 1.5, 0, 1)) - 22 * smooth(clamp((k - 0.55) / 0.45, 0, 1)) : 74 + 116 * easeOut(clamp((T - c) / 0.44, 0, 1)), R = T < c ? lerp(24, 27, k) : 27; return { x: g.x + Math.cos(A) * R, y: g.y + 1 + Math.sin(A) * 9, up }; };
SIS_TURN.up = (a, T, p) => {
  const [b, c, z] = a.blows.map(q => q.L), H = Math.PI / 2, set = (fl, hd) => Object.assign({}, p, { fl, hd }); if (!slWhole(a) || T <= b) return p;
  if (T < b + 0.07) return set(1, -H * (T - b) / 0.07); if (T < c - 0.08) return set(0, slCoilAng(a, T) * D2R - H); if (T < c) return set(0, H * (1 - (T - c + 0.08) / 0.08)); if (T < c + 0.06) return set(0, H * (T - c) / 0.06 - TAU); if (T < c + 0.44) return set(0, slCoilAng(a, T) * D2R - H + TAU); if (T < c + 0.6) return set(1, -H * (1 - slK(T, c + 0.44, 0.16)));
  const S = z + 0.62; if (T < S - 0.12) return p; if (T < S + 0.02) return set(1, H * slK(T, S - 0.12, 0.14)); if (T < S + 1.06) return set(0, H * (1 - slK(T, S + 0.02, 0.14)) * 1); const k = (T - S - 1.06) / 0.26; return k < 0.5 ? set(0, H * smooth(k / 0.5)) : k < 1 ? set(1, H * (1 - smooth((k - 0.5) / 0.5))) : p;
};
SIS_NIGHT.up = (a, t) => { const z = a.blows[2] ? a.blows[2].L : a.lastL, out = slWhole(a) ? z + 1.5 : a.lastL + 0.1; return slK(t, a.t0 + 0.1, 0.6) * (1 - slK(t, out, 0.6)); };
SIS_LIT.up = (a, T) => { const z = a.blows[2] && a.blows[2].L; if (!slWhole(a)) return { len: 1 - slK(T, a.lastL, 0.3), tip: 0 }; return { len: slK(T, a.t0 + 0.3, 0.16) * (1 - slK(T, z + 0.18, 0.2)), tip: 0, pool: 0.5, still: (T > a.blows[0].L + 0.12 && T < a.blows[1].L - 0.1) || (T > a.blows[1].L + 0.1 && T < z - 0.2) }; };
SIS_FLOORLIT.up = (a, t) => { const [b, , z] = a.blows.map(q => q.L), g = a.target; if (!slWhole(a) || t < b) return null; const k = t < z + 0.16 ? 0.5 * slK(t, b, 0.1) : 1.0 * Math.pow(1 - clamp((t - z - 0.16) / 1.0, 0, 1), 1.4); return k > 0 ? { x: g.x, y: g.y, r: t < z + 0.16 ? 190 : 320, sq: 0.42, k } : null; };
SIS_CAM.up = a => { const g = a.target, X = g.x, Y = g.y, [b, c, z] = a.blows.map(q => q.L), S = z + 0.62; return [[a.t0 + 0.2, 'h', -12, -22, 1.7, 1], [b - 0.3, 'x', X + 16, Y - 24, 1.9, 1], [b, 'x', X + 4, Y - 32, 1.7, 1], [b + 0.36, 'x', X, Y - 76, 1.6, 1], [c, 'x', X - 2, Y - 88, 1.7, 1], [c + 0.4, 'x', X + 2, Y - 142, 1.55, 1], [c + 0.62, 'x', X + 12, Y - 160, 1.9, 1], [Math.max(c + 0.63, z - 0.2), 'x', X + 16, Y - 162, 2.2, 1], [z, 'x', X + 10, Y - 122, 1.7, 1], [z + 0.2, 'x', X + 4, Y - 58, 1.4, 1], [z + 0.5, 'x', X + 20, Y - 84, 1.42, 1], [S + 0.2, 'h', -14, -14, 1.7, 1], [S + 0.8, 'h', -20, -14, 1.7, 1], [S + 1.2, 'h', -10, -24, 2.0, 1], [S + 1.7, 'h', -8, -24, 2.2, 1], [S + 2.2, 'h', 0, -20, 1.2, 0]]; };
SIS_ACT.up = ({ a, v, g, B, T0, S, on, K, dust, cue, shake, late, lit }) => {
  const b = B[0].L, c = B[1] && B[1].L, z = B[2] && B[2].L;
  if (cue('go', T0 + 0.22)) { S('sisLight', T0 + 0.12); S('sisGo', T0 + 0.22); dust(v.x + 6, v.y, T0 + 0.22, 1, 8, 10); K('sisWake', { floor: true, x0: a.actor.x - 10, x1: g.x + 34, y: g.y + 3, t0: T0 + 0.3, life: 0.7 }); }
  for (let i = 0; i < 7; i++) if (cue('sl' + i, T0 + 0.62 + i * 0.045)) dust(v.x + 6, v.y, T0 + 0.62 + i * 0.045, 1, 3, 7); if (cue('sk', T0 + 0.62)) S('sisSkid', T0 + 0.62, { short: 1 });
  if (on(0) && cue('u', b - 0.03)) { S('sisCut', b - 0.03, { i: 1 }); S('sisLeap', b); S('sisCoil', b); for (const part of [0, 1]) K('sisCoil', { part, hitBehind: part ? null : a.target, t0: b, life: 9 }); shake(b, 4.5, 0.22); dust(g.x + 12, g.y, b, 1, 7, 11); dust(g.x - 12, g.y, b, -1, 7, 11); lit(g.x, g.y - 30, 110, 0.1, b, 0.4); }
  if (on(1) && cue('m', c - 0.05)) { S('sisCut', c - 0.05, { i: 2 }); S('sisCoil', c, { i: 1 }); shake(c, 4, 0.2); K('sisMotes', { x: g.x, y: g.y - 84, r: 34, n: 20, up: 60, h: 30, t0: c, life: 0.9 }); }
  if (z && on(2)) {
    if (cue('gl', z - 0.36)) { S('sisTwinkle', z - 0.36, { up: 1 }); K('sisGlint', { at: () => { const e = slNow(v, a, View.dispTime(a, View.F.t)); return e.e; }, r: 12, t0: z - 0.36, life: 0.26 }); }
    if (cue('d', z - 0.06)) { S('sisDive', z - 0.12); S('sisCut', z - 0.05, { i: 3, big: 1 }); K('sisFell', { hitBehind: a.target, x: g.x + 1, y: g.y, t0: z - 0.03, life: 0.75 }); shake(z, 4, 0.16); }
    if (cue('fl', z + 0.2)) { S('sisSun', z + 0.2, { low: 1 }); S('sisLand', z + 0.2, { big: 1 }); dust(g.x + 12, g.y, z + 0.2, 1, 9, 14); dust(g.x - 12, g.y, z + 0.2, -1, 9, 14); shake(z + 0.2, 7.5, 0.34); K('sisMotes', { x: g.x, y: g.y, r: 70, n: 60, up: 120, h: 14, lag: 0.4, t0: z + 0.2, life: 1.5 }); K('sisLow', { floor: true, x: g.x, y: g.y + 1, t0: z + 0.19, life: 0.8 }); }
    if (a.done && slWhole(a)) { const s = late + 0.62; [0.22, 0.42, 0.62, 0.82].forEach((T, i) => { if (cue('s' + i, s + T)) { S('sisHop', s + T, { i }); S('sisStair', s + T, { i }); const P = sisPathAt(a, s + T); K('sisPrint', { x: P.x + 1, y: P.y - P.up + 2, k: 1.9, t0: s + T - 0.02, life: 0.95 }); } }); if (cue('ln', s + 1.06)) { S('sisLand', s + 1.06); dust(a.actor.x, a.actor.y, s + 1.06, 0, 7, 8); K('sisPrint', { floor: true, x: a.actor.x, y: a.actor.y + 1, k: 1.6, t0: s + 1.05, life: 0.9 }); } }
  }
};
// the coil: a ribbon of flame along the way she has been round them. It is older and redder further down, and when she cuts it down it goes down like a spring
FX_KINDS.sisCoil = (q, e, u, dt, t) => {
  const a = e.a, T = View.dispTime(a, e.t0 + dt), B = a.blows, whole = slWhole(a), b = B[0].L, c = B[1] ? B[1].L : 1e9, z = B[2] ? B[2].L : 1e9, end = whole ? z : a.lastL, f = clamp((T - end - 0.16) / 0.3, 0, 1), sq = whole ? 1 - 0.93 * Math.pow(clamp((T - z) / 0.19, 0, 1), 1.6) : 1, g = a.target; if (f >= 1) { e.life = Math.min(e.life, dt); return; }
  if (!e.pts) { e.pts = []; const n = 760; for (let i = 0; i <= n; i++) { const s = i / n, A = (-1260) * s * D2R, sn = Math.sin(A); if ((sn > 0) === (e.part === 1)) e.pts.push({ i, s, c: Math.cos(A), sn, h: 6 + 178 * Math.pow(s, 0.92) }); } }
  const top = T < c ? 0.5 * easeOut(clamp((T - b) / 0.42, 0, 1)) : 0.5 + 0.5 * easeOut(clamp((T - c) / 0.42, 0, 1)), wide = 1 + (1 - sq) * 0.9 + f * 0.8, front = e.part === 1;
  for (const p of e.pts) {
    if (p.s > top) break; const age = top - p.s, R = (35 + 5 * Math.sin(p.s * 9 + 1)) * wide, x = g.x + p.c * R, y = g.y - p.h * sq + p.sn * 11 * wide, w = (front ? 2.6 : 5.2) * (0.75 + 0.25 * Math.abs(p.sn)) * (1 - age * 0.45) * (1 - f) * (0.82 + 0.18 * Math.sin(p.s * 70 - t * 16)) * Math.min(1, age * 22 + 0.25); if (w < 0.4) continue;
    // (lit along its top, dark under it, redder the older it is)
    const v = age * 0.8 + f * 0.6, n = Math.max(1, Math.round(w * 2)), Y = y - w; sfxPx(q, x - 1, Y - 1, 2, n + 2, SLT[0]); sfxPx(q, x - 1, Y, 2, n, v < 0.5 ? SLT[2] : SLT[1]); if (n > 1) sfxPx(q, x - 1, Y, 2, Math.max(1, Math.round(n * 0.62)), v < 0.36 ? SLT[3] : v < 0.8 ? SLT[2] : SLT[1]); if (n > 3 && v < 0.62) sfxPx(q, x - 1, Y, 2, Math.max(1, Math.round(n * 0.25)), v < 0.3 ? SLT[4] : SLT[3]);
    if (p.i % 17 === 0) { const H = (4 + 8 * hash2(p.i, 2, 7)) * (0.5 + 0.5 * Math.sin(t * 11 + p.i)) * (1 - f) * (front ? 0.5 : 1); for (let k = 0; k < H; k++) sfxPx(q, x + Math.sin(t * 9 + p.i + k * 0.4) * k * 0.2, Y - 1 - k, k / H < 0.4 ? 2 : 1, 1, k / H > 0.5 ? SLT[1] : SLT[2]); }
  }
};
// the way down: one line out of the sky
FX_KINDS.sisFell = (q, e, u, dt, t) => { const g = Math.pow(clamp(dt / 0.2, 0, 1), 1.4), f = clamp((dt - 0.24) / (e.life - 0.24), 0, 1), y0 = e.y - 205, y1 = lerp(e.y - 120, e.y, g); for (let y = Math.round(lerp(y0, e.y, f * f)); y < y1; y++) { const k = (y - y0) / 205, w = (1 + 9 * Math.pow(k, 1.3)) * (1 - f * 0.85) * (0.86 + 0.14 * Math.sin(y * 0.17 - t * 30)); if (w < 0.5) continue; const l = m => Math.max(1, Math.round(w * 2 * m)), x = e.x + Math.sin(y * 0.04 + 1) * 2; sfxPx(q, x - w - 1, y, l(1) + 2, 1, SLT[0]); sfxPx(q, x - w, y, l(1), 1, k < 0.4 ? SLT[1] : SLT[2]); if (w > 1.6) sfxPx(q, x - w * 0.7, y, l(0.7), 1, k < 0.4 ? SLT[2] : SLT[3]); if (w > 3) sfxPx(q, x - w * 0.35, y, l(0.35), 1, SLT[4]); } };
// and what the coil does when it has nowhere left to go: flat out along the floor, in sails
FX_KINDS.sisLow = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.14, 0, 1)), f = clamp((dt - 0.24) / (e.life - 0.24), 0, 1), C = { x: e.x, y: e.y }; for (let i = 0; i < 9; i++) { const own = clamp(f * 1.3 - hash2(i, 4, 8) * 0.3, 0, 1); if (own < 1) slRay(q, C, i / 9 * TAU - dt * 1.4, 20 * g + own * own * 50, (104 - 14 * own) * g + own * own * 44, 10 * (1 - own) * g, 0, 0, i, 0, { bend: 0.9, belly: true, sq: 0.36 }); } };
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('sisLow');
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // round and round and up: the chord climbing as it turns
  sisCoil(S, t, o = {}) { const m = o.i ? 1.5 : 1; S.noise(t, 0.6, { filter: 'bandpass', f0: 500 * m, f1: 3000 * m, q: 1.1, gain: 0.24, attack: 0.1 }); [587, 740, 880, 1175, 1480].forEach((f, i) => S.tone(t + i * 0.06, 0.5, { type: 'triangle', f0: f * m, f1: f * m, gain: 0.03, attack: 0.004 })); },
  sisStair(S, t, o = {}) { const f = [1760, 1480, 1175, 880][o.i || 0]; S.tone(t, 0.6, { type: 'sine', f0: f, f1: f, gain: 0.05, attack: 0.001 }); S.tone(t, 0.3, { type: 'sine', f0: f * 2.01, f1: f * 2, gain: 0.02, attack: 0.001 }); },
});

// (the game puts a step and a puff of dust at every key of a move's way in, where a monster that walks straight over would be. She doesn't go like that)
ART.sister.stride = true;
