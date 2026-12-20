'use strict';
// THE MAGISTRATE's effects (plan 56, step 15). Stone and chain: grey dust and chips, a cracked floor, letters that glow old gold.
// The law hung over the stage, the chain out of his sleeve, his tablets swinging down, the trail behind the maul's head, his walk,
// the book on the floor, and what the menu says about the law. The rules are in magistrate-moves.js, the body in magistrate.js.

// ---------------------------------------------------------------- small drawings kept as sprites
const MJ_SPR = {};
function mjSpr(key, fn) { if (!MJ_SPR[key]) { castRamps(MJ); const st = {}; prBegin(-60, -60, 60, 60); fn(MJ.R); sprKeep(st, true, null, '#ffe6c8'); MJ_SPR[key] = st; } return MJ_SPR[key]; }
const mjSlabSpr = (tilt, lit) => { const a = Math.round(tilt / 3) * 3; return mjSpr('slab' + a + (lit ? 'L' : ''), R => mjTabletAt({ x: 0, y: 0 }, 15, 25, a, R, lit, 11)); };
const MJ_LW = 34, MJ_LH = 44;          // (the law's tablet, hung over the stage)
// half: 0 whole · -1 the left piece · 1 the right piece, after it has cracked
const mjLawSpr = (id, lit, half = 0) => mjSpr(['law', id, lit, half].join(), R => {
  const w = MJ_LW / 2, h = MJ_LH / 2, split = [[2, -h], [-3, -h * 0.5], [3, -1], [-2, h * 0.45], [2, h]].map(q => ({ x: q[0], y: q[1] })), L = [{ x: -w, y: -h + 7 }, { x: -w + 6, y: -h }], Rr = [{ x: w - 6, y: -h }, { x: w, y: -h + 7 }];
  const wr = /^w:/.test(id), ST = wr ? R.writ : R.stone, sign = wr ? 'mjWrit_' + id.slice(2) : mjIcon(id), litA = wr ? '#e8603a' : R.gold.h, litB = wr ? '#a83420' : R.gold.l;
  prPart(); prPoly(half < 0 ? L.concat(split, [{ x: -w + 1, y: h }, { x: -w, y: h - 2 }]) : half > 0 ? split.slice().reverse().concat([]).reverse().slice(0).concat([{ x: w - 3, y: h }, { x: w, y: h - 3 }], Rr.slice().reverse()) : L.concat(Rr, [{ x: w, y: h - 3 }, { x: w - 3, y: h }, { x: -w + 1, y: h }, { x: -w, y: h - 2 }]), ST, 0.4);
  const mine = x => !half || (half < 0 ? x < -2 : x > 2), dot = (x, y, c) => { if (mine(x)) prDot({ x, y }, typeof c === 'string' ? packRGB(...hexRGB(c)) : c); };
  for (let x = -w + 7; x < w - 6; x++) dot(x, -h + 1, ST.h); for (let y = -h + 8; y < h - 2; y++) dot(-w + 1, y, ST.h);
  // a square cut in it with the law's own sign, and the words under it
  for (let y = -18; y <= -1; y++) for (let x = -9; x <= 8; x++) dot(x, y + 1, y === -18 || x === -9 ? ST.d : wr ? '#33201a' : '#3a3634');
  const A = STATUS_ART[sign]; if (A) A.rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.') return; const col = lit ? A.pal[c] : ST.d; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) dot(-7 + i * 2 + dx, -15 + j * 2 + dy, col); }));
  if (id !== 'blank') for (let r = 0; r < 5; r++) { let x = -12; while (x < 11) { const n = 1 + Math.floor(hash2(r, x + 40, 7) * 4); for (let j = 0; j < n && x + j < 12; j++) dot(x + j, 4 + r * 3, lit ? (hash2(r, x + j, 9) < 0.35 ? litB : litA) : ST.d); x += n + 2; } }
});
const mjLink = (q, x, y, i, a = 1) => { mjPx(q, x, y, i % 2 ? '#a2aab8' : '#59606e', a); mjPx(q, x, y + 1, '#1a1c24', a); };
// a chain from A to B, hanging by sag in the middle; only the part up to k of the way is out
function mjChainQ(q, A, B, sag = 0, k = 1, al = 1) {
  const L = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(2, Math.round((L + Math.abs(sag)) / 2));
  for (let i = 0; i <= n * k; i++) { const u = i / n, x = lerp(A.x, B.x, u), y = lerp(A.y, B.y, u) + sag * 4 * u * (1 - u); mjLink(q, x, y, i, al); if (i % 2 === 0) mjPx(q, x, y - 1, '#7c8494', al); else mjPx(q, x + 1, y, '#59606e', al); }
  q.globalAlpha = 1;
}
// the loop of it round somebody's middle: the near half (or the far half) of two turns
function mjLoop(q, v, t, near, al = 1) {
  for (const [y, r] of [[-21, 7], [-16, 7.5]]) for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12) + (near ? 0 : Math.PI); mjLink(q, v.x + Math.cos(a) * r, v.y + (v.lift || 0) + y + Math.sin(a) * 2.2, i, al); } q.globalAlpha = 1;
}

