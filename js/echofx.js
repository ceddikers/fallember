'use strict';
// (2026-12-12, the user: "can we make the echos a bit more visible/add more vfx for them?") The mage's Echoes.
// Each element has its own shape: a snowflake, a drop, a bolt, a rock with a lit crack, a leaf, a flame. An Echo is what
// is left of a spell, so it flies home from where the spell landed, circles her (behind her and in front, never over
// her face), dives into her book when a spell consumes it, and goes out with that spell to burst where it lands.
// (View.drawFx and the plate's echoPips call it.) Only draws: nothing here can change a fight.

// 9 x 9, each digit a step of the element's ramp (MFX); the dark outline is worked out. Two drawings each, so they live.
const ECHO_ART = {
  frost: [['....3....', '.3..4..3.', '..3.4.3..', '...343...', '344444443', '...343...', '..3.4.3..', '.3..4..3.', '....3....'],
    ['....4....', '.4..3..4.', '..3.3.3..', '...343...', '433444334', '...343...', '..3.3.3..', '.4..3..4.', '....4....']],
  water: [['....3....', '....3....', '...332...', '..33322..', '..343222.', '.3433222.', '.3432221.', '.2322211.', '..22111..'],
    ['.........', '....3....', '...332...', '..33322..', '.3343222.', '343322222', '343222211', '.2222211.', '..22111..']],
  storm: [['.....344.', '....344..', '...344...', '..344443.', '...33443.', '....443..', '...443...', '..443....', '.33......'],
    ['....344..', '...344...', '..344....', '.3444443.', '..333443.', '.....443.', '....443..', '...43....', '...3.....']],
  earth: [['...333...', '..33322..', '.3333422.', '.3334221.', '.3224211.', '.2242211.', '.2242111.', '..22111..', '...111...'],
    ['...333...', '..33322..', '.3333322.', '.3333221.', '.3223211.', '.2232211.', '.2232111.', '..22111..', '...111...']],
  wind: [['.......33', '.....3334', '...333343', '..3333432', '.33334322', '.3334322.', '.333322..', '.4222....', '3........'],
    ['.........', '....3333.', '..3333343', '.33333432', '.33344322', '.3443222.', '.422222..', '3........', '.........']],
};
// 7 x 7, for the gauge on her plate
const ECHO_PIP = {
  frost: ['...4...', '.3.3.3.', '..343..', '4344434', '..343..', '.3.3.3.', '...4...'],
  water: ['...3...', '...3...', '..332..', '.33322.', '.34322.', '.33222.', '..222..'],
  storm: ['....34.', '...34..', '..34...', '.34443.', '...43..', '..43...', '.33....'],
  earth: ['..333..', '.33322.', '3334221', '3242211', '2242111', '.22111.', '..111..'],
  wind: ['.....33', '...3343', '..33432', '.33432.', '.3432..', '.422...', '3......'],
  fire: ['...2...', '..23...', '..232..', '.23332.', '.23432.', '.23432.', '..222..'],
};
const ECHO_LIFE = { home: 0.46, dive: 0.34, strike: 0.2 };
function echoStamp(q, cx, cy, el, f) {
  const T = MFX[el] || MFX.wisp, X = Math.round(cx), Y = Math.round(cy);
  if (el === 'fire') { mfxWisp(q, X, Y + 6, -0.4, f, T); return; }
  const A = (ECHO_ART[el] || ECHO_ART.frost)[f >> 2 & 1], at = (i, j) => { const c = A[j] && A[j][i]; return c && c !== '.' ? c : null; };
  for (let j = -1; j <= 9; j++) for (let i = -1; i <= 9; i++) {
    const c = at(i, j);
    if (c) fxPx(q, X - 4 + i, Y - 4 + j, T[+c]);
    else if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) fxPx(q, X - 4 + i, Y - 4 + j, T[0]);
  }
}
// a tail through points P (newest first): two pixels thick, then one, then broken
function echoTail(q, P, T, seed) {
  for (let i = P.length - 1; i > 0; i--) {
    const [x1, y1] = P[i], [x0, y0] = P[i - 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let j = n - 1; j >= 0; j--) {          // (joined up, so a fast one leaves a streak and not dots)
      const k = (i - 1 + j / n) / P.length;
      if (k > 0.6 && hash2(i * 31 + j, seed, 2) < (k - 0.6) * 2) continue;
      q.fillStyle = k < 0.2 ? T[3] : k < 0.55 ? T[2] : T[1];
      const w = k < 0.2 ? 3 : k < 0.5 ? 2 : 1; q.fillRect(Math.round(lerp(x0, x1, j / n)) - (w >> 1), Math.round(lerp(y0, y1, j / n)) - (w >> 1), w, w);
    }
  }
}
// (to: the one it flies home to, wherever she is by then: after Riptide she is still by the enemy)
const echoArc = (e, k) => { if (e.to) { e.x1 = e.to.x; e.y1 = e.to.y + (e.to.lift || 0) - 21; } return echoPath(e, k); };
const echoPath = (e, k) => [lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) - Math.sin(Math.PI * k) * e.up];

