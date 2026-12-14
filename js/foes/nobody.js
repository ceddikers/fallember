'use strict';
// THE SECRET BOSS (plan 51): the body, the poses and how they stand. Kit: nobody-moves.js. Uses saiCloth, saiLock, saiBlow and the small
// point helpers of js/foes/saint.js, which must load first.
//
// The look the user picked (tools/nobody-concept.js, nbA, the Traveller): a long coat with the collar up over the mouth, hair over one eye,
// something long wound in old cloth on the back, and both hands in the pockets. In form 1 the hands never come out, whatever happens.
//
// Pose channels over cast.js's: rt the whole upper body turned about the hips (degrees, below 0 backward; -90 flat on the back), hx the hips
// moved along the floor, pk / pl the near / far hand in its pocket (1) or at rHx rHy / lHx lHy (0), cl the coat blown back (0 .. 1), ly the coat
// lying on the floor (0 .. 1), gt how much of the walk is laid over the legs, ey 0 half asleep, 1 shut, 2 looking right at you, ya a yawn,
// sw what he has made of your sword in his hand, from sx sy to tx ty, gl the shine on his fingers, gr the near hand on the thing on his back, co the collar slipped down off the mouth, du dust coming off the sleeve

const NOB = { hip: 21.6, sh: 11.6, thigh: 10, shin: 10, arm: 7.4 };
NOB.ramps = {
  coat: ['#08080d', '#15151f', '#272836', '#5c6078'], coatF: ['#050509', '#0d0d14', '#191a25', '#343747'],
  leg: ['#07070b', '#12121a', '#212230', '#474a60'], legF: ['#040408', '#0c0c13', '#171822', '#2e3040'],
  boot: ['#08070a', '#191519', '#302a30', '#7a6e72'], wrap: ['#3a342f', '#746a5e', '#a89c8a', '#dcd2bf'],
  hair: ['#0a0a10', '#1a1b27', '#31344a', '#8088a8'], skin: ['#5a3a38', '#a8786a', '#dcae94', '#f8dcc4'], mouth: ['#14080c', '#2a0e14', '#5a2028', '#a04850'],
};
NOB.pal = { a: '#5a3a38', s: '#a8786a', S: '#dcae94', T: '#f8dcc4', e: '#0a080e', i: '#58e8b4', G: '#f0fff8', c: '#08080d', C: '#15151f', d: '#272836', D: '#5c6078', k: '#0c0c13', K: '#1c1d29', w: '#746a5e', W: '#c8bda8', b: '#100c0e', B: '#3a3034', g: '#a8acc0', 1: '#0a0a10', 2: '#1a1b27', 3: '#31344a', 4: '#515670', 5: '#8088a8' };
const nobPad = rows => rows.map(r => (r + '................').slice(0, 16));
NOB.head = nobPad([
  '....1..12.......', '..1.1212331.1...', '..121233443121..', '.1212344544321..', '.1233445543432..', '12334454434443..', '123444343454431.', '1234433444S4341.',
  '.234323443SSS31.', '123433234SeeeS..', '.23223s234SSiS..', '..1332as24SSST..', '..12.2assS4SSS..', '..1...assSSSS...', '.......assS.....', '........as......']);
NOB.shut = NOB.head.slice(); NOB.shut[9] = '123433234SSSSS..'; NOB.shut[10] = '.23223s234eeeS..';
NOB.look = NOB.head.slice(); NOB.look[8] = '.234323443eee31.'; NOB.look[9] = '123433234SGiGS..'; NOB.look[10] = '.23223s234SiSS..';
NOB.torso = nobPad([
  '....cdDDddc.....', '...cdDDdKkdDc...', '..cCdDDWKkdDdc..', '..cCdDdwWkdDdc..', '...CddDdwWDDdc..', '...cCdDDdwWDc...', '...cCdDDdCwWc...', '...cCddDdCdDc...', '....cCdDdCdDc...',
  '....cCdDdCdDc...', '....bBBBBBgBb...', '...cCdDDdCdDDc..', '...cCdDDdCdDDc..']);

// ---------------------------------------------------------------- where everything is for a pose
function nobRig(p) {
  const y = -NOB.hip + p.drop - p.air, x = p.hx, rt = Math.abs(p.rt) < 4 ? 0 : Math.round(p.rt / 5) * 5, c = Math.cos(rt * D2R), s = Math.sin(rt * D2R), G = { x, y, rt };
  const V = (a, b) => ({ x: a * c - b * s, y: a * s + b * c }), B = (a, b) => { const q = V(a + p.lean * clamp(-b / 12, 0, 1), b); return { x: x + q.x, y: y + q.y }; }; G.V = V; G.B = B;
  G.sR = B(-4.4, -NOB.sh); G.sL = B(4, -NOB.sh + 0.6); G.neck = B(0, -12.2);
  const L = NOB.arm, reach = (S, H) => { const d = Math.hypot(H.x - S.x, H.y - S.y), m = 2 * L - 0.3; return d > m ? { x: S.x + (H.x - S.x) * m / d, y: S.y + (H.y - S.y) * m / d } : H; };
  const arm = (S, pk, P, E, hx, hy) => { const e0 = V(E[0], E[1]), Pe = { x: S.x + e0.x, y: S.y + e0.y }; if (pk > 0.98) return [Pe, P]; const H = reach(S, { x: hx, y: hy + p.drop - p.air }), q = bwElbow(S, H, L, L); return [saiMix(q, Pe, pk), saiMix(H, P, pk)]; };
  [G.elR, G.hand] = arm(G.sR, p.pk, B(-3.2, 0), [-4.2, 6.4 + p.sh], p.rHx, p.rHy); [G.elL, G.handL] = arm(G.sL, p.pl, B(5, -0.4), [4, 6.2 + p.sh], p.lHx, p.lHy); for (const e of [G.elR, G.elL, G.hand, G.handL]) e.y = Math.min(e.y, -1.6);
  const leg = (h, fx, up) => {
    const H = { x: x + h, y }, F = { x: fx, y: -2 - p.air - up }, d = Math.min(Math.hypot(F.x - H.x, F.y - H.y), NOB.thigh + NOB.shin - 0.05) || 0.01, a = Math.atan2(F.y - H.y, F.x - H.x), k = Math.acos(clamp((NOB.thigh ** 2 + d * d - NOB.shin ** 2) / (2 * NOB.thigh * d), -1, 1));
    const K = { x: H.x + Math.cos(a - k) * NOB.thigh, y: H.y + Math.sin(a - k) * NOB.thigh }, u = Math.hypot(F.x - K.x, F.y - K.y) || 1, m = Math.min(u, NOB.shin) / u; return { H, K, F: { x: K.x + (F.x - K.x) * m, y: K.y + (F.y - K.y) * m } };
  };
  G.front = leg(1.5, p.ff, p.ffy); G.back = leg(-1.5, p.fb, p.fby);
  if (p.tn < 1) for (const q of [G.sR, G.sL, G.neck, G.elR, G.hand, G.elL, G.handL, G.front.H, G.front.K, G.front.F, G.back.H, G.back.K, G.back.F]) q.x *= p.tn;          // (turning round: how wide he is of it just now. nobody4-kit.js) G.ha = Math.round((rt + p.tip) / 8) * 8;
  return G;
}
// a point of the head's map, after its tip (sl: how far the collar has slid from going with the head to going with the body)
function nobOnHead(G, a, b, sl = 0) { const an = lerp(G.ha, G.rt, sl) * D2R, dx = a - 8, dy = b - 16; return { x: G.neck.x + dx * Math.cos(an) - dy * Math.sin(an), y: G.neck.y + dx * Math.sin(an) + dy * Math.cos(an) }; }
// The walk, laid over the legs: d how far they have gone the way they face, w how much of it. A planted foot stays where it was put
const NOB_STEP = 18;
function nobWalk(p, d, w) {
  const foot = ph => { const c = ((ph % 2) + 2) % 2; return c < 1 ? { x: NOB_STEP * (0.5 - c), up: 0 } : { x: NOB_STEP * (c - 1.5), up: 4.5 * Math.sin((c - 1) * Math.PI) }; }, a = foot(d / NOB_STEP + 0.5), b = foot(d / NOB_STEP + 1.5);
  const X = Math.max(a.up ? 0 : Math.abs(a.x - 0.5), b.up ? 0 : Math.abs(b.x + 2)), need = 19.6 - Math.sqrt(Math.max(1, 396 - X * X)); p.ff = lerp(p.ff, a.x + 1, w); p.fb = lerp(p.fb, b.x - 0.5, w); p.ffy += a.up * w; p.fby += b.up * w; p.drop += Math.max(0, need) * w; p.tip += 2 * w * Math.sin(d / NOB_STEP * Math.PI);
}

