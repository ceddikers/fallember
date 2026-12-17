'use strict';
// SABLE's body (plan 21, docs/plan/done/21-the-shade.md): the optional boss of act 3's road, a swordsman of darkness with two
// blades. Look A, "the Ashen Twin", picked by the user 2026-12-07 from tools/shade-concept.js. Her moves and rules are
// in js/foes/sable-moves.js. Drawn the way the rival is (js/foes/rival.js, js/cast.js): head and coat in pixel letters,
// limbs, hair, coat tails and both blades in code so she poses freely.
//
// Ash-white hair to her shoulder blades, falling over her far eye; one white eye showing; grey skin; a long black
// high-collared coat with white seams and two straps across the chest; black trousers and boots. Two straight black
// blades with a white edge line: the near one (wa) in her sword hand, the far one (wb) in the other. Dark body, one
// accent: white. (The duelist owns violet, the rival gold, the stranger lantern-amber.)
//
//   1-5 hair   a s S skin   e i eye and its glow   c C d D coat   w W seams   b B belt
//
// Facing the enemy side like the party (+x toward who she fights), every pose fl 1: the stage shows her mirrored.
// Extra channels: wb (the far blade's angle), gls (a glint off the near point, 1 or 2), face (0 calm, 1 hurt).
//
// (plan 42 B4, 2026-12-11) matched to the user's turnaround (docs/look/art-round2/turnarounds/sable.png): her hair tied
// back loose and long in four locks (the user chose loose hair over the turnaround's braid; saBraid kept, unused); paler, cooler
// grey skin; the coat's front as in the pictures: a high collar edged in white, a white band across the chest, a belt
// with a white buckle and one white line down the coat from the waist (the two straps are gone); white cuffs on her
// black gloves; both blades outlined, the cutting edge white and the back a grey line, with a white guard. Same rig,
// sizes, poses and blade line, so every effect drawn from her blades, hands, eye and back sits where it did.

const SA = { hip: 15.8, sh: 11.0, thigh: 6.8, shin: 7.0, headUp: 28.8, pal: {
  1: '#1a1a22', 2: '#4a4a58', 3: '#8a8a9a', 4: '#cacad8', 5: '#fafaff',
  a: '#5c5a66', s: '#a8a6b2', S: '#dedce6', e: '#06060a', i: '#ffffff',
  c: '#050508', C: '#101016', d: '#1e1e28', D: '#32323e', w: '#7e7e8e', W: '#e6e6f2', b: '#0a0a0e', B: '#24242c',
} };
const SA_PAD = rows => rows.map(r => (r + '................').slice(0, 16));
SA.head = { calm: SA_PAD([
  '....111111......',
  '..1123443211....',
  '.123445554321...',
  '.1234555554431..',
  '123455555544431.',
  '1234555445544321',
  '1234554444554421',
  '12345444SS5454..',
  '2345445SSSS54...',
  '134543sSeeSS4...',
  '234543sSSiiS4...',
  '13454.sSSSSS....',
  '.245..asSSSS....',
  '..24...asSa.....',
  '...1....aa......',
  '................']) };
// hurt: the eye screwed shut
SA.head.hurt = SA.head.calm.map((r, j) => (j === 10 ? '234543sSSeeS4...' : r));
const SA_FACES = ['calm', 'hurt'];
SA.torso = SA_PAD([
  '.....cWDDWc.....',
  '....cCWddWDc....',
  '...cCdDDDDDdc...',
  '..cCdDDDDDDdCc..',
  '..cwWWWWWWWWwc..',
  '..cCdDDdDDDdCc..',
  '..cCdDDdDDDdCc..',
  '...cCdDdDDdDc...',
  '...cCdDdDDDdc...',
  '...cCdDdwDDdc...',
  '....cCdDWdCc....',
  '....bBbwWwBb....',
  '....bBbBWbBb....',
  '...cCdDdWDdCc...',
  '..cCdDDdWDDdCc..',
  '..cCdDc.WDDdCc..']);
SA.ramps = {
  coat: ['#050508', '#101016', '#1e1e28', '#32323e'], coatF: ['#030305', '#09090d', '#14141c', '#22222c'],
  trim: ['#4a4a58', '#8a8a9a', '#c8c8d6', '#f4f4fc'], leg: ['#060608', '#121218', '#20202a', '#30303c'], legF: ['#040406', '#0c0c10', '#16161e', '#22222a'],
  boot: ['#030304', '#0e0e12', '#1c1c24', '#2e2e38'], glove: ['#040406', '#121218', '#24242e', '#3a3a46'],
  hair: ['#3a3a48', '#7a7a8a', '#bcbcca', '#f4f4fc'], blade: ['#020203', '#0c0c10', '#1a1a22', '#2a2a34'],
};
const SA_BLADE = 27;
const SA_EDGE = ['#ffffff', '#c8c8d8', '#8a8a9c', '#6a6a7c'].map(PK);
const SA_SMEAR = ['#ffffff', '#6a6a7c', '#2a2a36', '#0c0c12'];          // (a trail of shadow with a white edge, not a sheet of light)

