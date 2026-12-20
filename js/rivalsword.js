'use strict';
// THE RIVAL'S SWORD (plan 52, scene 6; 2026-12-19). What he gives Ash after the third duel: his own broad gold sword, as a weapon to equip.
// (It was going to be a second sword in Ash's left hand. The user: "it feels tacked on, maybe just give him the sword as an equip? not as a
// dual sword". That work is in docs/shelved/two-swords.)
//   Its look     broad and straight, white-gold light down the middle with Ash's red beside it, a gold guard with curled ends round a gold boss, a red-brown grip
//   Its fire     two embers in one sword: Ash's fire, ember red, with the rival's gold lightning running through it
//   What it does every press of an attack perfect: it throws the rival's crescent of light through every enemy, with Ash's fire behind it (25% of the attack's damage)
// Given by js/rival3-story.js when duel 3 is won. Never found, bought or made. Loads after weapons-nobody-fx.js.
Object.assign(FIGHT_MODS, { rivalWave: 0 });
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.rivalSword = NEW_WEAPONS.rivalSword = { name: "The Rival's Sword", slot: 'weapon', rar: 4, relic: true, own: 'THE RIVAL', stat: { str: 32, spd: 2 },
    fx: { rivalWave: 0.25 }, text: 'Land every press of an attack perfectly and the sword throws a wave of fire and lightning through every enemy, for 25% of the damage the attack did.',
    fx5: { rivalWave: 0.4 }, text5: 'Land every press of an attack perfectly and the sword throws a wave of fire and lightning through every enemy, for 40% of the damage the attack did.', embers: 200 };
  ITEMS.relic_rivalSword = { name: "Relic: The Rival's Sword", rar: 4, kind: 'relic', gear: 'rivalSword' };
}
const rsWorn = () => typeof Looks !== 'undefined' && Looks.id('hero') === 'rivalSword';

// ---------------------------------------------------------------- the look
// Closed it is one broad gold blade with a lit seam. When he attacks (rsOpen, 0 to 1) it opens down the seam into two, the back one shorter, with
// both fires in the gap; the guard's arms swing up round it. The blade gc/hunter.js draws is only a thin spine: these two halves are drawn over it.
let rsOpen = 0;
if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.rivalSword = { blade: { half: [[0, 0.5], [0.5, 0.5], [0.95, 0.4], [1, 0.1]], core: [0.04, 0.86] },
  steel: ['#7a4a10', '#c88a28', '#f4cc68', '#fff6d8'], guard: ['#5a3408', '#b8842a', '#e8bc58'], grip: '#863224', soul: ['#e0902a', '#ffd45a', '#ffffff'], glow: '#ffd45a', x: ['rvGuard'] };
