'use strict';
// THE TWO AS ONE (plan 50): the two big scenes, and the pictures they need. How it comes (ARRIVE.asone: the two of them become one in front of
// you) and how it opens (MOVES.asoOpen). Asked for 2026-12-13: "make the fusion scene and transformation scene epic". What they share: the sky
// (asoSky), the hands (asoHandsFx), the wings as wide as the stage (asoGiant). Sounds and the fall: asone-fx.js.
//
//   ASF, coming    stand   back to back on the road, the rain hanging in the air. He holds a hand out behind him
//                  ins     the hands, close. One fingertip, one claw; and night goes over half the moon
//                  spin    the rain is thrown off them. They go up round one another, her light and his night, faster, into the moon
//                  hit     it takes them in. A breath, and night goes over the rest of it
//                  drop    one person comes down out of the black moon. The sword, piece by piece; her half, his half, shut
//                  face    the picture goes in on it, slowly. The eye that is his opens
//   ASW, opening   shut    her half and his half close in front of it. It goes up
//                  beat    two beats from inside
//                  rip     a line down it, cut from inside. Nothing; and then the halves slide apart
//                  wide    it comes apart; a wing of moons and a wing of night from one side of the stage to the other, and what is between them
//                  ring    the five pieces of his sword find their place round the head; and the wings come down once
const ASF = { hand: 0.9, ins: 1.75, touch: 3.25, spin: 3.75, hit: 6.1, rest: 7.0, dark: 7.9, drop: 8.7, land: 10.0, sword: 10.15, ring: 11.35, face: 12.1, back: 12.95, end: 13.6 };
const ASW = { shut: 1.15, up: 1.4, beat: [2.35, 3.0], rip: 3.7, part: 4.2, face: 5.0, wide: 5.12, fan: 5.27, ring: 6.8, gust: 7.9, end: 9.7 };
const ASO_SKY = { x: 432, y: 104, r: 88, floor: 194 }, asoHot = (k, n) => (n ? shrHex(k) : saiHex(k)), asoP = (x, y) => ({ x, y });

