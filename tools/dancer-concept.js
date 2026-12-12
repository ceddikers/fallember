'use strict';
// Three looks for THE STORM DANCER (plan 25 section 2.2; area 2 act 2's elite), for the user to pick from before any
// animating. Not loaded by the game: tools/dancer.html stands them on the Storm Ridge beside the hero.
//
// A dancer of the steppe's storm rites. She (she/her) fights with the wind, not against it, and is always turning.
// Two steel war fans as wide as her arms, long ribbon sleeves, a folded kite frame on her back, small bells at her
// ankles. Dark body, one accent: the fans' white-blue edge (not the duelist's violet, not the rival's gold).
//  A · THE KITE-WING: the kite folded on her back like two swept wings rising past her head. A high bun with a long
//      pin, a fitted jacket with a high collar, wide trousers gathered at the ankle over the bells. Ribbons from the
//      wrists. Her fans held closed along her forearms, reverse grip, like batons.
//  B · THE BELL VEIL: a tall rite headdress with strings of bells hanging round her face like a veil. A long robe, the
//      skirt split to the hip, sleeves so long and wide they hang to her knees. The kite is folded into a round frame,
//      a wheel behind her shoulders, its silk drawn tight like a drum. The fans the biggest of the three.
//  C · THE STORM CROW: small and sharp. A half-mask with a long brow like a crow's, short hair, one long braid. A short
//      cape cut into feathers, a cropped top, a wide sash whose two streamers are her ribbons. The kite folded to one
//      spar and its crossbar, lashed across her back in an X. Wrapped shins. The fans held half open, out like blades.
// Each in an idle (dcA, dcB, dcC) and mid-turn with the fans open (dcAs, dcBs, dcCs).
// Drawn the Herder's way: pixel-letter heads, the rest in code, mirrored to face the party (x+ is toward them).
// Pose channels over cast.js's: na, nb the near and far fan's angle (degrees, 0 at the party, -90 up), oa, ob how
// open each is (0 closed .. 1), wind how hard the cloth streams (+ toward -x, behind her), spin 0..1 mid-turn.

const DC_R = {
  hair: ['#05050a', '#0e0e18', '#1c1c2c', '#343850'],
  skin: ['#1e1618', '#3a2a2c', '#5c4440', '#7c5c52'],
  silk: ['#06070c', '#0e1018', '#1a1e2c', '#2e3448'],
  silkB: ['#040508', '#0a0b12', '#141824', '#242a3c'],
  sash: ['#141a2a', '#2a3450', '#46557c', '#7484ac'],
  steel: ['#0a0c12', '#1c2030', '#3a4258', '#6e7c98'],
  edge: ['#4a6aa8', '#a8c8ff', '#e8f2ff', '#ffffff'],
  wood: ['#0c0a0a', '#1e1816', '#322824', '#4c3e36'],
  kite: ['#07080e', '#10131e', '#1c2232', '#2e3850'],
  bell: ['#1a1c24', '#4a5060', '#8a92a8', '#d0d8e8'],
  mask: ['#0a0a10', '#1a1a24', '#2c2c3c', '#4a4c64'],
  wrap: ['#0c0c12', '#1a1a24', '#2a2a38', '#40405a'],
};
const dcRamps = (pal, o) => Object.assign({ ramps: DC_R, pal }, o);
const DCH = { 1: '#05050a', 2: '#0e0e18', 3: '#1c1c2c', 4: '#343850', s: '#3a2a2c', S: '#5c4440', T: '#7c5c52', e: '#0a0a12', w: '#c8e4ff', p: '#6e7c98', P: '#e8f2ff',
  b: '#4a5060', B: '#d0d8e8', m: '#1e1e2a', M: '#363a4e', N: '#646a8a' };