Object.assign(FX_KINDS, {
  // an Echo in flight: home to her, or out with the spell
  echoFly(q, e, u, dt, t) {
    const k = e.out ? easeIn(u) : u * u * (3 - 2 * u), P = [];
    for (let i = 0; i < 16; i++) { const s = k - i * (e.out ? 0.035 : 0.022); if (s < 0) break; P.push(echoArc(e, s)); }
    echoTail(q, P, MFX[e.el], e.seed);
    if (P.length) echoStamp(q, P[0][0], P[0][1], e.el, Math.floor(t * 12));
  },
  // each element lets go in its own way. r: how far it reaches
  echoBurst(q, e, u, dt, t) {
    const T = MFX[e.el], r = e.r, g = easeOut(Math.min(1, u * 1.6)), f = Math.floor(dt * 20), X = Math.round(e.x), Y = Math.round(e.y);
    if (e.el === 'frost') {
      // a flake opens, arm by arm, with barbs; then it breaks from the middle out
      for (let a = 0; a < 6; a++) {
        const an = a * TAU / 6 + Math.PI / 6, cx = Math.cos(an), sy = Math.sin(an), L = r * g, from = u > 0.5 ? (u - 0.5) * 2 * r : 0;
        for (let s = Math.ceil(from); s < L; s++) {
          if (u > 0.55 && hash2(s, a, e.seed) < (u - 0.55) * 1.8) continue;
          const c = s > L - 3 ? T[4] : s > L * 0.5 ? T[3] : T[2], x = Math.round(X + cx * s), y = Math.round(Y + sy * s);
          fxPx(q, x + 1, y + 1, T[1]); if (s < L * 0.7) fxPx(q, x + 1, y, T[2]); fxPx(q, x, y, c);
          if (s === Math.round(r * 0.45) || s === Math.round(r * 0.7)) for (const d of [-1, 1]) for (let b = 1; b <= r * 0.2; b++) fxPx(q, Math.round(x + Math.cos(an + d * 0.9) * b), Math.round(y + Math.sin(an + d * 0.9) * b), T[3]);
        }
      }
    } else if (e.el === 'water') {
      // a splash: a thick ring running out, a crown of water standing up off it, and drops thrown high over the spell
      const R = r * g, n = Math.ceil(R * 5), by = Y + 6;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU; if (u > 0.5 && hash2(Math.floor(a * 4), e.seed, 2) < (u - 0.5) * 2) continue;
        const x = Math.round(X + Math.cos(a) * R), y = Math.round(by + Math.sin(a) * R * 0.34); fxPx(q, x, y, T[4]); fxPx(q, x, y + 1, T[3]); fxPx(q, x, y + 2, T[2]);
      }
      const up = Math.sin(Math.PI * Math.min(1, u * 1.5));
      if (up > 0.05) for (let i = 0; i < 9; i++) {
        const s = (i - 4) / 4, h = r * up * (0.55 + 0.5 * hash2(i, e.seed, 7)) * (1 - Math.abs(s) * 0.35);
        for (let k = 0; k < h; k++) {
          const z = k / h, x = Math.round(X + s * R * 0.6 + s * z * z * r * 0.35), w = z < 0.35 ? 4 : z < 0.75 ? 3 : 2;
          q.fillStyle = z > 0.85 ? T[4] : T[2]; q.fillRect(x, Math.round(by - k), w, 1); if (z <= 0.85) fxPx(q, x, Math.round(by - k), T[3]);
        }
      }
      if (u < 0.9) for (let i = 0; i < 12; i++) {
        const s = (i - 5.5) / 5.5, x = X + s * r * (0.4 + u * 0.9), v = (1.8 + 3.8 * hash2(i, e.seed, 3)) * r, y = by - v * dt + 7 * r * dt * dt;
        const dx = Math.round(x), dy = Math.round(y), big = hash2(i, e.seed, 5) < 0.5;          // (a drop: a point on top, round below; some small)
        fxPx(q, dx + 1, dy - 2, T[3]); fxPx(q, dx + 1, dy - 1, T[3]); q.fillStyle = T[2]; q.fillRect(dx, dy, big ? 3 : 2, big ? 3 : 2); if (big) { q.fillStyle = T[1]; q.fillRect(dx, dy + 3, 3, 1); } fxPx(q, dx, dy, T[4]);
      }
    } else if (e.el === 'storm') {
      if (u < 0.75) for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 + hash2(i, f >> 1, e.seed) * 1.1, L = r * (0.6 + 0.5 * hash2(i, f >> 1, 4));
        if (hash2(i, f >> 1, 8) < u * 0.8) continue;
        mfxBolt(q, X, Y, X + Math.cos(a) * L, Y + Math.sin(a) * L * 0.85, T, e.seed * 7 + i * 13 + (f >> 1), u < 0.35 ? 2 : 1);
      }
    } else if (e.el === 'earth') {
      // rock breaks apart: chips thrown out, falling
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (0.08 + 0.84 * (i + hash2(i, e.seed, 1) * 0.6) / 9), v = r * (2 + hash2(i, e.seed, 2) * 1.6), x = X + Math.cos(a) * v * dt, y = Y + Math.sin(a) * v * dt + r * 5 * dt * dt, s = u > 0.75 ? 1 : 2 + (hash2(i, e.seed, 3) < 0.45 ? 1 : 0);
        q.fillStyle = T[0]; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, s + 2, s + 2);
        q.fillStyle = T[2]; q.fillRect(Math.round(x), Math.round(y), s, s); fxPx(q, Math.round(x), Math.round(y), u < 0.4 ? T[4] : T[3]);
      }
    } else if (e.el === 'wind') {
      // three arms of wind unwinding, a leaf on the end of each
      for (let a = 0; a < 3; a++) {
        const n = Math.round(r * 3);
        for (let i = 0; i < n; i++) {
          const s = i / n, an = a * TAU / 3 + s * 2.4 + u * 5, R = r * 1.2 * g * (0.2 + 0.8 * s);
          if (s < u * 0.9 - 0.1 || (u > 0.6 && hash2(i, a, e.seed) < (u - 0.6) * 2)) continue;
          const x = Math.round(X + Math.cos(an) * R), y = Math.round(Y + Math.sin(an) * R * 0.6);
          const w = s > 0.35 ? 3 : 2;          // (a ribbon of wind: white along its top, green below, a dark under-edge)
          q.fillStyle = T[1]; q.fillRect(x, y + w, 2, 1); q.fillStyle = T[2]; q.fillRect(x, y + 1, 2, w - 1); q.fillStyle = s > 0.6 ? T[4] : T[3]; q.fillRect(x, y, 2, 1);
          if (i === n - 1 || i === n >> 1) echoStamp(q, x + 2, y - 3, 'wind', f >> 1);
        }
      }
    } else drawBurst(q, Object.assign({}, e, { tones: ['#ffffff', T[4], T[3], T[2], T[1], T[0]] }), u, dt, t);
  },
});