// ---------------------------------------------------------------- parts
const nobDot = (q, c) => { const x = Math.floor(q.x - PR.ox), y = Math.floor(q.y - PR.oy), i = y * PR.SW + x; if (x < 0 || y < 0 || x >= PR.w || y >= PR.h || PR.col[i]) return; PR.col[i] = c; PR.id[i] = SMEAR; };
// a leg: long and narrow, the boot's toe square to the shin, so a raised leg shows its sole
function nobLeg(L, W, B, dull) {
  const m = saiMix(L.K, L.F, 0.3), d = Math.atan2(L.F.y - L.K.y, L.F.x - L.K.x), u = { x: Math.cos(d), y: Math.sin(d) }, flat = L.F.y > -2.6 && u.y > 0.35, t = flat ? { x: 1, y: 0 } : { x: u.y, y: -u.x }, v = flat ? { x: 0, y: 1 } : u;
  prPart(); prCap(L.H, L.K, 2.3, 1.9, W); prPart(); prCap(L.K, saiMix(L.K, L.F, 0.8), 1.9, 1.5, W); prLine(saiOff(L.K, 0.6, 1), saiMix(L.K, L.F, 0.6), W.h, true);
  const h = saiOff(L.F, v.x * 0.8, v.y * 0.8); prPart(); prCap(m, h, 2.1, 1.7, B); prPart(); prCap(h, saiOff(h, t.x * 3.8, t.y * 3.8), 1.7, 1.1, B);
  prLine(saiOff(h, v.x * 1.2 - t.x * 1.4, v.y * 1.2 - t.y * 1.4), saiOff(h, v.x * 1.2 + t.x * 4.2, v.y * 1.2 + t.y * 4.2), B.d, true);
  const c = { x: u.y, y: -u.x }; prPart(); prNoRim(); prCap(saiOff(m, -c.x * 1.6, -c.y * 1.6), saiOff(m, c.x * 1.8, c.y * 1.8), 0.6, 0.6, B); prDot(saiOff(m, c.x * 1.6, c.y * 1.6), B.h); if (!dull) prDot(saiOff(h, t.x * 2 - v.x, t.y * 2 - v.y), B.h);
}
const nobSleeve = (s, e, h, W, r) => { prPart(); prCap(s, e, r, r - 0.2, W); prPart(); prCap(e, h, r - 0.2, r - 0.5, W); prLine(saiOff(s, -r * 0.5, 0), saiOff(e, -r * 0.5, -0.5), W.h, true); };
function nobHand(h, e, R, fk = 0) { if (fk > 0.05) { const q = castAt(h, Math.atan2(h.y - e.y, h.x - e.x) / D2R), n = 1.6 + 4.2 * clamp(fk, 0, 1); prPart(); prEll(h, 1.8, 1.7, R.skin); prPart(); prNoRim(); prCap(q(0.6, -0.8), q(n, -0.8), 0.8, 0.6, R.skin); prDot(q(n, -0.8), R.skin.h); if (fk < 0.7) { prDot(q(2.2, -1.6), R.skin.h); prDot(q(1.8, 0.8), R.skin.d); } return; } const q = castAt(h, Math.atan2(h.y - e.y, h.x - e.x) / D2R); prPart(); prEll(h, 1.5, 1.4, R.skin); for (const f of [-1, 0, 1]) { prPart(); prNoRim(); prLine(q(1, f), q(3.4, f * 1.4), R.skin.l); } }