// ---------------------------------------------------------------- poses
// (in the rival's numbers: saRig lifts the arms 2 px for her higher shoulders)
const SA_POSES = (function () {
  const P = {}, at = { adv: 1 };
  // her stance: sunk low and wide, the near blade level at the party, the far one swept back behind her
  P.idle = { ff: 10, fb: -9, drop: 4, lean: 3, tip: 8, rEx: 4, rEy: -16, rHx: 10, rHy: -16, wa: 26, lEx: -6, lEy: -15, lHx: -9, lHy: -12, wb: 168 };
  P.home = Object.assign({}, P.idle);
  // ready: up a little off the knees, both points forward and low, crossed below her hands
  P.ready = { ff: 8, fb: -7, drop: 3, lean: 2, tip: 4, rEx: 4, rEy: -17, rHx: 9, rHy: -16, wa: 30, lEx: 3, lEy: -17, lHx: 7, lHy: -15, wb: 150 };
  P.settle = Object.assign({}, P.ready, at, { drop: 2 });
  // the skim in: low and fast, both blades trailing out behind her like wings
  P.dash = Object.assign({}, at, { ff: 12, fb: -11, drop: 5, lean: 6, tip: 8, rEx: -4, rEy: -16, rHx: -9, rHy: -14, wa: 168, lEx: -6, lEy: -17, lHx: -12, lHy: -16, wb: 190 });
  // the near blade's falling cut: wound high behind her head (n1G), down through (n1), carried on (n1F). The far blade
  // rides low and forward, guarding, ready for the next
  P.n1G = Object.assign({}, at, { ff: 8, fb: -8, drop: 3, lean: -2, tip: -4, rEx: -5, rEy: -25, rHx: -2, rHy: -31, wa: -132, lEx: 4, lEy: -16, lHx: 8, lHy: -14, wb: 24 });
  P.n1 = Object.assign({}, at, { ff: 14, fb: -11, drop: 6, lean: 6, tip: 8, rEx: 6, rEy: -19, rHx: 12, rHy: -15, wa: 38, lEx: -4, lEy: -16, lHx: -8, lHy: -14, wb: 170 });
  P.n1F = Object.assign({}, P.n1, { rHx: 9, rHy: -11, wa: 70, lean: 7 });
  // the far blade's rising backhand: the far hand low behind her hip (f1G), up across her (f1), on over (f1F); the near
  // blade lifted out of its way
  P.f1G = Object.assign({}, at, { ff: 12, fb: -10, drop: 6, lean: 3, tip: 6, rEx: 2, rEy: -24, rHx: 4, rHy: -29, wa: -100, lEx: -6, lEy: -13, lHx: -11, lHy: -9, wb: 158 });
  P.f1 = Object.assign({}, at, { ff: 13, fb: -10, drop: 3, lean: 2, tip: -6, rEx: -4, rEy: -18, rHx: -8, rHy: -15, wa: 160, lEx: 6, lEy: -24, lHx: 11, lHy: -29, wb: -52 });
  P.f1F = Object.assign({}, P.f1, { lHx: 8, lHy: -31, wb: -86, lean: 1 });
  // the cross: tall, both blades crossed in an X before her face (her parry, and her pose)
  P.cross = { ff: 5, fb: -5, drop: 0, lean: 0, tip: -4, rEx: 5, rEy: -20, rHx: 7, rHy: -25, wa: -128, lEx: 6, lEy: -20, lHx: 8, lHy: -24, wb: -52 };
  P.parry = Object.assign({}, P.cross, { ff: 6, fb: -7, drop: 2, lean: -2 });
  // struck: thrown back, chin up, both blades flung wide
  P.hurt = { ff: 4, fb: -6, drop: 2, lean: -4, tip: -14, rEx: -6, rEy: -16, rHx: -11, rHy: -13, wa: 150, lEx: 6, lEy: -14, lHx: 10, lHy: -11, wb: 40, face: 1 };
  // the drawn-out stand (she wins): upright, both blades hanging point-down at her sides, head bowed
  P.hang = { ff: 4, fb: -4, drop: 0, lean: -1, tip: 8, rEx: 1, rEy: -16, rHx: 3, rHy: -11, wa: 100, lEx: -2, lEy: -16, lHx: -4, lHy: -11, wb: 96 };
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, { fl: 1, face: 0, gls: 0 }, P[n]);
  return P;
})();

function saRig(p) {
  const q = Object.assign({}, p, { rEy: p.rEy - 2, rHy: p.rHy - 2, lEy: p.lEy - 2, lHy: p.lHy - 2 });
  const G = castRig(SA, q);
  G.tailAt = { x: -3, y: G.hipY + 1 };
  return G;
}
// (a point never goes into the floor: a blade angled down past it is lifted until its tip clears)
const SA_TURN_W = 12;          // (plan 62) how far either side of straight down her blade turns through (narrower than the rival's 28: she rests with her blades low, so the poses near it move less)
function saTurn(hand, ang) {          // { a: the angle drawn, s: the length drawn (plan 62: below 1 while it turns through straight down) }
  const need = (-1.5 - hand.y) / SA_BLADE;
  if (Math.sin(ang * D2R) > need) {
    if (typeof ANIM62 !== 'undefined' && ANIM62 && need > 0.05) return castFloorTurn(ang, need, SA_TURN_W);          // (plan 62: turns through, no jump)
    const lim = Math.asin(clamp(need, -1, 1)) / D2R; return { a: Math.cos(ang * D2R) >= 0 ? lim : 180 - lim, s: 1 };
  }
  return { a: ang, s: 1 };
}
function saAng(hand, ang) { return saTurn(hand, ang).a; }
// a straight black blade: a dark flat with a white line down its cutting edge, a short bar guard, a wrapped grip
function saBlade(H, ang, R, far, sc = 1) {          // (sc: plan 62's shortening while the blade turns through straight down)
  const at0 = castAt(H, ang), at = (k, s) => at0(k * sc, s), a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a);
  prPart(); prCap(at(-4), at(0.8), 0.8, 0.8, R.glove);
  const g0 = 1.6, B = SA_BLADE - g0, T = at(SA_BLADE);
  const [x0, y0, x1, y1] = prBox(Math.min(H.x, T.x) - 3, Math.min(H.y, T.y) - 3, Math.max(H.x, T.x) + 3, Math.max(H.y, T.y) + 3);
  prPart();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - H.x, dy = y + 0.5 + PR.oy - H.y, k = ((dx * ux + dy * uy) / sc - g0) / B, w = -uy * dx + ux * dy;
    if (k < 0 || k > 1) continue;
    const hw = k < 0.86 ? 2.0 : 2.0 * (1 - (k - 0.86) / 0.14) + 0.2;
    if (Math.abs(w) > hw) continue;
    const i = y * PR.SW + x;
    // the white edge on the cutting side (the side away from her body), the back a grey line (plan 42: outlined both sides)
    if (w > hw - 0.9) { PR.col[i] = SA_EDGE[far ? 1 : 0]; PR.id[i] = PR.cur; }
    else if (w < -hw + 0.9 && k > 0.04) { PR.col[i] = SA_EDGE[far ? 3 : 2]; PR.id[i] = PR.cur; }
    else prPut(i, R.blade, w < -hw + 0.9 ? 0 : k < 0.5 ? 2 : 1);
  }
  prPart(); prCap(at(g0 - 0.2, -3.0), at(g0 - 0.2, 3.0), 0.8, 0.8, R.trim);
}
// (plan 42) a white cuff round a black glove, just up the forearm from the hand
function saCuff(e, h, R) {
  const L = Math.hypot(h.x - e.x, h.y - e.y) || 1, ux = (e.x - h.x) / L, uy = (e.y - h.y) / L, c = { x: h.x + ux * 1.6, y: h.y + uy * 1.6 };
  prPart(); prCap({ x: c.x - uy * 1.3, y: c.y + ux * 1.3 }, { x: c.x + uy * 1.3, y: c.y - ux * 1.3 }, 0.6, 0.6, R.trim);
}
// (plan 42) her braid: a chain from the nape, woven (light and dark stitches down it), tied in white, a short tuft
function saBraid(B, R) {
  prPart(); prChain(B, B.map((q, i) => Math.max(1.0, 1.9 - i * 0.12)), R.hair, 0.5);
  for (let i = 1; i < B.length - 2; i++) {
    const a = B[i], b = B[i + 1], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, s = i % 2 ? 1 : -1;
    prDot({ x: a.x - dy / L * 0.7 * s, y: a.y + dx / L * 0.7 * s }, R.hair.h);
    prDot({ x: (a.x + b.x) / 2 + dy / L * 0.6 * s, y: (a.y + b.y) / 2 - dx / L * 0.6 * s }, R.hair.d);
  }
  const n = B.length, T = B[n - 2], E = B[n - 1];
  prDot(T, PK('#ffffff')); prDot({ x: T.x + 1, y: T.y }, R.trim.l);
  prPart(); prCap(T, { x: E.x + (E.x - T.x) * 0.6, y: E.y + (E.y - T.y) * 0.6 }, 1.1, 0.5, R.hair);
}