const DCA = dcRamps(DCH, { hip: 22, sh: 12.5, headUp: 28, thigh: 11, shin: 11, arm: [9.5, 9.5] });
// a high bun, a pin through it, bangs swept forward over the brow, a calm profile
DCA.head = [
  '................',
  '.......111......',
  '......12321..P..',
  '......123321p...',
  '.......1231p....',
  '.....111221.....',
  '....12333321....',
  '...1233444321...',
  '..12334444S431..',
  '..1233sSSSS441..',
  '..123sSSSSSS31..',
  '..123sSewSSSS1..',
  '..1233sSSSSSs...',
  '...123.sSSSS....',
  '...12...sSs.....',
  '....1...........',
];
const DCB = dcRamps(DCH, { hip: 23, sh: 13, headUp: 28.5, thigh: 11.5, shin: 11.5, arm: [10, 10] });
// the headdress's band over the brow; bell strings hang down round the face
DCB.head = [
  '................',
  '................',
  '................',
  '....1111111.....',
  '...123333321....',
  '..1MMNNNNNNM1...',
  '..1mMMMMMMMMm...',
  '..123bsSSSbS1...',
  '..12.BsSSSBST...',
  '..12.bsSewbST...',
  '..12.bsSSSbSs...',
  '..12.BssSSBs....',
  '...1.b.sSSb.....',
  '.....B.sss.B....',
  '.....b.....b....',
  '................',
];
const DCC = dcRamps(DCH, { hip: 20, sh: 12, headUp: 27, thigh: 10, shin: 10, arm: [9, 9] });
// short hair, the half-mask: a long brow out over the eyes like a beak, the lower face bare
DCC.head = [
  '................',
  '................',
  '.....1111.......',
  '....123321......',
  '...12333321.....',
  '..1233443321....',
  '..12334444321...',
  '..1233mMMMMMNN..',
  '..123mMMMMMNNNNm',
  '..12mMMMewMMmm..',
  '..12mmMMMMMm....',
  '..1233sSSSSs....',
  '...122sSSSSs....',
  '...12..sSSs.....',
  '...12...ss......',
  '...1............',
];

// ---------------------------------------------------------------- parts
// a war fan: steel ribs from the pivot at h, centred on ang, open 0..1, r long; the white-blue edge along its rim.
// Closed, it is a short steel baton.
function dcFan(h, ang, open, r, R) {
  const a0 = ang * D2R;
  if (open < 0.12) {
    const t = { x: h.x + Math.cos(a0) * r, y: h.y + Math.sin(a0) * r };
    prPart(); prCap(h, t, 1.4, 1.2, R.steel);
    prLine({ x: h.x + Math.sin(a0) * 0.8, y: h.y - Math.cos(a0) * 0.8 }, { x: t.x + Math.sin(a0) * 0.8, y: t.y - Math.cos(a0) * 0.8 }, R.edge.l, true);
    prDot(t, R.edge.h);
    return;
  }
  const sp = open * 150 * D2R, n = 9, arc = [];
  for (let i = 0; i <= 16; i++) { const a = a0 - sp / 2 + sp * i / 16; arc.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r }); }
  // the leaf: dark steel, ribbed
  prPart(); prPoly([h].concat(arc), R.steel, 0.1);
  prStrokes(R.steel, a0, { len: 5, wid: 1, seed: 21, clump: 0.3 });
  for (let i = 0; i < n; i++) {
    const a = a0 - sp / 2 + sp * i / (n - 1);
    prLine({ x: h.x + Math.cos(a) * 2, y: h.y + Math.sin(a) * 2 }, { x: h.x + Math.cos(a) * (r - 1), y: h.y + Math.sin(a) * (r - 1) }, i % 2 ? R.steel.l : R.steel.d, true);
  }
  // the edge: white-blue, brightest where it faces the party
  for (let i = 0; i < arc.length; i++) { const q = arc[i]; prDot(q, i % 3 === 1 ? R.edge.h : R.edge.l); }
  for (let i = 0; i < arc.length - 1; i++) prDot({ x: (arc[i].x + arc[i + 1].x) / 2, y: (arc[i].y + arc[i + 1].y) / 2 }, R.edge.m);
  prPart(); prEll(h, 1.3, 1.3, R.steel); prDot(h, R.edge.l);          // (the pivot rivet)
}
// a ribbon from a, streaming behind (wind: + toward -x) and falling; seed varies its wave
function dcRibbon(a, len, wind, fall, w0, w1, R, seed = 1) {
  const pts = [a];
  for (let i = 1; i <= 7; i++) {
    const k = i / 7;
    pts.push({ x: a.x - wind * len * k + Math.sin(k * 5 + seed) * 2.5 * k, y: a.y + fall * len * k * k + Math.cos(k * 4 + seed) * 1.6 * k });
  }
  prPart(); prRibbon(pts, w0, w1, R, { phase: seed });
}
// little bells round an ankle
function dcBells(L, R) { for (const dx of [-1.5, 0.5, 2.5]) prDot({ x: L.F.x + dx - 0.5, y: L.F.y - 3 }, dx === 0.5 ? R.bell.h : R.bell.l); }
function dcRig(C, p) {
  const G = castRig(C, p), ar = C.arm;
  G.elR = bwElbow(G.sR, G.hand, ar[0], ar[1]); G.elL = bwElbow(G.sL, G.handL, ar[0], ar[1]);
  return G;
}
// (poses are written at the first, larger size; DC_K brings their reach down to the body as drawn)
const DC_K = 0.8;
const dcP = o => { const p = Object.assign({}, CAST_BASE, { fl: 1, na: 90, nb: 90, oa: 0, ob: 0, wind: 0.4, spin: 0 }, o); for (const k of ['ff', 'fb', 'rHx', 'rHy', 'lHx', 'lHy', 'fby', 'drop']) p[k] = Math.round(p[k] * DC_K); return p; };
function dcArt(C, poses, tall, draw) {
  return { rest: 'idle', facing: 'left', poses, mass: 0.8, stride: 18, hitY: 34, hitX: 5, front: 5, tall, face: { x: 5, y: -48 },
    shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
    idle(p, t, id) { castBreath(p, t, id); },
    glowOf(v, t, out) {
      const G = dcRig(C, v.p), s = v.flip ? -1 : 1;
      for (const [h, o] of [[G.hand, v.p.oa], [G.handL, v.p.ob]]) out.push({ x: v.x + s * h.x, y: v.y + h.y, r: 18 + 26 * o, col: [180, 215, 255], a: 0.14 + 0.26 * o });
    },
    draw(p, st, o = {}) { castRamps(C); prBegin(-140, -175, 150, 16); draw(p, C.R, dcRig(C, p), C.ch); sprKeep(st, true, o.tint, '#c8dcff'); },
  };
}

