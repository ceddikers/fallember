'use strict';
// THE STORM DANCER, drawn: look A "the Kite-Wing" (the pick, 2026-12-10; first drawn in tools/dancer-concept.js). A
// dancer of the steppe's storm rites: a kite folded on her back like two swept wings rising past her head, a high bun
// with a long pin, a fitted jacket with a high collar, wide trousers gathered at the ankle over little bells, ribbons
// from the wrists, two steel war fans as wide as her arms. Dark body, one accent: the fans' white-blue edge.
// Moves and rules: js/foes/dancer-moves.js. Drawn the Herder's way: a pixel-letter head, the rest in code, facing +x
// (toward the party: fl 1 mirrors her to face them; a spin flips her round and back).
//
// Pose channels over cast.js's: na, nb the near and far fan's angle (degrees, 0 at the party, -90 up); oa, ob how open
// each is (0 closed .. 1); hn, hf the fan in each hand (0: thrown); wind how hard her cloth streams (the stage's wind
// sets which way); spin 0..1 mid-turn; kite 0..1 the kite opened out; kf the open kite folded back (Stoop's dive);
// gnd 0..1 down out of her hover; jy off the floor (stage pixels); bl a step that rings her ankle bells.

const SD_R = {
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
  wrap: ['#0c0c12', '#1a1a24', '#2a2a38', '#40405a'],
};
const SDK = { ramps: SD_R, pal: { 1: '#05050a', 2: '#0e0e18', 3: '#1c1c2c', 4: '#343850', s: '#3a2a2c', S: '#5c4440', T: '#7c5c52', e: '#0a0a12', w: '#c8e4ff', p: '#6e7c98', P: '#e8f2ff' },
  hip: 22, sh: 12.5, headUp: 28, thigh: 11, shin: 11, arm: [9.5, 9.5] };
SDK.head = [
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
// her white-blue (the Rod Bearer's storm: the same sky)
const SD_EL = ['#0c1830', '#24508a', '#5a96e0', '#c4e2ff', '#ffffff'];
const SD_PALE = ['#ffffff', '#e8f2ff', '#a8c8ff', '#4a6aa8'];

// ---------------------------------------------------------------- drawing parts
// a war fan: steel ribs from the pivot at h, centred on ang, open 0..1, r long; the white-blue edge along its rim.
// Closed, a real folded fan: a straight narrow wedge of stacked ribs, a guard stick down each side, the rib ends
// stepped at the wide end, the pivot rivet at the narrow end.
function sdFan(h, ang, open, r, R) {
  const a0 = ang * D2R;
  if (open < 0.12) {
    const ux = Math.cos(a0), uy = Math.sin(a0), nx = -uy, ny = ux, at = (l, s) => ({ x: h.x + ux * l + nx * s, y: h.y + uy * l + ny * s });
    prPart(); prPoly([at(0, -1), at(r, -2.4), at(r, 2.4), at(0, 1)], R.steel, 0);
    for (const s of [-0.8, 0.8]) prLine(at(2, s * 0.6), at(r - 1.5, s * 1.6), R.steel.d, true);          // the ribs stacked inside
    prLine(at(1, -1.1), at(r, -2.5), R.edge.l, true);                                                    // the guard sticks, the edge one lit
    prLine(at(1, 1.1), at(r, 2.5), R.steel.l, true);
    for (let j = 0; j < 4; j++) prDot(at(r + 0.6 - j * 0.7, -2.2 + j * 1.5), j % 2 ? R.edge.m : R.edge.h);       // the rib ends, in steps
    prPart(); prEll(h, 1.4, 1.4, R.steel); prDot(h, R.edge.h);                                           // the rivet
    return;
  }
  const sp = open * 150 * D2R, n = 9, arc = [];
  for (let i = 0; i <= 16; i++) { const a = a0 - sp / 2 + sp * i / 16; arc.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r }); }
  prPart(); prPoly([h].concat(arc), R.steel, 0.1);
  prStrokes(R.steel, a0, { len: 5, wid: 1, seed: 21, clump: 0.3 });
  for (let i = 0; i < n; i++) {
    const a = a0 - sp / 2 + sp * i / (n - 1);
    prLine({ x: h.x + Math.cos(a) * 2, y: h.y + Math.sin(a) * 2 }, { x: h.x + Math.cos(a) * (r - 1), y: h.y + Math.sin(a) * (r - 1) }, i % 2 ? R.steel.l : R.steel.d, true);
  }
  for (let i = 0; i < arc.length; i++) prDot(arc[i], i % 3 === 1 ? R.edge.h : R.edge.l);
  for (let i = 0; i < arc.length - 1; i++) prDot({ x: (arc[i].x + arc[i + 1].x) / 2, y: (arc[i].y + arc[i + 1].y) / 2 }, R.edge.m);
  prPart(); prEll(h, 1.3, 1.3, R.steel); prDot(h, R.edge.l);
}
// a ribbon from a, streaming with the wind (+ toward -x, behind her) and falling; seed varies its wave
function sdRibbon(a, len, wind, fall, w0, w1, R, seed, t) {
  const pts = [a], fl = Math.sin(t * 7 + seed) * 1.2;
  for (let i = 1; i <= 7; i++) {
    const k = i / 7;
    pts.push({ x: a.x - wind * len * k + Math.sin(k * 5 + seed + t * 6) * 2.5 * k, y: a.y + fall * len * k * k + Math.cos(k * 4 + seed + t * 5) * (1.6 + fl) * k });
  }
  prPart(); prRibbon(pts, w0, w1, R, { phase: seed });
}
function sdBells(L, R) { for (const dx of [-1.5, 0.5, 2.5]) prDot({ x: L.F.x + dx - 0.5, y: L.F.y - 3 }, dx === 0.5 ? R.bell.h : R.bell.l); }
function sdRig(p) {
  const G = castRig(SDK, p), ar = SDK.arm;
  G.elR = bwElbow(G.sR, G.hand, ar[0], ar[1]); G.elL = bwElbow(G.sL, G.handL, ar[0], ar[1]);
  G.back0 = { x: G.lean - 4, y: G.hipY - 12 };          // where the kite's frame meets her back
  return G;
}
// the kite: folded (k 0), two swept wings of black silk on thin spars rising past her head; open (k 1), two great
// wings out either side, the silk drawn tight, a cross-spar between them. Wings: [side, rise]; side -1 far (behind).
function sdKite(G, k, spin, R, t, sw, bank) {
  const b = G.back0, flap = Math.sin(t * 2.4) * 3 * k, ba = (bank || 0) * k * D2R, rot = P => ({ x: b.x + (P.x - b.x) * Math.cos(ba) - (P.y - b.y) * Math.sin(ba), y: b.y + (P.x - b.x) * Math.sin(ba) + (P.y - b.y) * Math.cos(ba) });
  for (const [side, dx, h] of [[-1, -12, 52], [1, -7, 57]]) {
    if ((side === 1) !== !!sw) continue;
    const fTop = { x: b.x + dx - 10 - 6 * spin, y: G.hipY - h + 18 + 6 * spin }, fLow = { x: b.x + dx - 2, y: G.hipY + 6 };
    const oTop = { x: b.x + side * 38 - 4, y: b.y - 26 - flap }, oLow = { x: b.x + side * 30 - 2, y: b.y + 12 - flap * 0.5 };
    const top = rot({ x: lerp(fTop.x, oTop.x, k), y: lerp(fTop.y, oTop.y, k) }), low = rot({ x: lerp(fLow.x, oLow.x, k), y: lerp(fLow.y, oLow.y, k) });
    const mid = { x: lerp(top.x, low.x, 0.5) + side * 6 * k, y: lerp(top.y, low.y, 0.5) };
    prPart(); prPoly([b, top, mid, low], side === 1 ? R.kite : R.silkB, 0.25);
    prStrokes(side === 1 ? R.kite : R.silkB, -1.2 + k * 0.8, { len: 10, wid: 1, seed: 30 + dx, clump: 0.25 });
    prPart(); prNoRim(); prCap(b, top, 0.6, 0.5, R.wood); prPart(); prNoRim(); prCap(top, low, 0.5, 0.5, R.wood);
    if (k > 0.3) {
      prPart(); prNoRim(); prCap(b, mid, 0.5, 0.5, R.wood);
      // (open: the leading spar and the silk's outer edge catch the light, so her body reads against the wings)
      prLine(b, top, R.edge.d, true); prLine(top, mid, R.edge.d, true); prLine(mid, low, R.sash.l, true);
    }
    prDot(top, R.edge.m);
  }
}

// ---------------------------------------------------------------- poses
// (written at the concept's first, larger size; SD_K brings their reach down to the body as drawn)
const SD_K = 0.8;
const SD_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 7, fb: -6, lean: 1, rHx: 4, rHy: -40, lHx: -2, lHy: -24, na: -72, nb: 96, oa: 0, ob: 0, hn: 1, hf: 1,
  wind: 0.5, spin: 0, kite: 0, kf: 0, gnd: 0, jy: 0, bl: 0, bank: 0 });
