'use strict';
// LORD HARU, sword and petals together, as you see it (plan 74, step 5): the tree and its flowers, swords made out of blossom, the petals each
// cut throws, the second him, the branch he rides, the camera and the sounds. The timing: haru3-moves.js. The brush, hrBand: haru2-fx.js.

// ---------------------------------------------------------------- the tree. Worked out once as short pieces of wood and small dabs of blossom, each with when it comes (0 to 1);
// stamped on as that time passes, so once it's grown it costs a few pictures a frame
const HR_OX = 70, HR_TW = 800, HR_TH = 300, HR_JX = 306, HR_JY = 103;          // (the pictures' left edge; where the branch he cuts off joins on)
const hrTreeOf = (() => { let T = null; return () => T || (T = hrTreeMake()); })();
function hrTreeMake() {
  const wood = [], leaf = []; let n = 0; const R = () => hash2(++n, 77, 5);
  const puffs = (x, y, r, t) => { const m = Math.round(r * r * 0.16), lay = Math.floor(R() * 3); for (let i = 0; i < m; i++) { const a = R() * TAU, d = Math.sqrt(R()), dx = Math.cos(a) * d * r * 1.25, dy = Math.sin(a) * d * r * 0.8, h = dy / r + (R() - 0.5) * 0.7, c = h < -0.62 ? 4 : h < -0.2 ? 3 : h < 0.25 ? 2 : h < 0.55 ? 1 : 0; leaf.push({ x: x + dx, y: y + dy, w: 2 + Math.floor(R() * 3), c: R() > 0.975 ? 5 : c, t: t + 0.05 + 0.16 * d + 0.05 * R(), lay }); } };
  const twig = (x, y, a, len, w, t, d) => { const k = Math.ceil(len / 4); for (let i = 0; i < k; i++) { const X = x + Math.cos(a) * 4, Y = y + Math.sin(a) * 4; wood.push({ x, y, X, Y, w: Math.max(1, w * (1 - i / k)), t, old: d < 80 && w < 5 }); x = X; y = Y; t += 0.006; d += 4; a += (R() - 0.5) * 0.5; if (i > 1 && w > 2 && R() > 0.72) twig(x, y, a + (R() > 0.5 ? 1 : -1) * (0.5 + R() * 0.5), len * 0.45, w * 0.55, t, d); } puffs(x, y, 10 + R() * 8, t); if (len > 26) puffs((x + Math.cos(a + 2) * 9), y + 5, 9 + R() * 6, t); };
  const limb = (P, w0, w1, t0, d0, o = {}) => { const S = hrEven(k => { const u = k * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), m = u - i, g = c => { const a = P[Math.max(0, i - 1)][c], b = P[i][c], e = P[i + 1][c], f = P[Math.min(P.length - 1, i + 2)][c]; return 0.5 * (2 * b + (e - a) * m + (2 * a - 5 * b + 4 * e - f) * m * m + (3 * b - a - 3 * e + f) * m * m * m); }; return { x: g(0), y: g(1) }; }, 200, 4); let d = d0; for (let i = 1; i < S.length; i++) { const A = S[i - 1], B = S[i], k = i / S.length, t = t0 + (d - d0) * 0.0016, w = lerp(w0, w1, k); d += 4; wood.push({ x: A.x, y: A.y, X: B.x, Y: B.y, w, t, old: d < 95 || o.old }); if (o.old) continue; if (i % 5 === 2) { const s = R() > 0.42 ? -1 : 1; twig(B.x, B.y, Math.atan2(B.y - A.y, B.x - A.x) + s * (0.6 + R() * 0.7), 16 + R() * 26, w * 0.5, t, d); } if (i % 4 === 0 && d > 60) puffs(B.x + (R() - 0.5) * 10, B.y - w * 0.4 - 4 + (R() - 0.5) * 12, 11 + R() * 8, t + 0.02); } };
  const { x, y } = HR_TREE; limb([[x + 2, y + 1], [x - 3, y - 45], [x + 5, y - 85], [x - 6, y - 128]], 17, 11, 0, 0, { old: true }); for (const [a, b] of [[-16, 3], [-9, 5], [12, 4], [19, 2]]) limb([[x + a * 0.3, y - 14], [x + a * 0.7, y - 4], [x + a, y + b]], 7, 2, 0, 0, { old: true });
  limb([[x - 2, y - 118], [x - 40, 124], [x - 90, 106], [x - 160, 109], [HR_JX, HR_JY]], 10, 5, 0.02, 20); limb([[x - 5, y - 124], [x - 50, 90], [x - 120, 62], [x - 230, 52], [x - 340, 26], [130, 34]], 9, 2, 0.04, 20); limb([[x - 4, y - 126], [x - 14, 96], [x - 40, 50], [x - 30, 6]], 8, 3, 0.03, 20); limb([[x, y - 112], [x + 40, 118], [x + 90, 96], [x + 170, 100]], 8, 3, 0.02, 20); limb([[x - 5, y - 126], [x + 26, 86], [x + 60, 40], [x + 110, 20]], 7, 2, 0.05, 20);
  const m = Math.max(...wood.map(q => q.t)), ml = Math.max(...leaf.map(q => q.t)); for (const q of wood) q.t = q.old ? -1 : q.t / m * 0.72; for (const q of leaf) q.t = 0.14 + q.t / ml * 0.86; wood.sort((p, q) => p.t - q.t); leaf.sort((p, q) => p.t - q.t); return { wood, leaf };
}
const hrCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, hrDab = (g, q, w, c, dx = 0, dy = 0) => { g.fillStyle = c; const L = Math.max(1, Math.ceil(Math.hypot(q.X - q.x, q.Y - q.y) / 2)); for (let i = 0; i <= L; i++) { const x = lerp(q.x, q.X, i / L) + dx + HR_OX, y = lerp(q.y, q.Y, i / L) + dy, r = w / 2; for (let j = -Math.floor(r); j <= Math.floor(r); j++) { const e = Math.sqrt(Math.max(0.2, r * r - j * j)); g.fillRect(Math.round(x - e), Math.round(y + j), Math.max(1, Math.round(e * 2)), 1); } } };
const HR_T = { F: null, C: null };
function hrTreeUp(F, pr) {          // (stamped up to here)
  const T = hrTreeOf(), S = HR_T; if (S.F !== F || pr < S.pr - 1e-6) { S.F = F; S.C = S.C || [0, 1, 2, 3, 4, 5].map(() => hrCv(HR_TW, HR_TH)); for (const c of S.C) c.getContext('2d').clearRect(0, 0, HR_TW, HR_TH); S.iw = S.il = 0; } S.pr = pr; const G = S.C.map(c => c.getContext('2d'));
  while (S.iw < T.wood.length && T.wood[S.iw].t <= pr) { const q = T.wood[S.iw++]; hrDab(G[0], q, q.w + 2, '#120a14'); hrDab(G[1], q, q.w, '#34202e'); if (q.w > 3) { hrDab(G[1], q, q.w * 0.45, '#4e3240', -q.w * 0.16, 0); for (let i = 0; i < q.w * 0.5; i++) { const h = hash2(S.iw, i, 8), g = G[2]; g.fillStyle = h > 0.5 ? '#22141e' : '#7a5460'; g.fillRect(Math.round(q.x + HR_OX + (hash2(i, S.iw, 9) - 0.5) * q.w * 0.8), Math.round(q.y), 1, 2 + Math.round(h * 2)); } } }
  if (pr > 0) while (S.il < T.leaf.length && T.leaf[S.il].t <= pr) { const q = T.leaf[S.il++], g = G[3 + q.lay]; g.fillStyle = HR_K[q.c]; g.fillRect(Math.round(q.x + HR_OX), Math.round(q.y), q.w, q.w > 3 ? 3 : 2); } return S.C;
}
// the outer end of the long branch, the part he cuts off
const hrLimbPic = (() => { let c = null; return () => { if (c) return c; c = hrCv(220, 80); const g = c.getContext('2d'), Y = x => 44 + 5 * Math.sin(x * 0.03) + (200 - x) * 0.03, S = []; for (let x = 200; x > 18; x -= 4) S.push({ x: x - HR_OX, y: Y(x), X: x - 4 - HR_OX, Y: Y(x - 4), w: 2 + 7 * (x / 200) }); for (const q of S) hrDab(g, q, q.w + 2, '#120a14'); for (const q of S) { hrDab(g, q, q.w, '#34202e'); hrDab(g, q, q.w * 0.4, '#5e3e4c', 0, -q.w * 0.2); } for (let k = 0; k < 13; k++) { const x = 14 + k * 13, y = Y(x) + (k % 2 ? 9 : -10) - 2, r = 9 + 5 * hash2(k, 3, 3); for (let i = 0; i < 46; i++) { const a = hash2(i, k, 1) * TAU, d = Math.sqrt(hash2(i, k, 2)), dy = Math.sin(a) * d, h = dy + (hash2(i, k, 4) - 0.5) * 0.8; g.fillStyle = HR_K[h < -0.6 ? 4 : h < -0.1 ? 3 : h < 0.4 ? 2 : 1]; g.fillRect(Math.round(x + Math.cos(a) * d * r * 1.2), Math.round(y + dy * r * 0.8), 2 + (i % 3), 2); } } return c; }; })();
const hrLimbAt = (q, x, y, an, al, from = 0, to = 220) => { q.save(); q.globalAlpha = al; q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (an) q.rotate(an); q.drawImage(hrLimbPic(), from, 0, to - from, 80, from - 200, -44, to - from, 80); q.restore(); };          // (x, y: its thick end)

