'use strict';
// THE MASTER's effects and sounds (moves: master-moves.js; body: master.js).
// (2026-12-15, the user on the first take: "the moves could look a bit more visual effects, he needs to be threatening".)
// What's his own: cold. A wooden sword, so no fire and no glow, but every cut leaves a white wake edged in ink, and the air
// it moved keeps going past whoever he hit: a pressure line along the floor, a crack where it came down. Before each move
// the yard goes a little darker round him and the dust is pulled in to his feet, and when he moves fast he leaves shadows.
// The First Form puts the whole stage in the dark but for him, a glint on the raised sword, and one white line top to floor.

const MTF_EDGE = ['#ffffff', '#e4def0', '#3a2c4c'], MTF_WAKE = ['#ffffff', '#cfc6e0', '#6a5a84', '#1a1226'];
const MTF_DUST = ['#efe4d0', '#cbbba2', '#9c8c76'], MTF_INK = ['#0a0612', '#1a1226', '#3a2c4c'];
const mtQ = a => Math.round(a * 4) / 4;          // see-through in quarters (the effects rule: never a smooth fade)

// the yard going dark round him: on the floor layer, so the fighters stay lit. e.k how dark at the most; e.in, e.out seconds
FX_KINDS.mtHush = (q, e, u, dt) => {
  const L = e.life, k = e.k * Math.min(1, dt / e.in, (L - dt) / e.out); if (k <= 0) return;
  q.globalAlpha = mtQ(k); q.fillStyle = MTF_INK[0]; q.fillRect(-200, -200, 1100, 700); q.globalAlpha = 1;
};
// a crack in the boards where a cut came down: a dark line with a pale lip, out from (x, y) along len, there a while
FX_KINDS.mtGash = (q, e, u) => {
  const a = u < 0.7 ? 1 : mtQ(1 - (u - 0.7) / 0.3), grow = Math.min(1, u * e.life / 0.08), n = Math.round(e.len * grow);
  q.globalAlpha = a;
  for (let j = 0; j < n; j++) {
    const x = Math.round(e.x + e.d * j), w = j < 3 || j > n - 4 ? 1 : 2, y = Math.round(e.y + Math.sin(j * 0.5 + e.seed) * 0.8 + (hash2(j, e.seed, 3) > 0.8 ? 1 : 0));
    q.fillStyle = MTF_INK[1]; q.fillRect(x, y, 1, w); q.fillStyle = MTF_WAKE[2]; q.fillRect(x, y - 1, 1, 1);
  }
  q.globalAlpha = 1;
};
// the air a cut moved, carried on past them: a long thin line along the floor (or at body height for a thrust), white at its
// head, ink behind, that runs out to len and thins away; little chips of dust kicked up along it
FX_KINDS.mtPress = (q, e, u) => {
  const run = easeOut(Math.min(1, u / 0.45)), head = e.len * run, tail = e.len * Math.max(0, (u - 0.25) / 0.75);
  for (let j = Math.floor(tail); j < head; j++) {
    const x = Math.round(e.x + e.d * j), f = (j - tail) / Math.max(1, head - tail);
    q.fillStyle = f > 0.85 ? MTF_WAKE[0] : f > 0.5 ? MTF_WAKE[1] : f > 0.2 ? MTF_WAKE[2] : MTF_WAKE[3];
    q.fillRect(x, Math.round(e.y), 1, f > 0.5 && e.thick ? 2 : 1);
    if (e.floor && hash2(j, e.seed, 7) > 0.93 && f > 0.4) { q.fillStyle = MTF_DUST[1]; q.fillRect(x, Math.round(e.y - 2 - hash2(j, e.seed, 8) * 4 * (1 - u)), 1, 1); }
  }
};
// a glint: two crossed needles on the sword's edge, the long one upright
FX_KINDS.mtGlint = (q, e, u) => {
  const s = Math.sin(Math.PI * Math.min(1, u * 1.4)), L = Math.round(e.r * s), H = Math.round(e.r * 0.45 * s), x = Math.round(e.x), y = Math.round(e.y);
  if (L < 1) return;
  q.fillStyle = MTF_EDGE[2]; q.fillRect(x - 1, y - L - 1, 3, 2 * L + 3); q.fillRect(x - H - 1, y - 1, 2 * H + 3, 3);
  q.fillStyle = MTF_EDGE[1]; q.fillRect(x, y - L, 1, 2 * L + 1); q.fillRect(x - H, y, 2 * H + 1, 1);
  q.fillStyle = MTF_EDGE[0]; q.fillRect(x, y - Math.round(L * 0.5), 1, L + 1); q.fillRect(x - 1, y - 1, 3, 3);
};
// The First Form's cut: one white line from the top of the screen to the floor through them, inked either side; it is there
// at once, holds, and pulls thin to nothing
FX_KINDS.mtSplit = (q, e, u) => {
  const w = u < 0.12 ? 3 : u < 0.4 ? 2 : u < 0.75 ? 1 : 0; if (!w) return; const x = Math.round(e.x);
  q.fillStyle = MTF_INK[1]; q.fillRect(x - w - 1, e.y0, 2 * w + 3, e.y1 - e.y0);
  q.fillStyle = MTF_WAKE[1]; q.fillRect(x - w, e.y0, 2 * w + 1, e.y1 - e.y0);
  q.fillStyle = MTF_WAKE[0]; q.fillRect(x - Math.max(0, w - 1), e.y0, 2 * Math.max(0, w - 1) + 1, e.y1 - e.y0);
};
// Who's tired?: the line from his sword's point to the one he means, held while he points; it flickers, broken in places
FX_KINDS.mtAim = (q, e, u, dt) => {
  const P = e.P(); if (!P) return; const [A, B] = P, n = Math.round(Math.hypot(B.x - A.x, B.y - A.y)), on = Math.min(1, dt / 0.2) * Math.min(1, (e.life - dt) / 0.15);
  q.globalAlpha = mtQ(on);
  for (let j = 0; j < n; j++) {
    if (hash2(j >> 2, Math.floor(dt * 12), e.seed) < 0.18) continue;
    const z = j / n; q.fillStyle = j < 3 ? MTF_WAKE[0] : z > 0.85 ? MTF_WAKE[1] : MTF_WAKE[2];
    q.fillRect(Math.round(lerp(A.x, B.x, z)), Math.round(lerp(A.y, B.y, z)), 1, 1);
  }
  q.globalAlpha = 1;
};
// (the second form) steam: round puffs of it thrown out from (x, y) and slowing, each lit from the upper left in three tones,
// growing and thinning away in quarter steps. e.n puffs, e.r how far they go, e.up how much they rise.
const MTF_STEAM = ['#f4f0f8', '#cec6da', '#948aa4', '#5e5470'];
FX_KINDS.mtSteam = (q, e, u, dt) => {
  for (let j = 0; j < e.n; j++) {
    const h1 = hash2(j, e.seed, 1), h2 = hash2(j, e.seed, 2), h3 = hash2(j, e.seed, 3), d0 = h3 * 0.25; if (u < d0) continue;
    const k = (u - d0) / (1 - d0), ang = (e.a0 != null ? e.a0 + (e.a1 - e.a0) * h1 : h1 * Math.PI * 2), go = easeOut(Math.min(1, k * 1.6)) * e.r * (0.45 + 0.55 * h2);
    const x = Math.round(e.x + Math.cos(ang) * go), y = Math.round(e.y - Math.abs(Math.sin(ang)) * go * 0.55 - k * (e.up || 20) * (0.5 + h2)), R = Math.round((e.s || 5) * (0.6 + h3) * (0.5 + k));
    const A = mtQ((e.a || 0.75) * (k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6 * 1.05)); if (A <= 0 || R < 1) continue;
    q.globalAlpha = A;
    for (let yy = -R; yy <= R; yy++) {
      const w = Math.round(Math.sqrt(R * R - yy * yy));
      for (let xx = -w; xx <= w; xx++) {
        const lit = (-xx - yy) / (R * 1.4); q.fillStyle = lit > 0.45 ? MTF_STEAM[0] : lit > 0 ? MTF_STEAM[1] : lit > -0.5 ? MTF_STEAM[2] : MTF_STEAM[3];
        q.fillRect(x + xx, y + yy, 1, 1);
      }
    }
  }
  q.globalAlpha = 1;
};
// the shove of air off a palm or a flex: a wall of short level lines at several heights, rushing on past them
FX_KINDS.mtGust = (q, e, u) => {
  for (let j = 0; j < e.n; j++) {
    const h = hash2(j, e.seed, 4), y = Math.round(e.y + (j - e.n / 2) * e.gap), go = easeOut(Math.min(1, (u - h * 0.2) / 0.6)) * e.len; if (go <= 0) continue;
    const L = Math.round(10 + h * 14), x0 = e.x + e.d * go, A = mtQ(1 - u);
    if (A <= 0) continue; q.globalAlpha = A;
    for (let i = 0; i < L; i++) { const f = i / L; q.fillStyle = f < 0.2 ? MTF_WAKE[0] : f < 0.6 ? MTF_WAKE[1] : MTF_WAKE[2]; q.fillRect(Math.round(x0 - e.d * i), y, 1, 1); }
  }
  q.globalAlpha = 1;
};
// (2026-12-15, the user on the second form: "i want more vfx, more animation on the punches")
// a fist's path: a tapered streak from where the blow left to where it landed, white at the head, edged in ink, thinning back
// in quarter steps; two speed lines either side of it
FX_KINDS.mbStreak = (q, e, u) => {
  const n = Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)); if (n < 2) return;
  const nx = -(e.y1 - e.y0) / n, ny = (e.x1 - e.x0) / n, gone = Math.max(0, (u - 0.2) / 0.8);
  for (let j = Math.floor(n * gone); j <= n; j++) {
    const f = j / n, x = e.x0 + (e.x1 - e.x0) * f, y = e.y0 + (e.y1 - e.y0) * f, w = Math.max(0, Math.round((e.w || 3) * f * (1 - gone * 0.6)));
    for (let k = -w - 1; k <= w + 1; k++) {
      const edge = Math.abs(k) > w; q.fillStyle = edge ? MTF_INK[2] : f > 0.85 ? MTF_WAKE[0] : Math.abs(k) < w * 0.5 ? MTF_WAKE[1] : MTF_WAKE[2];
      q.fillRect(Math.round(x + nx * k), Math.round(y + ny * k), 1, 1);
    }
    if (j % 2 === 0 && f > 0.3) for (const sd of [-1, 1]) { const o = (e.w || 3) * 2 + 3 + hash2(j >> 3, e.seed, sd + 5) * 3; q.fillStyle = MTF_WAKE[2]; q.fillRect(Math.round(x + nx * o * sd), Math.round(y + ny * o * sd), 1, 1); }
  }
};
// the hit itself, drawn like a hand-drawn impact: a white disc for a frame, then an ink ring, then spikes thrown out all round
// (long and short, from a hash), drawn as thin wedges, white at the root; e.r how big
FX_KINDS.mbImpact = (q, e, u, dt) => {
  const x = Math.round(e.x), y = Math.round(e.y), R = e.r;
  const disc = (r, c) => { q.fillStyle = c; for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); q.fillRect(x - w, y + yy, 2 * w + 1, 1); } };
  if (dt < 0.035) { disc(Math.round(R * 0.45), MTF_WAKE[0]); return; }
  if (dt < 0.07) { disc(Math.round(R * 0.5), MTF_INK[1]); disc(Math.round(R * 0.36), MTF_WAKE[0]); }
  const n = e.n || 12, go = easeOut(Math.min(1, u * 2.2)), A = mtQ(1.2 - u); if (A <= 0) return; q.globalAlpha = Math.min(1, A);
  for (let i = 0; i < n; i++) {
    const h = hash2(i, e.seed, 9), ang = (i + h * 0.6) / n * Math.PI * 2, len = R * (0.55 + h * 0.9) * go, r0 = R * 0.3 * go, base = 2 - (i % 2);
    const ca = Math.cos(ang), sa = Math.sin(ang) * (e.ry || 1);
    for (let j = 0; j < len; j++) {
      const f = j / len, w = Math.round(base * (1 - f)), px = x + ca * (r0 + j), py = y + sa * (r0 + j);
      q.fillStyle = f < 0.35 ? MTF_WAKE[0] : f < 0.7 ? MTF_WAKE[1] : MTF_WAKE[2];
      for (let k = -w; k <= w; k++) q.fillRect(Math.round(px - sa * k), Math.round(py + ca * k), 1, 1);
    }
  }
  q.globalAlpha = 1;
};
// Earth Splitter: his shadow on the floor under where he will land, growing as he comes down: an ink ellipse, quarter steps
FX_KINDS.mbShade = (q, e, u) => {
  const k = easeIn(Math.min(1, u)), rx = Math.round(4 + 22 * k), ry = Math.max(1, Math.round(rx * 0.3)); q.globalAlpha = mtQ(0.25 + 0.5 * k);
  q.fillStyle = MTF_INK[0];
  for (let yy = -ry; yy <= ry; yy++) { const w = Math.round(rx * Math.sqrt(1 - (yy * yy) / (ry * ry))); q.fillRect(Math.round(e.x) - w, Math.round(e.y) + yy, 2 * w + 1, 1); }
  q.globalAlpha = 1;
};
// falling lines: thin vertical streaks raining down on a spot (him coming down out of the sky)
FX_KINDS.mbFall = (q, e, u) => {
  for (let j = 0; j < e.n; j++) {
    const h = hash2(j, e.seed, 2), x = Math.round(e.x + (h - 0.5) * e.w), y = Math.round(e.y - 200 + ((u * 2 + h) % 1) * 200), L = 10 + Math.round(h * 18);
    q.fillStyle = h > 0.6 ? MTF_WAKE[0] : MTF_WAKE[1]; q.fillRect(x, y, 1, L);
  }
};
// Air Fist: a ball of hard air flying from his fist to them. A white rim, a pale see-through middle, a cone of torn air
// behind it; it wobbles as it goes. From (x0, y0) to (x1, y1) over its life
FX_KINDS.mbCannon = (q, e, u) => {
  const k = easeIn(Math.min(1, u)), x = e.x0 + (e.x1 - e.x0) * k, y = e.y0 + (e.y1 - e.y0) * k, d = Math.sign(e.x1 - e.x0) || 1, R = 7 + Math.round(2 * Math.sin(u * 40));
  for (let j = 1; j < 40; j++) {          // the torn air behind it
    const f = j / 40, bx = x - d * j * 1.6, sp = Math.round(R * (1 - f) * 0.9);
    if (hash2(j, e.seed, 1) < 0.3) continue;
    q.fillStyle = f < 0.3 ? MTF_WAKE[1] : MTF_WAKE[2]; q.fillRect(Math.round(bx), Math.round(y - sp), 1, 1); q.fillRect(Math.round(bx), Math.round(y + sp), 1, 1);
  }
  q.globalAlpha = 0.5; q.fillStyle = MTF_WAKE[1];
  for (let yy = -R + 1; yy < R; yy++) { const w = Math.round(Math.sqrt(R * R - yy * yy) * 0.8); q.fillRect(Math.round(x) - w, Math.round(y) + yy, 2 * w + 1, 1); }
  q.globalAlpha = 1;
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * Math.PI * 2, px = Math.round(x + Math.cos(a) * R * 0.8), py = Math.round(y + Math.sin(a) * R);
    q.fillStyle = Math.cos(a) * d > 0.2 ? MTF_WAKE[0] : Math.sin(a) < -0.3 ? MTF_EDGE[1] : MTF_WAKE[2]; q.fillRect(px, py, 1, 1);
  }
};
// Whirlwind: rings of air lines turning round his body at three heights, the near half drawn over him
FX_KINDS.mbWhirl = (q, e, u) => {
  const f = 1 - u;
  for (let h = 0; h < 3; h++) for (let j = 0; j < 26; j++) {
    const a = j / 26 * Math.PI * 2 + u * 9 + h * 1.3, rx = 30 + h * 4, ry = 7, x = Math.round(e.x + Math.cos(a) * rx), y = Math.round(e.y - 22 - h * 20 + Math.sin(a) * ry);
    if (hash2(j, h, e.seed) > 0.55 * f + 0.15 || Math.sin(a) < -0.2) continue;
    q.globalAlpha = mtQ(0.9 * f); q.fillStyle = Math.sin(a) > 0.5 ? MTF_WAKE[0] : MTF_WAKE[1]; q.fillRect(x, y, 2, 1);
  }
  q.globalAlpha = 1;
};
// Big Shout: the shout, arcs opening out of his mouth across the yard, broken by hashed gaps, thinning as they go
FX_KINDS.mbShoutWave = (q, e, u) => {
  const R = 10 + easeOut(u) * e.r, n = Math.round(R * 1.4);
  q.globalAlpha = mtQ(0.95 * (1 - u));
  for (let j = 0; j <= n; j++) {
    const a = -0.9 + 1.8 * j / n, x = Math.round(e.x + e.d * Math.cos(a) * R), y = Math.round(e.y + Math.sin(a) * R * 0.8);
    if (hash2(j, e.seed, 4) < 0.18 + 0.3 * u) continue;
    q.fillStyle = Math.abs(a) < 0.3 ? MTF_WAKE[0] : MTF_WAKE[1]; q.fillRect(x, y, 2, 2);
  }
  q.globalAlpha = 1;
};
// Catch!: the slab, a broken square of the yard's boards with the stone under it: a lumpy outline (hashed by angle, turning
// as it flies), lit from the top left in four tones, the board planks across its top face. Its place comes from e.at(t)
const MBF_ROCK = ['#2a1c22', '#4e3a3a', '#7a5e52', '#a4846a', '#c8a888'];
FX_KINDS.mbRock = (q, e, u, dt, t) => {
  const P = e.at(e.t0 + u * e.life), R = e.r, sp = P.spin || 0;
  for (let y = -R - 1; y <= R + 1; y++) for (let x = -R - 2; x <= R + 2; x++) {
    const a = Math.atan2(y, x) - sp, bucket = ((Math.floor((a + Math.PI * 4) / (Math.PI / 5))) % 10), lim = R * (0.82 + 0.18 * hash2(bucket, e.seed, 1)), d = Math.hypot(x * 0.85, y);
    if (d > lim) continue;
    const edge = d > lim - 1.2, lit = (-x - y) / (2 * R) + 0.5 + (hash2(x + 50, y + 50, e.seed) - 0.5) * 0.25;
    q.fillStyle = edge ? MBF_ROCK[0] : y < -R * 0.45 + Math.sin(sp) * 2 ? (Math.abs(x) % 5 === 0 ? MBF_ROCK[1] : '#7e5a8a') : MBF_ROCK[Math.max(1, Math.min(4, 1 + Math.floor(lit * 4)))];
    q.fillRect(Math.round(P.x + x), Math.round(P.y + y), 1, 1);
  }
};
// Five Students: a copy of him (or, in front of the hero, of her), drawn from the fighters' own art at a pose that runs on
// its own clock: a stance, the raise, the cut on L, the follow-through; fading in at the start and out at the end, pale.
// e.who 'master' or 'sister'; e.st its sprite, kept on the effect.
const MT_STANCES = ['ready', 'lowBack', 'point', 'tapBack', 'flickBack'];
function mtCopyPose(e, s) {
  const k = (t, pose, dur, ease) => ({ t, pose, in: dur, ease });
  if (e.who === 'sister') return poseAt([k(e.L - 0.5, 'gatherA', 0.3, 'out'), k(e.L, 'cutA', 0.07, 'in'), k(e.L + 0.3, 'followA', 0.2, 'out')], HERO_POSES, 'ready', s);
  return poseAt([k(e.L - 0.12, 'raise', 0.32, 'out'), k(e.L, 'cut', 0.07, 'in'), k(e.L + 0.5, 'lower', 0.3, 'out')], MASTER_POSES, e.stance, s);
}
FX_KINDS.mtCopy = (q, e, u, dt, t) => {
  const s = e.t0 + dt, p = Object.assign({}, mtCopyPose(e, s)), girl = e.who === 'sister', A = girl ? ART.hero : ART.master;
  const fin = Math.min(1, dt / 0.16), fout = Math.min(1, (e.t0 + e.life - s) / 0.3), al = mtQ(Math.min(fin, fout) * (girl ? 0.85 : 0.8));
  if (al <= 0) return;
  e.st = e.st || {}; A.draw(p, e.st, { tint: girl ? { color: '#ff9040', a: 0.35, in: true } : { color: '#e8e2f2', a: 0.4, in: true } });
  sprDraw(q, e.st, e.x, e.y, { alpha: al, flip: !girl ? (p.fl || 0) > 0.5 : true });
  if (girl) {          // her ponytail, tied high, swinging behind her with the cut
    const sw = Math.sin(Math.max(0, s - e.L + 0.5) * 9) * 2, hx = e.x + 3, hy = e.y - 50;
    q.globalAlpha = al;
    for (let j = 0; j < 9; j++) { const x = Math.round(hx + j * 1.2 + (j > 3 ? sw * (j - 3) / 5 : 0)), y = Math.round(hy + j * 1.5 - (j < 3 ? 2 - j : 0)), w = j < 6 ? 2 : 1; q.fillStyle = j < 2 ? '#ffd27a' : j < 6 ? '#ff9040' : '#e83c1c'; q.fillRect(x, y, w, 2); }
    q.globalAlpha = 1;
  }
};
FX_FLOOR.add('mbShade');
FX_FLOOR.add('mtHush'); FX_FLOOR.add('mtGash'); FX_FLOOR.add('mtSplit');          // (the white line behind whoever it splits: the one hit stays seen)