// (fl, which way she faces, is held at 0 or 1 in a pose; between two poses it turns her: fls (shoulders) and flh (hips
// and feet) follow fl (the head) a moment later, smoothArt's lag, so a turn starts at the head and ends at the feet)
const sdP = o => { const p = Object.assign({}, SD_BASE, o); p.fl = p.fl > 0.5 ? 1 : 0; p.fls = p.fl; p.flh = p.fl; for (const k of ['ff', 'fb', 'rHx', 'rHy', 'lHx', 'lHy', 'fby', 'ffy', 'drop']) p[k] = Math.round(p[k] * SD_K * 10) / 10; return p; };
const SD_POSES = (function () {
  const P = {};
  // at rest: weight on the back leg, the near fan closed along the forearm up at the shoulder, the far one by the thigh
  P.idle = sdP({});
  P.home = P.idle;
  P.walk1 = sdP({ fl: 0.2, ff: 9, fb: -8, lean: 3, bl: 1 });
  P.back1 = sdP({ ff: 4, fb: -9, lean: -1, bl: 1 });
  // in the sky (stance after half): legs trailing, the far fan half open for balance
  P.dcSky = sdP({ ff: 4, fb: -8, ffy: 3, fby: 6, lean: 2, tip: -2, rHx: 8, rHy: -44, lHx: -12, lHy: -36, nb: 150, ob: 0.5, wind: 0.8 });
  // Leaf on the Wind, held: loose, the fans half open and hanging, one foot off the ground
  P.dcLeaf = sdP({ ff: 4, fb: -4, fby: 5, lean: -1, tip: -3, rHx: 8, rHy: -32, lHx: -10, lHy: -30, na: 80, nb: 110, oa: 0.5, ob: 0.5, wind: 1.1 });
  P.dcLeafSky = Object.assign({}, P.dcLeaf);

  // ---- Opening Step: away into a turn, round and in; the closed fan raised behind her head like a baton, brought down;
  // drawn back across her body and snapped open across them; spun out and away
  P.stTurn = sdP({ adv: 0.45, fl: 0, spin: 1, ff: 4, fb: -10, fby: 8, lean: 2, rHx: -6, rHy: -40, lHx: 6, lHy: -38, na: 180, nb: 0, wind: 1, bl: 1 });
  P.stIn = sdP({ adv: 0.9, ff: 10, fb: -10, lean: 3, rHx: 10, rHy: -52, na: -110, lHx: -14, lHy: -36, wind: 0.9, bl: 1 });
  P.stCock = sdP({ adv: 1, ff: 12, fb: -10, lean: -3, tip: -6, rHx: -4, rHy: -62, na: -150, lHx: 18, lHy: -40, nb: 20, wind: 0.6 });
  P.stBaton = sdP({ adv: 1, ff: 12, fb: -10, lean: 2, tip: -2, rHx: 16, rHy: -58, na: -60, lHx: 8, lHy: -34 });
  P.stBatonHit = sdP({ adv: 1, ff: 13, fb: -11, lean: 7, tip: 4, drop: 2, rHx: 24, rHy: -40, na: 20, lHx: -8, lHy: -34 });
  P.stOpen = sdP({ adv: 1, ff: 12, fb: -10, lean: -2, rHx: 2, rHy: -44, na: 165, oa: 0.3, lHx: -10, lHy: -36 });
  P.stSnap = sdP({ adv: 1, ff: 14, fb: -11, fby: 6, lean: 8, tip: 3, drop: 3, rHx: 26, rHy: -42, na: 10, oa: 1, lHx: -16, lHy: -44, nb: -150, wind: 1.2 });
  P.stSnapF = sdP({ adv: 1, ff: 14, fb: -11, fby: 4, lean: 6, tip: 1, drop: 2, rHx: 22, rHy: -50, na: -30, oa: 1, lHx: -16, lHy: -42, nb: -150, wind: 1 });
  P.stAway = sdP({ adv: 0.5, fl: 0, spin: 1, ff: 5, fb: -12, fby: 8, lean: -2, rHx: 20, rHy: -48, na: -40, oa: 0.6, lHx: -18, lHy: -46, nb: -140, wind: 1.2, bl: 1 });
  P.stAway2 = sdP({ adv: 0.12, ff: 8, fb: -7, lean: 0, rHx: 6, rHy: -42, na: -80, lHx: -4, lHy: -26, wind: 0.8, bl: 1 });

  // ---- Thrown Fan: snapped open; drawn back across her (half turned away); flung flat; the empty hand watching it go;
  // the fingers spread (the wire takes); the haul back; caught in a turn
  P.thOpen = sdP({ rHx: 12, rHy: -48, na: -60, oa: 1, lHx: -6, lHy: -30, wind: 0.6, bl: 1 });
  P.thCock = sdP({ ff: 10, fb: -11, lean: -5, tip: -3, spin: 0.6, rHx: -18, rHy: -40, na: 185, oa: 1, lHx: 10, lHy: -40, wind: 0.8 });
  P.thRelease = sdP({ ff: 13, fb: -11, fby: 8, lean: 8, tip: 2, drop: 2, rHx: 26, rHy: -42, na: 0, hn: 0, lHx: -14, lHy: -40, wind: 1.1 });
  // (the fan's cord runs from her throwing hand; the other hand comes across and takes it as the fan flies)
  P.thFollow = sdP({ ff: 12, fb: -10, fby: 3, lean: 4, rHx: 22, rHy: -38, hn: 0, lHx: 8, lHy: -38, wind: 0.8, bl: 1 });
  P.thGrab = sdP({ ff: 12, fb: -10, lean: 3, tip: 1, rHx: 16, rHy: -40, hn: 0, lHx: 24, lHy: -40, wind: 0.8 });
  // the haul: feet planted wide and the knees bent, both hands forward on the cord; one big two-handed yank back past
  // her hip, the whole body leaning away; the near hand thrown up and out for the catch; the wrist snapped, the fan open
  P.thPlant = sdP({ ff: 15, fb: -12, drop: 5, lean: 1, tip: 2, rHx: 18, rHy: -38, hn: 0, lHx: 26, lHy: -38, wind: 0.9 });
  P.thHaul = sdP({ ff: 16, fb: -13, drop: 7, lean: -9, tip: -6, rHx: -6, rHy: -32, hn: 0, lHx: 2, lHy: -34, wind: 1.1 });
  P.thHaul2 = sdP({ ff: 16, fb: -13, drop: 7, lean: -12, tip: -8, rHx: -14, rHy: -30, hn: 0, lHx: -8, lHy: -32, wind: 1.2 });
  P.thCatchUp = sdP({ ff: 14, fb: -12, drop: 5, lean: -6, tip: -6, rHx: 10, rHy: -50, na: -150, hn: 0, lHx: -14, lHy: -32, wind: 1 });
  P.thCatch = sdP({ ff: 13, fb: -11, drop: 3, lean: -2, tip: -3, rHx: 14, rHy: -52, na: -150, oa: 0, lHx: -14, lHy: -34, wind: 1 });
  P.thSnapOpen = sdP({ ff: 12, fb: -10, drop: 2, lean: 2, tip: 0, rHx: 20, rHy: -46, na: -40, oa: 1, lHx: -12, lHy: -36, wind: 1.1, bl: 1 });
  P.thClose = sdP({ ff: 8, fb: -7, rHx: 6, rHy: -44, na: -80, oa: 0, bl: 1 });

  // ---- Downdraft: a crouch; straight up, fans together over her head; at the top they open like wings and go back
  // over her shoulders; beaten down together; the fall and the landing
  P.ddCrouch = sdP({ ff: 9, fb: -9, drop: 8, lean: 4, tip: 6, rHx: 6, rHy: -26, lHx: -4, lHy: -24, na: 90, nb: 90 });
  P.ddLeap = sdP({ jy: 28, ff: 5, fb: -6, ffy: 4, fby: 7, lean: -2, rHx: 4, rHy: -66, lHx: -2, lHy: -66, na: -90, nb: -90, wind: 0.3 });
  P.ddTop = sdP({ jy: 46, ff: 6, fb: -6, ffy: 6, fby: 6, lean: -1, tip: -3, rHx: 14, rHy: -62, lHx: -12, lHy: -62, na: -60, nb: -120, oa: 1, ob: 1, wind: 0.2 });
  // (v0.89.1, plan 43: she doesn't hang still up there: she pulls the air up under her with both fans, low and wide, then
  // arches right back over it, knees drawn up; and beats down with the whole body, folding at the waist, legs flung back)
  P.ddPull1 = sdP({ jy: 43, ff: 9, fb: -10, ffy: 3, fby: 5, lean: 5, tip: 6, rHx: 20, rHy: -34, lHx: -20, lHy: -34, na: 30, nb: 150, oa: 1, ob: 1, wind: 0.7 });
  P.ddPull2 = sdP({ jy: 49, ff: 4, fb: -5, ffy: 9, fby: 9, lean: -1, tip: -2, rHx: 8, rHy: -50, lHx: -10, lHy: -52, na: -30, nb: -150, oa: 0.8, ob: 0.8, wind: 0.5 });
  P.ddHigh = sdP({ jy: 54, ff: 8, fb: -8, ffy: 8, fby: 12, lean: -8, tip: -10, rHx: 4, rHy: -66, lHx: -8, lHy: -64, na: -110, nb: -150, oa: 1, ob: 1, wind: 0.2 });
  P.ddRaise = sdP({ jy: 57, ff: 9, fb: -8, ffy: 10, fby: 14, lean: -11, tip: -13, rHx: -4, rHy: -64, lHx: -12, lHy: -60, na: -140, nb: -170, oa: 1, ob: 1, wind: 0.2 });
  P.ddBeat = sdP({ jy: 40, ff: -2, fb: -13, ffy: 6, fby: 12, lean: 15, tip: 12, rHx: 22, rHy: -22, lHx: 14, lHy: -21, na: 70, nb: 110, oa: 1, ob: 1, wind: 1.2 });
  P.ddBeatF = sdP({ jy: 43, ff: 2, fb: -9, ffy: 5, fby: 8, lean: 8, tip: 6, rHx: 16, rHy: -28, lHx: 8, lHy: -28, na: 80, nb: 115, oa: 1, ob: 1, wind: 1 });
  P.ddFall = sdP({ jy: 0, ff: 7, fb: -7, ffy: 3, fby: 3, lean: 2, rHx: 14, rHy: -34, lHx: -12, lHy: -36, na: 20, nb: 160, oa: 0.4, ob: 0.4, wind: 0.6 });
  P.ddLand = sdP({ ff: 10, fb: -10, drop: 8, lean: 4, tip: 5, rHx: 12, rHy: -28, lHx: -10, lHy: -26, na: 40, nb: 150, oa: 0, ob: 0, bl: 1 });

  // ---- Turn the Wind: both fans snapped open and swept across to one side, the body wound up against them; one full
  // spin on the ball of the foot, the fans held out wide (the wind turns with her, halfway round); out of the spin into
  // three strokes, one at each of them: the near fan swept across low to high; the far fan swung over backhand;
  // both fans driven forward together. Each blows a gust off the fan at the one it's aimed at.
  const tw = o => sdP(Object.assign({ ff: 3, fb: -4, fby: 10, rHx: 22, rHy: -46, lHx: -22, lHy: -46, na: -10, nb: 190, oa: 1, ob: 1, wind: 1.2 }, o));
  P.twOpen = sdP({ ff: 8, fb: -8, lean: -1, rHx: 14, rHy: -46, lHx: -10, lHy: -40, na: -40, nb: -140, oa: 1, ob: 1, wind: 0.7, bl: 1 });
  P.twWind = sdP({ ff: 9, fb: -10, drop: 3, lean: -4, tip: -3, rHx: -16, rHy: -42, lHx: -24, lHy: -46, na: 170, nb: 200, oa: 1, ob: 1, wind: 0.9 });
  // (the spin: round on the ball of the front foot, the back foot stepping round; the arms drawn in tight and the fans
  // half shut while she turns, swung out wide as she comes round)
  P.twSpinA = tw({ fl: 0, spin: 1, ff: 2, fb: -3, fby: 9, drop: 1, lean: 0, rHx: 6, rHy: -38, lHx: -4, lHy: -36, na: -60, nb: 230, oa: 0.05, ob: 0.05, wind: 1.1 });
  P.twSpinB = tw({ fl: 1, spin: 1, ff: 3, fb: -6, fby: 4, lean: 1, rHx: 8, rHy: -40, lHx: -6, lHy: -38, na: -50, nb: 220, oa: 0.08, ob: 0.05, wind: 1.2 });
  P.twSpinC = tw({ fl: 1, spin: 0.4, fby: 0, ff: 8, fb: -9, lean: 2, rHx: 20, rHy: -46, lHx: -18, lHy: -44, oa: 0.8, ob: 0.2, bl: 1 });
  // stroke 0: the near fan, low behind to high in front
  P.twCock0 = sdP({ ff: 11, fb: -10, drop: 3, lean: -3, tip: -2, rHx: -12, rHy: -26, na: 150, oa: 0.5, lHx: -16, lHy: -46, nb: -150, ob: 0.25, wind: 1 });
  P.twHit0 = sdP({ ff: 13, fb: -11, drop: 2, lean: 7, tip: 2, rHx: 28, rHy: -50, na: -30, oa: 1, lHx: -18, lHy: -40, nb: 170, ob: 0.25, wind: 1.2 });
  P.twThru0 = sdP({ ff: 13, fb: -11, drop: 1, lean: 5, tip: 0, rHx: 22, rHy: -58, na: -80, oa: 1, lHx: -16, lHy: -40, nb: 170, ob: 0.25, wind: 1, bl: 1 });
  // stroke 1: the far fan brought over the top, backhand, the body turned in behind it
  P.twCock1 = sdP({ ff: 11, fb: -10, drop: 2, lean: -2, tip: -4, rHx: -6, rHy: -40, na: 160, oa: 0.25, lHx: -8, lHy: -64, nb: -110, ob: 0.5, wind: 1 });
  P.twHit1 = sdP({ ff: 13, fb: -11, drop: 3, lean: 8, tip: 3, rHx: -10, rHy: -36, na: 170, oa: 0.25, lHx: 26, lHy: -40, nb: 10, ob: 1, wind: 1.2 });
  P.twThru1 = sdP({ ff: 13, fb: -11, drop: 3, lean: 6, tip: 2, rHx: -8, rHy: -38, na: 170, oa: 0.25, lHx: 20, lHy: -30, nb: 60, ob: 1, wind: 1, bl: 1 });
  // stroke 2: both fans pulled in to her chest, then driven out together at arm's length
  P.twCock2 = sdP({ ff: 11, fb: -11, drop: 4, lean: -4, tip: -3, rHx: 2, rHy: -42, na: -90, oa: 0.3, lHx: -2, lHy: -44, nb: -90, ob: 0.3, wind: 1 });
  P.twHit2 = sdP({ ff: 14, fb: -12, drop: 3, lean: 9, tip: 3, rHx: 28, rHy: -46, na: -10, oa: 1, lHx: 26, lHy: -42, nb: 10, ob: 1, wind: 1.3 });
  P.twThru2 = sdP({ ff: 14, fb: -12, drop: 2, lean: 6, tip: 1, rHx: 24, rHy: -48, na: -30, oa: 1, lHx: 22, lHy: -40, nb: 20, ob: 1, wind: 1.1 });
  P.twDown = sdP({ ff: 8, fb: -7, lean: 1, rHx: 8, rHy: -44, na: -70, lHx: -4, lHy: -28, nb: 100, oa: 0, ob: 0, bl: 1 });

  // ---- Needle Wind: the near fan held out level like a pointer, sighted along with her head down to it; snapped open
  P.nwRaise = sdP({ ff: 9, fb: -8, rHx: 20, rHy: -46, na: 0, lHx: -4, lHy: -30, tip: 2, bl: 1 });
  P.nwAim = sdP({ ff: 10, fb: -9, lean: 3, tip: 5, rHx: 24, rHy: -44, na: 0, lHx: -8, lHy: -26 });
  P.nwSight = sdP({ ff: 10, fb: -9, lean: 4, tip: 7, drop: 1, rHx: 25, rHy: -44, na: 0, lHx: -9, lHy: -26 });
  P.nwSight2 = sdP({ ff: 10, fb: -9, lean: 4, tip: 8, drop: 1, rHx: 25, rHy: -45, na: -2, lHx: -9, lHy: -26 });
  // (v0.89.1, plan 43: the fan drawn back past her ear, the weight down on the back leg; then a fencer's lunge behind it.
  // While the line is on its way she steers it: the fan drawn up and back, and flicked on as it reaches the next of them)
  P.nwDraw = sdP({ ff: 8, fb: -13, lean: -8, tip: -4, drop: 5, rHx: -2, rHy: -50, na: -8, lHx: 18, lHy: -40, nb: 10, wind: 0.8 });
  P.nwSnap = sdP({ ff: 19, fb: -14, lean: 12, tip: 5, drop: 8, rHx: 32, rHy: -42, na: 0, oa: 1, lHx: -20, lHy: -40, nb: 170, wind: 1.3 });
  P.nwLead = sdP({ ff: 13, fb: -11, lean: -3, tip: -5, drop: 3, rHx: 12, rHy: -62, na: -70, oa: 0.7, lHx: -12, lHy: -34, nb: 130, wind: 1, bl: 1 });
  P.nwFlick = sdP({ ff: 15, fb: -12, lean: 8, tip: 3, drop: 4, rHx: 29, rHy: -40, na: 14, oa: 1, lHx: -16, lHy: -42, nb: 170, wind: 1.2 });
  P.nwHold = sdP({ ff: 10, fb: -10, lean: 4, tip: 2, drop: 2, rHx: 25, rHy: -46, na: -4, oa: 1, lHx: -12, lHy: -30, wind: 1 });
  P.nwHold2 = sdP({ ff: 10, fb: -10, lean: 4, tip: 1, drop: 1, rHx: 24, rHy: -47, na: -8, oa: 1, lHx: -12, lHy: -31, wind: 1 });
  P.nwDown = sdP({ ff: 8, fb: -7, rHx: 8, rHy: -44, na: -70, oa: 0, bl: 1 });

  // ---- Thunderclap Fans: the closed fans rubbed together before her chest; pulled apart wide and open (lightning
  // between them); swung in and clapped shut at arm's length toward them
  P.tcRub1 = sdP({ ff: 11, fb: -9, drop: 5, lean: 5, tip: 5, rHx: 10, rHy: -40, lHx: 8, lHy: -42, na: -80, nb: -100 });
  P.tcRub2 = sdP({ ff: 11, fb: -9, drop: 3, lean: 1, tip: 2, rHx: 8, rHy: -42, lHx: 10, lHy: -40, na: -100, nb: -80 });
  P.tcPart = sdP({ ff: 9, fb: -9, lean: -2, tip: -4, rHx: 22, rHy: -50, lHx: -18, lHy: -50, na: -45, nb: -135, oa: 0.4, ob: 0.4 });
  P.tcWide = sdP({ ff: 9, fb: -13, drop: 2, lean: -10, tip: -9, rHx: 22, rHy: -58, lHx: -20, lHy: -56, na: -60, nb: -120, oa: 1, ob: 1, wind: 0.8 });
  P.tcSwing = sdP({ ff: 16, fb: -12, drop: 3, lean: 5, tip: -1, rHx: 24, rHy: -46, lHx: 20, lHy: -44, na: 0, nb: 0, oa: 1, ob: 1, wind: 1 });
  P.tcClap = sdP({ ff: 19, fb: -14, lean: 13, tip: 5, drop: 8, rHx: 31, rHy: -40, lHx: 30, lHy: -39, na: 0, nb: 0, oa: 0, ob: 0, wind: 1.2 });
  P.tcClapF = sdP({ ff: 18, fb: -13, lean: 6, tip: -1, drop: 5, rHx: 25, rHy: -48, lHx: 24, lHy: -47, na: -4, nb: -4, wind: 1 });
  P.tcDown = sdP({ ff: 8, fb: -7, rHx: 8, rHy: -44, na: -70, lHx: -4, lHy: -28, nb: 100, bl: 1 });

  // ---- Leaf on the Wind: she goes loose and lets it carry her, drifting and turning
  P.lfLoose = sdP({ ff: 5, fb: -6, fby: 4, lean: -2, tip: -4, rHx: 8, rHy: -30, lHx: -10, lHy: -32, na: 120, nb: 70, oa: 0.3, ob: 0.3, wind: 1.2, bl: 1 });
  P.lfDrift1 = sdP({ fl: 0.6, spin: 0.7, ff: 4, fb: -8, fby: 6, lean: 3, tip: 2, rHx: -6, rHy: -30, lHx: 8, lHy: -36, na: 150, nb: 40, oa: 0.4, ob: 0.4, wind: 1.3, bl: 1 });
  P.lfDrift2 = sdP({ fl: 1, spin: 0.3, ff: 6, fb: -4, ffy: 4, lean: -3, tip: -3, rHx: 10, rHy: -36, lHx: -12, lHy: -28, na: 90, nb: 120, oa: 0.5, ob: 0.5, wind: 1.2, bl: 1 });

  // ---- Needle Rain: a fan opened and raised; the wrist cocked and flicked, five times (two cocks, two flicks)
  P.nrOpen = sdP({ ff: 8, fb: -8, rHx: 12, rHy: -48, na: -50, oa: 1, bl: 1 });
  P.nrRaise = sdP({ ff: 9, fb: -8, lean: -2, tip: -2, rHx: 8, rHy: -56, na: -90, oa: 1, lHx: -6, lHy: -30 });
  P.nrCock0 = sdP({ ff: 8, fb: -12, drop: 3, lean: -8, tip: -6, rHx: 8, rHy: -56, na: -115, oa: 1, lHx: -8, lHy: -32 });
  P.nrFlick0 = sdP({ ff: 15, fb: -11, drop: 4, lean: 9, tip: 4, rHx: 27, rHy: -46, na: -10, oa: 1, lHx: -10, lHy: -34, wind: 0.9 });
  P.nrCock1 = sdP({ ff: 12, fb: -11, drop: 2, lean: -6, tip: -4, rHx: 12, rHy: -52, na: -105, oa: 1, lHx: -9, lHy: -33 });
  P.nrFlick1 = sdP({ ff: 15, fb: -11, drop: 5, lean: 10, tip: 5, rHx: 25, rHy: -42, na: 5, oa: 1, lHx: -11, lHy: -35, wind: 0.9 });
  P.nrHold = sdP({ ff: 14, fb: -11, drop: 2, lean: 4, tip: 1, rHx: 22, rHy: -44, na: -20, oa: 1, lHx: -10, lHy: -34, wind: 0.9 });
  P.nrClose = sdP({ ff: 8, fb: -7, rHx: 8, rHy: -44, na: -70, oa: 0, bl: 1 });

  // ---- Kite Pass: the kite opened out, both hands up on its cross-spar; a run; up off the ground, legs trailing; over
  // them; turned round in the air and gliding back; landed
  const kp = o => sdP(Object.assign({ kite: 1, rHx: 6, rHy: -62, lHx: -6, lHy: -62, na: -90, nb: -90, wind: 1 }, o));
  P.kpOpen = kp({ ff: 7, fb: -7, lean: -2, tip: -4, wind: 0.8 });
  P.kpRun1 = kp({ ff: 12, fb: -10, ffy: 2, lean: 8, tip: 3, bl: 1 });
  P.kpRun2 = kp({ ff: -4, fb: 8, fby: 3, lean: 9, tip: 3, bl: 1 });
  P.kpLift = kp({ ff: 3, fb: -12, ffy: 6, fby: 10, lean: 12, tip: 4, bank: -6 });
  P.kpFly = kp({ ff: -2, fb: -14, ffy: 8, fby: 12, lean: 16, tip: 6, wind: 1.3, bank: 4 });
  // each pass: she hangs off the spar by the far hand and swings her legs forward under her (the kite banks up and
  // over them); the near hand lets go and draws the fan, opening, high behind her head; the fan cut down at them, the
  // body whipped forward and the legs kicked back behind (the spark goes down off the fan's edge); hand back on the spar
  P.kpSwing = kp({ ff: 10, fb: 2, ffy: 4, fby: 6, lean: -4, tip: -4, rHx: -10, rHy: -66, na: -150, oa: 0.6, lHx: -4, lHy: -62, wind: 1.2, bank: -10 });
  P.kpCut = kp({ ff: -6, fb: -16, ffy: 10, fby: 14, lean: 20, tip: 10, rHx: 26, rHy: -30, na: 60, oa: 1, lHx: -2, lHy: -62, wind: 1.4, bank: 10 });
  P.kpRegrip = kp({ ff: -2, fb: -13, ffy: 9, fby: 12, lean: 14, tip: 6, rHx: 10, rHy: -58, na: -60, oa: 0.4, wind: 1.3, bank: 3 });
  P.kpTurn = kp({ fl: 0, ff: 0, fb: -12, ffy: 8, fby: 10, lean: 10, tip: 2, spin: 0.6, bank: -8 });
  P.kpGlide = kp({ fl: 0, ff: 2, fb: -10, ffy: 6, fby: 8, lean: 8, tip: 0, bank: 2 });
  P.kpLand = kp({ kite: 0.3, ff: 10, fb: -10, drop: 6, lean: 3, tip: 4, rHx: 10, rHy: -46, lHx: -6, lHy: -40, bl: 1 });

  // ---- Cyclone Waltz: both fans open; real steps along the row to each of them in turn (one-two-three, the bells on
  // each), a strike at each with the whole arm and body (drawn back, cut, carried through into the next step): the near
  // fan down across them; the far fan backhand; the near fan up from low. Then a step to the middle one, both fans raised
  // high over her head, brought down together and clapped shut on them.
  const cw = o => sdP(Object.assign({ ff: 8, fb: -8, rHx: 18, rHy: -46, lHx: -18, lHy: -46, na: -40, nb: -140, oa: 0.45, ob: 0.45, wind: 1 }, o));
  P.cwOpen = cw({ wind: 0.8, bl: 1 });
  P.cwStepA = cw({ ff: 14, fb: -6, ffy: 3, lean: 5, tip: 1, rHx: 20, rHy: -50, lHx: -20, lHy: -44, bl: 1 });
  P.cwStepB = cw({ ff: 2, fb: 6, fby: 4, lean: 3, tip: 0, rHx: 16, rHy: -44, lHx: -22, lHy: -50, bl: 1 });
  P.cwStepC = cw({ fl: 0.6, spin: 0.5, ff: 9, fb: -9, fby: 6, lean: 2, rHx: 20, rHy: -48, lHx: -20, lHy: -48, bl: 1 });
  // strike 0: near fan, high and back to low across them
  P.cwWind0 = cw({ ff: 11, fb: -10, drop: 2, lean: -4, tip: -3, rHx: -6, rHy: -64, na: -150, lHx: 10, lHy: -40, nb: -60, oa: 1, ob: 0.15 });
  P.cwCut0 = cw({ ff: 14, fb: -11, drop: 4, lean: 8, tip: 4, rHx: 28, rHy: -32, na: 30, lHx: -16, lHy: -48, nb: -150, oa: 1, ob: 0.15 });
  P.cwThru0 = cw({ ff: 14, fb: -10, drop: 3, lean: 6, tip: 3, rHx: 16, rHy: -24, na: 110, lHx: -18, lHy: -50, nb: -150, bl: 1, oa: 1, ob: 0.15 });
  // strike 1: far fan, backhand: drawn across her chest, swung out at them, the body turned in behind it
  P.cwWind1 = cw({ ff: 11, fb: -10, drop: 2, lean: -2, tip: -2, rHx: -12, rHy: -44, na: 170, lHx: 10, lHy: -44, nb: 160, oa: 0.15, ob: 1 });
  P.cwCut1 = cw({ ff: 14, fb: -11, drop: 3, lean: 8, tip: 3, rHx: -14, rHy: -40, na: 170, lHx: 28, lHy: -42, nb: 0, oa: 0.15, ob: 1 });
  P.cwThru1 = cw({ ff: 14, fb: -10, drop: 2, lean: 5, tip: 2, rHx: -10, rHy: -44, na: 170, lHx: 20, lHy: -32, nb: 60, bl: 1, oa: 0.15, ob: 1 });
  // strike 2: near fan, from low behind to high through them
  P.cwWind2 = cw({ ff: 12, fb: -10, drop: 5, lean: -2, tip: 0, rHx: -12, rHy: -22, na: 150, lHx: -16, lHy: -52, nb: -150, oa: 1, ob: 0.15 });
  P.cwCut2 = cw({ ff: 14, fb: -11, drop: 2, lean: 7, tip: -2, rHx: 28, rHy: -54, na: -40, lHx: -18, lHy: -40, nb: 170, oa: 1, ob: 0.15 });
  P.cwThru2 = cw({ ff: 13, fb: -10, drop: 1, lean: 4, tip: -3, rHx: 18, rHy: -64, na: -90, lHx: -16, lHy: -40, nb: 170, bl: 1, oa: 1, ob: 0.15 });
  // the clap: up high, down and shut
  P.cwClapOpen = sdP({ ff: 11, fb: -10, lean: -4, tip: -6, rHx: 12, rHy: -72, lHx: 6, lHy: -72, na: -60, nb: -120, oa: 1, ob: 1, wind: 1 });
  P.cwClap = sdP({ ff: 14, fb: -11, lean: 8, tip: 4, drop: 4, rHx: 28, rHy: -40, lHx: 27, lHy: -39, na: 10, nb: 10, oa: 0, ob: 0, wind: 1.2 });
  P.cwClapF = sdP({ ff: 14, fb: -11, lean: 6, tip: 3, drop: 3, rHx: 26, rHy: -38, lHx: 25, lHy: -37, na: 20, nb: 20, oa: 0, ob: 0, wind: 1 });
  // back home: backing steps, facing them, the fans closing
  P.cwBack = sdP({ ff: 4, fb: -10, lean: -2, rHx: 10, rHy: -44, na: -60, oa: 0.4, lHx: -8, lHy: -30, nb: 120, ob: 0.4, wind: 0.9, bl: 1 });
  P.cwBack2 = sdP({ ff: 10, fb: -4, lean: -1, rHx: 8, rHy: -44, na: -70, oa: 0, lHx: -4, lHy: -28, nb: 100, ob: 0, wind: 0.8, bl: 1 });

  // ---- Stoop: (in the sky) higher; hanging there; the kite folded back; tipped over head first; the dive, fans first;
  // the hit, crouched; the kite flung open, lifted away
  P.spRise = sdP({ jy: 28, ff: 3, fb: -9, ffy: 4, fby: 8, lean: -2, tip: -4, rHx: 12, rHy: -50, lHx: -14, lHy: -46, na: -40, nb: -140, wind: 1 });
  P.spHang = sdP({ jy: 48, ff: 2, fb: -9, ffy: 6, fby: 9, lean: -5, tip: -8, rHx: 18, rHy: -56, lHx: -18, lHy: -54, na: -40, nb: -140, oa: 0.6, ob: 0.6, wind: 1.1 });
  P.spFold = sdP({ jy: 56, kf: 1, ff: 4, fb: -4, ffy: 8, fby: 8, lean: 2, tip: -2, rHx: 8, rHy: -44, lHx: -4, lHy: -44, na: 10, nb: 10, wind: 1.3 });
  P.spTip = sdP({ jy: 52, kf: 1, gnd: 0.5, ff: 0, fb: -6, ffy: 10, fby: 12, lean: 20, tip: 20, rHx: 24, rHy: -34, lHx: 20, lHy: -32, na: 40, nb: 40, wind: 1.5 });
  P.spDive = sdP({ adv: 0.72, jy: 26, kf: 1, gnd: 1, ff: 0, fb: -6, ffy: 12, fby: 14, lean: 24, tip: 22, rHx: 28, rHy: -30, lHx: 24, lHy: -28, na: 50, nb: 50, wind: 1.6 });
  P.spHit = sdP({ adv: 1, jy: 0, kf: 1, gnd: 1, ff: 12, fb: -11, drop: 6, lean: 12, tip: 10, rHx: 26, rHy: -22, lHx: 22, lHy: -22, na: 60, nb: 70, oa: 1, ob: 1, wind: 1.4, bl: 1 });
  P.spCrouch = sdP({ adv: 1, kf: 1, gnd: 1, ff: 12, fb: -11, drop: 9, lean: 8, tip: 8, rHx: 20, rHy: -20, lHx: 14, lHy: -20, na: 70, nb: 80, oa: 0.6, ob: 0.6 });
  P.spOpen = sdP({ adv: 1, jy: 10, kf: 0, gnd: 0.6, ff: 4, fb: -8, ffy: 4, fby: 8, lean: -6, tip: -8, rHx: 14, rHy: -58, lHx: -14, lHy: -58, na: -60, nb: -120, wind: 1.2 });
  P.spLift = sdP({ adv: 0.4, jy: 16, gnd: 0.2, ff: 3, fb: -9, ffy: 4, fby: 8, lean: 2, rHx: 10, rHy: -48, lHx: -12, lHy: -40, nb: 150, ob: 0.5, wind: 1 });

  // ---- The Sky Opens: she looks up; crouches with both fans open low; flings them up; conducts (two strokes);
  // catches the last two; holds them apart toward one of them; the bolt
  P.skLook = sdP({ ff: 8, fb: -7, lean: -3, tip: -12, rHx: 8, rHy: -36, lHx: -6, lHy: -32, na: 60, nb: 120 });
  P.skCrouch = sdP({ ff: 13, fb: -13, drop: 11, lean: 6, tip: 4, rHx: 12, rHy: -24, lHx: -10, lHy: -24, na: 80, nb: 100, oa: 1, ob: 1 });
  P.skThrow = sdP({ jy: 13, ff: 5, fb: -7, ffy: 3, fby: 7, lean: -7, tip: -13, rHx: 6, rHy: -70, lHx: -4, lHy: -70, hn: 0, hf: 0, wind: 0.8 });
  // (v0.89.1, plan 43: she conducts with her whole body: reaching up for a fan on her toes, and hauling it down with both
  // arms, her knees bending under it)
  P.skConduct1 = sdP({ ff: 7, fb: -11, fby: 5, lean: -8, tip: -12, rHx: 16, rHy: -72, lHx: -20, lHy: -64, hn: 0, hf: 0, wind: 1.2 });
  P.skConduct2 = sdP({ ff: 15, fb: -12, drop: 6, lean: 8, tip: -1, rHx: 28, rHy: -34, lHx: 10, lHy: -40, hn: 0, hf: 0, wind: 1.3, bl: 1 });
  P.skCatch = sdP({ ff: 11, fb: -13, drop: 5, lean: -8, tip: -12, rHx: 14, rHy: -64, lHx: -10, lHy: -64, na: -90, nb: -90, wind: 1 });
  P.skAim = sdP({ ff: 9, fb: -13, drop: 3, lean: -9, tip: -8, rHx: 24, rHy: -50, lHx: 18, lHy: -58, na: 0, nb: -20, oa: 0.3, ob: 0.3, wind: 1.2 });
  P.skBolt = sdP({ ff: 19, fb: -14, lean: 14, tip: 5, drop: 9, rHx: 26, rHy: -48, lHx: 20, lHy: -56, na: 0, nb: -20, oa: 1, ob: 1, wind: 1.5 });
  P.skBoltF = sdP({ ff: 18, fb: -13, lean: 7, drop: 6, rHx: 24, rHy: -46, lHx: 16, lHy: -50, na: -10, nb: -40, oa: 1, ob: 1, wind: 1.2 });
  P.skDown = sdP({ ff: 8, fb: -7, rHx: 8, rHy: -44, na: -70, lHx: -4, lHy: -28, nb: 100, bl: 1 });

  // ---- her arrival and her fall
  P.arSpin1 = sdP({ fl: 0, spin: 1, ff: 4, fb: -10, fby: 8, rHx: 20, rHy: -48, lHx: -18, lHy: -46, na: -40, nb: -140, oa: 1, ob: 0.8, wind: 1.2, bl: 1 });
  P.arSpin2 = sdP({ fl: 1, spin: 1, ff: 4, fb: -10, fby: 8, rHx: 20, rHy: -48, lHx: -18, lHy: -46, na: -40, nb: -140, oa: 1, ob: 0.8, wind: 1.2, bl: 1 });
  P.arBow = sdP({ ff: 8, fb: -8, drop: 3, lean: 6, tip: 14, rHx: 14, rHy: -34, lHx: -14, lHy: -34, na: 60, nb: 120, oa: 1, ob: 1, wind: 0.8 });
  P.arSnap = sdP({ ff: 7, fb: -6, rHx: 6, rHy: -44, na: -80, lHx: -2, lHy: -24, oa: 0, ob: 0, bl: 1 });
  P.fallSway = sdP({ fl: 0.4, ff: 4, fb: -9, fby: 4, lean: -6, tip: -14, rHx: 14, rHy: -54, lHx: -16, lHy: -26, na: -40, nb: 100, oa: 0.4, wind: 1.3 });
  P.fallKnee = sdP({ ff: 9, fb: 5, drop: 12, lean: 6, tip: 16, rHx: 12, rHy: -18, lHx: -8, lHy: -16, na: 60, nb: 110, oa: 0.8, ob: 0.3, wind: 0.6 });
  P.fallDown = sdP({ ff: 10, fb: 6, drop: 14, lean: 9, tip: 26, rHx: 16, rHy: -10, lHx: -4, lHy: -12, na: 20, nb: 100, oa: 1, ob: 0.4, wind: 0.3, kite: 0 });
  return P;
})();