// how far the tree has come, 0 to 1
function hrGrown(F, u, t) { if (u.hrBloom || u.hrBare) return 1; const a = F.act; if (!a || a.id !== 'hrBloom' || a.actor !== u || !a.hr || !a.hr.tree) return 0; const [x, y] = a.hr.tree.grow, k = clamp((t - a.t0 - x) / (y - x), 0, 1); return k <= 0 ? 0 : Math.max(0.001, 1 - Math.pow(1 - k, 1.5)); }
// the place, behind all of it
function hrPlace(q, v, t) {
  const F = View.F, u = v.u, pr = hrGrown(F, u, t), A = F.act, a = A && A.actor === u && A.hr ? A : null, s = a ? t - a.t0 : 0;
  // the place goes over to the tree's own light (js/fields-gate.js); anywhere else, a dark sheet and a pink glow
  const lit = pr > 0 ? smooth(clamp(pr * 2.2, 0, 1)) * (F.hrCutT != null ? 1 - hrK(t, F.hrCutT + 0.4, 2.4) : u.hrBare ? 0 : 1) : 0;
  if (typeof ugNight === 'function' && ugNight(q, lit, t)) { if (lit > 0) { const own = a && a.hr.thank ? 1 - hrK(s, 0.3, 1.2) : 1; if (own > 0 && !u.hrBare) { q.globalAlpha = own * clamp((lit - 0.5) * 2, 0, 1); q.drawImage(ugDrift(), 0, 0); } q.globalAlpha = 1; } }
  else if (lit > 0) { q.globalAlpha = 0.4 * lit; q.fillStyle = '#0a1238'; q.fillRect(-500, -500, 2000, 1500); q.globalAlpha = 1; q.save(); q.globalCompositeOperation = 'lighter'; const g = q.createRadialGradient(330, 120, 10, 330, 120, 330); g.addColorStop(0, 'rgba(216,70,130,0.2)'); g.addColorStop(1, 'rgba(216,70,130,0)'); q.globalAlpha = lit; q.fillStyle = g; q.fillRect(-100, -100, 840, 560); q.restore(); }
  q.globalAlpha = 1;
}
function hrTree(q, v, t) {
  const F = View.F, u = v.u, pr = hrGrown(F, u, t), C = hrTreeUp(F, pr), A = F.act, a = A && A.actor === u && A.hr ? A : null, s = a ? t - a.t0 : 0; q.imageSmoothingEnabled = false;
  const dr = typeof hrDrain === 'function' ? hrDrain(F, u, t) : 0;          // (his ultimate takes all of it: haru5-fx.js)
  q.globalAlpha = 0.4; q.fillStyle = '#05060c'; q.fillRect(HR_TREE.x - 24, HR_TREE.y + 2, 52, 3); q.globalAlpha = 1; for (let i = 0; i < 3; i++) q.drawImage(C[i], -HR_OX, 0);
  if (pr <= 0) { if (a && a.id === 'hrBloom' && s > a.hr.tree.bud) { const k = clamp((s - a.hr.tree.bud) / 0.2, 0, 1); for (const [x, y] of [[0, 0], [3, 1], [1, -3], [-3, 0], [1, 3]]) hrPet(q, HR_TREE.x - 66 + x * k, 111 + y * k, 0, k); } }
  else {          // the flowers in three lots, swaying; the lots go one after another as he's worn down
    const hp = clamp((u.hp / u.hpMax - 0.12) / (HR_AT2 - 0.12), 0, 1), own = dr > 0 && a && a.hr.thank; if (own) hrLeafOn(q, a, s, t); else for (let l = 0; l < 3; l++) { const al = Math.max(dr < 1 && typeof hrFull === 'function' ? hrFull(F, u, t) : 0, l === 0 ? 0.35 + 0.65 * clamp(hp * 3, 0, 1) : clamp(hp * 3 - l + 0.35, 0, 1)); if (al <= 0 || dr >= 1) continue; for (let i = 0; i < 20; i++) { const far = Math.abs(i * 40 + 20 - HR_OX - HR_TREE.x) / 560, on = dr > 0 ? clamp((1.35 * (1 - dr) - far) * 5, 0, 1) : 1; if (on <= 0) continue; q.globalAlpha = al * on; q.drawImage(C[3 + l], i * 40, 0, 40, HR_TH, i * 40 - HR_OX, Math.round(1.2 * Math.sin(t * 1.2 + i * 0.7 + l * 1.4)), 40, HR_TH); } } q.globalAlpha = 1;
    const W = a && a.hr.wood, gone = F.hrLimb, back = gone == null ? 1 : clamp((t - gone - 1.6) / 0.9, 0, 1), k = Math.min(clamp((pr - 0.45) / 0.4, 0, 1), back); if (k > 0 && !(W && s > W - 0.56)) { if (dr > 0) hrLimbBare(q); if (dr < 0.5) hrLimbAt(q, HR_JX, HR_JY, 0, 1 - 2 * dr, Math.round(200 * (1 - k)), 220); }
  }
  // light going up the trunk from the inside, from where the sword went in
  if (a && a.id === 'hrBloom') { const T = a.hr.tree, k = clamp((s - T.tap) / 0.6, 0, 1), o = 1 - clamp((s - T.grow[0] - 0.5) / 0.8, 0, 1), y0 = HR_TREE.y - 30; if (k > 0 && o > 0) for (let j = 0; j < 3; j++) for (let i = 0; i < 100 * k; i++) jgPx(q, HR_TREE.x + (j - 1) * 4 + 3 * Math.sin(i * 0.11 + j * 2), y0 - i + j * 6, i > 92 * k ? HR_C[0] : HR_C[j === 1 ? 1 : 2], o * (0.5 + 0.5 * Math.sin(i * 0.4 - s * 20) ** 2), j === 1 ? 2 : 1); }
  const K = F.hrStuck; if (K && !(a && a.hr.thank && s >= HR_PULL[0]) && (u.hrBloom || a && a.id === 'hrBloom' && s >= a.hr.tree.go)) { q.globalAlpha = 1; const x = Math.round(K.x), y = Math.round(K.y); q.fillStyle = '#0e0c18'; q.fillRect(x - 12, y - 2, 15, 5); q.fillStyle = '#4a4460'; q.fillRect(x - 11, y - 1, 11, 3); q.fillStyle = '#8a84a4'; for (let i = 0; i < 4; i++) q.fillRect(x - 10 + i * 3, y - 1, 1, 2); q.fillStyle = '#e4bc60'; q.fillRect(x, y - 4, 2, 9); q.fillStyle = '#d4def2'; q.fillRect(x + 2, y - 1, 5, 2); }
  q.globalAlpha = 1;
}
// what's come down: on the ground, and on its way
function hrLitter(q, v, t) { const F = View.F, u = v.u; if (u.hrBare || F.act && F.act.hr && F.act.hr.thank) { F.hrLit = null; return; } const g = hrGrown(F, u, t); if (g < 0.5) { F.hrLit = null; return; } if (F.hrLit == null) F.hrLit = u.hrBloom && !(F.act && F.act.id === 'hrBloom') ? t - 20 : t; const n = Math.min(110, (t - F.hrLit) * 7), al = clamp((g - 0.5) * 3, 0, 1); for (let i = 0; i < n; i++) { const h = k => jgH(i, 41, k); jgPx(q, 60 + 540 * h(1), FIGHT_Y - 52 + 92 * h(2), HR_K[2 + Math.floor(h(3) * 2.6)], 0.75, h(4) > 0.5 ? 2 : 1); } for (let i = 0; i < 34; i++) { const h = k => jgH(i, 23, k), T = 4 + 4 * h(1), k = (t / T + h(2)) % 1; hrPet(q, 60 + 560 * h(3) - 60 * k + 14 * Math.sin(t * (0.9 + h(4)) + i), lerp(70 + 60 * h(5), FIGHT_Y - 30 + 60 * h(6), k), t * 5 + i, al * Math.min(1, k * 8, (1 - k) * 8)); } q.globalAlpha = 1; }

