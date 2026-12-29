'use strict';
// THE FLINTFOOT (area 2's rare runaway; docs/plan/103-runaways.md). Its body: poses, paint, how it comes in, how it falls. Names of its own start with jrb.
//
// A jerboa: a mouse on a kangaroo's legs. Ears as long as it is, feet that strike sparks off the stones, and a coal on the end of its tail. Its rules and what it does with its turns: runaways-moves.js. Drawn facing right.
//   h ln pt   how high its hips are, how far to its chest, and which way that is (0 level, 90 straight up) · nk nl hd  its neck, and its nose down
//   n. f.     its near foot and its far one: x from its hips, y off the ground, a how far its heel is up (0 flat, 90 on tiptoe) · px py  its hands, from its chest
//   e0 e1 ef  its ears laid back, how they bend, and how far apart · t0 t1 t2  its tail: which way it starts (180 straight back), and how it bends · ey  its eye open · lk it's looking back
const JRB_FUR = rwRamp(['#0c080c', '#24161c', '#432a28', '#6c4434', '#9c6a46', '#cc9a66', '#f2d0a0']), JRB_BEL = rwRamp(['#3a3038', '#74646a', '#b4a49a', '#e8dcc8', '#fffaf0']), JRB_IN = rwRamp(['#2c0c10', '#641c18', '#b03c20', '#ec7c38', '#ffc07c']), JRB_BLK = rwRamp(['#060408', '#120c10', '#241a1e', '#3c2e30']), JRB_COAL = rwRamp(['#6c140c', '#b8300f', '#f06a1c', '#ffae40', '#ffe490', '#fffce8']), JRB_FOOT = rwRamp(['#1c1012', '#40282a', '#76503e', '#b88860', '#f0c890']);
const JRB_L = { th: 10.5, sh: 12.6, mt: 13, toe: 6 };
function jrbRig(p) {
  const H = { x: p.bx, y: -p.h }, C = rwGo(H, p.pt, p.ln), B = rwGo(C, p.nk, p.nl);
  const leg = n => { const on = p[n + 'y'] < 0.6, a = p[n + 'a'], toe = { x: H.x + p[n + 'x'], y: Math.min(-0.6, -p[n + 'y'] - 0.6) }, hk = rwGo(toe, 180 - a, JRB_L.mt), q = { x: H.x + (n === 'f' ? 2 : 0), y: H.y + 1 }, K = rwBend(q, hk, JRB_L.th, JRB_L.sh, -1), d = { x: K.B.x - hk.x, y: K.B.y - hk.y }, t = rwAdd(toe, d); return { S: q, E: K.J, W: K.B, F: t, T: rwGo(t, on ? 4 : -a * 0.75, JRB_L.toe) }; };
  const T = rwTail(rwGo(H, 205 + p.pt * 0.3, 6.5), p.t0, p.t1, p.t2, 11, i => 4.6 - i * 0.12, -2 + (p.lz || 0)), hand = k => { const a = rwAdd(rwGo(C, -40, 3.8), { x: k ? 1.4 : 0, y: k ? -0.6 : 0 }), b = rwAdd(C, { x: p.px + 2.4 + (k ? 1.8 : 0), y: p.py + 1.4 - (k ? 1 : 0) }), J = rwBend(a, b, 4.2, 4.6, -1); return [a, J.J, J.B]; };
  const ear = (dx, da) => { const b = rwGo(rwGo(B, 112 - p.hd, 4.6), -p.hd, dx), L = [b]; let a = 98 - p.hd * 0.7 + p.e0 + da; for (const l of [5, 5, 4.6, 3.6]) { L.push(rwGo(L[L.length - 1], a, l)); a += p.e1; } return L; };
  return { H, C, B, N: leg('n'), F: leg('f'), T, HN: hand(0), HF: hand(1), EN: ear(-1.6, p.ef * 0.5), EF: ear(2.2, -p.ef * 0.5) };
}
function jrbBody(p) {
  const G = jrbRig(p), { H, C, B, N, F, T, HN, HF, EN, EF } = G, snout = rwGo(B, -p.hd - 16, 5), nose = rwGo(B, -p.hd - 19, 8.2), jaw = rwGo(B, -p.hd - 48, 4.4);
  const leg = (K, z, tone, big) => ({ m: [[K.S.x, K.S.y, K.E.x, K.E.y, big ? 6.4 : 5.2, 3.1, 0, 0, 0.35], [K.E.x, K.E.y, K.W.x, K.W.y, 2.7, 1.45, 0, 0.35, 0.65], [K.W.x, K.W.y, K.F.x, K.F.y, 1.5, 1.45, 0, 0.65, 0.9], [K.F.x, K.F.y, K.T.x, K.T.y, 1.7, 1, 0, 0.9, 1]], z, tone, k: 2.4, hair: big ? 22 : 8, len: 3, tuft: 1 });
  const ear = (L, z, tone) => ({ m: L.slice(1).map((b, i) => [L[i].x, L[i].y, b.x, b.y, [1.5, 2.9, 3.3, 2.5][i], [2.9, 3.3, 2.5, 0.8][i], 0, i / 4, (i + 1) / 4]), z, tone, k: 2 });
  const tl = T.length - 1, g = [
    leg(F, -9, -0.15, false), ear(EF, -3, -0.12),
    { m: T.slice(1).map((b, i) => [T[i].x, T[i].y, b.x, b.y, i < 7 ? 1.15 : [1.5, 2.7, 3.1, 2.2][i - 7], i < 6 ? 1.1 : i === 6 ? 1.5 : [2.7, 3.1, 2.2, 0.6][i - 7], 0, i / tl, (i + 1) / tl]), z: -5, k: 1.6, hair: 16, len: 4, tuft: 3 },
    { m: [[HF[0].x, HF[0].y, HF[1].x, HF[1].y, 1.5, 1.2], [HF[1].x, HF[1].y, HF[2].x, HF[2].y, 1.2, 1]], z: -4, tone: -0.12, k: 1.4 },
    // its body: an egg on its end
    { m: [[H.x - 1, H.y, C.x, C.y, 9.2, 6.8, 0, 0, 1], [C.x, C.y, B.x, B.y + 1, 6, 5, 0, 1, 1.3]], z: 0, k: 4, hair: 56, len: 4, fur: -1, tuft: 2 },
    leg(N, 5, 0, true),
    { m: [[HN[0].x, HN[0].y, HN[1].x, HN[1].y, 1.8, 1.3], [HN[1].x, HN[1].y, HN[2].x, HN[2].y, 1.3, 1.1]], z: 6, k: 1.4 },
    { m: [[B.x - 0.5, B.y, B.x + 0.5, B.y, 7.1, 6.9, 0, 0, 0.5], [B.x, B.y, snout.x, snout.y, 5.4, 3.5, 0, 0.5, 0.8], [snout.x, snout.y, nose.x, nose.y, 3.3, 1.6, 0, 0.8, 1], [B.x, B.y, jaw.x, jaw.y, 5, 3.6, 0, 0.2, 0.7]], z: 8, k: 3, hair: 22, len: 3, fur: -1, tuft: 1 },
    ear(EN, 7, 0),
  ];
  a6Sculpt(g, JRB_FUR, (u, v, id, x, y) => {
    const w = 0.24 * (hash2(x | 0, y | 0, 51) - 0.5);
    if (id === 2) return u < 0.6 ? null : u < 0.76 ? JRB_BLK : JRB_COAL; if (id === 1 || id === 8) return v > -0.62 && v < 0.5 && u > 0.06 && u < 0.93 ? JRB_IN : null;
    if (id === 0 || id === 5) return u > 0.66 ? JRB_FOOT : u > 0.34 && v > 0.3 ? JRB_BEL : null; if (id === 4) return v + w > 0.42 && u < 1.12 ? JRB_BEL : v + w < -0.72 ? JRB_BLK : null; if (id === 3 || id === 6) return JRB_FOOT;
    const q = rwT(x - B.x, y - B.y, -p.hd); return q.y + w * 3 > 2.8 || (q.x > 3.4 && q.y > 0.6) ? JRB_BEL : null;
  }, { floor: -1 });
  // its eye: most of its head. Its nose
  const at = (x, y) => rwAdd(B, rwT(x, y, p.hd)), K = { k: PK('#050308'), b: PK('#1c1018'), r: PK('#a04818'), y: PK('#ffb050'), w: PK('#ffffff'), l: PK('#d8b08c'), d: PK('#3c2620') };
  rwStamp(at(2 - 5 * (p.lk || 0), -1.2), p.ey > 0.6 ? ['..ll..', '.kkkk.', 'kkwwkl', 'kkwkkl', 'kkkkyl', '.kkyk.', '..ll..'] : p.ey > 0.2 ? ['......', '..ll..', '.kkkk.', 'kkwkkl', 'kkkkyl', '.lkkl.', '......'] : ['......', '......', '......', 'k....k', '.kkkk.', '..ll..', '......'], K);
  { const n = at(9, 2.4); prPart(); prNoRim(); prDot({ x: Math.round(n.x), y: Math.round(n.y) }, PK('#e88c80')); prDot({ x: Math.round(n.x), y: Math.round(n.y) + 1 }, PK('#6c2c30')); }
  return G;
}
const JRB_B = Object.assign({}, EDG_STAND, { bx: -3, h: 14, ln: 9, pt: 44, nk: 52, nl: 8.4, hd: 4, nx: 6, ny: 0, na: 48, fx: 9, fy: 0, fa: 46, px: 6.4, py: 4, e0: 10, e1: 3, ef: 12, t0: 204, t1: -16, t2: -15, ey: 1, lk: 0, lean: 0, tip: 0, drop: 0 }), JRB_POSES = {};
{
  const W = (n, o, m) => { JRB_POSES[n] = Object.assign({}, JRB_B, m && JRB_POSES[m], o); };
  W('idle', {}); W('home', {}); W('guard', { h: 11, pt: 30, nk: 44, hd: 6, e0: 34, na: 34, fa: 32, nx: 7, fx: 10 });
  // down on its feet, everything folded up; out the other end; up in the air in a ball; and its feet out for the ground
  W('crouch', { h: 9.5, pt: 24, nk: 30, hd: 8, e0: 46, e1: 5, na: 14, fa: 12, nx: 9, fx: 12, t0: 188, t1: -8, t2: -20, px: 6, py: 3 }); W('crouch2', { h: 8, pt: 16, e0: 58 }, 'crouch');
  W('spring', { bx: 6, h: 31, pt: 46, ln: 10.5, nk: 44, nl: 9, hd: -4, e0: 66, e1: 7, nx: -13, na: 78, fx: -10, fa: 74, ny: 0, fy: 0, t0: 232, t1: 4, t2: -8, px: 9, py: -1 });
  W('tuck', { h: 22, pt: 20, nk: 34, hd: 2, e0: 50, e1: -4, nx: 3, ny: 6, na: 36, fx: 7, fy: 8, fa: 30, t0: 176, t1: 9, t2: 8, px: 7, py: 3 });
  W('reach', { h: 26, pt: 8, nk: 34, hd: 8, e0: 30, e1: -8, nx: 15, ny: 2, na: 30, fx: 19, fy: 5, fa: 26, t0: 156, t1: 8, t2: -10, px: 8, py: 4 });
  // drumming: one foot, up and down
  W('drumUp', { h: 14.5, pt: 56, nk: 66, hd: 0, e0: 4, nx: 8, ny: 8, na: 20, px: 5, py: 3, t0: 196 }); W('drumDn', { h: 14, pt: 54, nk: 64, hd: 2, e0: 8, nx: 9, ny: 0, na: 6, px: 5, py: 3, t0: 198 });
  // up on its toes, ears up: what was that
  W('tall', { h: 20, pt: 70, ln: 10, nk: 82, nl: 9.4, hd: -6, e0: -4, e1: 0, ef: 20, na: 66, fa: 64, nx: 4, fx: 7, px: 5, py: 5, t0: 214, t1: -14, t2: -10 });
  // it washes behind its ears
  W('washA', { h: 13, pt: 58, nk: 40, nl: 7.4, hd: 26, e0: 24, e1: -9, px: 9.4, py: -3, ey: 0.4 }); W('washB', { h: 13, pt: 56, nk: 34, nl: 7, hd: 38, e0: 40, e1: -12, px: 8.6, py: -7, ey: 0 }, 'washA');
  W('look', { lk: 1, hd: -10, e0: 26 }, 'tall');
  W('hurt', { h: 19, pt: 66, nk: 92, hd: -22, e0: 40, e1: 14, nx: 9, ny: 5, na: 20, fx: 13, fy: 8, fa: 16, px: 10, py: -2, t0: 226, t1: 8, t2: 14, ey: 0 });
  W('daze', { h: 10, pt: 26, nk: 10, hd: 26, e0: 66, e1: 8, na: 10, fa: 8, nx: 9, fx: 13, ey: 0.4, t0: 192, t1: -4, t2: -6 });
  W('roll', { h: 13, pt: 18, ln: 8, nk: -12, nl: 7, hd: 54, e0: 74, e1: 16, nx: 9, ny: 5, na: 30, fx: 12, fy: 7, fa: 26, px: 5, py: 6, t0: 150, t1: 22, t2: 20, ey: 0 });
  W('lie', { h: 7.4, pt: 2, ln: 10, nk: -8, nl: 8, hd: 14, e0: 84, e1: 6, nx: 15, na: 4, fx: 19, fa: 4, px: 8, py: 5, t0: 184, t1: 2, t2: -4, ey: 0 });
}
function jrbPaint(p, st) { const v = st.a5V, S = v && v.jrbS; let q = p; if (S) q = Object.assign({}, p, { lz: v.rwZ || 0, t0: p.t0 + S.a, t1: p.t1 + S.b * 0.34, t2: p.t2 + S.c * 0.5, e0: p.e0 + S.e, e1: p.e1 + S.e * 0.16 }); prBegin(p.bx - 84, -84, p.bx + 60, 8); const G = jrbBody(q); if (v) v.jrbG = G; }
if (typeof a5Art === 'function') rwArt('flintfoot', JRB_POSES, jrbPaint, { piv: 14, hitY: 18, hitX: 2, light: { k: 0.7 }, rim: '#ffd8a8', smooth: { hold: {} },
  live(p, q, k) {
    // it's never quite still: quick breaths, one ear then the other, its nose going, and the coal on its tail swinging
    p.h += 0.35 * Math.sin(q * 9) * k; p.pt += 1.2 * Math.sin(q * 1.3) * k; const c = ((q % 3.7) + 3.7) % 3.7, e = Math.max(0, 1 - Math.abs(c - 1.2) / 0.16) - 0.7 * Math.max(0, 1 - Math.abs(c - 2.6) / 0.14); p.e0 += 20 * e * k; p.ef += 14 * Math.abs(e) * k; p.t1 += 2.6 * Math.sin(q * 2.1) * k; p.t2 += 5 * Math.sin(q * 2.1 - 0.9) * k; p.px += 0.5 * Math.sin(q * 11) * k;
    const b = ((q % 2.9) + 2.9) % 2.9; if (b > 2.8) p.ey = Math.min(p.ey, 0.1); const l = ((q % 5.3) + 5.3) % 5.3; if (l > 3.9 && l < 4.7) p.hd -= 9 * smooth(clamp(Math.min(l - 3.9, 4.7 - l) / 0.12, 0, 1)) * k;
  },
  state(v, p, t) {
    // its tail and its ears are behind everything it does
    const S = rwLag(v, t, 'jrbS'); S.e = clamp(-S.vy * 0.1, -22, 34);
  },
  art: { mass: 0.6, tall: 44, wide: 50, front: 12, camTall: 60, face: { x: 10, y: -30, size: 24 }, shoulder: () => ({ x: 2, y: -20 }), hurt: (h, p) => ({ pt: p.pt + 24, nk: p.nk + 34, hd: p.hd - 20, e0: p.e0 + 34, ey: 0, h: p.h + 4 }) } });
