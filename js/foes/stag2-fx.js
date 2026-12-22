'use strict';
// THE WHITE STAG, rebuilt (plan 23): how its new fight looks. Its moves and rule are js/foes/stag2-moves.js; its body
// js/foes/stag.js (the frost crown is drawn there, from p.crown). Everything here is the view's: its new poses, the
// crown each frame (grown, snapped, shattered), where the herd's real run carries it, and the effects.
// The user, 2026-12-07: effects "sick nasty", "at the level of sable for everyone". So every move here has a gathering
// wind-up, a layered impact (flash, core, rim, shards, a mark left behind), cold light on the stage, and its own sound.
// All in the stag's own colours: white hide, frost blue, the pale grey of the mist. From the fight clock and hashed
// noise (never Math.random).

// ---------------------------------------------------------------- its new poses
{
  const P = SG_POSES, add = (n, o) => { P[n] = sgPose(o); };
  // Rut Charge: sat back, the crown levelled at them; the hook (antlers under him), the lift (the head thrown up through
  // him, the front off the floor), carried a stride, and the fling over its back
  add('rtSet', { yaw: 0, lean: 3, crouch: 7, sit: 0.75, bx: -9, neck: 8, head: -70, ear: 1, tail: 60, fx: -2, blue: 0.5 });
  add('rtHook', { adv: 1, yaw: 0, run: 0.4, go: 0.4, lean: 10, crouch: 4, bx: 7, neck: -14, head: -88, ear: 1, tail: 56, blue: 0.7 });
  add('rtLift', { adv: 1.02, yaw: 0, lean: -16, crouch: 1, sit: 0.35, fold: 0.6, bx: 6, neck: 70, head: 12, ear: 1, tail: 66, mouth: 0.6, blue: 1 });
  add('rtCarry', { adv: 1.08, yaw: 0, run: 1, go: 1, lean: -8, crouch: 1, bx: 4, neck: 74, head: 22, ear: 1, tail: 60, mouth: 0.4, blue: 0.8 });
  add('rtFling', { adv: 1.1, yaw: 0, lean: -24, crouch: 2, sit: 0.5, fold: 0.7, bx: 2, neck: 96, head: 50, ear: 1, tail: 40, mouth: 1, blue: 1 });
  add('rtFlingF', { adv: 1.1, yaw: 0, lean: -4, crouch: 3, sit: 0.3, bx: 0, neck: 60, head: -6, ear: 0.6, tail: 30, mouth: 0.3, blue: 0.3 });
  // Hindkick: it walks on past them (bk: carried beyond them), looks back over its shoulder; the hips swing (the tell);
  // its weight thrown onto the forelegs; both hind legs driven back into them
  add('kpPast', { adv: 1, bk: 0.55, go: 1, yaw: 0, lean: 1, neck: 52, head: -18, tail: 14, ear: 0.3 });
  add('kpPast2', { adv: 1, bk: 1, go: 1, yaw: 0, lean: 1, neck: 54, head: -16, tail: 18, ear: 0.4 });
  add('kpLook', { adv: 1, bk: 1, yaw: -14, hyaw: -60, lean: 2, neck: 64, head: -10, tail: 24, ear: 0.8 });
  add('kpHips', { adv: 1, bk: 1, yaw: -26, hyaw: -70, lean: 10, crouch: 3, hx: 4, neck: 40, head: -30, tail: 72, ear: 1, blue: 0.6 });
  add('kpPlant', { adv: 1, bk: 1, yaw: -10, hyaw: -40, lean: 22, crouch: 4, fx: 2, hx: 2, neck: 20, head: -50, tail: 76, ear: 1, blue: 0.8 });
  add('kpKick', { adv: 1, bk: 1, yaw: -6, hyaw: -30, lean: 34, crouch: 2, fx: 3, hx: -18, neck: 10, head: -60, tail: 40, ear: 1, blue: 1 });
  add('kpKickF', { adv: 1, bk: 1, yaw: -6, hyaw: -30, lean: 30, crouch: 2, fx: 3, hx: -16, neck: 12, head: -58, tail: 36, ear: 1, blue: 0.6 });
  add('kpDown', { adv: 1, bk: 1, yaw: -4, lean: 4, crouch: 3, hx: -2, neck: 48, head: -20, tail: 20, ear: 0.4 });
  add('kpTurn', { adv: 1, bk: 1, yaw: 180, lean: -2, crouch: 1, neck: 56, head: -12, tail: 30, ear: 0.3 });
  add('kpWalkHome', { adv: 0.15, bk: 0.15, yaw: 180, go: 1, lean: 1, neck: 50, head: -20, tail: 12, ear: 0.2 });
  // Frost Breath: up tall, the chest filling, the crown lit; then the head brought down and swung across them
  // (v0.89.1, plan 43) the head goes down to the ground first, then up and back with the air it draws
  add('brDip', { yaw: 4, lean: 7, crouch: 4, bx: 2, neck: 18, head: -56, ear: 0.4, tail: 20, blue: 0.3 });
  add('brIn', { yaw: 4, lean: -10, crouch: 1, sit: 0.3, neck: 82, head: 24, ear: 0.6, tail: 30, breath: 1, blue: 1 });
  add('brInH', { yaw: 4, lean: -18, crouch: 3, bx: -4, sit: 0.55, neck: 94, head: 40, ear: 1, tail: 48, breath: 1, blue: 1 });
  add('brOut', { yaw: 4, lean: 6, crouch: 3, neck: 26, head: -40, ear: 1, tail: 50, mouth: 1, blue: 1 });
  add('brSwing1', { yaw: 10, hyaw: 14, lean: 7, crouch: 3, neck: 20, head: -46, ear: 1, tail: 50, mouth: 1, blue: 0.9 });
  add('brSwing2', { yaw: -2, hyaw: -12, lean: 8, crouch: 3.5, neck: 16, head: -50, ear: 1, tail: 52, mouth: 1, blue: 0.9 });
  // (v0.89.1, plan 43: its head hardly moved) each breath is thrown: the neck drives out and down with it, the front legs
  // braced, then it gathers back up for the next
  add('brPush1', { yaw: 12, hyaw: 20, lean: 12, crouch: 5, bx: 5, neck: 10, head: -52, ear: 1, tail: 62, mouth: 1, blue: 1 });
  add('brBack1', { yaw: 4, hyaw: -4, lean: 0, crouch: 2.5, bx: -3, sit: 0.15, neck: 36, head: -32, ear: 0.8, tail: 44, mouth: 0.6, blue: 0.85 });
  add('brPush2', { yaw: -6, hyaw: -20, lean: 13, crouch: 5.5, bx: 5, neck: 8, head: -56, ear: 1, tail: 64, mouth: 1, blue: 1 });
  add('brDraw', { yaw: 4, hyaw: 6, lean: -5, crouch: 2, bx: -4, sit: 0.25, neck: 54, head: -14, ear: 0.6, tail: 36, mouth: 0.4, blue: 0.8 });
  add('brBack2', { yaw: 4, hyaw: 6, lean: 0, crouch: 2.5, bx: -3, sit: 0.15, neck: 34, head: -34, ear: 0.8, tail: 44, mouth: 0.6, blue: 0.85 });
  add('brEnd', { yaw: 4, lean: 2, crouch: 1, neck: 46, head: -22, ear: 0.4, tail: 20, mouth: 0.2, blue: 0.2 });
  // Antler Sweep: the crown lowered to the floor, cocked to one side, swung through, the other side
  add('swLow', { adv: 1, yaw: 0, lean: 8, crouch: 4, bx: 2, neck: 6, head: -70, ear: 1, tail: 40, blue: 0.4 });
  add('swCock1', { adv: 1, yaw: 12, hyaw: 34, lean: 6, crouch: 5, bx: -3, sit: 0.2, neck: 10, head: -66, ear: 1, tail: 50, blue: 0.6 });
  add('swWind', { adv: 1, yaw: 24, hyaw: 50, lean: -3, crouch: 8, bx: -9, sit: 0.5, neck: 4, head: -74, ear: 1, tail: 66, blue: 0.8 });          // (v0.89.1: right back on its haunches before the first)
  add('swCut1', { adv: 1, yaw: -14, hyaw: -40, lean: 10, crouch: 3, bx: 5, neck: 14, head: -60, ear: 1, tail: 56, blue: 1 });
  add('swCut1F', { adv: 1, yaw: -16, hyaw: -46, lean: 8, crouch: 3, bx: 5, neck: 20, head: -54, ear: 1, tail: 52, blue: 0.7 });
  add('swCock2', { adv: 1, yaw: -12, hyaw: -34, lean: 6, crouch: 5, bx: -3, sit: 0.2, neck: 10, head: -66, ear: 1, tail: 50, blue: 0.6 });
  add('swCut2', { adv: 1, yaw: 14, hyaw: 40, lean: 10, crouch: 3, bx: 5, neck: 14, head: -60, ear: 1, tail: 56, blue: 1 });
  add('swCut2F', { adv: 1, yaw: 16, hyaw: 46, lean: 8, crouch: 3, bx: 5, neck: 20, head: -54, ear: 1, tail: 52, blue: 0.7 });
  add('swUp', { adv: 1, yaw: 0, lean: -4, crouch: 1, neck: 62, head: -6, ear: 0.4, tail: 30, blue: 0.2 });
  // Ghost Tracks: out of the mist, already at a gallop
  add('tkOut', { adv: 0.6, yaw: 0, run: 1, go: 1, lean: 6, crouch: 2.5, neck: -2, head: -78, ear: 1, tail: 64, mist: 0.7, blue: 1 });
  // The Hollow Herd: looks at them, rears up to its full height, the forelegs thrown out; down, and the bellow
  add('hdLook', { yaw: 2, lean: -2, neck: 70, head: -4, ear: 0.6, tail: 20, blue: 0.6 });
  add('hdRear', { yaw: 0, lean: -48, crouch: 4, sit: 0.85, bx: -6, fold: 0.6, kick: 0.3, neck: 86, head: 24, ear: 1, tail: 0, mouth: 0.4, blue: 1 });
  add('hdTop', { yaw: 0, lean: -64, crouch: 4, sit: 0.95, bx: -6, fold: 0.15, kick: 0.95, neck: 96, head: 36, ear: 1, tail: -14, mouth: 1, blue: 1 });
  add('hdDown', { yaw: 0, lean: 8, crouch: 5, sit: 0.3, bx: 4, fx: 6, neck: 30, head: -40, ear: 1, tail: 40, mouth: 0.6, blue: 1 });
  add('hdBellow', { yaw: 0, lean: 4, crouch: 3, bx: 2, fx: 6, neck: 60, head: 26, ear: 1, tail: 50, mouth: 1, blue: 1 });
  add('hdWatch', { yaw: 0, lean: 2, crouch: 2, fx: 4, neck: 44, head: -22, ear: 0.8, tail: 30, mouth: 0.2, blue: 0.6 });
  add('hdSet', { yaw: 0, lean: 3, crouch: 7, sit: 0.75, bx: -9, neck: 8, head: -70, ear: 1, tail: 60, fx: -2, blue: 1 });
  add('hdLeap', { yaw: 0, lean: -40, crouch: 2, sit: 0.4, fold: 0.85, neck: 80, head: 10, ear: 1, tail: 10, mouth: 1, blue: 1 });
}
ART.stag.sg2 = true;