// ---------------------------------------------------------------- the law over the stage
// several hang side by side (F.mjLaws, then what the party wrote, F.mjWrits), and slide along to make room
const mjSlotX = (i, n) => MJ_LAWX - (n > 2 ? 14 : 0) + Math.round((i - (n - 1) / 2) * (n > 3 ? 46 : n > 2 ? 54 : 48));          // (three or more sit further over: the bench is on his side)
function mjRowOf(F) { return (F.mjLaws || []).concat(F.mjWrits || []); }
function mjPlaces(F, t) {
  const R = mjRowOf(F), n = R.length;
  R.forEach((L, i) => { const X = mjSlotX(i, n); if (L.x == null || t < L.t0 + 0.26) L.x = X; else { const d = clamp(t - (L.xt == null ? t : L.xt), 0, 0.1); L.x += (X - L.x) * Math.min(1, d * 7); if (Math.abs(X - L.x) < 0.5) L.x = X; } L.xt = t; }); return R;
}
// the box round the first law, in UI pixels (js/coach.js points at it)
function mjLawBox(F) { const h = F.mjHang && F.mjHang[0]; if (!h || !h.lit) return null; const a = View.toUI(h.x - 17, h.y - MJ_LH / 2 - 4), b = View.toUI(h.x + 17, h.y + MJ_LH / 2 + 4); return [Math.round(a.x), Math.round(a.y), Math.round(b.x - a.x), Math.round(b.y - a.y)]; }
const MJ_LAWX = 342, MJ_LAWY = 206;          // (between the two sides, under the bars at the top whatever the camera does)
function mjLawDraw(q, F, t, gone) {
  const R = mjPlaces(F, t), chains = (x, y, al = 1) => { for (const s of [-1, 1]) mjChainQ(q, { x: x + s * 10, y: -8 + (Math.round(y) & 1) }, { x: x + s * 10, y: y - MJ_LH / 2 }, 0, 1, al); };
  for (const O of F.mjOlds || []) {
    const X = O.x == null ? MJ_LAWX : O.x;
    const d = t - O.t1, s = O.cracked ? 1 : 0;
    if (s && d < 1.9) {          // (cracked: it holds a moment, comes apart, and both halves drop)
      const f = Math.max(0, d - 1), sh = d < 0.34 ? Math.round(Math.sin(d * 90) * 1.4) : 0, y = MJ_LAWY + 0.5 * 620 * f * f, up = MJ_LAWY - f * 170;
      chains(X, Math.max(up, -20));
      for (const h of [-1, 1]) if (y < 290) sprDraw(q, mjLawSpr(O.id, d < 0.5, h), X + sh + h * (1 + f * 26), y + (h > 0 ? 3 * Math.min(1, f * 8) : 0), { roll: h * f * 1.1 });
    } else if (!s && d < 0.4) { const y = MJ_LAWY - 170 * Math.pow(d / 0.4, 1.6); chains(X, y); sprDraw(q, mjLawSpr(O.id, 0), X, y); }
  }
  F.mjHang = [];
  for (const L of R) { const X = Math.round(L.x), d = t - L.t0 - 0.26; if (d < 0) continue;
  // let down on its chains: fast, caught short, a swing up and down that dies away; then the letters light
  const k = clamp(d / 0.34, 0, 1), y = (k < 1 ? lerp(30, MJ_LAWY + 5, 1 - (1 - k) * (1 - k)) : MJ_LAWY + 5 * Math.exp(-(d - 0.34) * 7) * Math.cos((d - 0.34) * 22)) - (typeof mjLawUp === 'function' ? Math.round(mjLawUp(F, t)) : 0) - (gone > 0 ? 170 * Math.pow(clamp(gone / 0.5, 0, 1), 1.6) : 0);
  if (gone > 0.6) continue; chains(X, y); sprDraw(q, mjLawSpr(L.id, d > 0.5 ? 1 : 0), X, y);
  F.mjHang.push({ x: X, y, lit: d > 0.5, L }); }
}