// what the shine makes: black, with the colours sliding along its edge
const NOB_OIL = ['#58e8b4', '#f080c8', '#6a8cf8'].map(c => PK(c));
function nobEdge(a, b, R, k, w = 1.5) {
  const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y))), u = { x: (b.x - a.x) / n, y: (b.y - a.y) / n }; prPart(); prCap(a, b, w, w * 0.45, R.coatF);
  for (let i = 2; i < n; i++) if ((i + k) % 7 !== 0) prDot({ x: a.x + u.x * i + u.y * w * 0.6, y: a.y + u.y * i - u.x * w * 0.6 }, NOB_OIL[Math.floor((i + k) / 7) % 3]);
}
// ---------------------------------------------------------------- cloth: the drawn shape, pushed about by chains
const NOB_REST = {};
function nobChains(p, G) {
  const c = p.cl * 46, w = 2 + p.cl * 5;
  return {
    k0: { at: { x: G.x + 3, y: G.y - 3 }, dir: 94 + c, n: 5, seg: 5.6, droop: 0.2, K: 15, Z: 0.36, wave: w * 0.6, wf: 1.9, front: 18 },
    k1: { at: { x: G.x - 4, y: G.y - 4 }, dir: 106 + c, n: 6, seg: 5.6, droop: 0.14, K: 11, Z: 0.3, wave: w, wf: 1.6, front: 14 },
    wr: { at: G.bar, dir: 112 + c, n: 6, seg: 3.4, droop: 0.4, K: 9, Z: 0.24, wave: w * 2, wf: 2.1, front: 14 },
  };
}
function nobBar(p, G) { const b = G.B(3.6, 8.4 - 7 * clamp(Math.abs(G.rt) / 40, 0, 1)), a0 = 246 - 10 * p.cl + G.rt + p.ba; b.y = Math.min(b.y, -3.4); let a = a0, n = 0; while (b.y + Math.sin(a * D2R) * 56 > -3.4 && n++ < 90) a += G.rt < 0 ? 2 : -2; G.bb = b; G.ba = a; G.bar = castAt(b, a)(53); if (p.gr > 0.01) { const H = castAt(b, a)(35), q = bwElbow(H, G.sR, NOB.arm, NOB.arm); G.hand = saiMix(G.hand, H, p.gr); G.elR = saiMix(G.elR, q, p.gr); } return G; }
function nobDraw(p, st, o = {}) {
  castRamps(NOB); const R = NOB.R, ch = NOB.ch, G = nobBar(p, nobRig(p)), { x, y } = G, k = p.cl, ly = clamp(p.ly, 0, 1), C = o.cloth || null, sg = p.fl > 0.5 ? 1 : -1; prBegin(-150, -190, 150, 60);
  if (!NOB_REST.k0) Object.assign(NOB_REST, clothRest(nobChains(NOB_POSES.idle, nobBar(NOB_POSES.idle, nobRig(NOB_POSES.idle)))));
  const sway = (n, u, w = 1) => { const A = NOB_REST[n], P = C && C[n]; if (!P) return { x: 0, y: 0 }; const z = clamp(u, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(z)), f = z - i; const X = lerp(P[i].x, P[i + 1].x, f) - P[0].x - (lerp(A[i].x, A[i + 1].x, f) - A[0].x), Y = lerp(P[i].y, P[i + 1].y, f) - P[0].y - (lerp(A[i].y, A[i + 1].y, f) - A[0].y); return { x: sg * X * w, y: clamp(Y, -14, 4) * w }; };
  const base = NOB_POSES && k * 46 * 0.2, f = q => { q.y = Math.min(q.y, -0.6 - p.air * 0); return q; };
  // a panel of the coat: where it hangs (P), where it lies when they do (L), how far it blows (W), and the chain that pushes it
  const hang = (P, W, L, n, w = 1) => P.map(([a, b], i) => { const u = i / (P.length - 1), s = i ? sway(n, u, w * (1 - ly)) : { x: 0, y: 0 }, g = i ? 0.45 * (1 - ly) : 1, X = a + W[i][0] * k * g, Y = b + W[i][1] * k * g; return f({ x: x + lerp(X, L[i][0], ly) + s.x, y: y + lerp(Y, L[i][1], ly) + s.y }); });
  // the thing on the back: wound in old cloth, tied twice, the end of the cloth loose
  if (p.bo < 0.5) { const q = castAt(G.bb, G.ba), len = 56; for (const [l, j] of [[17, 1.6], [12, 1.2]]) { const a = q(len - 3), P = []; for (let i = 0; i <= 6; i++) { const s = sway('wr', i / 6, l / 17), d = (112 + (j > 1.4 ? 0 : 14)) * D2R; P.push(f({ x: a.x + Math.cos(d) * l * i / 6 + s.x, y: a.y + Math.sin(d) * l * i / 6 + s.y })); } prPart(); prRibbon(P, j, 0.8, R.wrap, { phase: l }); }
    prPart(); prCap(q(0), q(len), 2.2, 2.7, R.wrap); for (let i = 2; i < len; i += 3.4) prLine(q(i, -3), q(i + 2.4, 3), R.wrap.d, true); for (let i = 4; i < len; i += 6.8) prLine(q(i, -2), q(i + 1.4, 1), R.wrap.h, true); for (const i of [len * 0.3, len * 0.84]) { prPart(); prNoRim(); prCap(q(i, -2.8), q(i + 0.8, 2.8), 0.6, 0.6, R.boot); } }
  // the coat's back, to the shins
  saiCloth(hang([[-4, -4], [-6, 4], [-9, 10], [-11, 18]], [[0, 0], [-5, 0], [-10, -3], [-17, -11]], [[-5, 2], [1, 4], [8, 5], [15, 5]], 'k1'), hang([[3, -3], [2, 5], [0, 11], [-1, 18]], [[0, 0], [-2, 0], [-6, 0], [-10, 0]], [[2, -2], [7, 1], [12, 3], [17, 4]], 'k1', 0.8), R.coatF, [[0.4, 0.4, 0.3, 1, 2, 1.2], [0.75, 0.75, 0.2, 0.9, 2, 1]], { pts: 3, deep: 0.16 });
  const far = () => { nobSleeve(G.sL, G.elL, G.handL, R.coatF, 2); if (p.pl < 0.6) nobHand(G.handL, G.elL, R); }; far();
  nobLeg(G.back, R.legF, R.boot, true); nobLeg(G.front, R.leg, R.boot);
  // its front: open from the belt, one long panel either side of the near leg
  saiCloth(hang([[2.4, -4], [3.6, 3], [4.6, 8], [4.4, 16]], [[0, 0], [0, 0], [-8, 0], [-14, -2]], [[1, -3], [5, -2], [9, 0], [12, 3]], 'k0'), hang([[5, -4], [7, 3], [8.4, 8], [9, 15]], [[0, 0], [-4, 0], [-12, 0], [-19, 0]], [[2, -5], [7, -5], [12, -2], [15, 2]], 'k0'), R.coatF, [[0.6, 0.6, 0.1, 0.9, 3, 0.8]], { pts: 1, deep: 0.16 });
  saiCloth(hang([[-5, -5], [-7.4, 3], [-9.4, 9], [-12, 17.4]], [[0, 0], [-4, 0], [-10, -2], [-16, -8]], [[-6, 2], [-2, 4], [3, 5], [8, 5]], 'k1'), hang([[1.8, -5], [1.6, 3], [0.2, 9], [-2, 17]], [[0, 0], [-1, 0], [-5, 0], [-9, 0]], [[-2, -4], [3, -3], [7, 0], [11, 4]], 'k1', 0.85), R.coat, [[0.82, 0.84, 0.05, 0.95, 3, 0.8], [0.52, 0.56, 0.2, 1, 2, 1.5], [0.26, 0.2, 0.4, 1, 0, 1.2]], { pts: 3, deep: 0.16, ph: 0.3 });
  // the body: its rows slid by the lean, or turned whole about the hips
  if (G.rt) { prPart(); prArtRot(NOB.torso, ch, Math.round(x) - 8 + Math.round(p.lean * 0.5), Math.round(y) - 11, G.rt, Math.round(x), Math.round(y)); } else { const n = NOB.torso.length; NOB.torso.forEach((row, j) => { prPart(); prArt([row], ch, Math.round(x) - 8 + Math.round(p.lean * (1 - j / (n - 2))), Math.round(y) - (n - 2) + j); }); }
  const near = () => { nobSleeve(G.sR, G.elR, G.hand, R.coat, 2.2); if (p.pk < 0.6 || p.gr > 0.4) nobHand(G.hand, G.elR, R, p.fk); else { prPart(); prNoRim(); prLine(saiOff(G.hand, -2, 0), saiOff(G.hand, 2, 1), R.coat.h); prLine(saiOff(G.hand, -2, 1), saiOff(G.hand, 2, 2), R.coat.d); } }; const late = p.gr >= 0.4 || p.nr > 0.5; if (!late) near();
  if (p.du > 0.02) { const C2 = [PK('#d8d4dc'), PK('#9c98a8')]; for (let i = 0; i < 9; i++) { const u = (p.du * 1.6 + hash2(i, 3, 1)) % 1; nobDot({ x: G.sR.x - 3 - 7 * hash2(i, 5, 2) - 3 * u, y: G.sR.y - 2 + 4 * hash2(i, 7, 3) + 15 * u * u }, C2[i % 2]); } }
  const e = Math.round(p.ey), hx = Math.round(G.neck.x), hy = Math.round(G.neck.y); prPart(); prArtRot(e === 1 ? NOB.shut : e === 2 ? NOB.look : NOB.head, ch, hx - 8, hy - 16, G.ha, hx, hy);
  const h = (a, b) => nobOnHead(G, a, b), sl = p.co, c = (a, b) => nobOnHead(G, a, b + 2.6 * sl, sl * 0.8);
  if (k > 0.3) for (const [a, b, d] of [[3, 6, 196], [4, 3, 214]]) saiLock(saiBlow(h(a, b), d + G.rt * 0.4, 9 * k, 20), 1.4, R.hair);
  if (p.ya > 0.1) { const m = h(10.2, 12.4 + p.ya * 0.3); prPart(); prEll(m, 1.1 + 0.2 * p.ya, 0.5 + 1.2 * p.ya, R.mouth); if (p.ya > 0.6) prDot(saiOff(m, 0, 1), R.mouth.h); }
  // the collar, up over the mouth, higher behind
  prPart(); prPoly([c(3, 10.4), c(5.4, 11.6), c(13.2, 12), c(13.4, 13.6), c(12, 17.6), c(4, 17.6), c(2.4, 14)], R.coat, 0.6); prLine(c(5.4, 11.6), c(13.2, 12.2), R.coat.h, true); prLine(c(9.6, 12.4), c(8.8, 17), R.coat.d, true); prLine(c(3, 10.6), c(5.4, 11.8), R.coat.h, true);
  if (p.sw > 0.5) { const w = p.rp > 0.5 ? 0.9 : 1.5, sh = Math.floor((p.st || 0) * 14) % 21, M = G.B(2.6, -5), L = Math.hypot(p.tx - p.sx, p.ty - p.sy) || 1, F = { x: G.hand.x + p.tx - p.sx, y: G.hand.y + p.ty - p.sy };
    // coming out of the coat: only what is past its edge shows, and the hilt leads
    const D = Math.hypot(M.x - G.hand.x, M.y - G.hand.y), c = smooth(p.ct), E = c > 0.02 ? saiMix(F, M, c) : F, n = Math.hypot(E.x - G.hand.x, E.y - G.hand.y); if (n > 3) nobEdge(G.hand, E, R, sh, w);
    if (n > 3) { const u = { x: (E.x - G.hand.x) / n, y: (E.y - G.hand.y) / n }, g = saiOff(G.hand, u.x * 2, u.y * 2); prPart(); if (p.rp > 0.5) { prEll(g, 2, 2, R.coatF); for (const [a, k] of [[-1.6, 0], [0, 1], [1.6, 2]]) prDot(saiOff(g, -u.y * a, u.x * a), NOB_OIL[k]); } else prCap(saiOff(g, -u.y * 2.6, u.x * 2.6), saiOff(g, u.y * 2.6, -u.x * 2.6), 0.8, 0.8, R.coatF); } }
  if (p.bw > 0.5 && typeof nobHeld === 'function') nobHeld(p, G, R);          // (form 2, Borrow This) what he has taken out of somebody's hand
  if (p.gl > 0.4) { prPart(); prNoRim(); for (const [a, b, c] of [[1, -1, 0], [2.4, 0, 1], [1, 1, 2]]) prDot(saiOff(G.hand, a, b), NOB_OIL[c]); }
  if (late) near();          // (reaching over the shoulder: in front of the hair, so the hand on it shows)
  // wind off a kick: thin broken streaks on their own rings, fading back along the arc. Nothing glows
  if (p.wd > 0.3) { const W = [PK('#f4f2f6'), PK('#a8a4b8'), PK('#5e5a72')], c0 = { x: x + p.wx, y }, s = Math.sign(p.w0 - p.w1) || 1, A = Math.abs(p.w0 - p.w1); for (let j = 0; j < 6; j++) { const r = p.wr + 1.5 - j * 2.7, e = p.w1 + s * 4 * j, len = A * [1, 0.5, 0.78, 0.34, 0.6, 0.25][j] * p.wd; for (let a = 0; a < len; a++) { const u = a / len; if (u > 0.5 && hash2(Math.floor(a / 5), j, 3) < u - 0.4) continue; nobDot({ x: c0.x + Math.cos((e + s * a) * D2R) * r, y: c0.y + Math.sin((e + s * a) * D2R) * r }, W[u < 0.18 && j < 2 ? 0 : u < 0.55 ? 1 : 2]); } } }
  sprKeep(st, true, o.tint, '#e8e8f4');
}