// the Echo the spell she is pointing at would consume ('all' for every one), while she chooses
function echoAim(u) {
  const F = App.F; if (!F || F.turn !== u || F.phase !== 'menu' || !Menu.mode) return null;
  const m = Menu.mode === 'target' ? Menu.pick && Menu.pick.move : Menu.mode === 'skills' || Menu.mode === 'main' ? (Menu.rows()[Menu.curRow()] || {}).move : null;
  return m && m.uses ? (m.uses !== 'all' && upEchoFor(F, u, m.uses)) || m.uses : null;
}
const ECHO_WIDE = { stormLattice: 1, riptide: 1, hailbloom: 1, chainSpark: 1 };
const EchoFx = {
  st: new WeakMap(),
  state(u, t) { let s = this.st.get(u); if (!s || s.t > t + 0.5) { s = { t, act: null, used: [], usedT: -9, land: -9, gone: null }; this.st.set(u, s); } return s; },
  mid(V, u) { const A = V.artOf(u); return { x: V.of(u) ? V.of(u).x : u.x, y: u.y - ((A && A.hitY) || 24) }; },
  // where each of hers is now: behind her (z < 0) or in front
  orbs(V, u, v, t) {
    const s = this.state(u, t), { have, used } = echoesShown(V, u), out = [], cx = v.x, cy = v.y + (v.lift || 0) - 19, n = Math.max(1, have.length), aim = echoAim(u);
    const spot = (i, m, tt) => { const a = tt * 1.5 + i * TAU / m; return [cx + Math.cos(a) * 25, cy + Math.sin(a) * 8 + Math.sin(tt * 2.6 + i * 2) * 1.5, Math.sin(a)]; };
    let lit = aim && aim !== 'all' ? have.indexOf(aim) : -1;
    have.forEach((el, i) => {
      if (i === have.length - 1 && t < s.land) return;          // (still on its way home)
      const P = []; for (let k = 0; k < 9; k++) P.push(spot(i, n, t - k * 0.045));
      out.push({ el, x: P[0][0], y: P[0][1], z: P[0][2], P, lit: aim === 'all' || i === lit, i });
    });
    if (used.length && !s.gone) {
      const c = V.bladeAt(v), k = easeOut(clamp((t - s.usedT) / ECHO_LIFE.dive, 0, 1));
      used.forEach((el, i) => {
        const at = tt => { const a = tt * 7 + i * TAU / used.length, r = lerp(25, 12, k); return [lerp(cx, c.x, k) + Math.cos(a) * r, lerp(cy, c.y - 3, k) + Math.sin(a) * r * 0.42, Math.sin(a)]; };
        const P = []; for (let j = 0; j < 12; j++) P.push(at(t - j * 0.018));
        out.push({ el, x: P[0][0], y: P[0][1], z: P[0][2], P, used: true, i });
      });
    }
    return out;
  },
  // once a frame: one gained, one taken, one gone off
  watch(V, u, v, t) {
    const s = this.state(u, t), a = V.F.act, { used } = echoesShown(V, u);
    s.t = t;
    if (a && a.actor === u && a.echoed && s.act !== a) {
      s.act = a; s.land = t + ECHO_LIFE.home; s.el = a.echoed;
      const from = a.target && a.target !== u ? this.mid(V, a.target) : { x: u.x + V.dirOf(u) * 26, y: u.y - 40 };
      Fx.kind('echoFly', { el: a.echoed, x0: from.x, y0: from.y, x1: u.x, y1: u.y - 21, to: v, up: 34, t0: t, life: ECHO_LIFE.home });
      // (it opens behind her, so she stays in sight)
      Fx.kind('echoBurst', { el: a.echoed, floor: true, place: () => ({ x: v.x, y: v.y + (v.lift || 0) - 21 }), x: u.x, y: u.y - 21, r: 24, t0: s.land, life: 0.42 });
      V.lights.push({ follow: v, r: 34, col: MFX_LIT[a.echoed], a: 0.16, t0: s.land, life: 0.34 });
    }
    if (used.length && !s.used.length) { s.usedT = t; s.gone = null; s.usedAct = a; V.lights.push({ follow: v, r: 36, col: MFX_LIT[used[0]], a: 0.14, t0: t, life: 0.4 }); }
    if (a && s.usedAct === a && !s.gone && s.used.length) {
      const fin = a.blows[a.blows.length - 1], id = Object.keys(MOVES).find(k => MOVES[k] === a.move);
      if (fin && fin.L != null && t >= fin.L - ECHO_LIFE.strike) {
        s.gone = a;
        const T = Math.max(t + 0.05, fin.L), c = V.bladeAt(v), m = a.move;
        const to = m.party ? V.F.living('hero') : m.all || ECHO_WIDE[id] ? V.F.living('enemy') : [a.target || u];
        s.used.forEach((el, i) => to.forEach((o, j) => {
          const at = this.mid(V, o), off = s.used.length > 1 ? [[0, -12], [14, -2], [-14, -2], [0, 10]][i % 4] : [0, 0];
          Fx.kind('echoFly', { el, out: true, x0: c.x, y0: c.y, x1: at.x + off[0], y1: at.y + off[1], up: 6 + i * 7, t0: t, life: T - t });
          (s.later = s.later || []).push({ el, x: at.x + off[0], y: at.y + off[1], r: s.used.length > 1 ? 26 : to.length > 1 ? 30 : 40, t0: T + 0.16 + i * 0.09, life: 0.66 });          // (a beat after the spell's own hit, and wider, so both are seen)
          if (!j) V.lights.push({ x: at.x, y: at.y, r: 46, col: MFX_LIT[el], a: 0.3, t0: T + 0.1 + i * 0.09, life: 0.34 });
        }));
      }
    }
    // (added as it goes off, so it draws over what the spell itself has just thrown up)
    if (s.later) { for (const e of s.later) if (t >= e.t0) { Fx.kind('echoBurst', e); e.done = true; } s.later = s.later.filter(e => !e.done); }
    s.used = used.slice();
    if (!used.length) s.gone = null;
  },
  draw(q, t, V, front) {
    if (!V.F) return;
    for (const u of V.F.units) {
      const v = u.echoMax && !u.down && V.of(u); if (!v) continue;
      if (front) this.watch(V, u, v, t);
      const f = Math.floor(t * 12);
      for (const o of this.orbs(V, u, v, t).sort((a, b) => a.z - b.z)) {
        if ((o.z >= 0) !== front) continue;
        const T = MFX[o.el], y = o.y + (o.lit ? -2 : 0);
        echoTail(q, o.P, T, o.i + 3);
        if (o.lit) { const R = 8 + (f >> 1 & 1); for (let i = 0; i < 28; i++) if ((i + (f >> 1)) % 7 < 5) fxPx(q, Math.round(o.x + Math.cos(i / 28 * TAU) * R), Math.round(y + Math.sin(i / 28 * TAU) * R), i % 2 ? T[4] : T[3]); }
        echoStamp(q, o.x, y, o.el, f + o.i * 3);
        // a little of what each is made of
        if (o.el === 'water') { const p = (t * 1.3 + o.i * 0.4) % 1; if (p < 0.5) fxPx(q, Math.round(o.x), Math.round(y + 6 + p * 18), T[3]); }
        else if (o.el === 'storm' && hash2(f >> 1, o.i, 5) < 0.4) { const a = hash2(f >> 1, o.i, 6) * TAU; mfxBolt(q, o.x, y, o.x + Math.cos(a) * 11, y + Math.sin(a) * 8, T, f, 1); }
        else if (o.el === 'frost') { const p = (f + o.i * 5) % 14; if (p < 3) { const gx = Math.round(o.x + 4), gy = Math.round(y - 4), L = p === 1 ? 2 : 1; q.fillStyle = T[4]; q.fillRect(gx - L, gy, L * 2 + 1, 1); q.fillRect(gx, gy - L, 1, L * 2 + 1); } }
        else if (o.el === 'earth') for (let k = 0; k < 2; k++) { const a = t * 3 + k * Math.PI; q.fillStyle = T[k ? 2 : 3]; q.fillRect(Math.round(o.x + Math.cos(a) * 8), Math.round(y + 2 + Math.sin(a) * 3), 2, 1); }
      }
    }
  },
  glow(V, t, out) {
    if (V.F) for (const u of V.F.units) {
      const v = u.echoMax && !u.down && V.of(u); if (!v) continue;
      for (const o of this.orbs(V, u, v, t)) out.push({ x: o.x, y: o.y, r: o.used ? 24 : o.lit ? 22 : 16, col: MFX_LIT[o.el] || MFX_LIT.wisp, a: o.used ? 0.1 : o.lit ? 0.24 : 0.14 });          // (low while she casts: her book is bright already, and her face washed out)
    }
    for (const e of Fx.list) if (e.type === 'echoFly' && t >= e.t0 && t < e.t0 + e.life) { const u = (t - e.t0) / e.life, [x, y] = echoArc(e, e.out ? easeIn(u) : u * u * (3 - 2 * u)); out.push({ x, y, r: 26, col: MFX_LIT[e.el] || MFX_LIT.wisp, a: 0.24 }); }
    return out;
  },
};
MageFx.drawEchoes = function (q, t, V) { EchoFx.draw(q, t, V, true); };
{
  const floor = View.drawAimFloor, glows = View.glows;
  View.drawAimFloor = function (q, t) { const r = floor.call(this, q, t); EchoFx.draw(q, t, this, false); return r; };
  View.glows = function (t) { return EchoFx.glow(this, t, glows.call(this, t)); };
}

