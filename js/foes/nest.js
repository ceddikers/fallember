'use strict';
// (plan 27 step 8) THE NEST, drawn: her moves' effects and sounds, the scripted fall (the ember's word, the gauges filling
// where they lie, everyone rising Kindled), her mark, her being brought down, and her music. Her moves and rules:
// js/foes/nest-moves.js. Her body and its poses: js/foes/nest-body.js (ART.nestMother).
// Effects at Sable's level (memory: vfx-sable-bar): each move has its own shapes; nothing borrowed for a climax.

// her end by the nest (plan 25 3.2, line "The end"): she doesn't fly off this time. A last rear, the legs going, and down
// over the nest with a wing spread across it
if (typeof FALL !== 'undefined') FALL.hunterNest = {
  len: 2.4, lie: 9,
  keys: [[0, 'ndRear', 0], [0.5, 'ndRear', 0.5, 'out'], [1.0, 'ndSag', 0.5, 'in'], [1.5, 'ndSag', 0.3], [2.4, 'down', 0.9, 'out']],
  cues: [[0.02, () => Sfx.play('huScreech')],
    [1.0, (V, v, t) => { Sfx.play('huLand'); Fx.dust({ x: v.x - 30, y: v.u.y, dir: -1, n: 9, t0: t }); Fx.dust({ x: v.x + 30, y: v.u.y, dir: 1, n: 9, t0: t }); LIFE.shake(V, t, 3, 0.3); }],
    [2.3, (V, v, t) => { Sfx.play('hnSettle'); Fx.dust({ x: v.x, y: v.u.y, dir: 1, n: 4, t0: t }); }]],
};

// ---------------------------------------------------------------- where her parts are (the drawn pose, on the stage)
// pick(J): a point of her skeleton (nmJoints); returns it on the stage, as she is drawn at fight time t
function hnPt(V, a, t, pick) {
  const av = V.of(a.actor); if (!av) return null;
  const A = ART.nestMother, K0 = actionKeys(a), K = A.keysOf ? A.keysOf(a, K0) : K0;
  const P = poseAt(K, NM_POSES, 'idle', V.dispTime(a, t)), J = nmJ3(P), q = J.T(pick(J)), c = Math.cos((P.yaw || 0) * D2R);
  const pp = a.nsPath ? nsPathAt(V, a, V.dispTime(a, t)) : null;          // (plan 39) a flying move: her place from its path
  const x0 = pp ? pp.x : lerp(a.actor.x, V.strikeAt(a).x, P.adv || 0) + V.pastOf(a, P), fl = pp && pp.flip != null ? pp.flip : (P.fl || 0) > 0.5;
  return { x: x0 + q.x * c * (fl ? -1 : 1), y: (pp ? pp.y - pp.up : av.y) + q.y };
}
const hnHead = J => nmSkull(J), hnBeakTip = J => nmBeak(J), hnTailEnd = J => J.tail[J.tail.length - 1], hnTipN = J => J.wingN.T;
const hnFeet = J => ({ x: (J.legN.ft.x + J.legF.ft.x) / 2, y: (J.legN.ft.y + J.legF.ft.y) / 2 });
// between turns (no move): where her head is, from the pose drawn last
function hnHeadNow(v) {
  if (!v || !v.p) return null;
  const J = nmJ3(v.p), q = J.T(nmSkull(J)), c = Math.cos((v.p.yaw || 0) * D2R);
  return { x: v.x + q.x * c * (v.flip ? -1 : 1), y: v.y + q.y };
}
// where a fighter is drawn now (it follows a swap or a fall: the unit's own place if it has no view)
const hnAtU = u => { const v = typeof View !== 'undefined' && View.of(u); return v ? { x: v.x, y: v.y + Math.min(0, v.lift || 0) } : { x: u.x, y: u.y }; };

// ---------------------------------------------------------------- colours
const HN_EL = ['#0a0c22', '#2a2c6a', '#5a58c8', '#a89cff', '#e2deff', '#ffffff'];          // her storm: violet-white
const HN_RED = ['#1a0406', '#5a0a10', '#a81822', '#e8443a', '#ffb0a0', '#ffffff'];          // the scar, and Reckoning
const HN_WOOD = ['#1a120c', '#3a281a', '#5a4026', '#8a6a44', '#c8a878'];
const HN_CLOUD = ['#05060c', '#0a0c16', '#121626', '#1c2236', '#2a3250', '#3c4670'];
const HN_STORM = [150, 130, 255], HN_REDL = [255, 70, 60];
const hnPx = (q, x, y, col) => { q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// a jagged fork from (x0, y0) down to (x1, y1), with side branches; k 0..1 how far it has come
function hnForkDraw(q, x0, y0, x1, y1, seed, k, pal, w) {
  const n = 18, pts = [[x0, y0]];
  for (let i = 1; i <= n; i++) { const s = i / n; pts.push([lerp(x0, x1, s) + (i < n ? (hash2(seed, i, 4401) - 0.5) * 16 * Math.sin(Math.PI * s) : 0), lerp(y0, y1, s)]); }
  const upto = Math.max(1, Math.round(n * k));
  for (let i = 0; i < upto; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    if (w > 1) { skLine(q, ax - 1, ay, bx - 1, by, pal[2]); skLine(q, ax + 1, ay, bx + 1, by, pal[2]); }
    skLine(q, ax, ay, bx, by, i % 5 === 2 ? pal[4] : pal[5]);
    if (hash2(seed, i, 4403) < 0.22 && i > 2) {          // a branch off it, short and dying out
      let px = ax, py = ay; const d = hash2(seed, i, 4405) < 0.5 ? -1 : 1;
      for (let j = 0; j < 4; j++) { const nx = px + d * (3 + hash2(seed, i * 7 + j, 4407) * 4), ny = py + 3 + hash2(seed, i * 5 + j, 4409) * 3; skLine(q, px, py, nx, ny, j < 2 ? pal[3] : pal[2]); px = nx; py = ny; }
    }
  }
}

// ---------------------------------------------------------------- the effects
if (typeof FX_KINDS !== 'undefined') {
  FX_FLOOR.add('hnTreeShadow'); FX_FLOOR.add('hnScorch'); FX_FLOOR.add('nmShadow');
  Object.assign(FX_KINDS, {
    // Thunder Wall: the cloud lit from inside for a blink, and her whole shape black against it. s: how big (how
    // near); she is always drawn facing the party
    hnSilh(q, e, u, dt) {
      if (dt > 0.22 && dt < 0.3) return;          // the double blink
      const k = dt < 0.06 ? 1 : dt < 0.22 ? 0.7 : 0.45 * (1 - u), R = 70 * e.s, cx = e.x, cy = e.y;
      // the lit cloud: a dithered glow, white in the middle to violet at the edge
      for (let y = -R * 0.6; y <= R * 0.6; y += 1) for (let x = -R; x <= R; x += 1) {
        const d = Math.hypot(x / R, y / (R * 0.6)); if (d > 1) continue;
        const n = hash2(Math.floor((cx + x) / 3), Math.floor((cy + y) / 2), 4411);
        if (bayer(cx + x, cy + y) > k * (1 - d) * (0.6 + 0.6 * n)) continue;
        hnPx(q, cx + x, cy + y, d < 0.35 ? '#ffffff' : d < 0.6 ? HN_EL[4] : d < 0.8 ? HN_EL[3] : HN_EL[2]);
      }
      // her shape: body, the swept wings, the long neck forward and the barbed tail, all in black
      q.fillStyle = '#04040a';
      const S = e.s * 1.6, B = (x, y) => [cx + x * S, cy + y * S];
      const tri = (a, b, c) => { const xs = [a[0], b[0], c[0]], ys = [a[1], b[1], c[1]]; for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        const s1 = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), s2 = (c[0] - b[0]) * (y - b[1]) - (c[1] - b[1]) * (x - b[0]), s3 = (a[0] - c[0]) * (y - c[1]) - (a[1] - c[1]) * (x - c[0]);
        if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) q.fillRect(x, y, 1, 1); } };
      tri(B(-10, -3), B(10, -3), B(0, 5)); tri(B(-12, 0), B(12, 0), B(0, -6));
      tri(B(-2, -4), B(16, -24), B(26, -20)); tri(B(-4, -4), B(20, -16), B(8, -2));          // the far wing, up and swept back
      tri(B(-2, 0), B(18, 14), B(26, 8));          // the near wing, down
      tri(B(-10, -2), B(-22, -8), B(-10, 2)); tri(B(-22, -9), B(-30, -10), B(-22, -6));          // neck and head, forward
      tri(B(10, 0), B(34, 6), B(10, 3)); tri(B(32, 4), B(38, 2), B(36, 9));          // tail and barb
      if (dt < 0.2) hnPx(q, cx - 27 * S, cy - 10 * S, '#ffc83a');          // the gold eye, a pinprick
    },
    // (2026-12-11) her shadow on the floor while she is up in the cloud: it finds the one she wants and circles in on them as
    // she circles above (who, not when: it closes in early and then just turns there)
    nmShadow(q, e, u, dt) {
      const T = e.tgt ? hnAtU(e.tgt) : null; if (T) { e.x = T.x; e.y = T.y; }
      const s = clamp(dt / Math.max(0.1, e.close || 0.8), 0, 1), R = lerp(54, 6, smooth(s)), an = dt * 2.4 + 1;
      const cx = e.x + Math.cos(an) * R, cy = e.y + 1 + Math.sin(an) * R * 0.28, rw = 20 + 6 * s, k = Math.min(clamp(dt / 0.3, 0, 1), 1 - clamp((dt - e.life + 0.15) / 0.15, 0, 1)) * 0.75;
      for (let yy = -Math.ceil(rw * 0.3); yy <= rw * 0.3; yy++) for (let xx = -rw; xx <= rw; xx++) {
        const d = Math.hypot(xx / rw, yy / (rw * 0.3)); if (d > 1) continue;
        if (d > 0.82) { if (bayer(cx + xx, cy + yy) < k * 0.55) hnPx(q, cx + xx, cy + yy, '#5a5c8c'); continue; }          // (a thin storm-lit rim, so it reads on the dark floor)
        if (bayer(cx + xx, cy + yy) > k * (1 - d * d) * 1.4) continue;
        hnPx(q, cx + xx, cy + yy, d < 0.5 ? '#000000' : '#04040c');
      }
    },
    // the cloud torn open where she goes up into it: rags thrown out round the hole, turning as they go
    nmHole(q, e, u, dt) {
      for (let i = 0; i < 40; i++) {
        const a0 = hash2(i, 1, 4471) * TAU, sp = 40 + hash2(i, 2, 4471) * 70, a = a0 + dt * (1.2 + hash2(i, 3, 4471)) * (i % 2 ? 1 : -1), r = 6 + sp * (1 - Math.exp(-dt * 3));
        const x = e.x + Math.cos(a) * r * 1.6, y = e.y + Math.sin(a) * r * 0.45, sz = 3 + hash2(i, 4, 4471) * 5, fade = 1 - u;
        for (let yy = -sz; yy <= sz; yy++) for (let xx = -sz * 1.5; xx <= sz * 1.5; xx++) {
          const d = Math.hypot(xx / 1.5, yy) / sz; if (d > 1 || bayer(x + xx, y + yy) > fade * (1 - d) * 1.4) continue;
          hnPx(q, x + xx, y + yy, yy < -sz * 0.3 ? HN_CLOUD[4] : HN_CLOUD[2]);
        }
      }
      if (dt < 0.25) for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; hnPx(q, e.x + Math.cos(a) * (10 + dt * 90), e.y + Math.sin(a) * (3 + dt * 25), dt < 0.1 ? '#ffffff' : HN_EL[3]); }
    },
    // torn cloud dragged out behind her as she bursts from the wall: dark rags along her path that slow and thin
    hnTorn(q, e, u, dt) {
      for (let i = 0; i < 26; i++) {
        const s = i / 25, born = s * 0.35; if (dt < born) continue;
        const a = dt - born, x = lerp(e.x0, e.x1, s) + a * 30 * (hash2(i, 1, 4413) - 0.2), y = lerp(e.y0, e.y1, s) - a * 8 + (hash2(i, 2, 4413) - 0.5) * 10;
        const r = (4 + hash2(i, 3, 4413) * 6) * (1 + a * 0.8), fade = 1 - u;
        for (let yy = -r; yy <= r; yy++) for (let xx = -r * 1.6; xx <= r * 1.6; xx++) {
          const d = Math.hypot(xx / 1.6, yy) / r; if (d > 1) continue;
          if (bayer(x + xx, y + yy) > fade * (1 - d) * 1.3) continue;
          hnPx(q, x + xx, y + yy, yy < -r * 0.3 ? HN_CLOUD[4] : HN_CLOUD[2]);
        }
      }
    },
    // Forked Sky's spark: it runs along the cloud's underside (y) from stop to stop, hissing, and holds at each
    hnSpark(q, e, u, dt) {
      const P = e.pts; let x = P[0][0], i = 0;
      while (i < P.length - 1 && dt >= P[i + 1][1]) i++;
      if (i < P.length - 1) { const s = clamp((dt - P[i][2]) / Math.max(0.01, P[i + 1][1] - P[i][2]), 0, 1); x = dt < P[i][2] ? P[i][0] : lerp(P[i][0], P[i + 1][0], smooth(s)); } else x = P[i][0];
      const y = e.y + Math.sin(dt * 40) * 1.5;
      // a crawl of light behind it along the cloud
      for (let j = 0; j < 22; j++) { const tx = x + (e.dir || 1) * j * 2 * -1, ty = y + (hash2(j, Math.floor(dt * 30), 4415) - 0.5) * 3; hnPx(q, tx, ty, j < 3 ? HN_EL[5] : j < 8 ? HN_EL[4] : j < 15 ? HN_EL[3] : HN_EL[2]); }
      for (let a = 0; a < 6; a++) { const an = a / 6 * TAU + dt * 20; hnPx(q, x + Math.cos(an) * 3, y + Math.sin(an) * 2, HN_EL[4]); }
      hnPx(q, x, y, '#ffffff'); hnPx(q, x + 1, y, '#ffffff'); hnPx(q, x, y - 1, '#ffffff');
    },
    // one fork: down out of the cloud onto them, white core, violet edge, a little forest of branches
    hnFork(q, e, u, dt) {
      if (u > 0.55 && Math.floor(dt * 30) % 2) return;
      hnForkDraw(q, e.x0, e.y0, e.x1, e.y1, e.seed, clamp(dt / 0.05, 0, 1), HN_EL, e.w || 2);
    },
    // the tree she tears out of the nest: carried under her feet (at), let go at rel, turning as it falls onto them;
    // broken on them, in two, for a moment
    // the tree she tears out of the nest: held crosswise in her beak (at), thrown at rel, turning end over end through the
    // air onto where its target stands now (e.tgt, read each frame: it follows a swap); broken on them, in two, for a moment
    hnTree(q, e, u, dt) {
      let x, y, an;
      const rel = e.rel, land = e.land, T = e.tgt ? hnAtU(e.tgt) : { x: e.x1, y: e.y1 };
      if (dt < rel) { const f = e.at(dt); if (!f) return; x = f.x + 6; y = f.y + 2; an = -0.15 + Math.sin(dt * 5) * 0.1; }
      else if (dt < land) {
        const s = (dt - rel) / (land - rel), f = e.from; x = lerp(f.x + 6, T.x, s); y = lerp(f.y + 2, T.y - 18, s) - Math.sin(Math.PI * s) * 46; an = -0.15 - s * 3.4;
      } else {
        // broken: two halves lying on them, tipping apart, fading
        const s = clamp((dt - land) / 0.5, 0, 1), a = 1 - clamp((dt - land - 0.6) / 0.6, 0, 1);
        if (a <= 0 || (a < 0.5 && Math.floor(dt * 24) % 2)) return;
        hnTrunk(q, T.x - 16 - s * 8, T.y - 6, 0.15 + s * 0.3, 30, e.seed);
        hnTrunk(q, T.x + 14 + s * 8, T.y - 4, Math.PI - 0.2 - s * 0.4, 26, e.seed + 1);
        return;
      }
      hnTrunk(q, x, y, an, 52, e.seed, true);
    },
    // its shadow on the floor under them, long, turning as the tree turns, darker as it comes
    hnTreeShadow(q, e, u, dt) {
      if (dt < e.rel || dt > e.land + 0.05) return;
      const T = e.tgt ? hnAtU(e.tgt) : { x: e.x1, y: e.y1 }, s = clamp((dt - e.rel) / (e.land - e.rel), 0, 1), an = -0.15 - s * 3.4, L = 12 + 18 * s, c = Math.cos(an), sn = Math.sin(an) * 0.3;
      for (let i = -L; i <= L; i++) { const x = lerp(e.from.x, T.x, s) + i * c, y = T.y + i * sn; for (let w = -2; w <= 2; w++) if (bayer(x, y + w) < 0.25 + 0.5 * s) hnPx(q, x, y + w, '#04040a'); }
    },
    // a scorch where a fork came down: a dark star on the rock that glows violet and goes out
    hnScorch(q, e, u, dt) {
      const k = 1 - u;
      for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + hash2(e.seed, i, 4417), L = 6 + hash2(e.seed, i, 4419) * 8; for (let j = 0; j < L; j++) { const x = e.x + Math.cos(an) * j, y = e.y + Math.sin(an) * j * 0.3; if (bayer(x, y) < k * (1 - j / L)) hnPx(q, x, y, j < 3 && u < 0.3 ? HN_EL[3] : '#0a0812'); } }
    },
    // Last Flight, above the cloud: clear night, stars, the wound, the sea of cloud below lit from inside; she hangs
    // small in the middle, then folds and drops. Silent. Covers the whole stage.
    hnAbove(q, e, u, dt) {
      const fin = clamp(dt / 0.35, 0, 1), fout = 1 - clamp((dt - (e.life - 0.3)) / 0.3, 0, 1), a = Math.min(fin, fout);
      if (a <= 0) return;
      q.save(); q.globalAlpha = a;
      const g = q.createLinearGradient(0, 0, 0, AH); g.addColorStop(0, '#04030c'); g.addColorStop(0.55, '#0c0a24'); g.addColorStop(1, '#1a1838');
      q.fillStyle = g; q.fillRect(0, 0, AW, AH);
      for (let i = 0; i < 160; i++) { const x = hash2(i, 1, 4425) * AW, y = hash2(i, 2, 4425) * AH * 0.7, tw = hash2(i, 3, 4425) < 0.2 ? 0.5 + 0.5 * Math.sin(dt * 5 + i) : 1; hnPx(q, x, y, tw > 0.6 ? '#e8e4ff' : '#7a76a8'); }
      // the wound, torn across the sky up and left, its glow breathing
      const wx = 170, wy = 70;
      for (let y = -40; y <= 40; y++) { const s = y / 40, w = 7 * (1 - s * s) * (0.75 + 0.25 * Math.sin(y * 0.9)), xo = wx + y * 0.32 + Math.sin(y * 0.4) * 1.5;
        for (let x = -w - 6; x <= w + 6; x++) { const d = Math.abs(x) - w; if (d > 6) continue; const col = d < -4 ? '#ffffff' : d < -1 ? '#ffb0a0' : d < 2 ? '#e8443a' : d < 4 ? '#8a1a2a' : '#3a0a18'; if (d > 2 && bayer(xo + x, wy + y) > 0.5) continue; hnPx(q, xo + x, wy + y, col); } }
      // the cloud sea below, lumpy, lit violet from inside where lightning runs
      for (let x = 0; x < AW; x++) {
        const top = 270 + Math.sin(x * 0.03 + dt * 0.4) * 10 + Math.sin(x * 0.11) * 4;
        for (let y = Math.floor(top); y < AH; y++) { const n = hash2(Math.floor(x / 4), Math.floor(y / 3), 4427), lit = Math.max(0, Math.sin(dt * 7 + x * 0.02)) > 0.97; q.fillStyle = y - top < 3 ? (lit ? HN_EL[3] : HN_CLOUD[5]) : n < 0.4 ? HN_CLOUD[3] : HN_CLOUD[2]; q.fillRect(x, y, 1, 1); }
      }
      // her: small, black, wings out, hanging; then tipping over and gone down through the cloud
      const tip = clamp((dt - (e.life - 0.7)) / 0.5, 0, 1), hx = AW / 2, hy = 150 + tip * tip * 180;
      q.fillStyle = '#020206';
      if (tip < 0.2) { for (let i = -22; i <= 22; i++) { const yy = hy - Math.abs(i) * 0.35 + (Math.abs(i) > 14 ? (Math.abs(i) - 14) * 0.6 : 0); q.fillRect(hx + i, yy, 1, 2); } q.fillRect(hx - 2, hy - 4, 4, 9); q.fillRect(hx - 1, hy + 5, 2, 8); }
      else { q.fillRect(hx - 2, hy - 10, 4, 18); q.fillRect(hx - 4, hy - 4, 8, 4); }
      q.restore();
    },
    // the storm twisting down after her: lit spiral arms closing on the stage
    hnSpiral(q, e, u, dt) {
      const k = 1 - u, cx = e.x, cy = 60;
      for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 120; i++) {
        const s = i / 120, an = arm / 3 * TAU + s * 7 - dt * 3, r = (1 - s) * 300 + 10;
        const x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.35 + s * 110;
        if (bayer(x, y) > k * 0.8) continue;
        const lit = Math.sin(dt * 9 + i * 0.3 + arm) > 0.9;
        hnPx(q, x, y, lit ? HN_EL[4] : HN_CLOUD[4]); hnPx(q, x + 1, y, lit ? HN_EL[3] : HN_CLOUD[3]);
      }
    },
    // the marked one's eye: a small red eye over them, open, pulsing
    hnEyeIcon(q, e, u, dt) {
      const x = Math.round(e.x), y = Math.round(e.y), p = e.p;
      const lid = [[-4, 0], [-3, -1], [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2], [3, -1], [4, 0], [3, 1], [2, 2], [1, 2], [0, 2], [-1, 2], [-2, 2], [-3, 1]];
      for (const [dx, dy] of lid) hnPx(q, x + dx, y + dy, HN_RED[p > 0.5 ? 3 : 2]);
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1]]) hnPx(q, x + dx, y + dy, '#1a0406');
      hnPx(q, x, y, HN_RED[p > 0.5 ? 5 : 4]); hnPx(q, x - 1, y, HN_RED[3]); hnPx(q, x + 1, y, HN_RED[3]);
      hnPx(q, x - 5, y - 3, HN_RED[2]); hnPx(q, x + 5, y - 3, HN_RED[2]);          // the scar's two ends either side
    },
    // the fall: a fighter's gauge fills where they lie, a column of their own fire growing up out of them
    hnGauge(q, e, u, dt) {
      const T = e.T, fill = clamp(dt / 0.6, 0, 1), flare = clamp((dt - 0.6) / 0.4, 0, 1), fade = 1 - clamp((dt - 1.4) / (e.life - 1.4), 0, 1);
      const H = Math.round(34 * smooth(fill) + 10 * Math.sin(flare * Math.PI));
      for (let y = 0; y < H; y++) {
        const s = y / Math.max(1, H), w = Math.round((7 - 4 * s) * (0.8 + 0.4 * Math.sin(dt * 14 + y * 0.6)));
        for (let x = -w; x <= w; x++) {
          const d = Math.abs(x) / (w + 0.5), heat = (1 - d) * (1 - s * 0.7);
          if (bayer(e.x + x, e.y - y) > fade * (heat * 1.4 + 0.1)) continue;
          hnPx(q, e.x + x + Math.sin(dt * 9 + y * 0.4) * s * 2, e.y - y, heat > 0.75 ? T[4] : heat > 0.5 ? T[3] : heat > 0.25 ? T[2] : T[1]);
        }
      }
    },
  });
}
// a dead tree: a crooked trunk, thick at the root and worn to a stub, bark in long ridges, dark under and lit on top; the
// roots torn up at one end, snapped limbs along it (whole: the full tree; redrawn v0.89.1, plan 43)
function hnTrunk(q, x, y, an, L, seed, whole) {
  const c = Math.cos(an), s = Math.sin(an), up = c >= 0 ? 1 : -1, limb = (i0, w0, a0, l0, r0) => {
    let px = x + i0 * c - w0 * s, py = y + i0 * s + w0 * c, a2 = a0; const P = [{ x: px, y: py }];
    for (let j = 0; j < 4; j++) { a2 += (hash2(seed, i0 * 3 + j, 4437) - 0.5) * 0.9; px += Math.cos(a2) * l0 / 4; py += Math.sin(a2) * l0 / 4; P.push({ x: px, y: py }); }
    efStreak(q, P, k => r0 * (1 - k * 0.75), ['#1a120c', '#4a3624']);
  };
  if (whole) { for (let k = 0; k < 7; k++) limb(-L / 2 + 2, (k - 3) * 1.1, an + Math.PI + (k - 3) * 0.42, 9 + hash2(k, seed, 4435) * 11, 2.2); for (let k = 0; k < 4; k++) limb(-L * 0.12 + k * L * 0.17, 0, an + (k % 2 ? -1 : 1) * (0.7 + 0.5 * hash2(k, seed, 4439)), 10 + hash2(k, seed, 4441) * 10, 2); }
  for (let i = -L / 2; i <= L / 2; i += 0.7) {
    const t = (i + L / 2) / L, r = (whole ? 5.6 - 2.6 * t : 4.2 - t) + (efNoise(i * 0.22, seed, 61) - 0.5) * 2, b = Math.sin(t * 5 + seed) * 2;
    if (t > 0.93 && hash2(Math.round(i * 2), seed, 4443) < 0.35) continue;          // (the broken end)
    for (let w = -r; w <= r; w += 0.7) { const l = -w * up / r, n = efNoise(i * 0.12, w * 0.8, seed + 63); hnPx(q, x + i * c - (w + b) * s, y + i * s + (w + b) * c, Math.abs(w) > r - 0.8 ? (l > 0.5 ? '#8a7058' : '#140e0a') : n < 0.36 ? '#1e150e' : l > 0.45 ? (n > 0.6 ? '#9a7c5a' : '#6e543c') : l > -0.2 ? '#4a3624' : '#2c2018'); }
  }
}