ART.sableGC = {
  rest: 'idle', mirror: true, wonPose: 'hang',
  poses: SA_POSES,
  face: { x: 1, y: -33 },
  hitY: 23, hitX: 5,
  tall: 48,
  ghosts: true, ghostTint: '#2a2a36',          // (afterimages of shadow, not light)
  stepSfx: 'rvStep',
  shoulder: p => saRig(p).sR,
  // a blade from the guard to the point: the near one, or with part 'far' the other
  edge(p, part) {
    const G = saRig(p), far = part === 'far', h = far ? G.handL : G.hand, T = saTurn(h, far ? p.wb : p.wa), at = castAt(h, T.a);
    return [at(2 * T.s), at(SA_BLADE * T.s)];
  },
  draw(p, st, o = {}) {
    const ch = castRamps(SA), R = SA.R, G = saRig(p), A = ART.sableGC;
    const CL = o.cloth || clothRest(A.cloth(p, 0));
    prBegin(-80, -190, 90, 16);
    // (plan 61) with the rework on, the trail samples the swing she really makes (view.js smearAt's sample), not a straight
    // mix of two poses that cut a chord across it
    const sw = o.smear && typeof ANIM59 !== 'undefined' && ANIM59 && o.smear.sample ? o.smear.sample : null;
    if (o.smear) prSweep(s => A.edge(sw ? sw(s) : poseMix(o.smear.from, p, s), o.smear.part), o.smear.tail, SA_SMEAR, o.smear.seed);
    // behind her: her hair, long and loose down her back in four locks (plan 42; the user: "loose hair", over the braid)
    for (const i of [3, 2, 1, 0]) { prPart(); prChain(CL['hair' + i], [2.5 - i * 0.25, 2.4 - i * 0.25, 2.2 - i * 0.2, 2.0 - i * 0.2, 1.7 - i * 0.15, 1.4 - i * 0.1, 1.0, 0.6], R.hair, 0.7); }
    // the far coat tail
    prPart(); prRibbon(CL.tail2, 2.0, 3.4, R.trim, { phase: 2.1 }); prPart(); prRibbon(CL.tail2, 1.5, 2.8, R.coatF, { phase: 2.1 });
    // the far arm and its blade, behind the body (unless it's swung up across in front of her)
    const TA = saTurn(G.hand, p.wa), TB = saTurn(G.handL, p.wb), wa = TA.a, wb = TB.a, farFront = G.handL.x > 4 && Math.cos(wb * D2R) > 0.2;
    if (!farFront) { if (!(p.noFar > 0.5)) saBlade(G.handL, wb, R, true, TB.s); castArm(G.sL, G.elL, G.handL, R.coatF, R.glove); saCuff(G.elL, G.handL, R); }          // (noFar: the far blade thrown, Night Pin)
    castLeg(G.back, R.legF, R.boot); castLeg(G.front, R.leg, R.boot);
    // the near coat tail, white-seamed, over the legs
    prPart(); prRibbon(CL.tail, 2.2, 3.8, R.trim, { phase: 0.4 }); prPart(); prRibbon(CL.tail, 1.7, 3.2, R.coat, { phase: 0.4 });
    // a near blade carried back behind her goes behind her body
    const back = Math.cos(wa * D2R) < -0.45;
    if (back) saBlade(G.hand, wa, R, false, TA.s);
    castTorso(SA, G, SA.torso, ch);
    if (p.fby > 6) castLeg(G.back, R.legF, R.boot);
    castHead(SA, G, SA.head[SA_FACES[clamp(Math.round(p.face || 0), 0, 1)]], ch, p.tip);
    if (farFront) { if (!(p.noFar > 0.5)) saBlade(G.handL, wb, R, true, TB.s); castArm(G.sL, G.elL, G.handL, R.coatF, R.glove); saCuff(G.elL, G.handL, R); }
    if (!back) saBlade(G.hand, wa, R, false, TA.s);
    castArm(G.sR, G.elR, G.hand, R.coat, R.glove, 1.7); saCuff(G.elR, G.hand, R);
    prPart(); prEll({ x: G.sR.x, y: G.sR.y + 0.6 }, 2.8, 2.2, R.coat); prPart(); prCap({ x: G.sR.x - 2, y: G.sR.y - 0.6 }, { x: G.sR.x + 2, y: G.sR.y - 0.6 }, 0.5, 0.5, R.trim);
    // a glint off the near point (gls 1 or 2)
    if (p.gls > 0) {
      const c = castAt(G.hand, wa)(SA_BLADE - 1), r = Math.round(p.gls);
      prPart(); prDot(c, PK('#ffffff'));
      for (let d = 1; d <= r; d++) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) prDot({ x: c.x + dx, y: c.y + dy }, d === 1 ? R.trim.h : R.trim.l);
    }
    // the eye burning (eyeF 0-1): the white eye and a thin streak of light off it, out across her face (over the white
    // hair it wouldn't show)
    if (p.eyeF > 0.05) {
      const a = Math.round(p.tip / 8) * 8 * D2R, px = G.headX + 8, py = G.headY + 16, ex = 10.5 - 8, ey = 10.5 - 16;
      const E = { x: px + ex * Math.cos(a) - ey * Math.sin(a), y: py + ex * Math.sin(a) + ey * Math.cos(a) };
      const n = Math.round(3 + 10 * p.eyeF);
      prPart();
      for (let d = 0; d < n; d++) {
        const y = E.y - d * 0.3, c = d < n * 0.3 ? PK('#ffffff') : d < n * 0.65 ? R.trim.h : R.trim.l;
        prDot({ x: E.x + 2 + d, y }, c);
        if (d < n * 0.45) prDot({ x: E.x + 2 + d, y: y + 1 }, d < n * 0.2 ? R.trim.h : R.trim.l);
      }
      prDot(E, PK('#ffffff')); prDot({ x: E.x + 1, y: E.y }, PK('#ffffff'));
      if (p.eyeF > 0.5) for (const [dx, dy] of [[0, -1], [1, -1], [2, 0], [0, 1], [1, 1]]) prDot({ x: E.x + dx, y: E.y + dy }, R.trim.h);
    }
    // the scrape (scr 0-1): white sparks kicked up off the point where it drags on the ground, and the scratch it leaves
    if (p.scr > 0.15) {
      const T = castAt(G.hand, wa)(SA_BLADE), f = Math.floor((p.scrT || 0) * 20);
      prPart();
      for (let i = 0; i < 9; i++) {
        if (hash2(f, i, 71) > 0.35 + 0.65 * p.scr) continue;
        const r = hash2(f, i, 72), up = 1 + Math.floor(hash2(f, i, 73) * 10), bx = T.x - 1 - Math.floor(r * 8);
        const c = hash2(f, i, 74) < 0.5 ? PK('#ffffff') : R.trim.h;
        prDot({ x: bx, y: T.y - up }, c); if (up > 3) prDot({ x: bx + 1, y: T.y - up + 1 }, R.trim.l);
      }
      prDot({ x: T.x, y: T.y }, PK('#ffffff')); prDot({ x: T.x, y: T.y - 1 }, PK('#ffffff')); prDot({ x: T.x - 1, y: T.y - 1 }, R.trim.h);
      for (let d = 1; d < 12; d++) prDot({ x: T.x - d, y: -0.5 }, d < 4 ? PK('#ffffff') : d < 8 ? R.trim.h : R.trim.l);
    }
    // (plan 30) sil 0..1: the colour out of her, black to the edge (her entrance, her fall)
    sprKeep(st, true, p.sil > 0.02 ? { color: '#05050a', a: Math.round(clamp(p.sil, 0, 1) * 8) / 8 } : o.tint, '#e8e8f4');
  },
  cloth(p, t) {
    const G = saRig(p), fwd = clamp(p.lean / 5, 0, 1), deep = clamp(p.drop / 5, 0, 1);
    const nk = { x: G.headX + 4, y: G.headY + 12 };
    return {
      hair0: { at: { x: nk.x, y: nk.y }, dir: 98 + 14 * fwd, n: 8, seg: 2.3, droop: 0.55, K: 9, Z: 0.5, wave: 1.2 + 2 * fwd, wf: 2.2 },
      hair1: { at: { x: nk.x - 1.2, y: nk.y + 0.4 }, dir: 106 + 16 * fwd, n: 8, seg: 2.3, droop: 0.55, K: 9, Z: 0.5, wave: 1.4 + 2 * fwd, wf: 2.8 },
      hair2: { at: { x: nk.x - 2.4, y: nk.y + 0.8 }, dir: 114 + 18 * fwd, n: 8, seg: 2.2, droop: 0.55, K: 9, Z: 0.5, wave: 1.6 + 2 * fwd, wf: 3.4 },
      hair3: { at: { x: nk.x - 3.4, y: nk.y + 1.2 }, dir: 122 + 20 * fwd, n: 7, seg: 2.1, droop: 0.55, K: 9, Z: 0.5, wave: 1.8 + 2 * fwd, wf: 3.9 },
      fringe: { at: { x: G.headX + 9, y: G.headY + 5 }, dir: 80, n: 4, seg: 1.6, droop: 0.6, K: 10, Z: 0.5, wave: 0.6 + fwd, wf: 2.6 },
      tail: { at: G.tailAt, dir: 100 + 40 * deep, n: 7, seg: 2.7, droop: 0.5, K: 7, Z: 0.4, wave: 2 + 4 * fwd, wf: 3 + 3 * fwd },
      tail2: { at: { x: G.tailAt.x - 1, y: G.tailAt.y - 1 }, dir: 116 + 44 * deep, n: 7, seg: 2.7, droop: 0.45, K: 7, Z: 0.4, wave: 2 + 4 * fwd, wf: 3.6 + 3 * fwd },
    };
  },
  // struck: thrown back, blades flung wide; an out-of-time cut parried: blades crossed up before her face
  hurt(h, p) {
    const H = SA_POSES[h.parry ? 'parry' : 'hurt'], o = {};
    for (const c of ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'lEx', 'lEy', 'lHx', 'lHy', 'wb', 'face']) o[c] = H[c];
    return o;
  },
  // Standing by (2026-12-07, the user: "a bit more sinister"): still as a held breath, head low, watching from under
  // her hair. On a 16 s loop, each gesture slow:
  //  - the stare: her head sinks, and the one white eye burns brighter, a thin smear of light trailing off it;
  //  - the scrape: the near point lowered to the ground and drawn slowly forward and back, throwing white sparks;
  //  - the two flats laid together before her, the edges drawn apart with a ring and a glint off the point;
  //  - a laugh with no sound: her shoulders shake, head down.
  idle(p, t, id, c) {
    castBreath(p, t, id);
    p.gls = 0; p.eyeF = 0; p.scr = 0; p.scrT = 0;
    const T = (t + id * 1.7) % 16, q = Math.floor(T * 30) / 30;
    const st = castBump(T, 1.6, 4.9, 0.6, 0.5);
    if (st) { p.tip += 10 * st; p.lean += 1 * st; p.eyeF = st * (0.75 + 0.25 * Math.sin(q * 9)); }
    const sc = castBump(T, 5.6, 9.8, 0.5, 0.5);
    if (sc) {
      const k = Math.min(1, sc * 1.1), u = clamp((q - 6.1) / 3.2, 0, 1), dr = Math.sin(u * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5;
      p.rEx += (5 - p.rEx) * k; p.rEy += (-14 - p.rEy) * k; p.rHx += (8 + 7 * dr - p.rHx) * k; p.rHy += (-9 - p.rHy) * k; p.wa += (78 - p.wa) * k;
      p.tip += 3 * k; p.drop += Math.round(1 * k);
      const v = Math.abs(Math.cos(u * Math.PI * 2 - Math.PI / 2));          // how fast the point is moving
      if (k > 0.95 && u > 0 && u < 1) { p.scr = v; p.scrT = Math.floor(t * 20) / 20; }
    }
    const lay = castBump(T, 10.4, 12.6, 0.4, 0.45);
    if (lay) {
      const k = Math.min(1, lay * 1.15), apart = smooth(clamp((q - 11.2) / 0.7, 0, 1));
      p.rEx += (6 - p.rEx) * k; p.rEy += (-21 - p.rEy) * k; p.rHx += (11 - p.rHx) * k; p.rHy += (-23 - p.rHy) * k; p.wa += (-8 - 18 * apart - p.wa) * k;
      p.lEx += (6 - p.lEx) * k; p.lEy += (-20 - p.lEy) * k; p.lHx += (10 - p.lHx) * k; p.lHy += (-22 - p.lHy) * k; p.wb += (-8 + 22 * apart - p.wb) * k;
      if (q >= 11.8 && q < 12.1) { p.gls = q < 11.87 || q > 12.0 ? 1 : 2; p.eyeF = 0.6; }
    }
    const lf = castBump(T, 13.3, 14.9, 0.25, 0.4);
    if (lf) {
      const j = Math.floor(q * 8) % 2;
      p.tip += 6 * lf; p.drop += j; p.rEy += j; p.lEy += j; p.rHy += j; p.lHy += j; p.lean += 1 * lf;
    }
    if (c && c.aimed) { p.tip = Math.max(p.tip, 10); p.eyeF = Math.max(p.eyeF, 0.7); }          // aimed at: head low, the eye on you
  },
};
ART.sable = ART.sableGC;