// ---------------------------------------------------------------- the wind as she feels it
// the stage's wind: -1 tailwind (cloth streams toward the party, -x in her frame mirrored... +x on the stage), 1
// headwind; swung round over the moments after it turns
function sdWindNow(t) {
  const F = typeof View !== 'undefined' && View.F;
  if (!F || !F.dcWind) return 1;
  const W = F.dcWind === 'tail' ? -1 : 1, k = smooth(clamp((t - (F.dcWindT || -9)) / 0.45, 0, 1));
  return lerp(-W, W, k);
}
// a path across the stage for a move that goes along the row (Kite Pass, Cyclone Waltz): [time, x, height] points,
// laid down once from where everyone stands
function sdPath(a) {
  if (a.sdPathK) return a.sdPathK;
  const U = a.actor, s = -1, Lb = a.blows, K = [];
  const px = b => { const u = b.tgt || a.target; return u ? u.x : U.x + s * 120; }, py = b => { const u = b.tgt || a.target; return u ? u.y - U.y : 0; };
  if (a.move.dcPath === 'kite') {
    K.push([a.t0, U.x, 0, 0], [a.t0 + 0.55, U.x, 0, 0], [a.t0 + 1.4, U.x + s * 42, 0, 0], [a.t0 + 1.75, U.x + s * 70, -24, 0]);
    for (const b of Lb) K.push([b.L, px(b), -50, py(b)]);
    const last = Lb[Lb.length - 1], lx = px(last);
    K.push([last.L + 0.5, lx + s * 46, -62, py(last)], [last.L + 1.1, U.x - s * 40, -46, 0], [last.L + 1.6, U.x, -8, 0], [last.L + 1.9, U.x, 0, 0]);
  } else {
    // planted at each of them (from just before the strike to just after it), stepping between
    const cuts = Lb.filter(b => b.def.dcSpin != null), clap = Lb.find(b => b.def.dcClapMid);
    K.push([a.t0, U.x, 0, 0], [a.t0 + 0.45, U.x, 0, 0]);
    for (const b of cuts) K.push([b.L - 0.16, px(b) - s * 26, 0, py(b)], [b.L + 0.1, px(b) - s * 26, 0, py(b)]);
    const last = cuts[cuts.length - 1];
    if (clap) {
      K.push([clap.L - 0.22, px(clap) - s * 26, 0, py(clap)], [clap.L + 0.45, px(clap) - s * 26, 0, py(clap)], [clap.L + 1.3, U.x, 0, 0]);
    } else K.push([last.L + 1.2, U.x, 0, 0]);
  }
  return (a.sdPathK = K);
}
function sdPathAt(a, t) {
  const K = sdPath(a);
  if (t <= K[0][0]) return { x: K[0][1], h: K[0][2], d: K[0][3] };
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) {
    const A = K[i - 1], B = K[i], k = (t - A[0]) / (B[0] - A[0]), e = a.move.dcPath === 'kite' ? smooth(k) * 0.3 + k * 0.7 : smooth(k);
    return { x: lerp(A[1], B[1], e), h: lerp(A[2], B[2], smooth(k)), d: lerp(A[3], B[3], e) };
  }
  const Z = K[K.length - 1];
  return { x: Z[1], h: Z[2], d: Z[3] };
}
// a point on her rig (f(G, p) gives it) on the stage, at time T of her action, as it is drawn
function sdAt(a, T, f, raw) {
  const v = View.of(a.actor), dir = View.dirOf(a.actor), td = raw || !View.dispTime ? T : View.dispTime(a, T);
  const p = Object.assign({}, poseAt(actionKeys(a), SD_POSES, 'idle', td));
  sdHover(a.actor, p, T); sdRainAdj(a, p, td);
  const G = sdRig(p), q = f(G, p), fl = p.fl > 0.5 ? 1 : -1, K = sdTwistK(p);
  q.x = G.lean + (q.x - G.lean) * sdTwistAt(K, G, q.y, false);
  let x = v.x, y = v.y - (p.jy || 0);
  if (a.move.dcPath) { const P = sdPathAt(a, T); x = P.x; y = a.actor.y + P.h + P.d - (p.jy || 0); }
  return { x: x + dir * q.x * fl, y: y + q.y };
}
// Needle Rain by the wind: into a headwind she leans back and flicks them high (they fall steep); with a tailwind she
// keeps the fan low and flat, leaning in (they fly flat and fast)
function sdRainAdj(a, p, t) {
  if (!a || a.id !== 'dcRain' || !a.blows.length) return;
  const head = a.dcWindNow !== 'tail', last = a.blows[a.blows.length - 1].L;
  const w = smooth(clamp((t - a.t0 - 0.3) / 0.4, 0, 1)) * (1 - smooth(clamp((t - last - 0.1) / 0.4, 0, 1)));
  if (w <= 0) return;
  if (head) { p.rHy -= 7 * w; p.na -= 32 * w; p.lean -= 3 * w; p.tip -= 4 * w; }
  else { p.rHy += 10 * w; p.na += 14 * w; p.lean += 3 * w; p.tip += 2 * w; p.ff += 2 * w; }
}
// in the sky after half: a slow hover over her spot (gnd brings her down out of it)
function sdHover(u, p, t) {
  if (!u.dcKite || u.down) return;
  p.kite = Math.max(p.kite || 0, 1 - (p.kf || 0));
  p.jy = (p.jy || 0) + (18 + 3 * Math.sin(t * 1.9 + u.id)) * (1 - (p.gnd || 0));
  p.ffy = (p.ffy || 0) + 2 * (1 - (p.gnd || 0)); p.fby = (p.fby || 0) + 4 * (1 - (p.gnd || 0));
}
// the middle of the one she aims at, as drawn this moment (20 px up from the feet: the party is all one height), so
// whatever she sends lands on them wherever they stand, sidestep, swap or lift and all
// (the one a blow is aimed at now: the engine aims a blow at someone else if theirs falls before it lands)
const sdU = e => e.ub ? (e.ub.tgt || e.ua.target) : e.u;
function sdBody(u) { const v = typeof View !== 'undefined' && View.of(u); return v ? { x: v.x, y: v.y + (v.lift || 0) - 20 } : { x: u.x, y: u.y - 20 }; }
const sdHand = G => G.hand, sdHandL = G => G.handL, sdMid = G => ({ x: (G.hand.x + G.handL.x) / 2, y: (G.hand.y + G.handL.y) / 2 });
const sdFanTip = (G, p) => ({ x: G.hand.x + Math.cos(p.na * D2R) * 16, y: G.hand.y + Math.sin(p.na * D2R) * 16 });

// A turn, drawn: each row of her squeezed toward her middle by how far round that part of her is (cos of its turn), and
// mirrored once it is past side-on: the head by fl, the shoulders by fls, the hips and legs by flh, the body between
// blended. So the head comes round first, the shoulders after it and the hips last, and the parts never all go thin at once.
function sdTwistK(p) {
  const sc = f => -Math.cos(Math.PI * clamp(f, -0.25, 1.25)), vs = p.fl > 0.5 ? 1 : -1;
  return { h: sc(p.fl) * vs, s: sc(p.fls == null ? p.fl : p.fls) * vs, l: sc(p.flh == null ? p.fl : p.flh) * vs };
}
function sdTwistAt(K, G, y, head) { return head ? K.h : y <= G.sR.y ? K.s : y >= G.hipY ? K.l : lerp(K.s, K.l, (y - G.sR.y) / (G.hipY - G.sR.y)); }
const SD_TW = {};
function sdTwist(p, G, headId) {
  const K = sdTwistK(p);
  if (Math.abs(K.h - 1) < 0.01 && Math.abs(K.s - 1) < 0.01 && Math.abs(K.l - 1) < 0.01) return;
  const { SW, w, h, ox, oy } = PR, n = SW * h;
  if (!SD_TW.c || SD_TW.c.length < n) { SD_TW.c = new Uint32Array(n); SD_TW.i = new Uint8Array(n); }
  const C = SD_TW.c, I = SD_TW.i, ax = G.lean - ox;
  C.set(PR.col.subarray(0, n)); I.set(PR.id.subarray(0, n));
  for (let y = 0; y < h; y++) { const o = y * SW; PR.col.fill(0, o, o + w); PR.id.fill(0, o, o + w); }
  for (let y = 0; y < h; y++) {
    const o = y * SW, sr = sdTwistAt(K, G, y + oy, false);
    for (let x = 0; x < w; x++) {
      const c = C[o + x]; if (!c) continue;
      const id = I[o + x], k = id === headId ? K.h : sr, X = Math.round(ax + (x - ax) * k);
      if (X < 0 || X >= w) continue;
      if (PR.col[o + X] && PR.id[o + X] > id) continue;          // (the part drawn later stays in front)
      PR.col[o + X] = c; PR.id[o + X] = id;
    }
  }
}
ART.stormdancer = {
  rest: 'idle', facing: 'left', poses: SD_POSES, mass: 0.8, stride: 18, stepSfx: 'dcBell', hitY: 34, hitX: 5, front: 5, tall: 78, face: { x: 3, y: -44 },
  // (v0.89.1, plan 43) no afterimages on Stoop: they were drawn at the ground, not up where she is
  get ghosts() { const a = typeof View !== 'undefined' && View.F && View.F.act; return !(a && a.id === 'dcStoop'); }, ghostTint: '#a8c8ff',
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10, wind: (p.wind || 0) + 0.4 }),
  // Standing by: she opens a fan, lets the wind take its ribbon, and snaps it shut; now and then she turns right round
  // on her toes (the bells ring). Aimed at, the near fan comes up. In the sky: a slow hover (state).
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const T = (t + id * 1.7) % 8;
    const op = T > 1.5 && T < 4.6 ? smooth(clamp((T - 1.5) / 0.12, 0, 1)) * (1 - smooth(clamp((T - 4.45) / 0.12, 0, 1))) : 0;
    if (op > 0) { p.oa = Math.max(p.oa, op); p.na -= 30 * op; p.rHy -= 4 * op; p.wind += 0.9 * op * (0.6 + 0.4 * Math.sin(T * 3)); }
    if (T > 5.6 && T < 6.6) {          // (round on her toes: the head first, the hips last; the back foot steps round)
      const f = d => { const k = clamp((T - 5.6 - d) / 0.8, 0, 1); return k < 0.5 ? 1 - smooth(k * 2) : smooth(k * 2 - 1); }, k = clamp((T - 5.6) / 0.9, 0, 1), b = Math.sin(k * Math.PI);
      p.fl = f(0); p.fls = f(0.05); p.flh = f(0.12); p.spin = b; p.fby += 7 * b; p.fb += 4 * b; p.rHx -= 3 * b; p.lHx += 4 * b; p.wind += 0.6 * b;
    }
    if (ctx && ctx.aimed) { p.na += 20; p.rHx += 3; p.oa = Math.max(p.oa, 0.2); }
  },
  // the sounds of standing by: the fan's snap open and shut, the bells as she turns
  idleFx(v, t) {
    const T = (t + v.u.id * 1.7) % 8, cyc = Math.floor((t + v.u.id * 1.7) / 8);
    if (v.sdCyc !== cyc) { v.sdCyc = cyc; v.sdDone = {}; }
    const D = v.sdDone, at = (k, x, s) => { if (T >= x && !D[k]) { D[k] = true; if (T - x < 0.2) Sfx.play(s, 0); } };
    if (v.u.stance === 'dcSky') return;
    at('o', 1.5, 'dcSnap'); at('s', 2.2, 'dcSilk'); at('c', 4.45, 'dcShut'); at('b', 5.7, 'dcBell'); at('b2', 6.2, 'dcBell');
  },
  // the wind in her cloth; the kite in the sky; her answer to a miss; Leaf on the Wind's drift
  state(v, p, t, a) {
    const u = v.u;
    sdStageEnsure(t);
    p.wind = Math.abs(p.wind || 0) * sdWindNow(t);
    const j0 = p.jy || 0;
    sdHover(u, p, t);
    if (a && a.actor === u) sdRainAdj(a, p, t);
    v.lift -= Math.round((p.jy || 0) - j0);          // (the view has lifted her by the pose's jy already; the hover on top)
    const leaf = (u.stance === 'dcLeaf' || u.stance === 'dcLeafSky') && !(a && a.actor === u);
    if (leaf) { p.lean += 3 * Math.sin(t * 1.7 + u.id); p.tip += 4 * Math.sin(t * 1.3); p.fby += 3 * Math.max(0, Math.sin(t * 1.1)); p.wind += 0.5 * Math.sign(p.wind || 1) * (0.5 + 0.5 * Math.sin(t * 2.3)); }
    if (v.sdSlapT != null && t >= v.sdSlapT && t < v.sdSlapT + 0.4) {
      const k = (t - v.sdSlapT) / 0.4, s = k < 0.3 ? smooth(k / 0.3) : 1 - smooth((k - 0.3) / 0.7);
      p.rHx += 16 * s; p.rHy += 4 * s; p.na = lerp(p.na, 10, s); p.oa = Math.max(p.oa, s); p.lean += 5 * s;
    }
    if (u.down) p.kite = 0;
  },
  // Kite Pass and Cyclone Waltz go along the row on their own path
  liftOf(p, v, t, a) {
    if (!a || !a.move.dcPath) return null;
    const P = sdPathAt(a, t);
    return { x: P.x - v.u.x, y: P.h + P.d };
  },
  // Downdraft hammers the one under it flat; Needle Wind tugs each as it threads them; the waltz's wind pushes
  carryOf(v, t, a) {
    for (const b of a.blows) {
      if ((b.tgt || a.target) !== v.u) continue;
      const s = t - b.L;
      if (b.def.dcColumn && s > -0.1 && s < 0.5) return { x: 0, y: Math.round(3 * (s < 0 ? (s + 0.1) / 0.1 : 1 - s / 0.5)) };
      if (b.def.dcThread != null && s > -0.04 && s < 0.35) { const w = a.dcWindNow === 'tail' ? -1 : 1; return { x: Math.round(w * 4 * Math.sin(clamp((s + 0.04) / 0.39, 0, 1) * Math.PI)), y: 0 }; }
      if (b.def.dcGust != null && s > 0 && s < 0.4) return { x: Math.round(View.dirOf(a.actor) * 3 * Math.sin(s / 0.4 * Math.PI)), y: 0 };
    }
    return null;
  },
  hitFx(v, t, dir, k, c) {
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 5, speed: 60, t0: t, tones: ['#a8c8ff', '#3a4258', '#1c2030'] });
  },
  glowOf(v, t, out) {
    const p = v.p, s = v.flip ? -1 : 1;
    if (!p || v.u.down) return;
    const G = sdRig(p), y0 = v.y + (v.lift || 0);
    for (const [h, o, has] of [[G.hand, p.oa, p.hn], [G.handL, p.ob, p.hf]]) if (has > 0.5) out.push({ x: v.x + s * h.x, y: y0 + h.y, r: 14 + 22 * o, col: [180, 215, 255], a: 0.1 + 0.2 * o });
  },
  // after-shapes: while she drifts on the wind (Leaf on the Wind), and spinning along the row
  drawBack(q, v, t) {
    const u = v.u, a = View.F && View.F.act && View.F.act.actor === u ? View.F.act : null;
    const leaf = (u.stance === 'dcLeaf' || u.stance === 'dcLeafSky') && !a, spin = a && a.move.dcLeaf;
    const H = v.sdHist = v.sdHist || [];
    H.push({ t, x: v.x, y: v.y + (v.lift || 0), flip: v.flip });
    while (H.length && H[0].t < t - 0.5) H.shift();
    if (!leaf && !spin) return;
    const pale = sdPale(v.st);
    if (!pale) return;
    for (let k = 1; k <= 3; k++) {
      let h = null;
      if (spin) h = H.find(e => e.t >= t - k * 0.09) || null;
      else h = { x: v.x + sdWindNow(t) * -(k * 4 + 2 * Math.sin(t * 2 + k)), y: v.y + (v.lift || 0) - k, flip: v.flip };
      if (!h || (Math.abs(h.x - v.x) < 3 && Math.abs(h.y - v.y - (v.lift || 0)) < 2 && spin)) continue;
      sprDraw(q, pale, h.x, h.y, { alpha: [0, 0.4, 0.26, 0.14][k], flip: h.flip });
    }
  },
  draw(p, st, o = {}) {
    const ch = castRamps(SDK), R = SDK.R, G = sdRig(p), ux = G.lean, y = G.hipY, t = st.t || 0, w = p.wind || 0;
    prBegin(-150, -180, 160, 16);
    // the kite: its far wing (and both, folded) behind everything
    sdKite(G, clamp(p.kite || 0, 0, 1), p.spin || 0, R, t, false, p.bank);
    const kOpen = (p.kite || 0) > 0.3;          // (opened out, both wings go behind her, so her body reads in front of them)
    if (kOpen) sdKite(G, clamp(p.kite, 0, 1), p.spin || 0, R, t, true, p.bank);
    // the far ribbon, arm and fan
    sdRibbon(G.handL, 34, w, 0.5 - (p.spin || 0) * 0.5, 1, 2.6, R.sash, 2, t);
    castArm(G.sL, G.elL, G.handL, R.silkB, R.skin, 1.9);
    if (p.hf > 0.5) sdFan(G.handL, p.nb, p.ob, p.ob > 0.12 ? 21 : 13, R);
    // wide trousers gathered at the ankle, the bells
    for (const L of [G.back, G.front]) {
      prPart(); prCap(L.H, L.K, 2.6, 2.6, R.silk); prPart(); prCap(L.K, { x: lerp(L.K.x, L.F.x, 0.78), y: lerp(L.K.y, L.F.y, 0.78) }, 2.6, 1.6, R.silk);
      prStrokes(R.silk, Math.PI / 2, { len: 9, wid: 1, seed: 33, clump: 0.25 });
      prPart(); prCap({ x: lerp(L.K.x, L.F.x, 0.8), y: lerp(L.K.y, L.F.y, 0.8) }, L.F, 1.2, 1.1, R.wrap);
      prPart(); prCap({ x: L.F.x - 0.5, y: L.F.y + 1 }, { x: L.F.x + 2.4, y: L.F.y + 1 }, 1, 0.9, R.wrap);
      sdBells(L, R);
    }
    // the fitted jacket, the sash with its tails in the wind, the collar
    prPart(); prPoly([{ x: ux - 6, y: y - 15 }, { x: ux + 5, y: y - 15 }, { x: ux + 4, y: y - 4 }, { x: ux + 6, y: y + 3 }, { x: ux - 7, y: y + 3 }, { x: ux - 5, y: y - 4 }], R.silk, 0.6);
    prStrokes(R.silk, Math.PI / 2, { len: 7, wid: 1, seed: 35 });
    prLine({ x: ux + 3, y: y - 14 }, { x: ux + 1, y: y + 2 }, R.silk.l, true);
    prPart(); prCap({ x: ux - 6, y: y - 2 }, { x: ux + 5, y: y - 2 }, 1.6, 1.6, R.sash);
    sdRibbon({ x: ux - 6, y: y - 2 }, 16, w, 0.8, 0.8, 1.6, R.sash, 4, t);
    prPart(); prPoly([{ x: ux - 3, y: y - 15 }, { x: ux - 2, y: y - 19 }, { x: ux + 3, y: y - 19 }, { x: ux + 4, y: y - 15 }], R.silk, 0.4);
    // (the open kite's near wing, over her back)
    if (kOpen) { /* drawn behind her already */ }
    else if ((p.kite || 0) > 0.05) sdKite(G, clamp(p.kite, 0, 1), p.spin || 0, R, t, true, p.bank);
    else sdKite(G, 0, p.spin || 0, R, t, true);
    castHead(SDK, G, SDK.head, ch, p.tip); const headId = PR.cur;
    // the near ribbon, arm and fan
    sdRibbon(G.hand, 40, w, 0.55 - (p.spin || 0) * 0.6, 1, 3, R.sash, 7, t);
    castArm(G.sR, G.elR, G.hand, R.silk, R.skin, 2);
    if (p.hn > 0.5) sdFan(G.hand, p.na, p.oa, p.oa > 0.12 ? 22 : 14, R);
    sdTwist(p, G, headId);
    sprKeep(st, true, o.tint, '#c8dcff');
  },
};
// (the kite's near wing is drawn over her back when folded too: in the concept both wings went behind; folded, the
// near one sits just behind her shoulder, so it is drawn before the head)
smoothArt(ART.stormdancer, { lag: { wind: 0.06, fls: 0.05, flh: 0.11, spin: 0.1 }, hold: { lean: 0.4, tip: 1.2 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.stormdancer = { slant: -0.06, line: '#06080e', drop: '#1c2232', fill: ['#ffffff', '#e8f2ff', '#a8c8ff', '#4a6aa8', '#0e1018'] };

// a pale copy of her sprite (her after-shapes), made once for each drawing of her
function sdPale(st) {
  if (!st || !st.w || typeof document === 'undefined') return null;
  const P = st.sdPale = st.sdPale || { c: document.createElement('canvas'), w: 0, h: 0, ox: 0, oy: 0, key: null };
  if (P.key !== st.drawn || P.w !== st.w) {
    P.key = st.drawn; P.w = st.w; P.h = st.h; P.ox = st.ox; P.oy = st.oy;
    P.c.width = st.w * 4; P.c.height = st.h;
    const g = P.c.getContext('2d');
    g.clearRect(0, 0, P.c.width, P.c.height);
    g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#a8c8ff'; g.fillRect(0, 0, st.w, st.h);
    g.globalCompositeOperation = 'source-over';
  }
  return P;
}

// ---------------------------------------------------------------- her arrival and her fall
// She spins in from the edge, twice round, ankle bells on every turn; stops in a low bow with both fans open, and
// snaps them shut as she comes up.
if (typeof ARRIVE !== 'undefined') ARRIVE.stormdancer = ARRIVE.stormdancerHalf = {
  len: 2.1,
  keys: [[0, 'arSpin1', 0], [0.25, 'arSpin2', 0.12], [0.5, 'arSpin1', 0.12], [0.75, 'arSpin2', 0.12], [1.0, 'arSpin1', 0.12], [1.2, 'arSpin2', 0.12],
    [1.5, 'arBow', 0.3, 'out'], [1.8, 'arBow', 0], [1.95, 'arSnap', 0.12, 'in'], [2.1, 'idle', 0.15]],
  at(v, s, p) { return { dx: s < 1.3 ? lerp(LIFE.edge(v, 50), 0, LIFE.eo(s, 0, 1.3)) : 0 }; },
  cues: [[0.1, () => Sfx.play('dcBell')], [0.35, () => Sfx.play('dcBell')], [0.6, () => Sfx.play('dcBell')], [0.85, () => Sfx.play('dcBell')], [1.1, () => Sfx.play('dcBell')],
    [0.3, () => Sfx.play('dcSilk')], [1.45, () => Sfx.play('dcSnap')], [1.95, () => Sfx.play('dcShut')]],
};
// The wind lets go of her: she sways back, one fan falling from her hand, sinks to her knees, and bows forward over
// the other; her ribbons settle last, and the kite (if it was open) folds down onto her back.
if (typeof FALL !== 'undefined') FALL.stormdancer = FALL.stormdancerHalf = {
  len: 3.0, lie: 0.6,
  keys: [[0, 'fallSway', 0.2, 'out'], [0.5, 'fallSway', 0], [0.95, 'fallKnee', 0.4, 'in'], [1.6, 'fallDown', 0.55, 'out'], [3.0, 'fallDown', 0]],
  cues: [[0.05, () => Sfx.play('dcSilk')], [0.5, () => Sfx.play('dcShut')], [0.95, () => Sfx.play('dcBell')],
    [1.0, (V, v, t) => { Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 3, t0: t }); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 3, t0: t }); Sfx.play('dcKneel'); }]],
};

