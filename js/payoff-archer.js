'use strict';
// (plan 58) the archer's moment when every press of a move is clean: Payoff.on.archer (js/payoff.js)
// The plan's line for Tess: "The last arrow is followed in a short slow-mo, the camera on it, and it lands with a pin of
// light that stays in them a moment". Nothing here changes a number or a time the engine keeps.
//
// The slow motion. The hook fires as the last blow lands, which is too late to slow the arrow down on its way in, so it is
// set up here, from her effects each frame (PartyFx.act): as soon as the last of her releases is judged and every one of
// them was clean, the clock slows (never sooner: a slowed clock while she still draws would make the press easier) and
// the camera comes in on the spot where the arrow will strike. It crawls until the arrow gets there, all but stops on
// contact, and eases out while the pin stands in them. Her arrows are in the air only a twentieth of a second
// (ARROW_FLY), so it is short. For Arrow Rain, whose last blow comes down long after her one release, it waits for the
// last flight. Not with movement reduced (only the pin then), and not where the move already has its own slow motion
// (Quickdraw's spun shot, Piercing Shot, Hawk Dive, Tether Shot, Pop Fly): those get the pin and nothing else.
// Not when the shot is likely to win the fight either: the win has its own freeze, and the hook leaves that blow alone.
//
// The pin of light: a thin bright needle left standing in them along the line the arrow came in on, its tail quivering;
// a ring of her green-white light that runs once back along it; a few motes lifting off it. It holds about half a
// second, then breaks up in a dither from its tail to its head.
if (typeof document !== 'undefined') (function payoffArcher() {
  const T = PFX.archer;          // dark to light: '#0e2408', '#2e6a1c', '#7ac84a', '#d8f8c0', '#ffffff'
  // rate: how slow the arrow's last stretch is; stop/stopT: the near-freeze on contact; hold: how long the camera stays in
  // after it (needs hx); APPROACH: how long before it strikes the slowing starts, when there is that much time
  const SLOW_PIN = { rate: 0.16, inT: 0.012, stop: 0.1, stopT: 0.015, outT: 0.42, zoom: 1.75, punch: 2.0, dark: 0.22 };
  const APPROACH = 0.06, MIN_HIT = 0.03;
  const ownSlow = m => m.qd || m.pc || m.hd || m.ts || m.pf;

  // where the arrow strikes u, and how high on it (Pinning Shot's goes in low)
  const contact = (V, a, u, d) => { const A = V.artOf(u), dir = V.dirOf(a.actor); return { x: u.x - dir * (A.hitX || 5), y: u.y - (A.hitY || 25) + (d && d.low ? 12 : 0) }; };
  // where it came in from: her bow; from high over them for shots that come down (Arrow Rain, Thunderhead, Hawk Dive)
  function sourceOf(V, a, c) {
    const d = a.blows[a.blows.length - 1].def, dir = V.dirOf(a.actor);
    if (d.rain || d.th || d.star) return { x: c.x - dir * 40, y: c.y - 120 };
    if (a.move.hd) return { x: a.actor.x + dir * 8, y: a.actor.y - 104 };
    return PartyFx.at(V, a.actor);
  }

  // could this shot end the fight? (every enemy still standing is in it, and could be killed by what is left of it at a
  // generous guess). A guess on the safe side: when it might, the slow motion is left out and the win's freeze plays.
  function mayWin(F, a) {
    try {
      if (F.finaleSent || F.over) return true;
      const foes = F.living('enemy'), hit = a.move.all ? foes : foes.filter(u => u === a.target);
      if (!foes.length || hit.length < foes.length) return !foes.length;
      return hit.every(u => {
        let d = 0;
        for (let j = a.bi; j < a.blows.length; j++) { const D = a.blows[j].def; if (D.str || D.mag) d += fightDamage(a.actor, u, D, a.move, DMG_MULT.clean * 2.5, F.K); }
        return d >= u.hp;
      });
    } catch (err) { return true; }
  }

  // ---- the slow motion, set up from her effects each frame
  const act0 = PartyFx.act;
  PartyFx.act = function (V, a, t, due, dir, strike) {
    act0.call(this, V, a, t, due, dir, strike);
    if (a.actor.kind === 'archer' && !a.pinSlow) pinSlow(V, a, t, dir);
  };
  function pinSlow(V, a, t, dir) {
    const m = a.move;
    if (!m || m.ult || m.pair || a.item || !a.target || a.target.side !== 'enemy') return;
    const P = fightPresses(a);
    if (!P.length || P.some(q => !q.grade)) return;          // (not until the last release is judged)
    a.pinSlow = true;          // (decided once: all clean or not)
    if (!P.every(q => q.grade === 'clean') || ownSlow(m) || Settings.motion === 'reduced') return;
    const last = a.blows[a.blows.length - 1];
    // when it gets there: the blow, or the release if she let go after the blow's moment (it waits for her); a held
    // arrow is drawn landing a fiftieth of a second after it goes (archer.js, heldArrows)
    const rel = last.pressT != null && last.input === 'hold' ? last.pressT : -Infinity;
    const arrive = Math.max(last.L, rel + 0.02);
    if (t > arrive + 0.04) return;          // (already in and gone: too late to follow it)
    if (mayWin(V.F, a)) return;
    // (Arrow Rain: the release is long before its last flight comes down; wait for it)
    a.pinSlow = false;
    const t0 = Math.max(t, arrive - APPROACH);
    if (t < t0 - 0.02) return;
    a.pinSlow = true;
    if (V.slowmo && (t < V.slowmo.t0 || V.slowK(t) > 0)) return;          // (another slow motion has the clock)
    const hit = Math.max(MIN_HIT, arrive - t0), Pp = Object.assign({}, SLOW_PIN, { prep: hit, hit });
    const foes = V.F.living('enemy'), wide = m.all && foes.length > 1;
    const c = contact(V, a, a.target, last.def);
    let x, y, ex, hx;
    if (wide) {
      const xs = foes.map(u => u.x), x0 = Math.min(...xs), x1 = Math.max(...xs);
      x = (x0 + x1) / 2; ex = x; hx = x; y = Math.min(...foes.map(u => contact(V, a, u, last.def).y)) + 4;
      Object.assign(Pp, { zoom: 1.3, punch: 1.45 });
    } else { x = c.x - dir * 22; ex = c.x; hx = c.x - dir * 12; y = c.y; }
    a.pinSlowM = V.slowmo = { t0, P: Pp, x, y, ex, hx, hold: 0.2 };
    tame(V, t - 0.05);
    // a short rush of air rising to the strike, in real seconds (the clock is slowed)
    Sfx.real('cxSwellAir', Math.max(0, (t0 - t) / (typeof fightPace === 'function' ? fightPace() : 1)), Math.max(0.12, V.realAfter(hit)));
  }

  // (the glows the hit itself lights are timed in fight seconds; held in the slow motion they swelled into a white blot
  // over the one hit, worst under Arrow Rain's many: in the slow motion they are kept short and dim)
  function tame(V, from) {
    for (const L of V.lights) if (!L.pin && !L.tamed && L.t0 >= from) { L.tamed = true; L.life *= 0.4; L.a *= 0.5; }
  }

  // ---- the hook: the pin of light, in every enemy the last arrow struck
  Payoff.on.archer = function (V, e) {
    const a = e.act, d = e.blow.def, t = e.t;
    if (!a.target || a.target.side !== 'enemy') return;          // (shots at the party: Stoneskin, Shell Ward, Mist Veil, Kept Light)
    const slowed = a.pinSlowM && V.slowmo === a.pinSlowM;
    if (slowed) tame(V, t - 0.05);
    // (a shot at them all: every one standing, and any this same flight has just put down)
    const fresh = u => { const v = V.of(u); return !!v && (!u.down || u === a.target || v.fallT === null || t - v.fallT < 0.1); };
    const hits = a.move.all ? V.F.units.filter(u => u.side === 'enemy' && fresh(u)) : [a.target];
    hits.forEach((u, i) => {
      const v = V.of(u); if (!v) return;
      // (and the white of the hit on them, a twentieth of a second of fight time, is cut to a fiftieth: slowed, it stayed)
      if (slowed && v.flashT != null && Math.abs(v.flashT - t) < 0.02) v.flashT = t - 0.03;
      const c = contact(V, a, u, d), s = sourceOf(V, a, c);
      let ux = c.x - s.x, uy = c.y - s.y; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
      // (its place is kept against the one it is in, so it goes where they go: thrown back, lifted, falling)
      Fx.kind('aPinLight', { u, ox: c.x - u.x, oy: c.y - u.y, ux, uy, sd: (V.F.n || 1) * 11 + i * 5, t0: t + i * 0.035, life: 0.82 });
      V.lights.push({ pin: true, x: c.x, y: c.y, r: 34, col: KITS.archer.glow, a: 0.3, t0: t + i * 0.035, life: 0.5 });
    });
    // a crisp sting: a struck icicle, the high bell over it, and her own soft tail
    Sfx.play('ting'); Sfx.play('bellHit', 0.03, 4); Sfx.play('cxTailArcher', 0.12);
  };

  // ---- the effect
  const px = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  FX_KINDS.aPinLight = (q, e, u, dt) => {
    const v = View.of(e.u);
    if (!v) return;
    // the head, where it went in (following the one it is in), and the shaft back along the way it came
    const hx = v.x + e.ox, hy = v.y + (v.lift || 0) + e.oy, ux = e.ux, uy = e.uy, nx = -uy, ny = ux;
    const fade = smooth(clamp((dt - 0.5) / 0.28, 0, 1));
    // driven in: for its first moments the shaft is drawn long, as if still arriving, and snaps to its length
    const L = 17 + 12 * (1 - easeOut(Math.min(1, dt / 0.05)));
    // the tail quivers from the thunk, less and less
    const wob = dt < 0.3 ? Math.sin(dt * 75) * 1.6 * (1 - dt / 0.3) : 0;
    const at = s => { const k = s / L, w = wob * k * k; return [hx - ux * s + nx * w, hy - uy * s + ny * w]; };
    // the needle: a white core, with her pale green either side near the head while it is fresh, a dark green edge under
    // it so it reads against a light body
    for (let s = -2; s <= L; s += 0.5) {
      const [x, y] = at(s), k = Math.max(0, s) / L, X = Math.round(x), Y = Math.round(y);
      if (fade > 0 && bayer(X, Y) < fade * (0.6 + 0.8 * k)) continue;
      if (s < 0) { px(q, X, Y, T[3]); continue; }          // (the point, just inside them)
      if (k < 0.75 || dt < 0.08) { const hal = dt < 0.18 ? T[3] : T[2]; if (k < 0.5 || hash2(X, Y, e.sd) < 0.5) { px(q, X + Math.round(nx), Y + Math.round(ny), hal); } px(q, X - Math.round(nx), Y - Math.round(ny), T[1]); }
      px(q, X, Y, k > 0.85 ? T[3] : T[4]);
    }
    // the fletching: a small open V of light at the tail
    { const [x, y] = at(L);
      for (let j = 1; j <= 3; j++) for (const sg of [-1, 1]) {
        const X = Math.round(x + ux * (j - 1) * 0.4 - ux * j + nx * sg * j * 0.9), Y = Math.round(y + uy * (j - 1) * 0.4 - uy * j + ny * sg * j * 0.9);
        if (fade > 0 && bayer(X, Y) < fade * 1.4) continue;
        px(q, X, Y, j === 1 ? T[4] : j === 2 ? T[3] : T[2]);
      } }
    // the glint at the head: a small cross, bright on contact, shrinking, and a slow twinkle after
    { const r = dt < 0.12 ? 3 - Math.floor(dt / 0.04) : Math.floor(dt * 10) % 3 === 0 ? 1 : 0;
      if (fade < 0.6) for (let i = 1; i <= r; i++) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(q, hx + ax * i, hy + ay * i, i === 1 ? T[4] : T[3]);
      if (fade < 0.8) px(q, hx, hy, T[4]); }
    // the ring: once, out round the shaft and back along it, white, then pale green, then her green, breaking up as it goes
    if (dt < 0.3) {
      const k = dt / 0.3, R = 2 + 13 * easeOut(k), cx = hx - ux * R * 0.7, cy = hy - uy * R * 0.7, nP = Math.ceil(R * 6);
      const col = k < 0.25 ? T[4] : k < 0.6 ? T[3] : T[2];
      for (let i = 0; i < nP; i++) {
        const an = i / nP * TAU, X = Math.round(cx + nx * Math.cos(an) * R + ux * Math.sin(an) * R * 0.3), Y = Math.round(cy + ny * Math.cos(an) * R + uy * Math.sin(an) * R * 0.3);
        if (bayer(X, Y) < k * k * 0.9) continue;
        px(q, X, Y, col);
      }
    }
    // the motes: lifted off the shaft one after another, drifting up and a little back, twinkling, each with a dark speck
    // under it
    for (let i = 0; i < 6; i++) {
      const st = 0.04 + 0.07 * i + 0.03 * hash2(i, e.sd, 1), k = (dt - st) / (0.42 + 0.12 * hash2(i, e.sd, 2));
      if (k < 0 || k >= 1) continue;
      const s = L * (0.2 + 0.7 * hash2(i, e.sd, 3)), [x0, y0] = at(s), sw = (hash2(i, e.sd, 4) - 0.5) * 8;
      const X = Math.round(x0 - ux * 4 * k + sw * k), Y = Math.round(y0 - 16 * easeOut(k) + Math.sin(k * 6 + i) * 0.8);
      if (k > 0.6 && bayer(X, Y) < (k - 0.6) * 2.5) continue;
      const tw = (Math.floor(dt * 18) + i) % 3;
      px(q, X, Y + 1, T[1]); px(q, X, Y, tw === 0 ? T[4] : tw === 1 ? T[3] : T[2]);
    }
  };
})();