// the gauge on her plate: the same shapes, small. A new one pops, and the one a chosen spell would consume blinks
EchoFx.pips = function (u, x, y, step, t) {
  const { have, used } = echoesShown(View, u), s = EchoFx.state(u, View.F ? View.F.t : 0), now = View.F ? View.F.t : 0, aim = echoAim(u);
  const all = used.map(el => [el, true]).concat(have.map(el => [el, false])), lit = aim && aim !== 'all' ? used.length + have.indexOf(aim) : -1;
  for (let k = 0; k < u.echoMax; k++) {
    const cx = x + k * step, [el, inUse] = all[k] || [], last = !inUse && k === all.length - 1;
    if (!el || (last && now < s.land)) { gaugeDiamond(cx, y, null, false); continue; }
    const T = MFX[el], A = ECHO_PIP[el] || ECHO_PIP.frost, hot = (inUse || (aim === 'all' && !inUse) || (have.includes(aim) && k === lit)) && Math.floor(t * 6) % 2, pop = last && now - s.land < 0.3;
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (A[j][i] !== '.') uiPx(cx - 3 + i, y - 3 + j, hot || (pop && now - s.land < 0.12) ? '#ffffff' : T[+A[j][i]]);
    if (pop) { const R = 4 + Math.round((now - s.land) * 14); for (const [i, j] of [[R, 0], [-R, 0], [0, R], [0, -R]]) uiPx(cx + i, y + j, T[4]); }
  }
};