// ---------------------------------------------------------------- effects
const sdPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
const sdQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
// ---- (v0.89.1, plan 43) HER TOOLS. Wind is drawn as silk: long tapered ribbons whose heads roll over into a curl, dark at the
// rim and pale along the middle; a body of it (the column, the storm overhead) is one streaming sheet. Lightning is solid,
// jagged and never the same twice. Dust, stones and cracks are the steppe's own gray-violet.
const SD_WND = ['#26365a', '#6685b2', '#bccde6'], SD_SWP = ['#26365a', '#4d76b4', '#93b4e0', '#c6d8f2'], SD_ZAP = ['#2446a8', '#6a9cf0', '#e4f0ff'];
const SD_DST = ['#a08f92', '#6f6068', '#473d48', '#272230'], SD_CHIP = ['#9a8a90', '#5c4e58', '#221c28'];
// one ribbon of wind: L px along ang (radians), waving a little, then its head rolled into a curl of radius R (turn 1 or
// -1: which way over). k0..k1: the part of it there is now
function sdRoll(q, x, y, ang, L, R, turn, k0, k1, w, T, wave) {
  const pts = [], c = Math.cos(ang), s = Math.sin(ang), arc = R * 2.6, all = L + arc;
  for (let d = clamp(k0, 0, 1) * all; d <= clamp(k1, 0, 1) * all; d += 2.5) {
    let fx = d, fy = 0;
    if (d < L) fy = Math.sin(d * 0.07 + (wave || 0)) * 3.4 * (1 - d / L) * Math.min(1, d / 12);
    else { const m = (d - L) / arc, th = m * 3.3, r = R * (1 - 0.35 * m); fx = L + Math.sin(th) * r; fy = turn * (R - Math.cos(th) * r - (R - r) * 0.5); }
    pts.push({ x: x + fx * c - fy * s, y: y + fx * s + fy * c });
  }
  if (pts.length > 2) efStreak(q, pts, k => w * Math.sin(Math.PI * (0.06 + 0.82 * k)), T || SD_WND);
}
// a jagged way from one point to another, broken in halves again and again (a new seed is a new way)
function sdJag(x0, y0, x1, y1, seed, rough) {
  let P = [{ x: x0, y: y0 }, { x: x1, y: y1 }], amp = Math.hypot(x1 - x0, y1 - y0) * (rough || 0.2);
  for (let g = 0; g < 5 && amp > 1.2; g++) {
    const Q = [P[0]];
    for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], l = Math.hypot(B.x - A.x, B.y - A.y) || 1, o = (hash2(i, g, seed) - 0.5) * 2 * amp, m = 0.35 + 0.3 * hash2(i, g + 9, seed); Q.push({ x: lerp(A.x, B.x, m) - (B.y - A.y) / l * o, y: lerp(A.y, B.y, m) + (B.x - A.x) / l * o }, B); }
    P = Q; amp *= 0.55;
  }
  return P;
}
// lightning between e.a() and e.b(): a thick trunk that jumps to a new way every 0.05 s, with arms off it; it thins to a
// thread and is gone. w: how thick; arms: how many; rough
FX_KINDS.sdZap = (q, e, u, dt) => {
  const A = e.a, Z = e.b, step = Math.floor(dt / 0.05), sd = e.seed * 13 + Math.min(step, e.keep || 99), fade = 1 - smooth(clamp((u - 0.35) / 0.65, 0, 1)), w = (e.w || 2.4) * (0.25 + 0.75 * fade) * (step % 3 === 1 ? 0.7 : 1);
  const P = sdJag(A.x, A.y, Z.x, Z.y, sd, e.rough), n = Math.ceil(P.length * clamp(dt / 0.03 + 0.3, 0, 1)), M = P.slice(0, n + 1);
  for (let i = 0; i < (e.arms == null ? 4 : e.arms); i++) {
    const at = P[Math.floor(P.length * (0.15 + 0.7 * hash2(i, 3, sd)))], a = Math.atan2(Z.y - A.y, Z.x - A.x) + (hash2(i, 4, sd) < 0.5 ? -1 : 1) * (0.4 + 0.7 * hash2(i, 5, sd)), L = Math.hypot(Z.x - A.x, Z.y - A.y) * (0.16 + 0.26 * hash2(i, 6, sd)) * (0.4 + 0.6 * fade);
    if (u < 0.75) efStreak(q, sdJag(at.x, at.y, at.x + Math.cos(a) * L, at.y + Math.sin(a) * L, sd + i * 7, 0.24), k => w * 0.5 * (1 - k * 0.8), [SD_ZAP[0], SD_ZAP[1]]);
  }
  efStreak(q, M, k => w, fade > 0.3 ? SD_ZAP : SD_ZAP.slice(0, 2));
};
// small arcs left jumping over whoever was struck
FX_KINDS.sdArcs = (q, e, u, dt) => {
  const B = e.tv, tq = Math.floor(dt * 14);
  for (let i = 0; i < e.n; i++) { if (hash2(i, tq, e.seed) < u + 0.15) continue; const a = hash2(i, tq + 3, e.seed) * TAU, b = a + 1 + hash2(i, tq + 5, e.seed), r = e.r || 12, y = B.y - 20; efStreak(q, sdJag(B.x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 1.3, B.x + Math.cos(b) * r * 0.7, y + Math.sin(b) * r * 1.3, i + tq * 9, 0.3), k => 1.2 * (1 - u), SD_ZAP.slice(1)); }
};
// where lightning went into the ground: a burnt star that branches as it runs out, blue in its veins and then black
FX_KINDS.sdBurnt = (q, e, u, dt) => {
  const hot = 1 - smooth(clamp(dt / (e.cool || 0.7), 0, 1)), open = easeOut(clamp(dt / 0.1, 0, 1)), n = e.n || 7;
  q.globalAlpha = Math.round(clamp((1 - u) * 3, 0, 1) * 4) / 4;
  const run = (x, y, a, L, g, sd) => {
    const P = []; for (let s = 0; s < L * open; s++) { if (s % 4 === 0) a += (hash2(s, g, sd) - 0.5) * 1.5; x += Math.cos(a); y += Math.sin(a) * 0.36; P.push([x, y]); if (g < 2 && s > 3 && hash2(s, g + 7, sd) < 0.09) run(x, y, a + (hash2(s, 3, sd) < 0.5 ? 0.8 : -0.8), (L - s) * 0.6, g + 1, sd + s); }
    P.forEach(([X, Y], s) => { const k = s / L, h = hot * (1.1 - k); q.fillStyle = '#141020'; q.fillRect(Math.round(X) - (g ? 0 : 1), Math.round(Y), g ? 1 : 3, 2); if (h > 0.12) { q.fillStyle = h > 0.7 ? '#cfe2ff' : h > 0.4 ? '#5a8ae8' : '#2a3c90'; q.fillRect(Math.round(X), Math.round(Y), 1, 1); } });
  };
  for (let i = 0; i < n; i++) run(e.x, e.y, (i + 0.6 * hash2(i, 1, e.seed)) / n * TAU, e.r * (0.6 + 0.6 * hash2(i, 2, e.seed)), 0, e.seed + i * 17);
  q.globalAlpha = 1;
};
// the floor swept bare by a wind that came straight down: curved furrows running out from the middle, the dirt pushed up
// along their edges
FX_KINDS.sdScour = (q, e, u, dt) => {
  const open = easeOut(clamp(dt / 0.22, 0, 1)), n = e.n || 9;
  q.globalAlpha = Math.round(clamp((1 - u) * 3, 0, 1) * 4) / 4;
  for (let i = 0; i < n; i++) {
    const a0 = (i + 0.5 * hash2(i, 1, e.seed)) / n * TAU, L = e.r * (0.7 + 0.45 * hash2(i, 2, e.seed)), r0 = e.r * 0.16;
    for (let r = r0; r < r0 + (L - r0) * open; r += 0.8) {
      const k = (r - r0) / L, a = a0 + k * 0.9, x = Math.round(e.x + Math.cos(a) * r), y = Math.round(e.y + Math.sin(a) * r * 0.34), w = Math.max(1, Math.round(3 * Math.sin(Math.PI * Math.min(1, k + 0.15))));
      q.fillStyle = '#1c1624'; q.fillRect(x, y, w, 1); if (efNoise(r * 0.2, i * 5, e.seed) > 0.4) { q.fillStyle = '#80707c'; q.fillRect(x, y + 1, w, 1); }
    }
  }
  q.globalAlpha = 1;
};
for (const k of ['sdBurnt', 'sdScour']) FX_FLOOR.add(k);
// the sheet of air behind a fan while it cuts, along the very way its edge goes (e.t0 to e.t1), gone just after. far: the
// near hand's fan or the far one's; jx, jy: how its middle moves meanwhile
FX_KINDS.sdSwipe = (q, e, u, dt, t) => {
  const N = 24;
  if (!e.S) {
    e.S = []; const R = e.r || 21, pick = r => (G, p) => { const h = e.far ? G.handL : G.hand, a = (e.far ? p.nb : p.na) * D2R; return { x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r }; };
    for (let i = 0; i <= N; i++) { const T = lerp(e.t0, e.t1, i / N); e.S.push([sdAt(e.act, T, pick(R), true), sdAt(e.act, T, pick(3), true)]); }
  }
  const out = clamp((t - e.t1) / Math.max(0.01, e.t0 + e.life - e.t1), 0, 1), to = Math.round(N * clamp((t - e.t0) / (e.t1 - e.t0), 0, 1)), from = Math.round(N * 0.6 * out);
  if (to - from < 3) return;
  const S = e.S.slice(from, to + 1);
  efBlade(q, S.map(p => p[0]), S.map(p => p[1]), SD_SWP, e.seed, { out });
};
// air drawn in from all round to where her fans are (e.to(T)), in long curving threads
FX_KINDS.sdSuck = (q, e, u, dt, t) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), born = lerp(e.t0, e.t1 - 0.4, (i + h(1)) / e.n), k = (t - born) / 0.5; if (k < 0 || k > 1.25) continue;
    const Z = e.to(t), a0 = h(2) * TAU, r = e.r * (0.7 + 0.5 * h(3)), pts = [];
    for (let j = 0; j <= 10; j++) { const s = clamp(k - 0.42 * (1 - j / 10), 0, 1), rr = r * Math.pow(1 - s, 1.2), a = a0 + s * 2.6; pts.push({ x: Z.x + Math.cos(a) * rr, y: Math.min(e.gy == null ? 1e9 : e.gy, Z.y + Math.sin(a) * rr * 0.62) }); }
    efStreak(q, pts, j => (e.w || 1.7) * (0.15 + 0.85 * j), SD_WND);
  }
};
// a wind that crosses the whole stage: great rolls of it, one behind another (dir: which way it goes)
FX_KINDS.sdSquall = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), k = clamp((dt - h(1) * 0.3) / (e.life - 0.3), 0, 1); if (k <= 0 || k >= 1) continue;
    const L = 70 + 70 * h(2), x = LPAD + AW / 2 + e.dir * (-AW * 0.55 + AW * (0.2 + 0.6 * h(4)) + 160 * k), y = FIGHT_Y - 96 + 130 * (i + h(3)) / e.n;
    sdRoll(q, x, y, e.dir > 0 ? (h(5) - 0.5) * 0.12 : Math.PI + (h(5) - 0.5) * 0.12, L, h(9) < 0.5 ? 6 + 7 * h(6) : 0.4, (h(7) < 0.5 ? -1 : 1), easeIn(clamp((k - 0.35) / 0.65, 0, 1)), easeOut(clamp(k * 1.7, 0, 1)), 1.6 + 1.5 * h(8), SD_WND, i * 2 + k * 5);
  }
};
// the stage's wind (drawn under everyone, for the whole fight): a pole at each back corner with two streamers that
// point the way the wind blows, and streaks of ash drifting across the stage with it
let sdStageFx = null;
function sdStageEnsure(t) {
  if (sdStageFx && Fx.list.includes(sdStageFx)) return;
  sdStageFx = Fx.kind('sdStage', { t0: t - 0.01, life: 1e6 });
}
FX_KINDS.sdStage = (q, e, u, dt, T) => {
  const F = View.F;
  if (!F || !F.dcWind || !F.units.some(z => KITS[z.kind] && KITS[z.kind].dancer)) return;
  const w = sdWindNow(T), y0 = FIGHT_Y - 44;
  // the ash: streaks along the wind (v0.89.1: going the way the streamers point; it ran against them), each its own speed and height, a dash of a few pixels
  for (let i = 0; i < 46; i++) {
    const sp = 60 + 70 * hash2(i, 1, 801), yy = FIGHT_Y - 150 + 150 * hash2(i, 2, 801), len = 3 + Math.floor(4 * hash2(i, 3, 801));
    const xx = ((hash2(i, 4, 801) * (AW + 80) + (T * sp) * w) % (AW + 80) + AW + 80) % (AW + 80) - 40 + LPAD;
    sdQ(q, 0.5 + 0.25 * hash2(i, 5, 801));
    for (let j = 0; j < len; j++) sdPx(q, xx - w * j, yy + Math.sin(T * 2 + i) * 0.5, j === 0 ? '#8a8a96' : '#4c4c58');
  }
  sdQ(q, 1);
  // the poles, and their streamers: two each, rippling out the way the wind blows
  for (const x of [LPAD + 46, LPAD + AW - 62]) {
    for (let yy = y0 - 70; yy <= y0; yy++) { sdPx(q, x, yy, '#1e1816'); sdPx(q, x + 1, yy, yy % 9 ? '#322824' : '#4c3e36'); }
    sdPx(q, x, y0 - 71, '#a8c8ff');
    for (const [dy, L, c1, c2] of [[-68, 26, '#c4e2ff', '#5a96e0'], [-60, 20, '#7484ac', '#46557c']]) {
      for (let j = 0; j < L; j++) {
        const k = j / L, xx = x + 1 + w * j, wave = Math.sin(T * 9 - j * 0.5 + dy) * 2.4 * k + Math.abs(1 - Math.abs(w)) * 6 * k;
        sdPx(q, xx, y0 + dy + wave, j % 4 ? c2 : c1); sdPx(q, xx, y0 + dy + wave + 1, j % 4 ? c2 : c1);
        if (j < L * 0.7) sdPx(q, xx, y0 + dy + wave + 2, '#24508a');
      }
    }
  }
};
FX_FLOOR.add('sdStage');
// a wide arc of a fan (the slap on a miss): from angle a0 to a1 (degrees, 0 toward the party) round (x, y)
// (v0.89.1, plan 43: one solid crescent, torn on its inner side, where it was dots and ribs)
FX_KINDS.sdFanArc = (q, e, u, dt) => {
  const k = easeOut(clamp(dt / 0.06, 0, 1)), out = clamp((dt - 0.06) / (e.life - 0.06), 0, 1), N = Math.round(20 * k), O = [], I = []; if (N < 3) return;
  for (let i = Math.round(N * 0.5 * out); i <= N; i++) { const a = lerp(e.a0, e.a1, i / 20) * D2R, c = Math.cos(a), s = Math.sin(a); O.push({ x: e.x + e.dir * c * e.r, y: e.y + s * e.r * 0.9 }); I.push({ x: e.x + e.dir * c * e.r * 0.35, y: e.y + s * e.r * 0.3 }); }
  efBlade(q, O, I, SD_SWP, e.seed, { out });
};
// a puff or gust of wind: a few ribbons running the way it blows (dir), their heads rolling over, then pulled after them
// (n, h: how tall a spread, sp: how fast, up: how far they lean upward, size)
FX_KINDS.sdGust = (q, e, u, dt) => {
  const n = e.n || 5, z = e.size || 1;
  for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, e.seed), k = clamp(u * 1.25 - h(2) * 0.25, 0, 1); if (k <= 0 || k >= 1) continue;
    const y = e.y + ((i + 0.5) / n - 0.5) * (e.h || 30), x = e.x + e.dir * ((e.sp || 160) * (0.25 + 0.35 * h(9)) * dt + 24 * h(3) - 12), a = (e.up || 0) + (h(4) - 0.5) * 0.3 + ((i + 0.5) / n - 0.5) * (e.fan || 0.3);
    const curl = h(8) < 0.42;
    sdRoll(q, x, y, e.dir > 0 ? -a : Math.PI + a, (curl ? 12 + 16 * h(5) : 24 + 26 * h(5)) * z, curl ? (3 + 5 * h(6)) * z : 0.4, (y < e.y ? -1 : 1) * (e.dir > 0 ? 1 : -1), easeIn(clamp((k - 0.3) / 0.7, 0, 1)), easeOut(clamp(k * 1.8, 0, 1)), (1.3 + 0.9 * h(7)) * Math.sqrt(z), SD_WND, i * 1.7);
  }
};
// a fan drawn on the stage at the very size of the one in her hand (sdFan): pivot (x, y), pointing ang (radians),
// open 0..1, r long; below clipY (the ground) nothing is drawn
const SD_FANS = {};          // (v0.89.1, plan 43: an open fan is kept as a picture once drawn, 48 ways round: The Sky Opens shows a dozen at once)
function sdFxFan(q, x, y, ang, open, r, clipY) {
  if (open > 0.5 && !q.sdRaw) {
    open = Math.round(open * 12) / 12;
    const R = Math.max(2, Math.round(r)), w = ((Math.round(ang / TAU * 48) % 48) + 48) % 48, key = w + '|' + R + '|' + open, C = R + 3, S = C * 2 + 1;
    let c = SD_FANS[key];
    if (!c) { c = SD_FANS[key] = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.sdRaw = true; sdFxFan(g, C, C, w / 48 * TAU, open, R); }
    const X = Math.round(x) - C, Y = Math.round(y) - C, h = clipY == null ? S : Math.min(S, Math.floor(clipY) - Y + 1);
    if (h > 0) q.drawImage(c, 0, 0, S, h, X, Y, S, h);
    return;
  }
  const put = (px, py, c) => { if (clipY == null || py <= clipY) sdPx(q, px, py, c); };
  if (open < 0.12) {
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    for (let l = 0; l <= r; l += 0.5) {
      const w = lerp(1, 2.4, l / r);
      for (let s = -w; s <= w; s += 0.5) put(x + ux * l + nx * s, y + uy * l + ny * s, Math.abs(s) > w - 0.6 ? (s < 0 ? '#a8c8ff' : '#6e7c98') : '#1c2030');
    }
    for (let j = 0; j < 4; j++) put(x + ux * (r + 0.6 - j * 0.7) + nx * (-2.2 + j * 1.5), y + uy * (r + 0.6 - j * 0.7) + ny * (-2.2 + j * 1.5), j % 2 ? '#e8f2ff' : '#ffffff');
    put(x, y, '#ffffff'); put(x + 1, y, '#3a4258'); put(x, y + 1, '#3a4258');
    return;
  }
  const sp = open * 150 * D2R, n = Math.ceil(r * sp * 1.4);
  for (let i = 0; i <= n; i++) {
    const a = ang - sp / 2 + sp * i / n, rib = i % Math.max(2, Math.round(n / 9)) === 0, ca = Math.cos(a), sa = Math.sin(a);
    for (let s = 2; s <= r; s += 0.7) {
      const edge = s >= r - 1.2;
      put(x + ca * s, y + sa * s, edge ? (i % 3 === 1 ? '#ffffff' : '#a8c8ff') : rib ? '#6e7c98' : s < r * 0.35 ? '#0a0c12' : (i + Math.floor(s)) % 2 ? '#1c2030' : '#3a4258');
    }
  }
  put(x, y, '#ffffff'); put(x + 1, y, '#3a4258');
}
// Thrown Fan: the fan itself on its cord. Out open and turning through them, stuck upright in the ground behind;
// ripped out by the haul, folded shut, back along the taut cord pivot first through them into her hand.
FX_KINDS.sdDisc = (q, e, u, dt) => {
  const a = e.act, T = e.t0 + dt;
  if (!a || !View.of(a.actor)) return;
  const P = sdThrowAt(e, T);
  if (!P) return;
  // the trail: a ribbon of air behind its middle, and on the way out the curl its edge throws off as it turns
  if (P.fly) {
    const M = [], C = []; for (let j = 9; j >= 0; j--) { const Z = sdThrowAt(e, T - j * 0.014); if (Z && Z.fly) { M.push({ x: Z.cx, y: Z.cy }); C.push({ x: Z.cx + Math.cos(Z.ang) * 12, y: Z.cy + Math.sin(Z.ang) * 12 }); } }
    if (M.length > 3) { efStreak(q, M, k => 3.4 * k, SD_WND.slice(0, 2)); if (P.open > 0.5) efStreak(q, C, k => 2 * k, SD_WND); }
  }
  sdQ(q, 1);
  if (P.stuck) {
    const qv = T - (e.tHit + 0.1) < 0.4 ? Math.sin((T - e.tHit) * 50) * 0.12 * (1 - (T - e.tHit - 0.1) / 0.4) : 0;
    sdFxFan(q, P.x, P.y, -Math.PI / 2 + qv, 1, 22, P.y - 7);
    if (Math.floor(T * 4) % 3 === 0) sdPx(q, P.x - 8, P.y - 15, '#ffffff');
  } else sdFxFan(q, P.x, P.y, P.ang, P.open, P.open > 0.12 ? 22 : 14);
};
// where the thrown fan is at T: its pivot (x, y), pointing ang, how open; cx, cy its middle (for the trail)
function sdThrowAt(e, T) {
  const U = T < e.tHit + 0.05 ? (e.b0.tgt || e.act.target) : (e.b1.tgt || e.act.target), tv = sdBody(U), hy = tv.y;
  if (T >= e.tHit && !e.stick) e.stick = { x: tv.x + e.dir * 30, y: U.y + 7 };          // (where it goes in: fixed once it has)
  const stick = e.stick || { x: tv.x + e.dir * 30, y: U.y + 7 };
  if (T < e.t0 || T > e.tCatch) return null;
  if (T < e.tHit + 0.1) {
    // out: turning flat over and over, its middle on the line; through them, then down into the ground behind
    let cx, cy;
    if (T < e.tHit) { const k = (T - e.t0) / (e.tHit - e.t0); cx = lerp(e.hx, tv.x, k); cy = lerp(e.hy, hy, k) - 10 * Math.sin(k * Math.PI); }
    else { const k = (T - e.tHit) / 0.1; cx = lerp(tv.x, stick.x, k); cy = lerp(hy, stick.y - 9, easeIn(k)); }
    const ang = -T * 26, ux = Math.cos(ang), uy = Math.sin(ang);
    return { x: cx - ux * 9, y: cy - uy * 9, ang, open: 1, cx, cy, fly: true };
  }
  if (T < e.tPull) return { x: stick.x, y: stick.y, stuck: true };
  // back: folded shut as it tears free, pivot first (the cord is tied there) along the cord to her
  const h = sdAt(e.act, T, sdHand), far = { x: tv.x, y: hy };
  let x, y;
  if (T < e.tBack) { const k = easeIn((T - e.tPull) / (e.tBack - e.tPull)); x = lerp(stick.x, far.x, k); y = lerp(stick.y - 8, far.y, Math.sqrt(k)); }
  else { const k = clamp((T - e.tBack) / (e.tCatch - e.tBack), 0, 1); x = lerp(far.x, h.x, k); y = lerp(far.y, h.y, k); }
  const ang = Math.atan2(y - h.y, x - h.x), open = 1 - clamp((T - e.tPull) / 0.05, 0, 1);
  return { x, y, ang, open, cx: x, cy: y, fly: true };
}
// the cord: from her throwing hand (then the other hand, which takes it) to the fan's pivot. Slack while it flies and
// while it lies stuck, a curve down to the ground; drawn tight and straight as she plants for the haul; once she yanks,
// lightning runs along it.
FX_KINDS.sdCord = (q, e, u, dt) => {
  const a = e.act, T = e.t0 + dt;
  if (!a || !View.of(a.actor) || T >= e.tCatch - 0.01) return;
  const P = sdThrowAt(e, T);
  if (!P) return;
  const A = sdAt(a, T, T < e.tGrab ? sdHand : sdHandL), ground = (e.b1.tgt || e.act.target).y;
  const tight = smooth(clamp((T - e.tPlant) / 0.14, 0, 1)), hot = T >= e.tPull - 0.04;
  const twang = T > e.tPlant + 0.1 && T < e.tPull ? Math.sin((T - e.tPlant) * 90) * 1.5 * (1 - (T - e.tPlant - 0.1) / (e.tPull - e.tPlant - 0.1)) : 0;
  const sag = (T < e.tHit ? 6 : 22) * (1 - tight);
  const n = Math.ceil(Math.hypot(P.x - A.x, P.y - A.y)), tq = Math.floor(T * 30);
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = lerp(A.x, P.x, k);
    let y = Math.min(lerp(A.y, P.y, k) + sag * Math.sin(k * Math.PI) + twang * Math.sin(k * Math.PI), ground);
    if (hot) { y += (hash2(i >> 2, tq, e.seed) - 0.5) * 2.5 * Math.sin(k * Math.PI); sdPx(q, x, y, hash2(i, tq, 4) < 0.35 ? '#ffffff' : '#a8c8ff'); sdPx(q, x, y - 1, '#5a96e0'); }
    else { sdPx(q, x, y, i % 5 ? '#7484ac' : '#c4e2ff'); if (i % 2) sdPx(q, x, y + 1, '#24304a'); }
  }
};
// a gust off a fan at one of them: curled streaks from (x0, y0) spreading as they go, reaching (x1, y1) at e.fly,
// then bursting round them
// (the streaks spread out on the way and close in again, so all of them end on the middle of the one aimed at, the
// first exactly at e.fly; each stops there and fades)
FX_KINDS.sdBlast = (q, e, u, dt) => {
  const fade = 1 - clamp((dt - e.fly - 0.04) / 0.2, 0, 1);
  if (fade <= 0) return;
  const B = [0, 1, 2, 3, 4].map(j => sdBlastHeads(e, Math.max(0, dt - (4 - j) * 0.02)));
  // (v0.89.1, plan 43: solid ribbons of air, thick in the middle of the gust, where they were one-pixel dashes)
  B[4].forEach((H, i) => { if (H.kk <= 0) return; const pts = B.map(b => ({ x: b[i].x, y: b[i].y })); efStreak(q, pts, k => (i === 0 ? 4.2 : 2.6) * (0.2 + 0.8 * k) * fade, i === 0 ? SD_SWP : SD_WND); });
};
function sdBlastHeads(e, dt) {
  if (sdU(e)) { const B = sdBody(sdU(e)); e.x1 = B.x; e.y1 = B.y; }
  const k = dt / e.fly, L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, ux = (e.x1 - e.x0) / L, uy = (e.y1 - e.y0) / L, out = [];
  for (let i = 0; i < 7; i++) {
    const off = (hash2(i, 1, e.seed) - 0.5), lag = i === 0 ? 0 : hash2(i, 2, e.seed) * 0.25, kk = clamp(k - lag, 0, 1), spread = (i === 0 ? 0 : off * 26) * Math.sin(Math.PI * kk);
    out.push({ x: e.x0 + ux * L * kk - uy * spread, y: e.y0 + uy * L * kk + ux * spread, kk, ux, uy, len: 10 + 14 * hash2(i, 3, e.seed) });
  }
  return out;
}
function sdBlastNear(e, dt, u) { const v = View.of(u), B = { x: v.x, y: v.y + (v.lift || 0) - 20 }; return sdBlastHeads(e, dt).sort((p, q) => Math.hypot(p.x - B.x, p.y - B.y) - Math.hypot(q.x - B.x, q.y - B.y))[0]; }
// Turn the Wind: the air wound round her as she spins, rising in wide ribbons (the far half of each behind her: back),
// then flung off the way the wind now blows
FX_KINDS.sdSwirl = (q, e, u, dt) => {
  const w = sdWindNow(e.t0 + dt), off = clamp((dt - 0.34) / 0.5, 0, 1), up = easeOut(clamp(dt / 0.3, 0, 1));
  for (let i = 0; i < 7; i++) {
    const h = j => hash2(i, j, 7), r = (15 + 4 * i) * (0.4 + 0.6 * up) + off * 26, yy = e.y - 4 - (6 + i * 8) * up, seg = [];
    for (let j = 0; j <= 18; j++) {
      const th = h(1) * TAU + dt * 12 - (18 - j) * 0.13, back = Math.sin(th) < 0;
      if (back === !!e.back) seg.push({ x: e.x + Math.cos(th) * r + w * off * off * 110 * (0.6 + 0.7 * h(3)), y: yy + Math.sin(th) * r * 0.26 });
      if ((back !== !!e.back || j === 18) && seg.length) { if (seg.length > 2) efStreak(q, seg, k => (1.5 + 1.3 * h(4)) * Math.sin(Math.PI * (0.1 + 0.8 * k)) * (1 - off), SD_WND); seg.length = 0; }
    }
  }
};
// Downdraft: a column of wind hammered down on them: one streaming body of air as wide as a doorway, its sides torn, with
// ribbons winding down round it (drawn behind them; front: only a few ribbons in front, so nobody is hidden)
FX_KINDS.sdColumn = (q, e, u, dt) => {
  const H = 170, top = e.y - H, reach = H * easeIn(clamp(dt / e.hit, 0, 1)), off = clamp((dt - e.hit - 0.12) / 0.36, 0, 1), W = 64;
  if (off >= 1) return;
  if (!e.front) efImg(q, e, Math.floor(dt * 30), Math.round(e.x) - W, Math.round(top), W * 2, H + 4, (px, S) => {
    const C = [efRGBA('#16264e', 0.5), efRGBA('#2c5698', 0.75), efRGBA('#5a94dc', 1), efRGBA('#a8ccf6', 1)];
    for (let j = 0; j < reach; j++) {
      const f = j / H, hw = lerp(40, 22, Math.sqrt(f)) + (j > H - 22 ? (j - H + 22) * 0.9 : 0), tip = clamp((reach - j) / 16, 0, 1);
      for (let i = -W; i < W; i++) {
        const c = Math.abs(i) / hw; if (c > 1.35) continue;
        const g = efNoise(i * 0.22 + Math.sin(j * 0.03 + dt * 9) * 1.4, j * 0.028 - dt * 13, e.seed), v = (1.25 - c) * (0.45 + 0.75 * g) * tip - off * 1.1; if (v < 0.26) continue;
        px[j * S + i + W] = C[v > 0.78 && g > 0.6 ? 3 : v > 0.6 ? 2 : v > 0.42 ? 1 : 0];
      }
    }
  });
  if (e.front) for (let i = 0; i < 3; i++) {          // (only their near half: the far half crossed it in an X)
    const pts = [], z = j => hash2(i, j, e.seed), a0 = hash2(0, 1, e.seed) * TAU + i * 1.1; for (let j = 0; j <= 16; j++) { const f = clamp(dt / e.hit * (0.95 + 0.25 * z(2)) - (0.35 + 0.25 * z(3)) * (1 - j / 16) - 0.12 * i, 0, 1), a = a0 + f * 3.6;          // (all winding the same way, so they never cross)
      if ((Math.sin(a) > 0) !== !!e.front && e.hit > 0) continue; pts.push({ x: e.x + Math.cos(a) * lerp(38, 22, f), y: top + f * (H - 3) + Math.sin(a) * 5 }); }
    if (pts.length > 3) efStreak(q, pts, k => 2.4 * Math.sin(Math.PI * k) * (1 - off), SD_WND);
  }
};
// Needle Wind: one thin straight line threading them in order; it catches on each (a kink and a flick) as it reaches
// them; a pale ring opens where it leaves the last one
FX_KINDS.sdThread = (q, e, u, dt) => {
  const T = e.t0 + dt, P = e.pts, last = P[P.length - 1];
  for (const p of P) if (p.ub && T <= p.t + 0.05) { const B = sdBody(sdU(p)); p.x = B.x; p.y = B.y; }          // (each catch point rides with its fighter until the line has passed)
  let head = null;
  for (let i = 1; i < P.length; i++) if (T < P[i].t) { head = { i, k: clamp((T - P[i - 1].t) / (P[i].t - P[i - 1].t), 0, 1) }; break; }
  // (between two of them it swings out round the floor and comes in on the next, so it is always going fast)
  const way = (i, k) => { const A = P[i - 1], B = P[i], s = B.ub && A.ub ? Math.sin(Math.PI * k) : 0, sd = i % 2 ? 1 : -1; return { x: lerp(A.x, B.x, k) + sd * s * 62, y: lerp(A.y, B.y, k) - s * sd * 8 }; };
  const fade = head ? 1 : 1 - clamp((T - last.t) / 0.4, 0, 1);
  if (fade <= 0) return;
  // (v0.89.1, plan 43: a lance of air with a ribbon torn off either side of it; behind its head it loosens, wanders and is gone)
  const end = head ? head.i : P.length, W = [];
  for (let i = 1; i <= Math.min(end, P.length - 1); i++) {
    const k1 = head && i === head.i ? head.k : 1, n = Math.max(2, Math.ceil((Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) + (P[i].ub && P[i - 1].ub ? 110 : 0)) * k1 / 3));
    for (let j = i > 1 ? 1 : 0; j <= n; j++) W.push(Object.assign(way(i, k1 * j / n), { age: T - lerp(P[i - 1].t, P[i].t, k1 * j / n) }));
  }
  let d = 0; const M = [], R1 = [], R2 = [];
  W.forEach((p, i) => {
    if (i) d += Math.hypot(p.x - W[i - 1].x, p.y - W[i - 1].y);
    if (p.age > 0.55) return;
    const loose = clamp(p.age / 0.55, 0, 1), am = 4 + 9 * loose, z = (efNoise(d * 0.05, T * 1.5, 5) - 0.5) * 18 * loose;
    M.push({ x: p.x, y: p.y + z, age: p.age }); R1.push({ x: p.x, y: p.y + z - am * (0.35 + 1.1 * efNoise(d * 0.06 - T * 9, 2, 5)), age: p.age }); R2.push({ x: p.x, y: p.y + z + am * (0.35 + 1.1 * efNoise(d * 0.05 - T * 8, 7, 9)), age: p.age });
  });
  const wide = (Q, w) => k => w * (1 - clamp(Q[Math.min(Q.length - 1, Math.round(k * (Q.length - 1)))].age / 0.55, 0, 1));
  if (M.length > 2) { efStreak(q, R1, wide(R1, 1.5), SD_WND.slice(0, 2)); efStreak(q, M, wide(M, 2.6), SD_SWP); efStreak(q, R2, wide(R2, 1.6), SD_WND); }
  if (head && M.length > 8) { const h = M.slice(-9); efStreak(q, h, k => 4.4 * Math.sin(Math.PI * Math.pow(k, 1.6)), SD_SWP); }
};
// a fallen needle (or fan), stuck in the ground: a glint now and then
FX_KINDS.sdStuck = (q, e, u, dt) => {
  const fade = 1 - clamp((dt - e.life + 0.3) / 0.3, 0, 1);
  sdQ(q, fade);
  const L = e.big ? 17 : 7, tw = Math.sin(dt * 46) * Math.max(0, 1 - dt / 0.35);
  // (v0.89.1: a whole fan standing in the floor by its handle, as big as hers; a rib is a thin blade leaning where it went in)
  if (e.big) { q.fillStyle = '#1c1624'; q.fillRect(Math.round(e.x) - 5, Math.round(e.y), 11, 2); sdFxFan(q, e.x, e.y + 4, -Math.PI / 2 + e.lean * 0.25 + tw * 0.16, 0.85, 18, e.y); }
  else for (let j = 0; j < L; j++) { const x = e.x + j * (e.lean * 0.45 + tw * 0.2); sdPx(q, x, e.y - j, j > L - 3 ? '#dcecff' : '#7c90b8'); sdPx(q, x + 1, e.y - j, '#2c3450'); }
  const g = (dt * 1.3 + e.seed * 0.37) % 1.6;
  if (g < 0.1) { sdPx(q, e.x, e.y - L - 1, '#ffffff'); sdPx(q, e.x - 1, e.y - L, '#ffffff'); sdPx(q, e.x + 1, e.y - L, '#ffffff'); }
  sdQ(q, 1);
};
FX_FLOOR.add('sdStuck');
// a needle in flight from (x0, y0) to (x1, y1), arriving at dt = e.fly: straight and flat with a wind streak either
// side (tailwind), or thrown high over a control point (cx, cy) and falling steep onto them (headwind)
// (the end is the middle of the one aimed at, as they stand now (sdNeedleEnd); a headwind's control point rides with it.
// Landed, it stays stuck in them a moment, fading)
function sdNeedleEnd(e) { if (sdU(e)) { const B = sdBody(sdU(e)); e.x1 = B.x; e.y1 = B.y + (e.dy || 0); if (e.cdx != null) { e.cx = e.x1 + e.cdx; e.cy = e.cyAbs; } } return { x: e.x1, y: e.y1 }; }
FX_KINDS.sdNeedle = (q, e, u, dt) => {
  const k = clamp(dt / e.fly, 0, 1), held = dt - e.fly;
  if (held > 0.08) return;
  sdNeedleEnd(e);
  const at = s => { s = clamp(s, 0, 1); if (e.cx == null) return { x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) }; const m = 1 - s; return { x: m * m * e.x0 + 2 * m * s * e.cx + s * s * e.x1, y: m * m * e.y0 + 2 * m * s * e.cy + s * s * e.y1 }; };
  if (held > 0) sdQ(q, 1 - held / 0.08);
  // (v0.89.1, plan 43: a steel rib you can see, with the air torn white behind it)
  const Lt = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) * (e.cx == null ? 1 : 1.5) || 1, trail = (e.cx == null ? 66 : 46) / Lt, pts = [];
  for (let j = 0; j <= 12; j++) pts.push(at(k - trail * (1 - j / 12)));
  if (held <= 0) efStreak(q, pts, f => 2.7 * f, SD_WND);
  const A = at(Math.max(0, k - 5 / Lt)), B = at(k), a = k > 0 ? Math.atan2(B.y - A.y, B.x - A.x) : 0;
  for (let j = -2; j < 9; j++) { sdPx(q, B.x - Math.cos(a) * j, B.y - Math.sin(a) * j, j < 1 ? '#ffffff' : '#a8c8ff'); if (j > 0 && j < 7) sdPx(q, B.x - Math.cos(a) * j, B.y - Math.sin(a) * j + 1, '#24304a'); }
  sdQ(q, 1);
};
// lightning held between the fans (Thunderclap Fans, and the bolt at the end of The Sky Opens): redrawn each frame
// between her two hands as they are now
FX_KINDS.sdHeld = (q, e, u, dt) => {
  const a = e.act, T = e.t0 + dt;
  if (!a || !View.of(a.actor)) return;
  const A = sdAt(a, T, (G, p) => ({ x: G.hand.x + Math.cos(p.na * D2R) * 8, y: G.hand.y + Math.sin(p.na * D2R) * 8 }), true);
  const B = sdAt(a, T, (G, p) => ({ x: G.handL.x + Math.cos(p.nb * D2R) * 8, y: G.handL.y + Math.sin(p.nb * D2R) * 8 }), true);
  if (Math.hypot(A.x - B.x, A.y - B.y) < 3) return;
  // (v0.89.1, plan 43: thick and wild, thicker the longer she holds it, its middle bowed up off the line, short arms spitting)
  const tq = Math.floor(T * 18), g = easeOut(clamp(dt / Math.max(0.1, e.life * 0.8), 0, 1)), M = { x: (A.x + B.x) / 2 + (hash2(tq, 1, e.seed) - 0.5) * 8, y: (A.y + B.y) / 2 - Math.hypot(A.x - B.x, A.y - B.y) * 0.2 * hash2(tq, 2, e.seed) }, w = (e.big ? 2.8 : 2) * (0.45 + 0.55 * g);
  efStreak(q, sdJag(A.x, A.y, M.x, M.y, tq + e.seed, 0.22).concat(sdJag(M.x, M.y, B.x, B.y, tq + 50 + e.seed, 0.22)), k => w, SD_ZAP);
  for (let i = 0; i < (e.big ? 5 : 3); i++) { const P = [A, M, B][i % 3], a = hash2(i, tq, e.seed) * TAU, L = (8 + 14 * hash2(i, tq + 1, e.seed)) * g; efStreak(q, sdJag(P.x, P.y, P.x + Math.cos(a) * L, P.y + Math.sin(a) * L, i + tq * 5, 0.3), k => 1.2 * (1 - k), SD_ZAP.slice(0, 2)); }
};
// her trail through the air (Kite Pass's line):
// the last w seconds of where she has been, as a wavy band
FX_KINDS.sdTrail = (q, e, u, dt) => {
  const a = e.act, T = e.t0 + dt;
  if (!a || !View.of(a.actor)) return;
  const now = Math.min(T, e.t1), fade = 1 - clamp((T - e.t1) / 0.4, 0, 1);
  if (fade <= 0) return;
  // (v0.89.1, plan 43: solid ribbons off the kite's two wingtips)
  const R = [-66, -34];
  R.forEach((m, i) => {
    const pts = [];
    for (let j = 20; j >= 0; j--) {
      const s = now - e.w * j / 20; if (s < e.from) continue;
      const P = sdPathAt(a, s), yb = a.actor.y + P.h + P.d;
      pts.push({ x: P.x + (i ? 6 : -4), y: yb + m + Math.sin(s * 9 + m) * (2 + 5 * j / 20) });
    }
    if (pts.length > 3) efStreak(q, pts, k => 2.4 * Math.sin(Math.PI * Math.min(1, 0.04 + 0.8 * k)) * fade, SD_WND);
  });
};
// Stoop, and the fans of The Sky Opens: the air torn open behind something falling on them: ribbons streaming back from
// its point, winding round each other, closing after it (fan: one of the sky's fans, turning as it comes)
FX_KINDS.sdDrop = (q, e, u, dt) => {
  if (sdU(e) && dt <= e.fall) { const B = sdBody(sdU(e)); e.x1 = B.x; e.y1 = B.y; }          // (onto the one it is for, as they stand)
  const k = clamp(dt / e.fall, 0, 1), fade = 1 - clamp((dt - e.fall) / 0.22, 0, 1);
  if (fade <= 0) return;
  const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, h1 = easeIn(k), h0 = Math.max(0, h1 - (e.fan ? 0.42 : 0.75)) + (1 - fade) * 0.3, n = e.fan ? 3 : 5;
  if (h1 - h0 > 0.02) for (let i = 0; i < n; i++) {
    const pts = []; for (let j = 0; j <= 14; j++) { const s = lerp(h0, h1, j / 14), back = 1 - j / 14, o = ((i - (n - 1) / 2) / n * 2 * (e.fan ? 8 : 15) + Math.sin(s * 7 + i * 2.3 + dt * 8) * (e.fan ? 2 : 3)) * Math.pow(back, 0.55);          // (each its own lane, so they never cross into a net)
      pts.push({ x: e.x0 + dx * s + nx * o, y: e.y0 + dy * s + ny * o }); }
    efStreak(q, pts, j => (i === n >> 1 ? 3.8 : 1.3 + 1.1 * hash2(i, 3, e.seed)) * (0.1 + 0.9 * j) * fade, i === n >> 1 ? SD_SWP.slice(0, 3) : SD_WND);
  }
  if (e.fan && k < 1) { const A = -dt * 24; sdFxFan(q, e.x0 + dx * h1 - Math.cos(A) * 8, e.y0 + dy * h1 - Math.sin(A) * 8, A, 1, 18); }
};
// The Sky Opens: a storm turning in the sky over the far end of the field, arms of dark cloud winding into a pale eye,
// lightning walking about inside it, and her fans riding round it; they leave it one by one as they fall. For the last bolt
// it winds in tight. (kept in one picture, worked out 12 times a second)
FX_KINDS.sdWheel = (q, e, u, dt) => {
  const T = e.t0 + dt, open = smooth(clamp(dt / 0.9, 0, 1)) * (1 - smooth(clamp((T - e.t1 - 0.75) / 0.8, 0, 1)));
  if (open <= 0.02) return;
  const tight = smooth(clamp((T - e.t1) / 0.5, 0, 1)), cx = e.x, cy = e.y, RX = 150 * open, RY = 40 * open, W = 168, H = 48, step = Math.floor(T * 12), fl = hash2(step >> 1, 5, 31) < 0.3 + 0.4 * tight ? 1 : 0, fa = hash2(step >> 1, 6, 31) * TAU;
  efImg(q, e, step, Math.round(cx - W), Math.round(cy - H), W * 2, H * 2, (px, S) => {
    const C = ['#0a0a14', '#12131f', '#1d2033', '#2d324a', '#434b66', '#7f93b8'].map((c, i) => efRGBA(c, i < 1 ? 0.5 : i < 2 ? 0.85 : 1));
    for (let j = -H; j < H; j++) for (let i = -W; i < W; i++) {
      const X = i / RX, Y = j / RY, r = Math.sqrt(X * X + Y * Y); if (r > 1.15) continue;
      const a = Math.atan2(Y, X), sw = a + (1.5 + 2 * tight) * Math.log(r + 0.12) * 1.6 + T * (0.9 + 1.4 * tight), arm = 0.5 + 0.5 * Math.sin(sw * 3), g = efNoise(Math.cos(sw) * 4 + 9, Math.sin(sw) * 4 + r * 7 + 9, 3), v = 0.2 + 0.5 * arm * g + 0.5 * g * (1 - r) + (r < 0.3 && r > 0.16 ? 0.22 : 0) - (r < 0.16 ? 0.9 : 0) - smooth(clamp((r - 0.62) / 0.5, 0, 1)) * (0.35 + 0.5 * (1 - g));
      if (v < 0.1 && r > 0.2) continue;
      const lit = fl ? Math.max(0, 0.5 - Math.abs(Math.atan2(Math.sin(a - fa), Math.cos(a - fa))) * 0.7) * (1 - Math.abs(r - 0.5)) : 0, z = Math.min(v, 0.85) + lit;
      px[(j + H) * S + i + W] = C[z < 0.2 ? 0 : z < 0.38 ? 1 : z < 0.54 ? 2 : z < 0.68 ? 3 : z < 0.86 ? 4 : 5];
    }
  });
  if (fl) { const r = 0.35 + 0.4 * hash2(step >> 1, 7, 31), x = cx + Math.cos(fa) * RX * r, y = cy + Math.sin(fa) * RY * r, b = fa + 0.7; efStreak(q, sdJag(x, y, cx + Math.cos(b) * RX * r * 1.2, cy + Math.sin(b) * RY * r, step >> 1, 0.2), k => 1.3 * (1 - k), SD_ZAP.slice(1)); }
  // the fans: the far ones small, the near ones as big as hers
  const n = e.n, gone = e.gone(T), L = [];
  for (let i = gone; i < n; i++) { const th = T * (1.1 + tight) + i / n * TAU, r = (0.66 - 0.3 * tight) * open; L.push([cx + Math.cos(th) * 150 * r, cy + Math.sin(th) * 40 * r, Math.sin(th), th]); }
  L.sort((a, b) => a[2] - b[2]);
  for (const [x, y, z, th] of L) sdFxFan(q, x, y, th * 2.2, 1, Math.round(9 + 3 * z) * open);
};
// The Sky Opens, the end: the storm's eye lets go. One heavy trunk of lightning comes down, a thin one hugging each side of it, every
// step a different way; they run out over the ground in roots, and the last of it hangs in the air broken into pieces
FX_KINDS.sdSkyBolt = (q, e, u, dt) => {
  const st = Math.floor(dt / 0.055), big = 1 - smooth(clamp((dt - 0.16) / 0.5, 0, 1)), reach = clamp(dt / 0.035 + 0.25, 0, 1), L = e.y1 - e.y0;
  for (let b = 0; b < 3; b++) {
    const sd = e.seed + b * 31 + (dt < 0.3 ? st : 6) * 7, P = [], n = 9; let px = null;
    for (let i = 0; i <= n; i++) { const k = i / n; if (k > reach + 0.12) break; const tw = b ? (b === 1 ? 1 : -1) * (9 + 9 * hash2(b, 2, sd)) * Math.sin(Math.PI * Math.min(1, k * 1.15)) : 0, p = { x: lerp(e.x0, e.x1, easeIn(k) * 0.5 + k * 0.5) + tw + (hash2(i, 1, sd) - 0.5) * (b ? 9 : 20) * (k < 1 ? 1 : 0), y: e.y0 + L * k }; if (px) P.push(...sdJag(px.x, px.y, p.x, p.y, sd + i, 0.2)); px = p; }
    if (P.length < 3) continue;
    const wear = clamp((dt - 0.22) / 0.4, 0, 1), w = (b ? 1.3 : 5.6) * (0.3 + 0.7 * big);
    // (wearing out: pieces of it drop out)
    let run = []; const put = () => { if (run.length > 2) efStreak(q, run, k => w, big > 0.25 ? (b ? SD_ZAP.slice(0, 2) : SD_ZAP) : SD_ZAP.slice(0, 2)); run = []; };
    P.forEach((p, i) => { if (wear > 0 && efNoise(i * 0.16, b * 9, e.seed) < wear * 1.05) put(); else run.push(p); }); put();
    for (let i = 0; i < 4 && dt < 0.34; i++) { const p = P[Math.floor(P.length * (0.15 + 0.7 * hash2(i, 5, sd)))], a = Math.PI / 2 + (hash2(i, 6, sd) - 0.5) * 2.6, l = 22 + 46 * hash2(i, 7, sd); efStreak(q, sdJag(p.x, p.y, p.x + Math.cos(a) * l, p.y + Math.sin(a) * l, sd + i, 0.25), k => 1.6 * (1 - k * 0.8), SD_ZAP.slice(0, 2)); }
  }
  // the roots: out along the floor both ways
  if (dt > 0.03 && dt < 0.5) for (let i = 0; i < 8; i++) { const a = (i + hash2(i, 1, e.seed)) / 8 * TAU, l = 70 * easeOut(clamp(dt / 0.16, 0, 1)) * (0.6 + 0.6 * hash2(i, 2, e.seed)); if (hash2(i, st, 9) < 0.25 + dt) continue; efStreak(q, sdJag(e.x1, e.gy, e.x1 + Math.cos(a) * l, e.gy + Math.sin(a) * l * 0.3, e.seed + i + st * 11, 0.16), k => 1.8 * (1 - k * 0.7), SD_ZAP.slice(0, 2)); }
};