// a move that hits the ones beside its target with what its blow sets off (m.nsStay: Tail Hammer's cracks, Last Flight's
// shock) keeps her where she struck the first, though the engine turns a.target to each blow's own
if (typeof View !== 'undefined') {
  const sa0 = View.strikeAt;
  View.strikeAt = function (a) {
    if (!(a && a.move && a.move.nsStay && a.nsMain && a.nsMain !== a.target)) return sa0.call(this, a);
    const t = a.target; a.target = a.nsMain; const r = sa0.call(this, a); a.target = t; return r;
  };
}

// ---------------------------------------------------------------- her strikes' own effects (2026-12-10, her new body)
const HN_VIO = ['#120826', '#361a74', '#6a36cc', '#a47cff', '#d8ccff', '#ffffff'];          // her violet, dark to white
const HN_ROCK = ['#0e0c12', '#2a2630', '#4a4452', '#7a7482', '#a8a2b0'];
if (typeof FX_KINDS !== 'undefined') {
  if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('nmCrack');
  Object.assign(FX_KINDS, {
    // Eye Wall: a wall of wind and rain driven across the stage, its front a pale bending sheet, streaks dragged behind
    nmGust(q, e, u, dt) {
      const sp = (e.x1 - e.x0) / Math.max(0.05, e.hit - e.t0), fx = e.x0 + sp * dt, fade = 1 - clamp((dt - (e.life - 0.25)) / 0.25, 0, 1), H = 130;
      for (let i = 0; i < 90; i++) {
        const yy = e.y0 - hash2(i, 1, 4461) * H, back = hash2(i, 2, 4461) * 90, x = fx - Math.sign(sp) * back, L = 6 + hash2(i, 3, 4461) * 12;
        if (x < -20 || x > AW + 20) continue;
        if (bayer(x, yy) > fade * (1 - back / 100) * 1.4) continue;
        skLine(q, x, yy, x - Math.sign(sp) * L, yy - L * 0.25, back < 12 ? '#e2e8ff' : back < 40 ? '#a8b4e0' : '#5a648c');
      }
      // the front itself: a bowed sheet, brightest at its middle height
      for (let yy = e.y0 - H; yy <= e.y0; yy++) {
        const s = (e.y0 - yy) / H, x = fx + Math.sin(s * Math.PI) * -Math.sign(sp) * 10;
        if (bayer(x, yy) < fade * 0.8) hnPx(q, x, yy, s > 0.3 && s < 0.7 ? '#f0f4ff' : '#a8b4e0');
      }
    },
  });
}

// ---------------------------------------------------------------- her moves' effects, her storm, her mark
if (typeof ART !== 'undefined' && ART.nestMother) {
  // struck: chips of her dark scale, a few with a glint of violet
  ART.nestMother.hitFx = function (v, t, dir, k, c) {
    Fx.add({ type: 'scales', life: 1.2, x: c.x + dir * 6, y: c.y - 6, dir, n: Math.round(8 + 10 * k), floorY: v.y + 2, hot: k > 0.6, t0: t });
  };
  // her storm over the stage while she lives (only the first of her draws it), and the red eye over the one she marked
  ART.nestMother.state = function (v, p, t, a) {
    const F = View.F, N = F && F.nest;
    const first = View.vis.find(w => w.art === ART.nestMother && (!w.u.down || w.fallT == null || t - w.fallT < 4));
    if (first === v) {
      const k = huStormK(v, t);
      if (k > 0.01) {
        const slot = Math.floor((t + 3) / 7), at = slot * 7 - 3 + hash2(slot, 1, 85) * 2.5, lit = t >= at && t < at + 0.14 ? 1 : 0;
        if (v.huFlash !== slot && t >= at && t < at + 0.3) {
          v.huFlash = slot;
          Fx.kind('huFar', { x: Math.round(40 + hash2(slot, 2, 85) * (AW - 80)), t0: at, life: 0.32, seed: slot });
          View.lights.push({ x: AW / 2, y: 20, r: 330, col: [150, 140, 240], a: 0.16 * k, t0: at, life: 0.22 });
          Sfx.play('huFarThunder', 0.4 + hash2(slot, 3, 85) * 0.5);
        }
        Fx.kind('huVeil', { t0: t, life: 1 / 30, k, lit });
        Fx.kind('huRainAll', { t0: t, life: 1 / 30, k });
      }
    }
    if (!N || v.u !== N.u || v.u.down) return;
    const mk = N.marked;
    if (mk && !mk.down && F.units.includes(mk)) {
      const mv = View.of(mk), A = mv && mv.art;
      if (mv) Fx.kind('hnEyeIcon', { x: mv.x, y: mk.y - ((A && A.tall) || 60) - 14 + Math.round(Math.sin(t * 3) * 1.5), p: 0.5 + 0.5 * Math.sin(t * 6), t0: t, life: 1 / 30 });
      const h = hnHeadNow(v);
      if (h && !(a && a.actor === v.u)) View.lights.push({ x: h.x, y: h.y, r: 18, col: HN_REDL, a: 0.3 + 0.1 * Math.sin(t * 6), t0: t, life: 1 / 30 });
    }
  };
  // brought down by a Kindled perfect block of a dive: the rest of it is her knocked out of the air and scrabbling up
  const HN_KNOCK = { nwlRise: 'nkKnocked', nwHome: 'nkCrawl', npLand: 'nkCrawl', home: 'nkGround' };
  ART.nestMother.keysOf = function (a, K) {
    if (!a.nsGround) return K;
    const T0 = a.nsGroundT != null ? a.nsGroundT : -1e9, dive = NEST_DIVES.has(a.id);
    const K2 = K.map(q => Object.assign({}, q, { pose: dive ? HN_KNOCK[q.pose] || q.pose : q.t <= T0 ? q.pose : q.t < T0 + 0.45 ? 'nkKnocked' : HN_KNOCK[q.pose] || 'nkGround' }));
    K2.move = K.move;
    return K2;
  };
  ART.nestMother.actFx = function (V, a, t, due, dir) {
    const id = a.id; if (!/^hn/.test(id)) return;
    const t0 = a.t0, bl = a.blows, tvOf = b => b.tgt || a.target, y = a.actor.y, ax = a.actor.x;
    const at = b => hnAtU(tvOf(b));
    const flash = (T, x, yy, r, k, col) => { V.lights.push({ x, y: yy, r, col: col || [200, 196, 255], a: k, t0: T, life: 0.16 }); };
    // (v0.89.1, plan 43) wet dust kicked up at a place: a low heap, leaning dir
    const puff = (T, x, yy, w, h, o) => Fx.kind('esPuff', Object.assign({ x, y: yy + 3, w, h, low: true, n: 6, tones: NV_WET, t0: T, life: 0.9 }, o));
    const feathers = (T, x, yy, n, o) => Fx.kind('nvFeather', Object.assign({ x, y: yy, gy: y, n, t0: T, life: 3 }, o));
    const beat = (key, T, x, n = 6) => { if (!due(key, T)) return; Sfx.play('huBeat', T - t); if (x != null) { puff(T, x, y, 30 + n * 2, 12 + n); Fx.kind('nvWave', { x, y: y + 2, r0: 12, r1: 60 + n * 4, h: 10, t0: T, life: 0.5 }); } };
    const land = (key, T, x, yy, big, red) => {
      if (!due(key, T)) return;
      Sfx.play('huLand', T - t);
      V.shake = { t0: T, amp: big ? 5 : 3, down: true, len: 0.3 };
      V.lights.push({ x, y: yy - 30, r: 80, col: red ? HN_REDL : HN_STORM, a: big ? 0.26 : 0.12, t0: T, life: 0.22 });
      Fx.kind('nvWave', { x, y: yy + 2, r0: 10, r1: big ? 130 : 66, h: big ? 24 : 12, t0: T, life: big ? 0.75 : 0.5 });
      puff(T, x + 6, yy, big ? 62 : 38, big ? 30 : 15, { life: big ? 1.2 : 0.9 });
    };
    // (v0.89.1, plan 43) the air she cuts: the sheet between the way two parts of her go (o: the end, i: nearer her body),
    // from T0 to T1, sampled finely; it is only drawn as they pass
    const track = (pick, T0, T1) => { const P = []; for (let T = T0; T <= T1 + 1e-6; T += 1 / 75) { const q = hnPt(V, a, T, pick); if (q) P.push({ x: q.x, y: q.y, t: T - T0 }); } return P; };
    const sweep = (key, o, i, T0, T1, x) => { if (due(key, T0)) { const O = track(o, T0, T1), I = track(i, T0, T1); if (O.length > 3 && O.length === I.length) Fx.kind('nvSweep', Object.assign(nvRound(O, I), { t0: T0, life: T1 - T0 + 0.16 }, x)); } };
    // (2026-12-11) the climb shared by Thunder Wall and Last Flight: the spring, two downstrokes throwing rain off her
    // wingtips, and the cloud opening where she goes in
    const climb = (big) => {
      if (due('spring', t0 + 0.5)) { Sfx.play('huBuffet', t0 + 0.5 - t); V.shake = { t0: t0 + 0.5, amp: big ? 4 : 3, down: true, len: 0.3 }; Fx.ring({ x: ax, y: y + 1, r0: 10, r1: big ? 90 : 70, ry: 0.3, life: 0.45, t0: t0 + 0.5, tones: ['#e2e8ff', '#8a94c8', '#3a4266'] }); Fx.dust({ x: ax - 24, y, dir: -1, n: 14, t0: t0 + 0.5 }); Fx.dust({ x: ax + 24, y, dir: 1, n: 14, t0: t0 + 0.5 }); }
      [0.5, 0.82, 1.14].forEach((T, i) => {
        if (!due('dn' + i, t0 + T)) return;
        Sfx.play(i ? 'nmWing' : 'huBeat', t0 + T - t);
        for (const pick of [hnTipN, J => J.wingF.T]) { const w = hnPt(V, a, t0 + T, pick); if (w) Fx.sparks({ x: w.x, y: w.y, dx: 0.2, dy: 1, n: 10, speed: 160, life: 0.35, t0: t0 + T, tones: ['#e2e8ff', '#a8b4e0', '#5a648c'] }); }
      });
      if (due('hole', t0 + 1.55)) { const h = hnPt(V, a, t0 + 1.5, hnHead), hx = h ? h.x : ax; Fx.kind('nmHole', { x: hx, y: 16, t0: t0 + 1.55, life: 1.2 }); flash(t0 + 1.55, hx, 20, 90, 0.35); Sfx.play('huGale', t0 + 1.55 - t); }
    };
    // a stoop: the air torn along the line her chest comes down
    const stoopTrail = (key, T0, T1, x) => { if (due(key, T0)) { const pts = track(J => J.B(40, -70), T0, T1); if (pts.length > 3) Fx.kind('nvStoop', Object.assign({ pts, t0: T0, life: T1 - T0 + 0.22 }, x)); } };
    if (id === 'hnPounce') {
      // (v0.89.1, plan 43) off: the downstroke that throws her flattens the rain behind her; on: both feet rake down, the
      // rock takes the claws; then the beak, and a few black feathers come down after it all
      if (due('gath', t0 + 0.3)) Fx.kind('nvWave', { x: ax, y: y + 2, r0: 10, r1: 44, h: 7, t0: t0 + 0.3, life: 0.4 });
      beat('off', t0 + 0.6, ax, 10);
      if (due('offp', t0 + 0.6)) Fx.spray({ x: ax + 10, y: y - 4, ang: 30, spread: 0.6, n: 16, speed: 220, life: 0.4, t0: t0 + 0.6, tones: NV_RAIN.slice().reverse() });
      const b1 = bl[0], b2 = bl[1];
      if (b1 && due('rake', b1.L)) {
        const p = at(b1);
        Fx.kind('nmRake', { x: p.x + 2, y: p.y - 22, dir, t0: b1.L - 0.03, life: 0.36 });
        Fx.kind('nvGouge', { x: p.x + 14, y: p.y + 2, dir, t0: b1.L, life: 3 });
        Fx.kind('esChunks', { x: p.x + 14, y: p.y + 2, n: 7, v: 130, wide: 0.8, dir: dir * 0.3, tones: NV_STONE, t0: b1.L, life: 0.9 });
        puff(b1.L, p.x + 18, p.y, 40, 20); Fx.kind('nvWave', { x: p.x + 14, y: p.y + 2, r0: 10, r1: 62, h: 13, t0: b1.L, life: 0.5 });
        flash(b1.L, p.x, p.y - 18, 46, 0.22); V.shake = { t0: b1.L, amp: 3, down: true, len: 0.2 };
      }
      if (b2 && due('peck', b2.L - 0.03)) Fx.kind('nmPeck', { x: at(b2).x + 2, y: at(b2).y - 20, dir, t0: b2.L - 0.03, life: 0.2 });
      if (b2 && due('peckh', b2.L)) {
        const p = at(b2);
        Fx.spray({ x: p.x, y: p.y - 18, ang: dir < 0 ? 150 : 30, spread: 0.9, n: 14, speed: 230, life: 0.34, t0: b2.L, tones: HN_VIO.slice(1, 5).reverse() });
        flash(b2.L, p.x, p.y - 22, 40, 0.25); V.shake = { t0: b2.L, amp: 3.5, down: true, len: 0.22 };
        feathers(b2.L, p.x + 24, p.y - 60, 5, { gy: p.y });
      }
      const L2 = b2 ? b2.L : b1 ? b1.L : t0 + 1.4;
      if (b2) beat('kick', L2 + 0.2, null);
      if (a.done) land('home', a.lastL + (a.tailLate || 0) + (a.move.nsShift || 0) + 0.94, ax, y, false);
    }
    if (id === 'hnWing') {
      const b0 = bl[0], bz = bl[bl.length - 1];
      beat('bound', t0 + 0.2, ax);
      if (due('rear', t0 + 0.75)) Sfx.play('huBuffet', t0 + 0.75 - t);
      // (v0.89.1, plan 43) as she rears the rain is drawn up after the wing; the whole wing comes over as one sheet of torn
      // air, each feather cutting its own line; the floor bursts along where it lands and the water runs on past
      if (b0 && due('up', t0 + 0.62)) { const s = hnPt(V, a, t0 + 0.62, hnFeet); if (s) { const y2 = V.strikeAt(a).y; puff(t0 + 0.6, s.x, y2, 40, 16); Fx.kind('nvWave', { x: s.x, y: y2 + 2, r0: 10, r1: 54, h: 10, t0: t0 + 0.6, life: 0.45 }); } }
      if (b0) sweep('arc', hnTipN, J => J.wingN.E, b0.L - 0.13, b0.L + 0.04, { slat: 5, w: 0.6, keep: 0.11 });
      bl.forEach((b, i) => {
        if (!due('hit' + i, b.L)) return;
        const p = at(b);
        Fx.spray({ x: p.x + 6, y: p.y - 10, ang: dir < 0 ? 165 : 15, spread: 0.5, n: 26, speed: 330, life: 0.4, t0: b.L, tones: NV_RAIN.slice().reverse() });
        puff(b.L, p.x - dir * -22, p.y, 66, 30, { dir, life: 1.1 }); puff(b.L + 0.05, p.x + dir * 46, p.y, 44, 18, { life: 1 });
        Fx.kind('nvWave', { x: p.x, y: p.y + 2, r0: 12, r1: 104, h: 20, t0: b.L, life: 0.6 });
        Fx.kind('esChunks', { x: p.x, y: p.y + 2, n: 8, v: 170, wide: 0.5, dir: dir * 0.8, tones: NV_STONE, t0: b.L, life: 0.9 });
        feathers(b.L, p.x - dir * 14, p.y - 40, 9, { dir, gy: p.y, wide: 120 });
        flash(b.L, p.x, p.y - 16, 46, 0.2);
        V.shake = { t0: b.L, amp: i ? 2 : 4, down: true, len: 0.24 };          // (the wing's weight on the first, less on the rest)
      });
      if (a.done) land('home', a.lastL + (a.tailLate || 0) + (a.move.nsShift || 0) + 0.62, ax, y, false);
    }
    if (id === 'hnTail') {
      const b0 = bl[0];
      beat('hop', t0 + 0.2, ax);
      if (due('turn', t0 + 0.7)) Sfx.play('huLash', t0 + 0.7 - t);
      // (v0.89.1, plan 43) as she comes round her feet skid the wet off the floor; the tail rises dripping; it comes down
      // as one heavy crescent and the rock breaks under it: slabs, a pit that stays, the wet thrown up in a wall
      if (due('drag', t0 + 0.78)) { const s = hnPt(V, a, t0 + 0.8, hnFeet); if (s) { const y2 = V.strikeAt(a).y; puff(t0 + 0.78, s.x, y2, 46, 16); Fx.kind('nvWave', { x: s.x, y: y2 + 2, r0: 10, r1: 58, h: 9, t0: t0 + 0.78, life: 0.45 }); } }
      if (b0) [0.36, 0.28, 0.2].forEach((k, i) => { if (due('drip' + i, b0.L - k)) { const s = hnPt(V, a, b0.L - k, hnTailEnd); if (s) Fx.sparks({ x: s.x, y: s.y, dx: 0, dy: 1, n: 5, speed: 70, life: 0.45, t0: b0.L - k, tones: NV_RAIN.slice(1).reverse() }); } });
      if (b0 && due('slam', b0.L)) {
        const p = at(b0);
        V.shake = { t0: b0.L, amp: 5, down: true, len: 0.32 };
        Fx.kind('nvPit', { x: p.x + 2, y: p.y + 3, r: 34, n: 9, t0: b0.L, life: 3.4 });
        Fx.kind('nvWave', { x: p.x, y: p.y + 2, r0: 10, r1: 118, h: 26, t0: b0.L, life: 0.7 });
        Fx.kind('esChunks', { x: p.x, y: p.y + 2, n: 15, v: 235, wide: 0.75, tones: NV_STONE, t0: b0.L, life: 1.5 });
        puff(b0.L, p.x + 8, p.y, 56, 34, { life: 1.3 });
        Fx.burst({ x: p.x, y: p.y - 14, r: 10, life: 0.26, t0: b0.L, tones: ['#ece6ff', '#c0a4f8', '#9a6cf0', '#7448cc', '#3c2488', '#1c1040'] });
        flash(b0.L, p.x, p.y - 20, 60, 0.22, HN_STORM);
      }
      // the cracks run out to the ones beside them, each set off a moment before it reaches them (their blows can be held back)
      bl.slice(1).forEach((b, i) => { if (b0 && due('crk' + i, b.L - 0.1)) { const p = at(b0), q2 = at(b); Fx.kind('nmCrack', { x0: p.x, y0: p.y + 1, x1: q2.x, y1: q2.y + 1, tgt: tvOf(b), grow: 0.1, hit: b.L, seed: 7 + i, t0: b.L - 0.1, life: 1.4 }); } });
      bl.slice(1).forEach((b, i) => { if (due('side' + i, b.L)) { const q2 = at(b); Fx.kind('esChunks', { x: q2.x, y: q2.y + 2, n: 8, v: 190, wide: 0.5, tones: NV_STONE, t0: b.L, life: 1 }); puff(b.L, q2.x, q2.y, 34, 18); } });
      if (a.done) land('home', a.lastL + (a.tailLate || 0) + (a.move.nsShift || 0) + 0.84, ax, y, false);
    }
    if (id === 'hnToss') {
      const b = bl[0]; if (!b) return;
      const grip = t0 + 0.7, rel = b.L - 0.58;
      if (due('rip', grip)) { Sfx.play('hnRip', grip - t); V.shake = { t0: grip, amp: 2.5, len: 0.4 }; const f = hnPt(V, a, grip, hnBeakTip); if (f) { Fx.kind('esChunks', { x: f.x, y, n: 10, v: 190, wide: 0.9, tones: NV_BARK, t0: grip, life: 1.2 }); puff(grip, f.x, y, 44, 24); } }
      // (v0.89.1, plan 43) earth and sticks fall off it as she hauls it up
      [0.84, 0.98, 1.12].forEach((k, i) => { if (due('crumb' + i, t0 + k)) { const f = hnPt(V, a, t0 + k, hnBeakTip); if (f) Fx.sparks({ x: f.x + (i - 1) * 16, y: f.y + 4, dx: 0.1, dy: 1, n: 7, speed: 60, life: 0.5, t0: t0 + k, tones: NV_BARK }); } });
      if (due('tree', grip)) {
        const p = at(b), carry = dt => hnPt(V, a, grip + dt, hnBeakTip), from = hnPt(V, a, rel, hnBeakTip) || { x: p.x, y: p.y - 100 };
        const E = { at: carry, from, tgt: tvOf(b), rel: rel - grip, land: b.L - grip, x0: from.x, y0: from.y, x1: p.x, y1: p.y, hit: b.L, seed: 5, t0: grip, life: b.L - grip + 1.3 };
        Fx.kind('hnTree', E); Fx.kind('hnTreeShadow', Object.assign({}, E));
      }
      if (due('haul', t0 + 1.0)) Sfx.play('huBuffet', t0 + 1.0 - t);
      if (due('drop', rel)) Sfx.play('hnWhoosh', rel - t);
      if (due('hit', b.L)) {
        const p = at(b);
        Sfx.play('hnTree', b.L - t); V.shake = { t0: b.L, amp: 5, down: true, len: 0.35 };
        // (v0.89.1, plan 43) it bursts on them: long splinters both ways, lumps of the trunk that bounce and lie, a wall of wet dust
        Fx.spray({ x: p.x - 4, y: p.y - 18, ang: 158, spread: 0.5, n: 20, speed: 330, life: 0.42, t0: b.L, tones: ['#d8b888', '#a8845a', '#6a4c32', '#3a281a'] });
        Fx.spray({ x: p.x + 4, y: p.y - 18, ang: 32, spread: 0.6, n: 16, speed: 270, life: 0.42, t0: b.L, tones: ['#d8b888', '#a8845a', '#6a4c32', '#3a281a'] });
        Fx.kind('esChunks', { x: p.x, y: p.y + 2, n: 16, v: 240, wide: 0.9, tones: NV_BARK, t0: b.L, life: 2 });
        Fx.kind('nvWave', { x: p.x, y: p.y + 2, r0: 12, r1: 110, h: 22, t0: b.L, life: 0.65 });
        puff(b.L, p.x + 6, p.y, 64, 32, { life: 1.3 }); flash(b.L, p.x, p.y - 20, 50, 0.16, [255, 214, 160]);
      }
      bl.slice(1).forEach((q2, i) => { if (due('sp' + i, q2.L - 0.12)) { const p = at(b), p2 = at(q2), dx = p2.x - p.x, dy = p2.y - 16 - (p.y - 16), d = Math.hypot(dx, dy) || 1; Fx.sparks({ x: p.x, y: p.y - 16, dx: dx / d, dy: dy / d - 0.1, n: 14, speed: Math.max(260, d / 0.12), life: 0.14, t0: q2.L - 0.12, tones: HN_WOOD.slice(2) }); } });          // (the splinters fly from the tree to them, arriving as they land)
    }
    if (id === 'hnMark') {
      if (due('scar', t0 + 0.5)) {
        const h = hnPt(V, a, t0 + 0.5, hnHead);
        if (h) { Fx.sparks({ x: h.x, y: h.y, dx: 0, dy: -1, n: 8, speed: 40, t0: t0 + 0.5, tones: [HN_RED[4], HN_RED[3], HN_RED[2]] }); }
        // (v0.89.1, plan 43) and over the stage, in the cloud, the same eye opens and finds the one she wants
        Fx.kind('nvEye', { x: AW / 2 - 10, y: 126, tgt: a.target, t0: t0 + 0.45, life: 1.45 }); V.lights.push({ x: AW / 2 - 10, y: 126, r: 130, col: HN_REDL, a: 0.08, t0: t0 + 0.45, life: 1.4 });
        Fx.kind('nvWave', { x: ax, y: y + 2, r0: 12, r1: 64, h: 9, t0: t0 + 0.78, life: 0.5 });
        Sfx.play('hnGlare', t0 + 0.5 - t);
      }
      if (t > t0 + 0.5 && t < t0 + 1.7) { const h = hnPt(V, a, t, hnHead), f9 = Math.floor(t * 30); if (h) { V.lights.push({ x: h.x, y: h.y, r: 34, col: HN_REDL, a: 0.4 * Math.sin((t - t0 - 0.5) / 1.2 * Math.PI), t0: t, life: 1 / 30 }); if (f9 % 2 === 0 && due('gl' + f9, t)) Fx.sparks({ x: h.x + 3, y: h.y - 5, dx: 0.8, dy: -0.7, n: 2, speed: 50, life: 0.45, t0: t, tones: [HN_RED[4], HN_RED[3], HN_RED[2]] }); } }
    }
    if (id === 'hnReck' || id === 'hnReckMiss') {
      if (due('leap', t0 + 0.45)) { Sfx.play('huBuffet', t0 + 0.45 - t); V.shake = { t0: t0 + 0.45, amp: 3, down: true, len: 0.25 }; puff(t0 + 0.45, ax, y, 56, 26); Fx.kind('nvWave', { x: ax, y: y + 2, r0: 14, r1: 110, h: 18, t0: t0 + 0.45, life: 0.6 }); feathers(t0 + 0.5, ax, y - 60, 6); }
      // (v0.89.1, plan 43) hanging there, the scar on her face bleeds red light that runs back off her head in the wind
      { const L9 = id === 'hnReck' && bl[0] ? bl[0].L : t0 + 2.22, f9 = Math.floor(t * 30); if (t > t0 + 1.0 && t < L9 - 0.05 && due('scar' + f9, t)) { const h = hnPt(V, a, t, hnHead); if (h) Fx.sparks({ x: h.x + 4, y: h.y - 4, dx: 0.9, dy: -0.5, n: 2, speed: 70, life: 0.4, t0: t, tones: [HN_RED[4], HN_RED[3], HN_RED[2]] }); } }
      beat('b2', t0 + 0.76, null);
      const L = id === 'hnReck' && bl[0] ? bl[0].L : t0 + 2.22, p = id === 'hnReck' && bl[0] ? at(bl[0]) : hnAtU(a.target);
      if (due('cry', L - 0.9)) { Sfx.play('huCry', L - 0.9 - t); const h = hnPt(V, a, L - 0.9, hnHead); if (h) V.lights.push({ x: h.x, y: h.y, r: 50, col: HN_REDL, a: 0.4, t0: L - 0.9, life: 0.3 }); }
      stoopTrail('trail', L - 0.26, L, { tones: NV_TORNR, w: 26 });
      if (id === 'hnReck') {
        land('land', L, p.x, p.y, true, true);
        if (due('rake', L)) {
          Fx.kind('nmRake', { x: p.x, y: p.y - 24, dir, red: true, size: 1.35, t0: L - 0.02, life: 0.42 });
          Fx.kind('nvPit', { x: p.x + 4, y: p.y + 3, r: 44, n: 11, glow: HN_RED, cool: 1.5, t0: L, life: 3.6 }); Fx.kind('nvGouge', { x: p.x + 20, y: p.y + 8, dir, t0: L, life: 3.4 });
          Fx.kind('esChunks', { x: p.x, y: p.y + 2, n: 18, v: 270, wide: 0.8, tones: NV_STONE, t0: L, life: 1.8 });
          Fx.spray({ x: p.x, y: p.y - 10, ang: 90, spread: 1.2, n: 24, speed: 300, life: 0.45, t0: L, tones: [HN_RED[4], HN_RED[3], HN_RED[2], HN_RED[1]] });
          feathers(L, p.x + 10, p.y - 50, 12, { gy: p.y, wide: 130, up: 80 });
        } if (a.done) land('home', a.lastL + (a.tailLate || 0) + (a.move.nsShift || 0) + 0.97, ax, y, false); }
      else if (due('crash', L)) { land('crashL', L, p.x, p.y, true); Fx.kind('nvPit', { x: p.x + 4, y: p.y + 3, r: 38, n: 9, t0: L, life: 3.4 }); Fx.kind('esChunks', { x: p.x, y: p.y + 2, n: 14, v: 230, wide: 0.9, dir: dir * 0.5, tones: NV_STONE, t0: L, life: 1.6 }); feathers(L, p.x, p.y - 40, 14, { gy: p.y, wide: 150, dir }); V.num(a.actor, null, 0, 'MISSED', 'word', L + 0.1); Sfx.play('hnCrash', L + 0.05 - t); }
    }
    if (id === 'hnStorm') {
      if (due('pull', t0 + 0.6)) { Fx.kind('hnDown', { t0: t0 + 1.0, life: (bl.length ? bl[bl.length - 1].L : t0 + 4) - t0 + 0.8 }); Sfx.play('hnPour', t0 + 1.0 - t); Sfx.play('huCry', t0 + 0.7 - t); }
      beat('rise', t0 + 0.3, ax, 10);
      if (due('white', t0 + 1.4)) { V.lights.push({ x: AW / 2, y: AH / 2, r: 700, col: [190, 190, 255], a: 0.22, t0: t0 + 1.4, life: 0.35 }); Sfx.play('huThunder', t0 + 1.4 - t); V.shake = { t0: t0 + 1.4, amp: 4, len: 0.6 }; }
      bl.forEach((b, i) => { if (due('st' + i, b.L - 0.06)) Sfx.play('huBeat', b.L - 0.06 - t); if (due('rn' + i, b.L - 0.17)) Fx.kind('nvPour', { k: 1.35 + 0.45 * Math.floor(i / 3), tgt: tvOf(b), x: at(b).x, y: at(b).y, hit: b.L, t0: b.L - 0.17, life: 0.5 });          // (v0.89.1, plan 43: each beat drags a whole sheet of rain down out of the cloud onto the one it hits. 2026-12-23: wider and brighter, and heavier each time round: it is the one that fells them)
        if (due('hm' + i, b.L)) { const p = at(b), rd = Math.floor(i / 3); V.shake = { t0: b.L, amp: 2 + 1.5 * rd, down: true, len: 0.15 + 0.05 * rd }; if (rd === 2) { V.lights.push({ x: p.x, y: 40, r: 420, col: [190, 190, 255], a: 0.2, t0: b.L, life: 0.3 }); Sfx.play('huThunder', b.L - t); } Fx.kind('nvWave', { x: p.x, y: p.y + 2, r0: 8, r1: 64 + 26 * rd, h: 16 + 8 * rd, t0: b.L, life: 0.5 }); Fx.spray({ x: p.x, y: p.y - 4, ang: 90, spread: 1.3, n: 18, speed: 210, life: 0.36, t0: b.L, tones: NV_RAIN.slice().reverse() }); puff(b.L, p.x, p.y, 38, 15, { life: 0.8 }); } });
      if (a.done) land('home', a.lastL + (a.tailLate || 0) + (a.move.nsShift || 0) + 1.15, ax, y, false);
    }
  };
}

