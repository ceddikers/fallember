'use strict';
// THE STRANGER, FIGHT 2 (plan 54 section 3): his seven cold swords, how each is drawn. Approved 2026-12-21 (the sheet:
// tools/coldswords.html?cold=1, python tools/mkcold.py OUT.png). The fight's rules and moves are js/foes/stranger3-moves.js.
// Each was someone's, and each keeps the outline of whoever carried it, so it can be told apart from across the ring:
//   frost   area 1's frozen bearer   broad and straight, rime over it, icicles hanging off a heavy guard
//   long    a road guard             the longest by far, thin, a plain cross guard, a red cord off the grip
//   pair    a dancer                 two short curved blades, stuck in crossed, a ribbon tied round both
//   hook    a fisherman              a hook at the end, stuck in by the spike on its pommel, so the hook stands up
//   heavy   a smith                  short, very wide, a square end, rivets, a hammered edge, a grip bound in wire
//   thin    a child's first blade    small, thin, a round guard, a cloth wrap. Half the height of the others
//   plain   his own                  straight, dark, worn; one chip out of the edge
// Three states: COLD (blue-grey steel, rime, still), LIT (it is in the next move: its edge burns ember orange and sparks come off it),
// DOWN (knocked over: flat on the floor, the rime gone grey, for two rounds).
// Coordinates: y 0 is the floor, x+ toward the party (the stage turns a foe round to face left).

const CSW_STEEL = clbRamp(['#0e1622', '#34465c', '#7a92ac', '#e4f2ff']), CSW_DARK = clbRamp(['#0a0c12', '#22262f', '#4c525e', '#9aa2b0']);
const CSW_ICE = clbRamp(['#16304c', '#3c78a4', '#9cd4f0', '#f4ffff']), CSW_BRASS = clbRamp(['#241204', '#643c0c', '#a87420', '#f0d488']);
const CSW_IRON = clbRamp(['#0c0d10', '#2a2c33', '#575b66', '#a4a8b4']), CSW_LEATH = clbRamp(['#160d08', '#3a2414', '#64422a', '#9a7250']);
const CSW_RED = clbRamp(['#2a0608', '#6c1418', '#b83028', '#f0806c']), CSW_RIB = clbRamp(['#24102a', '#5c2c6c', '#a464b4', '#ecc4f4']);
const CSW_WOOD = clbRamp(['#140a06', '#3a2414', '#6a4628', '#a87c50']), CSW_CLOTH = clbRamp(['#2c2620', '#6c6254', '#ac9e88', '#ece0c8']);
const CSW_EMB = ['#ffffff', '#fff2b8', '#ffc450', '#f07818', '#a83408'].map(PK), CSW_FROST = ['#ffffff', '#e4f6ff', '#a8d4ec', '#6896b8'].map(PK);
const CSW_HEAVY = clbRamp(['#10141c', '#3a4250', '#6c7684', '#c8d0dc']), CSW_GREY = clbRamp(['#101014', '#2c2e36', '#585c66', '#8c909a']);
let CSW_STATE = 'cold', CSW_FREE = null;          // (the state drawn; CSW_FREE: { ang } while one is drawn in flight, its middle at 0,0)