// ---------------------------------------------------------------- his walk, sitting down, and being struck on the seat
Object.assign(MJ_BASE, { o1: 0, o2: 0, o3: 0 });          // (o1..o3: that tablet is off his back, out over the stage)
for (const n in MJ_POSES) Object.assign(MJ_POSES[n], { o1: 0, o2: 0, o3: 0 });
Object.assign(ART.magistrate, { stride: 27 });          // (his steps come from the floor covered, below)
{
  const st0 = ART.magistrate.state, id0 = ART.magistrate.idle, hu0 = ART.magistrate.hurt;
  ART.magistrate.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); const F = View.F, dir = View.dirOf(v.u), arr = F && F.arrive && F.arrive[v.u.id] != null && t < F.arrive[v.u.id] + ARRIVE.magistrate.len;
    if (!arr && !v.u.down && p.sx) v.x -= dir * Math.round(p.sx);
    // walking: a foot stays where it was put while he goes over it, and the other comes through, low and heavy
    if (a && a.move.mjWalk && p.adv > 0.001 && p.adv < 0.9995) {
      const D = Math.abs(View.strikeAt(a).x - v.u.x), d = (p.fl > 0.5 ? p.adv : 1 - p.adv) * D, w = smooth(clamp(Math.min(d, D - d) / 9, 0, 1)), C = 54, R = 12;
      const foot = ph => { const u = ((ph % 1) + 1) % 1; return u < 0.5 ? { x: lerp(R, -R, u * 2), up: 0 } : { x: lerp(-R, R, smooth((u - 0.5) * 2)), up: 5 * Math.sin(Math.PI * (u - 0.5) * 2) }; };
      const f = foot(d / C + 0.25), b = foot(d / C + 0.75), n = Math.floor(d / C * 2 + 0.5);
      p.ff = lerp(p.ff, f.x + 1, w); p.fb = lerp(p.fb, b.x + 1, w); p.ffy = f.up * w; p.fby = b.up * w; p.drop += w * (1.5 + 1.2 * Math.cos(d / C * 4 * Math.PI)); p.ma += w * 2 * Math.cos(d / C * 4 * Math.PI);
      if (v.mjStepN != null && v.mjStepN !== n && t - (v.mjStepT || -9) > 0.12) { v.mjStepT = t; const s = p.fl > 0.5 ? dir : -dir; Sfx.play('mjStep'); Fx.kind('mjDust', { x: v.x + s * 11, y: v.y + 1, d: -s, r: 4, t0: t, life: 0.45, seed: n }); } v.mjStepN = n;
    } else v.mjStepN = null;
    if (a && a.id === 'mjCharges') { const s = t - a.t0, e = a.t0 + a.move.lead.length * 0, L = a.blows[a.blows.length - 1].L; a.blows.forEach((b, i) => { p['o' + (i + 1)] = s > 0.55 + i * 0.12 && t < L + 1.15 + i * 0.1 ? 1 : 0; }); }
    if (v.u.stance === 'mjRecess' && !a && !v.u.down) { const T = t % 5; if (T > 4.5) p.pg = (T - 4.5) / 0.5; }
  };
  ART.magistrate.idle = function (p, t, id, ctx) { if (p.sit > 0.3) { castBreath(p, t, id); MJ_FREE[id] = t; return; } return id0.call(this, p, t, id, ctx); };
  ART.magistrate.hurt = function (hit, p) { return p && p.sit > 0.3 ? { lean: p.lean - 5, tip: p.tip - 16, drop: p.drop + 1, face: 1, lHx: p.lHx - 2 } : hu0.call(this, hit, p); };
}

// ---------------------------------------------------------------- the chain out of his sleeve, and whoever is on the end of it
const mjS = a => a.t0 + (a.mjS || 0);          // (when the Sentence starts, once he is on his feet)
ART.magistrate.carryOf = function (v, t, a) {
  if (a.id !== 'mjSentence' || v.u !== a.target) return null;
  // (where they are across the floor is their real place, magistrate-moves.js. This is only their feet leaving it: dragged, and the jump back)
  const b = a.blows[0], s = t - mjS(a) - MJ_SENT.catch - 0.06, k = s / (MJ_SENT.in - MJ_SENT.catch), j = (t - b.L - 0.5) / 0.5;
  return k > 0 && k < 1 ? { x: 0, y: -Math.round(5 * Math.sin(Math.PI * k)) } : j > 0 && j < 1 && !v.u.down ? { x: 0, y: -Math.round(13 * Math.sin(Math.PI * j)) } : null;
};
const mjHandAt = v => mjAt(v, mjRig(v.p).handL), mjWaist = v => ({ x: v.x, y: v.y + (v.lift || 0) - 19 });
// where the chain is now: { A, B, sag, loop } or null
function mjChainNow(V, v, t) {
  const F = V.F, a = F.act || F.lastAct, me = a && a.actor === v.u ? a : null;
  if (me && (me.id === 'mjSentence' || me.id === 'mjDock') && v.p) {
    const tv = V.of(me.target), sent = me.id === 'mjSentence', b = me.blows[0], T = mjS(me), out = sent ? T + MJ_SENT.throw - 0.02 : b.L - 0.13, at = sent ? T + MJ_SENT.catch : b.L, A = mjHandAt(v); if (!tv) return null;
    const B = mjWaist(tv), held = sent ? t < b.L : F.mjDock === me.target;
    if (t >= out && t < at) { const k = (t - out) / (at - out); return { A, B: { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) - 10 * Math.sin(Math.PI * k) }, sag: 3, tip: true }; }
    if (t >= at && held && t < (sent ? b.L : b.L + 1.2)) { const s = t - at; return { A, B, sag: s < 0.3 ? 6 * Math.exp(-s * 9) * Math.cos(s * 40) : sent ? 4 : 2, loop: tv }; }
    const off = sent ? b.L : at; if (t >= off && t < off + 0.26 && !held) { const k = 1 - (t - off) / 0.26; return { A, B: { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) + 12 * (1 - k) }, sag: 8, tip: true }; }
  }
  if (F.mjDock && V.of(F.mjDock) && v.p && !v.u.down) { const tv = V.of(F.mjDock), G = mjRig(v.p); return { A: mjAt(v, { x: 7 + G.lean * 0.2, y: G.hipY + 3 }), B: mjWaist(tv), sag: 20, loop: tv }; }
  return null;
}