const SD_BLUE = [190, 220, 255];
// (checking) where each thing she sends lands, against the middle of the one it is aimed at (20 px up from the feet,
// as drawn at that moment): window.SDM collects them when a test page sets it
function sdMeas(name, i, P, u) {
  if (typeof window === 'undefined' || !P || !u) return;
  if (!window.SDM && /[?&]sdm=1/.test(location.search)) window.SDM = [];
  if (!window.SDM) return;
  const v = View.of(u); if (!v) return;
  const B = { x: v.x, y: v.y + (v.lift || 0) - 20 };
  window.SDM.push({ name, i, d: Math.round(Math.hypot(P.x - B.x, P.y - B.y) * 10) / 10, P: [Math.round(P.x), Math.round(P.y)], B: [B.x, B.y] });
}
ART.stormdancer.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const U = a.actor, id = a.id, live = i => !(a.done && i >= a.bi), light = o => { if (V.lights) V.lights.push(o); };
  // (v0.89.1, plan 43) dust thrown up behind the fighters; loose stones; the ground swept by a wind from above; a fan's cut
  const puff = (x, y, T, w, h, o) => Fx.kind('esPuff', Object.assign({ x, y: y + 2, w, h, t0: T, life: 0.8, n: 9, tones: SD_DST, low: true }, o));
  const chips = (x, y, T, n, v, d) => Fx.kind('esChunks', { x, y, n, v, wide: 0.9, dir: d || 0, tones: SD_CHIP, t0: T, life: 1.7 });
  const gale = (x, y, T, r) => {
    Fx.kind('sdScour', { x, y: y + 1, r, t0: T, life: 2.6 }); chips(x, y, T, Math.round(r / 4), 90 + r, 0);
    for (const s of [-1, 1]) { puff(x + s * r * 0.5, y, T, r * 0.55, r * 0.34, {}); Fx.kind('sdGust', { x: x + s * r * 0.2, y: y - 5, dir: s, n: 4, h: 12, fan: 0.9, up: 0.35, sp: 190, size: 0.8 + r / 70, t0: T, life: 0.5 }); }
  };
  const swipe = (t0, t1, o) => Fx.kind('sdSwipe', Object.assign({ act: a, t0, t1, life: t1 - t0 + 0.13 }, o));
  const bolt = (A, Z, T, o) => Fx.kind('sdZap', Object.assign({ a: A, b: Z, t0: T, life: 0.34 }, o));
  // the bells on every step she takes (every key of a pose that puts a foot down)
  for (const k of actionKeys(a)) if (SD_POSES[k.pose] && SD_POSES[k.pose].bl && k.t < a.t0 + 20 && due('bl' + k.t.toFixed(3), k.t)) Sfx.play('dcBell', k.t - t);
  // ---- Opening Step: the arcs and the puff
  if (id === 'dcStep') {
    if (due('sw', a.t0 + 0.2)) { Sfx.play('dcSilk', a.t0 + 0.2 - t); puff(av.x, U.y, a.t0 + 0.2, 16, 9); }
    if (due('st', a.t0 + 0.76)) puff(av.x + dir * 8, V.strikeAt(a).y, a.t0 + 0.76, 14, 8);
    if (due('aw', a.t0 + 1.62) && a.blows[1]) Fx.kind('sdGust', { x: av.x, y: V.strikeAt(a).y - 18, dir: -dir, n: 4, h: 26, sp: 110, t0: a.blows[1].L + 0.16, life: 0.5 });
  }
  // ---- Thrown Fan: the snap open, the throw, the disc; the wire and the haul
  if (id === 'dcThrow' && a.blows.length >= 2) {
    const b0 = a.blows[0], b1 = a.blows[1], tgt = b0.tgt || a.target, T0 = a.t0 + DC_THROW_OUT;
    if (due('open', a.t0 + 0.3)) Sfx.play('dcSnap', a.t0 + 0.3 - t);
    if (due('throw', T0) && tgt) {
      const h = sdAt(a, T0, sdHand), o = { act: a, b0, b1, tgt, hx: h.x, hy: h.y, dir, tHit: b0.L, tGrab: b0.L - 0.1, tPlant: b1.L - 0.3, tPull: b1.L - 0.12, tBack: b1.L, tCatch: b1.L + 0.17, seed: 5, t0: T0, life: b1.L + 0.2 - T0 };
      Fx.kind('sdCord', Object.assign({}, o)); Fx.kind('sdDisc', o);
      b0.sdAim = () => { const P = sdThrowAt(o, b0.L); return P && { x: P.cx, y: P.cy }; }; b1.sdAim = () => { const P = sdThrowAt(o, b1.L); return P && { x: P.x, y: P.y }; };
      Fx.kind('sdGust', { x: h.x, y: h.y, dir, n: 4, h: 14, sp: 150, t0: T0, life: 0.4 }); swipe(T0 - 0.06, T0, {}); puff(av.x - dir * 4, U.y, T0, 15, 8);
      Sfx.play('dcThrow', T0 - t); Sfx.play('dcWhirl', T0 + 0.05 - t, { dur: b0.L - T0 });
    }
    if (due('stick', b0.L + 0.1) && tgt) {
      const x = tgt.x + dir * 30;
      puff(x, tgt.y + 6, b0.L + 0.1, 15, 11); chips(x, tgt.y + 7, b0.L + 0.1, 5, 110, -dir);
      Sfx.play('dcThunk', b0.L + 0.1 - t);
    }
    // the plant (her heels dig in), the yank (dirt out of the ground where it tears free, the cord humming), the catch
    if (due('plant', b1.L - 0.3)) { puff(av.x + dir * 6, U.y, b1.L - 0.3, 18, 9); Sfx.play('dcKneel', b1.L - 0.3 - t); }
    if (due('wire', b1.L - 0.16) && tgt) { Sfx.play('dcWire', b1.L - 0.16 - t, { dur: 0.33 }); chips(tgt.x + dir * 30, tgt.y + 7, b1.L - 0.12, 7, 130, -dir * 0.6); puff(tgt.x + dir * 30, tgt.y + 6, b1.L - 0.12, 16, 13); Fx.kind('sdBurnt', { x: tgt.x + dir * 30, y: tgt.y + 7, r: 15, n: 5, t0: b1.L - 0.1, life: 2 }); Sfx.play('dcThunk', b1.L - 0.12 - t); }
    if (due('catch', b1.L + 0.17)) { const h = sdAt(a, b1.L + 0.17, sdHand); Fx.spray({ x: h.x, y: h.y, ang: 90, spread: 1.6, n: 8, speed: 130, life: 0.24, t0: b1.L + 0.17 }); swipe(b1.L + 0.25, b1.L + 0.33, {}); Sfx.play('dcShut', b1.L + 0.17 - t); Sfx.play('dcSnap', b1.L + 0.3 - t); }
  }
  // ---- Downdraft: the leap; the fans opened like wings at the top
  if (id === 'dcDown') {
    if (due('leap', a.t0 + 0.45)) { puff(av.x, U.y, a.t0 + 0.45, 30, 15); chips(av.x, U.y, a.t0 + 0.45, 5, 100); for (const s of [-1, 1]) Fx.kind('sdGust', { x: av.x + s * 4, y: U.y - 4, dir: s, n: 2, h: 5, up: 0.3, sp: 120, t0: a.t0 + 0.45, life: 0.4 }); Sfx.play('dcLeap', a.t0 + 0.45 - t); }
    if (due('wings', a.t0 + 1.0)) { Sfx.play('dcSnap', a.t0 + 1.0 - t); if (a.blows[0]) Fx.kind('sdSuck', { act: a, to: T => sdAt(a, T, sdMid, true), n: 16, r: 74, w: 2, gy: U.y - 2, t0: a.t0 + 1.0, t1: a.blows[0].L - 0.12, life: a.blows[0].L - 0.1 - a.t0 - 1.0 }); }
    if (a.blows[0] && due('beat', a.blows[0].L - 0.05)) { const L = a.blows[0].L; swipe(L - 0.06, L + 0.02, { r: 24 }); swipe(L - 0.06, L + 0.02, { r: 24, far: true }); }
    if (due('land', a.t0 + (a.blows[0] ? a.blows[0].L - a.t0 : 2.2) + 0.55)) { puff(av.x, U.y, a.blows[0].L + 0.55, 24, 11); }
  }
  // ---- Turn the Wind: the fans snapped open; the spin, the air wound round her and flung off the new way; each stroke
  if (id === 'dcTurn') {
    const F0 = a.t0 + DC_TURN_FLIP;
    if (due('open', a.t0 + 0.25)) Sfx.play('dcSnap', a.t0 + 0.25 - t);
    if (due('spin', a.t0 + 0.74)) { for (const back of [true, false]) Fx.kind('sdSwirl', { x: av.x, y: U.y, back, floor: back, t0: a.t0 + 0.74, life: 0.85 }); Fx.kind('sdScour', { x: av.x, y: U.y + 1, r: 30, t0: a.t0 + 0.8, life: 1.8 }); Sfx.play('dcTurnWind', a.t0 + 0.74 - t); Sfx.play('dcWhirl', a.t0 + 0.74 - t, { dur: 0.5 }); }
    if (due('flip', F0)) { puff(av.x, U.y, F0, 32, 15); const w = sdWindNow(F0 + 0.5); Fx.kind('sdSquall', { dir: w < 0 ? -1 : 1, n: 7, t0: F0 + 0.05, life: 1.0 }); Sfx.play('dcGust', F0 - t); }
  }
  // ---- Needle Wind: the snap, and the line
  if (id === 'dcNeedle' && a.blows.length) {
    const b0 = a.blows[0];
    if (due('nd', a.t0 + 0.7)) Fx.kind('sdSuck', { act: a, to: T => sdAt(a, T, sdFanTip, true), n: 10, r: 46, w: 1.6, t0: a.t0 + 0.7, t1: b0.L - 0.08, life: b0.L - 0.07 - a.t0 - 0.7 });
    if (due('nw', b0.L - 0.06)) {
      const tail = a.dcWindNow === 'tail', h = sdAt(a, b0.L - 0.06, sdFanTip), pts = [];
      pts.push(tail ? { x: h.x, y: h.y, t: b0.L - 0.06 } : { x: LPAD + 4, y: (b0.tgt || a.target).y - 24, t: b0.L - 0.3 });
      for (const b of a.blows) { const u = b.tgt || a.target, B = sdBody(u), P = { x: B.x, y: B.y, t: b.L, ub: b, ua: a }; pts.push(P); b.sdAim = () => sdBody(b.tgt || a.target); }
      const lb = a.blows[a.blows.length - 1], lu = lb.tgt || a.target, out = tail ? -1 : 1;
      pts.push({ x: sdBody(lu).x + out * dir * -50, y: sdBody(lu).y, t: lb.L + 0.18 });
      Fx.kind('sdThread', { pts, t0: pts[0].t, life: lb.L + 0.6 - pts[0].t });
      Sfx.play('dcSnap', b0.L - 0.06 - t); Sfx.play('dcWhistle', b0.L - 0.06 - t, { dur: lb.L - b0.L + 0.3 });
      Fx.kind('sdGust', { x: sdBody(lu).x + out * dir * -44, y: sdBody(lu).y, dir: out * dir * -1, n: 5, h: 10, fan: 1.6, sp: 150, t0: lb.L + 0.16, life: 0.5 });
      swipe(b0.L - 0.05, b0.L + 0.02, {}); Fx.kind('sdGust', { x: h.x, y: h.y, dir, n: 4, h: 22, sp: 160, t0: b0.L - 0.02, life: 0.4 }); puff(av.x, U.y, b0.L, 20, 10);
    }
  }
  // ---- Thunderclap Fans: the rub (a crackle), lightning stretched between the parted fans
  if (id === 'dcClap' && a.blows[0]) {
    const L = a.blows[0].L;
    if (due('rub', a.t0 + 0.3)) Sfx.play('dcRub', a.t0 + 0.3 - t);
    for (const [i, r] of [0.36, 0.55, 0.75, 0.95].entries()) if (due('rs' + i, a.t0 + r)) { const h = sdAt(a, a.t0 + r, sdMid); Fx.spray({ x: h.x, y: h.y - 4, ang: i % 2 ? 60 : 120, spread: 0.8, n: 7, speed: 110 + 20 * i, life: 0.26, t0: a.t0 + r }); light({ x: h.x, y: h.y, r: 26 + 5 * i, col: SD_BLUE, a: 0.25, t0: a.t0 + r, life: 0.14 }); }
    if (due('held', a.t0 + 1.0)) { Fx.kind('sdHeld', { act: a, seed: 31, t0: a.t0 + 1.0, life: L - 0.06 - (a.t0 + 1.0) }); Sfx.play('rbHum', a.t0 + 1.0 - t, { dur: L - a.t0 - 1.0, hi: true }); }
    if (due('sn', a.t0 + 1.2)) Sfx.play('dcSnap', a.t0 + 1.2 - t);
  }
  // ---- Leaf on the Wind: silk let go; a gust carries her
  if (id === 'dcLeaf') {
    if (due('silk', a.t0 + 0.3)) { Sfx.play('dcSilk', a.t0 + 0.3 - t); Fx.kind('sdGust', { x: av.x + dir * 30, y: U.y - 34, dir: -dir, n: 6, h: 52, sp: 110, size: 1.5, t0: a.t0 + 0.3, life: 0.9 }); puff(av.x, U.y, a.t0 + 0.35, 18, 9); }
    if (due('lv', a.t0 + 0.6)) for (const back of [true, false]) Fx.kind('sdSwirl', { x: av.x, y: U.y, back, floor: back, t0: a.t0 + 0.6, life: 0.85 });
    if (due('lv2', a.t0 + 1.3)) Fx.kind('sdGust', { x: av.x - dir * 24, y: U.y - 30, dir, n: 5, h: 46, sp: 80, size: 1.4, t0: a.t0 + 1.3, life: 0.9 });
    if (due('silk2', a.t0 + 1.2)) Sfx.play('dcSilk', a.t0 + 1.2 - t);
  }
  // ---- Needle Rain: the fan opened (the snap)
  if (id === 'dcRain' && due('open', a.t0 + 0.3)) { Sfx.play('dcSnap', a.t0 + 0.3 - t); swipe(a.t0 + 0.24, a.t0 + 0.34, {}); if (a.blows[0]) Fx.kind('sdSuck', { act: a, to: T => sdAt(a, T, sdFanTip, true), n: 8, r: 40, w: 1.5, t0: a.t0 + 0.45, t1: a.blows[0].L - 0.17, life: a.blows[0].L - 0.17 - a.t0 - 0.45 }); }
  // ---- Kite Pass: the kite thrown open; the line trailing; the landing
  if (id === 'dcKite' && a.blows.length) {
    const last = a.blows[a.blows.length - 1];
    if (due('kite', a.t0 + 0.3)) { Sfx.play('dcKiteOpen', a.t0 + 0.3 - t); for (const s of [-1, 1]) Fx.kind('sdGust', { x: av.x + s * 10, y: U.y - 46, dir: s, n: 3, h: 34, sp: 130, t0: a.t0 + 0.32, life: 0.45 }); puff(av.x, U.y, a.t0 + 0.32, 18, 9); }
    if (due('lift', a.t0 + 1.4)) { const P = sdPathAt(a, a.t0 + 1.4); puff(P.x, U.y, a.t0 + 1.4, 30, 17); chips(P.x, U.y, a.t0 + 1.4, 5, 100, -dir * 0.5); Fx.kind('sdGust', { x: P.x, y: U.y - 8, dir: -dir, n: 4, h: 14, up: 0.4, sp: 140, t0: a.t0 + 1.4, life: 0.5 }); Sfx.play('dcSilk', a.t0 + 1.4 - t); }
    if (due('line', a.t0 + 1.5)) Fx.kind('sdTrail', { act: a, kind: 'line', from: a.t0 + 1.5, t1: last.L + 0.6, w: 0.35, t0: a.t0 + 1.5, life: last.L + 1.0 - a.t0 - 1.5 });
    if (due('land', last.L + 1.6)) { puff(U.x, U.y, last.L + 1.6, 24, 12); }
  }
  // ---- Cyclone Waltz: the ribbon of wind wound round the row behind her
  if (id === 'dcWaltz' && a.blows.length) {
    const cl = a.blows[a.blows.length - 1];
    if (due('open', a.t0 + 0.25)) Sfx.play('dcSnap', a.t0 + 0.25 - t);
    // a scuff of dust where each strike plants her
    for (const b of a.blows) if (b.def.dcSpin != null && due('pl' + b.i, b.L - 0.16)) { const P = sdPathAt(a, b.L - 0.16); puff(P.x, U.y + P.d, b.L - 0.16, 18, 9); }
    if (due('plc', cl.L - 0.22)) { const P = sdPathAt(a, cl.L - 0.22); puff(P.x, U.y + P.d, cl.L - 0.22, 18, 9); }
    if (due('raise', cl.L - 0.3)) { Sfx.play('dcSilk', cl.L - 0.3 - t); Fx.kind('sdHeld', { act: a, seed: 85, t0: cl.L - 0.2, life: 0.18 }); }
  }
  // ---- Stoop: the kite folded with a crack of silk; the streak down
  if (id === 'dcStoop' && a.blows[0]) {
    const L = a.blows[0].L, T = L - 0.3;
    if (due('fold', a.t0 + 1.1)) Sfx.play('dcShut', a.t0 + 1.1 - t);
    if (due('drop', T)) { const s = sdAt(a, T, G => ({ x: G.lean, y: G.hipY - 20 })), tv = V.of(a.blows[0].tgt || a.target); if (tv) { Fx.kind('sdDrop', { x0: s.x, y0: s.y, x1: tv.x + dir * -16, y1: tv.y - 20, fall: 0.3, t0: T, life: 0.7 }); Sfx.play('dcDive', T - t); } }
    if (due('open', L + 0.25)) { Sfx.play('dcKiteOpen', L + 0.25 - t); const gy = V.strikeAt(a).y; for (const s of [-1, 1]) Fx.kind('sdGust', { x: av.x + s * 26, y: gy - 6, dir: s, n: 4, h: 12, up: 0.5, fan: 0.8, sp: 150, size: 1.2, t0: L + 0.25, life: 0.55 }); puff(av.x, gy, L + 0.25, 34, 16); }
    if (due('hang', a.t0 + 0.5)) Fx.kind('sdSuck', { act: a, to: T => sdAt(a, T, G => ({ x: G.lean, y: G.hipY - 14 }), true), n: 9, r: 60, w: 1.8, t0: a.t0 + 0.5, t1: a.t0 + 1.5, life: 1.0 });
  }
  // ---- The Sky Opens: the wheel, the flips of the wind, the catch, the bolt
  if (id === 'dcSky' && a.blows.length) {
    const fans = a.blows.filter(b => b.def.dcSkyFan), bolt = a.blows.find(b => b.def.dcSkyBolt), T1 = a.t0 + 1.25;
    if (due('look', a.t0 + 0.2)) { Sfx.play('dcSilk', a.t0 + 0.2 - t); Fx.kind('sdSuck', { act: a, to: T => sdAt(a, T, sdMid, true), n: 16, r: 80, w: 2, gy: U.y + 2, t0: a.t0 + 0.2, t1: T1 - 0.05, life: T1 - 0.05 - a.t0 - 0.2 }); }
    if (due('throw', T1)) {
      const h = sdAt(a, T1, sdMid);
      Fx.kind('sdWheel', { floor: true, x: LPAD + AW / 2 - 40, y: 168, n: fans.length + 2, gone: T => fans.filter(b => T >= b.L - 0.28).length + (bolt && T >= bolt.L - 0.9 ? 2 : 0), t0: T1 + 0.2, t1: bolt ? bolt.L - 0.6 : T1 + 8, life: (bolt ? bolt.L : T1 + 8) - T1 + 1.2 });
      for (const s of [-1, 1]) Fx.kind('sdGust', { x: h.x + s * 4, y: h.y, dir: s, n: 4, h: 12, up: 1.1, sp: 150, size: 1.3, t0: T1, life: 0.55 });
      // (her two fans themselves, going up into it)
      for (const s of [-1, 1]) Fx.kind('sdDrop', { x0: h.x + s * 6, y0: h.y, x1: LPAD + AW / 2 - 40 + s * 30, y1: 168, fan: true, fall: 0.42, t0: T1, life: 0.6 });
      puff(av.x, U.y, T1, 30, 15); gale(av.x, U.y, T1, 26);
      Sfx.play('dcThrow', T1 - t); Sfx.play('dcSkyOpen', T1 + 0.3 - t);
    }
    for (const [i, f] of (a.dcFlips || []).entries()) if (due('fl' + i, f.at)) { Sfx.play('dcTurnWind', f.at - t); Fx.kind('sdSquall', { dir: sdWindNow(f.at + 0.5) < 0 ? -1 : 1, n: 8, t0: f.at, life: 1.0 }); }
    if (bolt && due('catch', bolt.L - 0.62)) Sfx.play('dcShut', bolt.L - 0.62 - t);
    if (bolt && due('back', bolt.L - 0.9)) { const T = bolt.L - 0.9, h = sdAt(a, bolt.L - 0.6, sdMid, true); for (const s of [-1, 1]) Fx.kind('sdDrop', { x0: LPAD + AW / 2 - 40 + s * 30, y0: 168, x1: h.x + s * 6, y1: h.y - 6, fan: true, fall: 0.3, t0: T, life: 0.5 }); }
    if (bolt && due('held', bolt.L - 0.45)) Fx.kind('sdHeld', { act: a, seed: 81, big: true, t0: bolt.L - 0.45, life: 0.45 });
  }

  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L, d = b.def, tu = b.tgt || a.target;
    if (!tv) return;
    const hy = tv.y + (tv.lift || 0) - 20;
    if (due('ms' + i, L)) sdMeas(id, i, typeof b.sdAim === 'function' ? b.sdAim() : b.sdAim, b.tgt || a.target);
    const zap = (T, n, big) => { Fx.spray({ x: tv.x, y: hy, ang: dir > 0 ? 25 : 155, spread: 0.9, n: n + (big ? 6 : 3), speed: big ? 230 : 170, t0: T }); light({ x: tv.x, y: hy, r: big ? 54 : 36, col: SD_BLUE, a: big ? 0.28 : 0.2, t0: T, life: 0.18 }); };
    // lightning gone through them: arcs left jumping over them, the floor burnt, smoke off it
    const struck = (T, r) => { Fx.kind('sdArcs', { tv, n: 3, r: 11, t0: T, life: 0.6 }); Fx.kind('sdBurnt', { x: tv.x, y: tu.y + 1, r, t0: T, life: 2.4 }); puff(tv.x, tu.y, T + 0.04, r * 0.7, r * 0.8, { low: false, n: 6 }); };
    // Opening Step: a short white arc (the baton), a wide one with the ribs drawn in it and a puff off the snap
    if (d.dcBaton && due('ba' + i, L - 0.03)) { swipe(L - 0.08, L + 0.01, { r: 17 }); Fx.star({ x: tv.x, y: hy, t0: L, size: 5 }); Sfx.play('dcBaton', L - t); zap(L, 4); puff(tv.x - dir * 4, tu.y, L, 14, 8); }
    if (d.dcSnap && due('sn' + i, L - 0.04)) {
      swipe(L - 0.05, L + 0.03, { r: 27 });
      Fx.kind('sdGust', { x: tv.x, y: hy, dir, n: 6, h: 34, fan: 0.9, sp: 190, size: 1.3, t0: L, life: 0.5 }); Fx.burst({ x: tv.x, y: hy, r: 13, t0: L, life: 0.34, tones: ['#e4f0ff', '#c4dcff', '#8cb8f0', '#4a80cc', '#24508a', '#1c2a4c'] });
      puff(tv.x + dir * 8, tu.y, L, 26, 14); chips(tv.x, tu.y, L, 6, 110, dir * 0.8);
      Sfx.play('dcSnap', L - 0.04 - t); zap(L, 7, true); V.shake = { t0: L, amp: 1.5, dir, len: 0.1 };
    }
    // Thrown Fan: through them, and back through them on the wire
    if (d.dcOut && due('to' + i, L)) { Fx.star({ x: tv.x, y: hy, t0: L, size: 6 }); zap(L, 6); Fx.kind('sdGust', { x: tv.x, y: hy, dir, n: 4, h: 24, sp: 170, t0: L, life: 0.4 }); Sfx.play('dcCut', L - t); }
    if (d.dcBack && due('tb' + i, L)) {
      const h = sdAt(a, L, sdHandL, true);
      bolt({ x: tv.x + dir * 30, y: tu.y + 4 }, { x: tv.x, y: hy }, L - 0.02, { w: 2.2, rough: 0.28 }); bolt({ x: tv.x, y: hy }, h, L, { w: 2, rough: 0.12, arms: 5 }); struck(L, 20);
      zap(L, 10, true); Fx.star({ x: tv.x, y: hy, t0: L, size: 7 }); Sfx.play('trZap', L - t); Sfx.play('dcCut', L - t);
    }
    // Downdraft: the column, the dust blown out in a ring
    if (d.dcColumn) {
      if (due('dc' + i, L - 0.35)) { for (const front of [false, true]) Fx.kind('sdColumn', { x: tv.x, y: tu.y, front, floor: !front, hit: 0.35, t0: L - 0.35, life: 0.85 }); Sfx.play('dcColumn', L - 0.35 - t); }
      if (due('dh' + i, L)) {
        gale(tv.x, tu.y, L, 50); light({ x: tv.x, y: tv.y - 30, r: 60, col: SD_BLUE, a: 0.25, t0: L, life: 0.2 });
        V.shake = { t0: L, amp: 3, dir: 0, down: true, len: 0.18 }; Sfx.play('dcSlam', L - t);
      }
    }
    // Turn the Wind: a light gust brushes each of them, the way the wind now blows
    if (d.dcGust != null && due('tg' + i, L - 0.1)) {
      const g = d.dcGust, h = sdAt(a, L - 0.1, g === 1 ? (G, p) => ({ x: G.handL.x + Math.cos(p.nb * D2R) * 14, y: G.handL.y + Math.sin(p.nb * D2R) * 14 }) : sdFanTip);
      const eB = { x0: h.x, y0: h.y, x1: tv.x, y1: hy, ub: b, ua: a, fly: 0.1, seed: 50 + i, t0: L - 0.1, life: 0.4 };
      Fx.kind('sdBlast', eB); b.sdAim = () => sdBlastHeads(eB, 0.1)[0];
      swipe(L - 0.16, L - 0.05, { far: g === 1, r: 23 }); if (g === 2) swipe(L - 0.16, L - 0.05, { far: true, r: 23 });
      Sfx.play('dcGust', L - 0.1 - t); Sfx.play('dcSnap', L - 0.1 - t);
    }
    if (d.dcGust != null && due('th' + i, L)) { Fx.kind('sdGust', { x: tv.x, y: hy, dir, n: 5, h: 34, fan: 0.9, sp: 160, size: 1.15, t0: L, life: 0.5 }); puff(tv.x + dir * 6, tu.y, L, 20, 11); chips(tv.x, tu.y, L, 3, 80, dir); zap(L, 2); }
    // Needle Wind: where it catches
    if (d.dcThread != null && due('nt' + i, L)) { zap(L, 6); Fx.star({ x: tv.x, y: hy, t0: L, size: 6 }); const s = a.dcWindNow === 'tail' ? dir : -dir; Fx.kind('sdGust', { x: tv.x, y: hy, dir: s, n: 4, h: 14, fan: 1.2, sp: 150, t0: L, life: 0.45 }); puff(tv.x, tu.y, L, 14, 8); Sfx.play('dcCut', L - t); }
    // Thunderclap Fans: the clap: a flat white ring and a bolt
    if (d.dcBolt && due('cl' + i, L)) {
      const h = sdAt(a, L, sdMid);
      // (the clap: the air slapped out both ways from between the fans, then the bolt)
      for (const s of [-1, 1]) Fx.kind('sdGust', { x: h.x + dir * 6, y: h.y + s * 6, dir, n: 3, h: 8, up: -s * 0.9, sp: 170, size: 1.1, t0: L, life: 0.4 }); Fx.star({ x: h.x + dir * 6, y: h.y, t0: L, size: 8 }); puff(av.x, U.y, L, 26, 13);
      sdMeas(id, i, { x: tv.x, y: hy }, tu);
      bolt({ x: h.x + dir * 8, y: h.y }, { x: tv.x, y: hy }, L, { w: 4, arms: 7, rough: 0.14, life: 0.42 }); bolt({ x: h.x + dir * 8, y: h.y }, { x: tv.x, y: tu.y }, L + 0.04, { w: 2, arms: 4, rough: 0.24, life: 0.34 }); struck(L, 30);
      light({ x: h.x, y: h.y, r: 80, col: [200, 220, 255], a: 0.35, t0: L, life: 0.22 });
      zap(L + 0.02, 12, true); V.shake = { t0: L, amp: 3, dir, len: 0.18 }; Sfx.play('dcClapSfx', L - t); Sfx.play('trCrack', L + 0.02 - t);
    }
    // Needle Rain: the flick (a needle off the fan); it lands in the guard or the ground, with a glint
    if (d.dcNeedle != null) {
      const T0 = i === 0 ? L - 0.17 : a.blows[i - 1].L + DC_RAIN_FLICK;
      if (due('nf' + i, T0)) {
        const h = sdAt(a, T0, sdFanTip), dy = [0, -3, 3][i % 3], B = sdBody(tu), head = a.dcWindNow !== 'tail';
        const eN = Object.assign({ x0: h.x, y0: h.y, x1: B.x, y1: B.y + dy, ub: b, ua: a, dy, fly: L - T0, t0: T0, life: L - T0 + 0.1 }, head ? { cdx: dir * 50, cyAbs: Math.min(h.y, B.y) - 100 } : {});
        Fx.kind('sdNeedle', eN); b.sdAim = () => sdNeedleEnd(eN);
        swipe(T0 - 0.05, T0 + 0.02, {}); Sfx.play('dcNeedleSfx', T0 - t, { i });
      }
      if (due('nh' + i, L)) {
        const kept = b.grade === 'clean' || b.grade === 'good';
        Fx.spray({ x: tv.x + dir * -4, y: hy + [0, -3, 3][i % 3], ang: dir > 0 ? (kept ? 150 : 30) : (kept ? 30 : 150), spread: 0.7, n: kept ? 8 : 6, speed: 170, life: 0.26, t0: L }); puff(tv.x - dir * (6 + i * 4), tu.y, L + 0.04, 8, 6, { n: 4, life: 0.5 });
        Fx.kind('sdStuck', { x: tv.x - dir * (6 + i * 4), y: tu.y + 1, lean: dir, seed: i, t0: L + 0.05, life: 2.2 });
        Sfx.play('dcTing', L - t, { i });
      }
    }
    // Kite Pass: a bolt down the line onto each as she passes over
    if (d.dcLine != null && due('kl' + i, L - 0.17)) { const h = sdAt(a, L - 0.17, sdHand); Fx.spray({ x: h.x, y: h.y, ang: 90, spread: 1.4, n: 6, speed: 90, life: 0.2, t0: L - 0.12 }); Sfx.play('dcSnap', L - 0.12 - t); }
    if (d.dcLine != null && due('kl' + i + 'c', L - 0.04)) {
      const h = sdAt(a, L + 0.04, sdFanTip);
      swipe(L - 0.07, L + 0.03, { r: 25 });
      sdMeas(id, i, { x: tv.x, y: hy }, tu);
      bolt(h, { x: tv.x, y: hy }, L - 0.02, { w: 3, arms: 4, rough: 0.26 }); bolt({ x: tv.x, y: hy }, { x: tv.x + 3, y: tu.y }, L, { w: 2, arms: 2, rough: 0.3, life: 0.26 }); struck(L, 22);
      Fx.kind('sdGust', { x: h.x, y: h.y, dir, n: 3, h: 20, up: -0.5, sp: 170, t0: L, life: 0.4 }); light({ x: h.x, y: h.y, r: 44, col: SD_BLUE, a: 0.22, t0: L, life: 0.18 });
      zap(L, 8, true); Sfx.play('dcCut', L - 0.04 - t); Sfx.play('trZap', L - 0.02 - t);
    }
    // Cyclone Waltz: a cut as she spins past; the clap flashes white
    if (d.dcSpin != null && due('cw' + i, L - 0.05)) {
      const g = d.dcSpin % 3; swipe(L - 0.06, L + 0.04, { far: g === 1, r: 25 });
      Fx.star({ x: tv.x, y: hy, t0: L, size: 5 }); Fx.kind('sdGust', { x: tv.x, y: hy, dir, n: 4, h: 22, up: [-0.5, 0, 0.6][g], sp: 170, t0: L, life: 0.45 }); chips(tv.x, tu.y, L, 3, 80, dir);
      zap(L, 6); Sfx.play('dcCut', L - t); Sfx.play('dcSnap', L - 0.05 - t);
    }
    if (d.dcClapMid && due('cc' + i, L)) {
      const h = sdAt(a, L, sdMid);
      Fx.star({ x: h.x, y: h.y, t0: L, size: 8 }); gale(tv.x, tu.y, L, 36); Fx.burst({ x: tv.x, y: hy, r: 15, t0: L, life: 0.38, tones: ['#e4f0ff', '#c4dcff', '#8cb8f0', '#4a80cc', '#24508a', '#1c2a4c'] }); swipe(L - 0.08, L, { r: 22 });
      sdMeas(id, i, { x: tv.x, y: hy }, tu);
      for (let j = 0; j < 4; j++) { const q0 = (j + 0.5) / 4 * Math.PI * 2; bolt({ x: tv.x, y: hy }, { x: tv.x + Math.cos(q0) * 38, y: hy + Math.sin(q0) * 26 }, L + 0.01 + j * 0.02, { w: 2.2, arms: 2, rough: 0.28, life: 0.3 }); } struck(L, 26); Sfx.play('trCrack', L + 0.01 - t);
      zap(L, 10, true);
      V.shake = { t0: L, amp: 2.5, dir, len: 0.15 }; Sfx.play('dcClapSfx', L - t);
    }
    // Stoop: the ring of dust and the hit
    if (d.dcStoop && due('so' + i, L)) {
      gale(tv.x, tu.y, L, 46); zap(L, 6);
      V.shake = { t0: L, amp: 4, dir: 0, down: true, len: 0.2 }; Sfx.play('dcSlam', L - t);
    }
    // The Sky Opens: each fan a white streak down onto them, then standing in the ground; the last bolt lights the stage
    if (d.dcSkyFan) {
      if (due('sf' + i, L - 0.28)) { const eD = { x0: lerp(tv.x, LPAD + AW / 2 - 40, 0.55), y0: 168, x1: tv.x, y1: hy, fan: true, ub: b, ua: a, fall: 0.28, t0: L - 0.28, life: 0.55 }; Fx.kind('sdDrop', eD); b.sdAim = () => { const B = sdBody(tu); return { x: B.x, y: B.y }; }; }
      if (due('sh' + i, L)) { zap(L, 6); puff(tv.x, tu.y, L, 22, 13); chips(tv.x, tu.y, L, 4, 100); for (const s of [-1, 1]) Fx.kind('sdGust', { x: tv.x + s * 5, y: tu.y - 5, dir: s, n: 2, h: 8, up: 0.3, sp: 150, t0: L, life: 0.4 }); Fx.kind('sdStuck', { x: tv.x - dir * (10 + (i % 3) * 5), y: tu.y + 2, lean: dir, big: true, seed: i, t0: L + 0.06, life: (a.blows[a.blows.length - 1].L - L) + 1.6 }); Sfx.play('dcThunk', L - t); }
    }
    if (d.dcSkyBolt && due('sb' + i, L)) {
      const h = sdAt(a, L, sdMid);
      sdMeas(id, i, { x: tv.x, y: hy }, tu);
      Fx.kind('sdSkyBolt', { x0: LPAD + AW / 2 - 40, y0: 168, x1: tv.x, y1: hy, gy: tu.y + 1, t0: L, life: 0.75 });
      bolt(h, { x: tv.x, y: hy }, L, { w: 2.6, arms: 6, rough: 0.16, life: 0.4 }); gale(tv.x, tu.y, L, 62); struck(L, 52);
      puff(tv.x, tu.y, L + 0.05, 46, 44, { low: false, n: 11, life: 1.5 }); Fx.kind('sdArcs', { tv, n: 5, r: 16, t0: L + 0.2, life: 1.0 });
      light({ x: tv.x, y: tv.y - 40, r: 130, col: [150, 185, 255], a: 0.4, t0: L, life: 0.4 });
      zap(L, 20, true); V.shake = { t0: L, amp: 6, dir: 0, down: true, len: 0.35 }; Sfx.play('trCrack', L - t); Sfx.play('dcSkyBoom', L - t);
    }
  });
};