// ---------------------------------------------------------------- colours, pixels
const SG2_ICE = ['#ffffff', '#dcf4ff', '#a6d8fa', '#6aa8dc', '#3a6ea4', '#1e3c64'];
const SG2_COLD = [150, 210, 255], SG2_WHITE = [235, 248, 255];
const sg2Q = a => Math.round(clamp(a, 0, 1) * 4) / 4;
function sg2Px(q, x, y, c, a = 1) { const A = sg2Q(a); if (A <= 0) return; q.globalAlpha = A; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
function sg2Glow(q, x, y, r, a, c = '#a6d8fa') { for (let i = 3; i >= 1; i--) { const rr = r * i / 3; q.globalAlpha = sg2Q(a * (1 - i / 4)); q.fillStyle = i === 1 ? '#ffffff' : c; q.beginPath(); q.arc(Math.round(x), Math.round(y), rr, 0, TAU); q.fill(); } q.globalAlpha = 1; }
// a sharp shard of ice: a long point, white along its lit edge, deep blue on the other
function sg2Shard(q, x, y, ang, len, w, a = 1) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i < len; i++) {
    const ww = Math.max(0, Math.round(w * (1 - i / len)));
    for (let j = -ww; j <= ww; j++) sg2Px(q, x + c * i - s * j, y + s * i + c * j, i > len - 2 ? SG2_ICE[0] : j === -ww ? SG2_ICE[1] : j === ww ? SG2_ICE[4] : SG2_ICE[2 + (i % 3 === 0 ? 1 : 0)], a);
  }
}
// a four-point star (a glint)
function sg2Star(q, x, y, r, a = 1) {
  for (let i = -r; i <= r; i++) { const k = 1 - Math.abs(i) / (r + 1); sg2Px(q, x + i, y, k > 0.6 ? '#ffffff' : SG2_ICE[2], a * k); sg2Px(q, x, y + i, k > 0.6 ? '#ffffff' : SG2_ICE[2], a * k); }
  sg2Px(q, x - 1, y - 1, SG2_ICE[1], a * 0.5); sg2Px(q, x + 1, y + 1, SG2_ICE[1], a * 0.5); sg2Px(q, x + 1, y - 1, SG2_ICE[1], a * 0.5); sg2Px(q, x - 1, y + 1, SG2_ICE[1], a * 0.5);
}

