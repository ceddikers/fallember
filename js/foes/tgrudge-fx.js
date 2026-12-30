'use strict';
// THE TUSKER'S GRUDGE: how it looks (plan 30; its rule is js/foes/tgrudge-moves.js). Loaded after js/tusker.js.
//  - marked: it glares round at them and snorts, and its bristles stay up while it holds the grudge;
//  - the thought bubble (the user's idea): a little cloud over its head with the face of the one it is thinking about,
//    three puffs rising to it from its head; it reddens with its rage, and at rage 2 steam puffs off it;
//  - lost (the one it wanted was swapped out): the face in the bubble pops into a question mark and it snorts;
//  - Rampage: it trots off the stage, the ground rumbles, and it comes back at a full gallop in a trail of dust,
//    straight through them, wheels and comes back through.

Object.assign(TUSK_POSES, {
  tkGlare: tuskPose({ head: 10, hyaw: -20, hackle: 1, ear: 1, crouch: 2, lean: -2, yaw: 12, tail: 40 }),
  tkSnortUp: tuskPose({ head: 26, hackle: 1, ear: 0.6, lean: -5, tail: 60, yaw: 8 }),
  tkTurnOff: tuskPose({ adv: -0.05, yaw: 180, crouch: 2, head: 4, tail: 40, hackle: 1, ear: 0.6 }),
  tkTrotOff: tuskPose({ adv: -1.3, yaw: 180, gal: 0.7, head: -8, tail: 50, hackle: 1, lean: 3, ear: 0.5 }),
  tkOff: tuskPose({ adv: -1.7, yaw: 180, gal: 1, head: -10, tail: 50, hackle: 1, lean: 4 }),
  tkOffTurn: tuskPose({ adv: -1.7, yaw: 0, crouch: 3, head: -20, tail: 30, hackle: 1, ear: 1 }),
  tkOffSet: tuskPose({ adv: -1.65, lean: 9, crouch: 7, head: -32, hackle: 1, ear: 1, tail: -40, bx: -8, gal: 1 }),
  tkRun: tuskPose({ adv: 0.93, lean: 9, crouch: 3, head: -28, hackle: 1, ear: 1, tail: 60, gal: 1, bx: 3 }),
  tkThrough: tuskPose({ adv: 1.85, lean: 8, crouch: 3, head: -22, hackle: 1, ear: 1, tail: 60, gal: 1, bx: 2 }),
  tkSkid: tuskPose({ adv: 2.05, lean: -6, crouch: 6, head: 8, tail: -30, bx: -8, hackle: 1 }),
  tkWheel: tuskPose({ adv: 2.0, yaw: 180, crouch: 4, head: -18, lean: 6, tail: 50, hackle: 1, ear: 1, gal: 0.6 }),
  // (v0.86.1) the second pass, from behind: its tusks meet him as the blow lands (at 1.24 its middle was already over him,
  // 0.37 s before the hit; the user: "their hit makes just no sense")
  tkRunB: tuskPose({ adv: 1.7, yaw: 180, lean: 9, crouch: 3, head: -28, hackle: 1, ear: 1, tail: 60, gal: 1, bx: 3 }),
  tkRamB: tuskPose({ adv: 1.66, yaw: 180, lean: 5, crouch: 2, head: -12, hackle: 1, tail: 30, gal: 0.6, bx: 4 }),
  tkPastB: tuskPose({ adv: 0.35, yaw: 180, lean: 8, crouch: 3, head: -20, hackle: 1, tail: 60, gal: 1 }),
  tkSkidB: tuskPose({ adv: 0.05, yaw: 180, lean: -6, crouch: 6, head: 6, tail: -30, bx: -7, hackle: 0.8 }),
  tkTurnBack: tuskPose({ adv: 0, yaw: 90, crouch: 2, head: 4, tail: 30, hackle: 0.6 }),
});
{
  // holding a grudge: bristles up (higher with rage), and a glare and a snort when it picks its mark
  const id0 = ART.tusker.idle;
  ART.tusker.idle = function (p, t, id, c) {
    id0.call(this, p, t, id, c);
    const u = c && c.u, m = u && u.mem;
    if (!m || !tkOn(u) || !m.mark) return;
    p.hackle = Math.max(p.hackle || 0, 0.5 + 0.25 * Math.min(2, m.rage || 0));
    const k = m.markT != null ? t - m.markT : 9;
    if (k >= 0 && k < 1.1) { const g = bump(k, 0.45, 0.55); p.hyaw -= 24 * g; p.head += 14 * g; p.ear = Math.max(p.ear, g); p.lean -= 3 * g; }
  };
  // (view.js gives idle a context; it doesn't say which unit: idleCtx is wrapped to add it)
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); c.u = v.u; return c; };
}