// ---------------------------------------------------------------- The Sky Opens: the camera in, the stage dark, the bolt slow
{
  const skyBolt = a => a && a.id === 'dcSky' && a.blows.find(b => b.def.dcSkyBolt);
  ART.stormdancer.cineCam = function (V, a, t, c) {
    const B = skyBolt(a); if (!B || Settings.motion === 'reduced') return null;
    const sv = V.of(a.actor); if (!sv) return null;
    const q = t - a.t0;
    // in on her as she throws, out wide for the waves, in on the one the bolt is for, then back
    const k = smooth(clamp((q - 0.3) / 0.7, 0, 1)) * (1 - smooth(clamp((q - 1.6) / 0.6, 0, 1)));
    const tv = V.of(B.tgt || a.target), b = tv ? smooth(clamp((t - (B.L - 0.8)) / 0.4, 0, 1)) * (1 - smooth(clamp((t - (B.L + 0.6)) / 0.6, 0, 1))) : 0;
    if (k <= 0 && b <= 0) return null;
    if (b > 0) { const mx = (sv.x + tv.x) / 2; return { x: lerp(c.x, mx, b), y: lerp(c.y, a.actor.y - 50, b), z: lerp(c.z, Math.max(c.z, 1.5), b) }; }
    return { x: lerp(c.x, sv.x - 20, k), y: lerp(c.y, a.actor.y - 70, k), z: lerp(c.z, Math.max(c.z, 1.8), k) };
  };
  ART.stormdancer.cineDark = function (V, a, t) {
    const B = skyBolt(a); if (!B) return 0;
    const q = t - a.t0;
    return 0.5 * smooth(clamp((q - 0.6) / 0.8, 0, 1)) * (1 - smooth(clamp((t - B.L - 0.5) / 0.8, 0, 1)));
  };
  if (typeof View !== 'undefined') {
    const r0 = View.rate0;
    View.rate0 = function (t) {
      const r = r0.call(this, t), B = skyBolt(this.F && this.F.act);
      if (!B || Settings.motion === 'reduced') return r;
      const s0 = B.L - 0.55, s1 = B.L + 0.05;
      if (t < s0 || t >= s1 + 0.1) return r;
      return r * (t < s0 + 0.1 ? lerp(1, 0.3, (t - s0) / 0.1) : t < s1 ? 0.3 : lerp(0.3, 1, (t - s1) / 0.1));
    };
  }
}