// ---------------------------------------------------------------- the sky: { al, night 0 .. 1 how far the night is over it, cor the light round it, gap the halves apart, bump }
function asoSky(t) {
  const V = View, F = V.F, u = F && F.units.find(asoIs); if (!u || u.off) return null;
  const S = { al: 1, night: 1, cor: 1, gap: -1, bump: 0, y: ASO_SKY.y }, v = V.of(u), t0 = F.arrive && F.arrive[u.id], a = F.act && F.act.actor === u && F.act.id === 'asoOpen' ? F.act : null, down = v && v.fallT != null ? t - v.fallT : -1;
  if (t0 != null && t < t0 + ASF.end) {
    const s = t - t0; S.al = saiS(s, -0.2, 0.5); S.night = 0.5 * (s > ASF.touch ? 1 : 0) + 0.5 * saiS(s, ASF.rest, ASF.dark); S.cor = saiS(s, ASF.dark - 0.06, ASF.dark + 0.12);
    S.bump = Math.max(0, 1 - (s - ASF.hit) / 0.6) * (s > ASF.hit ? 1 : 0) + 1.4 * Math.max(0, 1 - (s - ASF.dark) / 0.8) * (s > ASF.dark ? 1 : 0);
  } else if (a) {
    const s = V.dispTime(a, t) - a.t0; S.al = 1 - saiS(s, ASW.up, ASW.up + 0.6);
    if (s > ASW.wide) { S.al = saiS(s, ASW.ring - 0.3, ASW.ring + 0.9); S.gap = 14 * easeOut(saiU(s, ASW.ring, ASW.gust + 0.5)); S.cor = 0.7; S.bump = s > ASW.gust ? Math.max(0, 1 - (s - ASW.gust) / 0.7) : 0; }
  } else if (u.asoWide) { S.gap = 14 + 1.5 * Math.sin(t * 1.1); S.cor = 0.7; }
  if (down > 0) S.al *= 1 - saiS(down, 2.4, 4.4); return S;
}
// light round a disc: rays of it, longer and shorter, always moving: her colour on the left and his on the right
function asoCorona(q, x, y, r, k, t, o = {}) {
  if (k <= 0.01) return; const n = Math.ceil(r * 5.4);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), his = c > 0.1 * Math.sin(a * 7 + t), w = bzNoise(c * 3.2 + 7, s * 3.2 + t * 0.5, 3), z = Math.pow(bzNoise(c * 9 + 3, s * 9 - t * 0.9, 8), 2), l = k * (4 + 20 * w * w + 54 * z * (o.long || 1)) * (0.9 + 0.1 * Math.sin(t * 9 + i));
    for (let j = 0; j < l; j += 1) { const f = j / l; if (f > 0.4 && hash2(i, j, 5) < f * 0.8) continue; q.fillStyle = asoHot(f * 4.4, his); const b = j < 4 ? 2 : 1; q.fillRect(Math.round(x + c * (r + j)), Math.round(y + s * (r + j)), b, b); }
  }
}
// his half of a disc: the night, with stars (the clip is already set)
const asoNight = (q, t, x, y, r) => { q.fillStyle = '#05040c'; q.fillRect(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4); shrStars(q, t); };
// the moon in two: hers on the left, his on the right, light between
function asoHalves(q, x, y, r, gap, tilt, t, o = {}) {
  const a = tilt * D2R, nx = Math.cos(a), ny = Math.sin(a), im = saiMoonImg(o.R || ASO_SKY.r, 1, o.sh == null ? 1.1 : o.sh), n = 24, sl = o.sl || 0;
  for (const s of [-1, 1]) {
    q.save(); q.translate(Math.round(x + nx * gap * s - ny * sl * s), Math.round(y + ny * gap * s + nx * sl * s)); q.beginPath(); for (let i = 0; i <= n; i += n) { const d = (i / n * 2 - 1) * r; q.lineTo(-ny * d, nx * d); }
    const b0 = a + Math.PI / 2; if (s > 0) q.arc(0, 0, r, b0, b0 - Math.PI, true); else q.arc(0, 0, r, b0, b0 + Math.PI); q.closePath(); q.save(); q.clip();
    if (s < 0) { q.imageSmoothingEnabled = false; q.drawImage(im, -r, -r, 2 * r, 2 * r); if (o.dim) { const g = q.globalAlpha; q.globalAlpha = g * o.dim; q.fillStyle = '#0a0612'; q.fillRect(-r, -r, 2 * r, 2 * r); q.globalAlpha = g; } } else { q.translate(-Math.round(x), -Math.round(y)); asoNight(q, t, x, y, r); }
    q.restore(); q.lineWidth = 2; q.strokeStyle = s > 0 ? SHX[3] : SAX[2]; q.stroke(); q.restore();
  }
}
function asoSkyDraw(q, t) {
  const S = asoSky(t); if (!S || S.al <= 0.01) return; const { x, r, floor } = ASO_SKY, y = S.y; q.save(); q.beginPath(); q.rect(-130, -130, 920, 130 + floor + (S.bump > 0.01 ? 46 : 0)); q.clip(); q.globalAlpha = S.al;
  if (S.gap >= 0) {
    const g = S.gap; if (g > 2) for (let j = -r; j <= r; j++) { const w = g * 0.8 * Math.sqrt(1 - (j / r) ** 2) * (0.94 + 0.06 * Math.sin(t * 5)), X = x - 0.14 * j; q.globalAlpha = S.al; saiPx(q, X - w, y + j, '#8e2a4c', 2 * w); saiPx(q, X - w * 0.7, y + j, '#f0a08c', 1.4 * w); saiPx(q, X - w * 0.45, y + j, '#fff6e2', 0.9 * w); }
    asoCorona(q, x, y, r + g * 0.6, S.cor + S.bump, t); asoHalves(q, x, y, r, g, 8, t, { dim: 0.25, sl: g * 0.7 }); q.restore(); return;
  }
  asoCorona(q, x, y, r, S.cor * 0.8 + S.bump, t); if (S.night < 1) { const im = saiMoonImg(r, 1, 1.1); q.drawImage(im, x - r, y - r); }
  if (S.night > 0) {
    const X = x + r * (1 - 2 * S.night); q.save(); q.beginPath(); q.arc(x, y, r, 0, TAU); q.clip(); q.beginPath(); q.rect(X, y - r, 3 * r, 2 * r); q.clip(); asoNight(q, t, x, y, r); q.restore();
    if (S.night < 1) { const h = Math.sqrt(Math.max(0, r * r - (X - x) ** 2)); for (let j = -h; j < h; j++) saiPx(q, X + 3 * bzNoise(j / 9, t * 2, 4), y + j, hash2(Math.round(j), Math.floor(t * 12), 3) < 0.5 ? '#fff6e2' : '#f58aa0', 2, 1); }
  }
  if (S.bump > 0.01 && S.night < 0.6 && S.cor < 0.5) { q.globalAlpha = S.al * 0.8 * Math.min(1, S.bump); q.fillStyle = '#fff6e2'; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); } q.restore();
}