// ---------------------------------------------------------------- a blade of petals: one crescent, its front the way it's going. gap opens it down the middle
function hrCres(q, x, y, an, R, w, flow, al, seed, gap = 0) { const c = Math.cos(an), n = Math.sin(an), arc = (a0, a1, o) => hrBand(q, hrEven(k => { const a = lerp(a0, a1, k), f = (Math.cos(a) - 1) * R * 0.95, s = Math.sin(a) * R + o; return { x: x + c * f - n * s, y: y + n * f + c * s, w: w * Math.pow(Math.max(0.02, Math.cos(a / 1.3 * Math.PI / 2)), 0.6) }; }, 60, 2.5), flow, al, seed); if (gap <= 0) arc(-1.25, 1.25, 0); else { arc(-1.25, -0.08, -gap); arc(0.08, 1.25, gap); } }
const hrGot = (a, b, t) => (b.grade && t >= b.L ? (b.grade === 'clean' ? 1 : -1) : 0), HR_STEEL = { hi: 0.75, lo: -0.75, rt: 0.05, lf: -0.2, p0: -0.25, p1: 0.3, p2: 0, bg: 0.5, draw: -0.05 };
function hrBothFx(q, v, t) {
  const a = View.F.act; if (!a || !a.hr || a.actor !== v.u) return; const R = a.hr, s = jgClock(v, a, t).s, u = v.u, cut = v.hrSl && v.hrSl.a === a ? 1 - clamp((t - v.hrSl.t1) / 0.25, 0, 1) : 1;
  // from "Fall." on, every cut of the sword has petals coming off it: in behind the edge, then on through you, or parted by a clean block
  if (u.hrFell) for (const b of a.blows) {
    const an = HR_STEEL[b.def.hr], d = t - b.L, D = b.def.hrD || b.def.big; if (an == null || d < -0.09 || d > (D ? 0.42 : 0.3) || (a.done && !b.grade)) continue; const g = b.tgt, S = hrSide(a, b), y = g.y - 26 - hrUpOf(g, t), dir = S > 0 ? Math.PI - an : an, k = clamp(d / (D ? 0.42 : 0.3), 0, 1), e = 1 - Math.pow(1 - k, 2.2), ok = hrGot(a, b, t) > 0, go = d < 0 ? -26 - 170 * -d : -26 + (ok ? 12 : D ? 170 : 96) * e, r = (D ? 42 : 31) * (d < 0 ? 0.7 + 0.3 * (1 + d / 0.09) : 1 + 0.35 * e);
    hrCres(q, g.x + Math.cos(dir) * go, y + Math.sin(dir) * go, dir, r, (D ? 14 : 9) * (1 - k), t * 160, cut * (1 - k * k), b.i + 3, ok && d >= 0 ? 4 + 30 * e : 0);
  }
  // a sword he's cut with, flying on
  if (R.fly) for (const [i, f] of R.fly.entries()) {
    const d = s - f.T, z = HR_FLY, b = a.blows.find(q => q.def.hr === 'fly' && Math.abs(q.L - a.t0 - f.L) < 1e-6); if (d < 0 || d > z + 0.3 || (a.done && b && !b.grade)) continue; const cb = a.blows.find(q => q.def.hr !== 'fly' && Math.abs(q.L - a.t0 - f.T) < 1e-6), fr = (cb && cb.tgt) || f.from, to = (b && b.tgt) || f.to, A = { x: fr.x - 12, y: fr.y - 26 }, B = { x: to.x, y: to.y - 26 }, M = f.alone ? { x: A.x - 210, y: A.y - 74 } : { x: Math.max(A.x, B.x) + 128, y: (A.y + B.y) / 2 - 30 }, at = k => ({ x: (1 - k) * (1 - k) * A.x + 2 * k * (1 - k) * M.x + k * k * B.x, y: (1 - k) * (1 - k) * A.y + 2 * k * (1 - k) * M.y + k * k * B.y });
    const k = clamp(d / z, 0, 1), m = 0.75 * k + 0.25 * k * k, p = at(m), p0 = at(Math.max(0, m - 0.04)), p1 = at(Math.min(1, m + 0.04)), an = Math.atan2(p1.y - p0.y, p1.x - p0.x), o = clamp((d - z) / 0.3, 0, 1), ok = b && hrGot(a, b, t) > 0, on = d > z && !ok ? 80 * o : d > z ? 0 : -10 * k; if (k < 1) hrBand(q, hrEven(h => { const w = at(Math.max(0, m - 0.34 * h)); return { x: w.x, y: w.y, w: 9 * (1 - h) }; }, 40), s * 140, cut * 0.9, i + 50);
    hrCres(q, p.x + Math.cos(an) * on, p.y + Math.sin(an) * on, an, 38 * (0.6 + 0.4 * Math.min(1, k * 4)), 12 * (1 - o), s * 200, cut * (1 - o), i + 60, ok ? 5 + 34 * o : 0);
  }
  // blossom coming down out of the tree into his hand, to be a sword
  const H = v.hrHand; if (R.blade && H) for (const [t0, t1] of R.blade) { const k = clamp((s - t0 + 0.12) / (t1 - t0 + 0.12), 0, 1); if (k <= 0 || k >= 1) continue; const top = { x: H.x + 26, y: Math.min(112, H.y - 40) }; hrBand(q, hrEven(z => { const m = clamp(k * 1.8 - z * 0.8, 0, 1); return { x: lerp(top.x, H.x, m) + 9 * Math.sin(m * 7 + s * 9) * (1 - m), y: lerp(top.y, H.y - 4, m), w: 8 * Math.sin(Math.PI * clamp(z, 0.05, 0.95)) }; }, 70), s * 220, 1, 8); }
  // while he waits to draw, everything loose goes into the scabbard, faster and faster
  for (const [k0, c0, who] of [[R.tick, R.cut, 0], [R.tick2, R.cut2, 1]]) {
    if (k0 == null || a.done || s < k0 - 0.05 || s > c0 - HR_GO + 0.16) continue; const E = who ? hrTwoOf(v, t) : v; if (!E) continue; const d = who && R.two.d < 0 ? -1 : 1, X = E.x - d * 9, Y = E.y + (v.lift || 0) * (who ? 0 : 1) - 22, m = clamp((s - k0) / (c0 - HR_GO - k0), 0, 1), o = 1 - clamp((s - c0 + HR_GO) / 0.16, 0, 1), w = (u.hrFell ? 7.5 : 3) * Math.min(1, m * 5 + 0.2) * o, z = s * 6 + 9 * m * m;
    for (const h of [0, 1, 2]) hrBand(q, hrEven(k => { const r = (1 - k) * (74 - 26 * m), an = z + h * TAU / 3 + k * 4.2; return { x: X + Math.cos(an) * r, y: Y + Math.sin(an) * r * 0.52 - (1 - k) * 12, w: w * (0.25 + 0.75 * Math.sin(Math.PI * clamp(k, 0.04, 0.96))) }; }, 60), s * (120 + 160 * m), 1, h + 90);
  }
  // the three waves
  if (R.waves) for (const W of R.waves) {
    const k = clamp((s - W.T + 0.62) / 0.62, 0, 1), thru = clamp((s - W.T) / 0.34, 0, 1); if (k <= 0 || thru >= 1) continue; const up = hrK(s, W.T - 0.62, 0.32), m = Math.pow(k, 2.5), C = R.C, dn = Math.pow(clamp((s - W.T + 0.13) / 0.13, 0, 1), 2);
    for (const d of W.d) { const f = lerp(C.x + 250, C.x - 4, m) - 190 * thru; q.save(); if (d === 'l') { q.translate(2 * C.x, 0); q.scale(-1, 1); } hrWaveAt(q, f, C.y + 14, lerp(20, W.d.length > 1 ? 204 : 184, up) * (1 - 0.55 * thru), s + (d === 'l' ? 3 : 0), (1 - thru) * cut, dn, 84, W.d.length); q.restore(); }
  }
  // the branch: down with him on it, then in two
  if (R.wood && s > R.wood - 0.56) {
    const T = R.wood, k = clamp((s - T + 0.56) / 0.56, 0, 1), m = Math.pow(k, 1.9), o = clamp((s - T) / 0.7, 0, 1), W = hrPt(R.P, Math.min(s, T)), y = u.y + W.gy - (W.z || 0) + 1, x = lerp(HR_JX, W.x + 74, clamp(m * 3, 0, 1)); if (o <= 0) { hrLimbAt(q, x, y, -0.1 * m, 1); hrBand(q, hrEven(z => ({ x: x - 90 + (z - 0.5) * 150 + 26 * m, y: y - 8 - 34 * m * Math.sin(Math.PI * z), w: 8 * m * Math.sin(Math.PI * clamp(z, 0.05, 0.95)) }), 90), s * 180, 1, 70); }
    else if (o < 1) { const e = 1 - Math.pow(1 - o, 2), f = 60 * o * o; hrLimbAt(q, x + 74 * e, y - 30 * e + f, 0.9 * e, 1 - o * o, 100, 220); hrLimbAt(q, x - 60 * e, y - 24 * e + f, -0.8 * e, 1 - o * o, 0, 100); for (const h of [0, 1]) hrBand(q, hrSpin(R.C.x + 10, R.C.y - 4, 40 + 90 * e, 10 + 20 * e, 14 * (1 - o), s * 4 + h * Math.PI, s * 4 + h * Math.PI + 2.8), s * 160, cut, h + 72); }
  }
}