// ---------------------------------------------------------------- her void: the negative flame and the orbs
// (2026-12-07) The user: "a black and white aura similar to that of vorn from gravecaller", then, of what it is: "void
// magic like ootsuki" (the Naruto clan). Picked: the NEGATIVE FLAME (fire turned inside out: black tongues rising off
// her with white edges; every second or so a white slash shears through it, as if a sword no one sees keeps cutting
// it, and the cut-off tops slide away along the slash and fall as white ash), and VOID ORBS (a ring of small black
// orbs with white rims behind her back; in the fight they swallow spells and throw them back, plan 21).
// Vorn's aura is red-black in a 3D room; this is drawn for this game's flat stage, in art pixels, from the fight clock
// and hashed noise only (never Math.random), so the same moment always looks the same.
const SA_VOID = {
  core: ['#030305', '#0b0b10'],
  edge: ['#3a3a4a', '#8a8a9c', '#dcdce8', '#ffffff'],
  orbRim: ['#ffffff', '#c8c8d6', '#6a6a7c'],
  rate: 44, cutEvery: 1.05, orbs: 6,
};
// where it rises from (art pixels from her feet, her own facing): the shoulders, the head, both blades
function saVoidPts(p) {
  const G = saRig(p), A = ART.sableGC, en = A.edge(p), ef = A.edge(p, 'far'), L = [];
  L.push([G.sR, 3], [G.sL, 3], [{ x: G.headX + 6, y: G.headY + 3 }, 1.2], [{ x: (G.sR.x + G.sL.x) / 2, y: G.sR.y + 5 }, 1.5]);
  for (const k of [0.4, 0.75, 1]) { L.push([{ x: lerp(en[0].x, en[1].x, k), y: lerp(en[0].y, en[1].y, k) }, 0.9]); L.push([{ x: lerp(ef[0].x, ef[1].x, k), y: lerp(ef[0].y, ef[1].y, k) }, 0.7]); }
  return L;
}
ART.sableGC.state = function (v, p, t, a) {
  // (plan 30) her own entrance and fall shape the void (js/foes/sable-fx.js saLife): how strong, where the orbs are
  const L = typeof saLife === 'function' ? saLife(v, p, t) : null;
  const gone = v.u.down && v.fallT !== null && (L ? L.gone : t > v.fallT + 0.4);
  if (gone || (L && L.hidden)) { v.saVoid = null; return; }
  const H = v.saH = v.saH || [], fx = pt => ({ x: v.flip ? v.x - pt.x - 0.5 : v.x + pt.x, y: v.y + (v.lift || 0) + pt.y });
  const G = saRig(p), back = fx({ x: (G.sR.x + G.sL.x) / 2 - 9, y: G.sR.y - 10 });
  // the emitters, kept for 1.5 s so a tongue rises from where she was when it was born
  const f = Math.floor(t * 30);
  if (!H.length || H[H.length - 1].f !== f) { H.push({ f, pts: saVoidPts(p).map(([q, w]) => [fx(q), w]) }); while (H.length > 50) H.shift(); }
  const hot = a && a.actor === v.u ? 1 : 0;
  v.saVoid = { back, hot, k: L ? L.k : v.u.down ? 0.4 : 1 };
  if (L && L.orbs) v.saVoid.orbs = L.orbs(back, t);
  Fx.kind('saVoidF', { v, t0: t, life: 1 / 30 });
};

