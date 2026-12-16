'use strict';
// (plan 33) The hero's four new moves: Backdraft, Wildfire Relay, Hearthguard, and his third ultimate, Furnace Heart.
// The user, 2026-12-09: "for now build hero new abilities and show me them, i wanna see this vfx generator in action
// (also make it a vfx and animation generator or make a separate one that is fed by the vfx gen)".
//
// Each move is written once, as beats. The VFX generator (js/vfxgen.js) makes its effects from the `do` beats; the
// animation generator (js/animgen.js) makes his poses from the `body` beats, the blows from the `press` beats, and plays
// the effects as each blow really lands. The designs are in docs/plan/33-new-moves.md. His way of pressing, as always:
// a press as each cut lands.

// ---------------------------------------------------------------- Furnace Heart's film (plan 33)
// The user (2026-12-09), after two tries: "he charges up at the start, runs over to the enemies, does a unique slicing
// animation on them, and then he charges up some. And from there, like, as he charges, a volcano slowly starts to
// form around him. Not just like the ground moving upwards, but like with rocks and everything. And it appears maybe
// behind all of them, and then the character model disappears. And then the character model shoots out of the volcano
// as it's erupting. And then the character model's in the sky, and the camera transitions to him. And you see him
// slice the air a little bit, and then the camera zooms out, and there are like dozens of swords that are like pointed
// towards the enemies that are surrounding him ... that's the reveal. And then you see him charge forward, and then all
// of the swords kind of follow and then attack all of the enemies."
// It plays on the fight's own stage (m.scene.stay: no other world, that is for pair moves):
//   the key string while he charges; he runs in: a cut through the first enemy, a spin at the second, a leap over the
//   third with a rising cut, and he lands behind them all. He charges, and rock comes up out of the ground round him,
//   flies in and stacks itself into a volcano, cracks glowing, until it closes over him. It goes off and he comes out
//   of it with the eruption, up into the sky. Close on him there: three cuts at the air, and from each a handful of
//   swords of fire. The camera pulls back: dozens of them round him, every one pointed at the enemies. He dives at
//   them, and the swords follow him down in waves and into every enemy; then they all go up at once.
// Its moments, seconds from the scene's start (after the key string):
const FH = { run: 1.0, cuts: [1.55, 1.98, 2.45], behind: 2.85, raise: 3.05, form: 3.2, hide: 5.65, erupt: 7.2, sky: 8.05,
  reveal: 9.2, ignite: 11.1, aim: 12.1, dive: 12.85, strike: 13.2, stream: [13.5, 17.1],
  gather: 17.3, charge: 17.95, release: 19.5, blast: 20.75, homeRun: 21.65, finish: 22.65 };
