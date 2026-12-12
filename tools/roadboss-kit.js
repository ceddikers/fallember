'use strict';
// Shared parts for the three road bosses' look sheets (plan 44, step 0). Not loaded by the game: tools/roadboss.html.
// Each look is built like the rival and Sable (js/foes/rival.js): head and torso in pixel letters, the rest in code, every
// body facing +x (the party), shown mirrored. The looks: tools/inkmaster-concept.js, sixshot-concept.js, collector-concept.js.

const rbMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const rbOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
// rows of any length, filled out to w
const rbPad = (rows, w = 16) => rows.map(r => (r + ' '.repeat(w)).slice(0, w).replace(/ /g, '.'));
// a head map of any width, tipped about the neck; ox moves a wider map (a hat) back over the same face
function rbHead(G, rows, ch, tip, ox = 0, oy = 0) { prPart(); prArtRot(rows, ch, G.headX + ox, G.headY + oy, Math.round(tip / 8) * 8, G.headX + 8, G.headY + 16); }
// a point of the head map (16-wide coordinates) after the head's tip
function rbOnHead(G, tip, x, y) {
  const a = Math.round(tip / 8) * 8 * D2R, dx = x - 8, dy = y - 16;
  return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) };
}
// hanging or streaming cloth as points: from a, at dir degrees, bending toward the floor by droop, with a wave
function rbCurve(a, dir, n, seg, droop = 0.5, wave = 0, ph = 0) {
  const P = [{ x: a.x, y: a.y }];
  for (let i = 1; i < n; i++) { const k = i / (n - 1), d = (dir + (90 - dir) * droop * k + wave * Math.sin(ph + i * 0.9)) * D2R; P.push({ x: P[i - 1].x + Math.cos(d) * seg, y: P[i - 1].y + Math.sin(d) * seg }); }
  return P;
}
// a light or dark fold down a piece of cloth (only over the part just drawn)
const rbFold = (a, b, c) => prLine(a, b, c, true);
// a swept band round c between radii r0 and r1, from a0 to a1 degrees, painted by fn(r 0..1, along 0..1, x, y) -> a packed
// colour or 0. Smear pixels: no outline, no shadow, and only where nothing else is drawn
function rbArc(c, r0, r1, a0, a1, fn, sq = 1) {
  const lo = Math.min(a0, a1), hi = Math.max(a0, a1), [x0, y0, x1, y1] = prBox(c.x - r1 - 1, c.y - r1 - 1, c.x + r1 + 1, c.y + r1 + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * PR.SW + x; if (PR.col[i]) continue;
    const dx = x + 0.5 + PR.ox - c.x, dy = (y + 0.5 + PR.oy - c.y) / sq, r = Math.hypot(dx, dy); if (r < r0 || r > r1) continue;
    let a = Math.atan2(dy, dx) / D2R; while (a < lo) a += 360; if (a > hi) continue;
    const v = fn((r - r0) / (r1 - r0), (a - a0) / (a1 - a0), x + PR.ox, y + PR.oy);
    if (v) { PR.col[i] = v; PR.id[i] = SMEAR; }
  }
}
// loose pixels that take no outline (drops, sparks); over: drawn on top of the body too
function rbSpeck(p, col, r = 0, over = false) {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (r && Math.abs(dx) + Math.abs(dy) > r) continue;
    const x = Math.floor(p.x - PR.ox) + dx, y = Math.floor(p.y - PR.oy) + dy; if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) continue;
    const i = y * PR.SW + x; if (PR.col[i] && !over) continue;
    PR.col[i] = col; PR.id[i] = SMEAR;
  }
}
const rbPoses = P => { for (const n in P) P[n] = Object.assign({}, CAST_BASE, { fl: 1, face: 0 }, P[n]); return P; };
// one look: its rest pose and its action pose, as two kits (k and k + 's')
function rbLook(k, name, C, poses, o, draw) {
  rbPoses(poses);
  ART[k] = Object.assign({ rest: 'idle', mirror: true, poses, mass: 1, stride: 18, hitY: 23, hitX: 5, front: 5, tall: 48, face: { x: 1, y: -33 },
    shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }), idle(p, t, id) { castBreath(p, t, id); },
    draw(p, st, q = {}) { castRamps(C); prBegin(-150, -200, 150, 20); draw(p, C.R, castRig(C, p), C.ch); sprKeep(st, true, q.tint, o && o.rim || '#e8e8f4'); } }, o);
  ART[k + 's'] = Object.assign({}, ART[k], { rest: 'act' });
  for (const s of ['', 's']) KITS[k + s] = { name, art: k + s, hp: 5000, stats: { str: 60, mag: 60, def: 16, res: 16, spd: 30, eva: 10 }, stagger: 40, moves: [] };
}