// ---------------------------------------------------------------- his tablets on their chains (Read the Charges)
// rope 168 from a point high over whoever it is for. s: which side of them he is on. th: degrees off straight down, his side positive
const MJ_ROPE = 168;
function mjSwing(b, t) {
  const s = t - b.L, hit = b.grade && b.key === 'act' && (b.grade === 'clean' || b.grade === 'good'); if (s < -1.3 || s > 0.95) return null;
  let th, rope = MJ_ROPE;
  if (s < -0.9) { const k = (s + 1.3) / 0.4; rope = lerp(20, MJ_ROPE, 1 - (1 - k) * (1 - k)); th = 30; }
  else if (s < -0.36) th = lerp(30, 50, smooth((s + 0.9) / 0.5 > 1 ? 1 : (s + 0.9) / 0.5)); else if (s < 0) { const k = (s + 0.36) / 0.36; th = 50 * Math.cos(k * Math.PI / 2); }
  else if (hit) th = 20 * Math.sin(Math.min(Math.PI, s * 5.2)) * Math.exp(-s * 1.2); else th = -38 * Math.sin(Math.min(Math.PI, s * 4.6));
  if (s > 0.55) rope = lerp(MJ_ROPE, 10, Math.pow((s - 0.55) / 0.4, 1.5)); return { th, rope, s };
}
function mjSlabPlace(b, me, t) { const g = b.tgt, W = mjSwing(b, t); if (!g || !W) return null; const s = me.x > g.x ? 1 : -1, P = { x: g.x, y: g.y - 24 - MJ_ROPE }, r = W.th * D2R; return { P, x: P.x + s * Math.sin(r) * W.rope, y: P.y + Math.cos(r) * W.rope, tilt: -s * W.th, W, s }; }

// ---------------------------------------------------------------- the trail behind the maul's head: the air it has just gone through
function mjTrail(v, t) {
  const R = v.mjTr = (v.mjTr || []).filter(o => t - o.t < 0.13 && o.t <= t); if (!v.p || v.u.down) return; const G = mjRig(v.p), o = { t, a: mjAt(v, G.maul.at(-6)), b: mjAt(v, G.maul.at(9)) }, l = R[R.length - 1];
  if (l && l.t >= t) return; if (l) { const sp = Math.hypot(o.a.x - l.a.x, o.a.y - l.a.y) / Math.max(1 / 120, o.t - l.t); o.sp = sp; } R.push(o);
}
function mjTrailDraw(q, v, t) {
  const R = v.mjTr || [];
  for (let i = 1; i < R.length; i++) {
    const o = R[i], l = R[i - 1]; if (!(o.sp > 260) || o.sp > 4000 || o.t - l.t > 0.06) continue; const age = (t - o.t) / 0.13, n = Math.ceil(Math.hypot(o.a.x - l.a.x, o.a.y - l.a.y) / 1.2) + 1;
    for (let j = 0; j < n; j++) { const k = j / n, A = mjMix(l.a, o.a, k), B = mjMix(l.b, o.b, k); for (let m = 0; m <= 13; m++) { const z = m / 13; if (hash2(m, i * 7 + (j >> 1), 3) < age * 0.9 + z * 0.35) continue; const c = mjMix(A, B, z); mjPx(q, c.x, c.y, z < 0.12 ? '#f4ecd8' : z < 0.4 ? '#cfc8ba' : MJ_DUST[2], (1 - age) * (0.8 - 0.5 * z)); } }
  }
  q.globalAlpha = 1;
}

// ---------------------------------------------------------------- what is drawn behind him and over him
ART.magistrate.drawBack = function (q, v, t) {
  const F = View.F, V = View; mjLawDraw(q, F, t, v.u.down ? t - (v.fallT == null ? t : v.fallT) - 0.6 : 0);
  const C = mjChainNow(V, v, t); v.mjC = C; if (C && C.loop) mjLoop(q, C.loop, t, false);
};
ART.magistrate.drawOver = function (q, v, t) {
  const F = View.F, a = F.act || F.lastAct; mjTrail(v, t); mjTrailDraw(q, v, t);
  if (a && a.actor === v.u && a.id === 'mjCharges') for (const b of a.blows) {
    const S = mjSlabPlace(b, v.u, t); if (!S) continue; const len = 12, r = Math.atan2(S.P.y - S.y, S.P.x - S.x);
    mjChainQ(q, S.P, { x: S.x + Math.cos(r) * len, y: S.y + Math.sin(r) * len });
    // (the air behind it on the way down)
    if (S.W.s > -0.24 && S.W.s < 0.16) for (let i = 4; i >= 1; i--) { const Z = mjSlabPlace(b, v.u, t - i * 0.018); if (Z) sprDraw(q, mjSlabSpr(Z.tilt, true), Z.x, Z.y, { alpha: 0.42 - i * 0.08 }); }
    sprDraw(q, mjSlabSpr(S.tilt, S.W.s > -0.9), S.x, S.y);
  }
  const C = v.mjC; if (C) { mjChainQ(q, C.A, C.B, C.sag); if (C.loop) mjLoop(q, C.loop, t, true); if (C.tip) for (const [x, y] of [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 2], [-1, -2]]) mjPx(q, C.B.x + x, C.B.y + y, '#d8dee8', 1); q.globalAlpha = 1; }
  // Held: the chain stays round them until the turn is lost
  for (const u of F.units) if (u.mjHeld && !u.down && (!C || !C.loop || C.loop.u !== u)) { const h = View.of(u); if (h) { mjLoop(q, h, t, false, 0.5); mjLoop(q, h, t, true); } }
  // the book on the floor in front of him
  const R = v.u.mem.mjRest, pk = a && a.id === 'mjLaw' && a.actor === v.u && a.mjPick && t < a.t0 + a.mjPick, B = v.mjBk;
  if (B && ((R && R.out) || pk)) {
    const k = clamp((t - B.t0) / 0.55, 0, 1), y = k < 1 ? lerp(B.y, v.u.y - 1, k * k) - 22 * Math.sin(Math.PI * k) : v.u.y - 1, x = lerp(B.x, v.u.x + View.dirOf(v.u) * 35, k), f = Math.floor((t - B.t0) * 14);
    if (k < 1) { const w = f % 2 ? 5 : 3; for (let i = -w; i <= w; i++) mjPx(q, x + i, y - Math.abs(i) * (f % 2 ? 0.2 : 0.9), '#e2d6ba', 1, 1, 2); } else { for (let i = -5; i <= 5; i++) { mjPx(q, x + i, y, '#523620', 1); mjPx(q, x + i, y - 1 - (Math.abs(i) > 1 ? 1 : 0), i === 0 ? '#a8987c' : '#e2d6ba', 1, 1, 1 + (Math.abs(i) > 1 ? 1 : 0)); } } q.globalAlpha = 1;
  }
};