// one tongue, born at slot s: where it is at age g. Origin from the history; drifts out from her middle, rises, sways
function saTongue(v, s) {
  const H = v.saH, born = s / SA_VOID.rate, fb = Math.floor(born * 30);
  // (the frame she was in when it was born; in a still, or a film that skips frames, the nearest one kept)
  let fr = H[0]; for (let i = H.length - 1; i >= 0; i--) if (H[i].f <= fb) { fr = H[i]; break; }
  let tot = 0; for (const [, w] of fr.pts) tot += w;
  let r = hash2(s, 7, 401) * tot, o = fr.pts[0][0];
  for (const [q, w] of fr.pts) { if ((r -= w) <= 0) { o = q; break; } }
  const life = 0.8 + 0.45 * hash2(s, 7, 402), ox = o.x + (hash2(s, 7, 403) - 0.5) * 5, oy = o.y + (hash2(s, 7, 404) - 0.5) * 4;
  const out = (o.x - v.x) * 0.03 + (hash2(s, 7, 405) - 0.5) * 0.8, vu = 20 + 14 * hash2(s, 7, 406), sd = hash2(s, 7, 407) * 9;
  return { born, life, w: hash2(s, 7, 408) < 0.35 ? 6 : hash2(s, 7, 408) < 0.7 ? 5 : 4, front: hash2(s, 7, 409) < 0.18 && o.y > v.y - 30,          // (never in front of her face)

    at: g => ({ x: ox + out * 6 * (1 - Math.exp(-1.8 * g)) + Math.sin(g * 6 + sd) * 3.2 * g, y: oy - (vu * g + 5 * g * g) }) };
}
// the slash through it, slot c: a short curved stroke beside or over her, white, sweeping in and drawing away
function saCut(v, c) {
  const tc = c * SA_VOID.cutEvery + hash2(c, 3, 411) * 0.5, side = hash2(c, 3, 412) < 0.5 ? 1 : -1, high = hash2(c, 3, 413) < 0.35;
  const cx = v.x + (high ? (hash2(c, 3, 414) - 0.5) * 16 : side * (12 + 8 * hash2(c, 3, 414))), cy = v.y + (high ? -48 - 6 * hash2(c, 3, 415) : -20 - 18 * hash2(c, 3, 415));
  const sl = high ? (hash2(c, 3, 416) - 0.5) * 0.7 : side * (0.9 + 0.9 * hash2(c, 3, 416)) * (hash2(c, 3, 417) < 0.5 ? 1 : -1);
  return { tc, cx, cy, sl, dir: hash2(c, 3, 418) < 0.5 ? 1 : -1, len: 26 + 12 * hash2(c, 3, 419), bow: (3 + 3 * hash2(c, 3, 420)) * (hash2(c, 3, 421) < 0.5 ? 1 : -1) };
}
function saVoidDraw(q, e, t, front) {
  const v = e.v, V = v.saVoid; if (!V || !v.saH || !v.saH.length) return;
  const A = SA_VOID, n0 = Math.floor((t - 1.2) * A.rate), n1 = Math.floor(t * A.rate), c0 = Math.floor(t / A.cutEvery) - 1;
  const cuts = [saCut(v, c0), saCut(v, c0 + 1)].filter(c => t >= c.tc);
  const quant = a => Math.round(a * 4) / 4;
  // behind: a faint grey-white halo of light round her (light stays soft), and the slashes
  if (!front) {
    q.save(); q.globalCompositeOperation = 'lighter';
    const g = q.createRadialGradient(v.x, v.y - 26, 2, v.x, v.y - 26, 40);
    g.addColorStop(0, `rgba(220,220,236,${0.1 * V.k * (1 + V.hot * 0.6)})`); g.addColorStop(1, 'rgba(220,220,236,0)');
    q.fillStyle = g; q.fillRect(v.x - 42, v.y - 70, 84, 84); q.restore();
    for (const c of cuts) {
      const u = t - c.tc, life = 0.26; if (u > life) continue;
      const head = Math.min(1, u / 0.07), tail = clamp((u - 0.09) / (life - 0.09), 0, 1), nn = Math.hypot(1, c.sl), N = 14;
      let prev = null;
      for (let i = 0; i <= N; i++) {
        const k = i / N; if (k > head || k < tail) { prev = null; continue; }
        const aa = (k - 0.5) * c.len * c.dir, b = Math.sin(k * Math.PI) * c.bow, P = [Math.round(c.cx + aa / nn - b * c.sl / nn), Math.round(c.cy - (aa * c.sl / nn + b / nn))];
        if (prev) { const mid = Math.sin(k * Math.PI); q.fillStyle = mid > 0.7 && u < 0.12 ? A.edge[3] : mid > 0.3 ? A.edge[2] : A.edge[1]; const nS = Math.max(Math.abs(P[0] - prev[0]), Math.abs(P[1] - prev[1]), 1); for (let j = 0; j <= nS; j++) q.fillRect(Math.round(lerp(prev[0], P[0], j / nS)), Math.round(lerp(prev[1], P[1], j / nS)), 1, mid > 0.55 && u < 0.15 ? 2 : 1); }
        prev = P;
      }
    }
    // the orbs: six, in a slow ring behind her back, each bobbing; black with a white rim lit from above
    const O = V.back, R = 15 + Math.sin(t * 0.9) * 0.6;
    for (let i = 0; i < A.orbs; i++) {
      const an = t * 0.55 + i * TAU / A.orbs, bob = Math.sin(t * 2.1 + i * 1.7) * 1.2;
      let x = Math.round(O.x + Math.cos(an) * R), y = Math.round(O.y + Math.sin(an) * R * 0.92 + bob);
      if (V.orbs) { const o = V.orbs[i]; if (!o) continue; x = Math.round(o.x); y = Math.round(o.y); }          // (a move of her has them elsewhere: js/foes/sable-fx.js)
      q.save(); q.globalCompositeOperation = 'lighter';
      const g2 = q.createRadialGradient(x, y, 1, x, y, 7); g2.addColorStop(0, 'rgba(230,230,245,0.16)'); g2.addColorStop(1, 'rgba(230,230,245,0)');
      q.fillStyle = g2; q.fillRect(x - 7, y - 7, 14, 14); q.restore();
      // a little black smoke off its bottom, going up
      for (let j = 0; j < 3; j++) { const ph = (t * 1.6 + j / 3 + i * 0.37) % 1; q.globalAlpha = quant(0.5 * (1 - ph)); q.fillStyle = A.core[1]; q.fillRect(Math.round(x + Math.sin(ph * 6 + i) * 1.5), Math.round(y + 3 - ph * 9), 1, 1); }
      q.globalAlpha = 1;
      // the disc (r 3): rim pixels round a black core
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy); if (d > 3.3) continue;
        let c = d > 2.4 ? (dx + dy < -1 ? A.orbRim[0] : dx + dy < 2 ? A.orbRim[1] : A.orbRim[2]) : d > 1.5 ? A.core[1] : A.core[0];
        q.fillStyle = c; q.fillRect(x + dx, y + dy, 1, 1);
      }
      q.fillStyle = A.orbRim[0]; q.fillRect(x - 1, y - 2, 1, 1);
    }
  }
  // the tongues
  const T = [];
  for (let s = n0; s <= n1; s++) {
    const g = saTongue(v, s); if (!g || g.front !== front) continue;
    const age = t - g.born; if (age < 0 || age > g.life) continue;
    let pts = []; for (let j = 0; j <= 10; j++) { const ga = age - j * 0.045; if (ga < 0) break; pts.push(g.at(ga)); }
    let cutAt = null, slide = null;
    for (const c of cuts) {
      if (g.born > c.tc || g.born + g.life < c.tc) continue;
      const above = P => (P.y < c.cy - (P.x - c.cx) * c.sl) && Math.abs(P.x - c.cx) < c.len * 0.6;
      if (pts.some(above)) { cutAt = c; slide = { u: t - c.tc, dir: c.dir, sl: c.sl }; pts = pts.map(P => (above(P) ? Object.assign({ cut: 1 }, P) : P)); break; }
    }
    T.push({ g, age, pts, cutAt, slide });
  }
  for (const { g, age, pts, slide } of T) {
    const f = age / g.life, base = (f < 0.4 ? 1 : f < 0.7 ? 0.75 : 0.5) * (front ? 0.75 : 1) * V.k;
    // each point moved where a cut sent it; then the tongue filled row by row between them (no gaps), wide at its root
    const P2 = pts.map((P, j) => {
      let a = base;
      if (P.cut && slide) { if (slide.u > 0.3) return null; const nn = Math.hypot(1, slide.sl), d = slide.u * 95; P = { x: P.x + slide.dir * d / nn, y: P.y - slide.dir * slide.sl * d / nn, cut: 1 }; a = Math.min(a, 0.5) * (1 - slide.u / 0.3); }
      const kk = j / Math.max(1, pts.length - 1);
      return { x: P.x, y: P.y, cut: P.cut, a, w: g.w * (1 - f * 0.4) * (0.3 + 0.7 * kk), kk };
    });
    const gl = Math.sin(Math.PI * Math.min(1, f * 1.15 + 0.08)) * (1 + V.hot * 0.3);
    for (let j = 0; j + 1 < P2.length; j++) {
      const A0 = P2[j], A1 = P2[j + 1]; if (!A0 || !A1 || !!A0.cut !== !!A1.cut) continue;
      const y0 = Math.round(A0.y), y1 = Math.round(A1.y), n = Math.max(1, Math.abs(y1 - y0));
      for (let r = 0; r < n; r++) {
        const m = r / n, x = lerp(A0.x, A1.x, m), w = Math.max(1, Math.round(lerp(A0.w, A1.w, m))), kk = lerp(A0.kk, A1.kk, m), y = y0 + Math.sign(y1 - y0) * r, x0 = Math.round(x - w / 2);
        q.globalAlpha = quant(A0.a); q.fillStyle = A.core[(y & 1)]; q.fillRect(x0, y, w, 1);
        const lv = Math.floor(gl * (0.45 + 0.55 * kk) * 4.2);
        q.globalAlpha = 1;
        if (lv >= 1) { q.fillStyle = A.edge[Math.min(3, lv) - 1]; q.fillRect(x0 - 1, y, 1, 1); }
        if (lv >= 2) { q.fillStyle = A.edge[Math.min(3, lv) - 2]; q.fillRect(x0 + w, y, 1, 1); }
      }
      // the cut end glows white for a moment
      if (A0.cut && slide && slide.u < 0.12 && j === P2.findIndex(z => z && z.cut)) { q.fillStyle = A.edge[3]; q.fillRect(Math.round(A0.x - A0.w / 2), Math.round(A0.y), Math.max(1, Math.round(A0.w)), 1); }
    }
  }
  q.globalAlpha = 1;
  // white ash from the tops that were cut: motes falling and blinking out
  if (front) for (const c of cuts) {
    const u = t - c.tc; if (u > 1.1) continue;
    for (let i = 0; i < 7; i++) {
      const x = Math.round(c.cx + (hash2(i, c.tc * 10, 431) - 0.5) * c.len * 0.8 + c.dir * u * 10), y = Math.round(c.cy - 6 + (hash2(i, c.tc * 10, 432) - 0.5) * 10 + u * (8 + 10 * hash2(i, c.tc * 10, 433)));
      if (u > 0.8 && Math.floor(u * 20 + i) % 2) continue;
      q.fillStyle = A.edge[u < 0.3 ? 3 : u < 0.65 ? 2 : 1]; q.fillRect(x, y, 1, 1);
    }
  }
}
ART.sableGC.drawBack = (q, v, t) => saVoidDraw(q, { v }, t, false);          // (just behind her: view.js draws it before her sprite)
FX_KINDS.saVoidF = (q, e, u, dt, t) => saVoidDraw(q, e, t, true);