// ---------------------------------------------------------------- the fall, the word, the rise; marks and bringing her down
const HN_EMBER = '#ffb050';
// a fighter's Kindle colours (KINDLE[kind].tones: three, light to dark) as five, dark to light
function hnTones(u) {
  const K = typeof KINDLE !== 'undefined' && KINDLE[u.kind], c = K && K.tones;
  return c && c.length >= 3 ? ['#120608', c[2], c[2], c[1], c[0]] : ['#3a1008', '#8a3010', '#e06a20', '#ffb050', '#fff0c0'];
}
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const cam = this.kinCam, r = on0.call(this, e);
    // (a fighter pushed by the wind and then swapped out leaves a note with no one under it: drop it)
    if (this.F && this.F.nest && this.nums && this.nums.some(q => !this.of(q.u))) this.nums = this.nums.filter(q => this.of(q.u));
    if (e.type === 'kindle' && e.nest && !e.first) this.kinCam = cam;          // (one zoom, on him; the others just catch)
    if (e.type === 'nestFall') {
      this.nestFall = { t0: e.t, word: e.word };
      Sfx.play('hnPour', 0.2);
      Fx.kind('hnDown', { t0: e.t, life: 6 + (e.word ? 3 : 0) });
    }
    if (e.type === 'nestWord') {
      // the sword, lying out of his hand, glows; one word comes out of it
      const u = e.unit, v = this.of(u), sx = v ? v.x + 18 : u.x + 18, sy = u.y - 4;
      this.sayLines = (this.sayLines || []).filter(s => s.t0 + s.life > e.t - 1);
      this.sayLines.push({ u, text: e.text, t0: e.t + 0.3, life: 3.2, color: HN_EMBER });
      for (let i = 0; i < 4; i++) this.lights.push({ x: sx, y: sy, r: 40 + i * 12, col: [255, 170, 80], a: 0.32 - i * 0.06, t0: e.t + i * 0.25, life: 2.6 });
      Fx.kind('motes', { x: sx, y: sy, w: 16, n: 18, tones: ['#5a2008', '#c86018', '#ffb050', '#fff0c0'], t0: e.t, life: 2.6 });
      Sfx.play('hnEmber', 0);
    }
    if (e.type === 'nestGauge') {
      const u = e.unit, T = hnTones(u);
      Fx.kind('hnGauge', { x: u.x, y: u.y - 2, T, t0: e.t, life: 6 });
      Fx.ring({ x: u.x, y: u.y, t0: e.t + 0.6, r0: 4, r1: 26, life: 0.4, tones: [T[4], T[3], T[2]] });
      this.lights.push({ x: u.x, y: u.y - 20, r: 46, col: [1, 3, 5].map(i => parseInt(T[3].slice(i, i + 2), 16)), a: 0.32, t0: e.t, life: 1.4 });
      Sfx.play('ignite', 0.05);
    }
    if (e.type === 'nestRise') {
      e.units.forEach((u, i) => {
        const v = this.of(u); if (!v) return;
        const T = hnTones(u), dt = 0.08 + i * 0.14;
        v.fallT = null; v.rise = { t0: e.t + dt };
        Fx.sparks({ x: u.x, y: u.y - 10, dx: 0, dy: -1, n: 20, speed: 120, t0: e.t + dt, tones: [T[4], T[3], T[2]] });
        Fx.ring({ x: u.x, y: u.y, t0: e.t + dt, r0: 4, r1: 36, life: 0.5, tones: [T[4], T[3], T[2]] });
        this.num(u, null, 0, '+' + Math.round(u.hpMax / 2), 'heal', e.t + dt + 0.3);
      });
      Sfx.play('flare', 0.05);
      this.nestFall = null;
    }
    if (e.type === 'nestStage2') {
      if (typeof Coach !== 'undefined' && this.F && typeof App !== 'undefined' && App.F === this.F && App.runKind !== 'lesson') { if (Coach.start('kindle')) this.F.coached = 'kindle'; }
    }
    if (e.type === 'nestWind') {
      // the wind off her wings: rain driven flat across them, and each one's next turn pushed back
      Fx.kind('huGust', { x0: AW + 30, x1: -40, y0: 150, y1: FIGHT_Y + 6, t0: e.t, life: 0.8, seed: 30 + e.n });
      Sfx.play('huGale', 0);
      for (const p of e.pushes || []) this.tempo(p, e.t);
    }
    if (e.type === 'nsPushed' && e.tempo) this.tempo(e.tempo, e.t);
    if (e.type === 'nsCharged') { const u = e.unit; this.num(u, null, 0, 'STORM CHARGED', 'word', e.t + 0.05); }
    if (e.type === 'nsMarked') {
      const u = e.unit;
      this.num(u, null, 0, 'MARKED', 'word', e.t + 0.05);
      this.lights.push({ x: u.x, y: u.y - 40, r: 50, col: HN_REDL, a: 0.4, t0: e.t, life: 0.4 });
      Sfx.play('hnGlare', 0);
    }
    if (e.type === 'nsGround') {
      const u = e.unit, v = this.of(u);
      if (!e.missed) {
        this.num(u, null, 0, e.forGood ? 'DOWN FOR GOOD' : 'KNOCKED DOWN', 'word', e.t + 0.15);
        if (v) { Fx.sparks({ x: v.x, y: u.y - 40, dx: 0, dy: -1, n: 26, speed: 150, t0: e.t, tones: ['#ffffff', HN_EMBER, '#c86018'] }); Fx.ring({ x: v.x, y: u.y, r0: 6, r1: 60, ry: 0.5, life: 0.5, t0: e.t + 0.1, tones: ['#fff0c0', '#ffb050', '#8a3010'] }); }
        this.shake = { t0: e.t + 0.1, amp: 5, down: true, len: 0.4 };
        Sfx.play('hnCrash', 0.1); Sfx.play('flare', 0);
        if (e.burst && v) { Fx.kind('nmBurst', { x: v.x - 10, y: u.y - 50, seed: 7, t0: e.t, life: 0.6 }); this.num(u, null, 0, 'CHARGE BROKEN', 'word', e.t + 0.6); Sfx.play('nmZap', 0); Sfx.play('huThunder', 0.05); this.lights.push({ x: v.x, y: u.y - 50, r: 150, col: HN_STORM, a: 0.5, t0: e.t, life: 0.25 }); }
      }
    }
    return r;
  };
}

// ---------------------------------------------------------------- her music: quiet while they lie there
if (typeof Music !== 'undefined' && !Music.pick.nest) {
  const pk0 = Music.pick;
  Music.pick = function () {
    const F = typeof App !== 'undefined' && App.screen === 'fight' && App.F, N = F && F.nest;
    if (!N || F.over) return pk0.call(this);
    if (N.fall) return null;
    return N.stage === 2 ? 'boss-duskwing-2' : 'boss-duskwing';
  };
  Music.pick.nest = true;
}

// ---------------------------------------------------------------- her sounds
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the ember's word: a low warm swell, a soft crackle, a bell far under it
  hnEmber(S, t) { S.thump(t, { f0: 90, f1: 70, dur: 1.4, gain: 0.12 }); S.ring(t + 0.25, { f: 220, dur: 1.8, gain: 0.05, bend: 1.0 }); S.ring(t + 0.3, { f: 330, dur: 1.4, gain: 0.03, bend: 1.0 }); for (let i = 0; i < 8; i++) S.burst(t + 0.1 + i * 0.13, { dur: 0.015, f: 2400 + i * 200, q: 2, gain: 0.04 }); },
  // rain coming down all at once
  hnPour(S, t) { S.noise(t, 2.4, { filter: 'lowpass', f0: 2200, f1: 900, gain: 0.16, attack: 0.4 }); S.noise(t + 0.2, 2.0, { filter: 'highpass', f0: 5000, f1: 3000, gain: 0.05, attack: 0.3 }); },
  // a fork: a sharp crack, then the roll
  hnFork(S, t) { S.burst(t, { dur: 0.05, f: 4200, q: 1.2, gain: 0.22 }); S.thump(t + 0.02, { f0: 120, f1: 40, dur: 0.6, gain: 0.26 }); S.noise(t + 0.04, 0.7, { filter: 'lowpass', f0: 1800, f1: 200, gain: 0.14 }); },
  hnHiss(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 5000, f1: 6500, q: 3, gain: 0.05, attack: 0.1 }); },
  hnBoltWing(S, t) { S.burst(t, { dur: 0.04, f: 5200, q: 1.5, gain: 0.16 }); S.thump(t, { f0: 160, f1: 60, dur: 0.25, gain: 0.18 }); },
  hnCharge(S, t) { S.swish(t, { dur: 0.8, f0: 300, fp: 2400, f1: 3200, q: 2, gain: 0.07, peak: 0.9 }); for (let i = 0; i < 6; i++) S.burst(t + 0.2 + i * 0.09, { dur: 0.012, f: 6000, q: 2, gain: 0.05 }); },
  hnRip(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 700, f1: 300, q: 1, gain: 0.2, attack: 0.02 }); for (let i = 0; i < 5; i++) S.burst(t + i * 0.06, { dur: 0.02, f: 1200 + i * 300, q: 2, gain: 0.12 }); S.thump(t, { f0: 90, f1: 50, dur: 0.3, gain: 0.2 }); },
  hnWhoosh(S, t) { S.swish(t, { dur: 0.55, f0: 200, fp: 900, f1: 300, q: 1, gain: 0.12, peak: 0.8 }); },
  hnTree(S, t) { S.thump(t, { f0: 110, f1: 40, dur: 0.5, gain: 0.34 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 900, f1: 400, q: 0.8, gain: 0.22, attack: 0.005 }); for (let i = 0; i < 6; i++) S.burst(t + 0.02 + i * 0.04, { dur: 0.02, f: 1600 + i * 250, q: 2, gain: 0.12 }); },
  hnSplinter(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.03, { dur: 0.018, f: 2000 + i * 400, q: 2, gain: 0.1 }); },
  hnGlare(S, t) { S.thump(t, { f0: 70, f1: 55, dur: 0.9, gain: 0.14 }); S.ring(t + 0.1, { f: 140, dur: 0.9, gain: 0.04, bend: 0.98 }); },
  hnCrash(S, t) { S.thump(t, { f0: 130, f1: 40, dur: 0.5, gain: 0.34 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1500, f1: 200, gain: 0.2 }); },
  hnHush(S, t) { S.noise(t, 1.6, { filter: 'highpass', f0: 6000, f1: 8000, gain: 0.015, attack: 0.5 }); },
  hnSettle(S, t) { S.noise(t, 1.2, { filter: 'lowpass', f0: 600, f1: 200, gain: 0.06, attack: 0.3 }); },
  // (her new body's strikes) talons tearing in; the beak's crack; the wing's whump, and its edge through the next ones; the
  // tail's crack on the rock and the cracks running out; a wall of wind
  nmTalon(S, t) { S.swish(t - 0.06, { dur: 0.12, f0: 900, fp: 2600, f1: 1400, q: 1.5, gain: 0.12, peak: 0.6 }); for (let i = 0; i < 3; i++) S.burst(t + i * 0.025, { dur: 0.03, f: 1800 + i * 500, q: 2, gain: 0.16 }); S.thump(t, { f0: 140, f1: 60, dur: 0.22, gain: 0.24 }); },
  nmBeak(S, t) { S.burst(t, { dur: 0.04, f: 2400, q: 3, gain: 0.22 }); S.thump(t, { f0: 180, f1: 70, dur: 0.18, gain: 0.26 }); },
  nmWing(S, t) { S.swish(t - 0.12, { dur: 0.22, f0: 160, fp: 700, f1: 260, q: 0.8, gain: 0.18, peak: 0.6 }); S.thump(t, { f0: 110, f1: 50, dur: 0.3, gain: 0.26 }); },
  nmWing2(S, t) { S.thump(t, { f0: 120, f1: 60, dur: 0.2, gain: 0.16 }); S.noise(t, 0.12, { filter: 'bandpass', f0: 900, f1: 500, q: 1, gain: 0.08 }); },
  nmTail(S, t) { S.swish(t - 0.14, { dur: 0.2, f0: 300, fp: 1400, f1: 500, q: 1, gain: 0.14, peak: 0.7 }); S.thump(t, { f0: 120, f1: 35, dur: 0.5, gain: 0.36 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 2000, f1: 300, gain: 0.18 }); },
  nmCrack(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.03, { dur: 0.02, f: 900 + i * 300, q: 2, gain: 0.12 }); S.thump(t, { f0: 90, f1: 50, dur: 0.2, gain: 0.14 }); },
  nmGust(S, t) { S.noise(t - 0.2, 0.5, { filter: 'bandpass', f0: 500, f1: 1400, q: 0.8, gain: 0.14, attack: 0.15 }); S.thump(t, { f0: 80, f1: 50, dur: 0.25, gain: 0.12 }); },
});

// ================================================================ plan 39 (2026-12-11): the boss-level kit
// The user: "can we study up on dragon moves and revamp her kit to make it boss level, like use the rival as a baseline for
// vfx and fun". Her element everywhere is blue-white storm lightning held in her body: Draw the Storm puts it there (her
// throat, wing ribs and crest glow and spark while it lasts), Storm Breath and Strafing Run breathe it, and every move
// made charged carries a lightning part. No cutaways: she stays on the stage and the camera follows her.