// the stream: swords pouring out of portals of fire over the fight one after another, not all at once
const FH_NS = 110, FH_NP = 9;
// (the sky: from FH.sky to FH.dive the scene cuts to him high above the fight, a screen up: the stage is covered with
// the sky, the battlefield small far below, everyone else out of sight)
const FH_SKY = { x: 320, feet: 158 };
const FH_UP = 170;          // how high he goes out of the volcano before the cut (art px)
const FH_POS = { bx: 600, by: 254, fx: 480, fy: 290, sx: 380, sy: 290 };          // where he lands behind them, and the enemies' middle (set as the scene starts)
// the volcano, seconds from FH.form: built over form, goes off at erupt, falls apart from crumble to gone
const VF = { form: 3.0, erupt: FH.erupt - FH.form, crumble: FH.strike - FH.form + 0.1, gone: FH.strike - FH.form + 0.85, H: 104, W: 130 };
function vfK(dt) {
  if (dt < 0) return 0;
  if (dt < VF.form) return smooth(dt / VF.form);
  if (dt < VF.crumble) return 1 + (dt >= VF.erupt && dt < VF.erupt + 0.12 ? 0.05 * (1 - (dt - VF.erupt) / 0.12) : 0);
  return Math.max(0, 1 - easeIn((dt - VF.crumble) / (VF.gone - VF.crumble)));
}
// how high the cone stands at x: a rough, rocky outline (boulders along its edge), a crater at the top
function vfH(dt, x) {
  const k = vfK(dt), u = Math.abs(x - FH_POS.bx) / VF.W;
  if (u >= 1 || k <= 0) return 0;
  const c = 0.16, prof = u < c ? Math.pow(1 - c, 1.15) - 0.05 * (1 - u / c) : Math.pow(1 - u, 1.15);
  const bump = 5 * hash2(Math.floor((x + 600) / 7), 3, 51) * Math.min(1, (1 - u) * 3);
  return Math.max(0, VF.H * k * prof - bump * Math.min(1, k * 2));
}
// the boulders the volcano is stacked from: a jittered grid of points, each pixel belongs to the nearest (d1); near the
// second nearest (d2) is a seam. dx, dy: where it sits in its boulder
function vfCell(x, y) {
  const CW = 12, CH = 9, gi = Math.floor(x / CW), gj = Math.floor(y / CH);
  let d1 = 1e9, d2 = 1e9, id = 0, dx = 0, dy = 0;
  for (let j = gj - 1; j <= gj + 1; j++) for (let i = gi - 1; i <= gi + 1; i++) {
    const px = (i + 0.15 + 0.7 * hash2(i, j, 58)) * CW, py = (j + 0.15 + 0.7 * hash2(i, j, 59)) * CH, d = Math.hypot(x - px, (y - py) * 1.3);
    if (d < d1) { d2 = d1; d1 = d; id = i * 131 + j; dx = x - px; dy = y - py; } else if (d < d2) d2 = d;
  }
  return { d1, d2, id, dx, dy };
}
const VF_ROCK = ['#100a0e', '#1e1218', '#2e1c20', '#44282a', '#5e3832', '#7a4a3c'];
function vfDust(q, x, y, k, seed, n = 8) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    const r = 2 + i % 3, px = x + (hash2(i, seed, 1) - 0.5) * 36 * (0.4 + k), py = y - k * (6 + hash2(i, seed, 2) * 18);
    q.globalAlpha = 0.5 * (1 - k); q.fillStyle = i % 2 ? '#4a3a3c' : '#2e2428'; q.fillRect(Math.round(px - r), Math.round(py - r), r * 2, r * 2);
  }
  q.globalAlpha = 1;
}
// a chunk of rock, tumbling (two shapes swapped as it turns)
function vfRock(q, x, y, s, turn, lit) {
  x = Math.round(x); y = Math.round(y);
  const A = turn % 2 ? [[0, 1, s + 1, s - 1], [1, 0, s - 1, s + 1]] : [[0, 0, s, s], [1, -1, s - 2, 1], [-1, 1, 1, s - 2]];
  q.fillStyle = '#0a0608'; for (const [dx, dy, w, h] of A) q.fillRect(x + dx - 1, y + dy - 1, w + 2, h + 2);
  q.fillStyle = VF_ROCK[3]; for (const [dx, dy, w, h] of A) q.fillRect(x + dx, y + dy, w, h);
  q.fillStyle = lit ? '#c8501a' : VF_ROCK[5]; q.fillRect(x, y, Math.max(1, s - 2), 1);
}
// the eruption's fountain: the same heat-field fire as his, tall, then sinking to a boil
function vfFountain(q, cx, top, f, t) {
  if (typeof skBlaze === 'undefined' || f < 0) return;
  const I = f < 0.08 ? f / 0.08 : f < 1.0 ? 1.3 : Math.max(0, 1.3 - (f - 1.0) / 0.7), H = 210 * (f < 0.15 ? easeOut(f / 0.15) : f < 1.0 ? 1 : Math.max(0.2, 1 - (f - 1.0) / 0.9));
  if (I <= 0.02) return;
  skBlaze(q, Math.round(cx - 72), Math.round(top - H - 60), 144, Math.round(H + 66), (x, y) => {
    if (y > top + 2 || y < top - H) return 0;
    const up = (top - y) / H, d = Math.abs(x - cx - Math.sin(up * 4 + t * 6) * 5) / (16 * (1 + up * 1.7));
    return d < 1 ? I * (1 - d * d) * (up < 0.15 ? 1.2 : 0.6 + 0.3 * hash2(x >> 2, (y >> 3) + Math.floor(t * 10), 7)) : 0;
  }, { len: 40, wind: 0, seed: 7, t, wisp: 0.6 });
}
// one sword of fire, drawn pixel by pixel in its own frame (u along it from the guard to the tip, v across): a blade
// with a bright fuller and bevelled edges, tapering to the point; a guard with curved quillons; a wrapped grip; a
// pommel with a glowing stone; a dark outline round all of it. lit 0..1: from cold dark iron to burning; flames lick
// up off the blade as it burns.
const FHS_HOT = { fuller: '#ffffff', lit: '#fff0b8', shade: '#ffc062', edge: '#ff8a2a', guard: '#ffb04a', guardD: '#c8501a', tip: '#fff0b8', grip: '#5a1408', wrap: '#a8300c', gem: '#fff0b8' };
const FHS_COLD = { fuller: '#6a5a68', lit: '#4a3c4a', shade: '#2e2430', edge: '#7a2a20', guard: '#5a4038', guardD: '#2e1e1e', tip: '#6a5a68', grip: '#1e1016', wrap: '#3a1a1a', gem: '#c8501a' };
function fhShape(u, v, L) {
  const Lb = L * 0.7, Lg = L * 0.3;
  if (u >= 0 && u <= Lb) {
    const w = u < 3 ? 3.4 : u > Lb - 8 ? 2.8 * (Lb - u) / 8 + 0.3 : 2.8;
    if (Math.abs(v) > w) return null;
    if (Math.abs(v) > w - 0.9) return 'edge';
    if (Math.abs(v) < 0.6 && u > 2 && u < Lb - 7) return 'fuller';
    return v < 0 ? 'lit' : 'shade';
  }
  const ug = u + 0.06 * v * v;          // the quillons curve toward the blade
  if (ug >= -2.2 && ug <= 0.4 && Math.abs(v) <= 8) return Math.abs(v) > 6.4 ? 'guardD' : 'guard';
  if (u < -2 && u >= -Lg + 3.5 && Math.abs(v) <= 1.5) return Math.floor(u * 0.9) % 2 ? 'wrap' : 'grip';
  if (Math.hypot(u + Lg - 2, v) <= 2.4) return 'gem';
  return null;
}
function fhSword(q, x, y, ang, L, a, lit, t, seed) {
  if (a <= 0) return;
  const c = Math.cos(ang), s = Math.sin(ang), Lb = L * 0.7, Lg = L * 0.3;
  const P1 = [x + c * Lb, y + s * Lb], P0 = [x - c * Lg, y - s * Lg];
  const x0 = Math.floor(Math.min(P0[0], P1[0]) - 10), x1 = Math.ceil(Math.max(P0[0], P1[0]) + 10), y0 = Math.floor(Math.min(P0[1], P1[1]) - 10), y1 = Math.ceil(Math.max(P0[1], P1[1]) + 10);
  const H = lit > 0.5 ? FHS_HOT : FHS_COLD, at = (dx, dy) => fhShape(dx * c + dy * s, -dx * s + dy * c, L);
  q.globalAlpha = a;
  if (lit > 0 && typeof vxGlow !== 'undefined') vxGlow(q, Math.round(x + c * Lb * 0.45), Math.round(y + s * Lb * 0.45), 16, '#ff9a3a', 0.35 * lit * a);
  for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
    const dx = px - x, dy = py - y, m = at(dx, dy);
    if (m) { q.fillStyle = H[m]; q.fillRect(px, py, 1, 1); }
    else if (at(dx + 1, dy) || at(dx - 1, dy) || at(dx, dy + 1) || at(dx, dy - 1)) { q.fillStyle = lit > 0.5 ? '#3a0a06' : '#0a0608'; q.fillRect(px, py, 1, 1); }
  }
  // flames licking up off the blade (fire rises: up the screen, whatever way the blade points)
  if (lit > 0.3) {
    const tk = Math.floor(t * 14);
    for (let k = 2; k < Lb - 2; k += 2) {
      const bx2 = x + c * k, by2 = y + s * k, n = Math.round((1 + 4 * hash2(k, tk + seed, 63)) * lit);
      for (let j = 1; j <= n; j++) {
        const fx = Math.round(bx2 + Math.sin(t * 9 + k + j) * 0.8), fy = Math.round(by2 - 2 - j);
        q.fillStyle = j > n - 1 ? '#c8501a' : j > n - 2 ? '#ff9a3a' : '#ffd27a'; q.fillRect(fx, fy, 1, 1);
      }
    }
  }
  q.globalAlpha = 1;
}
const FH_N = 36;
// ---- the climax: his own take on a world-splitting drill sword. The swords from the ground pour into his blade and it
// becomes a long drill of fire in three parts, each turning its own way; he charges it while a spiral of heat is pulled
// in down its length; then he thrusts and it lets go a turning beam of fire as tall as a man across the whole field,
// the air cracking open round it.
function fhDrill(q, x, y, ang, L, R, t, k) {
  if (k <= 0) return;
  const c = Math.cos(ang), s = Math.sin(ang), LL = L * k;
  const shape = (u, v) => {
    if (u < 0 || u > LL) return null;
    const r = R * Math.pow(1 - u / (LL + 1), 0.75) + 0.6;
    if (Math.abs(v) > r) return null;
    const seg = u < LL / 3 ? 0 : u < LL * 2 / 3 ? 1 : 2;
    if (Math.abs(u - LL / 3) < 0.8 || Math.abs(u - LL * 2 / 3) < 0.8) return '#3a0a06';
    const th = Math.asin(clamp(v / r, -1, 1)), spd = [3, -4.5, 6][seg], ph = u * 0.16 + th * (seg === 1 ? -1.1 : 1.1) + t * spd;
    const st = ph - Math.floor(ph);
    if (st < 0.3) return Math.abs(v) > r * 0.6 ? '#5a1408' : '#a8300c';
    return v < -r * 0.45 ? '#fff0b8' : v < r * 0.15 ? '#ffb04a' : v < r * 0.6 ? '#e8621a' : '#c8501a';
  };
  const B = 3 + R, xs = [x, x + c * LL], ys = [y, y + s * LL];
  if (typeof vxGlow !== 'undefined') vxGlow(q, Math.round(x + c * LL * 0.4), Math.round(y + s * LL * 0.4), 26 + LL * 0.3, '#ff8a2a', 0.45);
  for (let py = Math.floor(Math.min(...ys) - B); py <= Math.max(...ys) + B; py++) for (let px = Math.floor(Math.min(...xs) - B); px <= Math.max(...xs) + B; px++) {
    const dx = px - x, dy = py - y, u = dx * c + dy * s, v = -dx * s + dy * c, m = shape(u, v);
    if (m) { q.fillStyle = m; q.fillRect(px, py, 1, 1); }
    else if (shape(u, v - 1) || shape(u, v + 1) || shape(u - 1, v)) { q.fillStyle = '#1a0406'; q.fillRect(px, py, 1, 1); }
  }
}
FX_KINDS.hhEnuma = function (q, e, u, dt, t) {
  // held straight up while it charges (his sword raised); swung down level at the release, and the beam goes
  const qq = FH.gather + dt, H0 = fhHand(), rel0 = qq - FH.release, sw = easeOut(clamp(rel0 / 0.1, 0, 1)), ang = lerp(-Math.PI / 2, -0.06, sw);
  const H = { x: H0.x - 4 + 4 * sw, y: H0.y - 6 + 6 * sw };
  const grow = clamp((qq - FH.gather - 0.15) / 0.6, 0, 1), rel = qq - FH.release - 0.08;
  const gone = easeIn(clamp((rel - 0.85) / 0.3, 0, 1));          // (it burns back down into his blade as the beam fades)
  if (gone < 1) fhDrill(q, H.x, H.y, ang, 78, (10 + (qq > FH.charge ? 2 * Math.min(1, (qq - FH.charge) / 1.2) : 0)) * (1 - 0.5 * gone), qq, easeOut(grow) * (1 - gone));
  const tip = { x: H.x + Math.cos(ang) * 78, y: H.y + Math.sin(ang) * 78 };
  if (qq >= FH.charge && rel0 < 0) {
    const ck = clamp((qq - FH.charge) / (FH.release - FH.charge), 0, 1);
    for (let i = 0; i < 40; i++) {
      const ph = (qq * (0.9 + ck) + hash2(i, 1, 90)) % 1, uu = 78 * (0.15 + 0.85 * ph), rr = (46 - 36 * ph) * (0.6 + 0.4 * ck), a = qq * 9 + i * 1.7 + ph * 8;
      const px = H.x + Math.cos(ang) * uu, py = H.y + Math.sin(ang) * uu + Math.cos(a) * rr, front = Math.sin(a) > 0;
      q.globalAlpha = front ? 0.9 : 0.4; q.fillStyle = ph > 0.7 ? '#fff0b8' : front ? '#ff9a3a' : '#8a2410';
      q.fillRect(Math.round(px - 2), Math.round(py), 4, 1);
    }
    q.globalAlpha = 1;
    for (let r = 0; r < 4; r++) {
      const ph = (qq * 1.6 + r / 4) % 1, uu = 78 * ph, ry = 14 * (1 - ph) + 3, cx = H.x + Math.cos(ang) * uu, cy = H.y + Math.sin(ang) * uu;
      q.fillStyle = ph > 0.8 ? '#fff0b8' : '#ffb04a';
      for (let j = 0; j < 20; j++) { const a2 = j / 20 * TAU; q.fillRect(Math.round(cx + Math.cos(a2) * 3), Math.round(cy + Math.sin(a2) * ry), 1, 1); }
    }
    if (typeof vxGlow !== 'undefined') vxGlow(q, Math.round(tip.x), Math.round(tip.y), 12 + 26 * ck, '#fff0b8', 0.4 + 0.5 * ck);
    for (let i = 0; i < 7; i++) {
      let x = H.x, y = FH_POS.sy + 2, a2 = i / 7 * Math.PI + Math.PI * 0.5 + 0.2;
      q.fillStyle = '#e8621a';
      for (let j = 0; j < 10 * ck; j++) { a2 += (hash2(i, j, 91) - 0.5) * 0.7; x += Math.cos(a2) * 4; y += Math.sin(a2) * 1.2 + 0.4; q.fillRect(Math.round(x), Math.round(y), 2, 1); }
    }
  }
  if (rel < 0) return;
  const on = easeOut(clamp(rel / 0.12, 0, 1)), off = 1 - easeIn(clamp((rel - 1.05) / 0.3, 0, 1));
  if (off <= 0) return;
  q.globalAlpha = 0.5 * on * off; q.fillStyle = '#05030a'; q.fillRect(-20, -20, AW + 40, AH + 40); q.globalAlpha = 1;
  const R = (34 + 6 * Math.sin(rel * 20)) * on * off, x0 = tip.x - 4, x1 = AW + 30, front = x0 + (x1 - x0) * easeOut(clamp(rel / 0.18, 0, 1));
  for (let i = 0; i < 14; i++) {
    const cx = x0 + 20 + hash2(i, 1, 92) * (x1 - x0 - 40);
    if (cx > front) continue;
    const up = i % 2 ? -1 : 1, g = clamp((rel - hash2(i, 2, 92) * 0.25) / 0.15, 0, 1), fade = 1 - clamp((rel - 0.7) / 0.5, 0, 1);
    if (g <= 0 || fade <= 0) continue;
    let x = cx, y = tip.y + up * R * 0.9;
    q.globalAlpha = fade;
    for (let j = 0; j < 7 * g; j++) {
      const nx = x + (hash2(i, j, 93) - 0.5) * 16, ny = y + up * (6 + hash2(i, j, 94) * 9);
      for (let w = 0; w <= 8; w++) { const px = Math.round(lerp(x, nx, w / 8)), py = Math.round(lerp(y, ny, w / 8)); q.fillStyle = '#05020a'; q.fillRect(px - 1, py - 1, 3, 3); q.fillStyle = '#ff6a2a'; q.fillRect(px, py, 1, 1); }
      x = nx; y = ny;
    }
    q.globalAlpha = 1;
  }
  if (typeof vxGlow !== 'undefined') { vxGlow(q, Math.round(tip.x), Math.round(tip.y), 50 * on * off, '#fff0b8', 0.8); vxGlow(q, Math.round((x0 + front) / 2), Math.round(tip.y), 140 * on * off, '#ff6a1a', 0.35); }
  for (let x = Math.floor(x0); x < front; x++) {
    const d = x - x0, taper = Math.min(1, d / 24 + 0.35), Rx = R * taper * (1 + 0.1 * Math.sin(x * 0.13 - rel * 34) + 0.06 * Math.sin(x * 0.31 + rel * 21));
    for (let y = -Math.ceil(Rx); y <= Rx; y++) {
      const v = y / (Rx + 0.01), th = Math.asin(clamp(v, -1, 1)), ph = x * 0.06 - rel * 22 + th * 1.6, band = ph - Math.floor(ph), av = Math.abs(v);
      q.fillStyle = av < 0.22 ? '#fffaf0' : av < 0.4 ? (band < 0.5 ? '#fff0b8' : '#ffd27a') : band < 0.28 ? (av > 0.75 ? '#5a1408' : '#a8300c') : av < 0.65 ? '#ff9a3a' : av < 0.88 ? '#e8621a' : '#c8501a';
      q.fillRect(x, Math.round(tip.y + y), 1, 1);
    }
  }
  if (front < x1 && typeof vxGlow !== 'undefined') vxGlow(q, Math.round(front), Math.round(tip.y), 30, '#fff0b8', 0.9);
};
// back at the fight: portals of fire open in the air over them, and the swords pour out of them one after another for
// seconds on end, a sword or two at a time. Most go into the enemies (a burst, and they burn away); the rest go into the
// ground round them and stay there, so a field of burning swords grows round them. At the blast they all go up.
function fhPortal(p) { const xs = FH_POS.fx - 190 + (p + 0.5) / FH_NP * 380 + (hash2(p, 1, 80) - 0.5) * 24; return { x: xs, y: 78 + hash2(p, 2, 80) * 46 + (p % 2) * 18, o: FH.dive + 0.1 + hash2(p, 3, 80) * 0.5 }; }
function fhHand() { return { x: FH_POS.sx + 10, y: FH_POS.sy - 22 }; }
function fhStream(q, e, qq, t) {
  const [s0, s1] = FH.stream, end = FH.blast;
  // the portals: rings of fire, flat to the eye, turning, opening out from a point and shutting after the last sword
  for (let p = 0; p < FH_NP; p++) {
    const P = fhPortal(p), op = easeOut(clamp((qq - P.o) / 0.3, 0, 1)) * (1 - easeIn(clamp((qq - s1 - 0.15) / 0.3, 0, 1)));
    if (op <= 0) continue;
    if (typeof vxGlow !== 'undefined') vxGlow(q, Math.round(P.x), Math.round(P.y), 26 * op, '#ff8a2a', 0.4 * op);
    for (let r = 0; r < 4; r++) {
      const rx = (17 - r * 4) * op, ry = rx * 0.34, sp = (r % 2 ? -1 : 1) * (2 + r);
      q.fillStyle = r === 0 ? '#8a2410' : r === 1 ? '#e8621a' : r === 2 ? '#ffb04a' : '#fff0b8';
      const n = Math.max(8, Math.round(rx * 2.2));
      for (let k = 0; k < n; k++) {
        const an = k / n * TAU + qq * sp;
        if ((k + r) % 5 === 0) continue;          // broken, so it turns visibly
        q.fillRect(Math.round(P.x + Math.cos(an) * rx), Math.round(P.y + Math.sin(an) * ry), 2, 1);
      }
    }
    q.fillStyle = '#1a0608'; q.fillRect(Math.round(P.x - 5 * op), Math.round(P.y - 1), Math.round(10 * op), 2);          // the dark in its middle
  }
  // the swords
  for (let k = 0; k < FH_NS; k++) {
    const Lt = s0 + (k / FH_NS) * (s1 - s0) + (hash2(k, 1, 81) - 0.5) * 0.05, fl = 0.16 + hash2(k, 2, 81) * 0.05, p = (qq - Lt) / fl;
    if (p < -0.12) continue;
    const P = fhPortal((k * 4 + Math.floor(hash2(k, 3, 81) * 3)) % FH_NP), ground = hash2(k, 4, 81) < 0.26;
    const tg = e.T[k % e.T.length];
    const T = ground ? { x: FH_POS.fx + (hash2(k, 5, 81) - 0.5) * 300, y: FIGHT_Y - 12 + hash2(k, 6, 81) * 44 } : { x: tg.x + (hash2(k, 5, 81) - 0.5) * 34, y: tg.y - 8 - hash2(k, 6, 81) * 28 };
    const aim = Math.atan2(T.y - P.y, T.x - P.x), L = 30 + Math.floor(hash2(k, 7, 81) * 10);
    if (p < 0) { fhSword(q, P.x - Math.cos(aim) * L * 0.3 * (1 + p / 0.12), P.y - Math.sin(aim) * L * 0.3 * (1 + p / 0.12), aim, L, 1 + p / 0.12, 1, qq, k); continue; }          // coming out of the portal, hilt first
    if (p < 1) {
      const pp = p * p, x = lerp(P.x, T.x, pp), y = lerp(P.y, T.y, pp);
      for (let j = 1; j < 8; j++) { const pj = Math.max(0, p - j * 0.05) ** 2, tx = lerp(P.x, T.x, pj), ty = lerp(P.y, T.y, pj); q.globalAlpha = 0.6 * (1 - j / 8); q.fillStyle = j < 3 ? '#ffd27a' : j < 5 ? '#ff9a3a' : '#c8501a'; q.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 3, 3); }
      q.globalAlpha = 1;
      fhSword(q, x, y, aim, L, 1, 1, qq, k);
      continue;
    }
    const since = qq - (Lt + fl), sx = T.x - Math.cos(aim) * L * (ground ? 0.35 : 0.45), sy = T.y - Math.sin(aim) * L * (ground ? 0.35 : 0.45);
    if (since < 0.1) {          // the hit: a flash and a ring of sparks
      const f = since / 0.1;
      if (typeof vxGlow !== 'undefined') vxGlow(q, Math.round(T.x), Math.round(T.y), 14, '#ffd27a', 0.8 * (1 - f));
      q.fillStyle = '#fff0b8'; for (let j = 0; j < 8; j++) { const a2 = j / 8 * TAU; q.fillRect(Math.round(T.x + Math.cos(a2) * f * 12), Math.round(T.y + Math.sin(a2) * f * 6), 2, 1); }
      if (ground) { q.fillStyle = '#8a6a50'; for (let j = 0; j < 4; j++) q.fillRect(Math.round(T.x - 6 + j * 4), Math.round(T.y - f * 8 - (j % 2) * 3), 2, 2); }
    }
    if (!ground) {          // in an enemy: it burns away
      const f = clamp((since - 0.35) / 0.3, 0, 1);
      if (f < 1 && qq < end) fhSword(q, sx, sy, aim, L, 1 - f, 1, qq, k);
    } else if (qq < FH.gather) fhSword(q, sx, sy, aim, L, 1, clamp(1 - (since - 0.4) / 0.6, 0.35, 1), qq, k);          // (cooling to a dull glow once in)
    else {          // the gather: they tear up out of the ground, light again, and fly into his blade
      const st = FH.gather + hash2(k, 8, 81) * 0.35, f = clamp((qq - st) / 0.32, 0, 1), B = fhHand();
      if (f >= 1) continue;
      const e2 = easeIn(f), x = lerp(sx, B.x - 4, e2), y = lerp(sy, B.y - 40, e2) - Math.sin(f * Math.PI) * 30, an = f < 0.1 ? aim : Math.atan2(B.y - 40 - y, B.x - 4 - x);
      fhSword(q, x, y, an, L * (1 - 0.5 * f), 1, Math.max(0.4, f * 2), qq, k);
    }
  }
}          // how many swords
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the volcano (on the floor layer, so the enemies stand in front of it): rock flying in and stacking itself up round
  // him, its cracks glowing hotter; the rumble; the eruption; lava down its sides; then it falls in on itself
  hhForge(q, e, u, dt, t) {
    if (dt + FH.form >= FH.sky && dt + FH.form < FH.dive) return;          // (the sky: it is far below)
    const { bx, by } = FH_POS, W = VF.W, er = dt - VF.erupt, k = vfK(dt), heat = clamp((dt - 0.6) / 2.2, 0, 1);
    // the ground cracking and glowing round where it will stand
    if (dt < VF.form + 0.3) for (let i = 0; i < 9; i++) {
      let x = bx, y = by + 2, an = i / 9 * TAU + 0.3;
      const n = Math.round(14 * Math.min(1, dt / 0.5));
      q.fillStyle = dt > 0.4 ? '#e8621a' : '#5a1408';
      for (let j = 0; j < n; j++) { an += (hash2(i, j, 52) - 0.5) * 0.6; x += Math.cos(an) * 4; y += Math.sin(an) * 1.3; q.fillRect(Math.round(x), Math.round(y), 2, 1); }
    }
    // the cone: stacked boulders, seams between them glowing with the heat inside
    for (let x = Math.floor(bx - W); x <= bx + W; x++) {
      const h = vfH(dt, x);
      if (h < 1) continue;
      const top = Math.round(by - h), side = (x - bx) / W;
      for (let y = top; y <= by; y++) {
        const C = vfCell(x, y), gap = C.d2 - C.d1;
        const pulse = 0.6 + 0.4 * Math.sin(t * 7 + C.id * 0.7), hot = heat * pulse * (1 - (by - y) / (VF.H + 1) * 0.45) * (er > 0 ? 1.25 : 1);
        if (gap < 1.3) {          // the seams between boulders: glowing with the heat inside
          q.fillStyle = hot > 0.78 ? '#fff0b8' : hot > 0.6 ? '#ffb04a' : hot > 0.38 ? '#e8621a' : hot > 0.18 ? '#8a2410' : '#0a0608';
        } else {
          // a boulder: rounded (its middle lighter, its rim darker), lit on its upper left, a bevel of light along its top
          // edge, pitted, darker toward the cone's far side; the heat glowing on it near the seams
          const rr = Math.hypot(C.dx, C.dy * 1.3), lit = -(C.dx * 0.6 + C.dy * 0.8);
          let i = 2 + Math.floor(hash2(C.id, 1, 54) * 1.6) + (lit > 2 ? 1 : lit < -2.5 ? -1 : 0) + (rr < 2.5 ? 1 : 0) - (side > 0.35 ? 1 : 0) - (side > 0.7 ? 1 : 0);
          if (gap < 2.3 && C.dy < 0) i++;          // the bevel
          if (y - top < 2) i++;
          if (hash2(x, y, 60) > 0.965) i -= 2;          // pits
          if (bayer(x, y) < 0.12) i--;
          let col = VF_ROCK[clamp(i, 0, 5)];
          if (gap < 3.2 && hot > 0.3) col = hot > 0.7 && gap < 2.2 ? '#c8501a' : gap < 2.2 ? '#7a2a14' : col;          // the glow spilling onto the rock
          q.fillStyle = col;
        }
        q.fillRect(x, y, 1, 1);
      }
      // the crater: glowing once it is built
      if (Math.abs(side) < 0.16 && dt > VF.form * 0.8) {
        const bub = Math.max(0, Math.sin(t * 9 + x * 0.9)) > 0.85 ? 1 : 0;
        q.fillStyle = er > 0 ? '#fff0b8' : heat > 0.8 ? '#ffb04a' : '#e8621a'; q.fillRect(x, top - bub, 1, 2 + bub);
        q.fillStyle = '#ff9a3a'; q.fillRect(x, top + 2 + bub, 1, 1);
      }
    }
    // loose rock lying round its foot, more as it builds
    for (let i = 0; i < 22; i++) {
      if (k < i / 22) continue;
      const sx = bx + (hash2(i, 1, 62) - 0.5) * W * 2.3, sy = by + 1 + hash2(i, 2, 62) * 10;
      if (Math.abs(sx - bx) < W * 0.85 * k && sy < by + 3) continue;
      vfRock(q, sx, sy - 3, 3 + Math.floor(hash2(i, 3, 62) * 4), i, heat > 0.6 && i % 3 === 0);
    }
    // the rocks flying in: each tears up out of the ground out round it, arcs in, and lands on the cone
    if (dt < VF.form + 0.1) for (let i = 0; i < 46; i++) {
      const st = 0.05 + i / 46 * (VF.form - 0.45), fl = 0.42, p = (dt - st) / fl;
      if (p < -0.15 || p >= 1) continue;
      const side = i % 2 ? 1 : -1, sx = bx + side * (90 + hash2(i, 1, 55) * 130), sy = by + 4 + (hash2(i, 2, 55) - 0.3) * 30;
      if (p < 0) { vfDust(q, sx, sy, (p + 0.15) / 0.15 * 0.5, i, 4); continue; }
      const tx = bx + (hash2(i, 3, 55) - 0.5) * W * 1.1 * (1 - st / VF.form), ty = by - vfH(st + fl, tx) + 2;
      const x = lerp(sx, tx, easeIn(p)), y = lerp(sy, ty, p) - 4 * (40 + hash2(i, 4, 55) * 40) * p * (1 - p);
      vfRock(q, x, y, 6 + Math.floor(hash2(i, 5, 55) * 6), Math.floor(dt * 12 + i), heat > 0.4);
      if (p < 0.3) vfDust(q, sx, sy, p / 0.3, i + 40, 5);
    }
    // the rumble before it goes off: smoke from the crater
    const top = by - vfH(dt, bx);
    if (dt > VF.form - 0.2 && er < 0.3) for (let i = 0; i < 7; i++) {
      const kk = (dt * 1.5 + i / 7) % 1, r = 3 + kk * 8;
      q.globalAlpha = 0.5 * (1 - kk); q.fillStyle = '#3a2e34'; q.fillRect(Math.round(bx - r + Math.sin(i + dt * 3) * 5), Math.round(top - 6 - kk * 40), Math.round(r * 2), Math.round(r * 1.6));
    }
    q.globalAlpha = 1;
    if (er < 0) return;
    // the eruption: the fountain, and rock thrown out
    vfFountain(q, bx, top, er, t);
    for (let i = 0; i < 16; i++) {
      const f = er - i * 0.02, fl = 0.9 + hash2(i, 1, 56) * 0.5, p = f / fl;
      if (p < 0 || p > 1) continue;
      const vx = (hash2(i, 2, 56) - 0.5) * 340, x = bx + vx * f, y = top - (260 * f - 330 * f * f) - 4;
      if (y > by + 10) continue;
      vfRock(q, x, y, 3 + Math.floor(hash2(i, 3, 56) * 4), Math.floor(er * 14 + i), true);
      q.fillStyle = '#e8621a'; q.globalAlpha = 0.6; q.fillRect(Math.round(x - vx * 0.02), Math.round(y + 3), 2, 2); q.globalAlpha = 1;
    }
    // lava down its sides
    const L = clamp(er / 0.8, 0, 1), crust = clamp((dt - VF.crumble + 0.3) / 0.5, 0, 1);
    for (let kk = 0; kk < 6; kk++) {
      const dir = kk % 2 ? 1 : -1, spread = 0.18 + 0.16 * (kk >> 1), y1 = Math.round(top + (by - top) * L * (0.7 + 0.3 * hash2(kk, 1, 43)));
      for (let y = Math.round(top) + 1; y <= y1; y++) {
        const f = (y - top) / Math.max(1, by - top), x = Math.round(bx + dir * (W * 0.12 + f * W * spread * 2.4) + Math.sin(f * 8 + kk * 2) * 3);
        if (y < by - vfH(dt, x) + 1) continue;
        q.fillStyle = crust > 0.6 ? '#3a0e08' : '#8a2410'; q.fillRect(x - 2, y, 5, 1);
        q.fillStyle = crust > 0.6 ? '#5a1408' : y1 - y < 4 && L < 1 ? '#fff0b8' : f < 0.4 ? '#ffd27a' : '#ff9a3a'; q.fillRect(x - 1, y, 3, 1);
      }
    }
    if (dt > VF.crumble) vfDust(q, bx, by, (dt - VF.crumble) / 0.8, 9, 14);
    // the plume: smoke rolling up out of the crater and leaning off with the wind, lit orange from under by the fire
    for (let i = 15; i >= 0; i--) {          // (oldest first: the newer billows roll up in front of them)
      const born = er - i * 0.2;
      if (born < 0 || dt > VF.gone + 0.4) continue;
      const age = born, rise = 46 * age + 12 * age * age, r = 9 + age * 11 + hash2(i, 1, 61) * 5;
      if (rise > 280) continue;
      const cx = bx + age * 30 + Math.sin(age * 1.6 + i) * 8 + (hash2(i, 2, 61) - 0.5) * 14, cy = top - 12 - rise;
      const fade = Math.min(1, (280 - rise) / 90) * (dt > VF.crumble ? Math.max(0, 1 - (dt - VF.crumble) / 0.8) : 1);
      q.globalAlpha = 0.8 * fade;
      for (let yy = -r; yy <= r; yy++) {
        // a lumpy edge: each side its own bumps, which roll slowly as it climbs
        const w = Math.sqrt(Math.max(0, r * r - yy * yy)), sp = Math.floor(yy / 3 + age * 4);
        const wl = Math.round(w * (0.78 + 0.3 * hash2(i, sp, 64))), wr = Math.round(w * (0.78 + 0.3 * hash2(i, sp, 65)));
        const u = yy / r;
        for (const [x0, x1, side] of [[cx - wl, cx - wl * 0.35, 0], [cx - wl * 0.35, cx + wr * 0.4, 1], [cx + wr * 0.4, cx + wr, 2]]) {
          q.fillStyle = u > 0.5 && rise < 80 ? (side === 1 ? '#9a3c1a' : '#6a2816') : u < -0.45 && side === 0 ? '#5a4a56' : u < -0.2 && side < 2 ? '#463844' : side === 2 || u > 0.4 ? '#241820' : '#362a34';
          q.fillRect(Math.round(x0), Math.round(cy + yy), Math.max(1, Math.round(x1 - x0)), 1);
        }
      }
    }
    q.globalAlpha = 1;

  },
  // the swords of fire round him in the sky: made as he cuts the air, held pointed at the enemies, then they follow
  // him down in waves, stick in, and all go up at once
  hhSwords(q, e, u, dt, t) {
    const qq = FH.sky + dt, A = { x: FH_SKY.x, y: FH_SKY.feet - 22 }, sky = qq < FH.dive;
    if (!e.T) { const L = App.F ? App.F.living('enemy') : []; e.T = L.map(v => ({ x: v.x, y: v.y })); if (!e.T.length) e.T = [{ x: FH_POS.fx, y: FH_POS.fy }]; }
    if (!sky) return fhStream(q, e, qq, t);
    for (let i = 0; i < FH_N; i++) {
      // already there round him when the scene cuts to the sky: far out, past the edge of the close shot on him,
      // inside the one pulled back
      const an = (i + 0.5) / FH_N * TAU + (hash2(i, 5, 57) - 0.5) * 0.25, f = hash2(i, 6, 57);
      const bob = Math.sin(qq * 3 + i) * 1.5, P0 = { x: A.x + Math.cos(an) * (132 + 70 * f), y: Math.max(10, A.y + Math.sin(an) * (78 + 26 * f)) + bob };
      const s0 = FH.sky;
      const tg = e.T[i % e.T.length], T = { x: tg.x + (hash2(i, 1, 57) - 0.5) * 30, y: tg.y - 6 - hash2(i, 2, 57) * 26 };
      // made pointing out away from him, cold iron; lit one after another round the ring; then they all swing round
      // together to aim at the enemies
      // in the sky they aim down at the fight far below; back at the fight they come down from above the screen
      const G = { x: lerp(T.x, A.x, 0.45) + (P0.x - A.x) * 0.15, y: 360 }, aimS = Math.atan2(G.y - P0.y, G.x - P0.x);
      const S0 = { x: T.x + (P0.x - A.x) * 0.9 - 40, y: -40 - (P0.y - 10) * 0.8 }, aimD = Math.atan2(T.y - S0.y, T.x - S0.x);
      const aim = sky ? aimS : aimD, out = an, L = 34 + Math.floor(hash2(i, 3, 57) * 8);
      const ig = FH.ignite + (i / FH_N) * 0.55, lit = clamp((qq - ig) / 0.08, 0, 1);
      const sw = clamp((qq - FH.aim - (i % 4) * 0.025) / 0.22, 0, 1), swK = sw < 1 ? easeOut(sw) * (1 + 0.15 * Math.sin(sw * Math.PI)) : 1;
      let d = aim - out; d = ((d % TAU) + TAU + Math.PI) % TAU - Math.PI;
      const ang = out + d * swK;
      const Lt = FH.dive + 0.12 + (i % 6) * 0.09 + hash2(i, 4, 57) * 0.05, fl = 0.22, p = (qq - Lt) / fl;
      const k0 = 1;
      if (qq >= ig && qq < ig + 0.14) {          // catching fire: a flare
        const f = (qq - ig) / 0.14;
        if (typeof vxGlow !== 'undefined') vxGlow(q, Math.round(P0.x), Math.round(P0.y), 22, '#ffd27a', 0.7 * (1 - f));
        q.fillStyle = '#fff0b8'; for (let j = 0; j < 10; j++) { const a2 = j / 10 * TAU; q.fillRect(Math.round(P0.x + Math.cos(a2) * f * 16), Math.round(P0.y + Math.sin(a2) * f * 9), 2, 1); }
      }
      if (sky) fhSword(q, P0.x, P0.y, ang, L, k0, lit, qq, i);
    }
  },
});
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('hhForge'), FX_FLOOR.add('hhSkyset');
// the sky a screen above the fight: night going up into deep blue, stars; a floor of cloud below him lit orange from
// under; through a gap in it, the battlefield far down, the volcano a small glowing cone with its plume climbing
// toward him; at the cut, the eruption's fire and rocks still streaming up past him
FX_KINDS.hhSkyset = function (q, e, u, dt, t) {
  const qq = FH.sky + dt;
  if (qq >= FH.dive) return;
  const X0 = -20, X1 = AW + 20;
  for (let y = -20; y < AH + 20; y += 2) {
    const k = clamp(y / AH, 0, 1);
    q.fillStyle = k < 0.25 ? '#0a0818' : k < 0.45 ? '#120c22' : k < 0.6 ? '#1c1028' : k < 0.72 ? '#2a1428' : '#3a1a22';
    q.fillRect(X0, y, X1 - X0, 2);
  }
  for (let i = 0; i < 90; i++) {
    const x = hash2(i, 1, 70) * AW, y = hash2(i, 2, 70) * AH * 0.6, tw = Math.sin(t * 3 + i * 1.7) > 0.6;
    q.fillStyle = i % 9 ? '#8a80a8' : '#f0e8ff'; q.fillRect(Math.round(x), Math.round(y), tw && i % 9 === 0 ? 2 : 1, 1);
  }
  // far below: the ground, a dark line of land with the fight on it
  const gy = 330, vx = 400;
  q.fillStyle = '#140a10'; q.fillRect(X0, gy, X1 - X0, AH + 20 - gy);
  q.fillStyle = '#2a1418'; q.fillRect(X0, gy, X1 - X0, 1);
  for (let x = vx - 22; x <= vx + 22; x++) {          // the volcano, small
    const h = Math.round(18 * (1 - Math.abs(x - vx) / 22) ** 0.8);
    q.fillStyle = '#3a2228'; q.fillRect(x, gy - h, 1, h);
    if (Math.abs(x - vx) < 4) { q.fillStyle = '#ffb04a'; q.fillRect(x, gy - h - 1, 1, 2); }
    if ((x * 7 + Math.floor(t * 6)) % 11 === 0) { q.fillStyle = '#e8621a'; q.fillRect(x, gy - h + 3, 1, h - 3); }
  }
  if (typeof vxGlow !== 'undefined') vxGlow(q, vx, gy - 14, 30, '#ff7a2a', 0.5);
  for (let i = 0; i < 5; i++) { q.fillStyle = '#05030a'; q.fillRect(vx - 60 + i * 9 + (i % 2) * 3, gy - 2, 3, 2); }          // them, tiny
  // the plume, climbing from it
  for (let i = 0; i < 14; i++) {
    const k = i / 14, y = gy - 16 - k * 150, x = vx + k * 40 + Math.sin(k * 5 + t) * 4, r = 4 + k * 16;
    q.globalAlpha = 0.6 * (1 - k * 0.6); q.fillStyle = i < 3 ? '#6a2a18' : '#2a1e2a';
    for (let yy = -r; yy <= r; yy += 1) { const w = Math.round(Math.sqrt(r * r - yy * yy) * (0.8 + 0.2 * hash2(i, yy + 50, 71))); q.fillRect(Math.round(x - w), Math.round(y + yy), w * 2, 1); }
  }
  q.globalAlpha = 1;
  // the cloud floor below him: rolling banks, lit from under
  for (let L = 0; L < 3; L++) {
    const base = 270 + L * 14, sp = (8 + L * 6) * t;
    for (let x = X0; x < X1; x += 2) {
      const xx = x + sp, h = 8 + 7 * Math.sin(xx * 0.03 + L) + 5 * Math.sin(xx * 0.071 + L * 2) + 3 * hash2(Math.floor(xx / 6), L, 72);
      const gap = Math.abs(x - vx) < 90 - L * 20 && L > 0;          // a gap over the fight
      if (gap) continue;
      q.fillStyle = L === 0 ? '#3a2436' : L === 1 ? '#4a2a34' : '#5a2c2a'; q.fillRect(x, Math.round(base - h), 2, Math.round(h) + 14);
      q.fillStyle = L === 0 ? '#5a3a4e' : L === 1 ? '#6a3a40' : '#8a4030'; q.fillRect(x, Math.round(base - h), 2, 1);
      q.fillStyle = '#c8501a'; if (L === 2) q.fillRect(x, Math.round(base - h) + Math.round(h) + 12, 2, 2);
    }
  }
  // at the cut: the eruption still streaming up past him (he just came out of it)
  const c = qq - FH.sky;
  if (c < 0.7) {
    const fade = 1 - c / 0.7;
    for (let i = 0; i < 40; i++) {
      const sp = 500 + hash2(i, 1, 73) * 400, x = FH_SKY.x + (hash2(i, 2, 73) - 0.5) * 60 * (1 + c), y = AH + 30 - ((c * sp + hash2(i, 3, 73) * 400) % 420);
      q.globalAlpha = fade; q.fillStyle = i % 4 ? '#ff9a3a' : '#fff0b8'; q.fillRect(Math.round(x), Math.round(y), 2, 10);
    }
    for (let i = 0; i < 8; i++) { const y = AH + 20 - c * (380 + i * 40), x = FH_SKY.x + (hash2(i, 4, 73) - 0.5) * 140; if (typeof vfRock === 'function') vfRock(q, x, y, 5 + i % 4, Math.floor(t * 12 + i), true); }
    q.globalAlpha = 1;
  }
};
const fhVolc = A => [FH_POS.bx, FH_POS.by - 50];
const fhSky = A => [FH_SKY.x, FH_SKY.feet - 26];          // on him, up there
const fhBehind = A => [FH_POS.bx - 30, FH_POS.by - 50];
const FH_SCENE = {
  stay: true, portAt: 0, bannerOut: 0.85, finish: FH.finish,
  hide: [[FH.hide, FH.erupt + 0.02]],
  alone: [[FH.sky, FH.dive]],
  path(A) {
    const [hx, hy] = A.home.actor, F = [...Array(A.n)].map((_, k) => A.foe(k)).sort((p, q) => p[0] - q[0]);
    const f = k => F[Math.min(k, F.length - 1)], mx = F.reduce((n, p) => n + p[0], 0) / F.length, my = F.reduce((n, p) => n + p[1], 0) / F.length;
    FH_POS.bx = Math.round(mx + 24); FH_POS.by = FIGHT_Y - 54; FH_POS.fx = mx; FH_POS.fy = my; FH_POS.sx = Math.round(mx - 120); FH_POS.sy = my;          // behind them: up the field from their middle FH_POS.fx = mx; FH_POS.fy = my;
    const { bx, by } = FH_POS, C = FH.cuts;
    return { actor: [
      [0, hx, hy], [FH.run, hx, hy],
      [C[0] - 0.12, f(0)[0] - 34, f(0)[1], 'out'], [C[0] + 0.06, f(0)[0] + 26, f(0)[1], 'in'],          // through the first
      [C[1] - 0.06, f(1)[0] - 12, f(1)[1], 'io'], [C[1] + 0.18, f(1)[0] - 10, f(1)[1]],          // a spin at the second
      [C[2] - 0.06, f(2)[0] - 22, f(2)[1], 'io', 6], [C[2] + 0.12, f(2)[0] + 8, f(2)[1], 'out', 46],          // up over the third
      [FH.behind, bx, by, 'in', 0], [FH.erupt, bx, by],          // down behind them all; the volcano round him
      [FH.sky - 0.002, bx, by, 'out', FH_UP, true],          // out with the eruption, up off the top
      [FH.sky, FH_SKY.x, by, 'lin', by - FH_SKY.feet, true], [FH.dive - 0.002, FH_SKY.x, by, 'lin', by - FH_SKY.feet + 6, true],          // the sky
      [FH.dive, mx + 70, my, 'lin', 240, true], [FH.strike, mx, my, 'in', 0, true],          // back at the fight: down on them from above
      [FH.stream[0] - 0.05, mx - 120, my, 'out', 18, true], [FH.homeRun, mx - 120, my, 'lin', 0, true],          // a leap back out of it; there he sends them
      [FH.homeRun + 0.5, hx, hy, 'io', 0, true]] };
  },
  // the camera: [t, shot, zoom, ease in (0: a cut), push (zoom added each second), { dx, dy }]
  shots: [
    [0, 'actor', 1.7, 0, 0.03],
    [FH.run, 'actor', 1.5, 0.3],
    [FH.cuts[0] - 0.15, 'foes', 1.8, 0.2, 0.05],
    [FH.cuts[2] - 0.05, 'actor', 1.9, 0.25],
    [FH.behind, fhBehind, 1.3, 0.4, 0.02],                         // him behind them, charging; the rock coming up round him
    [FH.form + 0.5, fhBehind, 1.15, 0.9, 0.035, { dy: -16 }],      // a slow push in as it builds
    [FH.hide - 0.55, 'actor', 2.3, 0.45, 0.05],                    // close on him as it closes over him
    [FH.hide + 0.25, fhVolc, 1.25, 0.5, 0.06],                     // the whole thing, shaking, creeping in
    [FH.erupt - 0.04, fhVolc, 1.6, 0, 0.03, { dy: 30 }],           // it goes off
    [FH.erupt + 0.1, 'actor', 2.0, 0.15, 0.04],                    // and the camera goes up with the fire, and him in it
    [FH.sky, fhSky, 3.0, 0, 0.02],                                 // cut: him in the sky, sword up, alone
    [FH.reveal, A => [AW / 2, AH / 2], 1.0, 1.5, 0.004],           // and back, and back: the swords all round him, the fight far below
    [FH.dive, 'foes', 1.3, 0, 0.03, { dy: -24 }],                  // cut: the fight, him coming down at them from above
    [FH.strike - 0.06, 'foes', 1.35, 0.15, 0.03],
    [FH.stream[0], A => [FH_POS.fx - 30, FH_POS.fy - 100], 1.1, 0.8, 0.012],          // the portals over them, the stream, him at the side
    [FH.stream[0] + 1.6, A => [FH_POS.fx + 10, FH_POS.fy - 50], 1.45, 1.4, 0.02],     // in among it
    [FH.gather, A => [FH_POS.sx + 50, FH_POS.sy - 55], 1.5, 0.5, 0.01],             // the swords pouring into his blade
    [FH.charge, A => [FH_POS.sx + 8, FH_POS.sy - 62], 2.0, 1.3, 0.05],             // close on him as it charges
    [FH.release, A => [FH_POS.sx + 190, FH_POS.sy - 30], 1.05, 0, 0.01],            // cut wide: it goes
    [FH.blast - 0.02, 'foes', 1.25, 0.15, 0.02, { dy: -10 }],
    [FH.homeRun, 'wide', 1.1, 0.5],
  ],
  frames: [
    [FH.run, 'speed', 0.3, { at: 'actor', col: '#ffd890', a: 0.4 }],
    [FH.erupt, 'impact', 0.03, { at: 'actor' }], [FH.erupt + 0.03, 'speed', 0.6, { at: 'actor', col: '#fff0d0', a: 0.5 }],
    [FH.ignite, 'speed', 0.6, { at: 'actor', col: '#ffb060', a: 0.25 }],
    [FH.aim, 'impact', 0.025, { at: 'actor' }], [FH.aim + 0.025, 'speed', 0.4, { at: 'actor', col: '#fff0d0', a: 0.45 }],
    [FH.dive, 'speed', 0.4, { at: 'foes', col: '#ffd890', a: 0.45 }],
    [FH.release, 'impact', 0.04, { at: 'actor' }], [FH.release + 0.04, 'speed', 0.9, { at: 'actor', col: '#fff0d0', a: 0.55 }],
    [FH.blast, 'impact', 0.03, { at: 'foes' }], [FH.blast + 0.03, 'speed', 0.6, { at: 'foes', col: '#fff0d0' }],
  ],

  slow: [[FH.erupt - 0.02, 0.6, 0.3], [FH.aim - 0.02, 0.3, 0.45], [FH.dive, 0.35, 0.5], [FH.release - 0.02, 0.45, 0.3], [FH.blast - 0.02, 0.6, 0.22]],
};