// ---------------------------------------------------------------- impacts
// stone on somebody: a short hard star of flakes, thrown on the way the blow was going, with grit after it
FX_KINDS.mjKnock = function (q, e, u, dt) {
  const n = e.n || 11, g = easeOut(clamp(u * 1.5, 0, 1));
  for (let i = 0; i < n; i++) {
    const a = (i / n + hash2(i, e.seed, 1) * 0.06) * Math.PI * 2, f = 0.65 + 0.5 * hash2(i, e.seed, 2) + (Math.cos(a) * e.d > 0.2 ? 0.45 : 0), r1 = e.r * f * g, r0 = r1 * clamp(u * 1.7 - 0.2, 0, 1), m = Math.ceil(r1 - r0);
    for (let j = 0; j <= m; j++) { const r = r0 + j, z = j / Math.max(1, m), w = z < 0.6 ? 2 : 1; mjPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.85, z > 0.75 ? '#ffffff' : z > 0.4 ? '#f4e6bc' : '#dcbe72', 1 - u * 0.5, w, w); }
  }
  if (u < 0.3) { const r = Math.round(e.r * 0.32 * (1 - u)); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.abs(x) + Math.abs(y) < r * 1.35) mjPx(q, e.x + x, e.y + y, '#ffffff', 1); }
  q.globalAlpha = 1;
};
// iron on somebody: sparks off the links, round the body
FX_KINDS.mjBite = function (q, e, u, dt) { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = (5 + 15 * easeOut(u)) * (0.7 + 0.5 * hash2(i, e.seed, 1)); for (let j = 0; j < 3; j++) mjPx(q, e.x + Math.cos(a) * (r - j), e.y + Math.sin(a) * (r - j) * 0.5 + 30 * u * u, j ? '#a2aab8' : '#ffffff', 1 - u); } q.globalAlpha = 1; };
// the maul's head dragged over the floor: gold sparks and grit in a low fan
FX_KINDS.mjScrape = function (q, e, u, dt) { for (let i = 0; i < 16; i++) { const h = hash2(i, e.seed, 1), vx = e.d * (60 + 130 * h), vy = -30 - 90 * hash2(i, e.seed, 2), x = e.x + vx * dt, y = Math.min(e.y, e.y + vy * dt + 190 * dt * dt); mjPx(q, x, y, u < 0.35 ? '#fff4d0' : u < 0.7 ? '#dcbe72' : '#8a6420', 1 - u, i % 3 ? 1 : 2, 1); } q.globalAlpha = 1; };