// ---------------------------------------------------------------- the two of them, as they were: puppets with their own cloth
function asoPup(q, E, kind, pose, x, y, flip, t, o = {}) {
  const A = ART[kind], v = E[kind] || (E[kind] = { art: A, st: {}, lift: 0 }); v.x = x; v.y = y; v.flip = flip; v.lift = -(o.up || 0); pose.fl = flip ? 1 : 0; pose.T = Math.floor(t * 12) / 12;
  A.draw(pose, v.st, { cloth: View.clothOf(v, pose, t), tint: o.tint }); sprDraw(q, v.st, Math.round(x), Math.round(y) - Math.round(o.up || 0), { flip, alpha: o.al == null ? 1 : o.al });
}
const asoMixP = (A, B, k) => { const p = {}; for (const c in A) p[c] = lerp(A[c], B[c] == null ? A[c] : B[c], k); return p; };
const ASO_HE = { st: Object.assign({}, SHR_POSES.idle, { tip: 10, pa: 62 }), hd: Object.assign({}, SHR_POSES.idle, { pa: 62, lHx: -17, lHy: -40, fa: 160, fg: 1, tip: 14, cl: 1 }), fly: Object.assign({}, SHR_POSES.idle, { lHx: 4, lHy: -58, fa: -60, tip: -6, ff: 2, fb: -2, cl: -8, ln: 5 }) };
const ASO_SHE = { st: Object.assign({}, SAI_POSES.idle, { tip: 12, rHx: -9 }), hd: Object.assign({}, SAI_POSES.idle, { rHx: -18, rHy: -42, ra: 168, rf: 0, tip: 16, cl: 1 }), fly: Object.assign({}, SAI_POSES.idle, { lHx: 6, lHy: -62, la: -70, rHx: -15, rHy: -56, ra: 200, tip: -10, ff: 2, fb: -2, cl: -8, mn: 0 }) };
// where one of them is as they go up: i 0 hers, 1 his
const asoTurn = (i, k) => Math.PI * (i ? 0 : 1) + TAU * 3.1 * Math.pow(k, 1.5);
function asoWhirl(v, i, s) { const k = saiU(s, ASF.spin, ASF.hit), th = asoTurn(i, k), R = lerp(30, 78, saiS(k, 0, 0.5)) * (1 - Math.pow(saiU(k, 0.6, 1), 1.5)), h = Math.pow(k, 1.25); return { x: lerp(v.u.x, ASO_SKY.x, saiS(k, 0.3, 1)) + Math.cos(th) * R, y: lerp(v.u.y, ASO_SKY.y + 11, h) + Math.sin(th) * R * 0.24, z: Math.sin(th), k }; }
const asoWhirlFx = front => (q, e, u, dt, t) => {
  const s = t - e.A0, v = e.v, E = e.E; if (s >= ASF.hit) return;
  for (const { i, w } of [0, 1].map(i => ({ i, w: asoWhirl(v, i, s) }))) {
    // (its light behind it: where it has been the last half second)
    if (s > ASF.spin) for (let j = 112; j >= 1; j--) {
      const z = s - j * 0.0125; if (z < ASF.spin) continue; const o = asoWhirl(v, i, z), p = asoWhirl(v, i, z - 0.0125), f = j / 112; if ((o.z > 0) !== front) continue; const n = Math.max(1, Math.ceil(Math.hypot(o.x - p.x, o.y - p.y))), H = (1 - f * 0.5) * lerp(7, 20, saiS(o.k, 0, 0.5)) * (1 - 0.55 * saiS(o.k, 0.7, 1)), far = front ? 0 : 1.2;
      // (threads, not a band: they cross one another, thin out to the back, and one of them is the bright one)
      for (let m = 0; m < n; m++) { const X = lerp(p.x, o.x, m / n), Y = lerp(p.y, o.y, m / n) - 36 * (1 - o.k * 0.7), D = (z + m / n * 0.0125) * 9; for (let h = 0; h < 8; h++) { if (hash2(Math.round(X) + h * 7, j, 4) < f * 0.95 - (h === 3 ? 0.3 : 0)) continue; const y = Y + Math.sin(D * (0.5 + h * 0.13) + h * 2.1) * H * 0.5 + 6 * f * Math.sin(D + h); saiPx(q, X, y, asoHot((h === 3 ? 0 : 1.2 + h % 4 * 0.7) + f * 2.6 + far, i), 1, h === 3 && f < 0.5 ? 2 : 1); } if (hash2(j, m, 4) < 0.05) saiPx(q, X + (hash2(j, m, 5) - 0.5) * 30, Y + (hash2(j, m, 6) - 0.3) * 34 + 30 * f * f, asoHot(0.5 + f * 2, i)); }
    }
    if (s > ASF.spin ? (w.z > 0.001) !== front : !front) continue; const al = 1 - saiS(w.k, 0.62, 0.86), kind = i ? 'shroud' : 'saint', K = i ? ASO_HE : ASO_SHE, h0 = i ? ASF.hand : ASF.hand + 0.35, p = asoMixP(asoMixP(K.st, K.hd, saiS(s, h0, h0 + 0.7)), K.fly, saiS(s, ASF.spin, ASF.spin + 0.3));
    if (al > 0.02) asoPup(q, E, kind, p, Math.round(w.x), v.u.y, w.k > 0 ? Math.cos(asoTurn(i, w.k)) < 0 : !i, t, { up: v.u.y - w.y, al, tint: w.k > 0.02 ? { color: i ? '#6a3a78' : '#fff0d0', a: 0.6 * saiS(w.k, 0.2, 0.75) } : null });
    if (al < 0.9) saiStar(q, w.x, w.y - 36 * (1 - w.k * 0.7), lerp(4, 11, w.k) * 1.6, i ? 1 : 0);
  }
};
FX_KINDS.asoWhirl = asoWhirlFx(true); FX_KINDS.asoWhirlB = asoWhirlFx(false); FX_FLOOR.add('asoWhirlB');
// the rain: hung where it was, thrown off them when they touch, and then let fall
FX_KINDS.asoRain = (q, e, u, dt, t) => {
  const s = t - e.A0, o = s - ASF.spin, c = { x: e.v.u.x, y: e.v.u.y - 40 }, f = s - ASF.land;
  for (let i = 0; i < 230; i++) {
    const z = j => hash2(i, j, 41); let x = -60 + 760 * z(1), y = -20 + 380 * z(2), l = 3 + 5 * z(3);
    if (o > 0) { const dx = x - c.x, dy = (y - c.y) * 1.2, d = Math.hypot(dx, dy) || 1, go = 1 - Math.exp(-Math.max(0, o - d / 900) * 4); x += dx / d * go * 120; y += dy / d * go * 70; if (go < 0.7 && go > 0.02) { q.globalAlpha = 1; for (let j = 0; j < 9 * (1 - go); j++) saiPx(q, x - dx / d * j, y - dy / d * j, j < 2 ? '#fff6e2' : '#8ea4e6'); continue; } }
    if (f > 0) { y += 900 * f * f + 60 * f; l += f * 60; if (y > 350) continue; } const tw = hash2(i, Math.floor(t * 5), 6) < 0.06; q.globalAlpha = (0.35 + 0.45 * z(4)) * saiU(s, 0, 0.5); saiPx(q, x, y, tw ? '#ffffff' : '#8a90c8', 1, l); saiPx(q, x, y + l, '#dfe6ff', 1, 1);
  } q.globalAlpha = 1;
};

