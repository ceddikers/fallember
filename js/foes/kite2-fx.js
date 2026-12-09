'use strict';
// THE STORM KITE: THE GLIDE LINE, how it looks (plan 30; the rule is js/foes/kite2-moves.js). Loaded after js/foes/kite.js.
//  - as its turn ends it flicks a spark from its body down to the floor, and from there a line of static creeps out
//    across the floor along the path it will take: faint, broken, crackling, with a spark now and then running along
//    it. It stays until the Kite's next turn, then brightens as it goes, and is gone once the Kite has passed.
//  - one swapped in steps in beside it: OFF THE LINE.

const KG_TONES = ['#f2f8ff', '#a8d4ff', '#5a92d8', '#26406e'];

Object.assign(FX_KINDS, {
  // The line: from (x0, y0) to (x1, y1) on the floor, drawn out from the end nearest the Kite over half a second
  kgLine(q, e, u, dt) {
    const K = e.u, F = View.F, L = e.L, T = e.t0 + dt;
    const A = F && F.act && F.act.actor === K ? F.act : null, past = A && (A.blows.length ? T > A.blows[A.blows.length - 1].L + 0.12 : T > A.t0 + (A.move.kgPass || 1));
    if (!F || K.down || K.mem.kg !== L || past) {
      // gone: when the Kite has gone through it, it fades out quickly
      if (e.goneT == null) e.goneT = T;
      if (T - e.goneT > 0.25) { e.life = 0; return; }
    }
    const fade = e.goneT != null ? 1 - (T - e.goneT) / 0.25 : 1;
    const a = F && F.act && F.act.actor === K ? F.act : null;
    // it brightens as the Kite's move comes
    const hot = a ? clamp((T - a.t0) / 0.5, 0, 1) : 0;
    const near = Math.hypot(L.x0 - K.x, L.y0 - K.y) <= Math.hypot(L.x1 - K.x, L.y1 - K.y);
    const sx = near ? L.x0 : L.x1, sy = near ? L.y0 : L.y1, ex = near ? L.x1 : L.x0, ey = near ? L.y1 : L.y0;
    const len = Math.hypot(ex - sx, ey - sy), ux = (ex - sx) / len, uy = (ey - sy) / len, grow = easeOut(clamp(dt / 0.5, 0, 1)) * len;
    const tick = Math.floor(T * 15), n = Math.floor(grow);
    for (let i = 0; i < n; i++) {
      // dashes of 5 with gaps of 3, the gaps shifting slowly along it (the static crawls)
      const ph = (i + Math.floor(T * 8)) % 8;
      if (ph >= 5 && hot < 0.6) continue;
      const j = hash2(i, tick, 41), x = Math.round(sx + ux * i + -uy * (j - 0.5) * 1.6), y = Math.round(sy + uy * i + ux * (j - 0.5) * 1.6);
      // faint: most pixels drop out until its turn; the head of the drawing is bright
      const head = n - i < 6 && dt < 0.6;
      if (!head && hash2(i, tick >> 1, 43) > (0.6 + 0.4 * hot) * fade) continue;
      fxPx(q, x, y, head || j < 0.08 + 0.2 * hot ? KG_TONES[0] : j < 0.5 ? KG_TONES[1] : KG_TONES[2]);
      if (hot > 0.3 && j > 0.8) fxPx(q, x, y + 1, KG_TONES[3]);
    }
    // a spark running along it now and then, and little forks off it
    if (dt > 0.5 && fade > 0.5) {
      const r = (T * (0.9 + hot * 1.5)) % 1.6;
      if (r < 1) {
        const k = r * len, x = sx + ux * k, y = sy + uy * k;
        fxPx(q, Math.round(x), Math.round(y) - 1, KG_TONES[0]); fxPx(q, Math.round(x - ux), Math.round(y - uy) - 1, KG_TONES[1]);
        if (hash2(tick, 3, 47) < 0.5) { fxPx(q, Math.round(x + 1), Math.round(y) - 2, KG_TONES[1]); fxPx(q, Math.round(x + 2), Math.round(y) - 3, KG_TONES[2]); }
      }
      for (let f = 0; f < 2; f++) {
        if (hash2(tick, f, 49) > 0.35 + hot * 0.4) continue;
        const k = hash2(tick, f, 51) * len, x = sx + ux * k, y = sy + uy * k, s = hash2(tick, f, 53) < 0.5 ? -1 : 1;
        for (let m = 1; m < 4; m++) fxPx(q, Math.round(x + m * 0.6 * s), Math.round(y - m), m === 1 ? KG_TONES[1] : KG_TONES[2]);
      }
    }
  },
});

Object.assign(SOUNDS, {
  // the line drawn: a dry crackle running away across the floor
  kgDraw(S, t) {
    S.noise(t, 0.5, { filter: 'bandpass', f0: 3000, f1: 1600, q: 3, gain: 0.04, attack: 0.02 });
    for (let i = 0; i < 5; i++) S.burst(t + i * 0.09 + (i % 2) * 0.02, { dur: 0.012, f: 3600 - i * 300, q: 2, gain: 0.05 - i * 0.006 });
  },
});

{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'kgLine') {
      const K = e.unit, kv = this.of(K), L = e.line, T = e.t + 0.15;
      if (kv) {
        const near = Math.hypot(L.x0 - K.x, L.y0 - K.y) <= Math.hypot(L.x1 - K.x, L.y1 - K.y), fx = near ? L.x0 : L.x1, fy = near ? L.y0 : L.y1;
        const hov = (kv.p && kv.p.hov != null ? kv.p.hov : 30) * (typeof KT_S !== 'undefined' ? KT_S : 1);
        Fx.kind('ktBolt', { x0: kv.x, y0: kv.y - hov, x1: fx, y1: fy, t0: e.t, life: 0.24, k: 0.35, seed: 400 + (L.n || 0) });
        this.lights.push({ x: fx, y: fy, r: 26, col: [120, 180, 255], a: 0.22, t0: e.t + 0.1, life: 0.3 });
      }
      Sfx.play('kgDraw', T - e.t);
    }
    if (e.type === 'kgAside') this.num(e.unit, null, 0, 'OFF THE LINE', 'haste', e.t + 0.6);
    return r;
  };
}
// the line itself is kept by the Kite as it stands by (so one drawn as the fight is made is there from the start)
{
  const ifx0 = ART.kite.idleFx;
  ART.kite.idleFx = function (v, t) {
    if (ifx0) ifx0.call(this, v, t);
    const L = v.u.mem && v.u.mem.kg;
    if (L && v.kgL !== L) { v.kgL = L; Fx.kind('kgLine', { u: v.u, L, t0: Math.max(0, t), life: 600, floor: true }); }
  };
}