// ---------------------------------------------------------------- what goes with each move
const F_of = V => V.F;
ART.magistrate.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return; const T0 = a.t0, play = (n, at) => Sfx.play(n, Math.max(0, at - t)), live = b => !(a.done && b.i >= a.bi), id = a.id;
  const boom = (x, y, at, r, amp) => { play('mjBoom', at); Fx.kind('mjCrack', { x, y: y + 1, r, t0: at, life: 2, seed: 5 + Math.round(x) % 7 }); for (const d of [1, -1]) Fx.kind('mjDust', { x: x + d * 6, y: y + 2, d, r: r * 0.48, t0: at, life: 0.9, seed: 8 + d }); Fx.kind('mjChips', { x, y, n: 14, v: 85, t0: at, life: 1.1, seed: 4 }); V.shake = { t0: at, amp, dir, len: 0.32 }; };
  if (id === 'mjLaw') {
    if (a.mjPick && due('pk', T0 + 0.36)) play('mjPage', T0 + 0.36);
    if (a.mjUp != null) { const u = T0 + a.mjUp; if (!a.mjSatUp && due('sh', u + 0.1)) play('mjBook', u + 0.1); (a.mjSatUp ? [0.94, 1.16, 1.38] : [1.14, 1.36, 1.58]).forEach((k, i) => { if (due('ck' + i, u + k)) play('mjClank', u + k); }); if (due('up', u + 0.55)) play('mjChain', u + 0.55); }
    const L = T0 + a.mjAt, quiet = !a.move.lead.some(k => k[1] === 'lDown'); if (quiet) { if (a.mjSigh && due('si', T0 + a.mjSigh + 0.42)) play('mjSighS', T0 + a.mjSigh + 0.42); return; } if (due('hv', L - 0.5)) play('mjHeave', L - 0.5);
    if (due('lw', L)) { boom(a.actor.x + dir * 15, a.actor.y, L, 17, 3); play('mjChain', L + 0.3); play('mjClank', L + 0.6); a.mjAdd.forEach((id, i) => { const x = mjSlotX(a.mjKeep.length + i, a.mjKeep.length + a.mjAdd.length); Fx.kind('mjMotes', { x, y: MJ_LAWY + 16, w: 34, n: 18, t0: L + 0.76 + i * 0.2, life: 1.1, seed: 3 + i }); if (i) { play('mjChain', L + 0.3 + i * 0.2); play('mjClank', L + 0.6 + i * 0.2); } }); }
    if (a.mjSigh && due('si', T0 + a.mjSigh + 0.42)) play('mjSighS', T0 + a.mjSigh + 0.42); return;
  }
  if (id === 'mjRecess') { [0.3, 0.55, 0.8].forEach((k, i) => { if (due('s' + i, T0 + k)) { play('mjSlab', T0 + k); for (const d of [1, -1]) Fx.kind('mjDust', { x: a.actor.x - dir * 10 + d * 11, y: a.actor.y + 1, d, r: 5, t0: T0 + k, life: 0.5, seed: i * 2 + d }); } }); if (due('st', T0 + 1.3)) play('mjSit', T0 + 1.3); if (due('pg', T0 + 1.8)) play('mjPage', T0 + 1.8); return; }
  if (id === 'mjSentence') {
    const T = mjS(a); if (a.mjUp != null) [1.14, 1.36, 1.58].forEach((k, i) => { if (due('ck' + i, T0 + a.mjUp + k)) play('mjClank', T0 + a.mjUp + k); });
    if (due('pt', T + 0.3)) { play('mjClank', T + 0.3); const W = F_of(V).mjLaws.find(L => L.id === a.mjLaw); Fx.kind('mjMotes', { x: W && W.x != null ? W.x : MJ_LAWX, y: MJ_LAWY + 16, w: 34, n: 24, t0: T + 0.3, life: 1, seed: 13 }); }
    if (due('th', T + MJ_SENT.throw - 0.06)) play('mjThrow', T + MJ_SENT.throw - 0.06);
    if (due('ca', T + MJ_SENT.catch)) { const g = a.target; play('mjTaut', T + MJ_SENT.catch); Fx.kind('mjBite', { x: g.x, y: g.y - 19, t0: T + MJ_SENT.catch, life: 0.32, seed: 3 }); for (const k of [0.14, 0.3, 0.46]) Fx.kind('mjDust', { x: lerp(g.x, a.actor.x + dir * 36, k * 1.6), y: g.y + 1, d: dir, r: 5, t0: T + MJ_SENT.catch + k, life: 0.5, seed: Math.round(k * 50) }); }
    if (due('lf', a.blows[0].L - 0.35)) play('mjHeave', a.blows[0].L - 0.35);
  }
  if (a.move.mjWalk && due('go', T0 + 0.3)) play('mjHeave', T0 + 0.3);
  if (id === 'mjOrder' && due('lf', T0 + 2.2)) play('mjHeave', T0 + 2.2);
  if (id === 'mjCharges') { if (due('ca', T0 + 0.4)) { play('mjChain', T0 + 0.4); play('mjClank', T0 + 0.55); } if (due('bk', T0 + a.move.lead[2][0] + 99)) play('mjClank', t); }
  if (id === 'mjDock' && due('wi', T0 + 0.45)) play('mjChain', T0 + 0.45);
  a.blows.forEach((b, i) => {
    const k = b.def.mj, g = b.tgt || a.target, gv = V.of(g), x = id === 'mjSentence' ? a.actor.x + dir * 36 : g.x, y = g.y; if (!live(b)) return;
    if (k === 'low' && due('sc', b.L - 0.1)) { play('mjDrag', b.L - 0.1); Fx.kind('mjScrape', { x: x - dir * 18, y: y + 1, d: dir, t0: b.L - 0.08, life: 0.42, seed: 5 }); }
    if ((k === 'high' || k === 'order' || k === 'sentence' || k === 'low') && due('sw' + i, b.L - 0.15)) play('mjSwish', b.L - 0.15);
    if (k === 'slab') { if (due('dn' + i, b.L - 1.25)) play('mjChain', b.L - 1.25); if (due('sw' + i, b.L - 0.3)) play('mjSwish', b.L - 0.3); if (due('up' + i, b.L + 0.6)) play('mjChain', b.L + 0.6); }
    if (k === 'dock' && due('th', b.L - 0.18)) play('mjThrow', b.L - 0.18);
    if (!due('hit' + i, b.L)) return; const c = { x, y: y - 22 };
    if (k === 'order' || k === 'sentence') { const s = k === 'sentence'; Fx.kind('mjKnock', { x: c.x, y: c.y - 2, d: dir, r: s ? 30 : 25, n: 13, seed: 4, t0: b.L, life: 0.32 }); boom(x + dir * 2, y, b.L + 0.07, s ? 34 : 27, s ? 7 : 5); V.punch = { t0: b.L, amp: s ? 0.16 : 0.11, x: c.x, y: c.y }; }
    else if (k === 'dock') { play('mjTaut', b.L); Fx.kind('mjBite', { x: c.x, y: c.y + 3, t0: b.L, life: 0.32, seed: 7 }); V.shake = { t0: b.L, amp: 2, dir: -dir, len: 0.16 }; }
    else { const slab = k === 'slab', R = k === 'butt' ? 13 : slab ? 22 : 18; play(k === 'butt' ? 'mjPoke' : 'mjHitS', b.L); Fx.kind('mjKnock', { x: c.x, y: c.y + (k === 'low' ? 5 : k === 'high' ? -9 : 0), d: dir, r: R, n: k === 'butt' ? 7 : 10, seed: 20 + i, t0: b.L, life: 0.26 }); Fx.kind('mjChips', { x: c.x, y: y - 4, n: slab ? 9 : 5, v: 60, t0: b.L, life: 0.8, seed: 31 + i }); if (k !== 'butt') Fx.kind('mjDust', { x: c.x + dir * 8, y: y + 1, d: dir, r: 8, t0: b.L, life: 0.7, seed: 40 + i }); V.shake = { t0: b.L, amp: slab ? 4 : 3, dir, len: 0.2 }; }
  });
};
// the camera: in on the two of them for the Sentence; a little nearer while he holds the maul up for Order
ART.magistrate.cineCam = function (V, a, t, c) {
  const b = a.blows && a.blows[0], v = V.of(a.actor); if (!b || !v || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) return null; const ramp = (p, q, r, s) => (t < p || t > s ? 0 : t < q ? smooth((t - p) / (q - p)) : t > r ? 1 - smooth((t - r) / (s - r)) : 1);
  const K = a.id === 'mjSentence' ? { k: ramp(mjS(a) + 1.3, mjS(a) + 2.1, b.L + 0.35, b.L + 1.0), z: 1.5, x: a.actor.x - 22 } : a.id === 'mjOrder' ? { k: ramp(b.L - 1.0, b.L - 0.25, b.L + 0.3, b.L + 0.9), z: 1.2, x: a.target.x + 12, y: a.target.y - 62 } : null;
  if (!K || K.k <= 0) return null; return { z: lerp(c.z, Math.max(c.z, K.z), K.k), x: lerp(c.x, K.x, K.k), y: lerp(c.y, K.y || a.actor.y - 54, K.k) };
};