// ---------------------------------------------------------------- their hands, close to (drawn in asone-cel.js): they come to one another over the moon, and stop at the touch
const ASO_HK = 8, asoHandReel = (which, i) => asoReel(which + i, 330, 360, which === 'her' ? 0 : 310, 0, function* (I) { yield; (which === 'her' ? asoHerHand : asoHisHand)(I, i / ASO_HK); });
FX_KINDS.asoHandsFx = (q, e, u, dt, t) => {
  const s = t - e.A0 - ASF.ins, L = ASF.touch - ASF.ins, E = ASF.spin - ASF.ins; if (s >= E) return; const k = 1 - Math.pow(1 - saiU(s, 0, L), 2.2), on = s >= L, f = s - L, al = 1, T = Math.floor(t * 12) / 12, dr = Math.pow(1 - saiU(Math.floor(s * 24) / 24, 0, L), 1.7), sh = on ? Math.max(0, 1 - f / 0.3) : 0, jx = Math.round(sh * 3 * Math.sin(t * 90)), mx = 330, my = 176 + Math.round(6 * (1 - k)), R = 160;
  Stage.shrOff = true; q.save(); q.globalAlpha = al; q.fillStyle = '#07060f'; q.fillRect(-120, -100, 880, 560); shrStars(q, t); q.imageSmoothingEnabled = false; q.drawImage(saiMoonImg(R, 1, 0.9), mx - R, my - R); q.lineWidth = 2; q.strokeStyle = '#fff0d8'; q.beginPath(); q.arc(mx, my, R, 0, TAU); q.stroke();
  // (the night goes over his half of it, outwards from the touch)
  if (on) { const X = 324, g = easeOut(saiU(f, 0.04, 0.4)) * 340; q.save(); q.beginPath(); q.arc(mx, my, R, 0, TAU); q.clip(); q.beginPath(); q.rect(X, -100, 600, 560); q.clip(); q.beginPath(); for (let i = 0; i <= 150; i++) { const a = -Math.PI / 2 + i / 150 * Math.PI, d = g * (0.8 + 0.3 * bzNoise(i / 13, 3, 8) + 0.14 * bzNoise(i / 3, 5, 8)); q.lineTo(X + Math.cos(a) * d, 183 + Math.sin(a) * d); } q.closePath(); q.clip(); asoNight(q, t, mx, my, R); q.restore(); const h = Math.min(g, Math.sqrt(R * R - (X - mx) ** 2)); for (let y = -h; y < h; y++) saiPx(q, X, 180 + y, '#fff6e2', 1 + 2 * sh, 1); }
  const i = Math.round(k * ASO_HK), A = asoReelNow(asoHandReel('his', i)), B = asoReelNow(asoHandReel('her', i)); q.drawImage(A.c, 310 + Math.round(74 * dr) + jx, -Math.round(30 * dr)); q.drawImage(B.c, -Math.round(74 * dr) - jx, Math.round(24 * dr));
  // the rain, hung in the air all round them; the touch throws it out
  for (let j = 0; j < 120; j++) {
    const z = n => hash2(j, n, 47), near = z(5) < 0.16, l = near ? 16 + 10 * z(3) : 5 + 7 * z(3), w = near ? 2 : 1; let x = 660 * z(1) - 10, y = 380 * z(2) - 10 + 5 * Math.sin(T * 0.6 + j) * z(4); if (Math.hypot(x - 324, y - 182) < 34) continue;
    if (on) { const dx = x - 324, dy = y - 182, d = Math.hypot(dx, dy), g = 1 - Math.exp(-Math.max(0, f - d / 1400) * 9), v = 130 * g; x += dx / d * v; y += dy / d * v; if (g > 0.02) { const n = 26 * Math.max(0, 1 - f / 0.5) + 4; for (let m = 0; m < n; m += 1) saiPx(q, x - dx / d * m, y - dy / d * m, m < 3 ? '#ffffff' : m < n / 2 ? '#b8c4f4' : '#5a6ab0', w, w); continue; } }
    for (let m = 0; m < l; m++) saiPx(q, x, y + m, m > l - 3 ? '#ffffff' : m > l * 0.5 ? '#a8b4e8' : '#5a64a0', w, 1);
  }
  if (on) { const g = Math.max(0, 1 - f / 0.22); if (g > 0) for (let d = -60 * g; d <= 60 * g; d++) saiPx(q, 324 + d, 182, '#ffffff', 1, Math.abs(d) < 14 * g ? 2 : 1); }
  q.restore(); const bar = 46; q.globalAlpha = al; q.fillStyle = '#04030a'; q.fillRect(-120, -100, 880, 100 + bar); q.fillRect(-120, 360 - bar, 880, 130 + bar); q.globalAlpha = 1;
};