// a blade as a list of half-widths from the guard (0) to the point (1): [[k, w]...]. B: the steel's ramp. edge: an ember line when lit
function csBlade(u, L, prof, B, o = {}) {
  const up = prof.map(([k, w]) => u(L * k, -w * (o.sideA ?? 1))), dn = prof.slice().reverse().map(([k, w]) => u(L * k, w * (o.sideB ?? 1)));
  prPart(); prPoly(up.concat(dn), B, 0.7);
  if (o.fuller !== false) prLine(u(2, 0), u(L * (o.fuller || 0.62), 0), B.d, true);          // (the groove down the middle)
  prLine(u(1, -prof[1][1] + 0.6), u(L * 0.9, -prof[prof.length - 2][1] * 0.5), B.h, true);    // (the lit edge, upper left)
  if (o.chip) { const c = u(L * o.chip, prof[2][1] - 0.2); prDot(c, 0); prDot(u(L * o.chip + 1, prof[2][1] - 0.4), 0); }
}
// rime on cold steel: specks and short white lines along it; cold only
function csRime(u, L, w, s, n = 14) {
  if (CSW_STATE !== 'cold') return;
  for (let i = 0; i < n; i++) { const k = hash2(i, 1, s), side = hash2(i, 2, s) > 0.5 ? 1 : -1; clbSpeck(u(L * (0.08 + k * 0.85), side * w * (0.3 + 0.7 * hash2(i, 3, s))), CSW_FROST[1 + Math.floor(hash2(i, 4, s) * 3)], 0, true); }
}
// lit: the edge burns and sparks come up off it
function csLit(u, L, w, s, tm) {
  if (CSW_STATE !== 'lit') return;
  for (let k = 2; k < L - 1; k++) { const f = hash2(k, Math.floor(tm / 2), s); prDot(u(k, -w + 0.2), CSW_EMB[f > 0.7 ? 1 : 2]); prDot(u(k, w - 0.4), CSW_EMB[f > 0.5 ? 2 : 3]); }
  for (let i = 0; i < 10; i++) { const k = hash2(i, 1, s), h = (hash2(i, 2, s) * 18 + tm * 0.7 * (1 + hash2(i, 5, s))) % 18, p = u(L * (0.1 + k * 0.8), (hash2(i, 3, s) - 0.5) * w * 2); clbSpeck({ x: p.x + Math.sin(i + tm * 0.3) * 1.5, y: p.y - h }, CSW_EMB[h > 12 ? 4 : h > 6 ? 3 : 2], 0, true); }
}
// where it stands: point down into the floor (or, for the hook, the pommel spike), leaning lean degrees; DOWN: flat on the floor
function csStand(x, len, lean, depth = 4) {
  if (CSW_FREE) return { c: castAt({ x, y: 0 }, CSW_FREE.ang + 180)(len * 0.5), ang: CSW_FREE.ang };
  if (CSW_STATE === 'down') { const a = lean >= 0 ? 16 : -16, c = castAt({ x, y: -3 }, a + 180)(len * 0.4); return { c, ang: a }; }
  const a = 90 + lean, r = castAt({ x, y: depth }, a + 180); return { c: r(len), ang: a };
}
// a crack in the floor round where it went in (standing), or a scuff where it fell
function csFloor(x, s) {
  for (let i = 0; i < 7; i++) { const d = (hash2(i, 1, s) - 0.5) * 16, y = 1 + hash2(i, 2, s) * 2; clbSpeck({ x: x + d, y }, i % 3 ? CSW_IRON.d : CSW_IRON.m, 0, true); }
}