// ---------------------------------------------------------------- A · the Kite-Wing
const DCA_POSES = {
  // weight on the back leg, the near hand low with the closed fan along the forearm, the far hand at the hip
  idle: dcP({ ff: 7, fb: -6, lean: 1, rHx: 4, rHy: -40, lHx: -2, lHy: -24, na: -72, nb: 96, wind: 0.5 }),
  // mid-turn: arms flung wide, both fans open, the back foot lifted, ribbons swung round her
  spin: dcP({ ff: 4, fb: -14, fby: 9, lean: -3, tip: -6, rHx: 30, rHy: -56, lHx: -26, lHy: -48, na: -40, nb: -150, oa: 1, ob: 0.85, wind: 1.1, spin: 1 }),
};
ART.dcA = dcArt(DCA, DCA_POSES, 78, (p, R, G, ch) => {
  const ux = G.lean, y = G.hipY;
  // the kite on her back, folded: two swept wings of black silk on thin spars, rising past her head and back
  for (const [dx, h, sw] of [[-12, 52, 1], [-7, 57, 0]]) {
    const r0 = { x: ux - 4, y: y - 12 }, top = { x: ux + dx - 14 - 6 * p.spin, y: y - h + 6 * p.spin }, low = { x: ux + dx - 6, y: y + 6 };
    prPart(); prPoly([r0, top, { x: top.x - 4, y: top.y + 8 }, low], sw ? R.kite : R.silkB, 0.25);
    prStrokes(sw ? R.kite : R.silkB, -1.2, { len: 10, wid: 1, seed: 30 + dx, clump: 0.25 });
    prPart(); prNoRim(); prCap(r0, top, 0.6, 0.5, R.wood); prPart(); prNoRim(); prCap(top, low, 0.5, 0.5, R.wood);
    prDot(top, R.edge.m);
  }
  // the far ribbon and arm
  dcRibbon(G.handL, 34, p.wind, 0.5 - p.spin * 0.5, 1, 2.6, R.sash, 2);
  castArm(G.sL, G.elL, G.handL, R.silkB, R.skin, 1.9);
  dcFan(G.handL, p.nb, p.ob, p.ob ? 21 : 13, R);
  // wide trousers gathered at the ankle, bells
  for (const L of [G.back, G.front]) {
    prPart(); prCap(L.H, L.K, 2.6, 2.6, R.silk); prPart(); prCap(L.K, { x: lerp(L.K.x, L.F.x, 0.78), y: lerp(L.K.y, L.F.y, 0.78) }, 2.6, 1.6, R.silk);
    prStrokes(R.silk, Math.PI / 2, { len: 9, wid: 1, seed: 33, clump: 0.25 });
    prPart(); prCap({ x: lerp(L.K.x, L.F.x, 0.8), y: lerp(L.K.y, L.F.y, 0.8) }, L.F, 1.2, 1.1, R.wrap);
    prPart(); prCap({ x: L.F.x - 0.5, y: L.F.y + 1 }, { x: L.F.x + 2.4, y: L.F.y + 1 }, 1, 0.9, R.wrap);
    dcBells(L, R);
  }
  // the fitted jacket: narrow waist, a high collar, a sash tied with its tails blowing
  prPart(); prPoly([{ x: ux - 6, y: y - 15 }, { x: ux + 5, y: y - 15 }, { x: ux + 4, y: y - 4 }, { x: ux + 6, y: y + 3 }, { x: ux - 7, y: y + 3 }, { x: ux - 5, y: y - 4 }], R.silk, 0.6);
  prStrokes(R.silk, Math.PI / 2, { len: 7, wid: 1, seed: 35 });
  prLine({ x: ux + 3, y: y - 14 }, { x: ux + 1, y: y + 2 }, R.silk.l, true);          // (the jacket's crossed front)
  prPart(); prCap({ x: ux - 6, y: y - 2 }, { x: ux + 5, y: y - 2 }, 1.6, 1.6, R.sash);
  dcRibbon({ x: ux - 6, y: y - 2 }, 16, p.wind, 0.8, 0.8, 1.6, R.sash, 4);
  prPart(); prPoly([{ x: ux - 3, y: y - 15 }, { x: ux - 2, y: y - 19 }, { x: ux + 3, y: y - 19 }, { x: ux + 4, y: y - 15 }], R.silk, 0.4);          // (the collar)
  castHead(DCA, G, DCA.head, ch, p.tip);
  // the near ribbon, arm and fan
  dcRibbon(G.hand, 40, p.wind, 0.55 - p.spin * 0.6, 1, 3, R.sash, 7);
  castArm(G.sR, G.elR, G.hand, R.silk, R.skin, 2);
  dcFan(G.hand, p.na, p.oa, p.oa ? 22 : 14, R);
});