// ---------------------------------------------------------------- a flying move's path (nest-moves.js nsPlanStrafe/Funnel)
// [t, x, y, up, rel] keys, rel from when her move's tail starts; a curve through them with the time between taken into
// account (Hermite, tangents from the keys either side), so she flies, never slides from point to point
function nsPathKeys(a) {
  const bl = a.blows, lastL = a.done && a.lastL != null ? a.lastL + (a.tailLate || 0) : bl.length ? bl[bl.length - 1].L : a.t0;
  const TL = lastL + (a.move.nsShift || 0);
  return a.nsPath.map(k => [k[4] ? TL + k[0] : k[0], k[1], k[2], k[3]]).sort((p, q) => p[0] - q[0]);
}
function nsPathAt(V, a, T) {
  if (!a.nsPath || !a.nsPath.length) return null;
  const P = nsPathKeys(a), n = P.length;
  let pos;
  if (T <= P[0][0]) pos = P[0].slice(1);
  else if (T >= P[n - 1][0]) pos = P[n - 1].slice(1);
  else {
    let i = 0; while (i < n - 2 && T >= P[i + 1][0]) i++;
    const A = P[i], B = P[i + 1], h = Math.max(1e-3, B[0] - A[0]), s = (T - A[0]) / h;
    const tan = (j, c) => { const p = P[Math.max(0, j - 1)], q = P[Math.min(n - 1, j + 1)]; return (q[c] - p[c]) / Math.max(1e-3, q[0] - p[0]); };
    const h00 = 2 * s * s * s - 3 * s * s + 1, h10 = s * s * s - 2 * s * s + s, h01 = -2 * s * s * s + 3 * s * s, h11 = s * s * s - s * s;
    pos = [1, 2, 3].map(c => h00 * A[c] + h10 * h * tan(i, c) + h01 * B[c] + h11 * h * tan(i + 1, c));
  }
  let [x, y, up] = pos; up = Math.max(0, up);
  // knocked down out of a flight: she drops where she is, lies there, then drags herself home
  if (a.nsGround && a.nsGroundT != null && T > a.nsGroundT) {
    const p0 = nsPathAt(V, Object.assign({}, a, { nsGround: false }), a.nsGroundT), s = T - a.nsGroundT, k = smooth(clamp((s - 0.9) / 1.0, 0, 1));
    x = lerp(p0.x, a.actor.x, k); y = lerp(p0.y, a.actor.y, k); up = p0.up * Math.pow(Math.max(0, 1 - s / 0.3), 2);
  }
  // facing: Eye of the Storm wheels, so she faces the way she flies; Strafing Run's poses say it
  let flip = null;
  if ((a.id === 'hnFunnel' || a.id === 'hnLast') && !(a.nsGround && T > a.nsGroundT)) {
    const fin = a.id === 'hnLast' ? a.blows[0] : a.blows.find(b => b.def.fin === 0);
    if (a.id === 'hnLast' ? T > a.t0 + 1.8 && T < a.t0 + 3.65 : !fin || T < fin.L - 0.4) { const d = nsPathAt(V, Object.assign({}, a, { id: '' }), T + 0.04).x - x;          a._nsFl = Math.abs(d) > 1 ? d > 0 : a._nsFl; flip = !!a._nsFl; }
    else flip = false;
  }
  return { x: Math.round(x), y: Math.round(y), up: Math.round(up), flip };
}
// her place on a path, and the one she carries off hanging from her hind talons, then thrown down into the floor
function nsPosHook(V, v, t) {
  const F = V.F, a = F && F.act;
  if (!a || !a.actor || !a.id || !/^hn/.test(a.id)) return null;
  if (v.u === a.actor && a.nsPath) { const p = nsPathAt(V, a, V.dispTime(a, t)); return p ? { x: p.x, y: p.y, up: p.up, flip: p.flip } : null; }
  if (a.id === 'hnCarry' && a.blows.length > 1 && v.u === (a.blows[0].tgt || a.target) && !v.u.down) {
    const T = V.dispTime(a, t), L1 = a.blows[0].L, L2 = a.blows[1].L, Lr = L2 - 0.17;
    if (T < L1 || T > L2) return null;
    const ft = T2 => { const q = hnPt(V, a, T2, hnFeet); return q ? { x: q.x, up: Math.max(0, v.u.y - (q.y + 30)) } : { x: v.u.x, up: 0 }; };
    if (T <= Lr) { const q = ft(T); return { x: Math.round(q.x), y: v.u.y, up: Math.round(q.up), flip: null }; }
    const q = ft(Lr), s = (T - Lr) / (L2 - Lr);
    return { x: Math.round(lerp(q.x, v.u.x, s)), y: v.u.y, up: Math.round(q.up * (1 - s * s)), flip: null };
  }
  return null;
}
function nsHook() {
  if (typeof View === 'undefined' || (View.posHook && View.posHook.ns)) return;
  const ph0 = View.posHook;
  const h = function (v, t) { const o = ph0 ? ph0.call(this, v, t) : null; return o || nsPosHook(View, v, t); };
  if (ph0) for (const k in ph0) h[k] = ph0[k];
  h.ns = true; View.posHook = h;
}
if (typeof View !== 'undefined') {
  const rs0 = View.reset;
  View.reset = function (F) { nsHook(); return rs0.call(this, F); };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', nsHook);
}

// ---------------------------------------------------------------- her lightning
// A bolt: a jagged channel split and split again (midpoint displacement), white core, violet halo, short forks off it;
// it restrikes (a new shape) every other frame rather than fading. w: how heavy (1 a thread, 4 the charged breath)
function nmBoltPath(x0, y0, x1, y1, seed, rough) {
  let P = [[x0, y0], [x1, y1]];
  const L = Math.hypot(x1 - x0, y1 - y0);
  for (let d = 0, amp = L * 0.26 * rough; d < 6 && P.length < 96; d++, amp *= 0.6) {
    const Q = [P[0]];
    for (let i = 0; i < P.length - 1; i++) {
      const [ax, ay] = P[i], [bx, by] = P[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l;
      let o = (hash2(seed, d * 97 + i, 4481) - 0.5) * amp;
      if (hash2(seed, d * 97 + i, 4483) < 0.14) o *= 2.6;          // (a hard kink now and then)
      Q.push([(ax + bx) / 2 + nx * o, (ay + by) / 2 + ny * o], P[i + 1]);
    }
    P = Q;
  }
  return P;
}
// a line drawn only where the Bayer pattern lets it through (a soft glow, k: 0..1 how much of it)
function nmDith(q, x0, y0, x1, y1, col, k) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
  for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, n ? i / n : 0)), y = Math.round(lerp(y0, y1, n ? i / n : 0)); if (bayer(x, y) < k) hnPx(q, x, y, col); }
}
function nmBolt(q, x0, y0, x1, y1, seed, w = 2, o = {}) {
  const P = nmBoltPath(x0, y0, x1, y1, seed, o.rough || 1), pal = o.pal || HN_EL, n = P.length;
  for (let i = 0; i < n - 1; i++) {
    const [ax, ay] = P[i], [bx, by] = P[i + 1];
    // thickness swells and pinches along it
    const wi = Math.max(1, Math.round(w * (0.4 + 0.8 * hash2(seed >> 1, i >> 2, 4605)) * (1 - 0.3 * i / n)));
    if (wi >= 2) for (let d = -wi - 1; d <= wi + 1; d++) {
      if (!d) continue;
      const ad = Math.abs(d), col = ad > wi ? pal[2] : ad > wi - 1 ? pal[3] : pal[4];
      if (ad > wi) { nmDith(q, ax + d, ay, bx + d, by, col, 0.45); nmDith(q, ax, ay + d, bx, by + d, col, 0.45); }
      else { skLine(q, ax + d, ay, bx + d, by, col); skLine(q, ax, ay + d, bx, by + d, col); }
    }
    skLine(q, ax, ay, bx, by, wi >= 2 || w >= 2 ? '#ffffff' : pal[4]);
  }
  if (o.forks === 0) return;
  // side branches: jagged, thinner, and each one only lives a frame or two (the seed changes under them)
  for (let i = 2; i < n - 2; i += 2) {
    if (hash2(seed, i, 4483) > (o.forks || 0.35)) continue;
    const [ax, ay] = P[i], an = Math.atan2(P[i + 1][1] - ay, P[i + 1][0] - ax) + (hash2(seed, i, 4485) < 0.5 ? -1 : 1) * (0.4 + hash2(seed, i, 4487) * 0.8), l = 5 + hash2(seed, i, 4489) * 16 * Math.max(1, w * 0.6);
    const F2 = nmBoltPath(ax, ay, ax + Math.cos(an) * l, ay + Math.sin(an) * l, seed * 3 + i, 1.5);
    for (let j = 0; j < F2.length - 1; j++) skLine(q, F2[j][0], F2[j][1], F2[j + 1][0], F2[j + 1][1], j < F2.length / 3 ? pal[4] : j < F2.length * 0.7 ? pal[3] : pal[2]);
    if (w >= 3 && hash2(seed, i, 4491) < 0.4) { const k = F2[F2.length >> 1], an2 = an + (hash2(seed, i, 4493) - 0.5) * 1.6; const F3 = nmBoltPath(k[0], k[1], k[0] + Math.cos(an2) * l * 0.5, k[1] + Math.sin(an2) * l * 0.5, seed * 7 + i, 1.6); for (let j = 0; j < F3.length - 1; j++) skLine(q, F3[j][0], F3[j][1], F3[j + 1][0], F3[j + 1][1], pal[2]); }
  }
}
const NM_SPARK = ['#ffffff', '#e2deff', '#a89cff'];
if (typeof FX_KINDS !== 'undefined') {
  FX_FLOOR.add('nmScar');
  Object.assign(FX_KINDS, {
    // a strike of lightning between two points (or what e.from / e.to give, each frame): restriking, then flickering out
    nmZap(q, e, u, dt) {
      const fr = Math.floor(dt * 30), k = 1 - u;
      if (u > 0.6 && fr % 2) return;
      const A = e.from ? e.from(dt) : [e.x0, e.y0], B = e.to ? e.to(dt) : [e.x1, e.y1]; if (!A || !B) return;
      nmBolt(q, A[0], A[1], B[0], B[1], e.seed + (fr >> 1) * 13, k > 0.5 ? e.w || 2 : Math.max(1, (e.w || 2) - 1), { forks: e.forks, rough: e.rough });
    },
    // her charge on her body, one frame: arcs running between the points of each chain (her throat, her wing ribs), the
    // points themselves bright; e.lit: how many of the throat's points glow (Storm Breath fills it chest to jaw)
    nmCharge(q, e, u, dt) {
      const fr = Math.floor(e.t0 * 30);
      e.sets.forEach((S, si) => {
        for (let i = 0; i < S.length; i++) {
          const [x, y] = S[i], on = e.lit == null || si > 0 || i < e.lit;
          if (!on) continue;
          const r = si === 0 && e.lit != null ? 2 : 1;
          for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) hnPx(q, x + xx, y + yy, xx || yy ? HN_EL[4] : '#ffffff');
          if (i < S.length - 1 && hash2(fr >> 1, si * 31 + i, 4491) < e.k) nmBolt(q, x, y, S[i + 1][0], S[i + 1][1], fr * 7 + si * 11 + i, 1, { forks: 0, rough: 1.6 });
        }
      });
    },
    // her charge thrown out of her: bolts flung outward all round
    nmBurst(q, e, u, dt) {
      const k = clamp(dt / 0.12, 0, 1), fr = Math.floor(dt * 30);
      if (u > 0.5 && fr % 2) return;
      for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + hash2(e.seed, i, 4503), r = 20 + 70 * k; nmBolt(q, e.x, e.y, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.7, e.seed * 9 + i + (fr >> 1) * 31, u < 0.4 ? 2 : 1, { forks: 0.2 }); }
    },
  });
}

// ---------------------------------------------------------------- her body, charged
// points on her, on the stage, from the pose drawn now: her throat (the neck, chest to jaw), the near and far wing ribs
function nmBodyPts(v) {
  if (!v || !v.p) return null;
  const J = nmJ3(v.p), c = Math.cos((v.p.yaw || 0) * D2R), sg = v.flip ? -1 : 1, P = q => { const r = J.T(q); return [Math.round(v.x + r.x * c * sg), Math.round(v.y + (v.lift || 0) + r.y)]; };
  const neck = J.neck.map(P).concat([P(nmSkull(J))]), wn = J.wingN, wf = J.wingF;
  return { neck, wingN: [wn.S, wn.E, wn.W, wn.T].map(P), wingF: [wf.S, wf.E, wf.W, wf.T].map(P), crest: P(J.H(-6 * NM.HS, -12 * NM.HS)), beak: P(nmBeak(J)) };
}
if (typeof ART !== 'undefined' && ART.nestMother && !ART.nestMother.state.p39) {
  const st0 = ART.nestMother.state;
  ART.nestMother.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a);
    const F = View.F, N = F && F.nest;
    if (!N || v.u !== N.u || v.u.down) return;
    const ch = N.charge > 0 || (a && a.actor === v.u && a.nsCh);
    if (!ch) return;
    const B = nmBodyPts(v); if (!B) return;
    const fr = Math.floor(t * 30);
    Fx.kind('nmCharge', { sets: [B.neck, B.wingN, B.wingF], k: 0.55, t0: t, life: 1 / 30 });
    View.lights.push({ x: B.neck[2][0], y: B.neck[2][1], r: 34, col: HN_STORM, a: 0.28 + 0.1 * Math.sin(t * 9), t0: t, life: 1 / 30 });
    if (hash2(fr, 1, 4521) < 0.3) Fx.kind('nmZap', { x0: B.crest[0], y0: B.crest[1], x1: B.crest[0] + (hash2(fr, 2, 4521) - 0.5) * 16, y1: B.crest[1] - 8 - hash2(fr, 3, 4521) * 10, seed: fr, w: 1, forks: 0, t0: t, life: 0.07 });
    // sparks dripping off her wingtips
    if (fr % 4 === 0) for (const W of [B.wingN, B.wingF]) Fx.sparks({ x: W[3][0], y: W[3][1], dx: 0, dy: 1, n: 2, speed: 40, life: 0.5, t0: t, tones: NM_SPARK });
  };
  ART.nestMother.state.p39 = true;
}

// ---------------------------------------------------------------- the camera
// (no cutaways: it follows her) Carry Off: in on the grab, back out as she climbs with them, in on the crater. Strafing
// Run: panning with her pass and her bank at the far side. Eye of the Storm: out to the whole funnel.
if (typeof ART !== 'undefined' && ART.nestMother && !ART.nestMother.cineCam) {
  ART.nestMother.cineCam = function (V, a, t, c) {
    if ((typeof Settings !== 'undefined' && Settings.motion === 'reduced') || !a || !a.blows) return null;
    const T = V.dispTime(a, t), bl = a.blows, mix = (A, k) => ({ x: lerp(c.x, A.x, k), y: lerp(c.y, A.y, k), z: lerp(c.z, A.z, k) });
    if (a.id === 'hnCarry' && bl.length > 1) {
      const L1 = bl[0].L, L2 = bl[1].L, tg = hnAtU(bl[0].tgt || a.target), e = (q0, q1) => smooth(clamp((T - q0) / (q1 - q0), 0, 1));
      const k = e(a.t0 + 0.6, L1) * (1 - e(L2 + 0.9, L2 + 1.5));
      const A = T < L1 + 0.2 ? { x: tg.x + 30, y: tg.y - 40, z: 1.35 } : T < L2 - 0.2 ? { x: tg.x + 20, y: tg.y - 80, z: lerp(1.35, 1.12, e(L1 + 0.2, L1 + 0.6)) } : { x: tg.x + 10, y: tg.y - 40, z: 1.4 };
      return mix(A, k);
    }
    if ((a.id === 'hnStrafe' || a.id === 'hnStrafe2') && a.nsPath) {
      const p = nsPathAt(V, a, T), end = a.done && isFinite(a.endT) ? a.endT : T + 9, k = smooth(clamp((T - a.t0 - 0.5) / 0.5, 0, 1)) * (1 - smooth(clamp((t - end + 0.6) / 0.6, 0, 1)));
      return p ? mix({ x: p.x - 20, y: p.y - 60 - p.up * 0.5, z: 1.22 }, k) : null;
    }
    if (a.id === 'hnFunnel') {
      const end = a.done && isFinite(a.endT) ? a.endT : T + 9, k = smooth(clamp((T - a.t0 - 0.6) / 0.6, 0, 1)) * (1 - smooth(clamp((t - end + 0.8) / 0.8, 0, 1)));
      return mix({ x: AW / 2, y: AH / 2, z: 1 }, k);
    }
    return null;
  };
}

