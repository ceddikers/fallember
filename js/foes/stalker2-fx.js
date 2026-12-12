'use strict';
// THE MIRE STALKER: STILL WATER, how it looks (plan 30; the rule is js/foes/stalker2-moves.js). Loaded after js/foes/stalker.js.
//  - in its mist it stands on one leg, the other drawn up under its belly, the neck drawn back in a loose S and the beak
//    held level: and nothing moves. No sway, no look round. Only the mist churns round its legs, and now and then one
//    slow ring spreads out across the water from its foot, and its eye catches the light;
//  - struck up close: the stillness breaks. A sharp ring snaps out across the water, the eye flashes, it croaks, the
//    crest flares, and the hit says STILL WATER;
//  - the counter (Spear Lunge at once): the foot comes down, one wingbeat hops it out of the mist in a burst of spray,
//    it lands sunk in its coil and the whole bird goes in behind the beak; ice bursts out where it goes in.

Object.assign(MS_POSES, {
  // still: on one leg, the near foot drawn up, the neck drawn back in a loose S, the beak level, wings folded, crest down
  msMist: msPose({ crouch: 2, lean: 1, bx: -2, neck: -0.55, head: 10, lift: 1, wo: 0.06, wu: -60, ws: 0, crest: 0.15, yaw: 14, gz: 1 }),
  // the counter's poses: the foot down, crest flared, the wings lifting to beat; one beat and it is off the water
  swWake: msPose({ crouch: 7, lean: 2, bx: -4, neck: -0.95, head: -4, lift: 0, crest: 1, wo: 0.75, wu: 62, ws: -8, mouth: 0.35, yaw: 10, gz: 1 }),
  swHop: msPose({ adv: 0.3, air: 10, lean: -5, bx: 0, neck: -0.95, head: -2, crest: 1, wo: 1, wu: -42, ws: -6, mouth: 0.2, yaw: 8, gz: 1 }),
  swLand: msPose({ adv: 0.5, gz: 1, crouch: 15, lean: 11, bx: -8, neck: -1.12, head: -4, crest: 1, wo: 0.6, wu: 28, ws: -4, yaw: 6 }),
});
// (the build of a sprite is cached by pose; a pose changed after load is picked up the next time it is drawn)
{
  const id0 = ART.stalker.idle;
  ART.stalker.idle = function (p, t, id, c) {
    // still: nothing moves at all (the original sways it here)
    if (c && c.stance === 'msMist') { p.breath = 0; return; }
    return id0.call(this, p, t, id, c);
  };
}
// the eye catching the light, and the slow ring off its foot, now and then while it stands still
{
  const fx0 = ART.stalker.idleFx;
  ART.stalker.idleFx = function (v, t) {
    fx0.call(this, v, t);
    if (v.u.stance !== 'msMist' || v.u.down || !v.p) return;
    const s = (v.u.id || 0) * 1.9, n = Math.floor((t + s) / 3.3), k = (t + s) % 3.3;
    if (k > 1.2 && v.swRing !== n) {
      v.swRing = n;
      Fx.ring({ x: v.x - 2, y: v.y + 1, r0: 3, r1: 30, ry: 0.28, t0: t, life: 1.4, tones: ['#c4e4f4', '#7aa8c4', '#3a5a74'] });
    }
    if (k > 2.4 && v.swEye !== n && n % 2 === 0) {
      v.swEye = n;
      const e = msStage(v, v.p, J => J.H(0.6, -1.0));
      Fx.star({ x: Math.round(e.x), y: Math.round(e.y), t0: t, life: 0.18, size: 2 });
    }
  };
}