// ---------------------------------------------------------------- the thought bubble
const TK_RAGE = [['#cfc4b4', '#4a4038'], ['#e0aa7c', '#6a3a20'], ['#d8644a', '#5a1a12']];          // (2026-12-13: it glowed white until the face could not be seen; now on the interface, left of the name bar)
function tkBubble(q, V, v, u, t) {
  const m = u.mem, lost = m.lostT != null && t - m.lostT < 1.6, who = lost ? m.lostWho : m.mark;
  if (!who) return;
  const t0 = lost ? m.lostT : m.markT, k = clamp((t - t0) / 0.3, 0, 1), pop = k < 1 ? easeOut(k) * (1 + 0.2 * Math.sin(k * Math.PI)) : 1;
  const out = lost ? clamp((t - m.lostT - 1.2) / 0.4, 0, 1) : 0;
  if (out >= 1) return;
  const rg = Math.min(2, m.rage || 0), [fill, rim] = TK_RAGE[rg], head = V.toUI(v.x - 40, v.y - 46), hx = head.x, hy = head.y, up = V.toUI(v.x, v.y - 84);
  // (2026-12-23) beside its own name bar, or over the left end of it when a neighbour's name is there: at a set distance from its back it stood on the next enemy, who seemed to be the one with the grudge
  let bx = Math.round(up.x - 68), by = Math.round(up.y - 4);
  const TG = typeof TAG_AT !== 'undefined' && TAG_AT[u.id], hw = w => Math.max(32, uiTextW(w.name) / 2 + 4);
  if (TG && plateClock() - TG.w < 0.5) {
    bx = Math.round(TG.x - hw(u) - 17); by = Math.round(TG.y + 2);
    if (V.F.units.some(o => { const Z = o !== u && o.side === 'enemy' && !o.down && TAG_AT[o.id]; return Z && plateClock() - Z.w < 0.5 && Z.x + hw(o) > bx - 16 && Z.x - hw(o) < bx + 16 && Math.abs(Z.y - by) < 24; })) { bx = Math.round(TG.x - hw(u) + 12); by = Math.round(TG.y - 24); }
  }
  const R = Math.round(13 * pop * (1 - out));
  if (R < 2) return;
  const blob = (cx, cy, r, c, e) => {
    // The cloud is drawn on the unscaled HUD. Each solid circle has one
    // continuous row of pixels satisfying dx² + dy² <= r² at each height.
    if (c === e) {
      q.fillStyle = c;
      for (let dy = -r; dy <= r; dy++) {
        const dx = Math.floor(Math.sqrt(r * r - dy * dy));
        q.fillRect(Math.round(cx - dx), Math.round(cy + dy), 2 * dx + 1, 1);
      }
      return;
    }
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const d = dx * dx + dy * dy;
      if (d > r * r) continue;
      q.fillStyle = d > (r - 1.2) * (r - 1.2) ? e : c;
      q.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
    }
  };
  // the three puffs rising from its head to the cloud
  [[0.25, 2], [0.5, 3], [0.75, 4]].forEach(([f, r]) => blob(lerp(hx, bx - 6, f), lerp(hy, by + R, f), Math.max(1, Math.round(r * pop)), fill, rim));
  // the cloud: a lumpy ring of puffs round a middle, drawn as one body
  q.globalAlpha = 1;
  const lumps = [[-R * 0.7, -R * 0.35, R * 0.62], [0, -R * 0.62, R * 0.7], [R * 0.72, -R * 0.3, R * 0.6], [R * 0.75, R * 0.35, R * 0.55], [0, R * 0.5, R * 0.62], [-R * 0.75, R * 0.35, R * 0.55], [0, 0, R * 0.85]];
  for (const [dx, dy, r] of lumps) blob(bx + dx, by + dy, Math.round(r), rim, rim);
  for (const [dx, dy, r] of lumps) blob(bx + dx, by + dy, Math.max(1, Math.round(r) - 1), fill, fill);
  // the face it thinks about (their portrait sprite's face), or the question mark when they're gone
  const S = Math.round(16 * pop * (1 - out));
  if (S >= 6) {
    if (lost && t - m.lostT > 0.25) {
      const Q = ['.aaa.', 'a...a', '...a.', '..a..', '.....', '..a..'];
      for (let r = 0; r < Q.length; r++) for (let c = 0; c < 5; c++) if (Q[r][c] === 'a') { q.fillStyle = '#5a2a1a'; q.fillRect(bx - 5 + c * 2, by - 6 + r * 2, 2, 2); }
    } else if (typeof Portraits !== 'undefined') {
      const st = Portraits.of(who), A = ART[KITS[who.kind].art], f = A.face || { x: 0, y: -30 };
      const sx = clamp(Math.round(f.x - st.ox - S / 2), 0, Math.max(0, st.w - S)), sy = clamp(Math.round(f.y - st.oy - S / 2), 0, Math.max(0, st.h - S));
      q.drawImage(st.c, sx, sy, S, S, Math.round(bx - S / 2), Math.round(by - S / 2), S, S);
    }
  }
  // rage 2: steam off the cloud, and off its snout
  if (rg >= 2) for (let i = 0; i < 3; i++) {
    const s = ((t * 1.4 + i / 3) % 1), x = bx + R + 2 + i * 2 + s * 4, y = by - R * 0.4 - s * 12;
    q.globalAlpha = 1 - s; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  q.globalAlpha = 1;
}
{
  const d0 = HeroFx.drawUI;
  HeroFx.drawUI = function (t) {
    const r = d0.call(this, t), q = UI.g, V = View;
    if (V.F && !App.noHud && !(V.F.act && V.F.act.actor.side === 'hero')) for (const u of V.F.units) {
      if (!tkOn(u) || u.down || (u.mem.markT == null && u.mem.lostT == null)) continue;
      if (typeof PairScene !== 'undefined' && PairScene.S && !PairScene.S.returned) continue;          // (not over a scene: it would sit on the action)
      const v = V.of(u); if (!v || v.alpha <= 0 || (V.F.act && V.F.act.actor === u && V.F.act.move.tkRampage)) continue;
      tkBubble(q, V, v, u, t);
    }
    return r;
  };
}

