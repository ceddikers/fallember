'use strict';
// THE INK MASTER, her moves' poses and effects, and WET INK on the stage (plan 44, step 2). The rule: js/engine.js
// (WET INK); her moves: js/foes/inkmaster-moves.js; her body: js/foes/inkmaster.js.

// ---------------------------------------------------------------- poses
// new channels: rn (0..1) her legs run, by the distance she has covered; sl: 1, the seal's block is in her far hand, not on
// her hip; sr: the way the block's carved face points (0 toward the party, 90 the floor)
for (const n in IK_POSES) Object.assign(IK_POSES[n], { rn: 0, sl: 0, sr: 90 });
{
  // ---- Broad Stroke. The head let down on the floor before her, then left behind as she runs past it
  ikPoseAdd('bsTip', { ff: 8, fb: -6, drop: 2, lean: 4, tip: 8, gf: 24, rEx: 1, rEy: -21, rHx: 9, rHy: -20, wa: 50, two: 1, tk: -9, lf: 1 });
  ikPoseAdd('bsSet', { ff: 9, fb: -8, drop: 4, lean: 6, tip: -2, gf: 24, rEx: -2, rEy: -19, rHx: 5, rHy: -16, wa: 66, two: 1, tk: -9, lf: 1, face: 2 });
  const R = { drop: 3, lean: 7, tip: 4, gf: 27, rn: 1, lEx: 7, lEy: -19, lHx: 12, lHy: -22, face: 0 };
  ikPoseAdd('bsRun1', Object.assign({ adv: 0.14, rEx: -5, rEy: -19, rHx: -2, rHy: -15, wa: 132 }, R));
  ikPoseAdd('bsRun2', Object.assign({ adv: 0.93, rEx: -9, rEy: -20, rHx: -12, rHy: -16, wa: 161 }, R));
  ikPoseAdd('bsPlant', { adv: 1, ff: 14, fb: -11, drop: 6, lean: 0, tip: 0, gf: 24, rEx: -9, rEy: -18, rHx: -10, rHy: -13, wa: 163, two: 1, tk: -10, lf: 1, face: 2 });
  ikPoseAdd('bsCoil', { adv: 1, ff: 14, fb: -12, drop: 8, lean: -4, tip: -2, gf: 22, rEx: -11, rEy: -17, rHx: -13, rHy: -12, wa: 166, two: 1, tk: -11, lf: 1, face: 2 });
  ikPoseAdd('bsLow', { adv: 1, ff: 14, fb: -11, drop: 7, lean: 3, tip: 8, gf: 14, rEx: -3, rEy: -17, rHx: 4, rHy: -13, wa: 74, two: 1, tk: -10, lf: 1 });
  ikPoseAdd('bsHit', { adv: 1, ff: 14, fb: -9, drop: 4, lean: 6, tip: 2, gf: 20, rEx: 4, rEy: -21, rHx: 12, rHy: -20, wa: -8, two: 1, tk: -9, lf: 1 });
  ikPoseAdd('bsUp', { adv: 1, ff: 13, fb: -8, drop: 1, lean: 2, tip: -8, gf: 20, rEx: 2, rEy: -27, rHx: 10, rHy: -31, wa: -68, two: 1, tk: -9, lf: 1 });
  ikPoseAdd('bsTop', { adv: 1, ff: 12, fb: -8, drop: 0, lean: -4, tip: -16, gf: 19, rEx: -5, rEy: -29, rHx: 1, rHy: -35, wa: -126, two: 1, tk: -9, lf: 1 });
  ikPoseAdd('bsTop2', { adv: 1, ff: 12, fb: -8, drop: 1, lean: -3, tip: -10, gf: 18, rEx: -6, rEy: -27, rHx: -1, rHy: -33, wa: -134, two: 1, tk: -9, lf: 1 });
  ikPoseAdd('bsRest', { adv: 1, ff: 7, fb: -5, lean: -1, tip: 0, gf: 16, rEx: -8, rEy: -22, rHx: -3, rHy: -27, wa: -138 });
  const U = { ff: 2, fb: -2, lean: 0, tip: 0, gf: 14, rEx: -6, rEy: -20, rHx: 0, rHy: -25, wa: -98, lEx: 5, lEy: -20, lHx: 1, lHy: -17 };
  ikPoseAdd('bsTurn0', Object.assign({}, U, { adv: 1, fl: 1 })); ikPoseAdd('bsTurn1', Object.assign({}, U, { adv: 1, fl: 0 }));
  const W = { fl: 0, rn: 1, drop: 1, lean: 2, tip: -2, gf: 16, rEx: -6, rEy: -21, rHx: 0, rHy: -26, wa: -142, lEx: 8, lEy: -20, lHx: 10, lHy: -15 };
  ikPoseAdd('bsWalk0', Object.assign({}, W, { adv: 0.95 })); ikPoseAdd('bsWalk1', Object.assign({}, W, { adv: 0.02 }));
  ikPoseAdd('bsHome0', Object.assign({}, U, { fl: 0 })); ikPoseAdd('bsHome1', Object.assign({}, U, { fl: 1 }));

  // ---- the block: off her hip, wet on the brush, held ready (the stance), raised and looked at, stamped, hung back
  const B = { sl: 1, lf: 1 };
  ikPoseAdd('skHip', { tip: 10, lean: 1, lEx: 9, lEy: -20, lHx: 5, lHy: -14, lf: 1, face: 4 });
  ikPoseAdd('skUp', Object.assign({ tip: 2, lEx: 9, lEy: -22, lHx: 9, lHy: -28, sr: 30, wa: -66, rHx: -7 }, B));
  ikPoseAdd('skDab', Object.assign({ tip: -8, lean: 0, lEx: 8, lEy: -30, lHx: 11, lHy: -36, sr: -90, gf: 9, rEx: -5, rEy: -23, rHx: 0, rHy: -29, wa: -58 }, B));
  ikPoseAdd('skDab2', Object.assign({ tip: -8, lean: 1, lEx: 8, lEy: -31, lHx: 11, lHy: -40, sr: -90, gf: 9, rEx: -5, rEy: -23, rHx: 0, rHy: -29, wa: -58 }, B));
  ikPoseAdd('ikSealUp', Object.assign({ lean: 0, tip: 0, lEx: 9, lEy: -21, lHx: 13, lHy: -26, sr: 0 }, B));
  ikPoseAdd('sgHigh', Object.assign({ ff: 6, fb: -6, lean: -2, tip: -14, lEx: 9, lEy: -30, lHx: 12, lHy: -38, sr: 62 }, B));
  ikPoseAdd('sgLook', Object.assign({ ff: 6, fb: -6, lean: -2, tip: -16, lEx: 9, lEy: -30, lHx: 12, lHy: -38, sr: 62, face: 2 }, B));
  ikPoseAdd('sgTrue', Object.assign({ ff: 6, fb: -6, lean: -2, tip: -8, lEx: 9, lEy: -30, lHx: 12, lHy: -39, sr: 90, face: 2 }, B));
  ikPoseAdd('sgWind', Object.assign({ ff: 5, fb: -9, drop: 2, lean: -5, tip: -4, lEx: 1, lEy: -31, lHx: 5, lHy: -36, sr: -14 }, B));
  ikPoseAdd('sgStamp', Object.assign({ ff: 13, fb: -9, drop: 5, lean: 6, tip: 4, lEx: 13, lEy: -24, lHx: 20, lHy: -27, sr: 0, rEx: -9, rHx: -12, wa: -100 }, B));
  ikPoseAdd('sgStampF', Object.assign({ ff: 13, fb: -9, drop: 4, lean: 4, tip: 0, lEx: 12, lEy: -24, lHx: 18, lHy: -27, sr: 0, rEx: -9, rHx: -11, wa: -97 }, B));
  ikPoseAdd('sgPull', Object.assign({ ff: 13, fb: -9, drop: 3, lean: 1, tip: -2, lEx: 11, lEy: -23, lHx: 14, lHy: -29, sr: -6, rEx: -9, rHx: -11, wa: -95 }, B));
  ikPoseAdd('sgLook2', Object.assign({ tip: -6, lean: 2, lEx: 9, lEy: -22, lHx: 13, lHy: -26, sr: 0 }, B));          // (nothing there: she looks the party over,
  ikPoseAdd('sgLook3', Object.assign({ tip: 12, lean: 0, lEx: 9, lEy: -22, lHx: 11, lHy: -27, sr: 180, face: 4 }, B));          // then at the block, as if it were to blame)
  ikPoseAdd('sgHang', Object.assign({ tip: 10, lean: 1, lEx: 9, lEy: -20, lHx: 5, lHy: -15, sr: 90, face: 4 }, B));
  ikPoseAdd('sgHang2', { tip: 8, lean: 1, lEx: 9, lEy: -20, lHx: 5, lHy: -14, lf: 1, face: 4 });
}