if (typeof Looks !== 'undefined') { const key0 = Looks.key; Looks.key = function (kind) { const k = key0.call(this, kind); return k === 'rivalSword' && kind === 'hero' ? k + Math.round(rsOpen * 5) : k; }; }          // (his sprite is drawn again as it opens)
if (typeof lookSwordX === 'function') {
  const sx = lookSwordX;
  lookSwordX = function (H, T, P) {
    sx(H, T, P); if (!P.lookX || !P.lookX.includes('rvGuard')) return;
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return;
    const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), G = P.rsG = P.rsG || Looks.ramp(['#5a3408', '#b8842a', '#e8bc58', '#ffe9a8']), S = P.rsS = P.rsS || Looks.ramp(['#7a4a10', '#d8982c', '#f8d470', '#fffbe8']), B = L - 1.8, q = k => 1.8 + B * k;
    const o = Math.round(rsOpen * 5) / 5, g = 0.4 + 1.9 * o, lit = -uy * -0.6 + ux * -0.8 > 0 ? 1 : -1;
    // the fire between them
    prPart(); prPoly([at(q(0.02), -g), at(q(0.9), -g * 0.8), at(q(1.02)), at(q(0.9), g * 0.8), at(q(0.02), g)], P.rsF = P.rsF || Looks.ramp(['#b01c14', '#ff5a24', '#ffb040', '#ffffff']), 0);
    for (const [a, b, c] of [[0.03, 0.45, '#ffffff'], [0.45, 0.75, '#fff0b8'], [0.75, 0.97, '#ffd45a']]) prLine(at(q(a)), at(q(b)), PK(c));
    // the two halves: a barb by the guard, straight, then cut off at a slant toward the seam. sd: the longer one is the front edge
    for (const sd of [-1, 1]) {
      const e = sd > 0 ? 1.1 : 0.9, w = k => sd * (g + k);
      prPart(); prPoly([at(q(0.02), w(0)), at(q(0.04), w(2.1)), at(q(0.11), w(3.1)), at(q(0.2), w(1.9)), at(q(e - 0.24), w(2.2)), at(q(e), w(0.1)), at(q(e - 0.14), w(0))], S, 0);
      prLine(at(q(0.2), w(1.6)), at(q(e - 0.24), w(1.9)), sd === lit ? S.h : S.d, true); prLine(at(q(e - 0.24), w(1.9)), at(q(e), w(0.1)), sd === lit ? S.h : S.l, true); prDot(at(q(0.11), w(2.8)), S.h);
    }
    // the guard's arms, curled toward the blade at the ends, up round it as it opens; the boss; a gold pommel
    for (const s of [-1, 1]) { const r = o * 2; prPart(); prCap(at(1.4, s * 1.5), at(1.7 + r, s * (4.6 + o)), 1, 0.8, G); prCap(at(1.7 + r, s * (4.6 + o)), at(4.2 + r * 1.4, s * (5.2 + o * 0.6)), 0.7, 0.4, G); prDot(at(4.4 + r * 1.4, s * (5 + o * 0.6)), G.h); prDot(at(0.6, s * 4.8), G.d); }
    prPart(); prEll(at(1.4), 1.7, 1.7, G); prDot(at(1.4), PK(o > 0.5 ? '#ff5a24' : '#fff8e0'));
    prPart(); prEll(at(-3.8), 1.1, 1.1, G); prDot(at(-4.1), G.h);
  };
}

// ---------------------------------------------------------------- the rule (runs in node too)
if (typeof sigAfter === 'function' && typeof nobAllClean === 'function') {
  const after0 = sigAfter;
  sigAfter = function (F, a, b, c) {
    after0(F, a, b, c); if (!c.attacking || b.i !== a.blows.length - 1 || a.rsDone || a.partner || a.counter || c.evaded || c.beat) return;
    const u = a.actor, k = modsOf(F, u).rivalWave; if (!k || u.side !== 'hero' || !nobAllClean(a)) return;
    const n = a.blows.reduce((s, q) => s + (q !== b && q.dmg > 0 ? q.dmg : 0), 0) + Math.max(0, c.dmg || 0), L = F.living('enemy').filter(e => !e.off); if (n <= 0 || !L.length) return;
    a.rsDone = true; L.sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x));
    F.sigQ.push({ id: 'rivalWave', act: a, blow: b, from: u, unit: L[0], hits: L.map(e => Object.assign({ unit: e }, sigHit(F, e, n * k))) });
  };
}