// drawn ahead, while the fight starts
function asoReels() { for (let i = 0; i <= ASO_HK; i++) { asoHandReel('his', i); asoHandReel('her', i); } }

// ---------------------------------------------------------------- the moon, shut, with it inside (the opening)
const asoShutAt = (u, s) => { const k = saiS(s, ASW.up, ASW.up + 0.85), b = ASW.beat.reduce((m, B) => m + (s > B ? Math.exp(-(s - B) * 7) : 0), 0), rp = saiU(s, ASW.part, ASW.face); return { x: lerp(u.x - 1, 356, k), y: lerp(u.y - 62, 172, k) + Math.sin(s * 2) * 2 * k, r: lerp(62, 108, k) * (1 + 0.07 * b) * (0.25 + 0.75 * easeOut(saiU(s, ASW.shut - 0.06, ASW.shut + 0.06))), b, gap: 0.8 * saiS(s, ASW.rip, ASW.rip + 0.06) + 24 * Math.pow(rp, 1.7), sl: 20 * Math.pow(rp, 1.7), tilt: -14, k, rp }; };
FX_KINDS.asoShut = (q, e, u, dt, t) => {
  const a = e.a, s = View.dispTime(a, t) - a.t0, M = asoShutAt(a.actor, s), sh = 1.6 * M.rp + 2 * (s > ASW.rip ? Math.max(0, 1 - (s - ASW.rip) / 0.14) : 0), jx = sh * Math.sin(s * 71), jy = sh * Math.cos(s * 59); if (s >= ASW.wide || s < ASW.shut - 0.06) return;
  asoCorona(q, M.x, M.y, M.r + M.gap * 0.7, 0.35 * M.k + 1.1 * M.b + 1.2 * M.rp, t, { long: 1 + M.rp * 2 });
  // (light out of the gap: up and down the line of it, as far as the stage goes)
  if (M.gap > 0.4) { const L = (M.r + 26 + 460 * Math.pow(M.rp, 1.5)) * easeOut(saiU(s, ASW.rip, ASW.rip + 0.1)), A = (M.tilt + 90) * D2R, c = Math.cos(A), z = Math.sin(A); const W = Math.max(1.2, M.gap), px = M.x + jx, py = M.y + jy; for (const [k, col, a] of [[1.15, '#8e2a4c', 0.8], [0.86, '#f0a08c', 1], [0.6, '#ffffff', 1]]) { q.globalAlpha = a; q.fillStyle = col; q.beginPath(); for (let n = -24; n <= 24; n++) { const f = n / 24, w = W * k * (1 - f * f); q.lineTo(px + c * L * f - z * w, py + z * L * f + c * w); } for (let n = 24; n >= -24; n--) { const f = n / 24, w = W * k * (1 - f * f); q.lineTo(px + c * L * f + z * w, py + z * L * f - c * w); } q.fill(); } q.globalAlpha = 1; }
  castRamps(SAK); castRamps(ASA); asoHalves(q, M.x + jx, M.y + jy, Math.round(M.r), M.gap, M.tilt, t, { R: 108, sh: 0.8, sl: M.sl }); if (M.b > 0.3) { q.globalAlpha = (M.b - 0.3) * 0.4; q.fillStyle = '#fff0d8'; q.beginPath(); q.arc(M.x + jx, M.y + jy, M.r, 0, TAU); q.fill(); q.globalAlpha = 1; }
  // (the line itself goes over the top of it, as it is cut: one stroke, down)
  if (s > ASW.rip && s < ASW.part) { const A = (M.tilt + 90) * D2R, L = M.r + 60, g = saiU(s, ASW.rip, ASW.rip + 0.09); for (let i = -L; i < lerp(-L, L, g); i++) { const w = 2.6 * (1 - (i / L) ** 2) * (1 - 0.5 * saiU(s, ASW.rip + 0.1, ASW.part)); saiPx(q, M.x + jx - Math.cos(A) * -i - w / 2, M.y + jy + Math.sin(A) * i, '#ffffff', Math.max(1, w), 1); } }
};
// his five pieces, hung round it, and then home: round its head
const asoRingAt = (v, i) => { const p = v.p, s = v.flip ? -1 : 1, P = asoPiece(p, asoRig(p), i); return { x: v.x + s * P.x, y: v.y + (v.lift || 0) + P.y, a: s > 0 ? P.a : 180 - P.a }; };
FX_KINDS.asoFive = (q, e, u, dt, t) => {
  const a = e.a, s = View.dispTime(a, t) - a.t0, v = View.of(a.actor); if (!v || !v.p || (s > ASW.face && s < ASW.wide)) return; const M = asoShutAt(a.actor, Math.min(s, ASW.face));
  for (let i = 0; i < 5; i++) {
    const L = ASW.ring + i * 0.14; if (s >= L) continue; const at = z => {
      if (z < ASW.wide) { const w = i / 5 * TAU + z * 1.3 + 2.4 * Math.pow(saiU(z, ASW.part, ASW.face), 2) * 4, R = M.r + 34 + 5 * Math.sin(z * 2 + i), o = asoP(M.x + Math.cos(w) * R * 1.25, M.y + Math.sin(w) * R * 0.8), k = saiS(z, ASW.shut + 0.1 + i * 0.05, ASW.up + 0.7); return Object.assign(asoP(lerp(e.S[i].x, o.x, k), lerp(e.S[i].y, o.y, k)), { a: e.S[i].a + (z - ASW.shut - 0.1) * 150 * k }); }
      const T = asoRingAt(v, i), g = saiU(z, L - 0.42, L), G = g * g * (3 - 2 * g), f = i / 5 * TAU + 0.5 + (z - ASW.wide) * 0.8, far = asoP(v.x + Math.cos(f) * 250, v.y - 110 + Math.sin(f) * 120); return Object.assign(asoP(lerp(far.x, T.x, G), lerp(far.y, T.y, G)), { a: lerp(f / D2R + (z - ASW.wide) * 420, T.a, G) });
    }, P = at(s); if (s > ASW.wide) for (let j = 1; j < 9; j++) { const O = at(s - j * 0.012); saiPx(q, O.x - 1, O.y - 1, shrHex(0.5 + j * 0.5), Math.max(1, 3 - (j >> 2)), Math.max(1, 3 - (j >> 2))); } shrLoose(q, P.x, P.y, P.a, i === 2);
  }
};
// ---------------------------------------------------------------- both wings as wide as the stage, coming in to its own size. o: how far open (0 .. 1), c: come in (0 .. 1)
function asoGiant(q, S, o, c, al, t) {
  const k = 1 - Math.pow(1 - o, 3), N = 13, R = lerp(lerp(60, 372, k), 122, c), a0 = lerp(lerp(-70, -98, k), -66, c), a1 = lerp(lerp(-56, 44, k), 70, c) + 4 * Math.sin(t * 3.4) * (1 - c), F = []; q.save(); q.globalAlpha = al;
  for (let i = 0; i < N; i++) { const f = i / (N - 1), an = lerp(a0, a1, f) * D2R, L = R * (1 - 0.3 * Math.pow(f, 1.6)) * (0.96 + 0.07 * hash2(i, 1, 9)), w = Math.abs(a1 - a0) / N * 0.66 * D2R * L * 0.62, cx = Math.cos(an), sx = Math.sin(an), P = (r, b) => asoP(S.x + cx * r - sx * b, S.y + sx * r + cx * b); F.push({ A: P(L * 0.62, -w), B: P(L * 0.94, -w * 0.8), T: P(L, w * 0.1), C: P(L * 0.9, w), D: P(L * 0.6, w) }); }
  const path = f => { q.moveTo(S.x, S.y); q.quadraticCurveTo((S.x + f.A.x * 2) / 3, (S.y + f.A.y * 2) / 3, f.A.x, f.A.y); q.quadraticCurveTo(f.B.x, f.B.y, f.T.x, f.T.y); q.quadraticCurveTo(f.C.x, f.C.y, f.D.x, f.D.y); q.lineTo(S.x, S.y); }, m = (a, b, z) => asoP(lerp(a.x, b.x, z), lerp(a.y, b.y, z));
  const edge = (A, B, C, up) => { const n = Math.ceil(Math.hypot(A.x - C.x, A.y - C.y) * 1.1); for (let i = 0; i < n; i++) { const g = i / n, h = up ? g : 1 - g; if (h < 0.4) continue; const P = m(m(A, B, g), m(B, C, g), g); saiPx(q, P.x, P.y, SHX[h > 0.9 ? 0 : h > 0.78 ? 1 : h > 0.6 ? 3 : 4], h > 0.78 ? 2 : 1, h > 0.78 ? 2 : 1); } };
  q.save(); q.beginPath(); for (const f of F) path(f); q.clip(); shrStars(q, t); q.globalCompositeOperation = 'lighter'; q.fillStyle = '#1a1244'; q.fillRect(-130, -110, 900, 580); q.globalCompositeOperation = 'source-over'; F.forEach((f, i) => { const g = q.createLinearGradient(f.A.x, f.A.y, f.D.x, f.D.y); g.addColorStop(0, 'rgba(135,63,124,0.5)'); g.addColorStop(0.4, 'rgba(48,36,100,0.25)'); g.addColorStop(1, 'rgba(5,4,12,0.75)'); q.fillStyle = g; q.beginPath(); path(f); q.fill(); }); q.restore(); q.lineWidth = 1; for (const f of F) { q.strokeStyle = 'rgba(5,4,12,0.8)'; q.beginPath(); path(f); q.stroke(); edge(f.A, f.B, f.T, true); edge(f.T, f.C, f.D, false); }
  // hers: five moons, each opening a moment after the last
  for (let i = 0; i < 5; i++) {
    const z = easeOut(saiU(o, i * 0.11, 0.55 + i * 0.11)); if (z <= 0.02) continue; const W = ASO_WIDE[i], l = lerp(W[1] * 3.1, W[1], c) * z, M = asoArc(asoP(S.x - 8, S.y), 180 - lerp(W[0] + 40, W[0], z) + 2.4 * Math.sin(t * 3.4 - i * 0.6) * (1 - c), l, 1, W[2] * 1.1), g = M.open * D2R, gp = saiGap(M.mt, M.mq) * D2R, X = M.x + Math.cos(g) * M.r * M.mt, Y = M.y + Math.sin(g) * M.r * M.mt, an = b => Math.atan2(M.y + Math.sin(b) * M.r - Y, M.x + Math.cos(b) * M.r - X);
    q.save(); q.beginPath(); q.arc(M.x, M.y, M.r, g + gp, g - gp + TAU); q.arc(X, Y, M.r * M.mq, an(g - gp), an(g + gp), true); q.closePath(); q.fillStyle = '#5a4650'; q.fill(); q.clip(); for (const [d, col] of [[0.66, '#7c6266'], [0.4, '#a4867a'], [0.16, '#d8bc9c'], [0.05, '#ffe4b4']]) { q.lineWidth = l * W[2] * 2 * d; q.strokeStyle = col; q.beginPath(); q.arc(M.x, M.y, M.r, 0, TAU); q.stroke(); } q.restore();
  } q.restore();
}
FX_KINDS.asoGiantFx = (q, e, u, dt, t) => { const s = View.dispTime(e.a, t) - e.a.t0, v = View.of(e.a.actor); if (!v || !v.p || s < ASW.wide) return; const o = saiU(s, ASW.wide, ASW.wide + 0.75), c = Math.pow(saiU(s, ASW.ring - 0.72, ASW.ring - 0.1), 1.8); if (c >= 1) return; Stage.shrOff = true; asoGiant(q, asoP(v.x, v.y + (v.lift || 0) - 78), o, c, 1, t); };
FX_FLOOR.add('asoGiantFx');