// ---------------------------------------------------------------- the second him: the same drawing, made of petals
const hrStuff = (() => { let c = null; return () => { if (c) return c; c = hrCv(160, 160); const g = c.getContext('2d'); g.fillStyle = HR_K[2]; g.fillRect(0, 0, 160, 160); for (let i = 0; i < 5200; i++) { const h = hash2(i, 1, 6); g.fillStyle = HR_K[h > 0.96 ? 5 : h > 0.84 ? 4 : h > 0.5 ? 3 : h > 0.24 ? 2 : 1]; g.fillRect(Math.floor(hash2(i, 2, 6) * 160), Math.floor(hash2(i, 3, 6) * 160), 2 + (i % 2), 2); } return c; }; })();
function hrTwoOf(v, t) {
  const a = View.F && View.F.act; if (!a || !a.hr || !a.hr.two || a.actor !== v.u) return null; const W = a.hr.two, C = jgClock(v, a, t), s = C.s; let gone = a.done ? clamp((t - a.lastL - (v.hrSl && v.hrSl.a === a ? 0 : 0.35)) / 0.4, 0, 1) : 0; if (W.to != null && !a.done) gone = clamp((s - W.to) / 0.4, 0, 1); if (s < W.from || gone >= 1 || W.to != null && s > W.to + 0.4) return null; if (!W.keys) { W.keys = W.K.map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] })); W.tab = Object.assign({}, HR_POSES, { _sm: null, _blend: null }); }
  const z = a.done ? Math.min(s, a.lastL - a.t0) : s, E = hrPt(W.P, z), M = hrShift(a, z, b => b.def.cp); E.x += M.x; E.gy += M.y; return { W, a, s, gone, x: E.x, y: v.u.y + E.gy, up: hrK(s, W.from, 0.42) };
}
function hrTwo(q, v, t) {
  const O = hrTwoOf(v, t); if (!O) return; const { W, a, s } = O, p = Object.assign({}, poseAt(W.keys, W.tab, 'opn', s)); for (const c in v.p) if (/^s\d/.test(c)) p[c] = v.p[c]; p.nh = v.u.hrFell ? 1 : 0; p.ns = 0; p.bl = 38; p.fl = W.d > 0 ? 1 : 0; p.rip = 0; if (s > W.K[W.K.length - 1][0]) p.sw = 1;
  for (const b of a.blows) if (b.def.cp && b.grade === 'clean' && t > b.L && t < b.L + 0.3) { const e = Math.exp(-(t - b.L) * 13); p.wa -= 40 * e; p.rHx -= 6 * e; p.lean -= 5 * e; }
  const st = W.st || (W.st = {}), key = Object.values(p).map(n => Math.round(n * 4)).join(); if (W.key !== key) { W.key = key; ART.haru.draw(p, st, {}); if (!W.c || W.c.width < st.w || W.c.height < st.h) W.c = hrCv(Math.max(st.w, 160), Math.max(st.h, 120)); W.dirty = true; }
  const g = W.c.getContext('2d'), n = Math.floor(s * 14); if (W.dirty || W.n !== n) { W.dirty = false; W.n = n; const put = () => g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W.c.width, W.c.height); put(); g.globalCompositeOperation = 'source-atop'; const o = -(n * 3 % 160); g.drawImage(hrStuff(), 0, o); g.drawImage(hrStuff(), 0, o + 160); g.globalAlpha = 0.72; g.globalCompositeOperation = 'luminosity'; put(); g.globalAlpha = 0.3; g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ec7ca4'; g.fillRect(0, 0, W.c.width, W.c.height); g.globalAlpha = 1; }          // (his own light and dark kept, or you can't see what it's doing)
  const show = O.up * (1 - O.gone), h = Math.round(st.h * show), k = st.sc || 1; q.globalAlpha = 0.35 * show; q.fillStyle = '#05060c'; q.fillRect(Math.round(O.x) - 15, Math.round(O.y) - 1, 30, 3); q.globalAlpha = 1; q.imageSmoothingEnabled = false; if (h > 0) { q.save(); q.translate(Math.round(O.x), Math.round(O.y)); if (p.fl > 0.5) q.scale(-1, 1); q.drawImage(W.c, 0, st.h - h, st.w, h, st.ox, st.oy + (st.h - h) * k, st.w * k, h * k); q.restore(); }
  if (O.up < 1) hrBand(q, hrEven(z => ({ x: lerp(v.x, O.x, clamp(z * 1.6, 0, 1)), y: O.y - 30 - 40 * Math.sin(Math.PI * z) * (1 - O.up) + 26 * z * z, w: 8 * (1 - O.up) * Math.sin(Math.PI * clamp(z, 0.05, 0.95)) + 1 }), 70), s * 200, 1, 81);
  if (show < 1) for (let i = 0; i < 16; i++) hrPet(q, O.x - 22 + 44 * jgH(i, 3, 1), O.y - k * h - 2 + 7 * Math.sin(i * 2 + s * 9), s * 9 + i); for (let i = 0; i < 9; i++) { const z = (s * 0.9 + jgH(i, 9, 1)) % 1; hrPet(q, O.x + (W.d > 0 ? 1 : -1) * (8 + 34 * z), O.y - 48 + 44 * jgH(i, 9, 2) - 8 * z, s * 8 + i, (1 - z) * show); }
  // its blade's trail, the same as his
  const V = W.V || (W.V = { hrTr: [] }), L = V.hrTr; while (L.length && (t - L[0].t > 0.14 || t < L[0].t)) L.shift(); if (p.sw > 0.5 && O.up >= 1 && O.gone <= 0) { const G = castRig(HRB, p), w = p.wa * D2R, f = { x: O.x, y: O.y, lift: 0 }, h0 = jgWorld(f, p, G.hand), e = jgWorld(f, p, { x: G.hand.x + Math.cos(w) * 42, y: G.hand.y + Math.sin(w) * 42 }); if (!L.length || L[L.length - 1].t < t) L.push({ t, x: h0.x, y: h0.y, a: Math.atan2(e.y - h0.y, e.x - h0.x), len: 42 }); } else L.length = 0; hrTrail(q, V, t); q.globalAlpha = 1;
}