// ---------------------------------------------------------------- what is seen
// (the user: "it should have the same electricity but mixed with fire to show their two embers combining") Ash's fire, ember red, with the
// rival's own lightning through it: his white-gold bolts (js/foes/rival.js RV_EL, js/foes/ram.js trBoltDraw), and the same light on the blade.
const RS_SMEAR = ['#ffffff', '#ffd45a', '#f0482a', '#6e1424'];          // (js/hero-gc.js: the smear of a fast swing)
let rsPal = null;
// his fire while he holds it, redder than it was so the gold stands apart from it (js/skillfx.js flamePath, drawHeat)
const rsRed = () => (rsPal = rsPal || blazePal([[0.9, '#ffe2b8', 1], [0.76, '#ffa868', 1], [0.6, '#ff6e38', 1], [0.44, '#ec3c22', 1], [0.3, '#d02c1c', 0.95], [0.18, '#8e1418', 0.8], [0.1, '#420810', 0.45]]));          // Ash's fire while he holds it: a redder red
const rsFire = () => (rsWorn() ? rsRed() : undefined);
if (typeof View !== 'undefined' && typeof SigFx !== 'undefined') {
  const GT = ['#ffffff', '#fff2c0', '#f0c860', '#b8862a'], FT = ['#fff0c8', '#ffb060', '#f0482a', '#8e1418'];
  const bolt = (q, A, B, seed, lv, thin, floorY) => trBoltDraw(q, A[0], A[1], B[0], B[1], seed, lv, thin ? 1 : 0, { thin, forks: 0.35, floorY, pal: RV_EL });
  // lightning laced through a cut's sheet of fire (e.pts: the path of the blade, [hilt x, y, tip x, y] a step): it chases the blade round, then
  // keeps jumping about in what still burns, less and less
  FX_KINDS.rsLace = function (q, e, u, dt) {
    const P = e.pts, N = P.length - 1, T = e.t1 + e.t2, head = dt < e.t1 ? Math.pow(clamp(dt / e.t1, 0, 1), e.accelerate ? 2 : 1) * e.k : lerp(e.k, 1, clamp((dt - e.t1) / e.t2, 0, 1)), late = clamp((dt - T) / (e.life - T), 0, 1), tq = Math.floor(dt * 30), tail = Math.max(0, head - 0.75) + (1 - Math.max(0, head - 0.75)) * late * 0.8;
    if (N < 1 || head <= tail) return;
    const at = (s, v) => { const f = clamp(s, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), k = f - i, A = P[i], B = P[i + 1]; return [lerp(lerp(A[0], B[0], k), lerp(A[2], B[2], k), v), lerp(lerp(A[1], B[1], k), lerp(A[3], B[3], k), v)]; };
    // one long channel along the arc, in short legs so that it bends with it
    if (late < 0.45 && tq % 5 !== 3) { const n = 5; let a = at(tail, 0.72); for (let i = 1; i <= n; i++) { const b = at(lerp(tail, head, i / n), 0.72 + (i < n ? (hash2(i, tq >> 1, e.seed) - 0.5) * 0.3 : 0.1)); bolt(q, a, b, e.seed * 5 + i * 9 + (tq >> 1), late < 0.2 ? 3 : 2, i % 2 === 0); a = b; } }
    // and arcs thrown off its outer edge
    for (let i = 0, n = e.big ? 5 : 4; i < n; i++) {
      if (hash2(i, tq >> 1, e.seed + 1) < 0.35 + late * 0.6) continue;
      const s = lerp(tail, head, hash2(i, tq >> 1, e.seed + 2)), A = at(s, 0.75), B = at(s + 0.1 * (hash2(i, tq, e.seed + 3) - 0.3), 1.12 + 0.3 * hash2(i, tq >> 1, e.seed + 4));
      bolt(q, A, B, e.seed * 7 + i * 5 + tq, late < 0.4 ? 3 : 2, true);
    }
  };
  // where it lands: bolts out through the enemy over a burst of red fire
  const strike = (V, x, y, floorY, T, big, sd) => {
    const L = [[x, y, x + 26, y - 18], [x, y, x + 30, y + 8], [x, y, x - 14, y - 24], [x, y, x + 5, floorY]]; if (big) L.push([x, y, x + 42, y - 4], [x, y, x - 20, y + 12]);
    Fx.kind('sgBloom', { x, y, r: big ? 30 : 20, n: big ? 18 : 12, core: big ? 2 : 1, tones: FT, life: 0.32, t0: T, seed: sd, hitBehind: true });
    Fx.kind('trBolt', { bolts: L, seed: sd + 3, sp: big ? 0.8 : 1.1, pal: RV_EL, forks: 0.5, floorY: floorY + 2, thin: !big, t0: T, life: big ? 0.48 : 0.32 });
    Fx.sparks({ x, y, dx: 1, dy: -0.5, n: big ? 14 : 8, speed: 160, t0: T, tones: GT }); V.lights.push({ x, y, r: big ? 72 : 50, col: [255, 214, 140], a: 0.22, t0: T, life: 0.2 });
  };
  if (typeof HeroFx !== 'undefined') {
    const land0 = HeroFx.land;
    HeroFx.land = function (V, e) {
      land0.apply(this, arguments);
      const a = e.act, b = e.blow; if (!rsWorn() || !a || a.actor.kind !== 'hero' || a.move.pair || !b || b.def.ally || e.evaded || !(e.dmg > 0) || !a.target || a.target.side !== 'enemy') return;
      const c = V.contactAt(a), big = (b.def.wt || 5) >= 8; strike(V, c.x, c.y, a.target.y, e.t, big, (Math.round(e.t * 97) & 1023) + b.i); Sfx.play(big ? 'rvShock' : 'zap');
    };
  }
  // the blade, every frame: his fire is on it already (drawHeat); over that the rival's light, more of it as a cut winds up
  // the blade alive: from A (the guard) to Z (the point), w how strongly
  const rsBladeFx = window.rsBladeFx = function (q, A, Z, w, on, t, floorY) {
    const tq = Math.floor(t * 30), step = tq >> 1, L = Math.hypot(Z[0] - A[0], Z[1] - A[1]) || 1, ux = (Z[0] - A[0]) / L, uy = (Z[1] - A[1]) / L, nx = -uy, ny = ux, at = s => [lerp(A[0], Z[0], s), lerp(A[1], Z[1], s)];
    // the light running on out past the point: white, then gold, then red where it frays
    if (rsOpen > 0.2 && L > 6) {
      const n = Math.round((7 + 11 * w) * rsOpen * (tq % 3 ? 1 : 0.85));
      for (let i = -4; i <= n; i++) { const k = Math.max(0, i) / n, th = 2.2 * (1 - k), px = Z[0] + ux * i, py = Z[1] + uy * i; for (let j = -Math.ceil(th); j <= Math.ceil(th); j++) { const d = Math.abs(j) / (th + 0.4); if (d > 1.15 || (k > 0.5 && hash2(i, tq + j, 77) < (k - 0.5) * 1.2)) continue; q.fillStyle = d < 0.45 ? (k < 0.6 ? '#ffffff' : '#ffe9a8') : d < 0.85 ? '#ffcc4a' : '#f0482a'; q.fillRect(Math.round(px + nx * j), Math.round(py + ny * j), 1, 1); } }
    }
    for (let i = 0, n = on ? 4 : 2; i < n; i++) {
      if (hash2(i, step, 31) > 0.16 + 0.5 * w) continue;
      const s0 = 0.1 + 0.7 * hash2(i, step, 32), P = at(s0), Q = at(Math.min(1.5, s0 + 0.2 + 0.4 * hash2(i, step, 33))), off = (hash2(i, step, 34) < 0.5 ? -1 : 1) * (3 + 10 * w * hash2(i, step, 35));
      bolt(q, P, [Q[0] + nx * off, Q[1] + ny * off], 300 + i * 7 + step, w > 0.6 && hash2(i, tq, 36) < 0.6 ? 3 : 2, true, floorY);
    }
  };
  const df0 = View.drawFx; let openT = null;
  View.drawFx = function (q, t) {
    const r = df0.call(this, q, t); if (!rsWorn()) { rsOpen = 0; return r; }
    for (const v of this.vis) {
      if (v.u.kind !== 'hero' || v.u.side !== 'hero') continue;
      const a = this.F.act, on = a && a.actor === v.u && a.move && !a.move.ally && a.blows.length, last = on && a.blows[a.blows.length - 1].L, b = on && !a.done && a.blows[a.bi];
      // it opens as he sets off, and shuts once the last cut has gone through
      const want = on && t < last + 0.4 ? 1 : 0, dt = openT == null ? 0 : clamp(t - openT, 0, 0.1); openT = t;
      rsOpen = clamp(rsOpen + clamp(want - rsOpen, -dt * 5, dt * 7), 0, 1);
      if (v.u.down || !v.p || !v.art.edge || (v.alpha != null && v.alpha <= 0.05) || (this.bladeOff && this.bladeOff(v.u, t))) continue;
      const E = v.art.edge(v.p), w = on ? (b ? lerp(0.5, 1, clamp(1 - (b.L - t) / 0.5, 0, 1)) : 0.5) : 0.12;
      // (the rival's own rvBlade has a glow round it that hid this shorter blade: the arcs are the same, the glow is left off)
      const ox = v.x, oy = v.y + (v.lift || 0), m = v.flip ? -1 : 1, A = [ox + m * E[0].x, oy + E[0].y], Z = [ox + m * E[E.length - 1].x, oy + E[E.length - 1].y];
      rsBladeFx(q, A, Z, w, on, t, v.y + 1);
    }
    return r;
  };
  // the wave: two crescents crossed, Ash's of red fire and the rival's of gold light, turning upright and into one as they go
  FX_KINDS.rsWave = function (q, e, u, dt, t) {
    const z = clamp(dt / e.fly, 0, 1), out = dt > e.fly ? clamp((dt - e.fly) / 0.24, 0, 1) : 0, r = e.r * (0.5 + 0.5 * easeOut(Math.min(1, dt / 0.1))), cy = e.y - r * 0.94, tq = Math.floor(t * 30), x = lerp(e.x0, e.x1, z), d = e.dir;
    const turn = 44 * D2R * (1 - smooth(clamp(z * 1.25, 0, 1))), len = Math.min(54, 10 + Math.abs(x - e.x0) * 0.8) * (1 - out * 0.5), c = Math.cos(turn), sn = Math.sin(turn), front = k => Math.sqrt(Math.max(0, 1 - k * k)) * r * 0.75 - r * 0.45;
    // (px, py) in one of them: [how far behind its edge, where along it -1..1]; sd: which way it leans
    const loc = (px, py, sd) => { const X = (px - x) * d, Y = py - cy, lx = X * c + Y * sn * sd, ly = -X * sn * sd + Y * c, k = ly / r; return Math.abs(k) >= 0.98 ? null : [front(k) - lx, k]; };
    const X0 = Math.floor(x - len - r * 1.3), X1 = Math.ceil(x + r * 1.1), Y0 = Math.floor(cy - r * 1.15 - 14), Y1 = Math.ceil(Math.min(cy + r * 1.15, e.y + 5));
    skBlaze(q, X0, Y0, X1 - X0, Y1 - Y0, (px, py) => {
      const L = loc(px, py, 1); if (!L) return 0; const [b, k] = L, l = len * (0.45 + 0.55 * (1 - k * k)) * (0.65 + 0.45 * hash2(Math.floor((k + 1) * 12), tq >> 1, e.seed));
      return b < 0 || b > l ? 0 : (1 - b / l) * (1 - out) * Math.min(1, (1 - Math.abs(k)) * 5);
    }, { len: 13, wind: -d * 0.8, wisp: 0.8, seed: e.seed, t, c01: FIRE_C01, pal: rsRed() });
    for (let py = Y0; py < Y1; py++) for (let px = Math.floor(x - r * 1.2); px < X1; px++) {
      const L = loc(px + 0.5, py + 0.5, -1); if (!L) continue; const [b, k] = L, th = e.w * (1 - k * k), m = b / th; if (b < 0 || m > 1.9 || hash2(px, py + tq, e.seed) < out) continue;
      if (m > 1 && (m > 1.3 ? (px + py) % 2 : 0)) continue;
      q.globalAlpha = m > 1 ? 0.55 : 1; q.fillStyle = GT[m < 0.4 ? 0 : m < 0.7 ? 1 : 2]; q.fillRect(px, py, 1, 1);
    }
    q.globalAlpha = 1;
    const lv = out > 0.5 ? 1 : out ? 2 : 3, pt = (k, sd) => { const lx = front(k), ly = k * r; return [x + d * (lx * c - ly * sn * sd), cy + lx * sn * sd + ly * c]; };
    for (let i = 0; i < 5; i++) {          // out of the light, back through the fire
      if (hash2(i, tq >> 1, e.seed + 5) < 0.25 + out * 0.6) continue;
      const A = pt(-0.85 + i * 0.42, -1), l = len * (0.5 + 0.7 * hash2(i, tq >> 1, e.seed + 6)); bolt(q, A, [A[0] - d * l, A[1] + (hash2(i, tq, e.seed + 7) - 0.5) * 16], e.seed + i * 13 + tq, lv - (i % 2), i % 2 === 1, e.y + 3);
    }
    for (const s1 of [-1, 1]) if (hash2(s1 + 2, tq, e.seed + 8) < 0.6) { const A = pt(s1 * 0.9, -1); bolt(q, A, [A[0] + d * (6 + 8 * hash2(s1, tq, e.seed)), A[1] + s1 * (s1 > 0 ? 2 : 9)], e.seed + 90 + tq + s1, 2, true, e.y + 3); }
  };
  // what it leaves on the ground: a line of low fire along its way, gone from his end first
  FX_KINDS.rsTrack = function (q, e, u, dt, t) {
    const h = clamp(dt / e.fly, 0, 1), g = clamp((dt - e.fly * 0.6) / (e.life - e.fly * 0.6), 0, 1), xa = lerp(e.x0, e.x1, g), xb = lerp(e.x0, e.x1, h); if (xb - xa < 3) return;
    skBlaze(q, Math.floor(xa) - 4, Math.floor(e.y) - 22, Math.ceil(xb - xa) + 8, 26, (px, py) => {
      const k = (px - xa) / (xb - xa), hgt = 2.2 + 2.4 * hash2(Math.floor(px / 6), Math.floor(t * 12), e.seed); if (k < 0 || k > 1) return 0;
      const y = e.y - py; return y < -1 || y > hgt ? 0 : (0.35 + 0.6 * k) * (1 - g * 0.7) * (1 - Math.max(0, y) / hgt * 0.5);
    }, { len: 12, wind: -0.2, wisp: 0.9, seed: e.seed, t, c01: FIRE_C01, pal: rsRed() });
  };
  // ...and where it meets each of them: fire straight up, with one bolt coming down through it
  FX_KINDS.rsColumn = function (q, e, u, dt, t) {
    const up = easeOut(Math.min(1, dt / 0.1)), k = 1 - smooth(clamp((dt - 0.12) / (e.life - 0.12), 0, 1)), H = e.h * up, w = e.w * (0.35 + 0.65 * k); if (k < 0.05) return;
    skBlaze(q, Math.floor(e.x - e.w - 10), Math.floor(e.y - e.h - 18), Math.ceil(e.w * 2 + 20), Math.ceil(e.h + 22), (px, py) => {
      const y = (e.y - py) / H; if (y < 0 || y > 1) return 0; const wave = Math.sin(y * 7 - t * 22 + e.seed) * 2.5 * y, ww = w * (1 - 0.55 * y) * (y < 0.08 ? 1.5 : 1), d = Math.abs(px - e.x - wave) / ww;
      return d > 1 ? 0 : (1 - d * d) * (1 - y * 0.65) * (0.25 + 0.85 * k);
    }, { len: 16, wisp: 0.8, seed: e.seed, t, c01: FIRE_C01, pal: rsRed() });
    const lv = trLvl(dt, 0.75); if (lv) { const s = e.seed + (dt > 0.1 ? 40 : 0); bolt(q, [e.x + 10, e.y - e.h - 60], [e.x, e.y], s, lv, false, e.y + 2); if (lv > 1) bolt(q, [e.x - 4, e.y - e.h * 0.8], [e.x - 16, e.y], s + 3, lv - 1, true, e.y + 2); }
  };
  const on0 = SigFx.on;
  SigFx.on = function (V, e) {
    if (e.id !== 'rivalWave') return on0.call(this, V, e);
    const t = e.t, h = V.of(e.from), d = x => Math.max(0, x - V.F.t), B = e.hits.map(q => this.body(V, q.unit)), far = B.reduce((m, b) => Math.max(m, b.x), 0), x0 = Math.min(h ? h.x + 14 : 1e9, B[0].x - 30), x1 = far + 96, v = 400, go = t + 0.06, fly = (x1 - x0) / v, sd = Math.round(t * 97) & 1023, y = e.unit.y + 3;
    Fx.kind('rsWave', { x0, x1, y, r: 34, w: 7, dir: 1, fly, life: fly + 0.24, t0: go, seed: sd });
    Fx.kind('trCrawl', { x0, x1, y, dur: fly, big: true, seed: 700 + sd, pal: RV_EL, t0: go, life: fly + 0.3 });
    Fx.kind('rsTrack', { x0: x0 + 4, x1, y: y + 1, fly, floor: true, t0: go, life: fly + 0.6, seed: sd });
    this.light(V, x0, e.unit.y - 24, 60, [255, 206, 140], 0.35, go, 0.2); Sfx.play('rvWaveBig', d(go)); Sfx.play('ignite', d(go));
    e.hits.forEach((q, i) => {
      const b = B[i], T = go + Math.max(0.02, (b.x - 6 - x0) / v);
      strike(V, b.x, b.y, q.unit.y, T, false, sd + 20 + i); Fx.kind('rsColumn', { x: b.x, y: q.unit.y + 2, h: 74, w: 13, t0: T, life: 0.6, seed: sd + 50 + i, hitBehind: true }); Sfx.play('hitClean', d(T)); Sfx.play(i ? 'rvShock' : 'rvThunder', d(T)); this.struck(V, q, T, e.from, 'good', 1);
    });
    V.shake = { t0: go, amp: 3.5, dir: 1, len: 0.28 };
  };
}