const HERO2_SPECS = {
  // Backdraft: he dashes in and crouches, and the fire round him is drawn into his blade (it catches and burns brighter
  // and brighter: a breath drawn in). A spinning level cut opens it up; then one rising backhand right through it that
  // takes him off the floor, and the stored fire blasts out through it as a column. The slow-down comes in on the blast.
  // A clean blast Stuns.
  backdraft: { name: 'Backdraft', who: 'hero', el: 'fire', size: 'skill', seed: 3, cost: 2, reach: 50,
    hint: 'He pulls the fire into his blade, then blasts it out through the targeted enemy. Press as each cut lands.',
    note: 'A clean blast stuns the target: it loses its next turn.',
    beats: [
      { at: 0.48, body: '=brCoil', bk: 0, hold: 0.16 },
      { at: 0.5, do: 'gather', on: 'self', dur: 0.55, w: 0.8, style: 'heat' },
      { at: 0.55, do: 'blaze', shape: 'blade', on: 'self', dur: 1.05, len: 12, r: 3, a: 0.85, grow: true },   // the blade drinks it in
      { at: 1.08, body: 'cut', poses: ['cwLow', 'brandCut', 'brandF'], strikeIn: 0.145, arc: [170, 15], do: 'strike', w: 0.6, style: 'heavy', press: { wt: 6, str: 1.1, mag: 0.4 } },
      { at: 1.58, body: 'rise', poses: ['reLow', 'reRise', 'reUp'], strikeIn: 0.145, air: [0, 16, 12], arc: [-20, 160], do: 'strike', w: 1.1, style: 'smear', slow: true,
        press: { wt: 11, str: 1.9, mag: 0.68, inflict: { id: 'stun' }, cleanOnly: true } },
      { at: 1.6, do: 'blaze', shape: 'column', on: 'target', width: 12, h: 40, dur: 0.75, len: 30, a: 1 },  // ... and out through it
      { at: 1.6, do: 'burst', w: 0.9, r: 30, style: 'ring' },
      { at: 1.62, do: 'floor', style: 'scorch' },
      { at: 1.95, do: 'status', id: 'stun' },
    ] },
  // Wildfire Relay: through the enemy and out the far side (a cut), turned round and back through it the other way (a
  // cut), then up off the floor, the blade catching fire as he rises, and down on it from above: the brand. The fire
  // won't stay put: it leaps off it to every enemy and stands up on each of them burning.
  wildfire: { name: 'Wildfire Relay', who: 'hero', el: 'fire', size: 'skill', seed: 5, cost: 3, reach: 50, foes: 3,
    hint: 'Through the targeted enemy, back through it, then down on it from above; the fire leaps to every enemy. Press as each cut lands.',
    note: 'Sets every enemy on fire (Burn) if any cut lands.',
    beats: [
      { at: 0.58, body: 'pass', poses: ['brDart', 'brPassA', 'brSkidA'], strikeIn: 0.075, wind: 0.08, arc: [160, -10], do: 'strike', w: 0.5, style: 'heavy', press: { wt: 5, str: 0.95, mag: 0.34 } },
      { at: 1.02, body: 'pass', poses: ['brDart', 'brPassA', 'brSkidA'], strikeIn: 0.075, wind: 0.1, spin: 0.5, bk: [1.02, 0.4, -0.12], arc: [-170, 20], do: 'strike', w: 0.5, style: 'heavy', press: { wt: 5, str: 0.95, mag: 0.34 } },
      { at: 1.42, body: 'leap', poses: ['reLow', 'reRise', 'reUp'], strikeIn: 0.09, air: [0, 30, 40], bk: -0.04 },
      { at: 1.36, do: 'blaze', shape: 'blade', on: 'self', dur: 0.5, len: 14, r: 3, a: 1, grow: true },
      { at: 1.78, body: 'slam', poses: ['reApex', 'reSlam', 'reSlamF'], strikeIn: 0.165, air: [46, 0, 0], bk: -0.02, wind: 0.22, arc: [110, -80], do: 'strike', w: 0.9, style: 'smear', slow: true, press: { wt: 10, str: 1.7, mag: 0.6 } },
      { at: 1.8, do: 'floor', style: 'scorch' },
      { at: 1.8, do: 'blaze', shape: 'ring', on: 'target', rx: 24, ry: 6, dur: 0.6, len: 22 },
      { at: 2.02, body: '=settle', hold: 0.2 },
      { at: 2.0, do: 'shot', on: 'all', from: 'target', fdx: 0, fdy: -18, dy: -14, fly: 0.26, arc: 26, kind: 'orb', w: 0.5 },   // the fire leaps
      { at: 2.26, press: { auto: true, all: true, wt: 3, str: 0.4, mag: 0.3, inflict: { id: 'burn' } } },
      { at: 2.27, do: 'blaze', shape: 'column', on: 'all', width: 8, h: 26, dur: 0.75, len: 24, grow: true },
      { at: 2.45, do: 'status', on: 'all', id: 'burn' },
    ] },
  // Hearthguard: the blade raised and catching fire; he jumps, hangs, and comes down point first, driving the sword into
  // the floor beside him (press). A ring of fire runs out round him across the floor; he tears the blade back up (press)
  // and a column of fire stands up round each of the party, and stays on them as Protect.
  hearthguard: { name: 'Hearthguard', who: 'hero', el: 'fire', size: 'skill', seed: 2, cost: 3, ranged: true,
    move: { ally: true, party: true },
    hint: 'He drives his sword into the floor and fire rises round the whole party. Press as the sword goes in, then as he tears it up.',
    note: 'Protect on the whole party for 3 turns: they take less physical damage.',
    beats: [
      { at: 0.12, body: 'draw', hold: 0.2 },
      { at: 0.12, do: 'gather', on: 'self', dur: 0.42, w: 0.6, style: 'heat' },
      { at: 0.15, do: 'blaze', shape: 'blade', on: 'self', dur: 0.85, len: 12, r: 3, a: 0.9, grow: true },
      { at: 0.62, body: 'leap', air: [0, 30, 40] },
      { at: 1.0, body: 'plunge', air: [44, 0, 0], wind: 0.2, do: 'floor', on: 'self', style: 'crack', w: 0.9, press: { beat: true, wt: 0 } },
      { at: 1.02, do: 'impact', on: 'self', dy: 0, w: 0.6 },
      { at: 1.04, do: 'blaze', shape: 'ring', on: 'self', rx: 34, ry: 8, dur: 1.0, len: 18 },
      { at: 1.52, body: 'tear', press: { wt: 0, grant: { id: 'protect', n: 3 } } },
      { at: 1.52, do: 'blaze', shape: 'ring', on: 'party', rx: 13, ry: 4, dur: 0.9, len: 16, a: 0.8 },
      { at: 1.52, do: 'part', on: 'party', part: 'vgRing', o: { dy: -20, life: 0.6, r0: 6, r1: 24, upright: true, rv: 1.5, w: 3, pal: 'fire' } },
      { at: 1.66, do: 'status', on: 'party', id: 'protect' },
    ] },
  // Furnace Heart (ultimate): a film on the fight's own stage (FH_SCENE above). His place comes from the scene's path,
  // so every body here keeps air 0.
  furnace: { name: 'Furnace Heart', who: 'hero', el: 'fire', size: 'ult', seed: 7, ranged: true, foes: 3,
    move: { kind: 'ult', ult: true, keyed: true, all: true, cost: 6, delay: 1.8, scene: FH_SCENE },
    hint: 'Press the keys in order while he charges. The better the string, the harder it all lands.',
    note: 'Hits every enemy, and sets them all on fire (Burn).',
    beats: [
      { at: 0.0, do: 'screen', kind: 'dusk', dur: FH.finish },
      { at: 0.1, body: '=ulCall', hold: 0.3 },
      { at: 0.1, do: 'blaze', shape: 'blade', on: 'self', dur: FH.hide - 0.15, len: 12, r: 3, a: 0.9, grow: true },
      // in among them: through the first, a spin at the second, up over the third
      { at: FH.run + 0.12, body: 'dash', air: 0 },
      { at: FH.cuts[0], body: 'pass', air: 0, bk: 0, wind: 0.08, arc: [160, -10], do: 'strike', on: 'all', w: 0.6, style: 'heavy', press: { ult: 'cut', wt: 6, str: 0.8, mag: 0.4 } },
      { at: FH.cuts[1], body: 'spin', air: 0, bk: 0, spin: [0, 0.5, 1], arc: [170, 10], do: 'strike', on: 'all', w: 0.6, style: 'heavy', press: { ult: 'cut', wt: 6, str: 0.8, mag: 0.4 } },
      { at: FH.cuts[2], body: 'rise', air: 0, bk: 0, spin: [0, -0.5, -1], arc: [-20, 160], do: 'strike', on: 'all', w: 0.8, style: 'smear', press: { ult: 'cut', wt: 7, str: 0.9, mag: 0.45 } },
      { at: FH.behind, body: 'land', air: 0, hold: 0.08 },
      // he charges; the volcano builds itself round him
      { at: FH.raise, body: '=ulCall2', hold: 0.5 },
      { at: FH.raise, do: 'gather', on: 'self', dur: 1.2, w: 1.3, style: 'heat' },
      { at: FH.form, do: 'part', on: 'self', part: 'hhForge', o: { life: VF.gone + 0.1 } },
      { at: FH.form + 0.3, do: 'impact', on: 'self', dy: 0, w: 0.5 },
      { at: FH.hide - 0.3, do: 'impact', on: 'self', dy: 0, w: 0.6 },
      { at: FH.erupt - 0.75, do: 'impact', on: 'self', dy: -40, w: 0.5 },
      { at: FH.erupt - 0.45, do: 'impact', on: 'self', dy: -40, w: 0.6 },
      { at: FH.erupt - 0.2, do: 'impact', on: 'self', dy: -40, w: 0.7 },
      // it goes off, and he comes out with it
      { at: FH.erupt, press: { ult: 'cut', wt: 6, str: 0.6, mag: 0.6 } },
      { at: FH.erupt, do: 'screen', kind: 'flash', dur: 0.12, a: 0.35 },
      { at: FH.erupt, body: 'leap', air: 0 },
      { at: FH.sky, body: '=ulCall2', hold: FH.aim - FH.sky - 0.1 },          // in the sky, his sword up
      { at: FH.sky, do: 'blaze', shape: 'blade', on: 'self', dur: FH.blast - FH.sky, len: 18, r: 4, a: 1.1, grow: true },
      { at: FH.sky, do: 'part', on: 'self', part: 'hhSkyset', o: { life: FH.dive - FH.sky + 0.05 } },
      { at: FH.sky, do: 'part', on: 'self', part: 'hhSwords', o: { life: FH.blast + 0.35 - FH.sky } },
      { at: FH.aim - 0.08, body: 'cut', air: 0, arc: [150, -40] },
      // he dives, and they follow him down
      { at: FH.dive, body: 'dash', air: 0 },
      { at: FH.strike, body: 'slam', air: 0, bk: 0, wind: 0.2, press: { ult: 'cut', wt: 10, str: 1.1, mag: 0.6 } },
      { at: FH.strike + 0.01, do: 'floor', on: 'all', style: 'scorch' },
      { at: FH.strike + 0.01, do: 'impact', on: 'target', w: 0.9 },
      { at: FH.stream[0] - 0.05, body: 'leap', air: 0 },
      { at: FH.stream[0] + 0.25, body: 'land', air: 0, hold: 0.1 },
      { at: FH.stream[0] + 0.45, body: 'cut', air: 0, arc: [200, -30] },          // he sends them: his sword pointed at them
      { at: FH.stream[0] + 0.6, body: '=ulCall2', hold: FH.gather - FH.stream[0] - 0.6 },
      // the swords into his blade; the drill; the charge; the beam
      { at: FH.gather, do: 'part', on: 'self', part: 'hhEnuma', o: { life: FH.release - FH.gather + 1.45 } },
      { at: FH.charge, body: '=ulCall2', hold: FH.release - FH.charge - 0.1 },
      { at: FH.charge, do: 'gather', on: 'self', dur: FH.release - FH.charge, w: 1.5, style: 'heat' },
      { at: FH.release - 0.6, do: 'impact', on: 'self', dy: 0, w: 0.4 },
      { at: FH.release - 0.3, do: 'impact', on: 'self', dy: 0, w: 0.5 },
      { at: FH.release, body: 'cut', air: 0, arc: [175, 185], hold: FH.blast - FH.release + 0.2 },
      { at: FH.release, do: 'screen', kind: 'flash', dur: 0.1, a: 0.45 },
      { at: FH.release, press: { ult: 'cut', wt: 6, str: 0.8, mag: 0.7 } },
      { at: FH.release + 0.3, press: { ult: 'cut', wt: 4, str: 0.6, mag: 0.6 } },
      { at: FH.release + 0.6, press: { ult: 'cut', wt: 4, str: 0.6, mag: 0.6 } },
      { at: FH.release + 0.9, press: { ult: 'cut', wt: 4, str: 0.6, mag: 0.6 } },
      { at: FH.stream[0] + 0.25, press: { ult: 'cut', wt: 3, str: 0.5, mag: 0.35 } },
      { at: FH.stream[0] + 0.67, press: { ult: 'cut', wt: 3, str: 0.5, mag: 0.35 } },
      { at: FH.stream[0] + 1.09, press: { ult: 'cut', wt: 3, str: 0.5, mag: 0.35 } },
      { at: FH.stream[0] + 1.51, press: { ult: 'cut', wt: 3, str: 0.5, mag: 0.35 } },
      { at: FH.stream[0] + 1.93, press: { ult: 'cut', wt: 3, str: 0.5, mag: 0.35 } },
      { at: FH.stream[0] + 2.35, press: { ult: 'cut', wt: 3, str: 0.5, mag: 0.35 } },
      { at: FH.stream[0] + 2.77, press: { ult: 'cut', wt: 3, str: 0.5, mag: 0.35 } },
      { at: FH.stream[0] + 3.19, press: { ult: 'cut', wt: 3, str: 0.5, mag: 0.35 } },
      { at: FH.blast, press: { ult: 'cut', wt: 14, str: 1.5, mag: 0.9, inflict: { id: 'burn' }, sfx: 'charge' } },
      { at: FH.blast, do: 'burst', on: 'all', dy: -14, w: 1.1, r: 30, style: 'star+ring' },
      { at: FH.blast + 0.02, do: 'blaze', shape: 'column', on: 'all', width: 11, h: 60, dur: 1.0, len: 34, a: 1.2, grow: true },
      { at: FH.blast + 0.3, do: 'status', on: 'all', id: 'burn' },
      { at: FH.blast + 0.3, body: 'stand', air: 0, hold: 0.2 },
      { at: FH.homeRun + 0.05, body: 'dash', air: 0 },
      { at: FH.homeRun + 0.5, body: 'land', air: 0, hold: 0.15 },
    ] },
};

// (beats in time order: the presses they hang on are counted in the order they are listed)
for (const id in HERO2_SPECS) { const B = HERO2_SPECS[id].beats; if (B) B.sort((p, q) => p.at - q.at); AnimGen.build(id, HERO2_SPECS[id]); }
ARTS.hero.skills.push('backdraft', 'wildfire', 'hearthguard');
ARTS.hero.ults.push('furnace');
LEARN.hero.backdraft = { lv: 16 };
LEARN.hero.wildfire = { lv: 18 };
LEARN.hero.hearthguard = { lv: 20 };
LEARN.hero.furnace = { lv: 22 };
// (the VFX generator's page shows the same descriptions)
if (typeof VG_MOVES !== 'undefined') for (const id in HERO2_SPECS) VG_MOVES['hero.' + id] = HERO2_SPECS[id];


// (plan 60, 2026-12-16) Hearthguard's two blows were the last of Ash's (outside his ultimates, which the rework leaves
// alone) still snapping onto the hit in 0.045 s: they get the rework's 0.11 s, landing when they always did.
if (typeof ANIM59 !== 'undefined' && ANIM59 && typeof castRetime === 'function') castRetime('hero', { want: () => 0.11, skip: (m, id) => id !== 'hearthguard' });