// ---------------------------------------------------------------- the rule shown: the kite opening, the slap, the wind
// (and whether she has been met before: the wind she opens in, dancer-moves.js)
function dcMetBefore() { return typeof glossSeen === 'function' && (glossSeen('dcHead') || glossSeen('dcTail')); }
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'dcKiteOpen' && e.unit) {
      const v = this.of(e.unit);
      if (v) {
        const T = e.t;
        Fx.kind('sdGust', { x: v.x, y: e.unit.y - 40, dir: 1, n: 6, h: 30, sp: 120, seed: 91, t0: T, life: 0.5 });
        Fx.kind('sdGust', { x: v.x, y: e.unit.y - 40, dir: -1, n: 6, h: 30, sp: 120, seed: 92, t0: T, life: 0.5 });
        Fx.kind('esPuff', { x: v.x, y: e.unit.y + 2, w: 34, h: 18, n: 9, low: true, tones: SD_DST, t0: T, life: 0.8 }); Fx.kind('sdScour', { x: v.x, y: e.unit.y + 1, r: 34, t0: T, life: 2 });
        this.lights.push({ x: v.x, y: e.unit.y - 50, r: 70, col: SD_BLUE, a: 0.35, t0: T, life: 0.3 });
        Sfx.play('dcKiteOpen', 0);
        this.num(e.unit, null, 0, 'KITE OPEN', 'slow', T + 0.2);
      }
    }
    if (e.type === 'dcSlap' && e.unit && e.to) {
      const v = this.of(e.unit), hv = this.of(e.to);
      if (v && hv) {
        v.sdSlapT = e.t;
        const dir = this.dirOf(e.unit);
        Fx.kind('sdFanArc', { x: hv.x - dir * 4, y: e.to.y - 30, r: 14, a0: 70, a1: -60, dir, seed: 93, t0: e.t + 0.08, life: 0.2 });
        Fx.star({ x: hv.x, y: e.to.y - 30, t0: e.t + 0.1, size: 5 });
        Sfx.play('dcSlapSfx', 0.08);
        this.num(e.to, null, 0, e.dmg, 'taken', e.t + 0.12);
      }
    }
    if (e.type === 'dcSlowed' && e.unit) this.num(e.unit, null, 0, 'SLOW', 'slow', e.t + 0.3);
    if (e.type === 'dcWind') {
      Sfx.play('dcTurnWind', 0);
      if (e.why === 'mage') { const D = this.F && this.F.units.find(u => KITS[u.kind] && KITS[u.kind].dancer && !u.down); if (D) this.num(D, null, 0, e.wind === 'tail' ? 'TAILWIND' : 'HEADWIND', 'slow', e.t + 0.3); }
    }
    return r;
  };
}