// ---------------------------------------------------------------- a swallowed spell, thrown back (plan 21)
// The user: "throws back with the same animation but colored with more black and white flare". While a hero's spell is
// cast at her, every effect it makes is recorded (SA_RECS, by the act's start). When she throws it back (saReturn,
// js/foes/sable-moves.js), the same effects play again, mirrored about the middle between her and the caster so they fly
// from her to her, on the same clock (shifted by her wind-up), and drawn through a black and white filter. Over them
// her own flare: an orb brought round to her hand, and at each hit a white star with a black ring and black cracks.
const SA_RECS = {};
const SA_BW_FILTER = 'grayscale(1) contrast(2.1) brightness(1.18)';
const saSpellOn = (F, A) => A && A.actor && A.actor.side === 'hero' && A.target && KITS[A.target.kind] && KITS[A.target.kind].voidOrbs && fxSpell(A.move);
{
  const add0 = Fx.add;
  Fx.add = function (o) {
    const r = add0.call(this, o), F = typeof View !== 'undefined' && View.F, A = F && F.act;
    if (!o.bw && saSpellOn(F, A)) {
      const R = SA_RECS[A.t0] = SA_RECS[A.t0] || { t0: A.t0, list: [], cx: (View.of(A.actor) || A.actor).x, sx: (View.of(A.target) || A.target).x };
      if (R.list.length < 400) R.list.push(o);
      const ks = Object.keys(SA_RECS); if (ks.length > 4) delete SA_RECS[ks[0]];
    }
    return r;
  };
  // The thrown-back ones (e.bw = { sh, X }) are the spell's own effects, untouched: each replay is drawn on the spell's
  // own clock (t - sh), so everything that follows the caster (her crystal, her lance growing a key at a time) is where
  // it was then, with the canvas turned round about X (between her and her), and through the black and white filter.
  const wrap = name => {
    const d0 = Fx[name];
    Fx[name] = function (q, t) {
      if (!this.list.some(e => e.bw)) return d0.call(this, q, t);
      const all = this.list, groups = new Map();
      for (const e of all) if (e.bw) { if (!groups.has(e.bw)) groups.set(e.bw, []); groups.get(e.bw).push(e); }
      this.list = all.filter(e => !e.bw); d0.call(this, q, t); let kept = this.list;
      for (const [R, L] of groups) {
        if (t < R.from) { kept = kept.concat(L); continue; }
        this.list = L; q.save(); q.filter = SA_BW_FILTER; q.transform(-1, R.s || 0, 0, 1, 2 * R.X, -(R.s || 0) * R.X);  // mirror in x, sheared so it starts at her height and lands at the caster's
        d0.call(this, q, t - R.sh); q.restore(); kept = kept.concat(this.list);
      }
      this.list = kept;
    };
  };
  wrap('drawFloor'); wrap('draw');
}
// what her state shows besides the void: the swallowing, and the throw back starting
{
  const st0 = ART.sableGC.state;
  ART.sableGC.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a);
    const F = View.F, A = F && F.act;
    // a spell reaching her: at each hit an orb drinks it (saGulp), its light drawn in
    if (saSpellOn(F, A) && A.target === v.u) for (const b of A.blows) if (b.swallowed && !b.saShown) {
      b.saShown = true; const G = saRig(p), dir = v.flip ? -1 : 1;
      Fx.kind('saGulp', { x: v.x - dir * 8, y: v.y - 30, t0: t, life: 0.55, bw: false, sx: v.x });
      Sfx.play('rvSnap', 0);
    }
    // her throw back: once, as it starts
    if (a && a.id === 'saReturn' && a.move.ret && v.saRet !== a.t0) {
      v.saRet = a.t0;
      const R = SA_RECS[a.move.ret.t0], by = F.units.find(q => q.id === a.move.ret.by), bv = by && View.of(by), dir = v.flip ? -1 : 1;
      const back = v.saVoid ? v.saVoid.back : { x: v.x, y: v.y - 40 };
      Fx.kind('saOrbFly', { x0: back.x, y0: back.y, x1: v.x + dir * 10, y1: v.y - 30, t0: t + 0.1, life: a.move.ret.lead - 0.1, bw: false });
      if (R) {
        const cx = bv ? bv.x : R.cx, cy = bv ? bv.y : v.y, G = { X: (cx + v.x) / 2, s: Math.abs(cx - v.x) > 8 ? 2 * (v.y - cy) / (cx - v.x) : 0, sh: a.t0 + a.move.ret.lead - R.t0, from: a.t0 + a.move.ret.lead };
        for (const e of R.list) Fx.list.push(Object.assign({}, e, { bw: G }));
      }
      for (const b of a.blows) if (bv) Fx.kind('saFlare', { x: bv.x, y: bv.y - 24, t0: b.L - 0.02, life: 0.5, bw: false });
    }
  };
}
// (v0.89.1, plan 43, sheet C11 row 3) her strike, after the user's void sheet: a white star bursts; a black hole opens out
// of it with a ring of white spikes round its lip (flickering), dark smoke torn round it in curls, and grey stones thrown
// out of it, tumbling and dragged down; then the hole shuts and its rim breaks into flecks. e.s: how big (1 as before).
// (Was a white cross with a thin black ring and cracks.)
FX_KINDS.saFlare = function (q, e, u, dt, t) {
  const A = SA_VOID, s = e.s || (e.life >= 0.55 ? 1.15 : e.life <= 0.35 ? 0.7 : 0.9), x = Math.round(e.x), y = Math.round(e.y), f = Math.floor(t * 30), sd = e.seed || 0, qa = a => Math.round(clamp(a, 0, 1) * 4) / 4;
  const px = (X, Y, c, a) => { const al = qa(a); if (al <= 0) return; q.globalAlpha = al; q.fillStyle = c; q.fillRect(Math.round(X), Math.round(Y), 1, 1); };
  if (u < 0.5) { q.save(); q.globalCompositeOperation = 'lighter'; const r = 28 * s, g = q.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.55 * (1 - u * 2)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); q.restore(); }
  // the star: long across, shorter up and down, two short diagonals, gone in its first fifth
  if (u < 0.22) {
    const k = 1 - u / 0.22, L = Math.round((12 + 22 * k) * s), Lv = Math.round(L * 0.5), Ld = Math.round(L * 0.3);
    for (let d = -L; d <= L; d++) px(x + d, y, A.edge[3], 1 - Math.abs(d) / (L + 1) * 0.6);
    for (let d = -Lv; d <= Lv; d++) px(x, y + d, A.edge[3], 1 - Math.abs(d) / (Lv + 1) * 0.6);
    for (let d = -Ld; d <= Ld; d++) { px(x + d, y + d, A.edge[2], k); px(x + d, y - d, A.edge[2], k); }
  }
  const open = easeOut(clamp((u - 0.04) / 0.22, 0, 1)) * (1 - smooth(clamp((u - 0.5) / 0.4, 0, 1))), R = (2 + 9 * open) * s;
  // smoke torn round it: curls swept out round the hole, dark at their roots, grey at their ends
  for (let i = 0; i < 12; i++) {
    const a0 = i / 12 * TAU + hash2(i, sd, 471) * 0.5, sw = 0.8 + 0.7 * hash2(i, sd, 472), r0 = R + 1, r1 = r0 + (7 + 11 * hash2(i, sd, 473)) * s * easeOut(clamp(u / 0.45, 0, 1));
    for (let j = 0; j <= 9; j++) { const k = j / 9, rr = lerp(r0, r1, k), an = a0 + sw * k + u * 0.9; px(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.8, k > 0.6 ? '#4a4a58' : '#1a1a22', (1 - u) * (1 - k * 0.5)); px(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.8 + 1, '#0c0c12', (1 - u) * (1 - k) * 0.5); }
  }
  // the hole and its lip of white spikes
  if (R >= 1.5 && open > 0.05) {
    for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) if (Math.hypot(dx, dy / 0.85) < R - 0.4) px(x + dx, y + dy, A.core[0], 1);
    const n = Math.round(16 + 6 * s);
    for (let i = 0; i < n; i++) {
      if (u > 0.5 && hash2(i, sd, 474) < (u - 0.5) * 2.4) continue;
      const an = i / n * TAU + hash2(i, sd, 476) * 0.2, sp = ((i % 2 ? 1.5 : 3) + 4 * hash2(i, f >> 1, 475)) * s * open + 1, c = Math.cos(an), sn = Math.sin(an) * 0.85;
      for (let r = R - 1; r <= R + sp; r += 0.5) px(x + c * r, y + sn * r, r > R + sp * 0.65 ? '#a8a8bc' : '#ffffff', 1 - u * 0.5);
    }
  } else if (u > 0.5) {
    // the rim gone to flecks, drifting out
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + hash2(i, sd, 477), r = (8 + 14 * (u - 0.5)) * s; px(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8, '#ffffff', (1 - u) * 1.6); }
  }
  // stones thrown out of it, tumbling and dragged down
  const ns = Math.round(5 * s);
  for (let i = 0; i < ns; i++) {
    const an = -Math.PI * (0.1 + 0.8 * hash2(i, sd, 478)) + (i % 2 ? 0 : Math.PI * 0.15), sp = (70 + 70 * hash2(i, sd, 479)) * s, d = sp * (1 - Math.exp(-dt * 5)) / 5;
    const sx = x + Math.cos(an) * (d + R), sy = y + Math.sin(an) * (d + R) * 0.8 + 110 * dt * dt, sz = 1 + Math.floor(hash2(i, sd, 480) * 2.2 * s), fl = (f + i) % 4 < 2;
    if (u < 0.06) continue;
    for (let a = 0; a < sz + 1; a++) for (let b = 0; b < sz; b++) px(sx + (fl ? a : b), sy + (fl ? b : a), (fl ? b : a) === 0 ? '#c8c8d8' : '#4a4a58', 1 - u * 0.8);
  }
  q.globalAlpha = 1;
};
// an orb brought round from her back to her hand, a black trail behind it, white glints off its rim
FX_KINDS.saOrbFly = function (q, e, u, dt, t) {
  const A = SA_VOID, k = smooth(u), arc = Math.sin(u * Math.PI) * -10;
  for (let j = 6; j >= 0; j--) {
    const kk = smooth(clamp(u - j * 0.04, 0, 1)), x = Math.round(lerp(e.x0, e.x1, kk)), y = Math.round(lerp(e.y0, e.y1, kk) + Math.sin(kk * Math.PI) * -10);
    const r = j ? 2 - j * 0.25 : 3.2;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const d = Math.hypot(dx, dy); if (d > r) continue; q.globalAlpha = j ? Math.round((1 - j / 7) * 4) / 4 : 1; q.fillStyle = !j && d > r - 0.9 ? (dx + dy < 0 ? A.orbRim[0] : A.orbRim[2]) : A.core[0]; q.fillRect(x + dx, y + dy, 1, 1); }
  }
  q.globalAlpha = 1;
  const x = Math.round(lerp(e.x0, e.x1, k)), y = Math.round(lerp(e.y0, e.y1, k) + arc);
  if (u > 0.75) { const s = Math.round((u - 0.75) * 40); q.fillStyle = A.edge[3]; q.fillRect(x - s, y, s * 2 + 1, 1); q.fillRect(x, y - s, 1, s * 2 + 1); }
};
// a spell drunk by an orb: its light drawn in to a point in a tightening spiral, a black ring closing on it
FX_KINDS.saGulp = function (q, e, u, dt, t) {
  const A = SA_VOID, x = Math.round(e.x), y = Math.round(e.y);
  for (let i = 0; i < 14; i++) {
    const r = (1 - u) * (8 + 14 * hash2(i, e.seed, 461)), an = i / 14 * TAU + u * 7;
    q.fillStyle = A.edge[u < 0.5 ? 3 : 2]; q.globalAlpha = Math.round((1 - u * 0.8) * 4) / 4; q.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * 0.85), 1, 1);
  }
  const rr = 12 * (1 - easeOut(u)) + 1, n = Math.ceil(rr * 6);
  for (let i = 0; i < n; i++) { const an = i / n * TAU; q.globalAlpha = 0.75; q.fillStyle = A.core[0]; q.fillRect(Math.round(x + Math.cos(an) * rr), Math.round(y + Math.sin(an) * rr * 0.85), 2, 1); }
  q.globalAlpha = 1;
  if (u > 0.8) { q.fillStyle = A.edge[3]; q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3); }
};