// ---------------------------------------------------------------- the moves' effects
if (typeof ART !== 'undefined' && ART.nestMother && !ART.nestMother.actFx.p39) {
  const af0 = ART.nestMother.actFx;
  ART.nestMother.actFx = function (V, a, t, due, dir) {
    af0.call(this, V, a, t, due, dir);
    const id = a.id; if (!/^hn/.test(id)) return;
    const t0 = a.t0, bl = a.blows, tvOf = b => b.tgt || a.target, y = a.actor.y, ax = a.actor.x, av = V.of(a.actor), ch = !!a.nsCh;
    const at = b => hnAtU(tvOf(b)), T = V.dispTime(a, t);
    const light = (T2, x, yy, r, k, col) => V.lights.push({ x, y: yy, r, col: col || HN_STORM, a: k, t0: T2, life: 0.18 });
    const now = () => nmBodyPts(av), puff = (T2, x, yy, w, h, o) => Fx.kind('esPuff', Object.assign({ x, y: yy + 3, w, h, low: true, n: 6, tones: NV_WET, t0: T2, life: 1 }, o));
    const hitFlash = (key, b, big) => {
      if (!due(key, b.L)) return;
      const p = at(b);
      Fx.sparks({ x: p.x, y: p.y - 22, dx: dir, dy: -0.4, n: big ? 22 : 14, speed: big ? 200 : 150, t0: b.L, tones: NM_SPARK });
      light(b.L, p.x, p.y - 30, big ? 110 : 70, big ? 0.5 : 0.35);
      V.shake = { t0: b.L, amp: big ? 4 : 2, len: 0.2, down: true };
    };
    const tailL = () => (a.done && a.lastL != null ? a.lastL + (a.tailLate || 0) : bl.length ? bl[bl.length - 1].L : t0) + (a.move.nsShift || 0);
    const scar = (key, T2, x, yy, life = 2.6) => { if (due(key, T2)) Fx.kind('nmScar', { x, y: yy, seed: (x * 7 + yy) | 0, t0: T2, life }); };
    const fr30 = Math.floor(T * 30);
    // (her clock held while they counter: the breath isn't left hanging in the air through it)
    if (!a._nsT || a._nsT.T !== T) a._nsT = { T, t }; const held = t - a._nsT.t > 0.1;

    // ---- Draw the Storm
    if (id === 'hnDraw') {
      const B = now();
      if (due('cry', t0 + 0.55)) Sfx.play('huCry', t0 + 0.55 - t);
      // (v0.89.1, plan 43) her scream pulls the rain up off the floor round her, up past her wings to the cloud
      if (T > t0 + 0.55 && T < t0 + 1.16 && due('lift' + fr30, T)) for (let i = 0; i < 3; i++) { const h = j => hash2(fr30, i * 5 + j, 4961); Fx.sparks({ x: ax + (h(1) - 0.5) * 150, y: y + (h(2) - 0.5) * 22, dx: 0, dy: -1, n: 3, speed: 190, life: 0.42, t0: T, tones: NV_RAIN.slice(1).reverse() }); }
      if (B && due('strike', t0 + 1.18)) {
        Fx.kind('nmZap', { from: () => [B.crest[0] + 10, -20], to: () => { const b2 = now(); return b2 ? b2.crest : B.crest; }, seed: 77, w: 3, forks: 0.6, t0: t0 + 1.18, life: 0.45 });
        light(t0 + 1.2, B.crest[0], B.crest[1], 150, 0.34); V.shake = { t0: t0 + 1.2, amp: 4, len: 0.35, down: true };
        Fx.kind('nvPit', { x: ax + 6, y: y + 3, r: 36, n: 10, glow: HN_EL, cool: 1.3, t0: t0 + 1.2, life: 2.6 }); Fx.kind('nvWave', { x: ax, y: y + 2, r0: 12, r1: 92, h: 16, t0: t0 + 1.2, life: 0.6 });
        Sfx.play('huThunder', t0 + 1.2 - t); Sfx.play('nmZap', t0 + 1.2 - t);
      }
      // the bolt runs down her: the throat, then out along the wing ribs
      if (B && T > t0 + 1.2 && T < t0 + 1.75) {
        const s = (T - t0 - 1.2) / 0.55, n = B.neck.length;
        Fx.kind('nmCharge', { sets: [B.neck.slice(n - 1 - Math.min(n - 1, Math.floor(s * n * 1.6))).reverse(), s > 0.4 ? B.wingN : [], s > 0.5 ? B.wingF : []], k: 1, t0: t, life: 1 / 30 });
      }
      if (B && due('roar', t0 + 1.62)) {
        Sfx.play('nmRoar', t0 + 1.62 - t);
        // (v0.89.1, plan 43) the roar is a blow of air you can see: bowed, broken fronts out of her jaw, the rain flung off with them
        const hs = V.F.living('hero').filter(h => !h.off), hx = hs.length ? Math.min(...hs.map(h => hnAtU(h).x)) : ax - 240;
        const j = hnPt(V, a, t0 + 1.78, hnBeakTip) || { x: B.beak[0], y: B.beak[1] };
        Fx.kind('nvRoar', { x: j.x, y: j.y, dir, r: Math.max(160, Math.abs(j.x - hx) + 70), t0: t0 + 1.66, life: 0.85 });
        Fx.kind('nvWave', { x: ax, y: y + 2, r0: 14, r1: 130, h: 20, t0: t0 + 1.64, life: 0.7 }); puff(t0 + 1.64, ax, y, 60, 24);
      }
      V.F.living('hero').filter(h => !h.off).forEach((h, i) => { const T2 = t0 + 1.8 + i * 0.06; if (due('push' + i, T2)) { const p = hnAtU(h); puff(T2, p.x - 12, p.y, 40, 16, { life: 0.8 }); Fx.spray({ x: p.x - 4, y: p.y - 18, ang: dir < 0 ? 172 : 8, spread: 0.45, n: 14, speed: 260, life: 0.34, t0: T2, tones: NV_RAIN.slice().reverse() }); } });
    }

    // ---- Storm Breath
    if (id === 'hnBreath') {
      const B = now();
      if (due('rear', t0 + 0.4)) Sfx.play('nmCharge', t0 + 0.4 - t);
      // the glands in her throat light one by one, chest to jaw
      if (B && T > t0 + 0.5 && T < t0 + 1.42) {
        const li = Math.floor((T - t0 - 0.5) / 0.15) + 1, g = B.neck[Math.min(B.neck.length - 1, li - 1)];
        Fx.kind('nmCharge', { sets: [B.neck], lit: li, k: 0.5, t0: t, life: 1 / 30 });
        V.lights.push({ x: g[0], y: g[1], r: 40, col: HN_STORM, a: 0.35, t0: t, life: 1 / 30 });
      }
      // the beam: in front of the nearest, raking across them as her head turns, out past the last
      if (bl.length) {
        const pts = [[t0 + 1.45, at(bl[0]).x + 26, at(bl[0]).y]].concat(bl.map(b => [b.L, at(b).x, at(b).y]));
        const zl = bl[bl.length - 1]; pts.push([zl.L + 0.16, at(zl).x - 26, at(zl).y]);
        const endT = pts[pts.length - 1][0];
        if (B && !held && T >= pts[0][0] && T <= endT) {
          let i = 0; while (i < pts.length - 2 && T >= pts[i + 1][0]) i++;
          const s = clamp((T - pts[i][0]) / Math.max(1e-3, pts[i + 1][0] - pts[i][0]), 0, 1), ex = lerp(pts[i][1], pts[i + 1][1], s), ey = lerp(pts[i][2], pts[i + 1][2], s);
          Fx.kind('nmBeam', { x0: B.beak[0], y0: B.beak[1], x1: ex, y1: ey - 2, seed: 41, w: ch ? 4 : 2, t0: t, life: 1 / 30 });
          V.lights.push({ x: ex, y: ey - 10, r: ch ? 70 : 50, col: HN_STORM, a: 0.45, t0: t, life: 1 / 30 });
          if (due('sc' + fr30, T)) { const s0 = a._nvS && T - a._nvS.T < 0.12 ? a._nvS : {}; Fx.kind('nmScar', { x: ex, y: ey, px: s0.x, py: s0.y, seed: fr30, t0: T, life: 3 }); a._nvS = { x: ex, y: ey, T }; Fx.sparks({ x: ex, y: ey - 2, dx: dir, dy: -0.6, n: 3, speed: 120, life: 0.3, t0: T, tones: NM_SPARK }); }
        }
        if (due('hiss', t0 + 1.45)) { Sfx.play('nmBreath', t0 + 1.45 - t); V.shake = { t0: t0 + 1.45, amp: 2, len: endT - t0 - 1.45 }; }
        bl.forEach((b, i) => hitFlash('hb' + i, b, ch));
        if (ch && due('blast', endT)) { const p = pts[pts.length - 1]; Fx.kind('nmBurst', { x: p[1], y: p[2] - 10, seed: 19, t0: endT, life: 0.5 }); Fx.ring({ x: p[1], y: p[2], r0: 6, r1: 70, ry: 0.4, life: 0.4, t0: endT, tones: NM_SPARK }); Sfx.play('huThunder', endT - t); V.shake = { t0: endT, amp: 4, len: 0.3, down: true }; }
      }
    }

    // ---- Carry Off
    if (id === 'hnCarry' && bl.length) {
      const b1 = bl[0], b2 = bl[1];
      if (due('launch', t0 + 0.55)) { Sfx.play('huBuffet', t0 + 0.55 - t); Fx.kind('esPuff', { x: ax + 8, y: y + 3, w: 54, h: 24, low: true, n: 6, tones: NV_WET, t0: t0 + 0.55, life: 1 }); Fx.kind('nvWave', { x: ax, y: y + 2, r0: 12, r1: 100, h: 16, t0: t0 + 0.55, life: 0.6 }); V.shake = { t0: t0 + 0.55, amp: 2.5, len: 0.25, down: true }; }
      if (due('grab', b1.L)) { const p = at(b1); Fx.kind('nmRake', { x: p.x, y: p.y - 20, dir, t0: b1.L, life: 0.35 }); Fx.kind('nvFeather', { x: p.x + 20, y: p.y - 70, gy: p.y, n: 7, t0: b1.L, life: 3 }); Fx.kind('nvWave', { x: p.x, y: p.y + 2, r0: 8, r1: 56, h: 12, t0: b1.L, life: 0.45 }); Sfx.play('huCry', b1.L + 0.1 - t); }
      [0.25, 0.62].forEach((k, i) => { if (due('cb' + i, b1.L + k)) { Sfx.play('nmWing', b1.L + k - t); const w = hnPt(V, a, b1.L + k, hnTipN); if (w) { const p = at(b1); Fx.kind('nvWave', { x: p.x + 20, y: tvOf(b1).y + 2, r0: 14, r1: 90 - i * 24, h: 14 - i * 5, t0: b1.L + k + 0.06, life: 0.55 }); Fx.sparks({ x: w.x, y: w.y, dx: 0.2, dy: 1, n: 10, speed: 160, life: 0.35, t0: b1.L + k, tones: NV_RAIN.slice(1).reverse() }); } } });          // (v0.89.1, plan 43: each beat presses a ring into the wet floor under them)
      if (b2) {
        // the one she throws: the air torn behind them all the way down
        if (due('fallt', b2.L - 0.17)) { const v2 = V.of(tvOf(b2)), y0 = v2 ? v2.y + Math.min(0, v2.lift || 0) - 24 : 80, x0 = v2 ? v2.x : at(b2).x, x1 = tvOf(b2).x, y1 = tvOf(b2).y - 20, pts = []; for (let i = 0; i <= 13; i++) { const s = i / 13; pts.push({ x: lerp(x0, x1, s), y: lerp(y0, y1, s * s), t: s * 0.17 }); } Fx.kind('nvStoop', { pts, w: 15, t0: b2.L - 0.17, life: 0.4, tones: NV_RAIN }); }
        if (due('throw', b2.L - 0.2)) Sfx.play('hnWhoosh', b2.L - 0.2 - t);
        // charged: the one she throws, wrapped in lightning on the way down
        if (ch && T > b2.L - 0.18 && T < b2.L) { const v2 = V.of(tvOf(b2)); if (v2) for (let i = 0; i < 2; i++) Fx.kind('nmZap', { x0: v2.x, y0: v2.y + Math.min(0, v2.lift || 0) - 20, x1: v2.x + (hash2(i, fr30, 4541) - 0.5) * 40, y1: v2.y + Math.min(0, v2.lift || 0) - 20 + (hash2(i, fr30, 4543) - 0.5) * 40, seed: fr30 * 3 + i, w: 1, t0: t, life: 1 / 30 }); }
        if (due('crater', b2.L)) {
          const p = { x: at(b2).x, y: tvOf(b2).y };          // (on the floor: they may still be on the way down when this is set off)
          Sfx.play('huThunder', b2.L - t); V.shake = { t0: b2.L, amp: 6, len: 0.4, down: true };
          // (v0.89.1, plan 43) the floor broken in where they hit, slabs thrown out, the wet blown off in a wall; it stays
          Fx.kind('nvPit', { x: p.x, y: p.y + 3, r: 46, n: 12, glow: ch ? HN_EL : null, t0: b2.L, life: 3.8 });
          Fx.kind('nvWave', { x: p.x, y: p.y + 2, r0: 12, r1: 170, h: 32, t0: b2.L, life: 0.8 });
          Fx.kind('esChunks', { x: p.x, y: p.y + 2, n: 20, v: 290, wide: 0.8, tones: NV_STONE, t0: b2.L, life: 2 });
          Fx.kind('esPuff', { x: p.x - 34, y: p.y + 3, w: 48, h: 34, n: 6, tones: NV_WET, t0: b2.L, life: 1.3 }); Fx.kind('esPuff', { x: p.x + 36, y: p.y + 3, w: 48, h: 30, n: 6, tones: NV_WET, t0: b2.L + 0.03, life: 1.3 });
          light(b2.L, p.x, p.y - 20, 100, 0.2);
          if (ch) { Fx.kind('nmBurst', { x: p.x, y: p.y - 6, seed: 23, t0: b2.L, life: 0.55 }); Sfx.play('nmZap', b2.L - t); }
        }
        if (a.done && due('cland', tailL() + 0.6)) { const f2 = hnPt(V, a, tailL() + 0.6, hnFeet); if (f2) { Sfx.play('huLand', tailL() + 0.6 - t); Fx.kind('nvWave', { x: f2.x, y: y + 2, r0: 10, r1: 70, h: 13, t0: tailL() + 0.6, life: 0.5 }); Fx.kind('esPuff', { x: f2.x, y: y + 3, w: 42, h: 18, low: true, n: 6, tones: NV_WET, t0: tailL() + 0.6, life: 0.9 }); } }
      }
    }

    // ---- Strafing Run
    if ((id === 'hnStrafe' || id === 'hnStrafe2') && a.nsPath && bl.length) {
      if (due('leap', t0 + 0.55)) { Sfx.play('huBuffet', t0 + 0.55 - t); V.shake = { t0: t0 + 0.55, amp: 3, len: 0.25, down: true }; Fx.kind('nvWave', { x: ax, y: y + 2, r0: 12, r1: 110, h: 18, t0: t0 + 0.55, life: 0.6 }); Fx.kind('esPuff', { x: ax, y: y + 3, w: 56, h: 24, low: true, n: 6, tones: NV_WET, t0: t0 + 0.55, life: 1 }); }
      if (due('cry', t0 + 0.9)) Sfx.play('huScreech', t0 + 0.9 - t);
      // the breath: from her jaw down to the floor just ahead of her, a line of scars left along the floor behind it
      const back = bl.filter(b => b.def.at > 3), FL = a.nsFloor || [];
      let fp = null;
      for (let i = 0; i < FL.length - 1; i++) if (FL[i][0] <= T && T < FL[i + 1][0] && FL[i + 1][0] - FL[i][0] < 0.1) { const k = (T - FL[i][0]) / (FL[i + 1][0] - FL[i][0]); fp = [lerp(FL[i][1], FL[i + 1][1], k), lerp(FL[i][2], FL[i + 1][2], k)]; break; }
      const B = fp && !held ? now() : null;
      if (B) {
        const [fx2, fy] = fp;
        Fx.kind('nmBeam', { x0: B.beak[0], y0: B.beak[1], x1: fx2, y1: fy - 2, seed: 53, w: ch ? 3 : 2, t0: t, life: 1 / 30 });
        V.lights.push({ x: fx2, y: fy - 10, r: 44, col: HN_STORM, a: 0.28, t0: t, life: 1 / 30 });
        if (due('ss' + fr30, T)) { const s0 = a._nvS && T - a._nvS.T < 0.12 ? a._nvS : {}; Fx.kind('nmScar', { x: fx2, y: fy, px: s0.x, py: s0.y, seed: fr30, t0: T, life: 3 }); a._nvS = { x: fx2, y: fy, T }; Fx.sparks({ x: fx2, y: fy - 2, dx: B.beak[0] < fx2 ? 1 : -1, dy: -0.6, n: 3, speed: 120, life: 0.3, t0: T, tones: NM_SPARK }); }
      }
      if (bl[0] && due('hiss', bl[0].L - 0.42)) Sfx.play('nmBreath', bl[0].L - 0.42 - t);
      if (back.length && due('hiss2', back[0].L - 0.42)) Sfx.play('nmBreath', back[0].L - 0.42 - t);
      bl.forEach((b, i) => hitFlash('hs' + i, b, ch));
      if (a.done) {
        const TL = tailL(), sk = id === 'hnStrafe2' ? 0.62 : 1.62;
        if (id === 'hnStrafe' && due('bank', TL + 0.35)) Sfx.play('huGale', TL + 0.35 - t);
        if (due('skid', TL + sk)) { Sfx.play('huLand', TL + sk - t); V.shake = { t0: TL + sk, amp: 3, len: 0.25, down: true }; }
        if (T > TL + sk && T < TL + sk + 0.3 && due('sk' + fr30, T)) { const pp = nsPathAt(V, a, T); if (pp) { if (fr30 % 3 === 0) Fx.kind('esPuff', { x: pp.x - 8, y: pp.y + 3, w: 26, h: 15, low: true, n: 4, tones: NV_WET, t0: T, life: 0.8 }); Fx.spray({ x: pp.x - 14, y: pp.y - 2, ang: 160, spread: 0.4, n: 5, speed: 190, life: 0.3, t0: T, tones: NV_RAIN.slice().reverse() }); } }
      }
    }

    // ---- Eye of the Storm
    if (id === 'hnFunnel' && a.nsPath && bl.length) {
      const fin = bl.find(b => b.def.fin === 0), rk = bl.filter(b => b.def.slot != null), cx = bl.reduce((s2, b) => s2 + at(b).x, 0) / bl.length;
      if (due('cry', t0 + 0.35)) Sfx.play('huCry', t0 + 0.35 - t);
      if (due('funnel', t0 + 0.8)) { const e2 = (fin ? fin.L : t0 + 6) - t0 - 0.8; Fx.kind('nmFunnel', { cx, cy: y, t0: t0 + 0.8, life: e2 + 0.9, out: e2 }); Sfx.play('hnPour', t0 + 0.8 - t); Sfx.play('huGale', t0 + 1.0 - t); }
      if (due('leap', t0 + 0.6)) { Sfx.play('huBuffet', t0 + 0.6 - t); V.shake = { t0: t0 + 0.6, amp: 3, len: 0.3, down: true }; Fx.kind('nvWave', { x: ax, y: y + 2, r0: 12, r1: 130, h: 22, t0: t0 + 0.6, life: 0.7 }); Fx.kind('esPuff', { x: ax, y: y + 3, w: 60, h: 28, low: true, n: 6, tones: NV_WET, t0: t0 + 0.6, life: 1 }); }
      // a trail of sparks off her talons as she wheels
      if (T > t0 + 1.2 && (!fin || T < fin.L) && fr30 % 2 === 0 && due('ft' + fr30, T)) { const f2 = hnPt(V, a, T, hnFeet); if (f2) Fx.sparks({ x: f2.x, y: f2.y, dx: 0, dy: 0.5, n: 2, speed: 40, life: 0.4, t0: T, tones: NM_SPARK }); }
      rk.forEach((b, i) => {
        if (due('rkw' + i, b.L - 0.36)) { Sfx.play('hnWhoosh', b.L - 0.36 - t); Sfx.play('huBeat', b.L - 0.2 - t); }
        if (due('rk' + i, b.L)) { const p = at(b); Fx.kind('nmRake', { x: p.x, y: p.y - 20, dir: i % 2 ? 1 : -1, size: 1.1, t0: b.L - 0.02, life: 0.35 }); Fx.kind('nvGouge', { x: p.x, y: p.y + 4, dir: i % 2 ? 1 : -1, t0: b.L, life: 3 }); Fx.kind('nvWave', { x: p.x, y: p.y + 2, r0: 8, r1: 70, h: 14, t0: b.L, life: 0.5 }); Fx.kind('nvFeather', { x: p.x, y: p.y - 46, gy: p.y, n: 4, wide: 130, t0: b.L, life: 2.6 }); }
        hitFlash('hr' + i, b, false);
      });
      if (fin) {
        // up at the top of the funnel, lightning striking into her; down wrapped in it
        [fin.L - 0.9, fin.L - 0.65].forEach((T2, i) => { if (due('st' + i, T2)) { const B = now(); if (B) { Fx.kind('nmZap', { from: () => [B.crest[0] - 30 + i * 50, -20], to: () => { const b2 = now(); return b2 ? b2.crest : B.crest; }, seed: 90 + i, w: 3, t0: T2, life: 0.3 }); Sfx.play('huThunder', T2 - t); light(T2, B.crest[0], B.crest[1], 150, 0.5); } } });
        if (T > fin.L - 0.36 && T < fin.L) { const B = now(); if (B) for (let i = 0; i < 2; i++) Fx.kind('nmZap', { x0: B.crest[0] + (i ? 14 : -10), y0: B.crest[1] - 40 - i * 30, x1: B.neck[0][0] + (i ? 20 : -10), y1: B.neck[0][1] + 20, seed: fr30 * 5 + i, w: 2, t0: t, life: 1 / 30 }); }
        if (due('dive', fin.L - 0.36)) Sfx.play('huScreech', fin.L - 0.36 - t);
        if (due('impact', fin.L)) {
          const p = at(fin);
          Sfx.play('huLand', fin.L - t); Sfx.play('huThunder', fin.L + 0.04 - t); V.shake = { t0: fin.L, amp: 6, len: 0.5, down: true };
          // (v0.89.1, plan 43) the floor goes in under her and the whole funnel's water is thrown off it in one wall
          Fx.kind('nvPit', { x: p.x + 4, y: p.y + 3, r: 50, n: 12, glow: HN_EL, cool: 1.6, t0: fin.L, life: 4 });
          Fx.kind('nvWave', { x: p.x, y: p.y + 2, r0: 14, r1: 230, h: 38, t0: fin.L, life: 0.95 });
          Fx.kind('esChunks', { x: p.x, y: p.y + 2, n: 20, v: 300, wide: 0.9, tones: NV_STONE, t0: fin.L, life: 2 });
          Fx.kind('nvFeather', { x: p.x, y: p.y - 60, gy: p.y, n: 16, wide: 190, up: 110, t0: fin.L, life: 3.4 });
          Fx.kind('nmBurst', { x: p.x, y: p.y - 30, seed: 31, t0: fin.L, life: 0.6 });
          light(fin.L, p.x, p.y - 30, 150, 0.22);
          Fx.kind('esPuff', { x: p.x + 10, y: p.y + 3, w: 80, h: 40, n: 8, tones: NV_WET, t0: fin.L, life: 1.4 });
        }
        if (due('fcrv', fin.L + 0.06)) { const p = at(fin); V.F.living('hero').filter(h => !h.off && h !== tvOf(fin)).forEach((h, i) => { const p2 = hnAtU(h), d = Math.hypot(p2.x - p.x, p2.y - p.y) || 1, k = Math.max(0, d - 26) / d; Fx.kind('nmZap', { x0: p.x, y0: p.y + 1, x1: p.x + (p2.x - p.x) * k, y1: p.y + 1 + (p2.y - p.y) * k, seed: 60 + i, w: 2, forks: 0.6, t0: fin.L + 0.06, life: 0.35 }); }); }
        bl.filter(b => b.def.fin > 0).forEach((q2, i) => {
          if (!tvOf(q2).down && due('fcr' + i, q2.L - 0.12)) { const p = at(fin), p2 = at(q2); Fx.kind('nmZap', { x0: p.x, y0: p.y, to: () => { const r2 = hnAtU(tvOf(q2)); return [r2.x, r2.y - 2]; }, seed: 60 + i, w: 2, t0: q2.L - 0.12, life: 0.3 }); Fx.kind('nmCrack', { x0: p.x, y0: p.y + 1, x1: p2.x, y1: p2.y + 1, tgt: tvOf(q2), grow: 0.12, hit: q2.L, seed: 70 + i, t0: q2.L - 0.12, life: 1.4 }); }
          hitFlash('hf' + i, q2, false);
        });
        if (a.done) { const TL = tailL(); if (due('hop', TL + 1.45)) { Sfx.play('huLand', TL + 1.45 - t); Fx.dust({ x: ax - 16, y, dir: -1, n: 6, t0: TL + 1.45 }); Fx.dust({ x: ax + 16, y, dir: 1, n: 6, t0: TL + 1.45 }); } }
      }
    }

    // ---- charged parts of the kept moves
    if (ch) {
      const B = now();
      if (id === 'hnPounce') {
        if (bl[0] && T > t0 + 0.7 && T < bl[0].L) { const f2 = hnPt(V, a, T, hnFeet); if (f2) Fx.kind('nmZap', { x0: f2.x, y0: f2.y, x1: f2.x - dir * 18, y1: f2.y + (hash2(fr30, 1, 4551) - 0.5) * 10, seed: fr30, w: 1, t0: t, life: 0.12 }); }
        const bk = bl[bl.length - 1];
        if (bk && due('cburst', bk.L)) { const p = at(bk); Fx.kind('nmBurst', { x: p.x, y: p.y - 30, seed: 11, t0: bk.L, life: 0.45 }); Sfx.play('nmZap', bk.L - t); }
      }
      if (id === 'hnWing' && bl.length && T > bl[0].L - 0.12 && T < bl[bl.length - 1].L + 0.34 && fr30 % 2 === 0) {
        const w = hnPt(V, a, T, hnTipN); if (w) { if (due('wsp' + fr30, T)) Fx.sparks({ x: w.x, y: y - 2, dx: -dir, dy: -0.8, n: 5, speed: 130, life: 0.3, t0: T, tones: NM_SPARK }); Fx.kind('nmZap', { x0: w.x, y0: w.y, x1: w.x + 6, y1: y, seed: fr30, w: 1, forks: 0, t0: t, life: 1 / 30 }); scar('wsc' + fr30, T, Math.round(w.x), y); }
      }
      if (id === 'hnTail' && bl[0]) [-1, 1].forEach((sd, i) => { const b0 = bl[0]; if (due('tz' + i, b0.L + 0.08)) { const p = at(b0); Fx.kind('nmZap', { x0: p.x, y0: p.y + 1, x1: p.x + sd * 44, y1: p.y + 1 - sd * 3, seed: 130 + i, w: 2, forks: 0.5, t0: b0.L + 0.08, life: 0.4 }); Fx.kind('nmBurst', { x: p.x + sd * 44, y: p.y - 6, seed: 140 + i, t0: b0.L + 0.3, life: 0.4 }); if (!i) Sfx.play('nmZap', b0.L + 0.08 - t); } });
      if (id === 'hnTail') bl.slice(1).forEach((q2, i) => { if (due('tz' + i, q2.L - 0.08)) { const p = at(bl[0]); Fx.kind('nmZap', { x0: p.x, y0: p.y, to: () => { const r2 = hnAtU(tvOf(q2)); return [r2.x, r2.y]; }, seed: 130 + i, w: 2, forks: 0.4, t0: q2.L - 0.08, life: 0.35 }); } if (due('tb' + i, q2.L)) { const p2 = at(q2); Fx.kind('nmBurst', { x: p2.x, y: p2.y - 8, seed: 140 + i, t0: q2.L, life: 0.4 }); Sfx.play('nmZap', q2.L - t); } });
      if (id === 'hnToss' && bl[0] && T > t0 + 0.7 && T < bl[0].L) {
        const rel = bl[0].L - 0.58, p = at(bl[0]);
        let c2 = null;
        if (T < rel) c2 = hnPt(V, a, T, hnBeakTip);
        else { const f0 = hnPt(V, a, rel, hnBeakTip); if (f0) { const s2 = (T - rel) / 0.58; c2 = { x: lerp(f0.x, p.x, s2), y: lerp(f0.y, p.y - 20, s2) - Math.sin(s2 * Math.PI) * 40 }; } }
        if (c2) for (let i = 0; i < 2; i++) Fx.kind('nmZap', { x0: c2.x, y0: c2.y, x1: c2.x + (hash2(i, fr30, 4553) - 0.5) * 40, y1: c2.y + (hash2(i, fr30, 4555) - 0.5) * 30, seed: fr30 * 2 + i, w: 1, t0: t, life: 1 / 30 });
      }
      if (id === 'hnReck' && bl[0] && B && T > bl[0].L - 0.32 && T < bl[0].L) Fx.kind('nmZap', { x0: B.neck[2][0] + 10, y0: -20, x1: B.neck[2][0], y1: B.neck[2][1], seed: fr30, w: 3, forks: 0.5, t0: t, life: 1 / 30 });
      if (id === 'hnReck' && bl[0] && due('rz', bl[0].L)) { const p = at(bl[0]); Fx.kind('nmZap', { x0: p.x + 4, y0: -20, x1: p.x, y1: p.y, seed: 151, w: 4, forks: 0.6, t0: bl[0].L, life: 0.35 }); Sfx.play('huThunder', bl[0].L - t); }
    }
  };
  ART.nestMother.actFx.p39 = true;
}

// ---------------------------------------------------------------- plan 39 sounds
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  nmZap(S, t) { for (let i = 0; i < 5; i++) S.burst(t + i * 0.022, { dur: 0.02, f: 3000 + i * 700, q: 2, gain: 0.12 }); S.thump(t, { f0: 140, f1: 60, dur: 0.2, gain: 0.14 }); },
  nmBreath(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 2600, f1: 1600, q: 1.2, gain: 0.16, attack: 0.04 }); for (let i = 0; i < 14; i++) S.burst(t + i * 0.06, { dur: 0.02, f: 3600 + (i % 4) * 500, q: 2, gain: 0.08 }); S.thump(t, { f0: 90, f1: 50, dur: 0.8, gain: 0.16 }); },
  nmRoar(S, t) { S.noise(t, 0.9, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.22, attack: 0.05 }); S.thump(t, { f0: 70, f1: 40, dur: 0.9, gain: 0.22 }); S.ring(t, { f: 180, dur: 0.6, gain: 0.05, bend: 0.8 }); },
  nmCharge(S, t) { S.swish(t, { dur: 0.9, f0: 300, fp: 2400, f1: 3600, q: 2, gain: 0.08, peak: 0.95 }); for (let i = 0; i < 8; i++) S.burst(t + 0.1 + i * 0.1, { dur: 0.015, f: 4000 + i * 200, q: 3, gain: 0.05 + i * 0.006 }); },
});

