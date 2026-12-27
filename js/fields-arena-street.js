'use strict';
// THE STREET AT NIGHT (docs/plan/88-arena-salt-glass-last.md 4.3), where the One Who Fell is met: our own street, dark and empty, all the doors shut, the moon low behind the roofs and four lamps lit.
// Five houses, left to right: the Archive (a tower of dark stone), the Storehouse (a barn), the Hearth (the inn), the Forge and the Tannery (js/street-lit.js has them by day). Painted with that file's own set pieces and lights.
//
// The street is painted once with no lamps burning, and what every light would add to it is worked out from the same surfaces (glow): so a lamp can go out and a door can come open while you watch, and the cobbles know it.
//   FIELDS.arstreet.parts  post: one lamp post. lamp[i], blue[i]: what that lamp adds, amber or blue. door[i]: what blue fire behind that door adds. open[i]: the doorway with nobody in it. list: { x, y } of each
//   fwsDraw(q, S, t)       the posts and whatever's lit. S = { lamp: [0..1 x4], blue: [0..1 x4], door: [0..1 x5], open: [0..1 x5], top: [null or { x, y, r } x4] (the head of a post that's been cut off) }
const FWS = { gy: 202, doors: [78, 205, 330, 455, 580], dw: [22, 40, 24, 36, 20], dh: [46, 50, 45, 49, 45], lamps: [142, 268, 392, 518], ly: 215, lh: 100, moon: [264, 86, 42], cutY: 146,
  // where somebody can stand on them: [x0, x1, y] along each ridge, and the walls' top line (for running along)
  ridge: [[40, 116, 47], [198, 212, 69], [290, 378, 79], [418, 496, 82], [536, 640, 87]], wall: 150 };
{
  const gy = FWS.gy, M8 = 8, N = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const SKY = [[0, '#060818'], [0.2, '#080c22'], [0.42, '#0c1230'], [0.62, '#111a40'], [0.8, '#182450'], [1, '#223062']];
  // what the houses are made of, as they are by day (js/street-lit.js), under names of their own
  const mats = () => (matGet('moss', '#5a7a44', { light: '#f0f0b0' }), matGet('wood', '#6a4a32'), matGet('iron', '#3a3a4a', { cold: true }), { arc: matGet('fwsArc', '#7c7488', { shadow: '#120c26', cold: true }), arcl: matGet('fwsArcl', '#a49aa6', { shadow: '#160f2c', cold: true }), slate: matGet('fwsSlate', '#474d76', { shadow: '#0c0a22', cold: true }), board: matGet('fwsBoard', '#846248', { shadow: '#160c1e' }), board2: matGet('fwsBoard2', '#76563e', { shadow: '#140b1c' }), timb: matGet('fwsTimb', '#533a3c', { shadow: '#100818' }), clay: matGet('fwsClay', '#a65c50', { shadow: '#1a0c22' }), plast: matGet('fwsPlast', '#b8a09a', { shadow: '#1c142c', cold: true }), rubb: matGet('fwsRubb', '#84788a', { shadow: '#130d26', cold: true }), forge: matGet('fwsForge', '#625c6e', { shadow: '#0e0a1e', cold: true }), curb: matGet('fwsCurb', '#988e9c', { shadow: '#140e26', cold: true }), brick: matGet('fwsBrick', '#8a5450', { shadow: '#180a1e' }), door: matGet('fwsDoor', '#6e4a3a', { shadow: '#120a18' }), shin: matGet('fwsShin', '#6c5c5c', { shadow: '#100a1c', cold: true }), stones: [matGet('fwsSet1', '#7a7888', { shadow: '#0d0a1e', cold: true }), matGet('fwsSet2', '#6c6c80', { shadow: '#0b091c', cold: true }), matGet('fwsSet3', '#868092', { shadow: '#110c22', cold: true }), matGet('fwsSet4', '#5e6078', { shadow: '#0a081a', cold: true })], joint: matGet('fwsJoint', '#2c2a3c', { shadow: '#06050f', cold: true }) });

  function sky(c) {
    fieldSky(c, SKY, -M8, 176); const [mx, my, mr] = FWS.moon;
    // the light round the moon, and stars that thin out near it
    for (let y = -M8; y < 200; y++) for (let x = -M8; x < AW + M8; x++) { const d = Math.hypot(x - mx, (y - my) * 1.08), k = Math.pow(clamp(1 - (d - mr) / 190, 0, 1), 2.2); if (d > mr && k > 0) fieldShade(c, x, y, k * 0.62, [104, 132, 216]); if (d > mr + 26 && y < 150) { const h = hash2(x, y, 9101); if (h < 0.0032) c.put(x, y, PK(hash2(x, y, 9102) < 0.25 ? '#dfe8ff' : hash2(x, y, 9103) < 0.5 ? '#8ea2dc' : '#5468a8')); } }
    // the moon: its seas, a crisp lit edge
    const MR = ['#7c8cc4', '#96a8d8', '#b0c2ea', '#c8d8f8', '#dde9ff', '#eff5ff'].map(PK);
    for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) { const d = Math.hypot(x, y); if (d > mr + 0.3) continue; const sea = arN2(x / 15 + 4.2, y / 12 + 1.7, 9110), cr = arN(x / 4.4, y / 4, 9111), rim = clamp((d - mr + 5) / 5, 0, 1); let v = 3.7 - 2.4 * clamp((sea - 0.46) * 3.2, 0, 1) - 1.1 * clamp((arN(x / 21 + 9, y / 17 + 2, 9112) - 0.55) * 4, 0, 1) + (cr - 0.5) * 1.1 + rim * 1.2; c.put(mx + x, my + y, arPick(MR, v, x + 40, y + 40)); }
    // long thin cloud, lit from behind where it goes over the moon
    const CR = ['#101a3e', '#182654', '#23356c', '#334a88', '#4c68aa', '#7690cc', '#a8bef0', '#d6e4ff'].map(PK);
    for (const [cy, h, x0, x1, sd] of [[34, 7, -20, 236, 1], [58, 6, 120, 404, 2], [104, 9, 196, 420, 3], [22, 6, 420, 660, 4], [128, 8, 380, 660, 5]]) for (let x = Math.max(-M8, x0); x < Math.min(AW + M8, x1); x++) {
      const u = (x - x0) / (x1 - x0), en = Math.sin(Math.PI * u), th = h * en * (0.35 + 1.1 * arN2(x / 34, sd, 9120)); if (th < 0.8) continue; const mid = cy + 5 * (arN(x / 60, sd, 9121) - 0.5), up = th * (0.6 + 0.5 * arN(x / 7, sd, 9122)), dn = th * 0.55;
      for (let y = Math.floor(mid - up); y <= mid + dn; y++) { const k = (y - mid + up) / (up + dn), near = Math.pow(clamp(1 - Math.hypot(x - mx, y - my) / 130, 0, 1), 1.3); let v = 1.2 + near * 4.6 - k * (1.6 + 1.6 * near) + (arN(x / 13, y / 3.4, 9123 + sd) - 0.5) * 2; if (k > 0.75 && bayer(x, y) < (k - 0.75) * 3.4) continue; c.put(x, y, arPick(CR, v, x, y)); }
    }
    // far away between the houses: the hill behind the town
    for (let x = -M8; x < AW + M8; x++) { const y0 = Math.round(146 + 16 * (arN2(x / 70, 2, 9130) - 0.5) + 4 * (arN(x / 9, 3, 9130) - 0.5)); for (let y = y0; y < gy; y++) c.put(x, y, arPick([PK('#0a0f28'), PK('#0d1432'), PK('#121b40'), PK('#19244e')], 2.8 - (y - y0) / 20 + (y === y0 ? 1.4 : 0) + (arN(x / 6, y / 4, 9131) - 0.5), x, y)); }
  }

  // ---------------------------------------------------------------- the houses
  function houses(m) {
    // a low wall between them, so nothing's open behind the lamps
    flMasonry(-M8, 170, AW + 16, gy - 170, m.rubb, { course: 6, len: 12, seed: 91, aoAt: (x, y) => 0.45 }); flBox(-M8, 170, AW + 16, 2, m.curb, { topH: 2 });
    // the Archive
    { const top = 92, x = 78; flMasonry(20, top, 112, gy - top, m.arc, { course: 7, len: 15, seed: 21, aoAt: (a, y) => (y < top + 5 ? 0.5 : 0) + (y > gy - 3 ? 0.3 : 0) }); for (let k = 0; k * 7 < gy - top; k++) for (const [qx, s] of [[20, 1], [132, -1]]) { const w = k % 2 ? 6 : 10; flsStone(s > 0 ? qx : qx - w, top + k * 7, w, 7, m.arcl); }
      flBox(18, gy - 8, 116, 8, m.arcl, { topH: 2 }); flBox(18, 112, 116, 2, m.arcl, { topH: 2 }); for (let a = 22; a < 131; a += 5) flsStone(a, top + 2, 3, 3, m.arcl, { bias: 0.4 }); flsRoof(12, top, 128, 44, m.slate, { kind: 'slate', inset: 0.6, seed: 22 });
      flBox(x - 7, 48, 14, 3, m.arcl, { topH: 2 }); for (const px of [x - 6, x + 4]) flsBeam(px, 36, 2, 12, m.arcl); for (let j = 0; j < 13; j++) for (let i = -8 + Math.round(j * 0.62); i <= 8 - Math.round(j * 0.62); i++) FL.px(x + i, 35 - j, m.slate, N([i > 0 ? 0.5 : -0.4, 0.5, 0.6]), { bias: j % 3 === 0 ? -0.8 : 0 }); for (let j = 0; j < 5; j++) FL.px(x, 22 - j, m.arcl, N([0.4, 0.6, 0.7]), { bias: 1 });
      for (let y = -10; y <= 10; y++) for (let a = -10; a <= 10; a++) { const d = Math.hypot(a + 0.5, y + 0.5); if (d > 10) continue; const an = Math.atan2(y + 0.5, a + 0.5), sp = Math.abs(Math.sin(an * 3)) < 0.22 && d > 2.5; if (d > 7.5) { const k = (d - 7.5) / 2.5; FL.px(x + a, 131 + y, m.arcl, N([Math.cos(an) * (k > 0.5 ? 0.5 : -0.5), -Math.sin(an) * (k > 0.5 ? 0.5 : -0.5), 1]), { bias: 0.2 }); } else if (sp || d < 2.5) FL.px(x + a, 131 + y, m.arcl, [0, 0, 1], { bias: 0 }); else FL.px(x + a, 131 + y, m.arcl, [0, 0, 1], { emit: y < -2 ? '#22305e' : a + y < 2 ? '#141c3e' : '#0b1026' }); }
      const lan = (i, j) => j >= 4 || Math.abs(i - 3.5) <= j * 1.1 - 0.3; for (const wx of [36, 112]) flsWindow(wx, 146, 8, 28, 'dark', { R: m.arcl, shape: lan, sillR: m.arcl }); }
    // the Storehouse: a gable on to the street
    { const cx = 205, wt = 124, ap = 70; flsBoards(144, wt, 122, gy - wt - 6, m.board, { bw: 6, seed: 31, weather: true, nails: [wt + 4, gy - 12] }); flMasonry(142, gy - 6, 126, 6, m.rubb, { course: 3, len: 8, seed: 32 }); const sl = 1.24; flsBoards(138, ap, 134, wt - ap, m.board2, { bw: 5, seed: 33, aoAt: (x, y) => 0.15 + (y - ap < 8 ? 0.3 : 0), skip: (x, y) => Math.abs(x + 0.5 - cx) > (y - ap) * sl });
      for (let y = ap - 4; y < wt + 3; y++) { const hw = (y - ap) * sl; for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { const x = Math.round(cx + s * (hw + 4 - k)); if (y < ap && k < 2) continue; const tl = k < 4; FL.px(x, y, tl ? m.clay : m.timb, N([s * (tl ? 0.6 : 0.3), tl ? 0.7 : 0.2, 0.6]), { bias: tl ? ((y + (s > 0 ? 0 : 2)) % 4 === 0 ? -1.2 : 0.2) + (k === 0 ? 0.8 : 0) : k === 4 ? 0.8 : -0.6, ao: k === 6 ? 0.4 : 0 }); } }
      flsBeam(144, wt, 4, gy - wt - 6, m.timb); flsBeam(262, wt, 4, gy - wt - 6, m.timb); flsBeam(140, wt - 3, 130, 4, m.timb); flsBoards(195, 92, 20, 20, m.door, { bw: 5, seed: 35 }); for (const [a, b, w, h] of [[193, 90, 24, 2], [193, 112, 24, 2], [193, 90, 2, 24], [215, 90, 2, 24]]) flsBeam(a, b, w, h, m.timb); flsBeam(203, 78, 4, 10, m.timb); flsBrace(150, gy - 10, 178, wt + 4, m.timb); flsBrace(256, gy - 10, 228, wt + 4, m.timb); }
    // the Hearth
    { const x0 = 278, w = 112; flMasonry(x0 + 2, 158, w - 4, gy - 158, m.rubb, { course: 6, len: 11, seed: 41, aoAt: (x, y) => (y < 163 ? 0.55 * (1 - (y - 158) / 5) : 0) + (y > gy - 3 ? 0.3 : 0) }); for (const qx of [x0 + 2, x0 + w - 8]) for (let k = 0; k * 8 < gy - 158; k++) flsStone(qx, 158 + k * 8, 6, 8, m.curb); flsPlaster(x0, 112, w, 44, m.plast, { seed: 42, eave: 7, patch: [x0 + 92, 142, 6, 4], patchR: m.brick });
      flsBeam(x0 - 2, 113, w + 4, 3, m.timb); flsBeam(x0 - 2, 154, w + 4, 4, m.timb); for (const px of [x0, x0 + 22, x0 + 44, x0 + 65, x0 + 87, x0 + w - 3]) flsBeam(px, 116, 3, 38, m.timb); flsBrace(x0 + 3, 151, x0 + 20, 117, m.timb); flsBrace(x0 + w - 6, 151, x0 + 90, 117, m.timb); for (let x = x0 + 2; x < x0 + w; x += 7) flsBeam(x, 158, 3, 2, m.timb);
      flMasonry(366, 56, 15, 40, m.brick, { course: 3, len: 6, seed: 45 }); flBox(364, 56, 19, 3, m.curb, { topH: 2 }); flsRoof(x0 - 8, 112, w + 16, 32, m.clay, { kind: 'clay', inset: 0.5, seed: 43 }); for (const wx of [x0 + 7, x0 + 29, x0 + 71, x0 + 93]) flsWindow(wx, 126, 12, 18, 'dark', { R: m.timb }); flsWindow(x0 + 50, 126, 12, 18, 'shut', { R: m.timb, wood: m.door }); for (const wx of [294, 354]) flsWindow(wx, 170, 14, 17, 'shut', { R: m.curb, sillR: m.curb, wood: m.door }); }
    // the Forge
    { const x0 = 402; flMasonry(x0, 118, 108, gy - 118, m.forge, { course: 9, len: 17, seed: 51, aoAt: (x, y) => (y < 124 ? 0.5 : 0) + (y > gy - 3 ? 0.3 : 0) }); flMasonry(424, 52, 22, 44, m.forge, { course: 5, len: 9, seed: 52 }); flBox(422, 52, 26, 3, m.curb, { topH: 2 }); flsRoof(x0 - 7, 118, 122, 36, m.slate, { kind: 'slate', inset: 0.45, seed: 53 }); flsWindow(488, 158, 13, 17, 'shut', { R: m.curb, sillR: m.curb, wood: m.door }); flsWindow(412, 158, 11, 17, 'dark', { R: m.curb, sillR: m.curb, panes: true }); }
    // the Tannery
    { const x0 = 526; flsPlaster(x0, 124, 130, gy - 124, m.plast, { seed: 61, eave: 7, patch: [x0 + 24, 178, 8, 5], patchR: m.brick }); flMasonry(x0, gy - 12, 130, 12, m.rubb, { course: 4, len: 9, seed: 62 }); flsBeam(x0 - 2, 125, 134, 3, m.timb); flsBeam(x0 - 2, 158, 134, 4, m.timb); for (const px of [x0, x0 + 30, x0 + 66, x0 + 96]) flsBeam(px, 128, 3, gy - 140, m.timb); flsBrace(x0 + 3, 155, x0 + 28, 129, m.timb); flsRoof(x0 - 8, 124, 146, 37, m.shin, { kind: 'shingle', inset: 0.4, seed: 63 }); for (const wx of [x0 + 10, x0 + 80]) flsWindow(wx, 134, 13, 17, wx > 560 ? 'dark' : 'shut', { R: m.timb, wood: m.door }); flsWindow(x0 + 78, 168, 14, 17, 'shut', { R: m.timb, wood: m.door }); }
    // every door shut
    FWS.doors.forEach((x, i) => flsDoor(x, gy, FWS.dw[i], FWS.dh[i], { state: 'shut', R: [m.arcl, m.timb, m.curb, m.curb, m.timb][i], frame: i === 1 || i === 4 ? 'timber' : 'stone', flat: i === 1 || i === 4, wood: m.door, stepR: m.curb }));
  }

  // ---------------------------------------------------------------- the cobbles. The moon's behind the houses, so their roofs lie on the street in shadow, and past them it's lit
  function floor(m, tops) {
    const [mx] = FWS.moon;
    for (let y = gy; y < AH + M8; y++) { const d = y - gy, sc = 1 + d / 158, row = 35 * Math.log(sc), wide = 9.6 + 6.6 * d / 158;
      for (let x = -M8; x < AW + M8; x++) {
        // in the shade of a roof? The line back toward the moon, and how high what stands there is
        const hx = Math.round(clamp(x + (mx - x) * 0.3 * d / 158, 0, AW - 1)), len = (gy - tops[hx]) * 0.62, edge = clamp((len - d + 5 * (arN(x / 7, y / 5, 9140) - 0.5)) / 7, 0, 1), shadow = edge;
        const far = clamp(d / 60, 0, 1);
        if (d < 5) { const k = Math.floor((x + 400) / 23), jx = (x + 400) % 23 === 0; FL.px(x, y, jx ? m.joint : m.curb, N([0, d < 3 ? 0.95 : 0.1, 0.5]), { flat: true, noMark: true, shadow, bias: (hash2(k, 1, 9141) - 0.5) + (d === 4 ? -1.5 : 0), ao: d < 2 ? 0.4 : 0.1 }); continue; }
        const u = (x - 320) / wide * 1.0, r0 = Math.floor(row), pt = (gx, gq) => [gx + (gq & 1 ? 0.5 : 0) + (hash2(gx, gq, 9142) - 0.5) * 0.5, gq + 0.5 + (hash2(gq, gx, 9143) - 0.5) * 0.4]; let d1 = 9, d2 = 9, bx = 0, bq = 0, bu = 0, bv = 0;
        for (let gq = r0 - 1; gq <= r0 + 1; gq++) { const g0 = Math.round(u - (gq & 1 ? 0.5 : 0)); for (let gx = g0 - 1; gx <= g0 + 1; gx++) { const p = pt(gx, gq), e = Math.hypot((u - p[0]) * 1.1, row - p[1]); if (e < d1) { d2 = d1; d1 = e; bx = gx; bq = gq; bu = u - p[0]; bv = row - p[1]; } else if (e < d2) d2 = e; } }
        const gap = (d2 - d1) * wide * 0.62, worn = Math.max(0, 1 - Math.abs(d - 56) / 9) + Math.max(0, 1 - Math.abs(d - 104) / 12), wet = clamp((arN2(x / 74 + 3, y / 26, 9144) - 0.52) * 5, 0, 1);
        if (gap < 1.25) { FL.px(x, y, m.joint, [0, 1, 0.2], { flat: true, noMark: true, shadow, ao: 0.4, bias: -0.6 + wet * 0.8, wet: wet * 0.7 }); continue; }
        const q = 1 - 0.55 * Math.min(1, worn), n = N([bu * 1.5 * q, 1 - Math.min(0.75, (bu * bu + bv * bv) * 1.4) * q, 0.3 - bv * 1.5 * q]);
        FL.px(x, y, m.stones[Math.floor(hash2(bx, bq, 9145) * 4)], n, { flat: true, noMark: true, shadow, ao: gap < 2.4 ? 0.28 * q : 0, bias: (hash2(bx, bq, 9146) - 0.5) * 1.2 * q + (arN(x / 24, y / 9, 9147) - 0.5) * 0.9 - 0.2, wet: 0.35 + wet * 0.9, tint: 1 });
      } }
  }

  // ---------------------------------------------------------------- one lamp post, by itself: a square iron head on a tall post. Its foot at (0, 0)
  function post(m) {
    const w = 25, h = FWS.lh + 8, c = arPaint(w, h, 12, FWS.lh + 2), IR = ['#05060f', '#0c0f20', '#151a34', '#212a4c', '#34406a', '#50608f', '#7f92c6', '#b9caf2'].map(PK), H = FWS.lh, box = (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) c.put(x, y, arPick(IR, f(x, y), x, y)); };
    box(-1, -H + 24, 1, -2, (x, y) => (x < 0 ? 2.2 : x > 0 ? 4.4 : 2.8) + (y & 7 ? 0 : -0.8)); for (const [y, r] of [[-H + 25, 4], [-52, 3], [-14, 3], [-6, 4]]) box(-r, y, r, y + 1, (x, a) => (a === y ? 5.2 : 2) - (x < 0 ? 0.8 : 0)); box(-5, -3, 5, 0, (x, y) => (y === -3 ? 5 : 2.2) + (x > 3 ? 1 : 0)); box(-3, -11, 3, -7, x => 2.4 + x * 0.4);
    // the cage, its cap, the flat place on top of it
    for (let y = -H + 9; y <= -H + 24; y++) { const k = (y + H - 9) / 15, r = Math.round(7 - 2.6 * k); for (let x = -r; x <= r; x++) { const bar = Math.abs(x) === r || x === 0 || y === -H + 9 || y === -H + 24; c.put(x, y, bar ? arPick(IR, x > 0 ? 4.6 : 2.6, x, y) : PK(k < 0.35 ? '#1c2650' : k < 0.7 ? '#131a3a' : '#0c1128')); } }
    for (let y = -H + 2; y <= -H + 8; y++) { const r = Math.round(4 + (y + H - 2) * 0.8); for (let x = -r; x <= r; x++) c.put(x, y, arPick(IR, (y === -H + 8 ? 1.6 : 3.2) + (x > r - 2 ? 2 : 0) + (x < -r + 2 ? -0.8 : 0), x, y)); } box(-4, -H, 4, -H + 1, (x, y) => (y === -H ? 6 : 3) + (x > 2 ? 1 : 0)); return c.done();
  }

  // ---------------------------------------------------------------- an open doorway: the dark of the house, and blue light on its floor
  function open(i) {
    const w = FWS.dw[i], h = FWS.dh[i], flat = i === 1 || i === 4, inn = flsOpening(w / 2, h, w, h, flat), c = arPaint(w, h), R = ['#02030a', '#050816', '#0a1026', '#111b40', '#1a2c66', '#264492', '#3a68c4', '#6aa0ec', '#b4d8ff'].map(PK);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inn(x, y)) { const k = y / h, side = Math.min(x, w - 1 - x); c.put(x, y, arPick(R, 0.6 + 5.4 * Math.pow(k, 2.4) + (side < 1 ? 1.2 : side < 2 ? 0.5 : 0) - Math.abs(x - w / 2) / w * 1.6 + 0.8 * (arN(x / 3, y / 5, 9160 + i) - 0.5), x, y)); } return c.done();
  }

  function paint(ST) {
    const c = fieldCanvas(), m = mats(), F = FIELDS.arstreet, [mx, my] = FWS.moon; sky(c);
    FL.begin(c, { key: { dir: [-0.34, 0.5, 0.8], col: [120, 146, 226], k: 0.36 }, sky: [54, 62, 124], ground: [30, 32, 66], amb: 0.8, tint: 0.66, haze: [30, 42, 96], shadowCol: [6, 6, 20], shadowA: 0.6, glint: { x: mx + 8, y: gy + 40, w: 40, s: 0.42, k: 0.42 }, points: [] }); flsAll = FL.L.pts;
    // (every surface is written down as it's painted: G)
    const G = new Array(c.W * c.H), px0 = FL.px; FL.px = function (x, y, R, n, o = {}) { const X = Math.round(x) + c.M, Y = Math.round(y) + c.M; if (X >= 0 && Y >= 0 && X < c.W && Y < c.H) G[Y * c.W + X] = o.emit ? null : [R, n, o]; px0.call(FL, x, y, R, n, o); };
    let parts = {}; try {
      houses(m); const tops = new Int16Array(AW).fill(gy); for (let x = 0; x < AW; x++) for (let y = 0; y < gy; y++) if (FL.om[(y + c.M) * c.W + x + c.M]) { tops[x] = y; break; }
      // the moon on every edge that faces it
      flRim([mx, my], [176, 202, 255], 0.85, { y0: 0, y1: 170, w: 2, fade: 420 });
      // the moonlight that gets over the roofs lies on the far half of the street: stronger than what reaches the walls
      FL.with({ key: { dir: [0.05, 0.86, 0.35], col: [146, 174, 255], k: 0.44 } }, () => floor(m, tops));
      for (let x = -M8; x < AW + M8; x++) for (let y = gy + 5; y < AH + M8; y++) { const d = y - gy, a = (d < 20 ? 0.34 * (1 - d / 20) : 0) + (y > 318 ? 0.4 * (y - 318) / 50 : 0); if (a > 0) fieldShade(c, x, y, a, [4, 5, 16]); }
      // what a light would add. L: the light, x0.. the part of the picture it can reach
      const glow = (L, x0, y0, w, h, mul) => { const q = arPaint(w, h), keep = FL.L; FL.L = { ...keep, pts: [{ z: 14, k: 1, ...L }] }; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x0 + i, Y = y0 + j, g = X + c.M >= 0 && Y + c.M >= 0 && X + c.M < c.W && Y + c.M < c.H ? G[(Y + c.M) * c.W + X + c.M] : null; if (!g) continue; const a = FL.tone(g[0], FL.light(g[1], X, Y, g[2]), X, Y, g[2]); FL.L.pts[0].k = 0; const b = FL.tone(g[0], FL.light(g[1], X, Y, g[2]), X, Y, g[2]); FL.L.pts[0].k = L.k; const r = Math.max(0, (a & 255) - (b & 255)), gg = Math.max(0, (a >> 8 & 255) - (b >> 8 & 255)), bb = Math.max(0, (a >> 16 & 255) - (b >> 16 & 255)); if (r + gg + bb > 5) q.put(i, j, packRGB(Math.min(255, r * mul[0]), Math.min(255, gg * mul[1]), Math.min(255, bb * mul[2]))); } FL.L = keep; return { x: x0, y: y0, c: q.done() }; };
      const HY = FWS.ly - FWS.lh + 17, one = (x, col, k, mul) => glow({ x, y: HY, fy: 236, r: 128, col, k, z: 20 }, x - 116, 34, 232, 270, mul);
      parts = { post: post(m), lamp: FWS.lamps.map(x => one(x, [255, 170, 88], 1.25, [1.25, 0.95, 0.45])), blue: FWS.lamps.map(x => one(x, [88, 150, 255], 1.15, [0.55, 0.95, 1.25])), door: FWS.doors.map((x, i) => glow({ x, y: gy - 10, fy: gy + 16, r: 104, col: [84, 148, 255], k: 1.45, z: 10 }, x - 96, 116, 192, 160, [0.5, 0.95, 1.3])), open: FWS.doors.map((x, i) => ({ x: x - FWS.dw[i] / 2, y: gy - FWS.dh[i], c: open(i) })) };
    } finally { delete FL.px; if (!Object.prototype.hasOwnProperty.call(FL, 'px')) FL.px = px0; }
    ST.bg = c.done(); ST.front = fieldCanvas().done(); F.parts = parts;
  }
  FIELDS.arstreet = { name: 'Our Street, at Night', sun: { x: FWS.moon[0], y: FWS.moon[1] }, sunCol: [170, 194, 255], amb: [1, 1, 1], lights: [], paint };
  if (typeof a6Need === 'function') a6Need('arFell', ['arstreet']);
}
// the posts, and whatever's lit. (Light only ever adds to the picture)
function fwsDraw(q, S, t) {
  const P = FIELDS.arstreet.parts; if (!P || !P.post) return; const add = (L, i, k) => { if (k > 0.01 && L && L[i]) { q.globalAlpha = Math.min(1, k); q.drawImage(L[i].c, L[i].x, L[i].y); } }, fl = i => 0.93 + 0.07 * Math.sin(t * (7 + i) + i * 2) * Math.sin(t * 3.1 + i), op0 = q.globalCompositeOperation, a0 = q.globalAlpha;
  // the doorways first: whoever stands in one comes in front of it
  for (let i = 0; i < 5; i++) { const o = S.open ? S.open[i] : 0; if (o > 0.02) { const D = P.open[i], w = FWS.dw[i], c = clamp(o, 0, 1); q.globalAlpha = 1; const n = Math.max(1, Math.round(w * c)); q.drawImage(D.c, 0, 0, n, FWS.dh[i], Math.round(D.x), D.y, n, FWS.dh[i]); if (c < 0.98) { q.fillStyle = '#6aa0ec'; q.fillRect(Math.round(D.x) + n, D.y + 3, 1, FWS.dh[i] - 3); } } }
  q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const k = S.door ? S.door[i] : 0; add(P.door, i, k * fl(i + 4)); if (k > 0.05 && !(S.open && S.open[i] > 0.05)) { q.globalAlpha = Math.min(1, k * 1.6); q.fillStyle = '#5a94ea'; q.fillRect(FWS.doors[i] - FWS.dw[i] / 2 + 1, FWS.gy - 1, FWS.dw[i] - 2, 1); } } for (let i = 0; i < 4; i++) { add(P.lamp, i, (S.lamp ? S.lamp[i] : 1) * fl(i)); add(P.blue, i, (S.blue ? S.blue[i] : 0) * fl(i)); } q.globalCompositeOperation = op0; q.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const x = FWS.lamps[i], cut = S.top && S.top[i], y0 = FWS.ly - FWS.lh - 2, hc = Math.round(FWS.cutY - y0), W = 25, H = FWS.lh + 8; if (!cut) q.drawImage(P.post, x - 12, y0); else { q.drawImage(P.post, 0, hc, W, H - hc, x - 12, y0 + hc, W, H - hc); q.save(); q.translate(x + cut.x, FWS.cutY + cut.y); q.rotate(cut.r); q.drawImage(P.post, 0, 0, W, hc, -12, -hc, W, hc); q.restore(); }
    // the flame in its head
    const am = S.lamp ? S.lamp[i] : 1, bl = S.blue ? S.blue[i] : 0; if (!cut && am + bl > 0.05) { const f = fl(i), fy = FWS.ly - FWS.lh + 18, C = bl > am ? ['#3a68c4', '#9cc8ff', '#f2f9ff'] : ['#c8702c', '#ffc468', '#fff4cc']; for (let y = -9; y <= 5; y++) for (let e = -4; e <= 4; e++) { if (e === 0 && y > -2 && y < 6 && false) continue; const d = Math.hypot(e / 3.6, (y - 0.5) / (y < 0 ? 8.5 : 4.6)) / Math.min(1, (am + bl) * f); if (d < 1) { q.fillStyle = C[d < 0.42 ? 2 : d < 0.74 ? 1 : 0]; q.fillRect(x + e, fy + y, 1, 1); } } q.fillStyle = '#0c0f20'; q.fillRect(x, fy - 8, 1, 3); }
  }
  q.globalAlpha = a0;
}