// ---------------------------------------------------------------- running
// Her feet by the ground covered (d pixels): each is down for 18 px of every 58, right where it was put, then comes up
// behind her and reaches through; between steps both are off the floor
const IK_STEP = 58;
function ikRun(p, d, w) {
  const foot = k => { const c = k - Math.floor(k), n = 18 / IK_STEP; if (c < n) return { x: 9 - IK_STEP * c, up: 0 }; const u = (c - n) / (1 - n); return { x: -9 + 18 * smooth(u) - 5 * Math.sin(Math.PI * Math.min(1, u * 1.6)), up: 8 * Math.sin(Math.PI * Math.pow(u, 0.75)) }; };
  const a = foot(d / IK_STEP), b = foot(d / IK_STEP + 0.5), c = (d / IK_STEP * 2) % 1;
  p.ff += (a.x + 2 - p.ff) * w; p.fb += (b.x - p.fb) * w; p.ffy += a.up * w; p.fby += b.up * w; p.drop += 1.6 * Math.cos(c * TAU) * w;
}
{
  // (js/view.js asks every frame) over whatever the pose is: her legs at a run, the wet line off the brush's tip, and the
  // block coming off her hip as she takes the stance
  const st0 = ART.inkmaster.state;
  ART.inkmaster.stride = 30;          // (she has her own steps: no puff for every pose on the way over)
  ART.inkmaster.state = function (v, p, t, a) {
    st0(v, p, t, a);
    const dir = View.dirOf(v.u), d = Math.abs(v.x - v.u.x);
    if (p.rn > 0.02 && typeof ANIM59 !== 'undefined' && ANIM59 && a && a.id === 'ikBroad' && p.adv > 0.5 && p.rn < 0.999 && p.fl > 0.5) {
      // (plan 61) Broad Stroke's plant: the run fading out used to slide both feet from where the run had them to the
      // stance (the front one 6 px along the floor). Now each foot is lifted out of its stride and put down once, on the
      // mark it keeps for the whole swing (held there while the hips are still arriving): the front foot first, so it
      // can take her, then the back one.
      const along = d, P = IK_POSES.bsPlant, s = v.flip ? -1 : 1, x1 = View.strikeAt(a).x + View.hipsOf(v, P), mark = c => P[c] + (x1 - v.x) * s;
      const foot = k => { const c = k - Math.floor(k), n = 18 / IK_STEP; if (c < n) return { x: 9 - IK_STEP * c, up: 0 }; const u = (c - n) / (1 - n); return { x: -9 + 18 * smooth(u) - 5 * Math.sin(Math.PI * Math.min(1, u * 1.6)), up: 8 * Math.sin(Math.PI * Math.pow(u, 0.75)) }; };
      const A = foot(along / IK_STEP), B = foot(along / IK_STEP + 0.5), gone = 1 - p.rn;
      const put = (c, cy, q, w) => { const on = smooth(clamp(w, 0, 1)), d0 = Math.abs(mark(c) - q.x); p[c] = lerp(q.x, mark(c), on); p[cy] = q.up * (1 - on) + Math.sin(Math.PI * on) * Math.min(4, 1 + 0.3 * d0); };
      put('ff', 'ffy', { x: A.x + 2, up: A.up }, gone * 1.8); put('fb', 'fby', B, (gone - 0.25) * 1.6);
      p.drop += 1.6 * Math.cos((along / IK_STEP * 2) % 1 * TAU) * p.rn;
      if (gone * 1.8 >= 1 && v.ikPlantA !== a) { v.ikPlantA = a; Sfx.play('ikStep'); Fx.dust({ x: v.x + dir * 12, y: v.y, dir: -dir, n: 3, t0: t }); }          // (the front foot down)
      v.ikStepN = null;
    } else if (p.rn > 0.02) {
      const along = p.fl > 0.5 ? d : 400 - d; ikRun(p, along, clamp(p.rn, 0, 1));
      const n = Math.floor(along / IK_STEP * 2);
      if (v.ikStepN != null && n !== v.ikStepN && p.rn > 0.6) { Sfx.play('ikStep'); Fx.dust({ x: v.x + (p.fl > 0.5 ? dir : -dir) * 8, y: v.y, dir: p.fl > 0.5 ? -dir : dir, n: 2, t0: t }); }
      v.ikStepN = n;
    } else v.ikStepN = null;
    // the wet line on the floor: laid wherever the tip is down
    if (a && a.id === 'ikBroad') {
      const q = ikAt(v, ikTip(p)), L = a.blows[0].L, down = q.y > v.y - 3.5 && t < L;
      if (down && v.ikTrailA !== a) {
        v.ikTrailA = a; v.ikTrail = Fx.kind('ikTrail', { red: a.blows[0].def.red, x0: q.x, x1: q.x, y: v.u.y + 1, t0: t, life: 9, dry: 4.5, floor: true });
        Fx.kind('ikBlot', { red: a.blows[0].def.red, x: q.x, y: v.y + 1, r: 6.5, t0: t, life: 7, floor: true }); Sfx.play('ikSplat'); Sfx.play('ikDrag', 0.1);
      } else if (down && v.ikTrail && v.ikTrailA === a) { v.ikTrail.x1 = dir < 0 ? Math.min(v.ikTrail.x1, q.x) : Math.max(v.ikTrail.x1, q.x); v.ikTrail.y1 = v.y + 1; }
    }
    // the block off her hip: down to it, up with it, two dabs on the brush's wet hair, and it is held ready
    const up = v.u.stance === 'ikSealUp';
    if (!up) v.ikSealT = null;
    else if (v.ikSealT == null && !a) { v.ikSealT = t; v.ikDabs = 0; }
    if (up && !a && !v.u.down && !(v.react && t >= v.react.t0)) {
      const s = t - v.ikSealT;
      if (s < 1.75) {
        const P = IK_POSES, K = [[0.3, 'skHip'], [0.4, 'skHip'], [0.7, 'skUp'], [0.95, 'skDab'], [1.08, 'skDab2'], [1.2, 'skDab'], [1.32, 'skDab2'], [1.42, 'skDab']], q = Math.floor(s * 30) / 30;
        let o = null; if (q >= 1.42) o = P.skDab; else if (q < 0.3) o = P.skHip; else for (let i = 1; i < K.length; i++) if (q < K[i][0]) { o = poseMix(P[K[i - 1][1]], P[K[i][1]], smooth((q - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); break; }
        const w = smooth(clamp(q / 0.3, 0, 1)) * (1 - smooth(clamp((q - 1.42) / 0.33, 0, 1)));
        for (const c in o) if (c !== 'adv' && c !== 'fl' && c !== 'ff' && c !== 'fb' && c !== 'face' && c !== 'lf' && c !== 'sl' && c in p) p[c] += (o[c] - p[c]) * w;
        p.lf = 1; p.sl = q < 0.38 ? 0 : 1; if (w > 0.5) p.face = o.face > 2 ? 4 : 0;
        for (const [i, at] of [[0, 0.38], [1, 1.08], [2, 1.32]]) if (v.ikDabs === i && s >= at) {
          v.ikDabs++; Sfx.play(i ? 'ikDab' : 'ikTap');
          if (i) { const G = ikRig(p), h = ikAt(v, castAt(G.grip, p.wa)(G.f + 8)); Fx.kind('ikDip', { x: h.x, y: h.y, t0: t, life: 0.4 }); }
        }
      }
    }
  };
}
// the block in her hand, seen from the side: a hand's width of red stone, its carved face pale at the end of it, still wet
function ikBlock(h, ang, R) {
  const at = castAt(h, ang);
  prPart(); prPoly([at(-1.5, -3), at(6, -3), at(6, 3), at(-1.5, 3)], R.seal, 0.4);
  prLine(at(-1.4, -2.6), at(5.6, -2.6), R.seal.h, true); prLine(at(-1, 2.4), at(5, 2.4), R.seal.d, true);
  prPart(); prNoRim(); prCap(at(6.6, -2.6), at(6.6, 2.6), 0.7, 0.7, R.paper); prDot(at(6.8, -1), R.seal.l); prDot(at(6.8, 1.2), R.seal.l);
}

// ---------------------------------------------------------------- a stroke of wet ink
// Three shapes, one for each place by a fighter, as a list of pixels: where it is on the stroke (k, 0 where the brush came
// down, 1 where it left), and its tone. Pressed thick at the start, streaky and dry at the end.
const IK_RED = { d: '#3a0604', m: '#8a140c', l: '#c8281a', h: '#ff7a58', s: '#ffd8c4' };
const IK_MARKS = [
  { at: [21, -33], P: [[-9, 7], [2, 8], [9, -9]] },
  { at: [-19, -21], P: [[-8, -6], [8, -9], [2, 9]] },
  { at: [23, -11], P: [[-9, -5], [-1, -5], [9, 6]] },
];
const ikMarks = {};
function ikMark(slot) {
  if (ikMarks[slot]) return ikMarks[slot];
  const [A, B, C] = IK_MARKS[slot].P, M = new Map(), key = (x, y) => x + ',' + y;
  for (let j = 0; j <= 160; j++) {
    const k = j / 160, x = (1 - k) * (1 - k) * A[0] + 2 * k * (1 - k) * B[0] + k * k * C[0], y = (1 - k) * (1 - k) * A[1] + 2 * k * (1 - k) * B[1] + k * k * C[1];
    const dx = 2 * (1 - k) * (B[0] - A[0]) + 2 * k * (C[0] - B[0]), dy = 2 * (1 - k) * (B[1] - A[1]) + 2 * k * (C[1] - B[1]), L = Math.hypot(dx, dy) || 1;
    const w = 3.1 * (IK_MARKS[slot].w || 1) * (0.72 + 0.28 * Math.cos(k * 9)) * (1 - 0.55 * k * k) * Math.min(1, 0.55 + k * 5);
    for (let b = -w; b <= w; b += 0.5) {
      const s = Math.round(b * 1.4) + 9; if (k > 0.5 && hash2(s, slot, 901) < (k - 0.5) * 1.75) continue;          // (whole hairs' lines run dry)
      const X = Math.round(x - dy / L * b), Y = Math.round(y + dx / L * b); if (!M.has(key(X, Y))) M.set(key(X, Y), { x: X, y: Y, k, s });
    }
  }
  const px = [...M.values()];
  for (const q of px) { const top = !M.has(key(q.x, q.y - 1)), under = !M.has(key(q.x, q.y + 1)); q.c = top ? (hash2(q.x, slot, 903) < 0.8 ? 'h' : 'l') : under ? 'd' : hash2(q.s, slot, 902) < 0.3 ? 'l' : hash2(q.s, slot, 904) < 0.5 ? 'm' : 'd'; if (top && q.k > 0.1 && q.k < 0.45 && hash2(q.x, slot, 905) < 0.45) q.c = 's'; }
  // where it drips from: the lowest pixels of three columns of the wet half
  const low = {}; for (const q of px) if (q.k < 0.6 && (low[q.x] == null || q.y > low[q.x])) low[q.x] = q.y;
  const cols = Object.keys(low).map(Number).sort((a, b) => hash2(a, slot, 906) - hash2(b, slot, 906)), drips = [];
  for (const x of cols) if (drips.length < 3 && drips.every(d => Math.abs(d.x - x) > 3)) drips.push({ x, y: low[x] });
  return (ikMarks[slot] = { px, drips });
}
// where a stroke hangs: by the place its fighter stands (it doesn't go with them when they strike), or with them as they run
// on or off for a swap. null: they aren't on the stage
function inkAt(V, u, s) {
  const v = V.vis.find(q => q && q.u === u); if (!v) return null;
  const M = IK_MARKS[s.slot]; return { x: Math.round((v.run || v.runner ? v.x : u.x) + M.at[0]), y: Math.round(u.y + M.at[1]) };
}
// the seal's carving: lines of no real writing
const IK_CARVE = ['###########', '#.........#', '#.#.###.#.#', '#.#..#..#.#', '#.#######.#', '#....#....#', '#.##.#.##.#', '#.#..#..#.#', '#.#.###.#.#', '#.........#', '###########'];
function ikSquare(q, x, y, z, a, hot) {
  for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) {
    const on = IK_CARVE[j][i] === '#', X = x + (i - 5.5) * z, Y = y + (j - 5.5) * z;
    if (on) ikPx(q, X, Y, hot > 0.6 ? '#ffd0b0' : hot > 0.2 ? '#ff6a40' : '#d8341c', a, Math.ceil(z), Math.ceil(z)); else ikPx(q, X, Y, '#5a0c08', a * 0.55, Math.ceil(z), Math.ceil(z));
  }
  q.globalAlpha = 1;
}
// (js/view.js drawFx) every stroke on the stage
function inkDraw(q, t, V) {
  const F = V.F; if (!F || !V.vis.some(v => v && v.u.ink && v.u.ink.length)) return;
  const a = F.act && F.act.move.seal ? F.act : null, ready = F.units.some(u => u.side === 'enemy' && u.stance === 'ikSealUp' && !u.down), stamp = a ? a.stampT || a.t0 + IK_STAMP : 0;
  for (const v of V.vis) {
    if (!v || !v.u.ink) continue;
    for (const s of v.u.ink) {
      const c = inkAt(V, v.u, s); if (!c) continue;
      const M = ikMark(s.slot), C = s.red ? IK_RED : IK_WET, born = t - s.at, show = clamp(born / 0.2, 0, 1), b = a && a.blows.find(w => w.stroke === s), left = b ? b.L - t : 9;
      if (b && left <= 0) continue;          // (it has gone off: its burst is drawn instead)
      let x = c.x, y = c.y + Math.round(Math.sin(t * 1.1 + s.slot * 2 + v.u.id)) * 0.5;
      if (a && b && t >= stamp) { const k = t - stamp, fl = Math.max(0, 1 - k / 0.22), go = left < 0.34 ? 1 - left / 0.34 : 0; ikSquare(q, x, y, 2, 0.95 * fl + 0.34 * (1 - fl) + 0.5 * go, Math.max(fl, go)); }
      // about to go off: it draws itself up and shakes
      const go = b && left < 0.34 ? 1 - left / 0.34 : 0, z = 1 - 0.16 * Math.sin(Math.min(1, go * 1.3) * Math.PI) + 0.3 * Math.max(0, go - 0.75) * 4;
      if (go) { x += Math.round((hash2(Math.floor(t * 30), s.slot, 911) - 0.5) * 3 * go); y += Math.round((hash2(Math.floor(t * 30), s.slot, 912) - 0.5) * 3 * go); }
      const gl = ready && !a ? ((t * 0.8 + s.slot * 0.21) % 1) * 2.2 : -1;          // (her block is out: a shine runs along every stroke)
      // (step 4, Second Coat) painted over: the red goes on as the brush does, wider than the black under it, which shows as its edge.
      // If it doesn't take (dodged), the red runs off again
      const ca = F.act && F.act.id === 'ikCoat' && F.act.coat === s ? F.act : null, cs = ca ? t - ca.blows[0].L : s.coat ? 9 : -9, on = cs < IK_SLAP[0] ? 0 : clamp((cs - IK_SLAP[0]) / (IK_SLAP[1] - IK_SLAP[0]), 0, 1) * (ca && !s.coat ? 1 - smooth(clamp((cs - 0.2) / 0.3, 0, 1)) : 1);
      if (on > 0) { for (const p of M.px) if (p.k <= on) ikPx(q, x + p.x * z - 1, y + p.y * z - 1, IK_WET.d, 1, 3, 3); for (const p of M.px) if (p.k <= on) ikPx(q, x + p.x * z, y + p.y * z, go > 0.7 && p.c !== 'd' ? '#fff0d8' : p.k > on - 0.14 && on < 1 ? IK_RED.s : p.c === 'd' ? IK_RED.m : p.c === 's' ? IK_RED.s : p.c === 'h' ? IK_RED.h : IK_RED.l); }
      for (const p of M.px) {
        if (p.k > show || p.k <= on) continue;
        const wet = show < 1 && p.k > show - 0.14, lit = Math.abs(p.k - gl) < 0.1;
        ikPx(q, x + p.x * z, y + p.y * z, go > 0.7 && p.c !== 'd' ? IK_RED.h : wet || lit ? C.s : C[p.c], 1, z > 1.02 ? 2 : 1, z > 1.02 ? 2 : 1);
      }
      if (show >= 1 && !go) for (const [i, d] of M.drips.entries()) {          // slow drips: each grows, lets go and falls
        const ph = ((born - 0.2) * (0.3 + 0.08 * i) + 0.13 * i) % 1, n = ph < 0.72 ? Math.round(1 + 5 * ph / 0.72) : 0;
        if (born < 0.3 + i * 0.2) continue;
        for (let j = 1; j <= n; j++) ikPx(q, x + d.x, y + d.y + j, j === n ? C.h : C.m);
        if (!n) { const k = (ph - 0.72) / 0.28, Y = d.y + 6 + 30 * k * k; if (c.y + Y < v.u.y) { ikPx(q, x + d.x, y + Y, C.m); ikPx(q, x + d.x, y + Y + 1, C.h); } }
      }
    }
  }
  q.globalAlpha = 1;
}
// (js/view.js View.on) strokes left and taken away
function inkOn(V, e) {
  if (e.type === 'ink') {
    const c = inkAt(V, e.unit, e.stroke); if (!c) return;
    Sfx.play('ikPaint', 0.02);
    Fx.kind('ikFling', { x0: c.x, y0: c.y, x1: c.x + 8, y1: e.unit.y + 1, dir: 1, n: 5, t0: e.t + 0.1, life: 0.5 });
  } else if (e.type === 'inkOff') {
    if (e.how === 'burst') return;          // (drawn on the beat, by the move itself)
    const seal = V.F.act && V.F.act.move.seal; let n = 0;
    for (const s of e.strokes) {
      const c = inkAt(V, e.unit, s); if (!c) continue; n++;
      const o = { slot: s.slot, red: s.red, x: c.x, y: c.y, fy: e.unit.y + 1, t0: e.t };
      if (e.how === 'wash') Fx.kind('ikWash', Object.assign(o, { life: 1.3 }));
      else if (e.how === 'cut') { if (seal) continue; Fx.kind('ikHalves', Object.assign(o, { t0: e.t + 0.06, life: 0.7 })); }
      else Fx.kind('ikFallOff', Object.assign(o, { life: 1.6 }));
    }
    if (n && !(V.inkSfx && V.inkSfx.how === e.how && Math.abs(V.inkSfx.t - e.t) < 0.05)) { V.inkSfx = { how: e.how, t: e.t }; Sfx.play(e.how === 'wash' ? 'ikWashed' : e.how === 'cut' ? (seal ? 'ikDrip' : 'ikCutOff') : 'ikSplat', e.how === 'cut' ? 0.05 : 0.1); }
  } else if (e.type === 'inkCoat') {
    const c = inkAt(V, e.unit, e.stroke); if (c) Fx.kind('ikFling', { x0: c.x, y0: c.y, x1: c.x - 14, y1: e.unit.y + 1, dir: -1, n: 7, red: true, t0: e.t + 0.04, life: 0.5 });
  } else if (e.type === 'inkSealUp') Sfx.play('ikCloth');
  else if (e.type === 'inkBench') { const M = V.inkBench && e.t - V.inkBench.t < 0.1 ? V.inkBench : (V.inkBench = { t: e.t, L: [] }); M.L.push((e.unit.name || KITS[e.unit.kind].name) + ' ' + e.dmg); }
}
// (js/main.js) the Seal reaches the bench too: who it hurt there and for how much, at the edge they left by
function inkBenchDraw(V, t) {
  const M = V.inkBench; if (!M || t < M.t || t > M.t + 2.4) return;
  const k = smooth(clamp((t - M.t) / 0.15, 0, 1)) * (1 - smooth(clamp((t - M.t - 2.1) / 0.3, 0, 1))), x = 10 - Math.round(20 * (1 - k)); if (k < 0.1) return;
  uiText('On the bench', x, 150, { color: HY.dim, edge: 'line' }); M.L.forEach((s, i) => uiText(s, x, 162 + i * 11, { color: '#ff9a9a', edge: 'line' }));
}

// ---------------------------------------------------------------- effects
const ikMarkPut = (q, e, p, dx, dy, a, col) => ikPx(q, e.x + p.x + dx, e.y + p.y + dy, col || (e.red ? IK_RED : IK_WET)[p.c], a);
// washed off: the water takes it from the top, and it runs down in streaks, black, then gray-blue, then gone
FX_KINDS.ikWash = function (q, e, u, dt) {
  for (const p of ikMark(e.slot).px) {
    const s = dt - 0.16 - (p.y + 12) * 0.012 - 0.1 * hash2(p.x, e.slot, 921); if (s < 0) { ikMarkPut(q, e, p, 0, 0, 1, s > -0.06 ? '#e8fbff' : null); continue; }
    const v = 18 + 46 * hash2(p.x, e.slot, 922), dy = v * s + 60 * s * s, a = 1 - s / 0.75; if (a <= 0 || e.y + p.y + dy > e.fy) continue;
    ikMarkPut(q, e, p, 0, dy, a, s > 0.3 ? '#8ccdf0' : s > 0.14 ? '#5a86b8' : null);
  }
  for (let i = 0; i < 8; i++) { const k = dt - 0.2 - 0.05 * i; if (k < 0 || k > 0.5) continue; const x = e.x + (hash2(i, e.seed, 923) - 0.5) * 18, y = e.y - 8 + 70 * k * k + 14 * k; ikPx(q, x, y, '#bfeaff', 1 - k * 1.8, 1, 2); }
  q.globalAlpha = 1;
};
// cut by a perfect block: a white line through the middle of it, and its two halves slide apart and drop
FX_KINDS.ikHalves = function (q, e, u, dt) {
  for (const p of ikMark(e.slot).px) { const up = p.y * 0.85 + p.x * 0.5 < 0, s = Math.max(0, dt - 0.07), k = easeOut(clamp(s / 0.2, 0, 1)); ikMarkPut(q, e, p, (up ? -1 : 1) * 5 * k * 0.8, (up ? -3 * k : 3 * k) + 110 * s * s, 1 - clamp((s - 0.3) / 0.3, 0, 1)); }
  if (dt < 0.16) for (let j = -15; j <= 15; j++) { const k = dt / 0.16; if (Math.abs(j) / 15 > 1 - k * 0.6) continue; ikPx(q, e.x + j * 0.86, e.y - j * 0.5 * 0.9, k < 0.6 ? '#ffffff' : '#a8c8ff', 1 - k * 0.5); }
  q.globalAlpha = 1;
};
// dropped (she is dazed, or the one it hung by has fallen): it just falls off the air, and is a blot on the floor
FX_KINDS.ikFallOff = function (q, e, u, dt) {
  const s = Math.max(0, dt - 0.08 - 0.05 * e.slot), dy = 230 * s * s, H = e.fy - e.y - 4;
  if (dy < H) { for (const p of ikMark(e.slot).px) ikMarkPut(q, e, p, dt < 0.1 ? Math.floor(dt * 60) % 2 : 0, dy, 1); }
  else if (!e.hit) { e.hit = true; Fx.kind('ikBlot', { x: e.x, y: e.fy, r: 6, t0: e.t0 + dt, life: 3.2, floor: true }); Sfx.play('ikSplat'); }
  q.globalAlpha = 1;
};
// a stroke going off: the red square behind it breaks in four, and the ink bursts out, hardest at the one it hung by (tx, ty)
FX_KINDS.ikBoom = function (q, e, u, dt) {
  const k = clamp(dt / 0.3, 0, 1), o = easeOut(k), R0 = 9 * easeOut(clamp(dt / 0.07, 0, 1)) * (1 - smooth(clamp((dt - 0.08) / 0.16, 0, 1)));
  if (R0 > 0.5) for (let y = -R0; y <= R0; y++) for (let x = -R0 * 1.2; x <= R0 * 1.2; x++) { const d = Math.hypot(x / 1.2, y); if (d < R0 * (0.8 + 0.3 * hash2(Math.round(Math.atan2(y, x) * 3), e.seed, 937))) ikPx(q, e.x + x, e.y + y, y < -R0 * 0.5 && d > R0 * 0.6 ? (e.red ? IK_RED.h : IK_WET.h) : e.red ? IK_RED.d : IK_WET.d); }
  if (dt < 0.42) for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) {
    if (IK_CARVE[j][i] !== '#') continue; const sx = i < 5.5 ? -1 : 1, sy = j < 5.5 ? -1 : 1;
    ikPx(q, e.x + (i - 5.5) * 2 + sx * 15 * o, e.y + (j - 5.5) * 2 + sy * 11 * o + 60 * dt * dt, dt < 0.05 ? '#fff0d8' : dt < 0.12 ? '#ff8a58' : '#d8341c', 1 - clamp((dt - 0.16) / 0.26, 0, 1), 2, 2);
  }
  // the burst: ragged arms of ink thrown out of the middle, longer toward them
  const an0 = Math.atan2(e.ty - e.y, e.tx - e.x), n = 15, r = 24 * easeOut(clamp(dt / 0.12, 0, 1)), gone = clamp((dt - 0.1) / 0.26, 0, 1);
  if (dt < 0.36) for (let i = 0; i < n; i++) {
    const an = (i + 0.6 * hash2(i, e.seed, 931)) / n * TAU, near = Math.max(0, Math.cos(an - an0)), L = r * (0.45 + 0.4 * hash2(i, e.seed, 932) + 0.75 * near);
    const T = e.red ? IK_RED : IK_WET, W0 = 3.4 + 1.8 * hash2(i, e.seed, 936);
    for (let d = L * gone; d < L; d += 0.6) {          // (an arm: fat at the root, drawn thin, a bead at its end; lit only along its upper side)
      const w = Math.max(0.6, W0 * Math.pow(1 - d / L, 0.8)) + (d > L - 3.4 ? 1.1 : 0);
      for (let b = -w; b <= w; b += 0.6) { const X = Math.cos(an) * d - Math.sin(an) * b, Y = Math.sin(an) * d * 0.9 + Math.cos(an) * b, up = -Math.cos(an) * b / Math.max(1, w); ikPx(q, e.x + X, e.y + Y, up > 0.72 && d > L * 0.45 && hash2(Math.round(d / 2), i, e.seed) < 0.6 ? T.h : up > 0.4 ? T.l : T.d); }
    }
  }
  for (let i = 0; i < 16; i++) {
    const an = an0 + (hash2(i, e.seed, 933) - 0.5) * 3.6, v = 70 + 130 * hash2(i, e.seed, 934), s = dt - 0.03, x = e.x + Math.cos(an) * v * s, y = e.y + Math.sin(an) * v * s * 0.8 - 30 * s + 210 * s * s;
    if (s < 0 || s > 0.6 || y > e.fy) continue; ikBlob(q, x, y, hash2(i, e.seed, 935) < 0.3 ? 1 : 0, Math.cos(an) * v, Math.sin(an) * v * 0.8 - 30 + 420 * s);
  }
  q.globalAlpha = 1;
};
// the block stamped on the air: its mark comes off the block, huge and red, and thins away
FX_KINDS.ikStampA = function (q, e, u, dt) {
  const z = 1 + 3.4 * easeOut(clamp(dt / 0.22, 0, 1)), a = 1 - smooth(clamp((dt - 0.08) / 0.44, 0, 1)); ikSquare(q, e.x + e.dir * 16 * easeOut(clamp(dt / 0.3, 0, 1)), e.y, z, a * 0.9, dt < 0.08 ? 1 : 0.3);
  if (dt < 0.2) for (let i = 0; i < 12; i++) { const an = i / 12 * TAU, r = 8 + 150 * dt; for (let j = 0; j < 5; j++) ikPx(q, e.x + Math.cos(an) * (r + j * 2), e.y + Math.sin(an) * (r + j * 2), '#ff8a58', 1 - dt / 0.2); }
  q.globalAlpha = 1;
};
// the line the brush leaves along the floor from x0 to x1: wet and black, its edges ragged, streaks showing the stone where
// the hair skipped, a shine along the far edge while it is wet; it dries from where it began
FX_KINDS.ikTrail = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const d = Math.sign(e.x1 - e.x0) || 1, n = Math.abs(e.x1 - e.x0), y1 = e.y1 == null ? e.y : e.y1, go = smooth(clamp((dt - e.dry) / (e.life - e.dry), 0, 1));
  for (let i = 0; i <= n; i++) {
    const k = i / Math.max(1, n), x = e.x0 + d * i, y = lerp(e.y, y1, k) + Math.sin(i * 0.07 + e.seed) * 0.8, w = 2 + 0.9 * Math.sin(i * 0.11 + 1) + (hash2(i >> 1, e.seed, 941) < 0.3 ? 1 : 0);
    if (go && hash2(i >> 2, e.seed, 942) < go * 1.2 - k * 0.2) continue;
    for (let b = -Math.round(w); b <= Math.round(w * 0.8); b++) { if (hash2(b, i >> 4, e.seed) < 0.16) continue; ikPx(q, x, y + b, b === -Math.round(w) ? (dt < 3 && hash2(i >> 1, 5, e.seed) < 0.7 ? _W.h : _W.l) : hash2(b, i >> 3, e.seed + 2) < 0.2 ? _W.l : _W.d, 0.95 * (1 - go * 0.5)); }
  }
  q.globalAlpha = 1;
};
// the fan off the top of the swing: ink thrown up and over, hanging, and coming down as rain in front of her
FX_KINDS.ikFan = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  for (let i = 0; i < 26; i++) {
    const s = dt - 0.05 * hash2(i, e.seed, 951); if (s < 0) continue;
    const k = hash2(i, e.seed, 952), vx = e.dir * (-34 + 150 * k), vy = -150 - 90 * hash2(i, e.seed, 953) + 50 * Math.abs(k - 0.4), x = e.x + vx * s, y = e.y + vy * s + 250 * s * s, fy = e.fy + (hash2(i, e.seed, 954) - 0.5) * 12;
    if (y < fy) ikBlob(q, x, y, hash2(i, e.seed, 955) < 0.22 ? 2 : hash2(i, e.seed, 955) < 0.6 ? 1 : 0, vx, vy + 500 * s, _W);
    else { const T = (-vy + Math.sqrt(vy * vy + 1000 * (fy - e.y))) / 500, c = (s - T) / 1.1; if (c < 1) { const X = e.x + vx * T; ikPx(q, X - 1, fy, _W.d, 1 - c, 3); ikPx(q, X, fy - 1, _W.h, 0.8 - c * 2); if (c < 0.12) for (const g of [-1, 1]) ikPx(q, X + g * (1 + c * 24), fy - 2 - c * 20, _W.l); } }
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- her moves' own effects (View.update)
const IK_STAMP = 2.0;          // (s into the Seal that the block comes down on the air)
function ikStampFx(V, a, t, due, dir, t1) {
  if (!due('stamp', t1)) return;
  const h = { x: a.actor.x + dir * 28, y: a.actor.y - 27 };
  Fx.kind('ikStampA', { x: h.x, y: h.y, dir, t0: t1, life: 0.55 }); Sfx.play('ikStamp', Math.max(0, t1 - t));
  V.lights.push({ x: h.x, y: h.y, r: 60, col: [255, 90, 50], a: 0.4, t0: t1, life: 0.3 }); V.shake = { t0: t1, amp: 5, dir, len: 0.25 };
}
ART.inkmaster.actFx = function (V, a, t, due, dir) {
  if (a.id === 'ikBroad') {
    const L = a.blows[0].L, S = V.strikeAt(a);
    if (due('swipe', L - 0.06)) {
      Fx.kind('ikSwipe', { x: S.x + dir * 9, y: S.y - 22, r0: 15, r1: 43, a0: 108, a1: -128, dir, fy: S.y + 1, T: 0.2, t0: L - 0.06, life: 0.5 });
      Sfx.play('ikSwish', Math.max(0, L - 0.06 - t));
    }
    if (due('fan', L + 0.09)) { Fx.kind('ikFan', { x: S.x + dir * 16, y: S.y - 56, fy: S.y + 2, dir, t0: L + 0.09, life: 2.4 }); for (const s of [0.55, 0.66, 0.74, 0.9]) Sfx.play('ikDrip', s); }
  }
  if (a.move.seal) {
    const t1 = a.stampT || a.t0 + IK_STAMP;
    if (!a.stampT && due('look', a.t0 + 1.2)) Sfx.play('ikTap', Math.max(0, a.t0 + 1.2 - t));
    ikStampFx(V, a, t, due, dir, t1);
    for (const b of a.blows) if (b.stroke && due('lit' + b.stroke.id, t1)) { const c = inkAt(V, b.tgt, b.stroke); if (c) V.lights.push({ x: c.x, y: c.y, r: 24, col: [255, 80, 40], a: 0.3, t0: t1, life: 0.3 }); }
    for (const b of a.blows) {
      if (!b.stroke || !due('boom' + b.stroke.id, b.L)) continue;
      const c = inkAt(V, b.tgt, b.stroke); if (!c) continue;
      Fx.kind('ikBoom', { x: c.x, y: c.y, tx: b.tgt.x, ty: b.tgt.y - 22, fy: b.tgt.y + 1, red: b.stroke.red, t0: b.L, life: 0.65 });
      Fx.kind('ikBlot', { x: b.tgt.x + (hash2(b.stroke.id, 3, 961) - 0.5) * 16, y: b.tgt.y + 1, r: 5, t0: b.L + 0.22, life: 3, floor: true });
      V.lights.push({ x: c.x, y: c.y, r: 34, col: [255, 110, 60], a: 0.35, t0: b.L, life: 0.16 }); Sfx.play('ikBoom', Math.max(0, b.L - t));
    }
  }
};

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  ikDrag(S, t) { S.scrape(t, { dur: 1.0, f0: 500, f1: 1100, q: 0.7, gain: 0.07, flutter: 11, peak: 0.6 }); },
  ikSwing(S, t) { S.swish(t, { dur: 0.3, f0: 160, fp: 900, f1: 300, q: 1, gain: 0.24, peak: 0.7, pan: 0.3 }); },
  ikDab(S, t) { S.burst(t, { dur: 0.04, f: 420, f1: 200, type: 'lowpass', gain: 0.286 }); S.drop(t + 0.02, 520, 0.055); },
  ikStamp(S, t) { S.thump(t, { f0: 150, f1: 42, dur: 0.34, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 1500, f1: 500, type: 'lowpass', gain: 0.24 }); S.tone(t + 0.01, 0.8, { type: 'triangle', f0: 196, f1: 194, gain: 0.09, attack: 0.004 }); },
  ikHiss(S, t) { S.scrape(t, { dur: 0.32, f0: 900, f1: 3600, q: 1.2, gain: 0.125, flutter: 40, peak: 0.95 }); },
  ikBoom(S, t) { S.thump(t, { f0: 190, f1: 60, dur: 0.16, gain: 0.3 }); S.burst(t, { dur: 0.1, f: 1300, f1: 260, type: 'lowpass', gain: 0.24 }); for (let i = 0; i < 3; i++) S.drop(t + 0.05 + i * 0.05, 380 + i * 130, 0.03); },
  ikWashed(S, t) { S.burst(t, { dur: 0.5, f: 1800, f1: 500, type: 'lowpass', gain: 0.14 }); for (let i = 0; i < 6; i++) S.drop(t + i * 0.07, 520 + 90 * (i % 3), 0.049); },
  ikCutOff(S, t) { S.burst(t, { dur: 0.04, f: 3200, q: 2, gain: 0.264 }); S.drop(t + 0.16, 420, 0.088); S.drop(t + 0.24, 360, 0.066); },
});