// ================================================================ Last Flight, remade (2026-12-11)
// The user: "last could look much cooler". Her last, desperate move, with effects of its own: the sky splitting open
// over a rising spiral; the whole storm pulled into her, bolts striking her from the split all at once; a blazing
// stoop in a spiral of lightning with afterimages; the floor erupting in a crater of lightning and a ring of wind,
// rain and splinters blown out; then she lies spent, the sparks on her dying out.
if (typeof FX_KINDS !== 'undefined') {
  FX_FLOOR.add('nmCrater');
  Object.assign(FX_KINDS, {
    // the sky torn open from side to side: a jagged rift that widens, white at its heart, lightning running its edges
    nmSplit(q, e, u, dt) {
      const open = smooth(clamp(dt / 0.9, 0, 1)) * (1 - smooth(clamp((dt - e.close) / 0.6, 0, 1))), P = nmBoltPath(-20, e.y, AW + 20, e.y - 14, 77, 0.6);
      if (open <= 0) return;
      for (let i = 0; i < P.length - 1; i++) {
        const [ax, ay] = P[i], [bx, by] = P[i + 1], wv = open * (2 + 4 * Math.sin(Math.PI * clamp(ax / AW, 0, 1))) * (0.7 + 0.5 * hash2(i, 1, 4701));
        for (let d = -Math.ceil(wv + 3); d <= Math.ceil(wv + 3); d++) {
          const ad = Math.abs(d), col = ad < wv * 0.4 ? '#ffffff' : ad < wv * 0.8 ? HN_EL[4] : ad < wv ? HN_EL[3] : HN_EL[2];
          if (ad >= wv) nmDith(q, ax, ay + d, bx, by + d, col, 0.4 * open); else skLine(q, ax, ay + d, bx, by + d, col);
        }
      }
      const fr = Math.floor(dt * 15);
      for (let k = 0; k < 2; k++) { const i = Math.floor(hash2(fr, k, 4703) * (P.length - 4)) + 2; nmBolt(q, P[i][0], P[i][1], P[i][0] + (hash2(fr, k, 4705) - 0.5) * 60, P[i][1] + 14 + hash2(fr, k, 4707) * 40, fr * 3 + k, 1, { forks: 0.5 }); }
    },
    // the storm held in her: a ring of short crackling arcs round her body, wider and thicker as it builds
    nmAura(q, e, u, dt) {
      const fr = Math.floor(e.t0 * 30), n = 5 + Math.round(e.k * 4);
      for (let i = 0; i < n; i++) {
        const an = hash2(fr >> 1, i, 4711) * TAU, r0 = e.r * (0.55 + 0.25 * hash2(fr, i, 4713)), r1 = e.r * (0.9 + 0.35 * hash2(fr, i, 4715));
        nmBolt(q, e.x + Math.cos(an) * r0, e.y + Math.sin(an) * r0 * 0.8, e.x + Math.cos(an + 0.3) * r1, e.y + Math.sin(an + 0.3) * r1 * 0.8, fr * 7 + i, 1, { forks: 0.3, rough: 1.4 });
      }
    },
    // two bolts winding round each other down the line of her stoop, from the top to where she is now
    nmHelix(q, e) {
      const L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, nx = -(e.y1 - e.y0) / L, ny = (e.x1 - e.x0) / L, n = Math.max(4, Math.round(L / 14)), fr = Math.floor(e.t0 * 30);
      for (const ph of [0, Math.PI]) {
        let px = e.x0, py = e.y0;
        for (let i = 1; i <= n; i++) {
          const k = i / n, w = Math.sin(k * 7 + ph + e.t0 * 18) * (6 + 10 * k), x = lerp(e.x0, e.x1, k) + nx * w, y = lerp(e.y0, e.y1, k) + ny * w;
          nmBolt(q, px, py, x, y, fr * 13 + i + (ph ? 50 : 0), 1, { forks: 0.2, rough: 1.2 });
          px = x; py = y;
        }
      }
    },
  });
}
// her afterimages: on Last Flight's stoop, and on the funnel's dives
if (typeof ART !== 'undefined' && ART.nestMother && !Object.getOwnPropertyDescriptor(ART.nestMother, 'ghosts')) {
  ART.nestMother.ghostTint = '#5040b0';
  Object.defineProperty(ART.nestMother, 'ghosts', { configurable: true, get() {
    const F = typeof View !== 'undefined' && View.F, a = F && F.act;
    if (!a || !a.actor || a.actor.kind !== 'hunterNest' || !a.blows) return false;
    const t = F.t;
    if (a.id === 'hnLast') { const fb = a.blows.find(b => b.def.fin === 0); return !!fb && t > fb.L - 0.58 && t < fb.L + 0.04; }
    if (a.id === 'hnFunnel') return a.blows.some(b => Math.abs(t - b.L) < (b.def.fin === 0 ? 0.45 : 0.3) && t < b.L + 0.05);
    return false;
  } });
}
// banking: on her orbit she leans into the curve (a whole-body roll, from how fast her heading is turning)
if (typeof ART !== 'undefined' && ART.nestMother && !ART.nestMother.state.bank) {
  const st1 = ART.nestMother.state;
  ART.nestMother.state = function (v, p, t, a) {
    st1.call(this, v, p, t, a);
    if (!a || a.actor !== v.u || !a.nsPath || (a.id !== 'hnFunnel' && a.id !== 'hnLast')) return;
    if (a.id === 'hnLast' && View.dispTime(a, t) > a.t0 + 3.7) return;          // (on Last Flight only on the climb: its stoop is straight)
    const V = View, T = V.dispTime(a, t), P0 = nsPathAt(V, a, T - 0.05), P1 = nsPathAt(V, a, T), P2 = nsPathAt(V, a, T + 0.05);
    if (!P0 || !P2 || P1.up < 30) return;
    const vx = (P2.x - P0.x) / 0.1, vy = ((P2.y - P2.up) - (P0.y - P0.up)) / 0.1, ax = (P2.x - 2 * P1.x + P0.x) / 0.0025, ay = ((P2.y - P2.up) - 2 * (P1.y - P1.up) + (P0.y - P0.up)) / 0.0025;
    const sp = Math.hypot(vx, vy); if (sp < 40) return;
    p.roll = clamp(((vx * ay - vy * ax) / (sp * sp * sp)) * 2600 * (v.flip ? -1 : 1), -32, 32);
  };
  ART.nestMother.state.bank = true;
}
// ---------------------------------------------------------------- Last Flight, her ultimate (2026-12-11, second pass)
// the moment's own pieces (the climb's are above): the sign on the ground under the next one she calls the storm down
// on; the bolt forking off her body onto them; her blinding at the top; the storm breaking after
function nsLastFin(a) { return a && a.blows && a.blows.find(b => b.def.fin === 0); }
// the rain stands still in the air from her scream until she dives (js/fields-nest.js reads this)
function nsRainHeld(t) {
  const F = typeof App !== 'undefined' && App.F, a = F && F.act, fb = a && a.id === 'hnLast' && nsLastFin(a);
  return !!fb && t > a.t0 + 0.8 && t < fb.L - 0.6 && !(a.nsGround && t > a.nsGroundT);
}
if (typeof FX_KINDS !== 'undefined') {
  FX_FLOOR.add('nmSigil');
  Object.assign(FX_KINDS, {
    // who is next: a ragged ring of static on the ground round them, three crackling spokes, flickering (it does not
    // shrink or count: it says who, not when)
    nmSigil(q, e, u, dt) {
      const p = e.place2 ? e.place2() : e, fr = Math.floor(dt * 20), a = Math.min(1, dt / 0.12), rx = 20, ry = 7;
      for (let i = 0; i < 48; i++) {
        const an = i / 48 * TAU, j = (hash2(fr, i, 4801) - 0.5) * 3, x = p.x + Math.cos(an) * (rx + j), y = p.y + Math.sin(an) * (ry + j * 0.4);
        if (bayer(x, y) < a * (hash2(fr >> 1, i, 4803) < 0.8 ? 1 : 0.2)) hnPx(q, x, y, i % 7 === fr % 7 ? '#ffffff' : HN_EL[3]);
      }
      for (let k = 0; k < 3; k++) { const an = k / 3 * TAU + fr * 0.7; nmBolt(q, p.x + Math.cos(an) * rx * 0.3, p.y + Math.sin(an) * ry * 0.3, p.x + Math.cos(an) * rx, p.y + Math.sin(an) * ry, fr * 5 + k, 1, { forks: 0, rough: 1.6 }); }
    },
    // the storm called down through her: a bolt leaves the tip of her raised wing, forks and kinks its way down to
    // them, two thinner ones off her other wing and her crest join it on the way; where it lands, the ground splashes
    // up in a star of short arcs and a column of light for a blink
    nmSmite(q, e, u, dt) {
      const src = e.from ? e.from() : null, tx = e.x, ty = e.y, fr = Math.floor(dt * 30);
      if (src && dt < 0.22) {
        nmBolt(q, src[0][0], src[0][1], tx, ty - 4, e.seed * 7 + (fr >> 1), dt < 0.08 ? 3 : 2, { forks: 0.9, rough: 1.5 });
        for (let k = 1; k < src.length; k++) { const mx = lerp(src[k][0], tx, 0.55) + (hash2(e.seed, k, 4811) - 0.5) * 50, my = lerp(src[k][1], ty, 0.55); nmBolt(q, src[k][0], src[k][1], mx, my, e.seed * 11 + k + fr, 1, { forks: 0.4, rough: 1.4 }); }
      }
      if (dt < 0.1) for (let yy = ty - 120; yy < ty; yy++) { const w = 3 + (ty - yy) * 0.02; for (let x2 = -w; x2 <= w; x2++) if (bayer(tx + x2, yy) < 0.7 - Math.abs(x2) / w * 0.6) hnPx(q, tx + x2, yy, Math.abs(x2) < w * 0.4 ? '#ffffff' : HN_EL[4]); }
      if (dt < 0.3) for (let k = 0; k < 7; k++) { const an = Math.PI + k / 6 * Math.PI + (hash2(e.seed, k, 4813) - 0.5) * 0.3, L = (14 + 22 * hash2(e.seed, k, 4815)) * Math.min(1, dt / 0.06) * (1 - dt / 0.3); nmBolt(q, tx, ty - 2, tx + Math.cos(an) * L * 1.4, ty - 2 + Math.sin(an) * L, e.seed * 3 + k + fr, 1, { forks: 0.2, rough: 1.5 }); }
    },
    // the storm breaking: pale shafts of daylight slanting down through the torn cloud, widening, then fading
    nmBreak(q, e, u) {
      const k = Math.sin(Math.PI * Math.min(1, u * 1.3)) * (u < 0.77 ? 1 : 1 - (u - 0.77) / 0.23);
      for (let s2 = 0; s2 < 4; s2++) {
        const x0 = 90 + s2 * 140 + hash2(s2, 1, 4831) * 40, w0 = (10 + 16 * hash2(s2, 2, 4831)) * (0.4 + 0.6 * Math.min(1, u * 3));
        q.save(); for (let y = 0; y < AH - 40; y += 2) { const x = x0 + y * 0.32, w = w0 + y * 0.08, f2 = k * (1 - y / AH) * 0.22; q.globalAlpha = f2 * 0.6; q.fillStyle = '#a8aac0'; q.fillRect(Math.round(x - w), y, Math.round(w * 2), 2); q.globalAlpha = f2; q.fillStyle = '#e8e4d0'; q.fillRect(Math.round(x - w * 0.35), y, Math.max(1, Math.round(w * 0.7)), 2); } q.restore();
      }
    },
  });
}
// the stage while she does it: dark, in her colours; light coming back as the storm breaks
if (typeof ART !== 'undefined' && ART.nestMother && !(ART.nestMother.cineDark && ART.nestMother.cineDark.last)) {
  const cd0 = ART.nestMother.cineDark;
  ART.nestMother.cineDark = function (V, a, t) {
    const fb = a && a.id === 'hnLast' && nsLastFin(a);
    if (!fb) return cd0 ? cd0.call(this, V, a, t) : 0;
    return 0.5 * smooth(clamp((t - a.t0 - 0.75) / 0.6, 0, 1)) * (1 - smooth(clamp((t - fb.L - 0.5) / 1.2, 0, 1))) + (t > fb.L - 1.15 && t < fb.L - 0.6 ? 0.15 : 0);
  };
  ART.nestMother.cineDark.last = true;
}
// the camera: in on her as she screams; with her up the spiral; wide on the party while she calls the storm down; in
// on her as she takes the storm into herself; down with her; in on the crater; back out
if (typeof ART !== 'undefined' && ART.nestMother && ART.nestMother.cineCam && !ART.nestMother.cineCam.last) {
  const cc0 = ART.nestMother.cineCam;
  ART.nestMother.cineCam = function (V, a, t, c) {
    const fb = a && a.id === 'hnLast' && a.nsPath && nsLastFin(a);
    if (!fb || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) return cc0.call(this, V, a, t, c);
    const T = V.dispTime(a, t), L = fb.L, p = nsPathAt(V, a, T), end = a.done && isFinite(a.endT) ? a.endT : T + 9, s = T - a.t0;
    if (!p) return cc0.call(this, V, a, t, c);
    const k = smooth(clamp((s - 0.4) / 0.5, 0, 1)) * (1 - smooth(clamp((t - end + 0.7) / 0.7, 0, 1)));
    const hx = p.x - 20, hy = p.y - p.up * 0.7 - 50;
    // (2026-12-11, "less stuttery as it crashes into the player") every change of zoom eased; on the stoop the camera no
    // longer locks to her each frame but slides on one eased curve from where she starts down to where she lands; on
    // contact one small eased push in and one decaying bounce (no random shake: see enemyLands below)
    let x = hx, y = hy, z = lerp(1.18, 1.0, smooth(clamp((s - 1.7) / 0.5, 0, 1)));
    // (2026-12-11, final pass) while she takes the storm in, the camera frames her and the one she picked together, so who
    // it will be is always on the screen (it used to push in on her alone and leave them out of the frame)
    if (T >= L - 2.7 && T < L - 0.6) { const tg = fb.tgt || a.nsPick || a.target, w = smooth(clamp((T - (L - 2.7)) / 0.6, 0, 1)); if (tg) { x = lerp(hx, (hx + tg.x) / 2, w); y = lerp(hy, (p.y - p.up * 1.2 - 20 + tg.y - 20) / 2, w); } z = lerp(1.0, 1.16, smooth(clamp((T - (L - 2.4)) / 1.3, 0, 1))); }
    else if (s >= 1.9 && T < L - 2.7) { const w = smooth(clamp((s - 3.4) / 0.6, 0, 1)); x = lerp(hx, c.x, w * 0.75); y = lerp(hy, c.y, w * 0.6); }
    if (T >= L - 0.6) {
      const p0 = nsPathAt(V, a, L - 0.6), tg = fb.tgt || a.nsPick || a.target, kd = smooth(clamp((T - (L - 0.6)) / 0.62, 0, 1));
      const tg0 = fb.tgt || a.nsPick || a.target, sx = tg0 ? (p0.x - 20 + tg0.x) / 2 : p0.x - 20, sy = tg0 ? (p0.y - p0.up * 1.2 - 20 + tg0.y - 20) / 2 : p0.y - p0.up * 0.7 - 50, ix = (tg ? tg.x : p.x) + 14, iy = (tg ? tg.y : p.y) - 46;
      x = lerp(sx, ix, kd); y = lerp(sy, iy, kd);
      const q = t - L;
      z = lerp(1.16, 1.22, kd);
      if (q > 0) { z = 1.22 + 0.07 * Math.sin(Math.PI * Math.min(1, q / 0.5)) * (q < 0.25 ? 1 : 1) - 0.12 * smooth(clamp((q - 0.5) / 1.2, 0, 1)); y += 5 * Math.sin(q * 2 * Math.PI * 6) * Math.exp(-q * 6); }
    }
    return { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) };
  };
  ART.nestMother.cineCam.last = true;
}
if (typeof ART !== 'undefined' && ART.nestMother && !ART.nestMother.actFx.last) {
  const af1 = ART.nestMother.actFx;
  ART.nestMother.actFx = function (V, a, t, due, dir) {
    af1.call(this, V, a, t, due, dir);
    const b = a.id === 'hnLast' && nsLastFin(a); if (!b) return;
    const t0 = a.t0, L = b.L, T = V.dispTime(a, t), av = V.of(a.actor), B = nmBodyPts(av), fr = Math.floor(T * 30);
    const light = (T2, x, y, r, k, col, life = 0.2) => V.lights.push({ x, y, r, col: col || HN_STORM, a: k, t0: T2, life });
    const held = !!(a.nsGround && T > a.nsGroundT);
    // 1. the scream, and the storm answering
    if (due('lcry', t0 + 0.75)) {
      Sfx.play('huScreech', t0 + 0.75 - t); Sfx.play('nmRoar', t0 + 0.8 - t); V.shake = { t0: t0 + 0.75, amp: 5, len: 0.8 };
      if (B) Fx.kind('nvRoar', { x: B.beak[0], y: B.beak[1] + 10, dir, spread: 1.1, r: 330, t0: t0 + 0.8, life: 0.9 });
      if (B) for (let k = 0; k < 2; k++) Fx.kind('nmZap', { x0: B.beak[0], y0: B.beak[1], x1: B.beak[0] + (k ? 120 : -90), y1: -10, seed: 230 + k, w: 2, forks: 0.6, t0: t0 + 0.8 + k * 0.12, life: 0.25 });
    }
    if (due('lans', t0 + 1.15)) { Sfx.play('huThunder', t0 + 1.15 - t); Sfx.play('hnPour', t0 + 1.2 - t); light(t0 + 1.15, AW / 2, 30, 500, 0.3, [190, 170, 255], 0.4); }
    if (T > t0 + 0.8 && T < L + 0.6) V.lights.push({ x: av.x, y: av.y - 40, r: 220, col: [150, 110, 255], a: 0.06, t0: t, life: 1 / 30 });
    // 2. the spiral: the path she flies left glowing behind her; the sky splits open
    if (T > t0 + 1.95 && T < t0 + 3.9) {
      const pts = []; for (let T2 = Math.max(t0 + 1.9, T - 0.7); T2 <= T; T2 += 1 / 30) { const q = hnPt(V, a, T2, hnHead); if (q) pts.push([q.x, q.y]); }
      Fx.kind('nmRibbon', { pts, t0: t, life: 1 / 30 });
      if (fr % 6 === 0 && due('lsp' + fr, T) && B) Fx.sparks({ x: B.wingN[3][0], y: B.wingN[3][1], dx: 0, dy: 1, n: 6, speed: 90, life: 0.5, t0: T, tones: NM_SPARK });
    }
    if (due('lup', t0 + 1.9)) { Sfx.play('huBuffet', t0 + 1.9 - t); Fx.kind('nvWave', { x: a.actor.x, y: a.actor.y + 2, r0: 14, r1: 170, h: 28, t0: t0 + 1.9, life: 0.8 }); Fx.kind('esPuff', { x: a.actor.x, y: a.actor.y + 3, w: 70, h: 32, low: true, n: 7, tones: NV_WET, t0: t0 + 1.9, life: 1.2 }); Fx.kind('nvFeather', { x: a.actor.x, y: a.actor.y - 60, gy: a.actor.y, n: 9, t0: t0 + 1.95, life: 3 }); }
    [2.2, 2.7, 3.2].forEach((k, i) => { if (due('lbeat' + i, t0 + k)) Sfx.play('nmWing', t0 + k - t); });
    if (due('split', t0 + 2.4)) { Fx.kind('nmSplit', { y: 12, t0: t0 + 2.4, life: L - t0 - 2.4 + 2.2, close: L - t0 - 2.4 + 0.7 }); Sfx.play('huThunder', t0 + 2.4 - t); light(t0 + 2.4, AW / 2, 20, 400, 0.35, [220, 220, 255], 0.4); V.shake = { t0: t0 + 2.4, amp: 3, len: 0.6 }; }
    if (T > t0 + 2.4 && T < L + 0.6) V.lights.push({ x: AW / 2, y: 20, r: 360, col: [200, 196, 255], a: 0.08 + 0.04 * Math.sin(T * 13), t0: t, life: 1 / 30 });
    // 3. the storm called down on each of them in turn
    a.blows.filter(q => q.def.call != null).forEach((q, i) => {
      const tg = q.tgt; if (!tg) return;
      const at = () => ({ x: hnAtU(tg).x, y: tg.y + 1 });
      if (due('sig' + i, q.L - 0.55)) { const p0 = at(); Fx.kind('nmSigil', { x: p0.x, y: p0.y, place2: at, t0: q.L - 0.55, life: 0.6 }); Sfx.play('nmCharge', q.L - 0.3 - t); }
      if (due('smite' + i, q.L)) {
        const p0 = at();
        Fx.kind('nmSmite', { x: p0.x, y: p0.y, seed: 240 + i, from: () => { const b2 = nmBodyPts(V.of(a.actor)); return b2 ? [b2.wingN[3], b2.wingF[3], b2.crest] : null; }, t0: q.L, life: 0.32 });
        Sfx.play('huThunder', q.L - t); V.shake = { t0: q.L, amp: 4, down: true, len: 0.3 };
        light(q.L, p0.x, p0.y - 40, 160, 0.5, [225, 220, 255], 0.2); Fx.sparks({ x: p0.x, y: p0.y - 4, dx: 0, dy: -1, n: 16, speed: 180, life: 0.5, t0: q.L, tones: NM_SPARK });
      }
    });
    // 4. the storm pulled into her: three, four, six, then eight bolts at once from the split
    [[2.4, 3], [2.05, 4], [1.75, 6], [1.5, 8]].forEach(([k, n], j) => {
      const at = L - k; if (!due('lg' + j, at) || !B || held) return;
      for (let i = 0; i < n; i++) { const sx = 30 + hash2(j, i, 4741) * (AW - 60); Fx.kind('nmZap', { x0: sx, y0: 20, to: () => { const b2 = nmBodyPts(V.of(a.actor)); const pts = b2 ? [b2.crest, b2.wingN[3], b2.wingF[3], b2.neck[2], b2.wingN[2], b2.wingF[2], b2.wingN[1], b2.wingF[1]] : null; return pts ? pts[i] : [sx, 100]; }, seed: 200 + j * 10 + i, w: j > 1 ? 3 : 2, forks: 0.6, t0: at, life: 0.3 }); }
      light(at, B.crest[0], B.crest[1], 160, 0.3 + j * 0.08); V.shake = { t0: at, amp: 3 + j, len: 0.3 }; Sfx.play('huThunder', at - t); Sfx.play('nmZap', at + 0.02 - t);
    });
    if (B && !held && T > L - 2.4 && T < L - 0.6) {
      const g = clamp((T - (L - 2.4)) / 1.3, 0, 1);
      Fx.kind('nmCharge', { sets: [B.neck, B.wingN, B.wingF], k: 1, t0: t, life: 1 / 30 });
      Fx.kind('nmAura', { x: B.neck[0][0], y: B.neck[0][1] - 10, r: 40 + 40 * g, k: g, t0: t, life: 1 / 30 });
      if (T > L - 1.7) Fx.kind('nmBlind', { x: B.neck[0][0], y: B.neck[0][1] - 8, k: clamp((T - (L - 1.7)) / 0.6, 0, 1), t0: t, life: 1 / 30 });
      V.lights.push({ x: B.neck[0][0], y: B.neck[0][1] - 10, r: 60 + 60 * g, col: [235, 230, 255], a: 0.12 + 0.2 * g, t0: t, life: 1 / 30 });
    }
    // two heartbeats, then nothing
    if (due('hb1', L - 1.3)) Sfx.play('huBeat', L - 1.3 - t);
    if (due('hb2', L - 1.12)) Sfx.play('huBeat', L - 1.12 - t);
    // (2026-12-11) as she goes over to the one she picked: the sign of who it will be under them until she lands (who, not when)
    if (due('lsig', L - 2.6)) { const tg = b.tgt || a.nsPick || a.target; if (tg) Fx.kind('nmSigil', { x: hnAtU(tg).x, y: tg.y + 1, place2: () => ({ x: hnAtU(tg).x, y: tg.y + 1 }), t0: L - 2.6, life: 2.62 }); }
    // 5. the stoop: a spiral of lightning round the line she falls down; the crackle a third of a second out
    if (due('ldive', L - 0.6)) { Sfx.play('huScreech', L - 0.6 - t); Sfx.play('nmCharge', L - 0.55 - t); Sfx.play('nmZap', L - 0.33 - t); }
    if (B && T > L - 0.6 && T < L) { const top = nsPathAt(V, a, L - 0.6); if (top) Fx.kind('nmHelix', { x0: top.x - 10, y0: top.y - top.up - 30, x1: B.neck[0][0], y1: B.neck[0][1], t0: t, life: 1 / 30 }); V.lights.push({ x: B.neck[0][0], y: B.neck[0][1], r: 70, col: HN_STORM, a: 0.15, t0: t, life: 1 / 30 }); }
    if (due('limp', L)) {
      const tg = b.tgt || a.nsPick || a.target, p = { x: hnAtU(tg).x, y: tg.y };
      Sfx.play('huLand', L - t); Sfx.play('huThunder', L + 0.03 - t); Sfx.play('nmZap', L - t); Sfx.play('hnCrash', L + 0.05 - t);
      Fx.kind('nmCrater', { x: p.x + 2, y: p.y + 2, r: 92, t0: L, life: 3.4 });
      Fx.kind('nmShock', { x: p.x + 2, y: p.y, t0: L, life: 0.9 });
      Fx.kind('nmBurst', { x: p.x + 14, y: p.y - 8, seed: 211, t0: L, life: 0.6 });
      Fx.kind('nmZap', { x0: p.x + 14, y0: -20, x1: p.x + 22, y1: p.y, seed: 213, w: 3, forks: 0.7, t0: L, life: 0.4 });
      light(L, p.x, p.y - 30, 180, 0.2, [200, 190, 255], 0.3);
      Fx.kind('esChunks', { x: p.x, y: p.y + 2, n: 28, v: 340, wide: 1, tones: NV_STONE, t0: L, life: 2.6 });
      Fx.kind('esPuff', { x: p.x - 50, y: p.y + 3, w: 62, h: 46, n: 7, tones: NV_WET, t0: L + 0.02, life: 1.6 }); Fx.kind('esPuff', { x: p.x + 56, y: p.y + 3, w: 62, h: 40, n: 7, tones: NV_WET, t0: L + 0.04, life: 1.6 });
      Fx.kind('nvFeather', { x: p.x, y: p.y - 70, gy: p.y, n: 26, wide: 230, up: 130, t0: L, life: 4 });
      Fx.sparks({ x: p.x, y: p.y - 10, dx: 0, dy: -1, n: 30, speed: 280, life: 0.7, t0: L, tones: NM_SPARK });
    }
    // spent: the sparks on her come slower and slower, then stop; the storm breaks and the light comes back
    if (B && T > L + 0.15 && T < L + 1.6) { const k = 1 - (T - L - 0.15) / 1.45, gap = Math.round(2 + (1 - k) * 10); if (fr % gap === 0 && due('ld' + fr, T)) { const W = hash2(fr, 1, 4751) < 0.5 ? B.wingN : B.wingF, q = W[Math.floor(hash2(fr, 2, 4751) * 4)]; Fx.sparks({ x: q[0], y: q[1], dx: 0, dy: 1, n: 3, speed: 50, life: 0.5, t0: T, tones: NM_SPARK }); if (k > 0.4) Fx.kind('nmZap', { x0: q[0], y0: q[1], x1: q[0] + (hash2(fr, 3, 4751) - 0.5) * 16, y1: q[1] + 6, seed: fr, w: 1, forks: 0, t0: T, life: 0.07 }); } }
    if (due('break', L + 0.55)) { Fx.kind('nmBreak', { t0: L + 0.55, life: 2.0 }); Sfx.play('hnPour', L + 0.6 - t); }
    if (T > L + 0.55 && T < L + 2.5) V.lights.push({ x: AW / 2, y: 0, r: 520, col: [240, 236, 210], a: 0.12 * Math.sin(Math.PI * (T - L - 0.55) / 1.95), t0: t, life: 1 / 30 });
  };
  ART.nestMother.actFx.last = true;
}