// ---------------------------------------------------------------- effect kinds
// The crown snaps (or shatters): shards of clear ice burst off the antlers, spin, fall and bounce on the floor, glinting;
// a white flash at the break; melted (fire), they come off as a hiss of steam and drips instead.
FX_KINDS.sg2Burst = function (q, e, u, dt) {
  const n = e.n || 10, g = 380;
  if (dt < 0.08) sg2Glow(q, e.x, e.y, 4 + 30 * dt * (e.big ? 2 : 1), 0.7 * (1 - dt / 0.08));
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + (hash2(i, e.seed, 1) - 0.5) * (e.spread || 2.6), sp = (60 + 110 * hash2(i, e.seed, 2)) * (e.big ? 1.6 : 1);
    let vx = Math.cos(a0) * sp + (e.dx || 0) * 40, vy = Math.sin(a0) * sp, x = e.x, y = e.y, T = dt, bounced = false;
    // fall to the floor; bounce once, low
    const tf = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, e.floorY - e.y))) / g;
    if (T > tf) { x += vx * tf; y = e.floorY; T -= tf; vx *= 0.4; vy = -Math.abs(vy + g * tf) * 0.25; bounced = true; }
    x += vx * T; y += vy * T + 0.5 * g * T * T; if (bounced) y = Math.min(y, e.floorY);
    const spin = hash2(i, e.seed, 3) * 9 + dt * (bounced ? 2 : 14) * (hash2(i, e.seed, 4) - 0.5), L = 3 + Math.round(hash2(i, e.seed, 5) * (e.big ? 7 : 4));
    const fade = 1 - smooth(clamp((dt - e.life * 0.6) / (e.life * 0.4), 0, 1));
    sg2Shard(q, x, y, spin, L, L > 5 ? 1 : 0, fade);
    if (Math.floor(dt * 20 + i) % 7 === 0) sg2Star(q, x, y - 1, 2, fade);
  }
};
// Frost Breath: a river of cold from the mouth to one of them, swung across with the head. Three bands (a white core,
// pale blue, a deep blue edge) under a moving noise, crystals tumbling inside it, thinning at the end
// (v0.89.1, plan 43: it was a straight bar with dots in it.) Now it rolls out as it goes: the edges billow and curl back,
// cold streaks race down the middle, and the front blooms open on whoever it reaches.
FX_KINDS.sg2Breath = function (q, e, u, dt, t) {
  const on = smooth(clamp(dt / 0.25, 0, 1)), off = 1 - smooth(clamp((dt - e.hold) / 0.4, 0, 1)), k = on * off;
  if (k <= 0) return;
  const x0 = e.x0, y0 = e.y0, x1 = e.x1, y1 = e.y1, L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  const reach = (L + 12) * smooth(clamp(dt / 0.35, 0, 1));
  efRiver(q, e, x0, y0, x1, y1, reach, 2 * (0.4 + 0.6 * k), 17 * (0.4 + 0.6 * k), t, [SG2_ICE[0], SG2_ICE[2], SG2_ICE[3], SG2_ICE[4]], e.seed, (1 - off) * 0.55);
  for (let i = 0; i < 5; i++) {
    const d = ((hash2(i, e.seed, 7) + dt * 2.2) % 1) * reach, sp = (hash2(i, e.seed, 8) - 0.5) * (4 + d / L * 34), at = Math.max(0, d - 18);
    efStreak(q, [{ x: x0 + ux * at - uy * sp * at / Math.max(1, d), y: y0 + uy * at + ux * sp * at / Math.max(1, d) }, { x: x0 + ux * d - uy * sp, y: y0 + uy * d + ux * sp }], z => 1.5 * z * k, [SG2_ICE[3], SG2_ICE[0]]);
  }
};
FX_FLOOR.add('sg2Climb');
// Frost climbing one of them: a bed of hoarfrost spreads on the floor round their feet, then crystals grow up their
// legs, held, and break away in glints
FX_KINDS.sg2Climb = function (q, e, u, dt) {
  const g = easeOut(clamp(dt / 0.35, 0, 1)), fade = 1 - smooth(clamp((dt - e.life * 0.6) / (e.life * 0.4), 0, 1));
  // the floor
  for (let i = 0; i < 70; i++) {
    const a = hash2(i, e.seed, 1) * TAU, r = Math.sqrt(hash2(i, e.seed, 2)) * 22 * g;
    sg2Px(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.32, i % 5 ? SG2_ICE[2] : '#ffffff', 0.75 * fade);
  }
  // the crystals up the legs (spikes leaning out, tallest in the middle)
  for (let i = 0; i < 9; i++) {
    const s = (i - 4) / 4, h = (6 + (1 - Math.abs(s)) * 14 * (e.big || 1)) * smooth(clamp((dt - 0.05 - Math.abs(s) * 0.08) / 0.25, 0, 1));
    if (h < 1) continue;
    sg2Shard(q, e.x + s * 9, e.y + 1, -Math.PI / 2 + s * 0.5, Math.round(h), 1, fade);
  }
};
FX_FLOOR.add('sg2Print');
// A hoofprint of frost on the floor: two split crescents, white rim, blue inside, a breath of cold glowing up off it
FX_KINDS.sg2Print = function (q, e, u, dt) {
  const k = smooth(clamp(dt / 0.12, 0, 1)) * (1 - smooth(clamp((dt - e.life * 0.7) / (e.life * 0.3), 0, 1)));
  for (const s of [-1, 1]) for (let a = 0; a < 10; a++) {
    const th = (a / 9) * Math.PI;
    for (const rr of [4, 3, 2]) sg2Px(q, e.x + s * 3 + Math.cos(th) * rr * s, e.y + Math.sin(th) * rr * 0.6 - 1, rr === 4 ? '#ffffff' : rr === 3 ? SG2_ICE[1] : SG2_ICE[3], k);
  }
  sg2Px(q, e.x - 2, e.y, SG2_ICE[3], k); sg2Px(q, e.x + 2, e.y, SG2_ICE[3], k);
  // the cold rising off it
  for (let i = 0; i < 4; i++) { const h = ((dt * 14 + i * 4) % 16); sg2Px(q, e.x + Math.sin(dt * 3 + i) * 2, e.y - h, SG2_ICE[1], k * 0.6 * (1 - h / 16)); }
  if (dt < 0.2) sg2Star(q, e.x, e.y - 1, 5, 1 - dt / 0.2);
  sg2Glow(q, e.x, e.y - 1, 5, 0.25 * k);
};
// A shock ring of frost along the floor (flattened), bright leading edge, crystals left behind it
FX_FLOOR.add('sg2Ring');
FX_KINDS.sg2Ring = function (q, e, u, dt) {
  const r = lerp(e.r0 || 4, e.r1, easeOut(u)), n = Math.ceil(r * 6), w = Math.max(1, Math.round(3 * (1 - u)));
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU; if (u > 0.5 && hash2(i >> 2, e.seed, 3) < (u - 0.5) * 1.8) continue;
    for (let j = 0; j < w; j++) sg2Px(q, e.x + Math.cos(a) * (r - j), e.y + Math.sin(a) * (r - j) * (e.ry || 0.3), j ? SG2_ICE[2] : '#ffffff', 1 - u * 0.6);
    if (i % 9 === 0) sg2Px(q, e.x + Math.cos(a) * r * 0.7, e.y + Math.sin(a) * r * 0.7 * (e.ry || 0.3) - 1, SG2_ICE[1], 1 - u);
  }
};
// A swept arc of frost: the crown's tines leave a fan of ice streaks along the swing, shards flung off its end
// (v0.89.1, plan 43: the streaks were one pixel thin.) One fat crescent, white along its cutting edge, with two lesser
// tines inside it, opening with the swing and thinning from the tail
FX_KINDS.sg2Arc = function (q, e, u, dt) {
  const sw = clamp(dt / 0.09, 0, 1), tail = smooth(clamp((dt - 0.07) / (e.life - 0.07), 0, 1));
  for (let s = 2; s >= 0; s--) {
    const r = e.r - s * 8, pts = [], f0 = Math.min(0.96, tail * 0.95 + s * 0.06), f1 = Math.max(f0 + 0.02, sw * (1 - s * 0.05));
    for (let i = 0; i <= 18; i++) { const th = lerp(e.a0, e.a1, lerp(f0, f1, i / 18)) * D2R; pts.push({ x: e.x + Math.cos(th) * r * e.dir, y: e.y - Math.sin(th) * r * 0.8 }); }
    efStreak(q, pts, k => [5, 2.6, 1.8][s] * Math.pow(Math.sin(clamp(k * 0.85 + 0.03, 0, 1) * Math.PI), 0.8) * (1 - 0.6 * tail), s ? [SG2_ICE[4], SG2_ICE[2]] : [SG2_ICE[4], SG2_ICE[3], SG2_ICE[1], SG2_ICE[0]]);
  }
};
// Antler-strike lines: a burst of thin cold lines out from a point of contact (the hit's shape), fading from the middle
FX_KINDS.sg2Lines = function (q, e, u, dt) {
  const n = Math.round((e.n || 10) * 0.8), k = 1 - u;
  for (let i = 0; i < n; i++) {
    const a = (i + 0.8 * hash2(i, e.seed, 1)) / n * TAU, r0 = 5 + 34 * easeOut(u), r1 = r0 + (10 + 20 * hash2(i, e.seed, 2)) * k + 2, c = Math.cos(a), s2 = Math.sin(a) * 0.85;
    efStreak(q, [{ x: e.x + c * r0, y: e.y + s2 * r0 }, { x: e.x + c * r1, y: e.y + s2 * r1 }], z => 2.4 * k * (1 - z) + 0.3, [SG2_ICE[3], SG2_ICE[0]]);
  }
};
// A cue: a thin ring of frost closing on one of them before their beat (0.9 s), brightening as it nears
FX_FLOOR.add('sg2Cue');
FX_KINDS.sg2Cue = function (q, e, u, dt) {
  const r = lerp(30, 8, smooth(u)), n = Math.ceil(r * 5);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + dt * 2; if (i % 4 === 3) continue; sg2Px(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.3, u > 0.7 ? '#ffffff' : SG2_ICE[2], 0.4 + 0.6 * u); }
};
// A ghost of the herd: a stag of mist at a gallop from (x0) to (x1) through one of them, see-through and pale, mist
// streaming off it; it frays away after it has passed through them
FX_KINDS.sg2Ghost = function (q, e, u, dt) {
  const r = clamp(dt / e.dur, 0, 1), x = lerp(e.x0, e.x1, r), y = e.y;
  const p = Object.assign({}, SG_POSES.run1, { adv: 0, gait: Math.round(Math.abs(x - e.x0) / 28 * 32) / 32, crown: 0, blue: 1, mist: clamp((r - 0.7) / 0.3, 0, 1) * 0.9 });
  const st = e.st || (e.st = {}), key = Object.values(p).map(n => Math.round(n * 4)).join();
  if (st.key !== key) { st.key = key; ART.stag.draw(p, st, { tint: { color: '#c8e0f8', a: 0.35 } }); }
  const a = (0.4 + 0.15 * Math.sin(dt * 20 + e.seed)) * smooth(clamp(dt / 0.25, 0, 1)) * (1 - smooth(clamp((r - 0.82) / 0.18, 0, 1)));
  // two copies a step behind, fainter (the mist it drags)
  sprDraw(q, st, x + 14, y, { alpha: sg2Q(a * 0.3) }); sprDraw(q, st, x + 7, y, { alpha: sg2Q(a * 0.5) }); sprDraw(q, st, x, y, { alpha: sg2Q(a) });
  // its eyes and tines burn cold
  sg2Glow(q, x - 52, y - 64, 4, a * 0.8);
};