ART.master.ghosts = true; ART.master.ghostTint = '#1c1428';          // when he moves fast, shadows of him

ART.master.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return;
  const play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), u = a.actor, T0 = a.t0, form = !!a.move.form, big = !!a.move.big || !!a.move.bulk;
  // the move starting: his eyes, the yard dimming round him, the dust pulled in to his feet and a ring of air closing on him
  if (due('mtOpen', T0 + 0.12)) {
    Fx.star({ x: v.x + dir * 3, y: v.y - (big ? 62 : a.move.shrink ? 62 : 38), t0: T0 + 0.12, size: big ? 6 : 4 });
    Fx.kind('mtHush', { x: v.x, t0: T0, life: form ? a.blows[a.blows.length - 1].L - T0 + 1.6 : 1.6, k: form ? 0.55 : a.move.bulk ? 0.45 : 0.22, in: 0.4, out: 0.6 });
    Fx.ring({ x: v.x, y: v.y, t0: T0 + 0.1, r0: 40, r1: 8, ry: 0.32, life: 0.5, tones: MTF_WAKE.slice(1) });
    for (let s = -1; s <= 1; s += 2) Fx.dust({ x: v.x + s * 26, y: v.y, dir: -s, n: 4, t0: T0 + 0.12, tones: MTF_DUST });
    play('mtIntent', T0 + 0.1);
  }
  // Full Strength: the breath in, then the burst: steam thrown out all round him, the scraps of his top torn off and flying,
  // the boards jumping, a ring of air; then the steam rolling up off his shoulders while he flexes
  if (a.move.bulk) {
    const G = T0 + 1.78;          // (the steam is out before the body changes under it, at 1.96)
    if (due('mbIn', T0 + 1.3)) {
      play('mtBreath', T0 + 1.3);
      for (let k = 0; k < 3; k++) for (const s2 of [-1, 1]) Fx.kind('mtGust', { x: v.x + s2 * 70, y: v.y - 20 - k * 12, d: -s2, n: 3, gap: 5, len: 56, t0: T0 + 1.3 + k * 0.14, life: 0.4, seed: k * 2 + s2 + 90 });
      Fx.sparks({ x: v.x, y: v.y, dx: 0, dy: -1, n: 8, speed: 40, t0: T0 + 1.4, tones: ['#7a6a54', '#4e4234'], life: 0.5 });
    }
    if (due('mbBurst', G)) {
      Fx.kind('mtSteam', { x: v.x, y: v.y - 30, n: 30, r: 46, up: 24, s: 6, t0: G - 0.04, life: 1.6, seed: 31, a: 1 });
      Fx.kind('mtSteam', { x: v.x, y: v.y - 4, n: 14, r: 56, up: 8, s: 5, a0: Math.PI * 0.95, a1: Math.PI * 2.05, t0: G, life: 1.1, seed: 47 });
      Fx.ring({ x: v.x, y: v.y, t0: G, r0: 10, r1: 96, ry: 0.3, life: 0.6, tones: MTF_WAKE.slice(0, 3) });
      Fx.ring({ x: v.x, y: v.y - 34, t0: G + 0.02, r0: 6, r1: 60, ry: 1, life: 0.4, tones: MTF_EDGE });
      Fx.sparks({ x: v.x, y: v.y - 34, dx: 0, dy: -1, n: 16, speed: 190, t0: G, life: 0.9, tones: ['#56625e', '#34403e', '#202828'] });
      Fx.dust({ x: v.x - 20, y: v.y, dir: -1, n: 10, t0: G, tones: MTF_DUST }); Fx.dust({ x: v.x + 20, y: v.y, dir: 1, n: 10, t0: G, tones: MTF_DUST });
      for (let s2 = -1; s2 <= 1; s2 += 2) Fx.kind('mtPress', { x: v.x + s2 * 14, y: v.y - 1, d: s2, len: 150, t0: G, life: 0.9, floor: true, thick: true, seed: 60 + s2 });
      V.lights.push({ x: v.x, y: v.y - 34, r: 110, col: [255, 236, 214], a: 0.5, t0: G, life: 0.4 });
      for (let k = 0; k < 4; k++) Fx.kind('mtGash', { x: v.x + (k < 2 ? -4 : 4), y: v.y + 1 + (k % 2), d: k < 2 ? -1 : 1, len: 26 + k * 6, t0: G, life: 3, seed: 100 + k });
      V.shake = { t0: G, amp: 4, dir: 0, len: 0.4 }; play('mbBurst', G);
    }
    for (let k = 0; k < 3; k++) if (due('mbRise' + k, T0 + 2.9 + k * 0.4)) Fx.kind('mtSteam', { x: v.x + (k - 1) * 12, y: v.y - 54, n: 5, r: 8, up: 30, s: 3, a0: -Math.PI * 0.8, a1: -Math.PI * 0.2, t0: T0 + 2.9 + k * 0.4, life: 1.2, seed: 70 + k });
    if (due('mbFlexS', T0 + 2.9)) { play('mbFlex', T0 + 2.9); V.shake = { t0: T0 + 2.9, amp: 1.6, dir: 0, len: 0.16 }; }
    return;
  }
  if (a.move.shrink && due('mbShrink', T0 + 1.46)) {
    Fx.kind('mtSteam', { x: v.x, y: v.y - 28, n: 20, r: 30, up: 30, s: 5, t0: T0 + 1.42, life: 1.4, seed: 91 }); play('mbDeflate', T0 + 1.3);
  }
  const st = V.strikeAt(a);
  // Hundred Fists: the dash in, dust torn up behind him
  if (a.id === 'mbBasics' && due('mbDash', T0 + 0.62)) { Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 10, t0: T0 + 0.62, tones: MTF_DUST }); Fx.kind('mtPress', { x: v.x, y: v.y - 1, d: dir, len: Math.abs(st.x - v.x) + 10, t0: T0 + 0.62, life: 0.6, floor: true, thick: true, seed: 3 }); play('mtSwish', T0 + 0.7); }
  // Earth Splitter: the spring (a crater of dust, a ring, his feet cracking the boards), the falling lines and his shadow
  if (a.id === 'mbFoot') {
    const tv0 = V.of(a.target), J = T0 + 1.34, Lnd = a.blows[0] && a.blows[0].L;
    if (due('mbJump', J)) {
      Fx.ring({ x: v.x, y: v.y, t0: J, r0: 6, r1: 70, ry: 0.3, life: 0.5, tones: MTF_WAKE.slice(0, 3) });
      Fx.dust({ x: v.x - 10, y: v.y, dir: -1, n: 10, t0: J, tones: MTF_DUST }); Fx.dust({ x: v.x + 10, y: v.y, dir: 1, n: 10, t0: J, tones: MTF_DUST });
      Fx.sparks({ x: v.x, y: v.y, dx: 0, dy: -1, n: 12, speed: 160, t0: J, tones: ['#7a6a54', '#4e4234', '#2e261e'], life: 0.6 });
      for (let k = 0; k < 2; k++) Fx.kind('mtGash', { x: v.x, y: v.y + 1 + k, d: k ? 1 : -1, len: 18, t0: J, life: 2, seed: 120 + k });
      Fx.kind('mtSteam', { x: v.x, y: v.y - 6, n: 10, r: 30, up: 4, s: 4, a0: Math.PI * 0.95, a1: Math.PI * 2.05, t0: J, life: 0.8, seed: 133 });
      V.shake = { t0: J, amp: 2.4, dir: 0, len: 0.2 }; play('mbJump', J);
    }
    if (tv0 && Lnd && due('mbShadow', T0 + 1.6)) { Fx.kind('mbShade', { x: st.x, y: tv0.y + 1, t0: T0 + 1.6, life: Lnd - T0 - 1.6 }); Fx.kind('mbFall', { x: st.x, y: tv0.y - 30, w: 40, n: 14, t0: Lnd - 0.4, life: 0.4, seed: 5 }); play('mbWhistle', Lnd - 0.5); }
  }
  // Who's tired?: the charge, lines of air and dust streaming off him as he comes
  // Whirlwind: the wind off him all the way out and back, and his feet scuffing the boards
  if (a.id === 'mbSpin') {
    for (let k = 0; k < 40; k++) {
      const t = T0 + 1.2 + k * 0.08, last = a.blows[a.blows.length - 1];
      if (last && t > last.L + 1.04) break;
      if (due('mbWh' + k, t)) { Fx.kind('mbWhirl', { x: v.x, y: v.y, t0: t, life: 0.3, seed: k }); if (k % 3 === 0) Fx.dust({ x: v.x, y: v.y, dir: k % 2 ? 1 : -1, n: 3, t0: t, tones: MTF_DUST }); if (k % 2 === 0) play('mbWhoosh', t); }
    }
  }
  // Big Shout: the breath in, air pulled toward his mouth from all round; then the shout
  if (a.id === 'mbShout') {
    const S0 = T0 + 1.0, H = T0 + a.move.shoutAt, mx = v.x + dir * 6, my = v.y - 66;
    if (due('mbIn', S0)) { for (let k = 0; k < 4; k++) Fx.kind('mtGust', { x: mx + dir * (60 + k * 10), y: my - 30 + k * 20, d: -dir, n: 3, gap: 4, len: 50, t0: S0 + k * 0.15, life: 0.6, seed: 200 + k }); Fx.kind('mtSteam', { x: v.x, y: v.y - 2, n: 8, r: 24, up: 2, s: 3, a0: Math.PI, a1: Math.PI * 2, t0: S0 + 0.4, life: 0.7, seed: 210 }); play('mbInhale', S0); }
    if (due('mbHah', H)) {
      for (let k = 0; k < 6; k++) Fx.kind('mbShoutWave', { x: mx, y: my, d: dir, r: 520, t0: H + k * 0.07, life: 0.7, seed: 220 + k });
      Fx.ring({ x: mx, y: my, t0: H, r0: 4, r1: 40, ry: 1, life: 0.3, tones: MTF_EDGE });
      Fx.kind('mtPress', { x: v.x, y: v.y - 1, d: dir, len: 420, t0: H, life: 0.7, floor: true, thick: true, seed: 230 });
      Fx.dust({ x: v.x, y: v.y, dir, n: 14, t0: H, tones: MTF_DUST });
      V.lights.push({ x: mx, y: my, r: 90, col: [240, 236, 255], a: 0.4, t0: H, life: 0.3 });
      V.shake = { t0: H, amp: 4, dir: 0, len: 0.8 };
    }
  }
  // Too Slow: each blink, a puff and lines where he was and where he comes out; a whip of a sound
  if (a.id === 'mbBlink') a.move.blinks.forEach((bt, k) => {
    const t = T0 + bt; if (!due('mbBl' + k, t - 0.1)) return;
    Fx.kind('mtGust', { x: v.x, y: v.y - 40, d: k === 1 ? dir : -dir, n: 6, gap: 6, len: 50, t0: t - 0.1, life: 0.3, seed: 240 + k });
    Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 6, t0: t - 0.1, tones: MTF_DUST }); Fx.ring({ x: v.x, y: v.y, t0: t - 0.1, r0: 4, r1: 40, ry: 0.3, life: 0.3, tones: MTF_WAKE.slice(0, 3) });
    play('mbBlinkS', t - 0.1);
  });
  // Catch!: the stamp (the floor cracks, the slab pops up spinning into his hands), the slab held over his head while he
  // staggers, then thrown in an arc at them
  if (a.id === 'mbRock' && a.blows[0]) {
    const S = T0 + a.move.stampAt, B = a.blows[0], L = B.L, F0 = L - a.move.flyT, tv = V.of(B.tgt || a.target);
    // (his place taken once, from the fighter, not the view, which is mid-draw when the effects are drawn; he does not move)
    const HX = u.x + dir * 2, HY = u.y - 84, hx = () => HX, hy = () => HY;
    if (tv && due('mbStamp', S)) {
      const px = v.x + dir * 30, py = v.y;
      Fx.ring({ x: px, y: py, t0: S, r0: 4, r1: 70, ry: 0.3, life: 0.5, tones: MTF_WAKE.slice(0, 3) });
      for (let k = 0; k < 3; k++) Fx.kind('mtGash', { x: px, y: py + k - 1, d: k % 2 ? 1 : -1, len: 22 + k * 6, t0: S, life: 3, seed: 250 + k });
      Fx.sparks({ x: px, y: py, dx: 0, dy: -1, n: 14, speed: 180, t0: S, tones: ['#c4925a', '#8a6034', '#4a2e1a'], life: 0.6 });
      Fx.dust({ x: px, y: py, dir: 1, n: 8, t0: S, tones: MTF_DUST }); Fx.dust({ x: px, y: py, dir: -1, n: 8, t0: S, tones: MTF_DUST });
      V.shake = { t0: S, amp: 3.4, dir: 0, len: 0.25 }; play('mbSlam', S);
      const ex = tv.x, ey = tv.y - 20;
      Fx.kind('mbRock', { r: 15, seed: 3, t0: S, life: L - S, at: t => {
        if (t < S + 0.45) { const k = (t - S) / 0.45, kk = easeOut(k); return { x: lerp(px, hx(), kk), y: lerp(py - 10, hy(), kk) - Math.sin(k * Math.PI) * 30, spin: k * 7 }; }
        if (t < F0) { const w = Math.sin((t - S) * 9) * 2; return { x: hx() + w, y: hy() + Math.abs(w) * 0.5, spin: 7 + w * 0.05 }; }
        const k = Math.min(1, (t - F0) / a.move.flyT); return { x: lerp(hx(), ex, k), y: lerp(hy(), ey, k) - Math.sin(k * Math.PI) * 40, spin: 7 - k * 9 };
      } });
      Fx.kind('mbShade', { x: px, y: py + 1, t0: S, life: 0.35 });
    }
    if (tv && due('mbThrowW', F0)) { play('mbAirShot', F0); Fx.kind('mtGust', { x: hx(), y: hy(), d: -dir, n: 5, gap: 5, len: 40, t0: F0, life: 0.3, seed: 260 }); }
  }
  // Five Students: he blurs, and there are five of him; each copy comes out of a line of wind from him to where it stands
  if (a.id === 'mtFive') {
    const A0 = T0 + a.move.appearAt;
    if (due('mtFiveGo', A0 - 0.06)) { Fx.kind('mtHush', { x: v.x, t0: A0 - 0.1, life: a.blows[a.blows.length - 1].L - A0 + 1.2, k: 0.4, in: 0.2, out: 0.5 }); play('mbBlinkS', A0 - 0.06); }
    a.blows.forEach((b, i) => {
      const tv = V.of(b.tgt); if (!tv || !due('mtFive' + i, A0 + i * 0.07)) return;
      const t0 = A0 + i * 0.07, girl = b.tgt.kind === 'hero', cx = tv.x - dir * 30;
      Fx.kind('mtCopy', { who: girl ? 'sister' : 'master', stance: MT_STANCES[(i + 1) % MT_STANCES.length], x: cx, y: tv.y, L: b.L, t0, life: b.L - t0 + 0.85 });
      Fx.kind('mtGust', { x: v.x, y: v.y - 30, d: Math.sign(cx - v.x) || -1, n: 3, gap: 5, len: Math.abs(cx - v.x), t0: t0 - 0.05, life: 0.3, seed: 300 + i });
      Fx.ring({ x: cx, y: tv.y, t0, r0: 4, r1: 30, ry: 0.3, life: 0.3, tones: girl ? ['#ffd27a', '#ff9040', '#e83c1c'] : MTF_WAKE.slice(0, 3) });
      Fx.dust({ x: cx, y: tv.y, dir: -1, n: 4, t0, tones: MTF_DUST });
    });
  }
  if (a.id === 'mbTired' && a.blows[0]) {
    const L = a.blows[0].L;
    if (due('mbChg', L - 0.3)) {
      for (let k = 0; k < 3; k++) Fx.kind('mtGust', { x: v.x - dir * 10, y: v.y - 20 - k * 14, d: -dir, n: 4, gap: 4, len: 60, t0: L - 0.3 + k * 0.06, life: 0.4, seed: 140 + k });
      Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 12, t0: L - 0.3, tones: MTF_DUST }); play('mbRun', L - 0.3);
    }
    if (due('mbSkid', L + 0.12)) { const tv = V.of(a.target); if (tv) { Fx.kind('mtPress', { x: tv.x, y: tv.y - 1, d: dir, len: 60, t0: L + 0.1, life: 0.6, floor: true, thick: true, seed: 150 }); Fx.dust({ x: tv.x + dir * 30, y: tv.y, dir, n: 10, t0: L + 0.3, tones: MTF_DUST }); } }
  }
  a.blows.forEach((b, i) => {
    const tv = V.of(b.tgt || a.target); if (!tv) return;
    const c = b.def.cut, L = b.L, Pv = { x: st.x + dir * 4, y: st.y - 22 }, hy = tv.y - (c === 'low' ? 8 : c === 'flick' ? 14 : c === 'flex' ? 18 : 24);
    if (c !== 'flex' && due('mtW' + i, L - (form ? 0.5 : 0.12))) play(form ? 'mtBreath' : 'mtSwish', L - (form ? 0.5 : 0.12), { i });
    // The First Form: the stage goes darker and holds; a glint runs up the raised sword before it comes down
    if (form && due('mtFg' + i, L - 0.3)) { const p = { x: st.x + dir * 6, y: st.y - 58 }; Fx.kind('mtGlint', { x: p.x, y: p.y, r: 9, t0: L - 0.3, life: 0.3 }); play('mtGlint', L - 0.3); }
    if (c === 'air' && due('mbAirL' + i, L - 0.36)) {
        // Air Fist: the shot leaves his fist (a ring, a flash, his own dust blown back), crosses the yard, and lands
        const sv = V.of(u), fx = (sv ? sv.x : st.x) + dir * 34, fy = (sv ? sv.y : st.y) - 50, L0 = L - 0.36;
        Fx.ring({ x: fx, y: fy, t0: L0, r0: 3, r1: 26, ry: 1, life: 0.3, tones: MTF_EDGE }); Fx.star({ x: fx, y: fy, t0: L0, size: 10 });
        Fx.kind('mbCannon', { x0: fx, y0: fy, x1: tv.x, y1: tv.y - 26, t0: L0, life: 0.36, seed: i + 7 });
        if (sv) Fx.dust({ x: sv.x, y: sv.y, dir: -dir, n: 6, t0: L0, tones: MTF_DUST });
        V.lights.push({ x: fx, y: fy, r: 50, col: [230, 225, 255], a: 0.4, t0: L0, life: 0.2 });
        play('mbAirShot', L0);
    }
    if (!due('mtH' + i, L)) return;
    const light = (r, A) => V.lights.push({ x: tv.x, y: hy, r, col: [220, 215, 255], a: A, t0: L, life: 0.25 });
    if (c === 'high' || c === 'form') {
      const big = c === 'form' || b.def.wt >= 9;
      Fx.slash({ x: Pv.x, y: Pv.y, dir, t0: L - 0.04, a0: 115, a1: -55, r: big ? 46 : 38, w: big ? 12 : 9, life: big ? 0.34 : 0.26, tones: MTF_EDGE });
      Fx.cut({ x: tv.x, y: hy, t0: L, len: big ? 34 : 24, ang: 70 });
      Fx.star({ x: tv.x, y: hy, t0: L, size: big ? 13 : 9 });
      Fx.kind('mtGash', { x: tv.x - dir * 6, y: tv.y + 1, d: dir, len: big ? 40 : 22, t0: L + 0.02, life: big ? 2.4 : 1.4, seed: i * 7 + 3 });
      Fx.dust({ x: tv.x, y: tv.y, dir, n: big ? 10 : 5, t0: L, tones: MTF_DUST });
      light(big ? 70 : 46, 0.35); V.shake = { t0: L, amp: big ? 3.2 : 1.8, dir: 0, len: big ? 0.2 : 0.12 };
      if (c === 'form') {
        Fx.kind('mtSplit', { x: tv.x, y0: tv.y - 260, y1: tv.y + 2, t0: L, life: 0.5 });
        Fx.ring({ x: tv.x, y: tv.y, t0: L, r0: 6, r1: 70, ry: 0.3, life: 0.55, tones: MTF_WAKE.slice(0, 3) });
        Fx.slash({ x: tv.x, y: tv.y - 26, dir, t0: L + 0.22, a0: 100, a1: -80, r: 30, w: 5, life: 0.3, tones: MTF_EDGE });          // the air catching up with it
        for (let s = -1; s <= 1; s += 2) Fx.kind('mtPress', { x: tv.x, y: tv.y - 1, d: s, len: 120, t0: L + 0.02, life: 0.9, floor: true, thick: true, seed: i * 5 + s + 9 });
        play('mtSplit', L);
      }
    } else if (c === 'low') {
      Fx.slash({ x: Pv.x, y: tv.y - 10, dir, ry: 0.4, t0: L - 0.04, a0: 40, a1: -40, r: 44, w: 8, life: 0.26, tones: MTF_EDGE });
      Fx.kind('mtPress', { x: tv.x, y: tv.y - 2, d: dir, len: 110, t0: L, life: 0.7, floor: true, thick: true, seed: i * 3 + 1 });
      Fx.dust({ x: tv.x, y: tv.y, dir, n: 9, t0: L, tones: MTF_DUST });
      Fx.cut({ x: tv.x, y: hy, t0: L, len: 26, ang: 4 }); Fx.star({ x: tv.x, y: hy, t0: L, size: 8 }); light(44, 0.3);
      V.shake = { t0: L, amp: 1.6, dir: 1, len: 0.1 };
    } else if (c === 'tap') {
      Fx.cut({ x: tv.x, y: hy, t0: L, len: 16, ang: 20 + 30 * (i % 3) }); Fx.star({ x: tv.x, y: hy, t0: L, size: 6 });
      Fx.ring({ x: tv.x, y: hy, t0: L, r0: 2, r1: 14, ry: 1, life: 0.2, tones: MTF_WAKE.slice(0, 3) });
      Fx.dust({ x: tv.x + dir * 8, y: tv.y, dir: -dir, n: 3, t0: L - 0.15, tones: MTF_DUST });
    } else if (c === 'jab') {
      Fx.kind('mtPress', { x: tv.x - dir * 18, y: hy, d: dir, len: 120, t0: L - 0.02, life: 0.5, thick: true, seed: 5 });
      Fx.ring({ x: tv.x, y: hy, t0: L, r0: 3, r1: 22, ry: 1, life: 0.3, tones: MTF_WAKE.slice(0, 3) });
      Fx.ring({ x: tv.x + dir * 20, y: hy, t0: L + 0.05, r0: 2, r1: 14, ry: 1, life: 0.26, tones: MTF_WAKE.slice(1) });
      Fx.star({ x: tv.x, y: hy, t0: L, size: 11 }); light(50, 0.35); V.shake = { t0: L, amp: 2, dir: 1, len: 0.12 };
    } else if (c === 'air') {
      Fx.kind('mbImpact', { x: tv.x, y: tv.y - 26, r: 26, n: 14, t0: L, life: 0.3, seed: i * 3 + 9 });
      Fx.ring({ x: tv.x, y: tv.y - 26, t0: L, r0: 6, r1: 40, ry: 1, life: 0.34, tones: MTF_EDGE });
      Fx.kind('mtGust', { x: tv.x, y: tv.y - 26, d: dir, n: 8, gap: 3, len: 120, t0: L, life: 0.5, seed: i + 30 });
      Fx.dust({ x: tv.x, y: tv.y, dir, n: 8, t0: L, tones: MTF_DUST }); light(60, 0.4); V.shake = { t0: L, amp: 2.8, dir: 1, len: 0.16 };
    } else if (c === 'five') {
      // Five Students: each copy's cut: pale wood-grain arcs; hers in the hero's ember, and his sword answers it
      const girl = (b.tgt || a.target).kind === 'hero', T = girl ? ['#fff0b0', '#ff9040', '#e83c1c'] : MTF_EDGE;
      Fx.slash({ x: tv.x - dir * 8, y: tv.y - 26, dir, t0: L - 0.04, a0: -70, a1: 60, r: 30, w: girl ? 7 : 5, life: 0.28, tones: T });
      Fx.kind('mbImpact', { x: tv.x, y: tv.y - 26, r: girl ? 24 : 18, n: 12, t0: L, life: 0.26, seed: i * 13 + 2 });
      Fx.dust({ x: tv.x, y: tv.y, dir, n: 5, t0: L, tones: MTF_DUST }); light(girl ? 70 : 44, 0.4);
      if (girl) {
        V.lights.push({ x: tv.x, y: tv.y - 26, r: 80, col: [255, 150, 70], a: 0.5, t0: L, life: 0.6 });
        for (let k = 0; k < 4; k++) Fx.star({ x: tv.x + 6 + k * 3, y: tv.y - 30 - k * 4, t0: L + 0.12 + k * 0.08, size: 4 + k });
        if (due('mtHum', L)) play('mtHum', L + 0.1);
      }
    } else if (c === 'chop' || c === 'palm') {
      // Too Slow: the chop from behind (a short down-cut, a burst at the neck); the palm (a flat white disc of air, a ring, and
      // the air going out the back of them)
      if (c === 'chop') { Fx.cut({ x: tv.x, y: tv.y - 34, t0: L, len: 34, ang: 70 }); Fx.kind('mbImpact', { x: tv.x, y: tv.y - 34, r: 20, n: 12, t0: L, life: 0.24, seed: i + 90 }); Fx.star({ x: tv.x, y: tv.y - 34, t0: L, size: 14 }); light(50, 0.4); V.shake = { t0: L, amp: 2.6, dir: 0, len: 0.12 }; }
      else { Fx.kind('mtHush', { x: tv.x, t0: L - 0.02, life: 0.36, k: 0.35, in: 0.02, out: 0.28 }); Fx.kind('mbImpact', { x: tv.x, y: tv.y - 26, r: 34, n: 16, t0: L, life: 0.32, seed: i + 95 }); Fx.ring({ x: tv.x, y: tv.y - 26, t0: L, r0: 6, r1: 50, ry: 1, life: 0.36, tones: MTF_EDGE }); Fx.kind('mtGust', { x: tv.x, y: tv.y - 26, d: dir, n: 9, gap: 3, len: 130, t0: L, life: 0.5, seed: i + 97 }); Fx.dust({ x: tv.x, y: tv.y, dir, n: 10, t0: L, tones: MTF_DUST }); light(80, 0.5); V.shake = { t0: L, amp: 4.2, dir: 1, len: 0.25 }; }
    } else if (c === 'rock') {
      // Catch!: the slab bursting on them: pieces of stone and board flying, a cloud, a crater ring, the screen knocked
      Fx.kind('mbImpact', { x: tv.x, y: tv.y - 20, r: 40, n: 18, t0: L, life: 0.36, seed: 99 });
      Fx.sparks({ x: tv.x, y: tv.y - 20, dx: dir, dy: -0.6, n: 26, speed: 260, t0: L, tones: MBF_ROCK.slice(1), life: 0.9 });
      Fx.sparks({ x: tv.x, y: tv.y - 10, dx: dir, dy: -1, n: 10, speed: 200, t0: L, tones: ['#c4925a', '#8a6034', '#4a2e1a'], life: 0.8 });
      Fx.kind('mtSteam', { x: tv.x, y: tv.y - 10, n: 14, r: 46, up: 4, s: 5, a0: Math.PI * 0.95, a1: Math.PI * 2.05, t0: L, life: 1.0, seed: 101, a: 0.7 });
      Fx.ring({ x: tv.x, y: tv.y, t0: L, r0: 8, r1: 90, ry: 0.3, life: 0.5, tones: MTF_WAKE.slice(0, 3) });
      Fx.kind('mtGash', { x: tv.x, y: tv.y + 1, d: dir, len: 30, t0: L, life: 3, seed: 102 });
      light(90, 0.5); V.shake = { t0: L, amp: 5, dir: 1, len: 0.35 };
    } else if (c === 'spin') {
      // Whirlwind: a forearm across them: a flat sweep of air the way he turns, a burst, and the air thrown off sideways
      Fx.slash({ x: tv.x - dir * 6, y: tv.y - 26, dir: -dir, t0: L - 0.03, a0: -20, a1: 200, r: 30, w: 6, ry: 0.4, life: 0.2, tones: MTF_EDGE });
      Fx.kind('mbImpact', { x: tv.x, y: tv.y - 26, r: 20, n: 12, t0: L, life: 0.24, seed: i * 7 + 3 });
      Fx.kind('mtGust', { x: tv.x, y: tv.y - 24, d: dir, n: 5, gap: 4, len: 70, t0: L, life: 0.36, seed: i + 60 });
      Fx.dust({ x: tv.x, y: tv.y, dir, n: 6, t0: L, tones: MTF_DUST }); light(46, 0.35); V.shake = { t0: L, amp: 2.4, dir: 1, len: 0.12 };
    } else if (c === 'shout') {
      // Big Shout: the shout reaching them: a ring round them, their clothes and hair blown back, dust off their feet
      Fx.ring({ x: tv.x, y: tv.y - 24, t0: L, r0: 8, r1: 34, ry: 1, life: 0.3, tones: MTF_WAKE.slice(0, 3) });
      Fx.kind('mtGust', { x: tv.x, y: tv.y - 26, d: dir, n: 7, gap: 3, len: 80, t0: L, life: 0.5, seed: i + 70 });
      Fx.kind('mbImpact', { x: tv.x, y: tv.y - 26, r: 16, n: 10, t0: L, life: 0.2, seed: i * 11 + 5 });
      Fx.dust({ x: tv.x, y: tv.y, dir, n: 6, t0: L, tones: MTF_DUST });
    } else if (c === 'slam' || c === 'quake') {
      // Earth Splitter: the landing (the biggest hit he has: a white flash over the yard, a crater ring, cracks every way);
      // then for each of the rest, the split reaching them and the boards bursting up under their feet
      if (c === 'slam') {
        Fx.kind('mtHush', { x: tv.x, t0: L - 0.02, life: 0.5, k: 0.5, in: 0.02, out: 0.36 });
        Fx.kind('mbImpact', { x: tv.x, y: tv.y - 6, r: 46, n: 20, ry: 0.45, t0: L, life: 0.45, seed: 77 });
        for (let k = 0; k < 2; k++) Fx.ring({ x: tv.x, y: tv.y, t0: L + k * 0.08, r0: 8, r1: 110 + k * 40, ry: 0.3, life: 0.6, tones: MTF_WAKE.slice(0, 3) });
        for (let k = 0; k < 5; k++) Fx.kind('mtGash', { x: tv.x, y: tv.y + 1 + (k % 3) - 1, d: k % 2 ? 1 : -1, len: 30 + k * 8, t0: L, life: 3.2, seed: 160 + k });
        const last = a.blows[a.blows.length - 1], lv = V.of(last.tgt || a.target);
        if (lv && lv !== tv) Fx.kind('mtGash', { x: tv.x, y: tv.y + 2, d: Math.sign(lv.x - tv.x) || 1, len: Math.abs(lv.x - tv.x) + 10, t0: L, life: 3.2, seed: 170 });
        Fx.kind('mtSteam', { x: tv.x, y: tv.y - 6, n: 18, r: 60, up: 6, s: 6, a0: Math.PI * 0.95, a1: Math.PI * 2.05, t0: L, life: 1.2, seed: 181, a: 0.75 });
        V.lights.push({ x: tv.x, y: tv.y - 20, r: 130, col: [240, 236, 255], a: 0.6, t0: L, life: 0.3 });
        V.shake = { t0: L, amp: 6, dir: 0, len: 0.45 };
      }
      Fx.sparks({ x: tv.x, y: tv.y, dx: 0, dy: -1, n: c === 'slam' ? 22 : 14, speed: c === 'slam' ? 240 : 190, t0: L, tones: ['#c4925a', '#8a6034', '#4a2e1a'], life: 0.8 });          // (splinters of the boards)
      Fx.kind('mbImpact', { x: tv.x, y: tv.y - 4, r: c === 'slam' ? 30 : 22, n: 10, ry: 0.5, t0: L, life: 0.3, seed: i * 5 + 40 });
      Fx.dust({ x: tv.x, y: tv.y, dir: 1, n: 8, t0: L, tones: MTF_DUST }); Fx.dust({ x: tv.x, y: tv.y, dir: -1, n: 8, t0: L, tones: MTF_DUST });
      Fx.cut({ x: tv.x, y: tv.y - 16, t0: L, len: 30, ang: 90 }); light(c === 'slam' ? 90 : 50, 0.45);
      if (c === 'quake') { V.shake = { t0: L, amp: 2.4, dir: 0, len: 0.14 }; play('mbQuake', L, { i }); }
    } else if (c === 'fist' || c === 'punch' || c === 'slap' || c === 'push' || c === 'upper' || c === 'charge') {
      // his hands: the path of the fist (or palm) from where it left, a drawn impact where it lands, the air of it driven on
      // through them; the straight and the shove also darken the yard for a beat, crack the boards and throw the dust up
      const P = c === 'punch' || c === 'push' || c === 'upper' || c === 'charge', hy2 = tv.y - 26, sx0 = st.x + dir * (c === 'punch' ? -4 : c === 'upper' ? 18 : 12), sy0 = c === 'upper' ? st.y - 6 : st.y - (c === 'slap' ? 66 : 50);
      if (due('mbS' + i, L - 0.05)) Fx.kind('mbStreak', { x0: sx0, y0: sy0, x1: tv.x + dir * 2, y1: hy2, w: P ? 4 : c === 'slap' ? 3 : 2, t0: L - 0.05, life: P ? 0.3 : 0.2, seed: i + 3 });
      Fx.kind('mbImpact', { x: tv.x, y: hy2, r: P ? 30 : c === 'slap' ? 20 : 15, n: P ? 16 : 10, t0: L, life: P ? 0.34 : 0.22, seed: i * 7 + 1 });
      Fx.ring({ x: tv.x, y: hy2, t0: L + 0.03, r0: 4, r1: P ? 44 : 22, ry: 1, life: P ? 0.36 : 0.22, tones: MTF_EDGE });
      Fx.kind('mtGust', { x: tv.x, y: hy2, d: dir, n: P ? 9 : 4, gap: 3, len: P ? 140 : 60, t0: L, life: P ? 0.55 : 0.3, seed: i + 13 });
      Fx.sparks({ x: tv.x, y: hy2, dx: dir, dy: -0.3, n: P ? 14 : 6, speed: P ? 200 : 120, t0: L, tones: MTF_DUST, life: 0.45 });
      // the fists of Hundred Fists: more hits than there are blows, small bursts scattered over them around each one
      if (b.def.rush != null) for (let k = 0; k < 3; k++) { const ox = (hash2(i, k, 3) - 0.5) * 18, oy = (hash2(i, k, 4) - 0.5) * 22; Fx.kind('mbImpact', { x: tv.x + ox, y: hy2 + oy, r: 9, n: 8, t0: L + 0.04 + k * 0.05, life: 0.14, seed: i * 9 + k }); Fx.kind('mbStreak', { x0: tv.x + ox + dir * -30, y0: hy2 + oy - 2, x1: tv.x + ox, y1: hy2 + oy, w: 2, t0: L + 0.02 + k * 0.05, life: 0.12, seed: k + i }); }
      // the uppercut: the air of it goes straight up, a column of it, with dust pulled up off the floor
      if (c === 'upper') { Fx.kind('mbFall', { x: tv.x, y: tv.y - 260, w: 26, n: 12, t0: L, life: 0.3, seed: 9 }); Fx.sparks({ x: tv.x, y: tv.y, dx: 0, dy: -1, n: 16, speed: 260, t0: L, tones: MTF_DUST, life: 0.6 }); Fx.slash({ x: tv.x - dir * 10, y: tv.y - 20, dir, t0: L - 0.03, a0: -80, a1: 80, r: 34, w: 8, life: 0.26, tones: MTF_EDGE }); }
      if (c === 'slap') for (let k = 0; k < 3; k++) Fx.star({ x: tv.x + dir * (4 + k * 3) + (k - 1) * 4, y: hy2 - 8 - k * 3, t0: L + 0.04 + k * 0.05, size: 4 });          // (the sting of it)
      if (P) {
        Fx.kind('mtHush', { x: tv.x, t0: L - 0.02, life: 0.32, k: 0.4, in: 0.02, out: 0.24 });
        Fx.kind('mtPress', { x: tv.x - dir * 6, y: tv.y - 1, d: dir, len: 170, t0: L, life: 0.7, floor: true, thick: true, seed: i * 11 + 2 });
        Fx.kind('mtGash', { x: tv.x - dir * 4, y: tv.y + 1, d: dir, len: 28, t0: L + 0.02, life: 1.4, seed: i * 5 + 8 });
        Fx.ring({ x: tv.x, y: tv.y, t0: L + 0.02, r0: 6, r1: 60, ry: 0.3, life: 0.5, tones: MTF_WAKE.slice(1) });
        Fx.sparks({ x: tv.x, y: tv.y, dx: 0.3 * dir, dy: -1, n: 10, speed: 130, t0: L + 0.02, tones: ['#7a6a54', '#4e4234', '#2e261e'], life: 0.6 });
        Fx.dust({ x: tv.x, y: tv.y, dir, n: 12, t0: L, tones: MTF_DUST });
      }
      light(P ? 80 : 46, P ? 0.5 : 0.3); V.shake = { t0: L, amp: P ? 4.2 : c === 'slap' ? 2.2 : 1.6, dir: 1, len: P ? 0.24 : 0.1 };
    } else if (c === 'flex') {
      // the flex, from where he stands: the first one throws a ring off his body and steam off his shoulders; each of them
      // is hit by the air as it rolls down the line to them
      const sv = V.of(u);
      // the first pump (smaller), a little before; then on the second, a shine off each bicep
      if (i === 0 && sv && due('mbPump', L - 1.1)) { Fx.ring({ x: sv.x, y: sv.y - 40, t0: L - 1.1, r0: 6, r1: 40, ry: 1, life: 0.3, tones: MTF_WAKE.slice(0, 3) }); play('mbFlex', L - 1.1); V.shake = { t0: L - 1.1, amp: 1.2, dir: 0, len: 0.1 }; }
      if (i === 0 && sv) for (const s3 of [-1, 1]) Fx.kind('mtGlint', { x: sv.x + s3 * 16, y: sv.y - 64, r: 7, t0: L + 0.04, life: 0.36 });
      if (i === 0 && sv) {
        Fx.ring({ x: sv.x, y: sv.y - 38, t0: L, r0: 8, r1: 70, ry: 1, life: 0.45, tones: MTF_EDGE });
        Fx.ring({ x: sv.x, y: sv.y, t0: L, r0: 10, r1: 120, ry: 0.3, life: 0.7, tones: MTF_WAKE.slice(0, 3) });
        Fx.kind('mtSteam', { x: sv.x, y: sv.y - 52, n: 10, r: 16, up: 26, s: 4, a0: -Math.PI * 0.95, a1: -Math.PI * 0.05, t0: L, life: 1.2, seed: 83 });
        Fx.kind('mtPress', { x: sv.x - dir * 10, y: sv.y - 1, d: -dir, len: 260, t0: L, life: 1.0, floor: true, thick: true, seed: 85 });
        V.lights.push({ x: sv.x, y: sv.y - 38, r: 90, col: [255, 236, 214], a: 0.4, t0: L, life: 0.3 }); V.shake = { t0: L, amp: 2.6, dir: 0, len: 0.3 };
      }
      Fx.kind('mtGust', { x: tv.x + dir * 20, y: tv.y - 20, d: -dir, n: 7, gap: 4, len: 60, t0: L - 0.06, life: 0.45, seed: 40 + i });
      Fx.star({ x: tv.x, y: hy, t0: L, size: 9 }); Fx.dust({ x: tv.x, y: tv.y, dir: -dir, n: 5, t0: L, tones: MTF_DUST }); light(40, 0.25);
    } else if (c === 'flick') {
      Fx.slash({ x: Pv.x, y: Pv.y + 6, dir, t0: L - 0.03, a0: -70, a1: 105, r: 36, w: 8, life: 0.26, tones: MTF_EDGE });
      Fx.sparks({ x: tv.x, y: tv.y - 2, dx: 0.3 * dir, dy: -1, n: 12, speed: 150, t0: L, tones: MTF_DUST, life: 0.5 });
      Fx.cut({ x: tv.x, y: hy, t0: L, len: 22, ang: 80 }); Fx.star({ x: tv.x, y: hy, t0: L, size: 8 }); light(40, 0.3);
    }
  });
  // Who's tired?: the line of his point on the one he means, while he stands and points
  if (/Tired$/.test(a.id) && due('mtAimLine', T0 + 0.75)) {
    const tgt = a.target, P = () => { const tv = V.of(tgt), sv = V.of(u); if (!tv || !sv) return null; const d = V.dirOf(u); return [big ? { x: sv.x + d * 34, y: sv.y - 48 } : { x: sv.x + d * 30, y: sv.y - 22 - Math.round(sv.lift || 0) }, { x: tv.x, y: tv.y - 26 }]; };
    Fx.kind('mtAim', { P, t0: T0 + 0.75, life: 1.6, seed: 17 }); play('mtIntent', T0 + 0.75);
  }
  // his steps on the yard's boards
  if (!a.move.ranged) for (const [k, T] of big ? [[0, 0.55], [1, 0.82], [2, 1.1]] : [[0, 0.5], [1, 0.76], [2, 1.02]]) if (due('mtStep' + k, T0 + T)) { play(big ? 'mbStep' : 'step', T0 + T); if (big) { V.shake = { t0: T0 + T, amp: 1, dir: 0, len: 0.06 }; Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 4, t0: T0 + T, tones: MTF_DUST }); } }
};