const CSW = {
  frost: { name: 'The frost sword', who: "Area 1's frozen bearer", len: 32, draw(p, x) {
    const { c, ang } = csStand(x, 32, -3), u = castAt(c, ang), B = CSW_STATE === 'down' ? CSW_GREY : CSW_ICE;
    csBlade(u, 32, [[0, 3.4], [0.06, 3.6], [0.8, 3.2], [0.93, 2.2], [1, 0]], B, { fuller: 0.7 });
    prPart(); prPoly([u(-1, -9), u(1.5, -8), u(2, -3), u(2, 3), u(1.5, 8), u(-1, 9), u(-2.2, 4), u(-2.2, -4)], CSW_IRON, 0.8);          // (a heavy square guard)
    if (CSW_STATE !== 'down') for (const [w, l] of [[-7, 5], [-4, 3], [5, 4], [8, 6]]) { prPart(); prCap(u(1.6, w), u(1.6 + l, w + 0.3), 0.9, 0.3, CSW_ICE); }          // (icicles off it)
    prPart(); prCap(u(-2.5), u(-10), 1.6, 1.5, CSW_LEATH); for (const d of [-4, -6.5, -9]) prDot(u(d, 0), CSW_ICE.h); prPart(); prEll(u(-12), 2.2, 2.2, CSW_ICE);
    csRime(u, 32, 3.4, 11, 22); csLit(u, 32, 3.4, 11, p.tm); return u; } },
  long: { name: 'The long sword', who: 'A road guard', len: 44, draw(p, x) {
    const { c, ang } = csStand(x, 44, 2), u = castAt(c, ang), B = CSW_STATE === 'down' ? CSW_GREY : CSW_STEEL;
    csBlade(u, 44, [[0, 1.8], [0.05, 1.9], [0.88, 1.5], [1, 0]], B, { fuller: 0.8 });
    prPart(); prCap(u(0.2, -7), u(0.2, 7), 0.9, 0.9, CSW_BRASS); prDot(u(0.2, -7.6), CSW_BRASS.h); prDot(u(0.2, 7.6), CSW_BRASS.h);
    prPart(); prCap(u(-1.5), u(-12), 1.1, 1, CSW_LEATH); prPart(); prEll(u(-13.4), 1.6, 1.6, CSW_BRASS);
    if (CSW_STATE !== 'down') { prPart(); const t = u(-9, 1.4); prCap(t, { x: t.x + 3, y: t.y + 6 }, 0.6, 0.6, CSW_RED); prCap({ x: t.x + 3, y: t.y + 6 }, { x: t.x + 2, y: t.y + 11 }, 0.6, 1, CSW_RED); }          // (a red cord, hanging)
    csRime(u, 44, 1.9, 12, 16); csLit(u, 44, 1.9, 12, p.tm); return u; } },
  pair: { name: 'The short pair', who: 'A dancer', len: 21, draw(p, x) {
    for (const [dx, lean, s] of CSW_FREE ? [[0, 0, 1]] : [[-5, 17, 1], [5, -17, -1]]) {
      const { c, ang } = csStand(x + dx, 21, lean, 3), u = castAt(c, ang), B = CSW_STATE === 'down' ? CSW_GREY : CSW_STEEL, k = CSW_STATE === 'down' ? (s > 0 ? 0 : 4) : 0, v = k ? castAt({ x: c.x + 6, y: c.y - 1 }, ang + 8) : u;
      csBlade(v, 21, [[0, 1.6], [0.3, 2.4], [0.7, 2.2], [0.9, 1.4], [1, 0]], B, { fuller: false, sideA: 1.3, sideB: 0.6 });          // (curved: wide on one side)
      prPart(); prEll(v(-0.3), 2.6, 1.2, CSW_BRASS); prPart(); prCap(v(-1.4), v(-7), 1, 0.9, CSW_RIB); prPart(); prEll(v(-8), 1.3, 1.3, CSW_BRASS);
      csRime(v, 21, 2.2, 13 + s, 8); csLit(v, 21, 2.2, 13 + s, p.tm);
    }
    if (CSW_STATE !== 'down' && !CSW_FREE) { const m = { x, y: -16 }; prPart(); prCap({ x: m.x - 3, y: m.y }, { x: m.x + 3, y: m.y + 1 }, 1, 1, CSW_RIB); for (const [a, l] of [[-1, 6], [1, 8]]) { prPart(); prCap({ x: m.x + a, y: m.y + 1 }, { x: m.x + a * 4, y: m.y + l }, 0.8, 0.6, CSW_RIB); } }          // (a ribbon round both)
  } },
  hook: { name: 'The hooked sword', who: 'A fisherman', len: 40, draw(p, x) {
    const dn = CSW_STATE === 'down', ang = CSW_FREE ? CSW_FREE.ang - 180 : dn ? 196 : 86, c = CSW_FREE ? castAt({ x, y: 0 }, CSW_FREE.ang + 180)(16) : dn ? { x: x - 12, y: 1 } : { x, y: -1 }, u = castAt(c, ang + 180), B = dn ? CSW_GREY : CSW_STEEL;          // (stuck in by its pommel spike: the blade goes UP from the grip)
    const g = castAt(c, ang); prPart(); prCap(g(-1), g(dn || CSW_FREE ? -4 : 4), 0.9, 0.2, CSW_IRON);          // (the spike, in the floor)
    prPart(); prCap(c, u(9), 1.1, 1, CSW_WOOD); for (const d of [2, 4.5, 7]) prDot(u(d, 0), CSW_LEATH.l);
    prPart(); prPoly([u(9, -5), u(11, -5.6), u(11, 5.6), u(9, 5)], CSW_IRON, 0.8);          // (a crescent guard, a hand's width)
    const b = castAt(u(11), ang + 180); csBlade(b, 18, [[0, 1.9], [0.9, 1.9], [1, 1.9]], B, { fuller: false });
    const e = b(18); prPart(); prPoly([castAt(e, ang + 180)(0, -1.9), castAt(e, ang + 180)(3, -1.6), castAt(e, ang + 180)(5, 1), castAt(e, ang + 180)(4, 5), castAt(e, ang + 180)(1, 7), castAt(e, ang + 180)(-1.4, 6.6), castAt(e, ang + 180)(0.6, 4.4), castAt(e, ang + 180)(1.4, 1.9), castAt(e, ang + 180)(0, 1.9)], B, 0.7);          // (the hook, curling back)
    prDot(castAt(e, ang + 180)(-0.4, 6.4), B.h);
    csRime(b, 18, 1.9, 14, 10); csLit(b, 18, 1.9, 14, p.tm); return u; } },
  heavy: { name: 'The heavy sword', who: 'A smith', len: 27, draw(p, x) {
    const { c, ang } = csStand(x, 27, 1, 3), u = castAt(c, ang), B = CSW_STATE === 'down' ? CSW_GREY : CSW_HEAVY;
    csBlade(u, 27, [[0, 5.6], [0.04, 6.4], [0.92, 6.4], [0.97, 6], [1, 4.8]], B, { fuller: false });          // (a square end)
    for (let k = 3; k < 26; k += 3) prDot(u(k, 6 - (k % 2)), B.h);          // (a hammered edge)
    for (const k of [4, 4]) { prDot(u(k, -3), CSW_IRON.h); prDot(u(k, 3), CSW_IRON.h); }
    prPart(); prPoly([u(-0.6, -8), u(1.4, -7.6), u(1.4, 7.6), u(-0.6, 8)], CSW_IRON, 0.8);
    prPart(); prCap(u(-1.5), u(-11), 1.8, 1.7, CSW_IRON); for (let d = -2.5; d > -11; d -= 1.2) prLine(u(d, -1.6), u(d, 1.6), CSW_IRON.h, true);          // (wire wound round the grip)
    prPart(); prPoly([u(-11, -2.6), u(-14, -2.6), u(-14, 2.6), u(-11, 2.6)], CSW_IRON, 0.8);
    csRime(u, 27, 6.4, 15, 20); csLit(u, 27, 6.4, 15, p.tm); return u; } },
  thin: { name: 'The thin sword', who: "A child's first blade", len: 16, draw(p, x) {
    const { c, ang } = csStand(x, 16, -6, 2), u = castAt(c, ang), B = CSW_STATE === 'down' ? CSW_GREY : CSW_STEEL;
    csBlade(u, 16, [[0, 1.1], [0.9, 1], [1, 0]], B, { fuller: false });
    prPart(); prEll(u(-0.2), 2.6, 2.6, CSW_BRASS, 0.5); prPart(); prEll(u(-0.2), 1.1, 1.1, CSW_BRASS.d ? CSW_WOOD : CSW_WOOD);          // (a round guard)
    prPart(); prCap(u(-1.6), u(-6.5), 1, 1, CSW_CLOTH); for (const d of [-2.5, -4, -5.5]) prLine(u(d, -1), u(d + 0.6, 1), CSW_CLOTH.d, true);          // (a cloth wrap)
    csRime(u, 16, 1.1, 16, 6); csLit(u, 16, 1.1, 16, p.tm); return u; } },
  plain: { name: 'The plain sword', who: 'His own, from before the Abbey', len: 34, draw(p, x) {
    const { c, ang } = csStand(x, 34, 0, 5), u = castAt(c, ang), B = CSW_STATE === 'down' ? CSW_GREY : CSW_DARK;
    csBlade(u, 34, [[0, 2.6], [0.06, 2.8], [0.84, 2.4], [1, 0]], B, { fuller: 0.68, chip: 0.46 });
    prPart(); prCap(u(0.2, -6), u(0.2, 6), 1, 1, CSW_IRON);
    prPart(); prCap(u(-1.5), u(-11), 1.2, 1.1, CSW_LEATH); prPart(); prEll(u(-12.4), 1.8, 1.8, CSW_IRON);
    csRime(u, 34, 2.8, 17, 8); csLit(u, 34, 2.8, 17, p.tm); return u; } },
};
const CSW_IDS = Object.keys(CSW);