// ---------------------------------------------------------------- B · the Bell Veil
const DCB_POSES = {
  // tall and still, the fans closed and crossed in front of her waist, the sleeves hanging to her knees
  idle: dcP({ ff: 5, fb: -4, rHx: 7, rHy: -33, lHx: 3, lHy: -31, na: -140, nb: -40, wind: 0.3 }),
  spin: dcP({ ff: 6, fb: -12, fby: 4, lean: -2, tip: -4, rHx: 28, rHy: -60, lHx: -28, lHy: -40, na: -60, nb: 170, oa: 1, ob: 1, wind: 1.2, spin: 1 }),
};
ART.dcB = dcArt(DCB, DCB_POSES, 84, (p, R, G, ch) => {
  const ux = G.lean, y = G.hipY;
  // the kite folded into a round frame: a wheel behind her shoulders, silk tight as a drum, spokes
  { const c = { x: ux - 10 - p.spin * 3, y: y - 13 }, rr = 14;
    prPart(); prEll(c, rr, rr, R.kite, 0.5);
    prStrokes(R.kite, 0.6, { len: 8, wid: 1, seed: 40, clump: 0.25 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + p.spin * 0.6; prLine(c, { x: c.x + Math.cos(a) * rr, y: c.y + Math.sin(a) * rr }, R.wood.l, true); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; prDot({ x: c.x + Math.cos(a) * rr, y: c.y + Math.sin(a) * rr }, i % 5 ? R.wood.m : R.wood.h); }
    prPart(); prEll(c, 2, 2, R.wood); }
  // the far sleeve: wide and long, hanging, its end a ribbon
  const sleeve = (s, e, h, len, seed) => {
    castArm(s, e, h, R.silkB, R.skin, 1.9);
    const fall = 1.1 - p.spin * 0.9;
    prPart(); prPoly([e, { x: h.x + 2, y: h.y - 1 }, { x: h.x - p.wind * len * 0.5, y: h.y + fall * len * 0.6 }, { x: e.x - p.wind * len * 0.45 - 3, y: e.y + fall * len * 0.5 }], R.kite, 0.3);
    prStrokes(R.kite, Math.PI / 2 - p.wind * 0.5, { len: 10, wid: 1, seed });
    dcRibbon({ x: h.x - p.wind * len * 0.5 + 1, y: h.y + fall * len * 0.6 }, len * 0.8, p.wind, fall * 0.6, 1.2, 2.4, R.sash, seed);
  };
  sleeve(G.sL, G.elL, G.handL, 30, 3);
  dcFan(G.handL, p.nb, p.ob, p.ob ? 25 : 12, R);
  // the long robe, split to the hip, the near leg showing as she steps; the hem swirls with the turn
  for (const L of [G.back, G.front]) { castLeg(L, R.silkB, R.wrap, { r: 1.8, boot: 0.7 }); dcBells(L, R); }
  { const sw = p.spin * 8;
    prPart(); prPoly([{ x: ux - 6, y: y - 16 }, { x: ux + 5, y: y - 16 }, { x: ux + 6, y: y }, { x: ux + 3, y: y + 4 }, { x: G.back.K.x - 2, y: -4 }, { x: -10 - sw, y: -2 }, { x: -15 - sw * 1.6, y: -1 }, { x: ux - 9, y: y + 6 }], R.silk, 0.5);
    prStrokes(R.silk, Math.PI / 2 + 0.25, { len: 12, wid: 1, seed: 43, clump: 0.2 });
    prPart(); prPoly([{ x: ux + 2, y: y + 2 }, { x: ux + 6, y: y }, { x: G.front.K.x + 2, y: G.front.K.y }, { x: G.front.F.x + 4 + sw * 0.5, y: -1 }, { x: G.front.F.x - 1, y: -2 }, { x: G.front.K.x - 2, y: G.front.K.y + 2 }], R.silkB, 0.4); }
  prPart(); prCap({ x: ux - 6, y: y - 3 }, { x: ux + 6, y: y - 3 }, 1.8, 1.8, R.sash);
  for (const dx of [-3, 1]) prDot({ x: ux + dx, y: y - 3 }, R.bell.l);
  castHead(DCB, G, DCB.head, ch, p.tip);
  // the headdress: a crest standing up off the band like a half-open fan, black lacquer ribs; bells off its ends
  { const k = Math.round(p.tip / 8), cx = G.headX + 7 + k, by = G.headY + 5, piv = { x: cx - 1, y: by - 1 };
    const arc = []; for (let i = 0; i <= 12; i++) { const a = (-160 + 140 * i / 12) * D2R; arc.push({ x: piv.x + Math.cos(a) * 13, y: piv.y + Math.sin(a) * 11 }); }
    prPart(); prPoly([piv].concat(arc), R.mask, 0.15);
    for (let i = 0; i <= 12; i += 2) prLine(piv, arc[i], i % 4 ? R.mask.l : R.mask.d, true);
    for (const q of arc) prDot(q, R.mask.h);
    for (const q of [arc[0], arc[12]]) { prPart(); prNoRim(); prCap(q, { x: q.x, y: q.y + 4 }, 0.4, 0.4, R.bell); prDot({ x: q.x, y: q.y + 5 }, R.bell.h); } }
  sleeve(G.sR, G.elR, G.hand, 34, 8);
  dcFan(G.hand, p.na, p.oa, p.oa ? 26 : 12, R);
});

// ---------------------------------------------------------------- C · the Storm Crow
const DCC_POSES = {
  // low and ready, the fans half open and held out like blades, one forward and one back
  idle: dcP({ ff: 9, fb: -9, drop: 3, lean: 3, tip: 4, rHx: 16, rHy: -30, lHx: -12, lHy: -30, na: -20, nb: 200, oa: 0.45, ob: 0.4, wind: 0.6 }),
  spin: dcP({ ff: 3, fb: -12, fby: 11, drop: 1, lean: -4, tip: -8, rHx: 26, rHy: -50, lHx: -24, lHy: -54, na: -70, nb: -120, oa: 1, ob: 1, wind: 1.3, spin: 1 }),
};
ART.dcC = dcArt(DCC, DCC_POSES, 70, (p, R, G, ch) => {
  const ux = G.lean, y = G.hipY;
  // the kite folded to one spar and its crossbar, lashed in an X across her back, silk wrapped tight round them
  { const a = { x: ux - 18, y: y + 6 }, b = { x: ux + 4 - p.spin * 6, y: y - 46 }, c = { x: ux - 22, y: y - 34 }, d = { x: ux + 2, y: y + 2 };
    for (const [s, e] of [[a, b], [c, d]]) {
      prPart(); prCap(s, e, 1.8, 1.4, R.kite);
      for (let k = 0.15; k < 0.9; k += 0.12) { const q = { x: lerp(s.x, e.x, k), y: lerp(s.y, e.y, k) }; prDot(q, R.kite.l); }
      prPart(); prNoRim(); prCap(s, { x: lerp(s.x, e.x, 0.1), y: lerp(s.y, e.y, 0.1) }, 0.8, 0.8, R.wood);
      prDot(e, R.edge.m);
    }
    prPart(); prCap({ x: ux - 12, y: y - 18 }, { x: ux - 6, y: y - 21 }, 1.2, 1.2, R.wrap); }          // (the lashing)
  castArm(G.sL, G.elL, G.handL, R.wrap, R.skin, 1.7);
  dcFan(G.handL, p.nb, p.ob, 19, R);
  // tight leggings, the shins wrapped, bells
  for (const L of [G.back, G.front]) {
    castLeg(L, R.silk, R.wrap, { r: 2, boot: 0.15 });
    for (const k of [0.3, 0.5, 0.7]) prDot({ x: lerp(L.K.x, L.F.x, k) + 1, y: lerp(L.K.y, L.F.y, k) }, R.wrap.l);
    dcBells(L, R);
  }
  // a short skirt panel, the cropped top, bare waist, the wide sash whose two streamers are her ribbons
  prPart(); prPoly([{ x: ux - 7, y: y - 2 }, { x: ux + 6, y: y - 2 }, { x: ux + 8, y: y + 7 }, { x: ux - 9 - p.spin * 4, y: y + 8 }], R.silkB, 0.4);
  prStrokes(R.silkB, Math.PI / 2, { len: 6, wid: 1, seed: 51 });
  prPart(); prPoly([{ x: ux - 5, y: y - 14 }, { x: ux + 4, y: y - 14 }, { x: ux + 4, y: y - 8 }, { x: ux - 5, y: y - 8 }], R.silk, 0.6);
  prPart(); prPoly([{ x: ux - 4, y: y - 8 }, { x: ux + 4, y: y - 8 }, { x: ux + 4, y: y - 4 }, { x: ux - 4, y: y - 4 }], R.skin, 0.4);
  prPart(); prCap({ x: ux - 6, y: y - 3 }, { x: ux + 5, y: y - 3 }, 2, 2, R.sash);
  dcRibbon({ x: ux - 6, y: y - 3 }, 38, p.wind, 0.5 - p.spin * 0.5, 1.2, 2.6, R.sash, 5);
  dcRibbon({ x: ux - 5, y: y - 2 }, 30, p.wind * 0.85, 0.7 - p.spin * 0.4, 1, 2.2, R.sash, 9);
  // the short cape cut into feathers, over the shoulders
  { const sw = p.wind * 6;
    const pts = [{ x: ux - 7, y: y - 17 }, { x: ux + 5, y: y - 17 }, { x: ux + 6, y: y - 11 }];
    for (let i = 0; i <= 6; i++) { const x = ux + 4 - i * 2.4 - sw * i / 6; pts.push({ x, y: y - 9 + (i % 2 ? 3 : 0) + i * 0.6 }); }
    pts.push({ x: ux - 10 - sw, y: y - 12 });
    prPart(); prPoly(pts, R.silkB, 0.3);
    prStrokes(R.silkB, 1.9, { len: 5, wid: 1, seed: 53, clump: 0.3 }); }
  castHead(DCC, G, DCC.head, ch, p.tip);
  // the braid, long, swinging behind
  { const k = Math.round(p.tip / 8), r0 = { x: G.headX + 4 + k, y: G.headY + 9 };
    const pts = [r0]; for (let i = 1; i <= 6; i++) pts.push({ x: r0.x - p.wind * i * 3.2, y: r0.y + i * 3 * (1 - p.spin * 0.7) + Math.sin(i) });
    for (let i = 0; i < pts.length - 1; i++) { prPart(); prCap(pts[i], pts[i + 1], 1.3 - i * 0.12, 1.2 - i * 0.12, R.hair); prDot(pts[i], R.hair.l); }
    prDot(pts[pts.length - 1], R.edge.m); }
  castArm(G.sR, G.elR, G.hand, R.wrap, R.skin, 1.8);
  dcFan(G.hand, p.na, p.oa, 20, R);
});

// the mid-turn versions: the same drawing, resting in the spin pose
for (const k of ['dcA', 'dcB', 'dcC']) { ART[k + 's'] = Object.assign({}, ART[k], { rest: 'spin' }); }
for (const [k, n] of [['dcA', 'The Kite-Wing'], ['dcB', 'The Bell Veil'], ['dcC', 'The Storm Crow']]) for (const s of ['', 's'])
  KITS[k + s] = { name: n, art: k + s, hp: 5600, stats: { str: 58, mag: 90, def: 16, res: 24, spd: 30, eva: 20 }, stagger: 40, moves: [] };