// AGAIN. / BETTER. / a nod when the one he was after was swapped out / the sword lowered at the end
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e); if (!String(e.type).startsWith('mt')) return r;
    const u = e.unit, T = e.t; if (!u) return r;
    if (e.type === 'mtSay' && e.tgt) { { const n = this.num(e.tgt, null, 0, e.say, e.say === 'BETTER.' ? 'perfect' : 'taken', T + 0.25); n.life = 1.4; } Sfx.play(e.say === 'BETTER.' ? 'mtGood' : 'mtAgain', 0.25); }
    if (e.type === 'mtNod') this.num(u, null, 0, 'FINE.', 'perfect', T + 0.1);
    if (e.type === 'mtDone') this.num(u, null, 0, 'ENOUGH.', 'taken', T + 0.4).life = 1.6;
    return r;
  };
}

Object.assign(SOUNDS, {
  // wood on wood: a dry knock, two hollow partials, no ring
  mtWood(S, t) { S.thump(t, { f0: 260, f1: 120, dur: 0.09, gain: 0.5 }); S.burst(t, { dur: 0.02, f: 1150, q: 3.2, gain: 0.42 }); S.burst(t + 0.004, { dur: 0.03, f: 640, q: 4, gain: 0.3 }); S.noise(t, 0.06, { filter: 'bandpass', f0: 2400, f1: 1600, q: 1.2, gain: 0.1, attack: 0.002 }); },
  mtTap(S, t) { S.burst(t, { dur: 0.014, f: 1500, q: 3.6, gain: 0.34 }); S.burst(t + 0.003, { dur: 0.02, f: 820, q: 4, gain: 0.2 }); },
  mtJab(S, t) { S.thump(t, { f0: 220, f1: 90, dur: 0.1, gain: 0.5 }); S.burst(t, { dur: 0.018, f: 980, q: 3, gain: 0.4 }); },
  mtFlick(S, t) { S.burst(t, { dur: 0.02, f: 1300, q: 3, gain: 0.4 }); S.swish(t + 0.01, { dur: 0.18, f0: 900, fp: 2400, f1: 1500, q: 1, gain: 0.16, peak: 0.3 }); },
  mtForm(S, t) { S.thump(t, { f0: 180, f1: 50, dur: 0.3, gain: 0.7 }); S.burst(t, { dur: 0.03, f: 900, q: 2.6, gain: 0.5 }); S.burst(t + 0.006, { dur: 0.05, f: 480, q: 3, gain: 0.34 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 900, f1: 160, gain: 0.2, attack: 0.01 }); },
  mtSwish(S, t, o = {}) { const k = 1 + 0.06 * ((o.i || 0) % 3); S.swish(t, { dur: 0.14, f0: 500 * k, fp: 1500 * k, f1: 700 * k, q: 0.9, gain: 0.18, peak: 0.6 }); },
  mtBreath(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 300, f1: 1400, q: 0.7, gain: 0.14, attack: 0.4 }); },
  mtAgain(S, t) { S.tone(t, 0.08, { type: 'triangle', f0: 330, f1: 320, gain: 0.05, attack: 0.004 }); S.tone(t + 0.1, 0.12, { type: 'triangle', f0: 330, f1: 320, gain: 0.05, attack: 0.004 }); },
  mtIntent(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 55, f1: 52, gain: 0.14, attack: 0.25 }); S.noise(t, 0.8, { filter: 'bandpass', f0: 200, f1: 120, q: 1.4, gain: 0.08, attack: 0.3 }); },
  mtGlint(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 2640, f1: 2600, gain: 0.04, attack: 0.01 }); S.tone(t + 0.01, 0.4, { type: 'sine', f0: 3960, f1: 3900, gain: 0.02, attack: 0.01 }); },
  mtSplit(S, t) { S.thump(t, { f0: 90, f1: 28, dur: 0.8, gain: 0.8 }); S.noise(t, 1.1, { filter: 'lowpass', f0: 3000, f1: 200, gain: 0.32, attack: 0.005 }); S.burst(t, { dur: 0.04, f: 1800, q: 1.2, gain: 0.4 }); },
  // the second form: knuckles, a heavy straight, a flat smack, a shove, a flex, the burst of the change, the breath let out, heavy feet
  mbJab(S, t) { S.thump(t, { f0: 200, f1: 80, dur: 0.08, gain: 0.5 }); S.burst(t, { dur: 0.016, f: 1400, q: 2.6, gain: 0.32 }); },
  mbPunch(S, t) { S.thump(t, { f0: 150, f1: 40, dur: 0.22, gain: 0.8 }); S.burst(t, { dur: 0.03, f: 900, q: 2, gain: 0.45 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1800, f1: 200, gain: 0.22, attack: 0.004 }); },
  mbSlap(S, t) { S.noise(t, 0.07, { filter: 'highpass', f0: 1800, f1: 1200, gain: 0.5, attack: 0.001 }); S.burst(t, { dur: 0.02, f: 2400, q: 1.4, gain: 0.3 }); },
  mbPush(S, t) { S.thump(t, { f0: 120, f1: 40, dur: 0.3, gain: 0.7 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 700, f1: 200, q: 0.8, gain: 0.3, attack: 0.01 }); },
  mbFlex(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.3, gain: 0.6 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 400, f1: 1600, q: 0.6, gain: 0.18, attack: 0.02 }); },
  mbBurst(S, t) { S.thump(t, { f0: 80, f1: 26, dur: 0.7, gain: 0.9 }); S.noise(t, 1.2, { filter: 'lowpass', f0: 4000, f1: 300, gain: 0.4, attack: 0.004 }); S.noise(t + 0.05, 1.4, { filter: 'highpass', f0: 3000, f1: 1200, gain: 0.12, attack: 0.05 }); },
  mbDeflate(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 1600, f1: 300, q: 0.7, gain: 0.16, attack: 0.05 }); },
  mbSlam(S, t) { S.thump(t, { f0: 70, f1: 22, dur: 0.9, gain: 1 }); S.noise(t, 1.3, { filter: 'lowpass', f0: 2600, f1: 120, gain: 0.5, attack: 0.003 }); S.burst(t, { dur: 0.05, f: 600, q: 1.4, gain: 0.5 }); },
  mbQuake(S, t, o = {}) { S.thump(t, { f0: 110 - (o.i || 0) * 8, f1: 40, dur: 0.3, gain: 0.55 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 900, f1: 300, q: 0.8, gain: 0.3, attack: 0.003 }); },
  mbJump(S, t) { S.thump(t, { f0: 140, f1: 50, dur: 0.24, gain: 0.6 }); S.swish(t + 0.05, { dur: 0.5, f0: 300, fp: 1400, f1: 2200, q: 0.8, gain: 0.16, peak: 0.3 }); },
  mbWhistle(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 1800, f1: 600, gain: 0.05, attack: 0.05 }); S.swish(t, { dur: 0.5, f0: 2400, fp: 1800, f1: 400, q: 0.8, gain: 0.2, peak: 0.85 }); },
  mbRun(S, t) { for (let k = 0; k < 3; k++) S.thump(t + k * 0.1, { f0: 120, f1: 45, dur: 0.1, gain: 0.45 }); },
  mbAirShot(S, t) { S.thump(t, { f0: 160, f1: 60, dur: 0.16, gain: 0.5 }); S.swish(t + 0.02, { dur: 0.34, f0: 600, fp: 2000, f1: 900, q: 0.7, gain: 0.24, peak: 0.6 }); },
  mbWhoosh(S, t) { S.swish(t, { dur: 0.16, f0: 500, fp: 1300, f1: 600, q: 0.9, gain: 0.12, peak: 0.5 }); },
  mbInhale(S, t) { S.noise(t, 1.0, { filter: 'bandpass', f0: 600, f1: 2200, q: 1.2, gain: 0.14, attack: 0.6 }); },
  mbShout(S, t) { S.tone(t, 0.7, { type: 'sawtooth', f0: 170, f1: 120, gain: 0.16, attack: 0.02 }); S.tone(t, 0.7, { type: 'square', f0: 255, f1: 180, gain: 0.06, attack: 0.02 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 1800, f1: 300, gain: 0.45, attack: 0.01 }); S.thump(t, { f0: 80, f1: 30, dur: 0.6, gain: 0.7 }); },
  mtHum(S, t) { S.tone(t, 1.6, { type: 'sine', f0: 220, f1: 222, gain: 0.07, attack: 0.3 }); S.tone(t, 1.6, { type: 'sine', f0: 330, f1: 331, gain: 0.04, attack: 0.4 }); },
  mbBlinkS(S, t) { S.swish(t, { dur: 0.12, f0: 900, fp: 3200, f1: 1200, q: 1.2, gain: 0.2, peak: 0.4 }); S.tone(t, 0.08, { type: 'sine', f0: 2400, f1: 3400, gain: 0.03 }); },
  mbStep(S, t) { S.thump(t, { f0: 110, f1: 45, dur: 0.12, gain: 0.45 }); },
  mtGood(S, t) { S.tone(t, 0.1, { type: 'triangle', f0: 392, f1: 392, gain: 0.05, attack: 0.004 }); S.tone(t + 0.09, 0.18, { type: 'triangle', f0: 523, f1: 523, gain: 0.05, attack: 0.004 }); },
});