// ---------------------------------------------------------------- its sounds
Object.assign(SOUNDS, {
  // a tine growing: a glassy crackle rising to a clear chime
  sg2Grow(S, t) { S.scrape(t, { dur: 0.3, f0: 2000, f1: 6000, q: 6, gain: 0.05, flutter: 40, peak: 0.9 }); S.ring(t + 0.25, { f: 1760, dur: 0.5, gain: 0.05, parts: [1, 2.76, 5.4] }); },
  // a tine snapped: a sharp crack and glass falling
  sg2Snap(S, t) { S.burst(t, { dur: 0.04, f: 4000, q: 2, gain: 0.3 }); S.ring(t, { f: 2400, dur: 0.3, gain: 0.06, parts: [1, 2.3, 4.1] }); for (let i = 0; i < 4; i++) S.ring(t + 0.25 + i * 0.07, { f: 3000 + i * 600, dur: 0.12, gain: 0.03, parts: [1, 2.7] }); },
  // melted: a hiss
  sg2Melt(S, t) { S.burst(t, { dur: 0.5, f: 5000, f1: 2000, type: 'highpass', gain: 0.1 }); },
  // the crown shatters: a great crack of ice and a ringing shower
  sg2Shatter(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.5, gain: 0.3 }); S.burst(t, { dur: 0.1, f: 3000, q: 1.5, gain: 0.35 }); for (let i = 0; i < 9; i++) S.ring(t + 0.1 + i * 0.06, { f: 1800 + ((i * 7) % 9) * 380, dur: 0.25, gain: 0.04, parts: [1, 2.7, 5.1] }); },
  // the cold breath: a long rushing hiss, the cold crackling in it
  sg2Breath(S, t) { S.burst(t, { dur: 1.4, f: 2600, f1: 900, gain: 0.16 }); S.scrape(t, { dur: 1.4, f0: 3000, f1: 5000, q: 5, gain: 0.04, flutter: 60 }); },
  // the herd: a rumble of many hooves, coming from far off
  sg2Herd(S, t) { for (let i = 0; i < 16; i++) S.thump(t + i * 0.09, { f0: 80 + (i % 3) * 10, f1: 40, dur: 0.12, gain: 0.08 + 0.012 * i }); },
  // a ghost passing through: a cold rush of air
  sg2Ghost(S, t) { S.burst(t, { dur: 0.35, f: 400, f1: 3000, gain: 0.14 }); S.ring(t, { f: 660, dur: 0.6, gain: 0.03, parts: [1, 1.5], bend: 0.7 }); },
  // a frost print appearing
  sg2Print(S, t) { S.burst(t, { dur: 0.05, f: 4500, q: 4, gain: 0.08 }); },
});

// ---------------------------------------------------------------- each frame: the crown, the herd's run
const SG2_IDS = new Set(['sg2Rut', 'sg2Kick', 'sg2Breath', 'sg2Sweep', 'sg2Tracks', 'sg2Herd']);
const sg2Tv = (V, u) => V.of(u) || u;
const sg2Tgts = a => { for (const b of a.blows) if (!b.tgt) b.tgt = a.target; };
// where the antlers are now, in stage pixels (for bursts off the crown)
function sg2CrownAt(v) { const e = sgPoints(v.p || SG_POSES.idle), fl = v.flip ? -1 : 1; return { x: v.x + (e.nose ? e.nose.x : -40) * fl + 12 * fl, y: v.y + (e.nose ? e.nose.y : -60) - 18 }; }
{
  const st0 = ART.stag.state;
  ART.stag.state = function (v, p, t, a) {
    if (st0) st0.call(this, v, p, t, a);
    const u = v.u;
    if (!(KITS.stag && KITS.stag.crownRule)) return;
    let c = u.crown || 0;
    const mine = a && a.actor === u && SG2_IDS.has(a.id) ? a : null;
    // the herd: the crown is still on it until it shatters
    if (mine && mine.id === 'sg2Herd' && mine.sg2Herd) c = t < mine.sg2Herd.shatter ? SG2_CROWN_MAX : 0;
    p.crown = u.down ? 0 : c;
    // a breath of light in the crown as it grows
    if (c && !u.down) p.blue = Math.max(p.blue || 0, 0.25 + 0.12 * c + (u.mem.grewAt != null && t - u.mem.grewAt < 0.6 ? 0.5 * (1 - (t - u.mem.grewAt) / 0.6) : 0));
    // grown: frost blooms at the antlers
    if (u.mem.grewAt != null && v.sg2Grew !== u.mem.grewAt) {
      v.sg2Grew = u.mem.grewAt;
      const at = sg2CrownAt(v);
      Fx.kind('sg2Burst', { x: at.x, y: at.y, n: 5, spread: 1.2, floorY: v.y + 2, life: 0.8, t0: t, seed: Math.floor(t * 31) });
      Fx.kind('sg2Star', { x: at.x, y: at.y - 6, t0: t, size: 7, life: 0.24, seed: 3 });
      Sfx.play('sg2Grow');
    }
    // snapped or melted: each one from where it is
    for (const s of u.mem.snaps || []) if (!s.drawn) {
      s.drawn = true;
      const at = sg2CrownAt(v), melt = s.how === 'melt';
      if (melt) { Fx.kind('sgMist', { x: at.x, y: at.y + 6, w: 12, h: 8, n: 5, life: 1.0, grow: 0.12, hold: 0.25, rise: 26, drift: 6, dens: 0.8, t0: t, seed: Math.floor(t * 41) }); Sfx.play('sg2Melt'); }
      else Sfx.play('sg2Snap');
      Fx.kind('sg2Burst', { x: at.x, y: at.y, n: 8 * s.n, floorY: v.y + 2, life: 1.6, dx: v.flip ? -1 : 1, t0: t, seed: Math.floor(t * 53) });
      View.lights.push({ x: at.x, y: at.y, r: 30, col: melt ? [255, 200, 150] : SG2_WHITE, a: 0.25, t0: t, life: 0.15 });
      View.shake = { t0: t, amp: 2 };
    }
    // The Hollow Herd: the real one's run, from home, a gallop, a leap over whoever it marked, and down on them
    if (mine && mine.id === 'sg2Herd' && mine.sg2Herd) {
      const H = mine.sg2Herd, R = H.real, tv = sg2Tv(View, R.tgt), x1 = tv.x + 22, L = R.L, s0 = H.set + 0.3;
      if (t >= s0 && t < L + 0.9) {
        const r = clamp((t - s0) / (L - s0), 0, 1);
        v.x = Math.round(lerp(H.x0, x1, r * r * (2.2 - 1.2 * r)));
        if (t < L) v.y -= Math.round(Math.sin(clamp((t - (L - 0.55)) / 0.55, 0, 1) * Math.PI) * 34);
        if (t >= L) v.x = x1;
      }
      if (t >= L + 0.9 && t < L + 1.6) v.x = x1;
    }
  };
  // its light: the crown glows over the stage, brighter as it grows
  const gl0 = ART.stag.glowOf;
  ART.stag.glowOf = function (v, t, out) {
    if (gl0) gl0.call(this, v, t, out);
    const c = (v.p && v.p.crown) || 0;
    if (c && !v.u.down && (v.p.mist || 0) < 0.4) { const at = sg2CrownAt(v); out.push({ x: at.x, y: at.y, r: 24 + 10 * c, col: SG2_COLD, a: 0.06 + 0.05 * c + 0.03 * Math.sin(t * 3) }); }
  };
}