// (2026-12-11) Last Flight's contact: the user, "make it less stuttery as it crashes into the player". What stuttered:
// the engine holds the pose from the moment of contact until the press is settled, then held it again for the blow's
// weight (0.15 s taken), so she stood still 8 frames; a random shake of 9 px (hers) then one of up to 19 px (the
// engine's, from the blow's weight) jumped the picture every frame; a braking pose 1 frame long flipped her lean 70 ->
// -33 -> 18; the bank roll swung on the straight stoop; the camera's zoom snapped from 1.42 to 1.24 at the stoop and
// it locked to her every frame. Now: one freeze of about 3 frames in all from contact, no random shake or punch.
if (typeof View !== 'undefined' && View.enemyLands && !View.enemyLands.nsLast) {
  const el0 = View.enemyLands;
  View.enemyLands = function (e) {
    const r = el0.apply(this, arguments), a = e.act, b = e.blow;
    if (a && a.id === 'hnLast' && b && b.def.fin === 0 && this.warp && this.warp.act === a) {
      this.warp.hold = Math.max(0.02, 0.07 - Math.max(0, e.t - b.L));
      this.shake = { t0: -9, amp: 0 }; this.punch = null;
    }
    return r;
  };
  View.enemyLands.nsLast = true;
}

// ================================================================ her effects, renewed (v0.89.1, plan 43)
// What is hers: wet dust and rain thrown up off the rock, the air torn violet where a wing or the tail has gone through
// it, hooked talon cuts, black feathers that come loose and sink to the floor, and the floor broken where she lands.
// (the helpers efBlade, efStreak, efImg and efNoise are js/foes/hunter.js's; esPuff and esChunks js/foes/smith-fx.js's)
const NV_WET = ['#5c6488', '#3c4262', '#262a42', '#14161f'];          // wet dust, light to dark
const NV_RAIN = ['#262c48', '#4c5888', '#8a96c8', '#ced6f4'];          // rain and spray, dark to light
const NV_TORN = ['#1c1040', '#3c2488', '#7448cc', '#c0a4f8'];          // torn air, dark to its edge
const NV_TORNR = ['#2a0610', '#6a1018', '#b8242a', '#f4867a'];
const NV_STONE = ['#86809a', '#4e4a60', '#1c1a28'];
const NV_BARK = ['#8a7058', '#54402e', '#241a14'];
const nvA = (q, k) => { q.globalAlpha = Math.round(clamp(k, 0, 1) * 4) / 4; };
// a limb's way as a round curve: her poses are drawn 30 times a second, so its points come in steps; the steps are dropped
// and a smooth line put through what is left (both lines together, so they stay a pair)
function nvRound(O, I) {
  const K = [0]; for (let i = 1; i < O.length; i++) { const k = K[K.length - 1]; if (Math.hypot(O[i].x - O[k].x, O[i].y - O[k].y) > 3) K.push(i); }
  if (K.length < 3) return { O, I };
  const t0 = O[0].t, t1 = O[O.length - 1].t, n = 30, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const line = P => { const Q = []; for (let i = 0; i <= n; i++) { const v = i / n * (K.length - 1), j = Math.min(K.length - 2, Math.floor(v)), k = v - j, g = m => P[K[clamp(m, 0, K.length - 1)]], a = g(j - 1), b = g(j), c = g(j + 1), d = g(j + 2); Q.push({ x: cr(a.x, b.x, c.x, d.x, k), y: cr(a.y, b.y, c.y, d.y, k), t: lerp(t0, t1, i / n) }); } return Q; };
  return { O: line(O), I: line(I) };
}
// the jagged lines a crack runs along: n of them out of the middle, none the same length
function nvCracks(e, n, R) {
  if (e.ck) return e.ck;
  e.ck = [];
  for (let i = 0; i < n; i++) {
    const h = j => hash2(e.seed, i * 13 + j, 4901), an = (i + 0.15 + 0.7 * h(1)) / n * TAU, L = R * (0.6 + 0.5 * h(2)), P = []; let a = an;
    for (let k = 0; k <= 7; k++) { const r = R * 0.3 + (L - R * 0.3) * k / 7; a += (h(3 + k) - 0.5) * 0.34; P.push([Math.cos(a) * r, Math.sin(a) * r * 0.36]); }
    e.ck.push(P);
    if (h(11) < 0.6) { const b = P[4], s = h(12) < 0.5 ? -1 : 1, Q = [b]; let a2 = a + s * 0.7; for (let k = 1; k < 4; k++) { a2 += (h(13 + k) - 0.5) * 0.5; Q.push([Q[k - 1][0] + Math.cos(a2) * L * 0.13, Q[k - 1][1] + Math.sin(a2) * L * 0.05]); } e.ck.push(Q); }
  }
  return e.ck;
}
// the floor broken in: a pit with a lip of slabs, lit on the side toward us, and the cracks out of it. e.glow: five tones,
// dark to light, what burns in the cracks before they go cold
function nvPit(q, e, u, dt) {
  const R = e.r, ry = 0.36, gone = 1 - clamp((u - 0.75) / 0.25, 0, 1), open = clamp(dt / 0.08, 0, 1), heat = e.glow ? 1 - clamp(dt / (e.cool || 1.4), 0, 1) : 0;
  nvA(q, gone);
  const C = nvCracks(e, e.n || 8, R * 1.25), G = e.glow;
  for (const P of C) for (let k = 1; k < P.length; k++) {
    if (k / P.length > open) break;
    const [ax, ay] = P[k - 1], [bx, by] = P[k], x0 = e.x + ax, y0 = e.y + ay, x1 = e.x + bx, y1 = e.y + by, hk = heat * 1.25 - k / P.length * 0.5;
    skLine(q, x0, y0 + 1, x1, y1 + 1, hk > 0.1 ? G[1] : '#34344a');
    if (k < 6) skLine(q, x0, y0 - 1, x1, y1 - 1, '#06060b'); if (k < 3) skLine(q, x0, y0 - 2, x1, y1 - 2, '#06060b');
    skLine(q, x0, y0, x1, y1, hk > 0.65 ? G[4] : hk > 0.35 ? G[3] : hk > 0.1 ? G[2] : '#06060b');
  }
  const rx = Math.ceil(R * 0.72), yy = Math.ceil(rx * ry) + 1;
  for (let y = -yy; y <= yy; y++) for (let x = -rx; x <= rx; x++) {
    const d = Math.hypot(x, y / ry) / R, dd = Math.max(1, Math.hypot(x, y / ry)), rim = 0.4 + 0.26 * efNoise(x / dd * 2.2 + 9, y / ry / dd * 2.2 + 9, e.seed); if (d > rim) continue;
    const k = d / rim, n = efNoise(x * 0.22, y * 0.5, e.seed + 3); let c;
    if (k > 0.8) c = y > 0 ? (n > 0.55 ? '#5a587a' : '#3a3850') : n > 0.6 ? '#2c2b3e' : '#181824';
    else if (heat > 0.05 && n < heat * 0.62 * (1.15 - k)) c = G[n < heat * 0.25 ? 3 : 2];
    else c = y < -yy * 0.25 && k > 0.5 ? '#14141e' : '#07070c';
    hnPx(q, e.x + x, e.y + y, c);
  }
  q.globalAlpha = 1;
}
// a low wall of spray and wet dust running out over the floor from where she came down: one soft body, thick here, thin
// there, its crest broken into drops; torn open as it slows. e.tones: dark to light
function nvWave(q, e, u, dt) {
  const T = e.tones || NV_RAIN, H = e.h || 15, ry = e.ry || 0.34, R = e.r1 * 1.12 + 20, W = Math.ceil(R * 2), up = Math.ceil(R * ry + H * 1.7 + 12), HH = up + Math.ceil(R * ry + 6);
  efImg(q, e, Math.floor(dt * 24), Math.round(e.x - R), Math.round(e.y - up), W, HH, (pix, S) => {
    const r = lerp(e.r0 || 8, e.r1, easeOut(clamp(u * 1.15, 0, 1))), N = Math.max(30, Math.round(r * TAU * 1.1)), C = [efRGBA(T[0], 0.75), efRGBA(T[1], 0.5), efRGBA(T[1], 0.75), efRGBA(T[2], 0.5), efRGBA(T[2], 0.75)];
    const put = (x, y, c) => { x = Math.round(x + R); y = Math.round(y + up); if (x >= 0 && x < W && y >= 0 && y < HH) pix[y * S + x] = c; };
    for (let i = 0; i < N; i++) {
      const an = -Math.PI / 2 + (i % 2 ? 1 : -1) * (i >> 1) / N * TAU, c = Math.cos(an), s = Math.sin(an);          // (from the far side round to the near)
      const n = efNoise(c * 2.4 + 20, s * 2.4 + 20 + dt * 0.8, e.seed), f = efNoise(c * r * 0.09 + 40, s * r * 0.09 + 40 + dt * 2, e.seed + 1), v = n * 0.8 + f * 0.45 - 0.18 - u * 0.95; if (v < 0.02) continue;
      const rr = r * (0.9 + 0.2 * n), x = c * rr, y = s * rr * ry, h = H * Math.min(1, v * 1.6) * (1 - u * 0.5) * (s < 0 ? 1.2 : 0.85);
      for (let j = -2; j < h; j++) { const k = j / h, b = efNoise((x - j * c * 0.5) * 0.16, (y - j) * 0.16 - dt * 3, e.seed + 2); if (k > 0.45 && b < (k - 0.45) * 1.3) continue; if (j < 0 && b < 0.5) continue; if (b < 0.5 && bayer(Math.round(x - c * j * 0.5), Math.round(y - j)) > 0.35 + b) continue; put(x - c * j * 0.5, y - j, k > 0.6 && b > 0.5 ? C[4] : b > 0.62 ? C[3] : b > 0.4 ? C[2] : k < 0.25 ? C[0] : C[1]); }
      if (hash2(e.seed, i % 97, 4971) < 0.08) { const d = h + 3 + 9 * hash2(e.seed, i % 97, 4973) * Math.sin(Math.min(1, u * 1.5) * Math.PI); put(x, y - d, C[4]); put(x, y - d + 1, C[2]); }
    }
  });
}
Object.assign(FX_KINDS, {
  // the air torn open where a limb went through it: the sheet between the way its end went (e.O) and a line nearer her
  // body (e.I), both [{ x, y, t }]; only the last moment of it is there (e.keep), then it tears into shreds and is gone.
  // e.slat: the tips of her feathers, each cutting its own line a little behind the edge
  nvSweep(q, e, u, dt) {
    const keep = e.keep || 0.13, O = [], I = [], end = e.O[e.O.length - 1].t;
    for (let i = 0; i < e.O.length; i++) { const p = e.O[i]; if (p.t <= dt && dt - p.t < keep) { O.push(p); I.push(e.I[i]); } }
    if (O.length < 3) return;
    const out = clamp((dt - end) / keep, 0, 1);
    efBlade(q, O, I, e.tones || NV_TORN, e.seed, { w: e.w || 0.8, out });
    for (let s = 1; s <= (e.slat || 0); s++) {
      const k = s / (e.slat + 1), lag = Math.floor(O.length * 0.25 * hash2(s, e.seed, 4911)), P = [];
      for (let i = 0; i < O.length - lag; i++) P.push({ x: lerp(O[i].x, I[i].x, k), y: lerp(O[i].y, I[i].y, k) });
      if (P.length > 2) efStreak(q, P, j => 1.3 * Math.sin(j * j * Math.PI) * (1 - out), [(e.tones || NV_TORN)[0], (e.tones || NV_TORN)[2]]);
    }
  },
  // her talons: four hooked cuts, one after another, each opening from the top and closing behind itself; what is left for
  // a moment is the dark slit. e.red: Reckoning's
  nmRake(q, e, u, dt) {
    const T = e.red ? ['#5a0a12', '#c02a2c', '#ffb8a4'] : ['#2a1660', '#7a4ad8', '#d4c4ff'], s = e.size || 1;
    for (let i = 0; i < 4; i++) {
      const t = dt - i * 0.014; if (t < 0) continue;
      const b = clamp(t / 0.055, 0, 1), a = clamp((t - 0.075) / 0.11, 0, 1), L = (40 - Math.abs(i - 1.3) * 7) * s, ox = (i - 1.5) * 8 * s, P = [];
      const at = k => ({ x: e.x + ox - e.dir * (L * 0.36 - L * 0.62 * k) + e.dir * Math.sin(k * Math.PI) * 6 * s, y: e.y - L / 2 + L * k - Math.abs(i - 1.5) * 2 });
      if (a < b) { for (let k = 0; k <= 8; k++) P.push(at(lerp(a, b, k / 8))); efStreak(q, P, k => 3 * s * Math.sin(clamp(k * 0.85 + 0.1, 0, 1) * Math.PI), T); }
      if (t > 0.1 && u < 0.85) { const w = 1 - (t - 0.1) / 0.3; for (let k = 0.14; k < 0.86; k += 1 / L) { const p = at(k); if (bayer(p.x, p.y) < w) hnPx(q, p.x, p.y, e.red ? '#3a060c' : '#140a30'); } }
    }
  },
  // where the talons went into the rock: scratches, each a dark groove with its lit lip, and the crumbs beside it
  nvGouge(q, e, u) {
    nvA(q, (1 - u) * 3);
    for (let i = 0; i < 4; i++) {
      const L = 16 + hash2(e.seed, i, 4921) * 12, ox = (i - 1.5) * 11 + (hash2(e.seed, i, 4923) - 0.5) * 4, oy = (i % 2) * 3 - 1;
      for (let k = 0; k < L; k++) { const x = e.x + ox + e.dir * (k - L / 2), y = e.y + oy + (k / L - 0.5) * 4 + Math.sin(k * 0.5 + i) * 0.6, w = Math.sin(k / L * Math.PI); if (w > 0.5) hnPx(q, x, y - 1, '#08080e'); hnPx(q, x, y, '#08080e'); hnPx(q, x, y + 1, w > 0.4 ? '#4a4866' : '#26263a'); }
    }
    q.globalAlpha = 1;
  },
  nvPit: (q, e, u, dt) => nvPit(q, e, u, dt),
  nvWave: (q, e, u, dt) => nvWave(q, e, u, dt),
  // black feathers knocked loose: thrown up, then each rocks from side to side as it sinks, and lies where it lands
  nvFeather(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) {
      const h = j => hash2(e.seed, i * 11 + j, 4931), t = dt - h(1) * 0.08; if (t < 0) continue;
      const vx = ((h(2) - 0.5) * 2 * (e.wide || 90) + (e.dir || 0) * 60), up = (e.up || 60) * (0.4 + h(3)), k = 1 - Math.exp(-t * 4), sway = Math.sin(t * (2.6 + h(4)) + h(5) * 6);
      let x = e.x + vx * k * 0.6 + sway * 7 * Math.min(1, t * 2), y = e.y - up * k + Math.max(0, t - 0.15) * (26 + 20 * h(6)); const gy = e.gy + (h(7) - 0.5) * 12, lie = y >= gy;
      if (lie) { const tl = 0.15 + (gy - e.y + up) / (26 + 20 * h(6)); x = e.x + vx * 0.6 + Math.sin(tl * (2.6 + h(4)) + h(5) * 6) * 7; y = gy; }
      const fade = (1 - u) * 4; if (fade < 1 && bayer(x, y + i) > fade) continue;
      const an = lie ? (h(8) - 0.5) * 0.5 : sway * 0.9 + (h(9) < 0.5 ? 0.3 : -0.3), L = 3 + h(10) * 2.5, c = Math.cos(an), s = Math.sin(an) * (lie ? 0.3 : 1);
      for (let j = -L; j <= L; j++) { const px = x + c * j, py = y + s * j - (1 - (j / L) * (j / L)) * 1.2; hnPx(q, px, py + 1, '#0c0a14'); hnPx(q, px, py, j < -L * 0.5 ? '#9a86d8' : j < L * 0.3 ? '#4a4068' : '#2c2640'); }
    }
  },
  // the beak: one hard line down the way it came, and the bite it leaves
  nmPeck(q, e, u, dt) {
    const a = clamp((dt - 0.03) / 0.1, 0, 1); if (a >= 1) return;
    const P = []; for (let k = 0; k <= 8; k++) { const s = lerp(a, 1, k / 8); P.push({ x: e.x - e.dir * 30 * (1 - s), y: e.y - 44 * (1 - s) * (1.3 - 0.3 * s) }); }
    efStreak(q, P, k => 5 * k * (1 - a * 0.5), ['#2a1660', '#7a4ad8', '#d4c4ff']);
  },
  // the floor splitting from where she struck to the one beside it: a wedge of dark with a lit lower edge, slabs tipped up
  // along it as it runs
  nmCrack(q, e, u, dt) {
    const g = e.grow || 0.15, k = clamp(dt / Math.max(0.01, g), 0, 1), T = e.tgt && dt <= g + 0.05 ? hnAtU(e.tgt) : null;          // (it runs to where they stand now)
    if (T) { e.x1 = T.x; e.y1 = T.y + 1; }
    nvA(q, (1 - u) * 4);
    const n = 14, at = i => [lerp(e.x0, e.x1, i / n) + (i && i < n ? (hash2(e.seed, i, 4451) - 0.5) * 7 : 0), lerp(e.y0, e.y1, i / n) + (i && i < n ? (hash2(e.seed, i, 4453) - 0.5) * 7 : 0)];
    for (let i = 0; i < Math.round(n * k); i++) {
      const [ax, ay] = at(i), [bx, by] = at(i + 1), hot = dt - i / n * g < 0.16, w = Math.max(1, Math.round(3 * (1 - i / n)));
      skLine(q, ax, ay + w, bx, by + w, '#4a4866'); for (let d = 0; d < w; d++) skLine(q, ax, ay + d, bx, by + d, hot && !d ? HN_VIO[3] : '#06060b');
      if (hash2(e.seed, i, 4455) < 0.45) { const s = hash2(e.seed, i, 4457) < 0.5 ? -1 : 1, h = Math.round((3 + 5 * hash2(e.seed, i, 4459)) * clamp((dt - i / n * g) / 0.06, 0, 1)); for (let j = 0; j < h; j++) { const ww = Math.max(1, (h - j) >> 1); q.fillStyle = '#26243a'; q.fillRect(Math.round(ax + s * 4 + s * j * 0.5), Math.round(ay - j + 1), ww + 1, 1); hnPx(q, ax + s * 4 + s * j * 0.5, ay - j + 1, '#6a6690'); } }
    }
    q.globalAlpha = 1;
  },
  // the way she came down out of the sky: the rain and the air dragged after her in long threads, none the same, thickest in
  // the middle, over a dark wake; they close up behind her and are gone
  nvStoop(q, e, u, dt) {
    const P = e.pts, end = P[P.length - 1].t, T = e.tones || NV_TORN, W = e.w || 22, at = t => { const i = clamp(t / end * (P.length - 1), 0, P.length - 1), a = P[Math.floor(i)], b = P[Math.min(P.length - 1, Math.floor(i) + 1)], k = i % 1; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }; };
    const a = at(0), b = at(end), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
    for (let i = 0; i < 13; i++) {
      const h = j => hash2(e.seed, i * 7 + j, 4941), o = (i + 0.2 + 0.6 * h(1)) / 13 * 2 - 1, t1 = Math.min(end, dt + 0.012 - 0.03 * h(2)), t0 = Math.max(0, dt - 0.05 - 0.11 * h(3) * (1.2 - Math.abs(o))); if (t1 <= t0) continue;
      const Q = []; for (let k = 0; k <= 10; k++) { const p = at(lerp(t0, t1, k / 10)), sq = 0.65 + 0.35 * k / 10; Q.push({ x: p.x + nx * o * W * sq, y: p.y + ny * o * W * sq }); }
      const mid = 1 - Math.abs(o); efStreak(q, Q, k => (1 + 2.6 * mid * h(4)) * Math.sin(Math.pow(k, 1.3) * Math.PI), i % 3 === 0 ? [T[0], T[1], T[2]] : i % 3 === 1 ? [T[0], T[1]] : [T[1], T[3]]);
    }
  },
  // her roar: the air shoved out of her jaw in bowed fronts, thick and uneven, the rain in the way flung off with it
  nvRoar(q, e, u, dt) {
    const dir = e.dir || -1, sp = e.spread || 0.62, R = e.r || 300, T = NV_RAIN;
    // (the fronts: each a broken, bending bank of mist, not a line)
    for (let f = 0; f < 3; f++) {
      const t = dt - f * 0.1, k = t / (e.life - 0.2); if (t < 0 || k > 1) continue;
      const r = 14 + R * easeOut(k), N = Math.round(r * sp * 2 / 1.2);
      for (let i = 0; i <= N; i++) {
        const a = (i / N * 2 - 1) * sp, n = efNoise(a * 9 + 9, dt * 1.5 + f * 7, e.seed), v = n * 1.3 - 0.3 - k * 0.6 - Math.abs(a / sp) * 0.25; if (v < 0.04) continue;
        const w = Math.round(4 + 34 * v), ux = Math.cos(a) * dir, uy = Math.sin(a) * 0.8 + 0.12, r2 = r + (efNoise(a * 5, f * 3, e.seed + 1) - 0.5) * 46;
        for (let j = 0; j < w; j++) { const x = e.x + ux * (r2 - j), y = e.y + uy * (r2 - j), c = j / w, b = efNoise(x * 0.1, y * 0.2, e.seed + 2); if (bayer(x, y) > (0.95 - c) * (0.35 + b)) continue; hnPx(q, x, y, c < 0.25 && b > 0.5 ? T[2] : T[1]); }
      }
    }
    for (let i = 0; i < 80; i++) {
      const h = j => hash2(i, j, e.seed + 5), t = dt - h(1) * 0.35, k = t / 0.4; if (k < 0 || k > 1) continue;
      const a = (h(2) * 2 - 1) * sp * 1.1, r = 20 + R * (0.2 + 0.9 * h(3)) * easeOut(k), L = 8 + 18 * h(4) * (1 - k), ux = Math.cos(a) * dir, uy = Math.sin(a) * 0.8 + 0.12;
      skLine(q, e.x + ux * r, e.y + uy * r, e.x + ux * (r + L), e.y + uy * (r + L), k < 0.35 ? T[3] : k < 0.7 ? T[2] : T[1]);
    }
  },
  // The Storm Comes Down, one beat of her wings: a whole sheet of rain dragged out of the cloud onto the one it hits (from
  // up and toward her), lands with the blow (e.hit), pours for a moment and is past. Thin over them, so they are always seen
  nvPour(q, e, u, dt) {
    const p = e.tgt ? hnAtU(e.tgt) : e, fall = e.hit - e.t0, T = NV_RAIN, W = e.k || 1, sl = 0.42, top = -30, gy = p.y + 4;
    const y1 = lerp(top, gy, Math.pow(clamp(dt / fall, 0, 1), 0.8)), y0 = lerp(top, gy, clamp((dt - fall - 0.08) / 0.16, 0, 1)); if (y0 >= gy) return;
    for (let y = Math.round(y0); y < y1; y++) {          // (its body: torn at the sides, let through in a pattern)
      const n = efNoise(y * 0.06 - dt * 26, 3, e.seed), w = (15 + 20 * n) * W, cx = p.x + (gy - y) * sl, low = (gy - y < 60 ? 0.16 : 0.42) + 0.08 * (W - 1);
      for (let x = -w; x <= w; x++) { const s = efNoise(x * 0.3, y * 0.03 - dt * 22, e.seed + 2); if (s * (1.2 - Math.abs(x) / w) < 0.42 || bayer(cx + x, y) > low + s * 0.3) continue; hnPx(q, cx + x, y, W > 1 && s > 0.8 ? T[3] : s > 0.68 ? T[2] : T[1]); }
    }
    for (let i = 0; i < 46 * W; i++) {
      const h = j => hash2(i, j, e.seed + 9), L = 16 + 34 * h(1), v = (dt * (2.6 + h(2)) + h(3)) % 1, y = lerp(top, gy + 10, v), o = (h(4) - 0.5) * 78 * W; if (y - L < y0 || y > y1) continue;
      if (Math.abs(o) < 14 && gy - y < 52 && i % 3) continue;
      const x = p.x + (gy - y) * sl + o; skLine(q, x, y, x + L * sl, y - L, i % 3 === 0 ? T[3] : i % 3 === 1 ? T[2] : T[1]);
    }
  },
  // The Marked One: in the cloud over the stage an eye opens, hers, as wide as she is long: the lids are cloud, the slit
  // turns until it has found the one she wants, and it closes
  nvEye(q, e, u, dt) {
    const op = smooth(clamp(dt / 0.35, 0, 1)) * (1 - smooth(clamp((dt - e.life + 0.3) / 0.3, 0, 1))) * (1 - 0.9 * bump(dt, 0.72, 0.16)), W = 84, H = 27 * op; if (op < 0.04) return;
    const p = e.tgt ? hnAtU(e.tgt) : { x: e.x, y: 200 }, lk = smooth(clamp((dt - 0.2) / 0.4, 0, 1)), ix = clamp((p.x - e.x) * 0.2, -38, 38) * lk, iy = 5 * lk;
    for (let y = -38; y <= 38; y++) for (let x = -W - 22; x <= W + 22; x++) {
      const X = e.x + x, Y = e.y + y, n = efNoise(X * 0.07, Y * 0.12 + dt * 0.5, e.seed), s = x / W, lid = Math.abs(s) < 1 ? (1 - s * s) * H * (y < 0 ? 1 : 0.8) + (n - 0.5) * 5 : -9, d = lid - Math.abs(y - s * 5);
      if (d < 0) { if (d > -10 - 8 * n && bayer(X, Y) < (0.75 + d * 0.05) * op) hnPx(q, X, Y, d > -2.5 ? '#6a1620' : y < 0 ? '#1c1c34' : '#10101e'); continue; }          // (the lids: rags of cloud, red where they part)
      const r = Math.hypot(x - ix, (y - iy) * 1.05), slit = Math.abs(x - ix) / (3.4 - Math.min(3, Math.abs(y - iy) * 0.11));
      let c = r < 24 ? (slit < 1 ? '#0a0204' : r < 11 ? '#f0704c' : r < 18 ? (n > 0.5 ? '#c8302c' : '#a01c22') : '#6a1018') : '#1c060c';
      if (r >= 24 && n > 0.62) c = '#3a0a12'; if (d < 3) c = '#12040a';
      if (bayer(X, Y) < 0.55 + 0.5 * op) hnPx(q, X, Y, c);
    }
  },
  // the storm wall she pulls down over the stage: billows with round, torn undersides, rolling forward; hard rain under it
  hnDown(q, e, u, dt) {
    const k = smooth(clamp(dt / 1.4, 0, 1)) * (1 - smooth(clamp((dt - (e.life - 1.2)) / 1.2, 0, 1)));
    if (k > 0.01) efImg(q, e, Math.floor(dt * 12), 0, 0, AW, 150, (pix, S) => {
      const C = HN_CLOUD.map(c => efRGBA(c, 1)), t = Math.floor(dt * 12) / 12;
      for (let x = 0; x < AW; x++) {
        const side = Math.abs(x / AW * 2 - 1), b = k * (26 + 46 * side * side) + 34 * k * Math.abs(efNoise(x * 0.028 - t * 0.5, t * 0.5, 41) * 2 - 1) + 16 * k * Math.abs(efNoise(x * 0.085 - t * 0.9, t * 0.8, 43) * 2 - 1);
        for (let y = 0; y < Math.min(150, b); y++) {
          const n = efNoise(x * 0.03 - t * 0.6, y * 0.06 - t * 0.3, 45) * 0.65 + efNoise(x * 0.09 - t, y * 0.14, 47) * 0.35, v = b - y; if (v < 14 && bayer(x, y) > (v + 3) / 14) continue;
          pix[y * S + x] = C[n > 0.66 ? 4 : n > 0.54 ? 3 : n > 0.4 ? 2 : 1];
        }
      }
    });
    const n = Math.round(230 * k);
    for (let i = 0; i < n; i++) {
      const sp = 1.6 + hash2(i, 9, 4423) * 0.7, v = (dt * sp + hash2(i, 8, 4423)) % 1, L = 9 + 12 * hash2(i, 6, 4423), x = Math.round(hash2(i, 7, 4423) * (AW + 160) - v * 130), y = Math.round(lerp(-20, AH, v));
      skLine(q, x, y, x + L * 0.42, y - L, i % 4 ? (i % 2 ? '#4c5888' : '#6a76a8') : '#a8b4e0');
    }
  },
  // the floor where the lightning ran: a split, burnt seam, white only as it opens, then violet, then black; threads of
  // steam come up off it out of the wet
  nmScar(q, e, u, dt) {
    const k = 1 - u, c = dt < 0.1 ? HN_EL[4] : k > 0.65 ? HN_EL[3] : k > 0.4 ? HN_EL[2] : k > 0.22 ? HN_EL[1] : '#06060b'; nvA(q, k * 6);
    const x0 = e.px == null ? e.x - 4 : e.px, y0 = e.px == null ? e.y : e.py, n = Math.max(1, Math.ceil(Math.max(Math.abs(e.x - x0), Math.abs(e.y - y0)))), P = [];
    for (let i = 0; i <= n; i++) { const X = lerp(x0, e.x, i / n), Y = lerp(y0, e.y, i / n); P.push([X + (efNoise(X * 0.3, Y * 0.5, 51) - 0.5) * 9, Y + (efNoise(X * 0.3 + 30, Y * 0.5, 51) - 0.5) * 5]); }
    P.forEach(([x, y], i) => { const w = 1 + Math.round(efNoise(x * 0.4, y * 0.4, 52) * 1.4); q.fillStyle = k < 0.6 ? '#2c2c44' : '#14142a'; q.fillRect(Math.round(x) - w, Math.round(y) + 2, w * 2 + 1, 1); q.fillStyle = '#06060b'; q.fillRect(Math.round(x) - w - 1, Math.round(y) - 1, w * 2 + 3, 3); });
    P.forEach(([x, y]) => { if (efNoise(x * 0.5, y * 0.5, 54) < 0.3 + 0.6 * k) { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 2, 1); } });
    q.globalAlpha = 1;
    if (hash2(e.seed, 1, 4955) < 0.34 && dt > 0.15 && u < 0.8) for (let j = 0; j < 20; j++) { const s = j / 20, v = (dt * 0.9 + hash2(e.seed, 2, 4955)) % 1.2 - s; if (v < 0 || v > 0.7) continue; const x = e.x + Math.sin(j * 0.3 + dt * 2 + e.seed) * 3 * s, y = e.y - 2 - j; if (bayer(x, y) < (0.75 - v) * k) { hnPx(q, x, y, '#5c6488'); hnPx(q, x + 1, y, '#3c4262'); } }
  },
  // her breath: one heavy, kinked body of light with a dark violet sheath, thick where it leaves her and where it strikes;
  // one arc winding round it, and the ground spitting it back up. (it was five bolts drawn over each other: a white wall)
  nmBeam(q, e, u, dt) {
    const fr = Math.floor(e.t0 * 30), w = Math.min(2.6, e.w || 2), P = nmBoltPath(e.x0, e.y0, e.x1, e.y1, e.seed + (fr >> 1) * 5, Math.hypot(e.x1 - e.x0, e.y1 - e.y0) < 160 ? 0.5 : 0.34).map(p => ({ x: p[0], y: p[1] }));
    const fat = k => (0.75 + 0.7 * Math.abs(k * 2 - 1) ** 2) * (0.8 + 0.4 * efNoise(k * 9 - fr * 0.9, 1, 53));
    efStreak(q, P, k => (w * 1.5 + 2.4) * fat(k), ['#2c1c74', '#5a3ec4', '#8e78f0']);
    efStreak(q, P, k => (w * 0.55 + 0.5) * fat(k), ['#e6e0ff']);
    const L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, nx = -(e.y1 - e.y0) / L, ny = (e.x1 - e.x0) / L, s1 = 0.3 + hash2(fr, 1, 4611) * 0.4, o = (hash2(fr, 2, 4613) - 0.5) * (22 + 9 * w), mx = lerp(e.x0, e.x1, s1) + nx * o, my = lerp(e.y0, e.y1, s1) + ny * o;
    nmBolt(q, e.x0, e.y0, mx, my, fr * 11, 1, { forks: 0.2, rough: 1.5 }); nmBolt(q, mx, my, e.x1 + (hash2(fr, 3, 4615) - 0.5) * 18, e.y1, fr * 13, 1, { forks: 0.3, rough: 1.5 });
    for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1, l = (10 + hash2(fr, i, 4495) * 16) * (0.6 + w * 0.25); nmBolt(q, e.x1, e.y1, e.x1 + sd * l, e.y1 - hash2(fr, i, 4493) * l * 0.8, fr * 17 + i, 1, { forks: 0, rough: 1.4 }); }
  },
  // the way she has just flown, the air still lit behind her: widest at her, closing to nothing
  nmRibbon(q, e) {
    const P = (e.pts || []).map(p => ({ x: p[0], y: p[1] })); if (P.length < 4) return;
    efStreak(q, P, k => 4.6 * k * k * (1.3 - k * 0.3), ['#221a5c', '#5040b4', '#a090ec']);
    efStreak(q, P.map((p, i) => ({ x: p.x + Math.sin(i * 0.9) * 3, y: p.y + 7 + Math.cos(i * 0.7) * 2 })), k => 1.8 * k * (1 - k) * 3, ['#221a5c', '#5040b4']);
  },
  // blinding: what she holds breaks out between her feathers, in blades of light no two as long or as wide, turning slowly
  nmBlind(q, e) {
    const fr = Math.floor(e.t0 * 24), k = e.k;
    for (let i = 0; i < 11; i++) {
      const h = j => hash2(i, j, 4821), an = (i + h(1) * 0.8) / 11 * TAU + e.t0 * 0.25, L = (34 + 120 * k * (0.12 + 0.88 * h(2) * h(2))) * (0.85 + 0.15 * hash2(fr >> 1, i, 4823)), w = 0.8 + 2 * k * h(3), c = Math.cos(an), s = Math.sin(an) * 0.85;
      efStreak(q, [{ x: e.x + c * 8, y: e.y + s * 8 }, { x: e.x + c * L, y: e.y + s * L }], j => w * Math.sin(clamp(0.2 + j * 0.8, 0, 1) * Math.PI) * 1.2, ['#3c2ca0', '#8a74ec', '#dcd4ff']);
    }
    const r = 5 + 9 * k; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d <= 1 && bayer(e.x + x, e.y + y) < (1.4 - d) * k) hnPx(q, e.x + x, e.y + y, d < 0.5 ? '#f4f0ff' : HN_EL[3]); }
  },
  // Last Flight's crater: the floor broken in under her, burning in every crack, lightning running out along the rock
  nmCrater(q, e, u, dt) {
    nvPit(q, Object.assign(e, { seed: 61, n: 12, glow: HN_EL, cool: 1.9 }), u, dt);
    const fr = Math.floor(dt * 20), rx = e.r * 0.4;
    if (dt < 1.1) for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + hash2(i, 3, 4721), L = (rx + 30 + 80 * hash2(i, 4, 4721)) * Math.min(1, dt / 0.12) * (1 - dt * 0.6); if (L < rx || hash2(fr >> 1, i, 4723) < dt * 0.7) continue; nmBolt(q, e.x + Math.cos(an) * rx, e.y + Math.sin(an) * rx * 0.36, e.x + Math.cos(an) * L * 1.3, e.y + Math.sin(an) * L * 0.42, fr * 9 + i, dt < 0.25 ? 2 : 1, { forks: 0.5, rough: 1.3 }); }
  },
  // and everything that was in the air round it thrown out with it: a wall of spray, rain, splinters of the nest, grit
  nmShock(q, e, u, dt) {
    nvWave(q, Object.assign(e, { r0: 14, r1: 260, h: 34, seed: 71 }), u, dt);
    for (let i = 0; i < 70; i++) {
      const h = j => hash2(i, j, 4731), an = h(1) * TAU, r = 10 + 290 * easeOut(u) * (0.5 + 0.7 * h(2)), c = Math.cos(an), s = Math.sin(an) * 0.34, x = e.x + c * r, y = e.y + s * r - Math.sin(u * Math.PI) * 70 * h(3); if (bayer(x, y) > (1 - u) * 1.6) continue;
      if (i % 3 === 0) skLine(q, x, y, x - c * 14, y - s * 14 + 4, NV_RAIN[2]);
      else if (i % 3 === 1) { const a = dt * (9 + 6 * h(4)) + i, L = 3 + 4 * h(5); skLine(q, x - Math.cos(a) * L, y - Math.sin(a) * L, x + Math.cos(a) * L, y + Math.sin(a) * L, NV_BARK[i % 2]); skLine(q, x - Math.cos(a) * L, y - Math.sin(a) * L + 1, x + Math.cos(a) * L, y + Math.sin(a) * L + 1, NV_BARK[2]); }
      else { hnPx(q, x, y, NV_STONE[0]); hnPx(q, x, y + 1, NV_STONE[1]); }
    }
  },
  // Eye of the Storm: the two walls of the funnel, one turning body of cloud each, ragged along the inside and lit there
  // from the lightning in it; never over the party
  nmFunnel(q, e, u, dt) {
    const outS = e.out != null ? Math.max(0, dt - e.out) : 0, k = smooth(clamp(dt / 0.7, 0, 1)) * (1 - smooth(clamp(outS / 0.5, 0, 1))); if (k <= 0) return;
    const cx = e.cx, cy = e.cy - 90, rr = 1 + outS * 2.4, fr = Math.floor(dt * 20), fl = k > 0.5 && hash2(fr, 3, 4515) < 0.3, t = Math.floor(dt * 15) / 15, spin = 1.6 * t + 0.34 * t * t;          // (it turns faster every second, as she does)
    efImg(q, e, Math.floor(dt * 15) * 2 + (fl ? 1 : 0), 0, 0, AW, AH, (pix, S) => {
      const C = (fl ? ['#12172a', '#1e2542', '#303a62', '#465286'] : ['#0a0d1a', '#131829', '#1d243e', '#2b3456']).map(c => efRGBA(c, 1)), by = Math.min(AH, e.cy + 46);
      for (let y = 0; y < by; y += 2) {
        const h = (by - y) / by, inn = (150 + 70 * h * h) * rr;
        for (let x = 0; x < AW; x += 2) {
          const dx = Math.abs(x - cx), d = dx - inn + 60 * (efNoise(x * 0.02 + spin * 1.3, y * 0.045 - spin * 0.6, 55) - 0.45); if (d < 0) continue;
          const sd = x < cx ? -1 : 1, n = efNoise(x * 0.016 - spin * 1.5 * sd, y * 0.07 + dx * 0.012 - spin * 0.4, 57) * 0.7 + efNoise(x * 0.05 - spin * 3 * sd, y * 0.17, 59) * 0.3, f = Math.min(1, d / 46) * k * Math.min(1, (by - y) / 34), l = n > 0.62 ? 3 : n > 0.5 ? 2 : n > 0.38 ? 1 : 0, c = C[d < 14 && l < 3 && n > 0.45 ? l + 1 : l];
          for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (bayer(x + i, y + j) < f * (0.55 + n * 0.8) && x + i < AW) pix[(y + j) * S + x + i] = c;
        }
      }
    });
    // the wind running round it: each a long curved stroke, thick in the middle, gone past in front of them or behind
    for (let i = 0; i < 16; i++) {
      const h = hash2(i, 11, 4517), a0 = hash2(i, 12, 4517) * TAU + (dt * 1.9 + 0.5 * dt * dt) * (0.8 + 0.4 * h), R = (180 + h * 170) * rr, yc = cy + 30 - h * 170, P = [];
      for (let s = 0; s <= 14; s++) { const an = a0 - (1 - s / 14) * (0.4 + Math.min(0.6, dt * 0.1)), x = cx + Math.cos(an) * R, y = yc + Math.sin(an) * (26 + h * 36) * rr; if (Math.abs(x - cx) < 130 && y > 60) { if (P.length > 3) break; P.length = 0; continue; } P.push({ x, y }); }
      if (P.length > 3 && k > 0.3) efStreak(q, P, s => 2.1 * k * Math.sin(Math.pow(s, 1.4) * Math.PI), ['#222a46', '#4a5484', '#7f8bbd']);
    }
    // what it has torn up: rain in threads, sticks off the nest, feathers
    for (let i = 0; i < 70; i++) {
      const h = j => hash2(i, j, 4519), an = h(22) * TAU + spin * (1.2 + 0.5 * h(21)), R = (130 + h(21) * 250) * rr, x = cx + Math.cos(an) * R, y = cy + 70 - h(21) * 170 + Math.sin(an) * 60 * rr; if (bayer(x, y) > k) continue;
      const tx = -Math.sin(an), ty = Math.cos(an) * 0.3, a2 = dt * 9 + i, L = 3 + h(23) * 5;
      if (i % 5 < 2) skLine(q, x, y, x - tx * 20, y - ty * 20 + 5, i % 2 ? NV_RAIN[1] : NV_RAIN[2]);
      else if (i % 5 < 4) { skLine(q, x - Math.cos(a2) * L, y - Math.sin(a2) * L, x + Math.cos(a2) * L, y + Math.sin(a2) * L, NV_BARK[i % 2]); skLine(q, x - Math.cos(a2) * L, y - Math.sin(a2) * L + 1, x + Math.cos(a2) * L, y + Math.sin(a2) * L + 1, NV_BARK[2]); }
      else { const s = Math.sin(dt * 7 + i) * 0.8; for (let j = -4; j <= 4; j++) hnPx(q, x + Math.cos(s) * j, y + Math.sin(s) * j, j < -1 ? '#9a86d8' : '#4a4068'); }
    }
    // lightning climbing the walls from the floor to the top
    for (let c = 0; c < 3; c++) {
      const per = 0.42 + c * 0.13, n = Math.floor((dt + c * 0.17) / per), ph = ((dt + c * 0.17) % per) / per; if (k < 0.5 || ph > 0.5 || hash2(n, c, 4521) < 0.35) continue;
      const side = hash2(n, c + 7, 4521) < 0.5 ? -1 : 1, x = cx + side * (230 + hash2(n, c + 9, 4521) * 90), y0 = e.cy + 10;
      nmBolt(q, x, y0, x + side * 26 * (hash2(n, c, 4523) - 0.3), y0 - 300 * Math.min(1, ph / 0.3), n * 31 + c + Math.floor(dt * 15), 2, { forks: 0.5 });
    }
  },
});
['nvGouge', 'nvPit', 'nvWave', 'nvStoop', 'nvEye', 'nmRibbon'].forEach(k => FX_FLOOR.add(k));