// ---------------------------------------------------------------- him: whether he has a sword just now, and how much of one
{
  const s0 = ART.haru.state; ART.haru.state = function (v, p, t, a) {
    const F = View.F, u = v.u; if (!F.hrPropped3) { F.hrPropped3 = true; if (typeof ugNightPic === 'function' && Stage.field === 'uppergate') { ugNightPic(); ugDrift(); } const P = View.props = View.props || [], add = (y, draw) => P.push({ F, t0: -1, t1: 1e7, y, draw }); add(() => -2e7, (q, t) => hrPlace(q, v, t)); add(() => -5e6, (q, t) => hrTree(q, v, t)); add(() => -9e5, (q, t) => hrLitter(q, v, t)); add(() => -9e4, (q, t) => hrBothFx(q, v, t)); add(t => { const O = hrTwoOf(v, t); return O ? O.y : 1e8; }, (q, t) => hrTwo(q, v, t)); }
    const R = a && a.hr, C = R ? jgClock(v, a, t) : null; p.ns = 0;
    if (R && R.tree) { const T = R.tree, S = HR_TREE.x - HR_TREE.w * 0.6; if (C.s > 1.15 && C.s < T.go) { const h = jgWorld(v, p, castRig(HRB, p).hand); p.bl = clamp(S - h.x, 0, 38); if (!F.hrStuck || C.s < 2.1) F.hrStuck = { x: S - 5, y: h.y }; } if (!F.hrStuck) F.hrStuck = { x: S - 5, y: HR_TREE.y - 28 }; if (C.s >= T.go) p.ns = 1; }
    else if (R && R.thank) hrThankHold(v, p, C);
    else if (u.hrBloom && !u.down) {
      if (!R) p.ns = 1; else if (R.blade) { let b = 0; for (const [t0, t1, t2, L] of R.blade) b = Math.max(b, L * clamp((C.s - t0) / (t1 - t0), 0, 1) * (1 - clamp((C.s - t2) / 0.07, 0, 1))); if (C.w >= 0) b = R.fly && !(v.hrSl && v.hrSl.a === a) ? 54 : 38; b *= 1 - clamp((C.w - 0.42) / 0.14, 0, 1); p.bl = b; p.ns = b < 3 ? 1 : 0; }
      else { if (!R.off) p.bl *= clamp((C.s - 0.02) / 0.2, 0, 1); if (C.s < 0.02 || C.w > 1.25) p.ns = 1; }
    }
    if (R && R.gone && (C.w < 0 ? C.s >= R.gone[0] && C.s < R.gone[1] : R.after && !(v.hrSl && v.hrSl.a === a) && C.w > R.after[0] && C.w < R.after[1])) p.ns = 1;          // (it's out by itself: haru4-fx.js)
    if (R && R.tick != null && !a.done) { const m = clamp((C.s - R.tick) / (R.cut - HR_GO - R.tick), 0, 1); if (m > 0 && C.s < R.cut - 0.09) { p.sy -= 5 * m; p.rHx += m > 0.6 ? 0.8 * Math.sin(C.s * 70) * m : 0; } }
    if (R && R.climb && !a.done) { const [x, y] = R.climb; if (C.s > x - 0.08 && C.s < y + 0.1) p.roll = -82 * hrK(C.s, x - 0.08, 0.12) * (1 - hrK(C.s, y, 0.1)); if (p.roll) p.piv = 6; }
    return s0.call(this, v, p, t, a);
  };
}
HR_MARK.fly = HR_MARK.wood = 1;