// ---------------------------------------------------------------- poses
Object.assign(ASO_POSES, (() => {
  const A = (...o) => Object.assign({}, ASO_BASE, ...o), B = (...o) => Object.assign({}, ASO_TWO, ...o), P = {}, away = { ln: 0, mx: -88, my: -132, mo: 250, mt: 0.03, mq: 0.998, wx: 92, wy: -58, wlo: 1 }, gone = { bo: 0, mn: 0, wg: -1, ln: 0, hn: 0, bn: 0 };
  P.arO = A(gone, { jy: 150 }); P.arF = A(away, { mn: 0, wg: -1, jy: 148, dk: 1, es: 1, gw: 0, tip: 18, rHx: -15, rHy: -56, ra: 200, lHx: 18, lHy: -60, fa: -30, fg: 1, ff: 3, fb: -2, cl: -12 }); P.arD = A(P.arF, { jy: 30, dk: 0.5, cl: -13 }); P.arL = A(away, { mn: 0, wg: -1, es: 1, gw: 0, drop: 7, tip: 20, lean: 3, ff: 12, fb: -9, rHx: -14, rHy: -40, ra: 130, lHx: 16, lHy: -34, fa: 50, fg: 1, cl: -3 });
  P.arH = A(P.arL, { drop: 0, tip: 10, lean: -1, ff: 8, fb: -6, lHx: 23, lHy: -60, fa: -10, fg: 1.6, pa: -38, sp: 0.5, cl: 2 }); P.arM = A(P.arH, { mn: 1, wg: 0 }); for (let i = 1; i <= 5; i++) P['ar' + i] = A(P.arM, { ln: i, sp: i === 5 ? 0 : 0.5, fg: 4.2, lHx: 23 - (i === 5 ? 2 : 0) });
  const sh = { mx: 1, my: -62, mo: 168, mt: 0.2, mq: 0.9, wx: 0, wy: 0, wlo: 0 }; P.arS = A(P.ar5, sh, { pa: -20, lHx: 21, lHy: -56, tip: 16, cl: 7 }); P.arE = A(sh, { es: 0, gw: 2, tip: 2, cl: 1 });
  // it takes hold of itself; and the two halves shut on it
  P.opA = A({ lean: 5, tip: 22, drop: 5, rHx: 9, rHy: -52, ra: 20, rf: 0.7, gw: 0.4, cl: -3, lHx: 17, lHy: -38 }); P.opB = A(P.opA, { drop: 8, tip: 26, mo: 350, cl: 2, sp: 0.3 }); P.opC = A(P.opB, { mo: 528 }); P.opO = A(gone); P.opW = B(gone, { jy: 96 });
  P.opX = B({ bn: 0, hn: 0, wg: -1, ps: 0, jy: 92, tip: -14, lean: -2, rHx: -27, rHy: -86, ra: 200, rs: -1, lHx: 34, lHy: -76, fa: -20, fg: 0, gw: 2, cl: 6, ff: 2, fb: -1 }); P.opY = B(P.opX, { bn: 5, wg: 1, bg: 1, jy: 84, hr: 32 }); for (let i = 1; i <= 5; i++) P['op' + i] = B(P.opY, { hn: i, jy: 84 - i * 5 });
  P.opU = B(P.opY, { hn: 5, jy: 56, wf: 0.85, bf: 1.2, tip: -18, rHx: -20, rHy: -98, lHx: 31, lHy: -88, hr: 34 }); P.opG = B(P.opU, { jy: 44, wf: -0.7, bf: -0.8, tip: 12, lean: 4, rHx: -30, rHy: -62, ra: 150, lHx: 37, lHy: -54, fa: 20, cl: 14, hr: 28 }); P.opV = B(ASO_POSES.wide, { jy: 34 }); return P;
})());
ARRIVE.asone = {
  len: ASF.end, own: true, keys: [[0, 'arO', 0], [ASF.drop - 0.02, 'arO', 0], [ASF.drop, 'arF', 0.01], [ASF.land - 0.3, 'arD', ASF.land - 0.3 - ASF.drop, 'in'], [ASF.land, 'arL', 0.28, 'out'], [ASF.land + 0.12, 'arL', 0], [ASF.sword + 0.16, 'arH', 0.3], [ASF.sword + 0.17, 'arM', 0.01], ...[1, 2, 3, 4, 5].map(i => [ASF.sword + 0.17 + i * 0.13, 'ar' + i, 0.04, 'in']), [ASF.ring - 0.34, 'ar5', 0], [ASF.ring, 'arS', 0.32, 'in'], [ASF.face, 'arS', 0], [ASF.face + 0.36, 'arE', 0.2], [ASF.back + 0.3, 'arE', 0], [ASF.end, 'idle', 0.6]],
  at(v, s) { return { dx: s < ASF.land ? Math.round((ASO_SKY.x - v.u.x) * (1 - saiS(s, ASF.drop, ASF.land))) : 0, alpha: s < ASF.drop ? 0 : saiU(s, ASF.drop, ASF.drop + 0.16) }; },
};
MOVES.asoOpen.lead = [[0.5, 'opA', 0.46], [0.6, 'opA', 0], [ASW.shut - 0.1, 'opB', 0.4], [ASW.shut + 0.02, 'opC', 0.12, 'in'], [ASW.shut + 0.12, 'opC', 0], [ASW.shut + 0.13, 'opO', 0.01], [ASW.face, 'opO', 0], [ASW.face + 0.01, 'opW', 0.01], [ASW.wide - 0.1, 'opW', 0], [ASW.wide - 0.08, 'opX', 0.01], [ASW.ring - 0.12, 'opX', 0], [ASW.ring - 0.11, 'opY', 0.01], ...[0, 1, 2, 3, 4].map(i => [ASW.ring + 0.02 + i * 0.14, 'op' + (i + 1), 0.02]), [ASW.gust - 0.38, 'op5', 0], [ASW.gust - 0.1, 'opU', 0.26, 'out'], [ASW.gust + 0.1, 'opG', 0.16, 'in'], [ASW.gust + 0.3, 'opG', 0], [ASW.gust + 0.9, 'opV', 0.5], [ASW.end - 0.1, 'two', 0.7]]; MOVES.asoOpen.end = ASW.end;

