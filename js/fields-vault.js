'use strict';
// THE ROOM AT THE BACK OF THE ABBEY (2026-12-14): only seen in the last moment of area 1's ending (js/scene-vault.js).
// One idea: a small stone room full of swords that have gone cold. No window. One candle on the table and the Stranger's
// own lantern are all the light there is, so the swords near the table catch a warm edge and the rest are lost in the dark.
// VAULT.swords: every sword on the walls ([x, y of the rail, length, kind]); the Bearer's is the broad one, with frost on it.
const VAULT = { table: [306, 238, 78, 20], candle: [372, 226], lamp: [338, 236], swords: [] };
FIELDS.vault = {
  name: 'The Back of the Abbey', sun: { x: 320, y: -60 }, sunCol: [120, 120, 170], amb: [0.4, 0.36, 0.46], lanterns: [],
  lit: {
    key: { dir: [0, 0.9, 0.4], col: [60, 60, 100], k: 0.25 },
    sky: [30, 26, 46], ground: [40, 24, 22], amb: 0.95, tint: 0.6,
    haze: [12, 8, 18], shadowCol: [10, 6, 16], shadowA: 0.6, shadowFrom: [372, 210],
    points: [
      { x: 372, y: 190, fy: 246, r: 250, col: [255, 180, 100], k: 1.2, z: 34, pool: false },
      { x: 300, y: 190, fy: 254, r: 190, col: [255, 204, 140], k: 0.8, z: 40, pool: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.vault;
    flMats(); FL.begin(c, F.lit); flaInstall();
    const WALL = matGet('vtWall', '#5a5268', { shadow: '#140e1e', light: '#ffe6c0' }), WALL2 = matGet('vtWall2', '#4e4658', { shadow: '#120c1a' });
    const MORTAR = matGet('vtMortar', '#241c2c'), WOOD = matGet('vtWood', '#7a5238', { shadow: '#1e1018', light: '#ffdcae' }), WOODD = matGet('vtWoodD', '#5a3a2a', { shadow: '#180c14' });
    const COLD = matGet('vtSteel', '#6c7084', { cold: true, shadow: '#14121f', glow: 0.5 }), COLDD = matGet('vtSteelD', '#4a4c60', { cold: true, shadow: '#0e0c18' });
    const GRIP = matGet('vtGrip', '#4a2c28', { shadow: '#140a10' }), BRASS = matGet('vtBrass', '#8a7048', { shadow: '#1e1418', glow: 0.4 });
    const DARK = matGet('vtDark', '#26262f', { cold: true, shadow: '#08080e', glow: 0.5 }), ICE = matGet('vtIce', '#8ac0e8', { cold: true, shadow: '#1c3250', glow: 0.6 });
    const SA = matGet('vtSlab', '#6a6070', { shadow: '#140e1c', light: '#ffe8c4' }), SB = matGet('vtSlab2', '#5c5264', { shadow: '#120c18' });
    flaMasonry(-c.M, -c.M, AW + c.M * 2, 198 + c.M, WALL, { course: 11, len: 21, seed: 5, mortarR: MORTAR, alt: WALL2, aoAt: (x, y) => Math.max(0, (y - 178) / 20) * 0.6 });
    // one sword hung by its guard, its point down: kind 0 plain, 1 broad, 2 thin, 3 broken off short
    const sword = (x, y, L, k) => {
      const w = k === 1 ? 2 : k === 2 ? 0 : 1, B = hash2(x, y, 901) < 0.5 ? COLD : COLDD;
      for (let j = -9; j < 0; j++) for (let i = 0; i <= 1; i++) FL.px(x + i, y + j, j < -7 ? BRASS : GRIP, flaN([i ? 0.5 : -0.5, 0, 1]), { bias: j % 2 ? 0.4 : -0.4 });
      for (let i = -4 - (k === 1 ? 1 : 0); i <= 5 + (k === 1 ? 1 : 0); i++) for (let j = 0; j < 2; j++) FL.px(x + i, y + j, BRASS, [0, j ? -0.4 : 0.8, 0.7], { bias: j ? 0.6 : 1.6 });
      for (let j = 2; j < L; j++) {
        const left = L - j, ww = k === 3 && left < 5 ? w - (hash2(x, j, 903) < 0.5 ? 1 : 0) : left < 5 ? Math.min(w, left >> 1) : w;
        for (let i = -ww; i <= ww + 1; i++) FL.px(x + i, y + j, B, flaN([i <= 0 ? -0.7 : 0.7, 0, 0.8]), { bias: (i === 0 ? 2.6 : i < 0 ? 1.7 : 0.9) + (hash2(x + i, j, 905) < 0.06 ? -1.5 : 0) });
        for (let i = -ww; i <= ww + 1; i++) fieldShade(c, x + i + 4, y + j + 3, 0.3, [8, 4, 14]);
      }
    };
    // two rails along the wall, their pegs, the swords side by side
    VAULT.swords = [];
    for (const [ry, seed] of [[60, 1], [128, 2]]) {
      for (let x = -c.M; x < AW + c.M; x++) for (let j = 0; j < 12; j++) fieldShade(c, x, ry + 6 + j, 0.4 * (1 - j / 12), [8, 4, 14]);
      flBox(-c.M, ry, AW + c.M * 2, 5, WOOD, { topH: 2 });
      for (let x = 14; x < AW - 8;) {
        const big = ry === 128 && x > 396 && x < 420;          // (the Bearer's, by the candle)
        const k = big ? 1 : [0, 0, 2, 1, 0, 3, 2][Math.floor(hash2(x, seed, 907) * 7)], L = big ? 60 : k === 3 ? 20 + Math.floor(hash2(x, seed, 911) * 8) : 40 + Math.floor(hash2(x, seed, 909) * 14);
        if (!big) sword(x, ry + 4, L, k);
        else {
          for (let j = -12; j < 0; j++) for (let i = -1; i <= 1; i++) FL.px(x + i, ry + 4 + j, GRIP, flaN([i * 0.6, 0, 1]), { bias: j % 3 ? 0 : -0.8 });
          for (let i = -8; i <= 8; i++) for (let j = 0; j < 3; j++) FL.px(x + i, ry + 4 + j, DARK, [0, 1 - j * 0.6, 0.6], { bias: 0.6 });
          for (let j = 3; j < L; j++) { const ww = Math.min(4, (L - j) >> 1); for (let i = -ww; i <= ww; i++) FL.px(x + i, ry + 4 + j, i === 0 ? ICE : Math.abs(i) === ww && hash2(i, j, 913) < 0.6 ? ICE : DARK, flaN([i / 5, 0, 1]), { bias: i === 0 ? 2 : 1 }); }
        }
        VAULT.swords.push([x, ry + 4, L, big ? 'bearer' : k]);
        x += big ? 24 : 15 + Math.floor(hash2(x, seed, 915) * 8);
      }
    }
    // posts between the bays, and the ceiling's beams lost in the dark
    for (const px of [44, 596]) { for (let y = -c.M; y < 200; y++) for (let x = px - 6; x <= px + 6; x++) FL.px(x, y, WOODD, flaN([(x - px) / 7, 0, 1]), { bias: Math.sin(y * 0.3 + (x - px) * 2) * 0.3 }); }
    const fl = flFlags({ R: [SA, SB], w: 46, h: 20, seed: 9, joint: MORTAR });
    flaFloor((u, v, x, y, sc) => fl(u, v, x, y, sc));
    // the corners fall off into the dark
    for (let y = -c.M; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) { const d = Math.hypot((x - 338) / 300, (y - 206) / 190); fieldShade(c, x, y, clamp((d - 0.5) * 1.0, 0, 0.8), [7, 4, 12]); }
    // the table: a plank top, its front edge, two legs, its shadow on the stones
    const [tx, ty, tw] = VAULT.table;
    fieldPool(c, tx + tw / 2, ty + 22, tw * 0.62, 6, [8, 4, 12], 0.8);
    for (const lx of [tx + 4, tx + tw - 8]) for (let y = ty + 4; y < ty + 24; y++) for (let x = lx; x < lx + 4; x++) FL.px(x, y, WOODD, flaN([(x - lx - 1.5) / 2, 0, 1]), { ao: y > ty + 20 ? 0.4 : 0 });
    for (let y = ty - 7; y < ty; y++) for (let x = tx + (ty - y) / 3; x < tx + tw - (ty - y) / 3; x++) FL.px(x, y, WOOD, [0, 0.95, 0.4], { bias: (y === ty - 4 ? -1 : 0) + Math.sin(x * 0.22 + y) * 0.3 });
    for (let y = ty; y < ty + 5; y++) for (let x = tx; x < tx + tw; x++) FL.px(x, y, WOOD, [0, y === ty ? 0.6 : 0, 1], { bias: y === ty ? 0.8 : -0.7 });
    // the candle, short, in a pool of its own wax
    const [cx, cy] = VAULT.candle, WAX = matGet('vtWax', '#e4d6bc', { light: '#fffaf0', glow: 0.5 });
    for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++) FL.px(cx - 1 + i, cy + 8 - j, WAX, flaN([i - 1, 0, 1]), { bias: j > 6 ? 1 : 0 });
    for (let i = -3; i <= 3; i++) FL.px(cx + i, cy + 9, WAX, [0, 0.9, 0.4]);
    flToStage(F); F.lights = [{ x: cx, y: cy - 4, r: 150, col: [255, 180, 100], a: 0.5 }];
    S.bg = c.done();
    const f = document.createElement('canvas'); f.width = c.W; f.height = c.H; S.front = f;
  },
};