// ---------------------------------------------------------------- as each thing happens
{
  const f0 = ART.haru.actFx; ART.haru.actFx = function (V, a, t, due) {
    f0.call(this, V, a, t, due); const v = V.of(a.actor), R = a.hr; if (!v || !R) return; const T0 = a.t0, u = a.actor, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), live = i => a.blows[i] && !(a.done && i >= a.bi), last = live(a.blows.length - 1), H = v.hrHand || { x: u.x - 14, y: u.y - 32 }, burst = (key, T, n, o) => { if (due(key, T)) Fx.kind('hrFly', Object.assign({ x: H.x, y: H.y - 8, ang: -Math.PI / 2, wide: 5, sp: 120, n, seed: n + key.length, fy: u.y + 6, t0: T, life: 0.9 }, o)); };
    if (u.hrBloom && a.id !== 'hrBloom') { if (!R.blade) burst('sg', T0 + 0.05, 12); if (a.done) burst('sx', a.lastL + (R.blade ? 0.46 : 1.25), 16); }
    if (R.blade) R.blade.forEach(([t0, t1], i) => { if (!last && a.done) return; if (due('bs' + i, T0 + t0)) play('hrShed', T0 + t0, { d: t1 - t0 }); if (due('bk' + i, T0 + t1)) play('hrTick', T0 + t1); });
    if (R.fly) a.blows.forEach((b, i) => { if (b.def.hr === 'fly' && live(i) && due('fy' + i, b.L - 0.3)) play('hrRush', b.L - 0.3, { i }); });
    if (R.waves) R.waves.forEach((W, i) => { if (!live(a.blows.findIndex(b => Math.abs(b.L - T0 - W.T) < 1e-6))) return; if (due('wv' + i, T0 + W.T - 0.62)) play('hrWaveS', T0 + W.T - 0.62); if (due('wh' + i, T0 + W.T)) { play('hrCrash', T0 + W.T); if (i === 2) play('hrBurst', T0 + W.T); } });
    if (R.tree) { const T = R.tree; if (due('tp', T0 + T.push[0])) play('hrPush', T0 + T.push[0]); if (due('tt', T0 + T.tap)) play('hrTick', T0 + T.tap); if (due('tb', T0 + T.bud)) play('hrFlick', T0 + T.bud, { i: 5 }); if (due('tg', T0 + T.grow[0])) { play('hrBloomS', T0 + T.grow[0]); V.shake = { t0: T0 + T.grow[0], amp: 5, len: 0.9 }; } if (due('th', T0 + T.tap)) Object.assign(HR_HUSH, { F: V.F, t0: T0 + T.push[1], t1: T0 + T.grow[0] }); }
    if (R.two) {
      if (due('ts', T0 + R.two.from)) play('hrShed', T0 + R.two.from, { d: 0.3 });
      if (last && R.tick2 != null) { const k2 = T0 + R.tick2, c2 = T0 + R.cut2; if (due('sh2', k2 - 0.16)) play('hrHomeS', k2 - 0.16); if (due('tk2', k2)) { play('hrTick', k2); } if (due('go2', c2 - HR_GO)) { play('hrFoot', c2 - HR_GO); Fx.dust({ x: hrPt(R.two.P, R.cut2 - HR_GO).x - R.two.d * 18, y: u.y + hrPt(R.two.P, R.cut2).gy, dir: R.two.d, n: 5, t0: c2 - HR_GO + 0.08 }); } if (due('cut2', c2 - 0.07)) play('hrCutS', c2 - 0.07); }
      if (a.done && !(R.two.to != null && a.lastL - T0 > R.two.to) && due('tx', a.lastL + 0.35)) { const E = hrPt(R.two.P, a.lastL - T0); Fx.kind('hrFly', { x: E.x, y: u.y + E.gy - 28, ang: -1.2, wide: 5, sp: 230, n: 40, seed: 17, fy: u.y + E.gy + 4, t0: a.lastL + 0.35, life: 1.3 }); }
    }
    if (R.wood && live(0)) { const T = T0 + R.wood; for (let i = 0; i < 4; i++) if (due('cl' + i, T0 + 0.58 + i * 0.1)) play('hrStep', T0 + 0.58 + i * 0.1, { i: i % 2 }); if (due('wc', T - 0.62)) { play('hrCutS', T - 0.62); play('hrKnock', T - 0.55, { i: 0 }); } if (due('wl', T - 0.56)) { V.F.hrLimb = T; Fx.kind('hrLine', { x0: HR_JX + 14, x1: HR_JX - 22, y: HR_JY - 6, sl: 0.5, w: 3, t0: T - 0.56, life: 0.3 }); Fx.kind('hrFly', { x: HR_JX, y: HR_JY, ang: 1.6, wide: 2.4, sp: 150, n: 22, seed: 12, t0: T - 0.56, life: 1.1 }); } if (due('ww', T - 0.45)) play('hrWaveS', T - 0.55); if (due('wd', T)) { play('hrCrash', T); play('hrKnock', T, { i: 1 }); } }
  };
  const c0 = ART.haru.cineCam; ART.haru.cineCam = function (V, a, t, c) {
    if (!a.hr || !(a.id === 'hrBloom' || HR_BOTH.includes(a.id))) return c0.call(this, V, a, t, c); if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null; const s = t - a.t0, R = a.hr, u = a.actor; let r = null; const mix = (x0, x1, i, o, x, y, z) => { const k = hrK(s, x0, i) * (1 - hrK(s, x1, o)), q = r || c; if (k > 0) r = { x: lerp(q.x, x, k), y: lerp(q.y, y, k), z: lerp(q.z, z, k) }; };
    if (R.tree) { mix(0.7, 3.4, 0.7, 0.35, HR_TREE.x - 46, u.y - 62, 1.85); mix(3.4, R.B[2] + 0.4, 0.45, 0.5, AW / 2, u.y - 110, 1); return r; }
    if (R.wood) { mix(0.25, R.wood - 0.1, 0.4, 0.5, AW / 2, u.y - 108, 1); return r; }
    if (R.two) { mix(0.4, R.cut2 + 0.35, 0.4, 0.4, AW / 2 - 40, u.y - 60, 1.15); mix(R.tick - 0.1, R.cut2 + 0.1, 0.5, 0.4, (R.g1.x + R.g2.x) / 2 + 34, (R.g1.y + R.g2.y) / 2 - 38, 1.35); return r; }
    if (R.fly) mix(0.3, R.tick - 0.1, 0.4, 0.4, AW / 2 - 50, u.y - 72, 1.15); return c0.call(this, V, a, t, r || c) || r;
  };
}
Object.assign(SOUNDS, {
  hrPush(S, t) { S.noise(t, 0.7, { filter: 'bandpass', f0: 900, f1: 340, q: 3, gain: 0.2, attack: 0.1 }); S.thump(t + 0.62, { f0: 150, f1: 50, dur: 0.16, gain: 0.34 }); S.burst(t + 0.62, { dur: 0.02, f: 700, q: 3, gain: 0.2 }); },
  hrBloomS(S, t) { S.thump(t, { f0: 90, f1: 28, dur: 0.9, gain: 0.5 }); S.noise(t, 1.9, { filter: 'bandpass', f0: 500, f1: 4200, q: 0.6, gain: 0.26, attack: 0.9 }); [523, 659, 784, 988, 1175, 1568, 1976].forEach((f, i) => S.ring(t + 0.1 + i * 0.13, { f, dur: 1.6, gain: 0.026, parts: [1, 2, 3.01] })); S.tone(t, 1.8, { type: 'sine', f0: 65, f1: 131, gain: 0.16, attack: 0.5 }); },
});