// ---------------------------------------------------------------- poses
const NOB_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 5, fb: -4, lean: -1, tip: 4, rHx: -6, rHy: -24, lHx: 9, lHy: -24, pk: 1, pl: 1, gr: 0, sw: 0, sx: 0, sy: 0, tx: 0, ty: 0, ct: 0, nr: 0, rp: 0, st: 0, gl: 0, sh: 0, rt: 0, hx: 0, cl: 0, ly: 0, gt: 0, ey: 0, ya: 0, co: 0, du: 0, ba: 0, wd: 0, wr: 25, w0: 40, w1: -50, wx: 1.5, fk: 0, roll: 0, piv: 24, bw: 0, bwa: 0, bwp: 0, bwo: 0, bwf: 0, bwg: 0, bwt: 0, bwl: 1, bwy: 0, bo: 0 });
const NOB_POSES = (function () {
  const A = (...o) => Object.assign({}, NOB_BASE, ...o), P = { idle: A() }; P.home = P.idle; P.guard = P.idle; const T = { adv: 1 };
  // walking: not looking where they are going
  P.walk = A({ gt: 1, lean: 0, tip: -4, cl: 0.12 }); P.walkT = A(P.walk, T); P.back = A({ gt: 1, lean: 0, tip: 4, cl: 0.12, fl: 0 }); P.backT = A(P.back, T);
  P.stopT = A(T); P.peerT = A(T, { rt: 16, lean: 1, tip: 2, drop: 2, ff: 7, fb: -6, ba: 0 }); P.yawnT = A(T, { rt: -8, tip: -20, lean: -1, co: 1, ya: 1, ey: 1, sh: -1.4 });
  const tn = { ff: 1, fb: -1, lean: 0, tip: 8, cl: 0.25, ba: 23 }; P.turnT = A(T, tn); P.turnB = A(T, tn, { fl: 0 }); P.turnH0 = A(tn, { fl: 0 }); P.turnH = A(tn);
  // the three ways out of a blow, eyes shut: right back from the hips, under it, and half a step
  P.dgB = A({ rt: -50, hx: 4, drop: 6, ff: 8, fb: -6, tip: 22, ey: 1, cl: 0.35 }); P.dgU = A({ rt: 45, hx: -3, drop: 8, ff: 6, fb: -8, tip: -20, ey: 1, cl: 0.4 }); P.dgS = A({ rt: -14, hx: -7, ff: 1, fb: -13, drop: 2, tip: 12, ey: 1, cl: 0.55 });
  // asleep on the road: flat on the back, one knee up and the other boot over it; then up without using the hands
  P.nap = A({ rt: -90, hx: -8, drop: 15.6, ff: 8, ffy: 13, fb: 2, ly: 1, tip: 10, ey: 1, lean: 0 }); P.napE = A(P.nap, { ey: 0, tip: 22 });
  P.kipA = A({ rt: -105, hx: -7, drop: 12.6, ff: -8, ffy: 27, fb: -10, fby: 24, ly: 0.6, tip: 26, lean: 0, cl: 0.2 }); P.kipB = A({ rt: -60, hx: -5, drop: 8, ff: 12, ffy: 13, fb: 9, fby: 10, tip: 20, cl: 0.5, lean: 0 });
  P.kipC = A({ rt: 35, hx: -3, drop: 10, ff: 5, fb: -4, tip: 6, cl: 0.5, lean: 0 }); P.kipD = A({ rt: -5, drop: 0, lean: -1, tip: -6, cl: 0.15 });
  P.yawn = A({ rt: -8, tip: -20, co: 1, ya: 1, ey: 1, sh: -1.4 }); P.nod = A({ tip: 12, co: 0.3 });
  // MINE: the eyes come up, and he is there. A high side kick, a low one, a knee, the axe; then he looks at his boot and strolls off backward
  P.catch = A({ ff: 16, ffy: 22, fb: -3, rt: -8, lean: -1, tip: 4, ey: 2, cl: 0.4 }); P.mnUp = A({ lean: 1, tip: -2, ey: 2, cl: 0.2 }); P.mnRun = A(T, { rt: 20, hx: 2, drop: 5, ff: 10, fb: -13, fby: 4, tip: -12, ey: 2, cl: 1 });
  const K = (o, ...q) => A(T, { ey: 0 }, o, ...q), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o);
  P.wH = K({ ff: 5, ffy: 13, fb: -3, lean: -2, tip: 6, cl: 0.3 }); P.cH = K({ ff: 19, ffy: 24, fb: -2, rt: -18, lean: -2, tip: 10, cl: 1 }, W(60, -14)); P.fH = K({ ff: 10, ffy: 22, fb: -2, rt: -12, tip: 8, cl: 0.8 }, W(0, -50, { wd: 0 }));
  P.wL = K({ ff: -7, ffy: 6, fb: -1, drop: 2, rt: 4, tip: 8, cl: 0.3 }); P.cL = K({ ff: 20, ffy: 8, fb: -3, drop: 3, rt: -10, tip: 10, cl: 0.9 }, W(120, 24, { wr: 22 })); P.fL = K({ ff: 13, ffy: 9, fb: -3, drop: 2, rt: -6, tip: 8, cl: 0.7 }, W(60, 10, { wd: 0, wr: 22 }));
  P.wK = K({ ff: -5, ffy: 3, fb: 1, drop: 3, rt: -6, lean: 0, tip: 6, hx: -3, cl: 0.2 }); P.cK = K({ ff: 9, ffy: 14, fb: -2, hx: 6, air: 3, rt: 12, tip: -8, cl: 0.9 }, W(90, -10, { wr: 17, wx: 6 })); P.fK = K({ ff: 8, ffy: 9, fb: -2, hx: 4, rt: 6, tip: 0, cl: 0.7 }, W(30, -20, { wd: 0, wr: 17, wx: 6 }));
  P.wA = K({ ff: 7, ffy: 39, fb: -1, rt: -14, tip: 12, cl: 0.4, ey: 2 }); P.cA = K({ ff: 17, ffy: 1, fb: -7, drop: 5, rt: 22, hx: 2, tip: -10, cl: 1, ey: 2 }, W(-76, 24, { wr: 24 }));
  P.mnDone = K({ ff: 5, tip: 14, cl: 0.2 }); P.mnOut = A({ lean: -1, tip: 2, cl: -0.1, ff: 2, fb: -8 });
  // THE LAST CUT: a hand on it, low and still, the coat up in the wind; at you; the pull that stops; and the hand comes away. A pat on the head, or a heel with his back turned
  P.gpUp = A({ gr: 1, rt: 4, lean: 0, tip: 6, ey: 1, cl: 0.15, ba: 6 }); P.gpHold = A({ gr: 1, ff: 9, fb: -8, drop: 3, rt: 8, tip: 6, ey: 1, cl: 0.3, ba: 8 }); P.gpLow = A({ gr: 1, ff: 13, fb: -12, drop: 7, rt: 20, tip: 0, ey: 1, cl: 1, ba: 2 });
  P.gpRun = A(T, { gr: 1, ff: 12, fb: -15, fby: 5, drop: 6, rt: 30, hx: 2, tip: -10, ey: 1, cl: 1.1, ba: -4 }); P.gpYank = A(T, { gr: 1, ff: 12, fb: -11, drop: 5, rt: 10, hx: 0, tip: -2, ey: 1, cl: 0.9, ba: 24 });
  P.gpNah = A(T, { ff: 5, fb: -4, tip: -14, rt: -6, ey: 0, co: 0.6, cl: 0.05, sh: -2 });
  const pt = { pl: 0, hx: 5, ff: 9, fb: -5, rt: 14, tip: 4, lean: 1, ey: 1, cl: 0.05 }; P.patU = A(T, pt, { lHx: 24, lHy: -36 }); P.patD = A(T, pt, { lHx: 24, lHy: -27, tip: 8 });
  P.hlW = A(T, { fl: 0, ff: 2, fb: 4, fby: 12, drop: 2, rt: 8, tip: 10, ey: 2, cl: 0.2 }); P.hlC = A(T, { fl: 0, ff: 2, fb: -20, fby: 23, rt: 25, hx: 1, tip: -14, ey: 2, cl: 0.9 }, { wd: 1, w0: 110, w1: 196, wx: -1.5 });
  // from form 2, doing your own move (nobTake): a hand out, a tap for each thing he adds to it, and the boot that sends it; an arrow drawn and let go with one hand
  const tk = { pk: 0, rHx: 9, rHy: -31, gl: 1, ey: 0, cl: 0.25 }; P.tkOut = A(tk, { lean: -2, tip: 2 }); P.tkTap = A(tk, { rHx: 8, rHy: -35, lean: -2, tip: -6, cl: 0.4 });
  P.tkW = A(P.wH, { adv: 0, pk: 0.2, ey: 2 }); P.tkK = A(P.cH, { adv: 0, ey: 2 }); P.tkF = A(P.fH, { adv: 0 }); P.tkDraw = A(tk, { rHx: 4, rHy: -22, lean: 1, tip: -2, ey: 2, cl: 0.4, sw: 1, tx: 10, ty: 2 });
P.tkNock = A(tk, { rHx: 9, rHy: -28, tip: 2 }); P.tkAim = A(tk, { rHx: -5, rHy: -28, rt: -6, lean: -2, ff: 8, fb: -6, tip: 4, ey: 2, cl: 0.4 }); P.tkFlick = A(tk, { rHx: -9, rHy: -35, rt: -4, lean: 0, ff: 9, fb: -7, drop: 1, tip: 0, ey: 2, cl: 0.8 }); P.tkNockN = A(tk, { rHx: 4, rHy: -28, tip: 4 });
  // the blade comes out of the coat and goes back into it (ct: how much of it is still in there); a finished spell left hanging with the hand put away; the snap with his back turned; the fist
  const cb = { sw: 1, gl: 0, ey: 1, co: 0 }; P.tkIn = A(tk, cb, { ct: 1, rHx: 4, rHy: -28, tip: 12, rt: 6, lean: 0, cl: 0.3 }); P.tkPull = A(tk, cb, { ct: 1, rHx: 5, rHy: -47, tip: -4, rt: -8, lean: -1, ff: 8, fb: -6, cl: 0.75 });
  P.tkDraw = A(tk, { sw: 1, rHx: 9, rHy: -21, tx: 25, ty: 15, rt: 8, tip: 2, ff: 10, fb: -8, drop: 2, ey: 2, cl: 1 }); P.tkFlk = A(P.tkDraw, T, { rHx: 10, rHy: -22, tx: 26, ty: 13, ey: 1, cl: 0.7, tip: 8 }); P.tkInT = A(P.tkIn, T); P.tkPullT = A(P.tkPull, T, { cl: 0.4, rt: -4 }); P.tkClick = A(T, { tip: 12, ey: 1, cl: 0.5, rt: 4 });
  P.tkWait = A({ tip: 8, ey: 1, cl: 0.9, rt: 2, ff: 7, fb: -5 }); P.tkHang = A(tk, { rHx: -5, rHy: -19, tip: 8, ey: 1, cl: 0.6 });
  const sn = { fl: 0, ba: 23, ff: 5, fb: -4 }; P.tkTurn = A(tk, sn, { fl: 1, ff: 1, fb: -1, rHx: 6, rHy: -34, cl: 0.4 }); P.tkTurnB = A(P.tkTurn, { fl: 0 }); P.tkSnap = A(tk, sn, { nr: 1, rHx: 8, rHy: -47, tip: 8, ey: 1, cl: 0.7 }); P.tkSnapD = A(P.tkSnap, { rHx: 9, rHy: -43, cl: 1 }); P.tkGone = A(sn, { tip: 4, ey: 0, cl: 0.3 });
  P.tkFist = A(tk, { rHx: 13, rHy: -34, tip: 2, ey: 0, ff: 8, fb: -6, cl: 0.3 }); P.tkFistC = A(tk, { rHx: 9, rHy: -31, tip: 8, ey: 1, ff: 8, fb: -6, cl: 0.9 });
  // beaten: a step back, a look down at themself, and over like a plank
  P.fStep = A({ rt: -10, hx: -4, ff: 5, fb: -11, drop: 1, tip: -8, cl: 0.5, ey: 0 }); P.fLook = A({ ff: 2, fb: -3, tip: 18, lean: 0 }); P.fUp = A({ ff: 1, fb: -1, tip: -10, lean: 0, ey: 1 });
  P.fLie = A({ ff: 1, fb: -1, lean: 0, tip: 6, ey: 1 });
  return P;
})();
// over backward as one stiff piece, about the heels: a degrees gone
function nobPlank(p, a) { const s = Math.sin(a * D2R), c = Math.cos(a * D2R); p.hx = -19.6 * s; p.drop = NOB.hip - Math.max(6, 2 + 19.6 * c); p.rt = -a; p.ff = 1; p.fb = -1; p.lean = 0; p.ffy = Math.max(0, 3 * s); p.fby = Math.max(0, 1.5 * s); }
const nobEase = (p, P, w, skip) => { for (const c in P) if (c in p && !(skip && skip.has(c))) p[c] = c === 'ey' ? (w > 0.4 ? P[c] : p[c]) : lerp(p[c], P[c], w); }, NOB_KEEP = new Set(['adv', 'fl', 'bk', 'air']);
ART.nobody = {
  rest: 'idle', mirror: true, poses: NOB_POSES, mass: 1.1, stepSfx: 'nobStep', noSwing: true, hz: 60, hitY: 26, hitX: 5, front: 5, tall: 50, wide: 34, face: { x: 1, y: -40 },
  shoulder: p => ({ x: p.lHx, y: p.lHy }), cloth: p => nobChains(p, nobBar(p, nobRig(p))), draw: nobDraw,
  hurt: (h, p) => ({ rt: p.rt - 16, tip: p.tip - 12, hx: p.hx - 3, fb: p.fb - 5, drop: p.drop + 2, cl: 0.6, ey: 1, sh: -1 }),
  // Standing, half asleep. A slow breath; a boot pushed through the dust; a yawn that slips the collar down; a look at the sky, at nothing.
  idle(p, t, id, ctx) {
    const q = Math.floor(t * 12) / 12, T = t % 17; p.drop += 0.5 + 0.5 * Math.sin(q * 1.3); p.sh += 0.5 * Math.sin(q * 1.3 + 0.6); p.tip += 1.6 * Math.sin(q * 0.45);
    const s = castBump(T, 2.2, 4.4, 0.4, 0.4); p.ff += s * (2 + 3 * Math.sin((T - 2.6) * 4)); p.ffy += s * 0.8; p.tip += 8 * s;
    const y = castBump(T, 7, 9.4, 0.7, 0.5); p.tip -= 25 * y; p.rt -= 8 * y; p.ya += y; p.co += y; p.sh -= 1.4 * y; if (y > 0.4) p.ey = 1; const n = castBump(T, 9.3, 10, 0.2, 0.3); p.tip += 8 * n;
    const u = castBump(T, 12, 15.2, 0.6, 0.6); p.tip -= 16 * u; p.rt -= 4 * u;
    if (ctx && ctx.aimed) { p.ey = 1; p.tip += 6; }          // (not interested)
  },
  state(v, p, t, a) {
    const u = v.u, me = a && a.actor === u, d = (v.x - (v.nobX == null ? v.x : v.nobX)) * (v.flip ? -1 : 1); if (v.nobX == null || (p.gt || 0) < 0.02) v.nobD = 0; else if (Math.abs(d) < 40) v.nobD = (v.nobD || 0) + d; v.nobX = v.x;
    if (p.gt > 0.02) { const n = Math.floor(v.nobD / NOB_STEP + 0.5); nobWalk(p, v.nobD, p.gt); if (n !== v.nobN && v.nobN != null && p.gt > 0.5) { Sfx.play('nobStep'); if (n % 2 && !(v.lift < -30)) Fx.dust({ x: v.x, y: v.y, dir: v.flip ? 1 : -1, n: 2, t0: t }); } v.nobN = n; }
    // the show he puts on with it: the wind gets up round him, the road starts to crack and shake, and then he runs at you
    if (me && a.id === 'nobBluff') { const s = t - a.t0, A = a._nb || (a._nb = { n: 0, c: 0 }), C = [[0.3, 'nobCloth'], [0.55, 'nobGrip'], [0.7, 'nobRise'], [2.5, 'nobCloth'], [2.8, 'nobYank']]; while (A.c < C.length && s >= C[A.c][0]) Sfx.play(C[A.c++][1]);
      while (A.n < 22 && s >= 0.7 + A.n * 0.08) { const k = A.n++ / 22; for (const d of [1, -1]) Fx.dust({ x: v.x + d * (6 + 20 * k), y: v.y, dir: d, n: 2 + Math.round(4 * k), t0: t }); View.shake = { t0: t, amp: 0.5 + 2.2 * k * k, len: 0.14 }; }
      if (s >= 2.8 && !A.y) { A.y = true; View.shake = { t0: t, amp: 4, len: 0.2 }; for (const d of [1, -1]) Fx.dust({ x: v.x, y: v.y, dir: d, n: 10, t0: t }); } }
    if (me && a.take && typeof NobTake !== 'undefined') NobTake.body(v, p, t, a);
    if (u.down || me) return;
    const g = v.nobDg, gh = g ? g.hold || 0 : 0; if (g && t >= g.t0 && t < g.t0 + 0.75 + gh) { const s = t - g.t0, w = s < 0.06 ? easeOut(s / 0.06) : s < 0.34 + gh ? 1 : 1 - smooth((s - 0.34 - gh) / 0.41); nobEase(p, NOB_POSES[g.pose], w, NOB_KEEP); }
    // hit hard: a moment later they look at the dust on their sleeve, and shake it off
    const h = v.hit; if (h && h.fl > 0.8) v.nobDust = h.t0; if (v.nobDust != null && (!g || g.t0 < v.nobDust)) { const s = t - v.nobDust - 0.75, w = castBump(s, 0, 1.5, 0.22, 0.3); if (w > 0) { p.tip += 16 * w; p.rt += 3 * w; p.ya = p.co = 0; p.ey = 0; if (s > 0.5 && s < 0.9) { p.sh -= 2 * Math.abs(Math.sin((s - 0.5) * 16)); } if (s > 0.55) p.du = clamp((s - 0.55) / 0.9, 0, 1) < 1 ? (s - 0.55) / 0.9 : 0; } }
  },
};
smoothArt(ART.nobody, { lag: { cl: 0.12 }, hold: { tip: 0.6, lean: 0.3 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.nobody = { slant: 0.12, line: '#07070c', drop: '#1c1226', fill: ['#ffffff', '#e8fff6', '#9cfad8', '#8a9ae0', '#9a50b8'] };

// anything less than perfect: a miss he leans out of the way of, eyes shut, a different way each time; one that was nearly right he stops on the sole of his boot
{
  const on0 = View.on; View.on = function (e) {
    const num0 = this.num, mine = e.type === 'land' && e.evaded && e.act && e.act.nobMine; if (mine) this.num = function (u, X, Y, txt, ...R) { return num0.call(this, u, X, Y, txt === 'MISS' ? 'MINE' : txt, ...R); };
    if (e.type === 'nobNah') { this.num(e.unit, null, 0, e.flinch ? 'HA!' : 'NAH.', 'taken', e.t + 0.12, { by: e.unit }); Sfx.play(e.flinch ? 'nobHa' : 'nobYawn', 0.1); }
    let r; try { r = on0.call(this, e); } finally { if (mine) delete this.num; if (this.num !== num0) this.num = num0; }
    if (e.type === 'nobBack') { const v = this.of(e.unit); v.hit = { t0: e.t + 0.1, amp: 6, dir: this.dirOf(e.by), fl: 1, hold: 0.06 }; v.flashT = e.t + 0.1; v.lagT = e.t + 0.5; this.num(e.unit, null, 0, e.dmg, 'crit', e.t + 0.1, { by: e.by }); Sfx.play('crit', 0.1); Fx.star({ x: v.x, y: v.y - 28, t0: e.t + 0.1, size: 10 }); Fx.sparks({ x: v.x, y: v.y - 28, dx: this.dirOf(e.by), dy: -0.5, n: 16, t0: e.t + 0.1 }); this.shake = { t0: e.t + 0.1, amp: 4, len: 0.25 }; if (e.unit.down) v.fallT = e.t + 0.1; }
    if (e.type === 'land' && e.evaded && e.act && e.act.target && KITS[e.act.target.kind].art === 'nobody' && e.act.actor.side === 'hero') { const v = this.of(e.act.target); v.nobK = ((v.nobK == null ? -1 : v.nobK) + 1) % 3; const g = e.act.nobMine && e.act.nobMine.good && e.blow.i === e.act.nobMine.i; v.nobDg = { t0: e.t, pose: g ? 'catch' : ['dgB', 'dgU', 'dgS'][v.nobK], hold: g ? 0.5 : 0 }; if (g) { const x = v.x - 17, y = v.y - 24; Sfx.play('nobCatch'); Fx.star({ x, y, t0: e.t, size: 7 }); Fx.sparks({ x, y, dx: -1, dy: -0.3, n: 8, speed: 110, t0: e.t, tones: ['#ffffff', '#d8d4dc', '#8a869a'] }); this.shake = { t0: e.t, amp: 2, len: 0.14 }; } v.hit = null; Sfx.play('nobCloth'); } return r;
  };
}

// ---------------------------------------------------------------- the entrance and the fall
// HOW YOU FIND THEM (ARRIVE, 4.6 s). Asleep in the middle of the road, one boot going to a tune. The boot stops. One eye opens. Their knees come up
// and the legs whip over, and they are standing: nothing about it used a hand. Then they yawn.
ARRIVE.nobody = {
  len: 4.6, there: true, star: true, cam: { dx: 0, dy: -70 },
  keys: [[0, 'nap'], [1.15, 'nap'], [1.2, 'napE', 0.05], [1.8, 'napE'], [2.12, 'kipA', 0.3], [2.22, 'kipA'], [2.36, 'kipB', 0.14, 'in'], [2.52, 'kipC', 0.14, 'lin'], [2.64, 'kipC'], [3.0, 'kipD', 0.34, 'out'], [3.12, 'kipD'], [3.5, 'yawn', 0.36], [4.05, 'yawn'], [4.6, 'idle', 0.5]],
  at(v, s, p) { if (s < 0.95) { const b = Math.abs(Math.sin(s * 7)); p.ffy += 2.5 * b; p.ff += b; } if (s > 2.24 && s < 2.5) p.air = 9 * Math.sin((s - 2.24) / 0.26 * Math.PI); },
  cues: [[2.2, () => Sfx.play('nobCloth')], [2.5, (V, v, t) => { Sfx.play('nobLand'); for (const d of [1, -1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 5, t0: t }); V.shake = { t0: t, amp: 1.4, len: 0.14 }; }], [2.8, () => Sfx.play('nobCloth')], [3.3, () => Sfx.play('nobYawn')]],
};
// HOW THEY GO DOWN (FALL, 2.6 s). A step back. A look down at themself, to see what that was. Then over, flat as a board, hands still in the pockets
FALL.nobody = {
  len: 2.6, lie: 1.4,
  keys: [[0, 'fStep', 0], [0.34, 'fStep'], [0.7, 'fLook', 0.34], [1.15, 'fLook'], [1.4, 'fUp', 0.25], [2.6, 'fUp']],
  at(v, s0, p) { const s = s0 - 1.35; if (s <= 0) return; const k = clamp(s / 0.62, 0, 1), b = s > 0.62 ? 7 * Math.exp(-7 * (s - 0.62)) * Math.abs(Math.sin((s - 0.62) * 13)) : 0; nobPlank(p, 90 * k * k * k - b); p.ey = 1; p.cl = 0.8 * Math.sin(Math.min(1, k) * Math.PI) * k; p.ly = smooth(clamp((s - 0.5) / 0.22, 0, 1)); p.tip = lerp(-10, 8, k); const o = smooth(clamp((s - 0.85) / 0.3, 0, 1)); p.ff += 2 * o; p.ffy = lerp(p.ffy, 0, o); },
  cues: [[0.1, () => Sfx.play('nobStep')], [1.97, (V, v, t) => { Sfx.play('nobFlat'); for (const d of [1, -1]) Fx.dust({ x: v.u.x + 18, y: v.u.y, dir: d, n: 8, t0: t }); V.shake = { t0: t, amp: 2.4, down: true, len: 0.22 }; }]],
};

// ---------------------------------------------------------------- sounds: old boots, a heavy coat
Object.assign(SOUNDS, {
  nobStep(S, t) { S.burst(t, { dur: 0.05, f: 620, f1: 220, type: 'lowpass', gain: 0.12 }); S.burst(t + 0.03, { dur: 0.04, f: 1500, q: 1.2, gain: 0.025 }); },
  nobPull(S, t) { S.swish(t, { dur: 0.2, f0: 900, fp: 3200, f1: 4600, q: 3, gain: 0.1, peak: 0.8, pan: 0.2 }); S.tone(t + 0.16, 0.5, { type: 'triangle', f0: 2350, f1: 2300, gain: 0.05, attack: 0.002 }); S.tone(t + 0.16, 0.4, { type: 'sine', f0: 3560, f1: 3500, gain: 0.025, attack: 0.002 }); },
  nobClick(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 3, gain: 0.2 }); S.burst(t + 0.02, { dur: 0.05, f: 800, f1: 300, type: 'lowpass', gain: 0.25 }); S.tone(t, 0.1, { type: 'triangle', f0: 1250, f1: 1180, gain: 0.06, attack: 0.001 }); },
  nobSnap(S, t) { S.burst(t, { dur: 0.035, f: 2100, q: 2.2, gain: 0.35 }); S.burst(t + 0.004, { dur: 0.05, f: 1100, q: 1.4, gain: 0.16 }); },
  nobOil(S, t) { for (const [d, f] of [[0, 520], [0.07, 390], [0.12, 640]]) S.tone(t + d, 0.09, { type: 'sine', f0: f, f1: f * 1.7, gain: 0.07, attack: 0.004 }); S.burst(t, { dur: 0.06, f: 700, f1: 260, type: 'lowpass', gain: 0.12 }); },
  nobCatch(S, t) { S.burst(t, { dur: 0.05, f: 900, f1: 300, type: 'lowpass', gain: 0.4 }); S.thump(t, { f0: 160, f1: 70, dur: 0.14, gain: 0.3 }); S.tone(t, 0.16, { type: 'triangle', f0: 1500, f1: 1380, gain: 0.05, attack: 0.001 }); },
  nobGrip(S, t) { S.burst(t, { dur: 0.05, f: 1100, f1: 420, type: 'lowpass', gain: 0.22 }); S.tone(t, 0.5, { type: 'triangle', f0: 220, f1: 214, gain: 0.05, attack: 0.004 }); },
  nobRise(S, t) { S.swish(t, { dur: 1.85, f0: 120, fp: 900, f1: 700, q: 0.7, gain: 0.2, peak: 0.92, pan: 0.2 }); S.tone(t, 1.8, { type: 'sine', f0: 46, f1: 92, gain: 0.16, attack: 1.4 }); },
  nobYank(S, t) { S.burst(t, { dur: 0.09, f: 3200, f1: 5200, q: 5, gain: 0.12 }); S.tone(t, 0.12, { type: 'triangle', f0: 1900, f1: 2500, gain: 0.07, attack: 0.002 }); S.thump(t, { f0: 120, f1: 50, dur: 0.2, gain: 0.3 }); },
  nobHa(S, t) { for (const d of [0, 0.15, 0.29]) S.tone(t + d, 0.1, { type: 'triangle', f0: 235 - d * 90, f1: 165 - d * 60, gain: 0.1, attack: 0.008 }); },
  nobCloth(S, t) { S.swish(t, { dur: 0.22, f0: 260, fp: 800, f1: 300, q: 0.8, gain: 0.1, peak: 0.4, pan: 0.3 }); },
  nobLand(S, t) { S.thump(t, { f0: 130, f1: 58, dur: 0.18, gain: 0.28 }); S.burst(t, { dur: 0.08, f: 700, f1: 200, type: 'lowpass', gain: 0.16 }); },
  nobYawn(S, t) { S.swish(t, { dur: 0.7, f0: 300, fp: 620, f1: 260, q: 2.2, gain: 0.05, peak: 0.45, pan: 0.3 }); },
  nobFlat(S, t) { S.thump(t, { f0: 105, f1: 42, dur: 0.3, gain: 0.4 }); S.burst(t, { dur: 0.12, f: 520, f1: 150, type: 'lowpass', gain: 0.26 }); S.burst(t + 0.02, { dur: 0.03, f: 1400, q: 3, gain: 0.1 }); },
});