// (v0.89.1, plan 43) Its own star for a blow landing: a six-armed frost crystal (white core, ice blue arms with side
// barbs), snapping open, then its arms breaking off from the tips and a ring of rime flecks thrown out
FX_KINDS.sg2Star = function (q, e, u, dt) {
  const S = e.size || 8, open = easeOut(clamp(dt / 0.05, 0, 1)), R = S * 1.6 * open * (1 - 0.25 * u), cut = u > 0.4 ? (u - 0.4) / 0.6 : 0;
  const px = (x, y, c, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  if (dt < 0.08) { q.save(); q.globalCompositeOperation = 'lighter'; const g = q.createRadialGradient(e.x, e.y, 1, e.x, e.y, R * 1.8); g.addColorStop(0, `rgba(200,235,255,${0.5 * (1 - dt / 0.08)})`); g.addColorStop(1, 'rgba(200,235,255,0)'); q.fillStyle = g; q.fillRect(e.x - R * 2, e.y - R * 2, R * 4, R * 4); q.restore(); }
  for (let k = 0; k < 6; k++) {
    const an = k / 6 * TAU + 0.26, c = Math.cos(an), s = Math.sin(an), L = R * (k % 2 ? 0.8 : 1) * (1 - cut);
    for (let d = 0; d <= L; d += 0.5) {
      const w = d / Math.max(1, L);
      px(e.x + c * d, e.y + s * d, w < 0.35 && u < 0.5 ? SG2_ICE[0] : w < 0.7 ? SG2_ICE[1] : SG2_ICE[3], 1);
      if (Math.abs(d - L * 0.6) < 0.3 && L > 6) for (const sg of [-1, 1]) { const bn = an + sg * 0.9; for (let j = 1; j <= Math.round(L * 0.25); j++) px(e.x + c * d + Math.cos(bn) * j, e.y + s * d + Math.sin(bn) * j, SG2_ICE[2], 1); }
    }
  }
  for (let i = 0; i < 10; i++) { const an = hash2(i, 1, e.seed) * TAU, d = R * (0.6 + 1.4 * u) + 3 * hash2(i, 2, e.seed); if (u > 0.15) px(e.x + Math.cos(an) * d, e.y + Math.sin(an) * d + 10 * u * u, i % 3 ? SG2_ICE[2] : SG2_ICE[0], 1 - u); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- effects timed to its moves
const SG2_FX = {};
// the shared parts of a blow landing with the stag's whole weight: a white flash, cold light, the burst of thin lines,
// ice off the crown, a ring of frost along the floor, dust, the shake
function sg2Impact(V, a, b, x, y, o = {}) {
  const k = o.k || 1;
  Fx.kind('sg2Star', { x, y, t0: b.L, size: Math.round(8 + 6 * k), life: 0.3, seed: Math.floor(b.L * 29) });          // (v0.89.1, plan 43: its own frost star, not the shared gold one, which means a clean hit)
  Fx.kind('sg2Lines', { x, y, n: Math.round(8 + 6 * k), t0: b.L, life: 0.3, seed: Math.floor(b.L * 37) });
  Fx.sparks({ x, y, dx: o.dx || -1, dy: -0.5, n: Math.round(10 * k), speed: 170, t0: b.L, tones: [SG2_ICE[0], SG2_ICE[1], SG2_ICE[3]] });
  Fx.kind('sg2Burst', { x, y, n: Math.round(4 + 4 * k), floorY: (o.floor || y + 26), life: 1.1, dx: o.dx || -1, t0: b.L, seed: Math.floor(b.L * 43) });
  Fx.kind('sg2Ring', { x, y: o.floor || y + 26, r1: 26 + 18 * k, ry: 0.3, t0: b.L, life: 0.5, seed: Math.floor(b.L * 47) });
  V.lights.push({ x, y, r: 50 + 30 * k, col: SG2_COLD, a: 0.16 + 0.08 * k, t0: b.L, life: 0.2 });     // (a low cold light: the full white one hid the whole hit)
  Fx.dust({ x, y: o.floor || y + 26, dir: o.dx || -1, n: Math.round(4 + 4 * k), t0: b.L });
  V.shake = { t0: b.L, amp: 2 + 3 * k, dir: o.dx || -1 };
}
// (2026-12-22) Rut Charge: whoever takes it goes up on the antlers, rides them a stride, and is flung up over its back; they come down where they stood
// as it turns away. Blocked, they keep their feet.
const SG2_RIDE = { on: 0.12, lift: 0.24, let: 0.64, down: 1.3 };
ART.stag.carryOf = function (v, t, a) {
  if (a.id !== 'sg2Rut' || !a.blows.length) return null;
  const b = a.blows[0], s = t - b.L, R = SG2_RIDE; if (s < R.on || s > R.down || v.u !== (b.struckU || b.tgt || a.target) || !b.grade || b.grade === 'clean' || b.grade === 'good' || (v.u.down && !v.sg2Up)) return null;
  const av = View.of(a.actor); if (!av) return null; v.sg2Up = true;
  const crown = () => { const e = sgPoints(av.p), fl = av.flip ? -1 : 1; return { x: av.x + (e.crown.x + 14) * fl - v.u.x, y: av.y + e.crown.y + 34 - v.u.y }; };
  if (s < R.let) { const c = crown(), k = smooth(clamp((s - R.on) / R.lift, 0, 1)); v.sg2Let = c; return { x: Math.round(c.x * k), y: Math.round(Math.min(0, c.y) * k) }; }
  const c = v.sg2Let || { x: 0, y: -60 }, k = (s - R.let) / (R.down - R.let); return { x: Math.round(c.x * (1 - k) + 34 * Math.sin(k * Math.PI) * -View.dirOf(a.actor)), y: Math.round(Math.min(0, c.y) * (1 - k * k) - 150 * k * (1 - k)) };
};
const sg2Mist = (due, key, at, o) => { if (due(key, at)) Fx.kind('sgMist', Object.assign({ t0: at, seed: (Math.round(at * 31) + key.length * 7) | 0 }, o)); };
// a cue for each of them before their beat (0.9 s), for the party-wide moves
function sg2Cues(V, a, due, filter) {
  for (const b of a.blows) if (b.tgt && (!filter || filter(b))) { const tv = sg2Tv(V, b.tgt); if (due('cue' + b.L.toFixed(2), b.L - 0.9)) Fx.kind('sg2Cue', { x: tv.x, y: b.tgt.y + 1, t0: b.L - 0.9, life: 0.9 }); }
}

SG2_FX.sg2Rut = function (V, a, t, due) {
  const av = sg2Tv(V, a.actor), t0 = a.t0, b = a.blows[0], tv = sg2Tv(V, b.tgt), hy = tv.art.hitY || 22;
  // the snorts and scrapes; frost smoking off the hoof
  for (const [i, at] of [[0, 0.65], [1, 0.98]]) if (due('scr' + i, t0 + at)) { Sfx.play('sgScrape', t0 + at - t); Fx.dust({ x: av.x + 8, y: a.actor.y, dir: 1, n: 4, t0: t0 + at }); Fx.kind('sg2Climb', { x: av.x - 14, y: a.actor.y + 1, life: 1.6, big: 0.4, t0: t0 + at, seed: 3 + i }); }
  // set: the crown lit, cold gathering at the tips
  if (due('set', t0 + 1.25)) { Sfx.play('sgSnort', t0 + 1.25 - t); Sfx.play('sg2Grow', t0 + 1.3 - t); V.lights.push({ x: av.x - 40, y: a.actor.y - 60, r: 60, col: SG2_COLD, a: 0.35, t0: t0 + 1.25, life: 0.7, grow: true }); }
  // the spring: dust thrown back, a frost ring under its haunches
  if (due('spr', b.L - 0.55)) { Sfx.play('sgHoof', b.L - 0.55 - t); Fx.dust({ x: av.x + 14, y: a.actor.y, dir: 1, n: 8, t0: b.L - 0.55 }); Fx.kind('sg2Ring', { x: av.x + 10, y: a.actor.y + 1, r1: 30, t0: b.L - 0.55, life: 0.45, seed: 5 }); }
  // the gallop: a frost print under each stride
  for (let i = 0; i < 5; i++) { const at = b.L - 0.45 + i * 0.09; if (due('pr' + i, at)) { const x = lerp(av.x, tv.x + 40, (i + 1) / 6); Fx.kind('sg2Print', { x, y: a.actor.y + 2, life: 2.2, t0: at }); Sfx.play('sgHoof', at - t); } }
  // the hook: the crown into them, the frost arc thrown up as the head lifts
  if (due('hook', b.L)) { sg2Impact(V, a, b, tv.x + 2, tv.y - hy, { k: 1.4, floor: tv.y + 1 }); Sfx.play('sgRam', b.L - t); Sfx.play('sg2Snap', b.L + 0.02 - t); }
  if (due('arc', b.L + 0.08)) Fx.kind('sg2Arc', { x: tv.x + 18, y: tv.y - 20, r: 40, a0: -40, a1: 110, dir: -1, t0: b.L + 0.08, life: 0.4 });
  // the fling: frost off the tines in a spray over its back, mist trailing
  if (due('fl', b.L + 0.7)) { Fx.kind('sg2Burst', { x: tv.x + 30, y: tv.y - 60, n: 10, spread: 1.6, dx: 1, floorY: tv.y + 2, life: 1.3, t0: b.L + 0.7, seed: 9 }); Sfx.play('sgBellow', b.L + 0.7 - t); }
  if (due('dn', b.L + SG2_RIDE.down) && b.grade && b.grade !== 'clean' && b.grade !== 'good') { for (const s of [1, -1]) Fx.dust({ x: tv.x + s * 6, y: tv.u.y, dir: s, n: 7, t0: b.L + SG2_RIDE.down }); Sfx.play('thud', b.L + SG2_RIDE.down - t); V.shake = { t0: b.L + SG2_RIDE.down, amp: 2.4, dir: 1 }; }
  sg2Mist(due, 'flM', b.L + 0.75, { x: tv.x + 40, y: tv.y + 1, w: 24, h: 10, n: 6, life: 1.4, grow: 0.2, hold: 0.3, rise: 5, drift: 10, dens: 0.7 });
};
SG2_FX.sg2Kick = function (V, a, t, due) {
  const av = sg2Tv(V, a.actor), t0 = a.t0, b = a.blows[0], tv = sg2Tv(V, b.tgt), hy = tv.art.hitY || 22;
  for (const [i, at] of [[0, 0.3], [1, 0.6], [2, 0.95], [3, 1.3]]) if (due('w' + i, t0 + at)) { Sfx.play('sgHoof', t0 + at - t); Fx.kind('sg2Print', { x: lerp(a.actor.x - 30, tv.x - 40, i / 3), y: a.actor.y + 2, life: 2.0, t0: t0 + at }); }
  // the look back over its shoulder: its eye glints (the first warning)
  if (due('eye', t0 + 1.75)) { const e = sgPoints(SG_POSES.kpLook); Fx.kind('sg2Star', { x: av.x - (e.nose ? e.nose.x : -40) + 4, y: av.y + (e.nose ? e.nose.y : -60) - 4, t0: t0 + 1.75, size: 4, life: 0.25, seed: 5 }); }
  // the hips swing: frost bursts off its haunches, its tail flag goes up, and a snort (the tell)
  if (due('hips', b.L - 0.5)) { Sfx.play('sgSnort', b.L - 0.5 - t); Fx.kind('sg2Burst', { x: av.x + 18, y: a.actor.y - 40, n: 6, spread: 1.4, dx: 1, floorY: a.actor.y + 2, life: 0.8, t0: b.L - 0.5, seed: 13 }); V.lights.push({ x: av.x + 20, y: a.actor.y - 40, r: 40, col: SG2_COLD, a: 0.35, t0: b.L - 0.5, life: 0.4 }); }
  // the plant: the forehooves crack the floor
  if (due('pl', b.L - 0.16)) { Sfx.play('sgStamp2', b.L - 0.16 - t); Fx.kind('sgFrost', { x0: av.x - 18, x1: av.x - 50, y: a.actor.y + 2, dur: 0.12, life: 1.8, fan: 5, t0: b.L - 0.16, seed: 19 }); Fx.dust({ x: av.x - 18, y: a.actor.y, dir: -1, n: 6, t0: b.L - 0.16 }); }
  // the kick: two hooves at once, two stars, the lines thrown back toward the party
  if (due('k', b.L)) { sg2Impact(V, a, b, tv.x + 2, tv.y - hy + 8, { k: 1.2, dx: -1, floor: tv.y + 1 }); Fx.kind('sg2Star', { x: tv.x + 6, y: tv.y - hy - 2, t0: b.L + 0.03, size: 9, life: 0.26, seed: 7 }); Sfx.play('sgHoofCrack', b.L - t, 1); }
  sg2Mist(due, 'kM', b.L + 0.05, { x: tv.x + 8, y: tv.y + 1, w: 20, h: 9, n: 5, life: 1.1, grow: 0.15, hold: 0.3, rise: 6, drift: -12, dens: 0.6 });
};
SG2_FX.sg2Breath = function (V, a, t, due) {
  const av = sg2Tv(V, a.actor), t0 = a.t0;
  sg2Cues(V, a, due);
  // the breath drawn in: cold light filling the crown, mist pulled in toward its mouth
  if (due('in', t0 + 0.4)) { Sfx.play('sgSnort', t0 + 0.4 - t); V.lights.push({ x: av.x - 40, y: a.actor.y - 80, r: 70, col: SG2_COLD, a: 0.4, t0: t0 + 0.4, life: 1.4, grow: true }); }
  for (let i = 0; i < 4; i++) sg2Mist(due, 'pull' + i, t0 + 0.5 + i * 0.25, { x: av.x - 90 + i * 12, y: a.actor.y - 50 - i * 6, w: 8, h: 5, n: 3, life: 0.6, grow: 0.1, hold: 0.2, rise: -10, drift: 60, dens: 0.6 });
  if (due('out', t0 + 1.85)) Sfx.play('sg2Breath', t0 + 1.85 - t);
  // one river of breath at each of them in turn, the floor freezing round them, crystals up their legs
  a.blows.forEach((b, i) => {
    if (b.def.sg2Frost == null) return;
    const tv = sg2Tv(V, b.tgt), e = sgPoints(SG_POSES.brSwing1), mx = av.x + (e.nose ? e.nose.x : -46) - 4, my = a.actor.y + (e.nose ? e.nose.y : -40) + 2;
    if (due('br' + i, b.L - 0.32)) Fx.kind('sg2Breath', { x0: mx, y0: my, x1: tv.x + 4, y1: tv.y - 10, hold: 0.42, life: 0.85, t0: b.L - 0.32, seed: 70 + i });
    if (due('cl' + i, b.L)) { Fx.kind('sg2Climb', { x: tv.x, y: b.tgt.y + 1, life: 1.6, t0: b.L, seed: 80 + i }); Fx.sparks({ x: tv.x, y: tv.y - 14, dx: -1, dy: -0.6, n: 8, speed: 120, t0: b.L, tones: [SG2_ICE[0], SG2_ICE[1], SG2_ICE[3]] }); V.lights.push({ x: tv.x, y: tv.y - 10, r: 46, col: SG2_COLD, a: 0.4, t0: b.L, life: 0.3 }); Sfx.play('sgIceUp', b.L - t); }
    sg2Mist(due, 'brM' + i, b.L + 0.1, { x: tv.x, y: b.tgt.y + 1, w: 16, h: 7, n: 4, life: 1.2, grow: 0.2, hold: 0.3, rise: 4, drift: -6, dens: 0.6 });
  });
};
SG2_FX.sg2Sweep = function (V, a, t, due) {
  const av = sg2Tv(V, a.actor), t0 = a.t0;
  sg2Cues(V, a, due);
  if (due('low', t0 + 1.05)) { Sfx.play('sgSnort', t0 + 1.05 - t); V.lights.push({ x: av.x - 40, y: a.actor.y - 30, r: 60, col: SG2_COLD, a: 0.3, t0: t0 + 1.05, life: 0.6, grow: true }); }
  a.blows.forEach((b, i) => {
    if (b.def.sg2Arc == null) return;
    const tv = sg2Tv(V, b.tgt), hy = tv.art.hitY || 22, sd = i % 2 ? 1 : -1;
    // the swing's arc, from the crown to them
    if (due('arc' + i, b.L - 0.06)) { Fx.kind('sg2Arc', { x: tv.x + 30, y: tv.y - 20, r: 42, a0: sd > 0 ? 100 : 250, a1: sd > 0 ? 250 : 100, dir: 1, t0: b.L - 0.06, life: 0.36 }); Sfx.play('fbWhoosh', b.L - 0.06 - t); }
    if (due('h' + i, b.L)) { sg2Impact(V, a, b, tv.x + 2, tv.y - hy, { k: 0.8, floor: b.tgt.y + 1 }); Sfx.play('sgClack', b.L - t, i % 2); }
  });
  // the tines scrape the floor at the bottom of each swing
  for (let i = 0; i < 4; i++) { const b = a.blows[i]; if (b && due('sc' + i, b.L - 0.03)) Fx.kind('sgFrost', { x0: av.x - 50, x1: av.x - 80, y: a.actor.y + 3, dur: 0.1, life: 1.4, fan: 3, t0: b.L - 0.03, seed: 90 + i }); }
};
SG2_FX.sg2Tracks = function (V, a, t, due) {
  const av = sg2Tv(V, a.actor), t0 = a.t0, b = a.blows[0], tv = sg2Tv(V, b.tgt), hy = tv.art.hitY || 22, T = a.sg2Tracks;
  if (due('bow', t0 + 0.3)) { Sfx.play('sgMist', t0 + 0.3 - t); Sfx.play('sgSnort', t0 + 0.25 - t); }
  if (due('m0', t0 + 0.26)) sgShroud(a.actor.x - 8, a.actor.y, t0 + 0.26, { seed: 3, drift: -3 });
  // the dark: the stage dims (cineDark), and the tracks come one by one, from far off to them
  if (T) T.at.forEach((at, i) => {
    const x = lerp(T.x0, T.x1, i / (T.n - 1)), y = T.y + (i % 2 ? 4 : -3);
    if (due('p' + i, at)) { Fx.kind('sg2Print', { x, y, life: 2.6 - i * 0.15, t0: at }); Sfx.play('sg2Print', at - t); Sfx.play('sgHoof', at - t); V.lights.push({ x, y, r: 30, col: SG2_COLD, a: 0.4, t0: at, life: 1.2 }); }
  });
  // out of the mist, at a gallop: a wall of mist torn open where it bursts out
  if (T && due('out', T.out)) { sgShroud(sg2Tv(V, a.actor).x + 4, a.actor.y, T.out - 0.2, { seed: 11, drift: -6, life: 1.2 }); Sfx.play('sgBellow', T.out - t); Sfx.play('sg2Ghost', T.out - t); }
  if (due('h', b.L)) { sg2Impact(V, a, b, tv.x + 2, tv.y - hy, { k: 1.5, floor: tv.y + 1 }); Sfx.play('sgRam', b.L - t); }
  sg2Mist(due, 'hM', b.L + 0.05, { x: tv.x + 16, y: tv.y + 1, w: 28, h: 12, n: 7, life: 1.4, grow: 0.15, hold: 0.25, rise: 5, drift: 10, dens: 0.8 });
};
SG2_FX.sg2Herd = function (V, a, t, due) {
  const av = sg2Tv(V, a.actor), t0 = a.t0, H = a.sg2Herd; if (!H) return;
  sg2Cues(V, a, due, b => b.def.sg2Ghost != null);
  // the rear: the crown flares, every tine lit
  if (due('rear', H.rear)) { Sfx.play('sgBellow', H.rear - t); V.lights.push({ x: av.x - 30, y: a.actor.y - 110, r: 90, col: SG2_COLD, a: 0.5, t0: H.rear, life: 0.9, grow: true }); }
  // the shatter: a blinding white, the crown bursts into a storm of ice; the mist rolls in over the whole floor
  if (due('sh', H.shatter)) {
    const at = sg2CrownAt(av);
    Sfx.play('sg2Shatter', H.shatter - t);
    Fx.kind('sg2Burst', { x: at.x, y: at.y, n: 40, big: true, spread: 3.4, floorY: a.actor.y + 2, life: 2.0, t0: H.shatter, seed: 101 });
    Fx.kind('sg2Lines', { x: at.x, y: at.y, n: 22, t0: H.shatter, life: 0.5, seed: 103 });
    V.lights.push({ x: at.x, y: at.y, r: 200, col: SG2_WHITE, a: 0.45, t0: H.shatter, life: 0.3 });
    V.shake = { t0: H.shatter, amp: 6, len: 0.5 };
  }
  for (let i = 0; i < 6; i++) sg2Mist(due, 'fog' + i, H.shatter + 0.1 + i * 0.08, { x: 120 + i * 70, y: FIGHT_Y + 2, w: 46, h: 16, n: 8, life: 4.2, grow: 0.5, hold: 0.6, rise: 2, drift: -4, dens: 0.55 });
  if (due('rum', H.shatter + 0.4)) Sfx.play('sg2Herd', H.shatter + 0.4 - t);
  // the ghosts: one at each of them, out of the mist from the right, through them and on, mist streaming behind
  for (const b of H.ghosts) {
    const i = b.def.sg2Ghost, tv = sg2Tv(V, b.tgt), hy = tv.art.hitY || 22, dur = 1.5, from = AW + 60, to = -80;
    const r = (from - (tv.x + 30)) / (from - to), st = b.L - dur * r;
    if (due('g' + i, st)) Fx.kind('sg2Ghost', { x0: from, x1: to, y: b.tgt.y, dur, t0: st, life: dur, seed: 110 + i });
    for (let k = 0; k < 5; k++) { const at = st + dur * (k / 5); sg2Mist(due, 'gm' + i + '_' + k, at, { x: lerp(from, to, k / 5) + 30, y: b.tgt.y + 1, w: 14, h: 18, n: 4, life: 0.9, grow: 0.1, hold: 0.2, rise: 10, drift: -40, dens: 0.55 }); }
    if (due('gh' + i, b.L)) { sg2Impact(V, a, b, tv.x + 2, tv.y - hy, { k: 0.8, floor: b.tgt.y + 1 }); Sfx.play('sg2Ghost', b.L - 0.05 - t); }
  }
  // the real one: the crown gone, it sets, gallops through the mist, leaps, and comes down on them
  const R = H.real, rv = sg2Tv(V, R.tgt), hy = rv.art.hitY || 22;
  if (due('set', H.set)) { Sfx.play('sgSnort', H.set - t); V.lights.push({ x: av.x - 20, y: a.actor.y - 40, r: 60, col: SG2_COLD, a: 0.4, t0: H.set, life: 0.5, grow: true }); }
  for (let k = 0; k < 6; k++) { const at = H.set + 0.35 + k * 0.1; if (due('rp' + k, at)) { Fx.kind('sg2Print', { x: lerp(H.x0, rv.x + 40, k / 6), y: a.actor.y + 2, life: 2.4, t0: at }); Sfx.play('sgHoof', at - t); } }
  if (due('leap', R.L - 0.55)) { Sfx.play('sgBellow', R.L - 0.55 - t); Fx.kind('sg2Ring', { x: rv.x + 50, y: rv.y + 1, r1: 34, t0: R.L - 0.55, life: 0.5, seed: 121 }); }
  if (due('real', R.L)) {
    sg2Impact(V, a, R, rv.x + 2, rv.y - hy, { k: 2, floor: rv.y + 1 });
    Sfx.play('sgStamp', R.L - t); Sfx.play('sg2Shatter', R.L + 0.02 - t);
    V.shake = { t0: R.L, amp: 8, len: 0.6 };
    Fx.kind('sgIce', { x: rv.x + 2, y: rv.y + 3, w: 22, n: 9, big: 2.4, life: 1.6, spread: 0.05, t0: R.L + 0.04, seed: 131 });
  }
  if (due('cr', R.L + 0.07)) for (const [s, x1] of [[133, rv.x - 70], [137, rv.x + 70]]) Fx.kind('sgFrost', { x0: rv.x + 2, x1, y: rv.y + 2, dur: 0.2, life: 2.6, fan: 8, t0: R.L + 0.07, seed: s });
  sg2Mist(due, 'rM', R.L + 0.1, { x: rv.x + 10, y: rv.y + 1, w: 50, h: 18, n: 9, life: 1.8, grow: 0.2, hold: 0.3, rise: 6, drift: 0, dens: 0.8 });
};
{
  const af0 = ART.stag.actFx;
  ART.stag.actFx = function (V, a, t, due, dir) {
    if (SG2_FX[a.id]) { sg2Tgts(a); return SG2_FX[a.id](V, a, t, due, dir); }
    return af0 ? af0.call(this, V, a, t, due, dir) : undefined;
  };
  // set pieces: in close as it rears and the crown shatters; in on the real one coming down; the dark round them
  const cc0 = ART.stag.cineCam;
  ART.stag.cineCam = function (V, a, t, c) {
    if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return cc0 ? cc0.call(this, V, a, t, c) : null;
    const sv = V.of(a.actor);
    if (a.id === 'sg2Herd' && a.sg2Herd && sv) {
      const H = a.sg2Herd, k1 = smooth(clamp((t - a.t0 - 0.3) / 0.8, 0, 1)) * (1 - smooth(clamp((t - H.shatter - 0.2) / 0.5, 0, 1)));
      if (k1 > 0) return { x: lerp(c.x, sv.x - 30, k1), y: lerp(c.y, a.actor.y - 70, k1), z: lerp(c.z, 2.0, k1) };
      const R = H.real, rv = V.of(R.tgt), k2 = smooth(clamp((t - (R.L - 0.6)) / 0.4, 0, 1)) * (1 - smooth(clamp((t - R.L - 0.4) / 0.6, 0, 1)));
      if (k2 > 0 && rv) return { x: lerp(c.x, rv.x + 20, k2), y: lerp(c.y, rv.y - 40, k2), z: lerp(c.z, 1.7, k2) };
    }
    if (a.id === 'sg2Tracks' && a.sg2Tracks && sv) {
      const T = a.sg2Tracks, k = smooth(clamp((t - T.at[0] + 0.3) / 0.5, 0, 1)) * (1 - smooth(clamp((t - T.out - 0.6) / 0.5, 0, 1)));
      if (k > 0) return { x: lerp(c.x, (T.x0 + T.x1) / 2, k), y: lerp(c.y, T.y - 30, k), z: lerp(c.z, 1.3, k) };
    }
    return cc0 ? cc0.call(this, V, a, t, c) : null;
  };
  const cd0 = ART.stag.cineDark;
  ART.stag.cineDark = function (V, a, t) {
    if (a.id === 'sg2Herd' && a.sg2Herd) { const H = a.sg2Herd; return 0.55 * smooth(clamp((t - a.t0 - 0.4) / 0.8, 0, 1)) * (1 - smooth(clamp((t - H.real.L - 0.6) / 0.8, 0, 1))); }
    if (a.id === 'sg2Tracks' && a.sg2Tracks) { const T = a.sg2Tracks; return 0.45 * smooth(clamp((t - T.at[0] + 0.4) / 0.4, 0, 1)) * (1 - smooth(clamp((t - T.out - 0.3) / 0.5, 0, 1))); }
    if (a.id === 'sg2Breath') return 0.25 * smooth(clamp((t - a.t0 - 0.5) / 0.6, 0, 1)) * (1 - smooth(clamp((t - a.blows[a.blows.length - 1].L - 0.3) / 0.5, 0, 1)));
    return cd0 ? cd0.call(this, V, a, t) : 0;
  };
  // where its blows land: on whoever each blow is for
  const ca0 = View.contactAt;
  View.contactAt = function (a) {
    if (a && a.move && a.move.who === 'stag' && SG2_IDS.has(a.id)) { const b = a.blows[a.bi] || a.blows[a.blows.length - 1], u = b && b.tgt || a.target, A = this.artOf(u); return { x: u.x + 4, y: u.y - (A.hitY || 25) }; }
    return ca0.call(this, a);
  };
  // (no afterimages on the herd's run: it's carried on a path of its own)
  let gh = ART.stag.ghosts;
  Object.defineProperty(ART.stag, 'ghosts', { configurable: true, get() { const A = View.F && View.F.act; return !(A && A.id === 'sg2Herd') && gh; }, set(x) { gh = x; } });
}