// ---------------------------------------------------------------- struck while still: the stillness breaks
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'swWake' && e.unit) {
      const v = this.of(e.unit);
      if (v) {
        const T = e.t + 0.04;
        Fx.ring({ x: v.x - 2, y: v.y + 1, r0: 4, r1: 52, ry: 0.28, t0: T, life: 0.5, tones: MS_FXC.ring });
        Fx.ring({ x: v.x - 2, y: v.y + 1, r0: 2, r1: 30, ry: 0.28, t0: T + 0.12, life: 0.45, tones: MS_FXC.ring });
        const eye = v.p ? msStage(v, v.p, J => J.H(0.6, -1.0)) : { x: v.x - 16, y: v.y - 98 };
        Fx.star({ x: Math.round(eye.x), y: Math.round(eye.y), t0: T, life: 0.22, size: 5 });
        this.lights.push({ x: eye.x, y: eye.y, r: 26, col: [160, 230, 255], a: 0.45, t0: T, life: 0.25 });
        Sfx.play('msCroak', T - e.t);
        this.num(e.unit, null, 0, 'STILL WATER', 'slow', T + 0.05);
      }
    }
    return r;
  };
}

// ---------------------------------------------------------------- the counter's effects
{
  const ax0 = ART.stalker.actFx;
  ART.stalker.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'swLunge') return ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), tv = V.of(a.target);
    if (!av || !tv) return;
    const T0 = a.t0, b = a.blows[0], st = V.strikeAt(a), live = !(a.done && a.bi < 1);
    const splash = (key, at, x, n, s) => { if (due(key, at)) { Fx.kind('msSplash', { x, y: av.y + 1, t0: at, life: 0.6, n, s, seed: 5 + key.length * 7 }); Sfx.play('msStep', at - t); } };
    // the foot coming down, the wingbeat that hops it out of the mist (spray thrown back), the landing in the coil
    splash('foot', T0 + 0.1, a.actor.x - dir * 2, 6, 0.6);
    if (due('beat', T0 + 0.3)) { Sfx.play('msFlap', T0 + 0.3 - t); Fx.dust({ x: a.actor.x - dir * 4, y: av.y, dir: -dir, n: 4, t0: T0 + 0.3 }); }
    splash('up', T0 + 0.32, a.actor.x, 10, 1);
    if (!live) return;
    splash('down', b.L - 0.44, lerp(a.actor.x, st.x, 0.5), 9, 0.9);
    if (due('glint', b.L - 0.2)) {
      const q2 = msStage(av, ART.stalker.poses.lgCoil3, msBeakTip);
      Fx.star({ x: Math.round(q2.x), y: Math.round(q2.y), t0: b.L - 0.2, life: 0.14, size: 4 });
      Sfx.play('ting', b.L - 0.2 - t);
    }
    splash('leap', b.L - 0.08, lerp(a.actor.x, st.x, 0.5), 11, 1.1);
    if (due('hit', b.L)) {
      Fx.kind('msShards', { x: tv.x + dir * 2, y: tv.y - 20, dir, n: 12, floorY: tv.y + 2, t0: b.L, life: 0.8, seed: 29 + (a.actor.id || 0) });
      Fx.ring({ x: tv.x, y: tv.y - 20, r0: 3, r1: 20, ry: 0.9, t0: b.L, life: 0.24, tones: MS_FXC.ring });
      V.lights.push({ x: tv.x, y: tv.y - 20, r: 50, col: [160, 230, 255], a: 0.4, t0: b.L, life: 0.25 });
      V.shake = { t0: b.L, amp: 3 };
      Sfx.play('msStab', b.L - t);
    }
    splash('land', b.L + 1.42, a.actor.x, 9, 0.9);
  };
}

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Mire Stalker's renewal
// Cold water and a beak. It stands in water nobody else can see: every foot it puts down throws up a crown of it, its
// talons leave three raked lines of ice, the gust runs along the floor as a low wall of frozen needles that stands up in
// spikes where it arrives, and the beak goes in as one long straight line with ice driven out of the far side. Frost
// stays on the floor after. It sits here, after the still water, so the counter's lunge is covered too.
{
  const X = A1FX, IC = ['#ffffff', '#c8f2ff', '#78c4e4', '#3a7aa4', '#12304a'], SP = ['#0e2438', '#4a8cb4', '#a8e0f4', '#ffffff'], FOG = ['#a8bccc', '#71879c', '#465a70'];
  // a crown of water: jets thrown up in a ring, leaning out, a bead at each tip, and two ripples running off across the floor
  FX_KINDS.a1msCrown = (q, e, u, dt) => {
    const R = e.r, up = Math.sin(Math.PI * Math.min(1, u * 1.35));
    for (let i = 0; i < 2; i++) { const k = clamp(u * 1.3 - i * 0.22, 0, 1); if (k > 0 && k < 1) X.band(q, e.x, e.y + 1, R * (0.5 + 1.8 * easeOut(k)), 2.5 * (1 - k * 0.5), 0, 360, 0.28, 1, [IC[0], IC[1], IC[2]], clamp((k - 0.3) / 0.7, 0, 1), e.seed + i); }
    if (u < 0.75) for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + e.seed, cs = Math.cos(an), h = hash2(i, 1, e.seed), L = R * (0.7 + 0.8 * h) * up, x = e.x + cs * R * (0.45 + 0.5 * u), y = e.y + Math.sin(an) * R * 0.25, tilt = -90 + cs * (22 + 40 * u); if (L < 2) continue;
      X.shard(q, x, y, tilt, L, 3.5, [null, IC[3], IC[2], IC[1]], 0.75); const tx = x + Math.cos(tilt * D2R) * (L + 2), ty = y + Math.sin(tilt * D2R) * (L + 2); X.px(q, tx, ty, IC[0]); X.px(q, tx, ty + 1, IC[1]); }
    for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed + 5), x = e.x + (h(1) - 0.5) * R * 5 * dt, vy = 60 + 90 * h(2), y = e.y - vy * dt + 230 * dt * dt; if (y > e.y + 2) continue; const v = -vy + 460 * dt; X.ln(q, x, y - clamp(v / 40, -3, 3), x, y, i % 2 ? IC[1] : IC[2]); }
  };
  // the talons: three raked lines of ice through him, curved with the leg, splintering at the ends
  FX_KINDS.a1msRake = (q, e, u) => {
    const go = easeOut(Math.min(1, u * 5)), k = clamp((u - 0.3) / 0.7, 0, 1);
    for (let s = 0; s < 3; s++) { const ox = (s - 1) * e.r * 0.5, n = 26; for (let i = 0; i < n * go; i++) { const f = i / (n - 1), w = Math.max(1, Math.round((1 - k) * 5 * Math.sin(Math.PI * Math.min(1, f + 0.12)))), x = e.x + ox + e.dir * (Math.sin(f * 2.2) * e.r * 0.7 - e.r * 0.3), y = e.y - e.r * 1.1 + f * e.r * 2.2; if (hash2(i >> 1, s, e.seed) < k * 1.1) continue;
      q.fillStyle = IC[3]; q.fillRect(Math.round(x - w / 2) - 1, Math.round(y), w + 2, 2); q.fillStyle = u < 0.25 ? IC[0] : IC[1]; q.fillRect(Math.round(x - w / 2), Math.round(y), w, 2); } }
    for (let i = 0; i < 7; i++) { const h = j => hash2(i, j, e.seed), d = easeOut(u) * e.r * (1 + h(1)); X.shard(q, e.x + e.dir * d * 0.9 + (h(2) - 0.5) * 8, e.y + (h(3) - 0.4) * e.r * 1.4 + u * u * 22, i * 50 + u * 260, (4 + 5 * h(4)) * (1 - k), 3.5, SP); }
  };
  // ice standing up out of the floor: long clear spikes leaning out, up in a blink, then cracked off and gone to chips
  FX_KINDS.a1msSpikes = (q, e, u, dt) => {
    const up = dt < 0.07 ? easeOut(dt / 0.07) : 1, brk = clamp((dt - e.hold) / 0.3, 0, 1);
    for (const b of [1, 0]) for (let i = 0; i < e.n; i++) { const f = e.n > 1 ? i / (e.n - 1) - 0.5 : 0, h = hash2(i, b, e.seed), L = e.r * (0.6 + 0.8 * h) * (1.15 - Math.abs(f)) * up * (1 - brk * 0.5); if (brk > 0.3 + 0.7 * h) continue;
      X.shard(q, e.x + f * e.r * 2, e.y + (b ? -3 : 2), -90 + f * 76 + e.dir * 10, L, b ? 8 : 6, dt < 0.08 ? [IC[3], IC[1], IC[0], IC[0]] : b ? [IC[4], IC[3], IC[2], IC[1]] : SP, 1 - brk); }
    if (brk > 0) X.debris(q, { x: e.x, y: e.y - e.r * 0.5, n: e.n + 5, sp: 70, up: 70, w: e.r, fy: e.y + 2, size: 3.5, seed: e.seed + 2, lie: 0.4 }, dt - e.hold, SP);
  };
  // frost left on the floor: feathered arms out from the middle, each with its barbs, growing then fading from the ends in
  FX_KINDS.a1msFrost = (q, e, u, dt) => {
    const go = easeOut(Math.min(1, dt / 0.25)), gone = clamp((u - 0.55) / 0.45, 0, 1), n = e.n || 9;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + e.seed, L = e.r * (0.6 + 0.5 * hash2(i, 1, e.seed)) * go * (1 - gone * 0.7), cs = Math.cos(a), sn = Math.sin(a) * 0.32; X.ln(q, e.x, e.y, e.x + cs * L, e.y + sn * L, u < 0.15 ? IC[0] : IC[2], gone > 0.5 ? 0.5 : 1);
      for (let d = 5; d < L; d += 5) for (const s of [-1, 1]) { const b = a + s * 0.9, l = (1 - d / L) * 7 + 1; X.ln(q, e.x + cs * d, e.y + sn * d, e.x + cs * d + Math.cos(b) * l, e.y + sn * d + Math.sin(b) * 0.32 * l, u < 0.3 ? IC[2] : IC[3], gone > 0.5 ? 0.25 : 0.75); } }
  };
  FX_FLOOR.add('a1msFrost');
  // the gust: a low wall of frozen air going along the floor, needles of ice flying level in it, frost fog at its foot
  FX_KINDS.a1msFront = (q, e, u, dt) => {
    const k = clamp(dt / e.run, 0, 1), k2 = clamp((dt - e.run) / (e.life - e.run), 0, 1), x = lerp(e.x0, e.x1, k) + e.dir * k2 * 26;
    for (let i = 0; i < 22; i++) { const h = j => hash2(i, j, e.seed), b = h(1) * 46 * Math.min(1, k * 2), hh = h(2) * 30 * (1 - b / 80), L = 8 + 12 * h(3); if (k2 > h(4)) continue; const y = e.y - 3 - hh + Math.sin(dt * 18 + i) * 1.5; X.shard(q, x - e.dir * b, y, e.dir > 0 ? 2 : 178, L, i % 4 ? 2.5 : 4, [null, IC[3], i % 2 ? IC[1] : IC[2], IC[0]]); }
    for (let i = 0; i < 12; i++) { const b = i * 5 * Math.min(1, k * 2), h = hash2(i, 9, e.seed); X.puff(q, x - e.dir * (b + 4), e.y - 2 - h * 6, 3 + 4 * h, clamp(0.1 + i * 0.04 + k2, 0, 1), FOG, e.seed + i, 0.5); }
  };
  // a wingbeat's draught: long barbs of cold air fanned out the way the wing went, like its own feathers
  FX_KINDS.a1msBeat = (q, e, u) => {
    const go = easeOut(Math.min(1, u * 3)), k = clamp((u - 0.3) / 0.7, 0, 1);
    for (let i = 0; i < 7; i++) { const f = i / 6 - 0.5, an = (e.up ? -f * 120 : f * 120) + 12, d = e.r * (0.25 + 0.7 * go), cs = Math.cos(an * D2R) * e.dir, sn = Math.sin(an * D2R); X.shard(q, e.x + cs * d, e.y + sn * d, Math.atan2(sn, cs) / D2R, e.r * (1.25 - Math.abs(f)) * (1 - k * 0.7), 5 * (1 - k * 0.5), [null, IC[3], IC[2], i === 3 ? IC[0] : IC[1]], k > 0.5 ? 0.5 : 0.75); }
  };
  // the beak: one long line through him, white at the core, and the air split to either side of it
  FX_KINDS.a1msSpear = (q, e, u) => {
    const go = easeOut(Math.min(1, u * 6)), k = clamp((u - 0.25) / 0.75, 0, 1), f = e.dir > 0 ? 0 : 180, L = e.len;
    X.shard(q, e.x + e.dir * (26 * go), e.y, f + 180, L * (1 - k * 0.5), 9 * (1 - k), [null, IC[3], IC[1], IC[0]]); X.shard(q, e.x + e.dir * 24 * go, e.y, f, 24 * (1 - k), 8 * (1 - k), [null, IC[2], IC[0], IC[0]]);
    for (const s of [-1, 1]) { const y = e.y + s * (4 + 9 * easeOut(u)); X.ln(q, e.x - e.dir * L * 0.7 * (1 - k), y - s * 2, e.x + e.dir * 8, y, IC[2], 0.75, 2); }
    for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed), a = (h(1) - 0.5) * 50, d = easeOut(u) * (18 + 30 * h(2)); X.shard(q, e.x + e.dir * (6 + Math.cos(a * D2R) * d), e.y + Math.sin(a * D2R) * d + u * u * 16, e.dir > 0 ? a : 180 - a, (9 + 10 * h(3)) * (1 - k), 5 * (1 - k * 0.6), SP); }
  };
  // cold drawn in along the beak as it coils: short lines closing on the tip
  FX_KINDS.a1msCoil = (q, e, u) => { const c = e.v.p ? msStage(e.v, e.v.p, msBeakTip) : X.at(e); for (let i = 0; i < 12; i++) { const h = j => hash2(i, j, e.seed), k = (u * 2.2 + h(1)) % 1, a = h(2) * TAU, d = (1 - easeIn(k)) * e.r; if (u > 0.85 && k < 0.3) continue; X.ln(q, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, c.x + Math.cos(a) * (d + 6 * (1 - k) + 2), c.y + Math.sin(a) * (d + 6 * (1 - k) + 2), k > 0.6 ? IC[0] : IC[2]); } if (u > 0.5) { const s = (u - 0.5) * 2; for (const g of [0, 90, 180, 270]) X.shard(q, c.x, c.y, g, 9 * s, 3, [null, IC[2], IC[1], IC[0]]); } };
  X.ghosts(ART.stalker, '#4a8cb4', { msKicks: [-0.2, 0.4], msBuffet: [-0.2, 0.36], msLunge: [-0.1, 0.06], swLunge: [-0.3, 0.06] });

  const ax0 = ART.stalker.actFx;
  ART.stalker.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const st = a.move.ranged ? a.actor : V.strikeAt(a), G = [150, 220, 255], sd = 700 + ((a.t0 * 10) | 0), T0 = a.t0;
    const put = (k, T, kind, o, glow) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ dir, t0: T, seed: sd + k.length * 3 + k.charCodeAt(k.length - 1) }, o)); if (glow) X.glow(V, { x: o.x, y: o.y, r: glow, col: G, a: 0.34, t0: T }); } };
    const crown = (k, T, x, y, r) => put('c' + k, T, 'a1msCrown', { x, y, r, life: 0.6 });
    if (id === 'msHide') { crown('u', T0 + 0.22, a.actor.x, a.actor.y, 13); crown('d', T0 + 0.82, a.actor.x, a.actor.y, 22); put('f', T0 + 0.84, 'a1msFrost', { x: a.actor.x, y: a.actor.y + 1, r: 40, n: 11, life: 2.4 }); }
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (id === 'msKicks') {
        if (!i) { crown('u', T0 + 0.2, a.actor.x, a.actor.y, 14); crown('i', T0 + 0.86, st.x, st.y, 14); }
        if (i < 2) put('r' + i, L - 0.02, 'a1msRake', { x: c.x, y: c.y, r: 12, life: 0.4 }, 40);
        else { put('r', L - 0.03, 'a1msRake', { x: c.x, y: c.y, r: 17, life: 0.46 }, 60); crown('s', L, c.fx, c.fy + 1, 26); put('k', L, 'a1msSpikes', { x: c.fx - dir * 2, y: c.fy + 1, r: 17, n: 5, hold: 0.28, life: 1.1 }); put('f', L, 'a1msFrost', { x: c.fx, y: c.fy + 1, r: 34, life: 2 }); }
      }
      if (id === 'msGust') {
        const T = L - 0.2; put('w' + i, T - 0.02, 'a1msBeat', { x: av.x + dir * 18, y: a.actor.y - 46, r: 26, life: 0.36 }); put('g' + i, T, 'a1msFront', { x0: a.actor.x + dir * 24, x1: c.fx, y: a.actor.y + (c.fy - a.actor.y), run: 0.2, life: 0.62 });
        put('k' + i, L, 'a1msSpikes', { x: c.fx, y: c.fy + 1, r: i ? 24 : 18, n: i ? 7 : 5, hold: 0.4, life: 1.3 }, i ? 60 : 46); put('f' + i, L, 'a1msFrost', { x: c.fx, y: c.fy + 1, r: i ? 38 : 26, life: 1.8 });
      }
      if (id === 'msBuffet') {
        if (!i) { crown('u', T0 + 0.14, a.actor.x, a.actor.y, 14); }
        put('b' + i, L - 0.03, 'a1msBeat', { x: c.x, y: c.y, r: i ? 26 : 20, up: !i, life: 0.4 }, i ? 52 : 38); if (i) { crown('s', L, c.fx, c.fy + 1, 18); put('f', L, 'a1msFrost', { x: c.fx, y: c.fy + 1, r: 24, n: 7, life: 1.4 }); }
      }
      if (id === 'msLunge' || id === 'swLunge') {
        const long = id === 'msLunge'; if (due('43z', L - (long ? 1.0 : 0.34))) { const m = msStage(av, av.p || ART.stalker.poses.idle, msBeakTip); Fx.kind('a1msCoil', { v: av, ox: m.x - av.x, oy: m.y - av.y, r: 26, t0: L - (long ? 1.0 : 0.34), life: long ? 0.8 : 0.26, seed: sd }); X.glow(V, { follow: av, r: 50, col: G, a: 0.24, t0: L - (long ? 1.0 : 0.34), life: long ? 0.8 : 0.26, grow: true }); }
        crown('l', L - 0.08, lerp(a.actor.x, st.x, 0.5), st.y, 20); put('s', L - 0.03, 'a1msSpear', { x: c.fx, y: c.y, len: 92, life: 0.5 }, 76); put('k', L + 0.03, 'a1msSpikes', { x: c.fx + dir * 16, y: c.fy + 1, r: 25, n: 7, hold: 0.5, life: 1.4 }); put('f', L, 'a1msFrost', { x: c.fx + dir * 8, y: c.fy + 1, r: 44, n: 11, life: 2.4 });
      }
    });
  };
}