// ---------------------------------------------------------------- the words that go up, and the law's name under its tablet
FX_LOST_WORD.held = 'HELD';
{
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), F = this.F, u = F && mjOf(F), v = u && this.of(u); if (!/^mj/.test(e.type)) return r;
    if (e.type === 'mjCracked') { const O = (F.mjOlds || []).filter(o => o.cracked).slice(-1)[0], x = O && O.x != null ? O.x : MJ_LAWX, y = MJ_LAWY; Sfx.play('mjCrackS', 0.02); Fx.kind('mjChips', { x, y: y + 10, n: 12, v: 60, t0: e.t + 0.02, life: 0.7, seed: 9 }); Sfx.play('mjSlab', 1.53); Fx.kind('mjMotes', { x, y: y + 16, w: 40, n: 20, t0: e.t + 0.3, life: 1, seed: 5 }); for (const d of [1, -1]) Fx.kind('mjDust', { x: x + d * 12, y: 290, d, r: 8, t0: e.t + 1.55, life: 0.8, seed: 70 + d }); this.num(e.unit, null, 0, 'LAW STRUCK OUT', 'haste', e.t + 0.35); }
    if (e.type === 'mjHeld') this.num(e.unit, null, 0, 'HELD', 'slow', e.t + 0.35);
    if (e.type === 'mjDocked') this.num(e.unit, null, 0, 'IN THE DOCK', 'slow', e.t + 0.3);
    if (e.type === 'mjUndock') Sfx.play('mjChain');
    if (e.type === 'mjEye') { this.num(e.unit, null, 0, e.dmg, 'tick', e.t + 0.25, {}); Sfx.play('mjPoke', 0.22); Fx.kind('mjMotes', { x: e.unit.x, y: e.unit.y - 14, w: 18, n: 12, t0: e.t + 0.2, life: 0.7, seed: e.unit.id + 3 }); }
    if (e.type === 'mjBook' && v) { const c = v.p ? mjHandAt(v) : { x: v.x, y: v.y - 34 }; v.mjBk = { t0: e.t, x: c.x, y: c.y }; Sfx.play('mjBook'); Sfx.play('mjPage', 0.1); Sfx.play('mjSlab', 0.5); this.num(u, null, 0, 'LOST HIS BOOK', 'word', e.t + 0.2); }
    return r;
  };
  // a name in two lines of about the same length
  const mjHalves = s => { const w = s.split(' '); if (w.length < 2) return [s]; let b = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (d < bd) { bd = d; b = i; } } return [w.slice(0, b).join(' '), w.slice(b).join(' ')]; };
  const ui0 = HeroFx.drawUI; HeroFx.drawUI = function (t) {
    const r = ui0.apply(this, arguments), F = View.F, u = F && F.units && mjOf(F); if (!u || !F.mjHang || !F.mjHang.length || F.over || App.noHud) return r;
    for (const H of F.mjHang) {
    const p = View.toUI(H.x, H.y + MJ_LH / 2 + 3), z = View.toUI(H.x, H.y), W = H.L.writ ? MJ_WRITS[H.L.writ] : null, L = W || MJ_LAWS[H.L.id], col = W ? '#ffb07a' : HY.gold; if (!H.lit || p.y < 20) continue; const hv = View.of(u), by = hv && F.act && F.act.actor === u && F.act.move.mjWalk && Math.abs(hv.x - H.x) < 46;          // (not over his face as he goes by)
    if (!by && !(typeof mjLawUp === 'function' && mjLawUp(F, t) > 12) && !(typeof Coach !== 'undefined' && Coach.on)) (F.mjHang.length > 1 ? mjHalves(L.name) : [L.name]).forEach((w, i) => uiText(w.toUpperCase(), Math.round(p.x), Math.round(p.y) + 8 + i * 10, { color: col, align: 'center', track: F.mjHang.length > 1 ? 0 : 1, edge: 'line' })); const h = (p.y - z.y) * 2 + 14; Tips.add(Math.round(z.x - 24), Math.round(z.y - h / 2 + 5), 48, Math.round(h), (W ? 'You wrote: ' : 'Law: ') + L.name, L.short + (W || ['eye', 'small'].includes(H.L.id) ? '' : ' Break it, and he sentences whoever did.'), W ? 'mjWrit_' + H.L.writ : mjIcon(H.L.id));
    }
    return r;
  };
}