// ---------------------------------------------------------------- what the engine says: a new mark, one lost
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, v = u && this.of(u);
    if (e.type === 'tkMark' && v) {
      if (e.mark) { Sfx.play('tSnort', 0.35); Fx.dust({ x: v.x - 56, y: v.y - 22, dir: -1, n: 4, t0: e.t + 0.4 }); }
    }
    if (e.type === 'tkLost' && v) {
      u.mem.lostT = e.t; u.mem.lostWho = e.mark;
      Sfx.play('tSnort', 0.1); Sfx.play('tSnort', 0.5);
      this.num(u, null, 0, 'LOST THEM', 'slow', e.t + 0.1);
    }
    return r;
  };
}

// ---------------------------------------------------------------- Rampage's effects
{
  const ax0 = ART.tusker.actFx;
  ART.tusker.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'tkRampage') return ax0 ? ax0.call(this, V, a, t, due, dir) : undefined;
    const av = V.of(a.actor), t0 = a.t0;
    if (due('squeal', t0 + 0.62)) { Sfx.play('tSquealC', t0 + 0.62 - t); V.shake = { t0: t0 + 0.62, amp: 1 }; }
    // off the stage: the ground rumbles as it comes round, louder and louder
    for (let i = 0; i < 8; i++) { const T = t0 + 2.05 + i * 0.16; if (due('drum' + i, T)) { Sfx.play('hoof', T - t); if (i > 3) V.shake = { t0: T, amp: 1 + (i - 3) * 0.5 }; } }
    // a trail of dust behind it at a gallop
    if (t > t0 + 2.7 && t < a.blows[a.blows.length - 1].L + 0.7) {
      const n = Math.floor((t - t0) * 12);
      if (due('dt' + n, t)) { const back = (av.p && av.p.yaw > 90) ? -1 : 1; Fx.dust({ x: av.x + back * 30, y: av.y, dir: back, n: 4, t0: t }); if (n % 2) Sfx.play('hoof', 0); }
    }
    a.blows.forEach((b, i) => {
      const tv = V.of(b.tgt || a.target);
      if (due(i + 'hit', b.L)) {
        V.shake = { t0: b.L, amp: 5 };
        Fx.sparks({ x: tv.x + (i ? -8 : 8), y: tv.y - 22, t0: b.L, n: 12, dx: i ? 1 : -1, dy: -0.6, tones: ['#fff4dc', '#ffc062', '#a8501a'] });
        for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 14, y: tv.y, dir: dd, n: 8, t0: b.L });
      }
    });
  };
}