// ---------------------------------------------------------------- her icons (the status row)
function dcIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.dcHead) return;
  // (the arrows: on her, they point the way the wind blows across the stage: headwind at her, tailwind at the party)
  STATUS_ART.dcHead = { pal: { a: '#ffffff', b: '#a8c8ff', c: '#4a6aa8' }, rows: ['...a...', '....a..', '.....a.', 'bbbbbba', '.....c.', '....c..', '...c...'] };
  STATUS_ART.dcTail = { pal: { a: '#ffffff', b: '#a8c8ff', c: '#4a6aa8' }, rows: ['...a...', '..a....', '.a.....', 'abbbbbb', '.c.....', '..c....', '...c...'] };
  STATUS_ART.dcLeafFx = { pal: { a: '#ffffff', b: '#a8c8ff', c: '#4a6aa8' }, rows: ['....ab.', '...abb.', '..abbc.', '.abbc..', '.bbc...', '.c.....', 'c......'] };
  STATUS_ART.dcKiteFx = { pal: { a: '#ffffff', b: '#2e3850', c: '#4c3e36' }, rows: ['...a...', '..bcb..', '.bbcbb.', 'bbbcbbb', '.bbcbb.', '..bcb..', '...c...'] };
}
dcIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
  dcIcons();
  if (typeof unitStatuses === 'function' && !unitStatuses.dc) {
    const base = unitStatuses;
    unitStatuses = function (F, u) {
      const L = base(F, u);
      dcStatuses(F, u, (id, n) => { const G = GLOSS[id]; if (G && typeof glossMet === 'function') glossMet(id); if (G) L.unshift({ id, icon: G.icon, n: n || 0, name: G.name, desc: G.short, unit: G.unit }); });
      return L;
    };
    unitStatuses.dc = true;
  }
});

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the ankle bells: two or three tiny high rings, a little different each step
  dcBell(S, t) { const f = 3400 + Math.random() * 500; S.ring(t, { f, dur: 0.22, gain: 0.03 }); S.ring(t + 0.025, { f: f * 1.26, dur: 0.18, gain: 0.022 }); if (Math.random() < 0.5) S.ring(t + 0.05, { f: f * 1.5, dur: 0.14, gain: 0.016 }); },
  // a steel fan snapped open: a fast ratchet of ribs and a clack, a breath of air
  dcSnap(S, t) { for (let i = 0; i < 6; i++) S.burst(t + i * 0.012, { dur: 0.01, f: 2600 + i * 260, q: 5, gain: 0.05 }); S.burst(t + 0.075, { dur: 0.025, f: 1800, q: 2, gain: 0.12 }); S.swish(t, { dur: 0.16, f0: 600, fp: 1800, f1: 900, q: 1.2, gain: 0.05, peak: 0.4 }); },
  dcShut(S, t) { S.burst(t, { dur: 0.02, f: 2200, q: 3, gain: 0.1 }); S.burst(t + 0.03, { dur: 0.015, f: 1500, q: 3, gain: 0.07 }); },
  // silk in the wind: a soft rushing flutter
  dcSilk(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 900, f1: 1600, q: 0.7, gain: 0.035, attack: 0.12 }); S.scrape(t + 0.05, { dur: 0.35, f0: 700, f1: 1100, q: 1, gain: 0.02, flutter: 18, peak: 0.5 }); },
  dcThrow(S, t) { S.swish(t, { dur: 0.22, f0: 400, fp: 1600, f1: 600, q: 1.3, gain: 0.1, peak: 0.3 }); },
  dcWhirl(S, t, o = {}) { const d = Math.max(0.2, o.dur || 0.5); S.scrape(t, { dur: d, f0: 1300, f1: 900, q: 2, gain: 0.04, flutter: 34, peak: 0.6 }); },
  dcThunk(S, t) { S.thump(t, { f0: 180, f1: 80, dur: 0.1, gain: 0.12 }); S.ring(t, { f: 1900, dur: 0.4, gain: 0.04, bend: 0.97 }); },
  dcWire(S, t, o = {}) { const d = o.dur || 0.4; S.tone(t, d, { type: 'sawtooth', f0: 180, f1: 520, gain: 0.03, attack: d * 0.7 }); S.noise(t, d, { filter: 'highpass', f0: 4000, f1: 7000, gain: 0.025, attack: d * 0.5 }); },
  dcCut(S, t) { S.burst(t, { dur: 0.03, f: 3600, q: 2, gain: 0.08 }); S.noise(t, 0.08, { filter: 'highpass', f0: 3000, f1: 1800, gain: 0.04 }); },
  dcBaton(S, t) { S.thump(t, { f0: 260, f1: 140, dur: 0.06, gain: 0.12 }); S.burst(t, { dur: 0.02, f: 2600, q: 3, gain: 0.08 }); },
  dcLeap(S, t) { S.swish(t, { dur: 0.3, f0: 200, fp: 900, f1: 400, q: 1, gain: 0.08, peak: 0.3 }); },
  dcColumn(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 400, f1: 1400, q: 0.6, gain: 0.12, attack: 0.3 }); },
  dcSlam(S, t) { S.thump(t, { f0: 120, f1: 45, dur: 0.24, gain: 0.26 }); S.noise(t, 0.35, { filter: 'lowpass', f0: 2000, f1: 300, gain: 0.12, attack: 0.005 }); },
  dcGust(S, t) { S.noise(t, 0.35, { filter: 'bandpass', f0: 600, f1: 1300, q: 0.8, gain: 0.05, attack: 0.1 }); },
  // the wind turning: a long rising-then-falling rush
  dcTurnWind(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 400, f1: 1500, q: 0.6, gain: 0.07, attack: 0.4 }); S.tone(t, 0.9, { type: 'sine', f0: 300, f1: 520, gain: 0.015, attack: 0.5 }); },
  dcWhistle(S, t, o = {}) { const d = o.dur || 1; S.tone(t, d, { type: 'sine', f0: 2400, f1: 2900, gain: 0.025, attack: 0.03 }); },
  dcRub(S, t) { for (let i = 0; i < 4; i++) S.scrape(t + i * 0.2, { dur: 0.15, f0: 1800, f1: 2600, q: 2, gain: 0.04, flutter: 60, peak: 0.5 }); },
  dcClapSfx(S, t) { S.burst(t, { dur: 0.04, f: 1400, q: 1, gain: 0.22 }); S.thump(t, { f0: 200, f1: 70, dur: 0.15, gain: 0.18 }); },
  dcNeedleSfx(S, t, o = {}) { S.tone(t, 0.07, { type: 'sine', f0: 3200 + 200 * (o.i || 0), f1: 2400, gain: 0.03, attack: 0.005 }); },
  dcTing(S, t, o = {}) { S.ring(t, { f: 4200 + 180 * (o.i || 0), dur: 0.2, gain: 0.04 }); },
  dcKiteOpen(S, t) { S.noise(t, 0.25, { filter: 'bandpass', f0: 500, f1: 1200, q: 0.8, gain: 0.14, attack: 0.01 }); S.thump(t, { f0: 140, f1: 90, dur: 0.1, gain: 0.08 }); },
  dcWaltzWind(S, t, o = {}) { const d = o.dur || 2; S.noise(t, d, { filter: 'bandpass', f0: 500, f1: 900, q: 0.7, gain: 0.06, attack: 0.3 }); },
  dcDive(S, t) { S.swish(t, { dur: 0.3, f0: 1200, fp: 400, f1: 200, q: 1, gain: 0.12, peak: 0.6 }); },
  dcSkyOpen(S, t) { S.noise(t, 1.6, { filter: 'lowpass', f0: 300, f1: 1200, gain: 0.08, attack: 0.8 }); S.tone(t, 1.6, { type: 'sine', f0: 110, f1: 220, gain: 0.03, attack: 1.0 }); },
  dcSkyBoom(S, t) { S.thump(t, { f0: 90, f1: 30, dur: 0.6, gain: 0.35 }); S.noise(t, 1.0, { filter: 'lowpass', f0: 3000, f1: 200, gain: 0.2, attack: 0.005 }); },
  dcSlapSfx(S, t) { S.burst(t, { dur: 0.03, f: 1800, q: 1.4, gain: 0.14 }); S.swish(t - 0.05, { dur: 0.1, f0: 700, fp: 1800, f1: 900, q: 1, gain: 0.06, peak: 0.5 }); },
  dcKneel(S, t) { S.thump(t, { f0: 150, f1: 70, dur: 0.1, gain: 0.08 }); },
});