// ---------------------------------------------------------------- the menu: what is against the law is drawn dim, and says so. It can still be chosen
// (js/main.js asks mjRowLaw for every row it draws)
function mjRowLaw(r, mode) {
  const F = typeof App !== 'undefined' && App.F, u = F && F.turn; if (!F || !F.mjLaws || !F.mjLaws.length || !u || u.side !== 'hero' || !r) return '';
  if (r.id === 'swap' || r.id === 'in' || r.id === 'out') return mjAgainst(F, u, { swap: true }); if (r.item) return mjAgainst(F, u, { item: r.item });
  if (!r.move || r.locked || r.id === 'brace') return ''; return mjAgainst(F, u, { id: r.id === 'attack' ? kitBasic(u) : r.id === 'ult' ? KITS[u.kind].ult : r.id, m: r.move });
}
if (typeof Menu !== 'undefined') mjMenu(); else if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') mjMenu(); });
function mjMenu() {
  if (Menu.mjOn) return; Menu.mjOn = true; const p0 = Menu.prompt;
  Menu.prompt = function () {
    const s = p0.call(this); if (!App.F || !App.F.mjLaws || !App.F.mjLaws.length || this.mode === 'target' || this.mode === 'analyze') return s; const c = this.cur(), L = c && this.can(c) && mjRowLaw(c); if (!L) return s;
    const inn = this.mode === 'swap' ? c.u : this.swapIn; return 'Against the law (' + MJ_LAWS[L].name + '). It works, but he sentences ' + (L === 'stay' ? (this.mode !== 'more' && inn ? inn.name : 'whoever comes in') : App.F.turn.kind === 'hero' ? KITS.hero.name : App.F.turn.name) + ' right after. ' + s;
  };
}

Object.assign(SOUNDS, {
  mjSighS(S, t) { S.swish(t, { dur: 0.6, f0: 900, fp: 620, f1: 260, q: 0.5, gain: 0.07, peak: 0.2, pan: 0.3 }); },
  mjSwish(S, t) { S.swish(t, { dur: 0.24, f0: 160, fp: 700, f1: 240, q: 0.8, gain: 0.2, peak: 0.7, pan: 0 }); },
  mjDrag(S, t) { S.burst(t, { dur: 0.12, f: 1400, f1: 700, q: 0.8, gain: 0.14 }); S.burst(t, { dur: 0.1, f: 300, f1: 160, type: 'lowpass', gain: 0.12 }); },
  mjHitS(S, t) { S.thump(t, { f0: 150, f1: 42, dur: 0.24, gain: 0.5 }); S.burst(t, { dur: 0.045, f: 620, q: 1.6, gain: 0.34 }); S.burst(t + 0.03, { dur: 0.14, f: 340, f1: 110, type: 'lowpass', gain: 0.16 }); },
  mjPoke(S, t) { S.burst(t, { dur: 0.03, f: 880, q: 2.6, gain: 0.3 }); S.thump(t, { f0: 220, f1: 80, dur: 0.1, gain: 0.34 }); },
  mjThrow(S, t) { S.swish(t, { dur: 0.2, f0: 500, fp: 1800, f1: 900, q: 0.9, gain: 0.12, peak: 0.6, pan: 0 }); for (let i = 0; i < 6; i++) S.tone(t + i * 0.024, 0.05, { type: 'triangle', f0: 1900 - 90 * i, f1: 1600, gain: 0.025, attack: 0.001 }); },
  mjTaut(S, t) { S.burst(t, { dur: 0.04, f: 2200, q: 2, gain: 0.22 }); S.tone(t, 0.3, { type: 'triangle', f0: 940, f1: 880, gain: 0.07, attack: 0.001 }); S.thump(t, { f0: 170, f1: 70, dur: 0.12, gain: 0.26 }); },
  mjCrackS(S, t) { S.burst(t, { dur: 0.05, f: 1500, q: 1.2, gain: 0.32 }); S.burst(t + 0.07, { dur: 0.05, f: 900, q: 1.4, gain: 0.26 }); S.thump(t, { f0: 140, f1: 50, dur: 0.2, gain: 0.3 }); for (let i = 0; i < 6; i++) S.burst(t + 0.3 + i * 0.06, { dur: 0.03, f: 800 + 300 * (i % 3), q: 2.4, gain: 0.06 }); },
});