// ---------------------------------------------------------------- where the camera is
// (for the moment both wings are out it hangs in the middle of the stage)
const asoMid = s => Math.round(112 * saiU(s, ASW.part, ASW.part + 0.01) * (1 - saiS(s, ASW.ring + 0.3, ASW.gust + 0.1)));
const asoArr = t => { const F = View.F, u = F && F.arrive && F.units.find(asoIs); if (!u) return null; const s = t - F.arrive[u.id]; return s >= -0.1 && s < ASF.end ? { s, u, v: View.of(u) } : null; };
const asoCam = (K, s) => { let i = 0; while (i < K.length - 2 && s >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = saiS(s, a[0], b[0]); return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), z: lerp(a[3], b[3], k) }; };
{
  const cam = View.camera; View.camera = function (t) {
    const c = cam.call(this, t), A = asoArr(t); if (!A || !A.v || Settings.motion === 'reduced') return c; const u = A.u, r = asoCam([[0, u.x - 10, u.y - 70, 1.35], [ASF.ins - 0.001, u.x, u.y - 46, 2.5], [ASF.ins, 320, 180, 1], [ASF.drop - 0.4, 320, 180, 1], [ASF.land, u.x - 14, u.y - 62, 1.5], [ASF.ring, u.x - 12, u.y - 58, 1.75], [ASF.ring + 0.2, u.x - 12, u.y - 58, 1.8], [ASF.back, u.x - 6, u.y - 62, 2.7], [ASF.end, c.x, c.y, c.z]], A.s), hw = 320 / r.z, hh = 180 / r.z, P = LPAD / APX; return { x: clamp(r.x, hw - P, 640 - hw + P), y: clamp(r.y, hh - P, 360 - hh + P), z: r.z };
  };
  ART.asone.cineCam = function (V, a, t, c) {
    if (a.id !== 'asoOpen' || Settings.motion === 'reduced') return null; const u = a.actor; return asoCam([[0, c.x, c.y, c.z], [0.6, u.x - 6, u.y - 60, 2.1], [ASW.shut, u.x - 4, u.y - 60, 1.9], [ASW.up + 0.8, 345, 178, 1.02], [ASW.rip, 350, 176, 1.1], [ASW.wide - 0.001, 356, 172, 2.1], [ASW.wide, 320, 180, 1], [ASW.ring - 0.3, 320, 180, 1], [ASW.gust - 0.2, u.x - 44, 176, 1.28], [ASW.gust + 0.5, 340, 178, 1.04], [ASW.end, c.x, c.y, c.z]], V.dispTime(a, t) - a.t0);
  };
  ART.asone.blurK = (v, t) => { const a = View.F && View.F.act; return (a && a.actor === v.u && a.id === 'asoOpen') || asoArr(t) ? 0.1 : 1; };
  const sb = View.drawSlowBack; View.drawSlowBack = function (g, t) { if (this.F && this.F.units.some(asoIs)) { if (saiJobs.Q.length) saiJobs.run(3); Lens.chunky(q => asoSkyDraw(q, t)); } return sb.apply(this, arguments); };
  const rs = View.reset; View.reset = function () { const r = rs.apply(this, arguments); if (this.F && this.F.units.some(asoIs)) { saiMoonSoon(ASO_SKY.r, 1, 1.1); saiMoonSoon(108, 1, 0.8); saiMoonSoon(160, 1, 0.9); asoReels(); } return r; };
}
