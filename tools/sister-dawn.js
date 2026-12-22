'use strict';
// PLAN 69, step 1, third round (2026-12-22, the user: "can we go even cuter, look at hoyoverse female character designs"). What their
// girls share, taken as method and not as anybody's look: a shape on top of the head you know from far off, big hair that changes
// colour toward its ends, long locks either side of the face, large two-coloured eyes, a tiny waist and then a flare, sleeves too
// big, and ONE idea in all of it. Hers is first light: violet to rose to gold, in her hair, her eyes and her skirt.
// Her own shape: half a sun coming up behind her head. (Two flame-shaped tufts of hair were tried first and read as fox ears.)
//   siG  Down: long loose hair      siH  Twin tails      siI  Short, with two long front locks
const DW_HEAD = {
  SE: ['................', '.....444444.....', '...4455555444...', '..445545555544..', '.44545455554544.', '.45454555545454.', '4454554554545443', '4434544555445443', '3444554545545344', '344S454S454S3443', '334SS3SSS3SSS343', '234SeeSSSSeeS433', '233SiUSSSSiUS332', '232SiXSSSSiXS32.', '2.2xxSSSSSSxxa..', '....sSSSSSSSs...', '......SSSSS.....', '................'],
  E: ['................', '....444444......', '..4445555444....', '.444555555444...', '444555554555443.', '4455455554555443', '4555455545545543', '4555455455455443', '3455455454553S3.', '3445445445S4SS..', '3344434S3SSSSS..', '2344323SSSSeeS..', '2334332SSSSiUS..', '1233232SSSSiXS..', '.12222.SSSSxxa..', '..1.1..sSSSSs...', '........SSSS....', '................'],
};
const DW_TORSO = {
  SE: ['..............', '....qrrrq.....', '...qrrtrrq....', '..pqrtGtrqp...', '..pqrtGtrqp...', '...pqrGtrq....', '...pqrGtrq....', '....prGrq.....', '....kKyJk.....', '....pqrrp.....', '..............', '..............', '..............', '..............', '..............', '..............'],
  E: ['..............', '.....qrrq.....', '....qrrtrq....', '....qrrtGq....', '....qrrtGq....', '....pqrtGq....', '....pqrtGq....', '.....prrG.....', '.....kKJy.....', '.....pqrp.....', '..............', '..............', '..............', '..............', '..............', '..............'],
};
const DW_LEGS = {
  SE: ['.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nNMn.67....', '......nMn.67....', '......nMn.67....', '......nMn.67....', '.....lLyl.lL....', '.....oOQo.898...', '.....oOQo.898...', '.....oOOQo8998..', '.....ooooo88888.'],
};
const DW_PAL = {
  hair: ['#6a5a94', '#9486bc', '#b3a4d8', '#dacdf2', '#fdfaff'], streak: ['#ff9a9a', '#e07ae0'], skin: ['#d08a78', '#f6c8a8', '#ffecd8'], eye: '#40205a', iris: '#8a4ae0',
  shirt: ['#cdbfae', '#ffffff'], coat: ['#3a2064', '#5a3592', '#7e52bc', '#a77adf', '#d2b2f6'], trim: ['#d8963a', '#ffdc7a'], leather: ['#b85a5a', '#f59a8a'], belt: '#3a2018', buckle: '#fff0a8',
  scarf: ['#a81e3c', '#ee4458', '#ff8e84'], legs: ['#2a1c44', '#443060', '#62488a'], boots: ['#7a3444', '#c65a62', '#f08c80'], plate: ['#7a3444', '#c65a62', '#f08c80', '#ffb8a4'],
};
const DWN = { silver: ['#ab9ed2', '#cfc4ea', '#ebe4fa', '#ffffff'], shade: ['#7e70aa', '#a99bcf', '#c8bce4', '#e0d8f4'], rose: ['#d488a8', '#f6aebc', '#ffc4c0', '#ffe2d8'], peach: ['#c8584a', '#ff9a6a', '#ffbe84', '#ffe0ae'], gold: ['#d8702a', '#ffb648', '#ffe07e', '#fffbe0'] };
const dwR = k => GCH_R(DWN[k]);
// a lock of hair that turns from silver to rose to peach to gold on its way down, all one shape (no line between the colours)
function dwLock(P, W, far, from = 0.42) {
  const n = P.length - 1, c = [far ? 'shade' : 'silver', 'rose', 'peach', 'gold'], at = [0, from, from + (1 - from) * 0.36, from + (1 - from) * 0.68, 1].map(v => Math.round(v * n));
  prPart(); for (let i = 0; i < 4; i++) if (at[i + 1] > at[i]) prChain(P.slice(at[i], at[i + 1] + 1), W.slice(at[i], at[i + 1] + 1), dwR(c[i]), 0.8);
}
const dwSway = J => clamp((J.scarf[J.scarf.length - 1].x - J.scarf[0].x) * GC.ART_S * 0.25, -7, 2);
function dwCurve(x, y, bk, dn, w, J, t, k, o = {}) {
  const P = [], W = [], n = 11, sw = dwSway(J);
  for (let i = 0; i <= n; i++) { const u = i / n; P.push({ x: x - bk * Math.sin(u * 1.5) + sw * u * (o.sw ?? 0.5) + Math.sin(t * 2.6 - u * 4 + k * 1.7) * 0.9 * u + (o.flick || 0) * Math.max(0, u - 0.72) * 3.4, y: y + dn * Math.pow(u, o.p || 1.25) - (o.lift || 0) * Math.sin(Math.min(1, u * 2.4) * Math.PI) }); W.push(Math.max(0.4, w * (0.62 + 0.62 * Math.sin(Math.min(1, u * 1.55) * Math.PI * 0.55)) * (1 - Math.pow(u, 3)))); }
  return [P, W];
}
// her own shape: half a sun coming up behind her head, a thin gold ring with small flames for rays. lit: 0 (she has lost the fire) .. 1
function dwSun(st, t, lit = 1) {
  const x = st.at.hx + 7.4, y = st.at.hy + 7, r = 9.6, ring = [], g = lit > 0.5 ? dwR('gold') : GCH_R(['#5c4e88', '#9486bc', '#bdb0dc', '#dcd2f2']);
  for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.06 - i / 14 * 1.12); ring.push({ x: x + Math.cos(a) * r, y: y - Math.sin(a) * r }); }
  if (lit > 0.1) for (let k = 0; k < 7; k++) { const a = Math.PI * (0.98 - k / 6 * 0.96), big = k % 2 ? 0.72 : 1, h = (4.6 * big + Math.sin(t * 8 + k * 2.1) * 0.6) * lit, w = 1.5 * big + 0.2, c = Math.cos(a), n = Math.sin(a), at = (d, o) => ({ x: x + c * (r + d) - n * o, y: y - n * (r + d) - c * o }), tip = at(h, Math.sin(t * 6 + k) * 0.5); tip.y -= Math.abs(c) * 1.4;
    prPart(); prPoly([at(-0.4, -w), at(h * 0.45, -w * 0.75), tip, at(h * 0.45, w * 0.75), at(-0.4, w)], k % 2 ? dwR('peach') : dwR('gold'), 0.8); }
  prPart(); prChain(ring, ring.map(() => 0.95), g, 0.9);
}
// the skirt: two petals' worth of colour over a white frill, each a little longer than the last
function dwSkirt(st, J, pals, L = 7.6, w = 8) {
  const x = st.at.cx - 0.2, y = st.at.cy, sw = dwSway(J) * 0.35, ply = (len, wd, R, dip) => { const hx = x + sw * (len / L), hy = y + len; prPart(); prPoly([{ x: x - 2.9, y: y + 0.4 }, { x: x + 2.9, y: y + 0.4 }, { x: x + 4.4, y: y + 2 }, { x: hx + wd, y: hy - 1.2 }, { x: hx + wd * 0.5, y: hy + dip }, { x: hx - wd * 0.5, y: hy + dip }, { x: hx - wd - 0.2, y: hy - 1 }, { x: x - 4.6, y: y + 2 }], R, 0.5); return [hx, hy]; };
  ply(L, w, { d: PK('#d8c0c8'), m: PK('#fff0ec'), l: PK('#ffffff'), h: PK('#ffffff'), sep: PK('#a06a8a'), rgb: hexRGB('#fff0ec') }, 0.5);
  ply(L - 1.2, w - 0.3, GCH_R(['#e07a78', '#ff9a86', '#ffbe98', '#ffe2b8']), 0.5);
  const [hx, hy] = ply(L - 3, w - 1.1, pals.R.coat, 0.5), g = PK('#ffdc7a'), W = w - 1.1, H = [[-W + 0.4, -1.6], [-W * 0.5, -0.5], [W * 0.5, -0.5], [W - 0.5, -1.7]];
  for (let i = 0; i < 3; i++) prLine({ x: hx + H[i][0], y: hy + H[i][1] }, { x: hx + H[i + 1][0], y: hy + H[i + 1][1] }, g, true);
  for (const q of [-0.45, 0.3]) prLine({ x: x + q * 4, y: y + 1.6 }, { x: hx + q * W, y: hy - 0.6 }, pals.R.coat.d, true);
}
// a sleeve that opens like a bell and nearly swallows her hand
function dwBell(H, S, pals, k = 1) {
  const L = Math.hypot(S.x - H.x, S.y - H.y) || 1, u = { x: (S.x - H.x) / L, y: (S.y - H.y) / L }, n = { x: -u.y, y: u.x }, q = (a, b) => ({ x: H.x + u.x * a + n.x * b, y: H.y + u.y * a + n.y * b }), l = Math.min(5.4, L * 0.85);
  prPart(); prPoly([q(l, 1.5), q(l * 0.5, 2.1 * k), q(-0.2, 3.3 * k), q(-0.7, 0), q(-0.2, -3.3 * k), q(l * 0.5, -2.1 * k), q(l, -1.5)], pals.R.sleeve, 0.7);
  prLine(q(0, 3.2 * k), q(-0.5, 0), PK('#ffdc7a'), true); prLine(q(-0.5, 0), q(0, -3.2 * k), PK('#ffdc7a'), true); prPart(); prEll(q(-1.3, 0), 1.15, 1.05, pals.R.hand);
}
function dwWrap(st, pals, J) {          // the scarf, tied once at the side in a soft knot
  const x = st.at.hx + 8, y = st.at.hy + 19, R = pals.R.scarf, hi = PK('#ffb0a4');
  prPart(); prEll({ x: x - 2.4, y: y + 0.4 }, 2.7, 1.7, R); prEll({ x: x + 2.4, y: y + 0.4 }, 2.6, 1.6, R); prEll({ x, y: y + 0.9 }, 3.4, 1.6, R); prLine({ x: x - 3.4, y: y - 0.4 }, { x: x - 1, y: y + 0.3 }, hi, true); prLine({ x: x + 1.4, y: y + 0.2 }, { x: x + 3.4, y: y - 0.4 }, hi, true);
}
const DW_HAIR = {
  G: { back: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy; [[-3, 7, 9, 25, 3.1, 1, -1.2], [-5.4, 6, 12, 21, 2.7, 0, -1.6], [1.5, 9, 2, 22, 2.7, 1, 0.8], [-6, 5, 14, 15, 2.1, 0, -2]].forEach(([sx, sy, bk, dn, w, far, fl], k) => dwLock(...dwCurve(x + sx, y + sy, bk, dn, w, J, t, k, { flick: fl }), far)); },
    front: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy; dwLock(...dwCurve(x - 5.4, y + 9, 1.6, 13, 1.45, J, t, 5, { sw: 0.2, flick: -0.6 }), 0, 0.5); dwLock(...dwCurve(x + 6.2, y + 9.5, -0.8, 10.5, 1.15, J, t, 6, { sw: 0.2, flick: 0.6 }), 1, 0.5); } },
  H: { back: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy; dwLock(...dwCurve(x + 6.6, y + 6.4, -4.4, 19, 2.3, J, t, 1, { lift: 3, sw: 0.3, flick: 1.4 }), 1, 0.38); },
    front: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy; dwLock(...dwCurve(x - 6.2, y + 5.6, 10, 18, 2.3, J, t, 3, { lift: 3, flick: -2.4 }), 1, 0.36); dwLock(...dwCurve(x - 6.4, y + 5.6, 7, 22, 2.9, J, t, 2, { lift: 3.4, flick: -1.4 }), 0, 0.38); cuBow(x - 6, y + 5.2, J, 0.95); cuBow(x + 6.6, y + 5.8, J, 0.7);
      dwLock(...dwCurve(x - 4.6, y + 10, 0.6, 9, 1.1, J, t, 5, { sw: 0.15 }), 0, 0.55); } },
  I: { back: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy; [[-5.6, 10, 5, 8, 2.4, 1, -1.8], [-4, 11, 2.4, 8.4, 2.4, 0, -1.4], [4, 11, -1, 7.4, 2, 1, 1.2]].forEach(([sx, sy, bk, dn, w, far, fl], k) => dwLock(...dwCurve(x + sx, y + sy, bk, dn, w, J, t, k, { flick: fl }), far, 0.5)); },
    front: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy; dwLock(...dwCurve(x - 5.4, y + 9, 2, 17, 1.6, J, t, 5, { sw: 0.3, flick: -0.6 }), 0, 0.45); dwLock(...dwCurve(x + 6.2, y + 9.5, -1, 14.5, 1.3, J, t, 6, { sw: 0.3, flick: 0.6 }), 1, 0.45); } },
};
const DW_IDLE = gcFlat(GC.PP.guard, { lunge: 0, rest: 1, stOn: 0, face: 1, fl: 1 });
const DW_ACT = gcFlat(ashPose([8, 14, 3], [17, -13, 0, 3], [31, 8, 57], [0, 0.5], -0.5, [-15, -14, 74]), { adv: 0, face: 1, fl: 1 });
const DW_MAPS = Object.assign({}, HERO_GC_MAPS, { head: Object.assign({}, HERO_GC_MAPS.head, DW_HEAD, { tag: 'dawn' }), torso: Object.assign({}, HERO_GC_MAPS.torso, DW_TORSO), legs: Object.assign({}, HERO_GC_MAPS.legs, { stand: Object.assign({}, HERO_GC_MAPS.legs.stand, DW_LEGS) }) });
function dwLook(k, h) {
  const mk = (id, rest, sol) => { let cur = null;
    const pals = siPal(Object.assign({ maps: DW_MAPS }, DW_PAL, { noSkirt: true })); pals.scarfEnds = { *[Symbol.iterator]() { if (cur) { dwSun(cur.st, cur.t, 1); DW_HAIR[h].back(cur.st, cur.J, cur.t); } } };          // (the rig draws her scarf's ends behind her body: her long hair goes there)
    ART[id] = Object.assign(Object.create(ART.heroGC), { rest: 'idle', poses: Object.assign({}, GCH.poses, { idle: rest, home: rest, ready: rest }), mirror: true, idle() {}, live: null,
      draw(p, st, o = {}) { const J = gcSolve(p), t = o.t ?? (App.wall || 1.2); cur = { st, J, t };
        GC.hunterFrame(st, J, pals, gcFrameInfo(p, J, t, p.stOn > 0.5, {}), { rim: '#fff0dc', post: () => {
          const posed = p.stOn > 0.5; dwSkirt(st, J, pals); if (st.hand && !posed) dwBell(st.hand, { x: st.at.cx + 1, y: st.at.cy - 7 }, pals, 1.2); if (posed && st.handAt) dwBell(st.handAt, st.shoulder, pals); dwWrap(st, pals, J); DW_HAIR[h].front(st, J, t); } });
        if (sol) siSolid(st, sol, Math.floor(t * 10) + 3); } });
    KITS[id] = Object.assign({}, KITS.siA, { art: id }); };
  mk(k, DW_IDLE); mk(k + 's', DW_ACT); for (const s of [1, 2, 3]) mk(k + s, DW_IDLE, s);
}
dwLook('siG', 'G'); dwLook('siH', 'H'); dwLook('siI', 'I');