// ---------------------------------------------------------------- one drawn anywhere: in flight (ang: the way its point goes), cold, lit or down
// Drawn fresh for each 10 degrees of turn (never a turned picture), kept, and stamped with the stage's light.
const CSW_ST = {};
function cswDraw(q, id, x, y, ang, state = 'lit', t = 0) {
  const A = ((Math.round(ang / 5) * 5) % 360 + 360) % 360, f = state === 'lit' ? Math.floor(t * 8) % 3 : 0, key = id + state + A + ':' + f, st = CSW_ST[key] || (CSW_ST[key] = {});
  clbStamp(q, st, key, [-40, -40, 40, 40], () => { const s0 = CSW_STATE; CSW_STATE = state; CSW_FREE = { ang: A }; try { CSW[id].draw({ tm: f * 5 }, 0); } finally { CSW_STATE = s0; CSW_FREE = null; } }, x, y, { rim: '#c8e4ff' });
}

// ---------------------------------------------------------------- the seven on the stage (kind csw + id)
// Cold, standing in the floor; lit when the Stranger's next move uses it (u.cwLit); down when knocked over (it lies cold
// for two of his turns); not there while it is up in the air in one of his moves (cwHidden, js/foes/stranger3-fx.js).
{
  const base = { fl: 1, lean: 0, tip: 0, drop: 0, tm: 0, cs: 0, q: 0 }, POSES = { idle: Object.assign({}, base), guard: Object.assign({}, base), daze: Object.assign({}, base) }; POSES.home = POSES.idle;
  const STATES = ['cold', 'lit', 'down'];
  for (const id of CSW_IDS) {
    const A = ART['csw' + id] = {
      rest: 'idle', facing: 'left', poses: POSES, mass: 0.6, ownFall: true, noSwing: true, hitY: 18, hitX: 0, front: 4, wide: 12, tall: 44, face: { x: 0, y: -30 }, tagUp: 10,
      hurt: () => ({ q: 1 }),
      noTag: v => v.u.off || !(typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id),          // (its name only while it is being aimed at: seven tags would cover the stage)
      idle(p, t) { p.tm = Math.floor(t * 12); },
      state(v, p, t) {
        const u = v.u; p.tm = Math.floor(t * 12); v.fallT = null;
        if (u.down !== v.cwWas) { v.cwWas = u.down; v.cwChT = t; }
        p.cs = u.down ? 2 : u.cwLit ? 1 : 0;
        const s = t - (v.cwChT == null ? -9 : v.cwChT); p.q = s < 0.5 && !u.down ? Math.sin(s * 46) * 3 * (1 - s / 0.5) : 0;          // (stood back up: it quivers)
        v.alpha = typeof cwHidden === 'function' && cwHidden(u, t) ? 0 : 1;
      },
      draw(p, st) { prBegin(-40, -72, 40, 10); const s0 = CSW_STATE; CSW_STATE = STATES[Math.round(p.cs)] || 'cold'; try { csFloor(0, 3 + id.length); CSW[id].draw(p, Math.round(p.q || 0)); } finally { CSW_STATE = s0; } sprKeep(st, true, null, '#c8e4ff'); },
    };
    void A;
  }
}

