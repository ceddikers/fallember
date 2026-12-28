'use strict';
// THE ARENA, IRON, ROUND 1: WHERE THE LAST TRAIN STOPS. Loads after fields-arena-people.js. Names start with tmf.
//   FIELDS.arrail      a black floor with nothing on it, smoke, and a station clock where the moon should be. It's one minute to twelve
//   FIELDS.arrailup    from the half on: the smoke's lit blue from under it, and the whole edge of the world burns
//   FIELDS.arrailend   after the big move: the clock's cracked, and there's a bit of morning behind it
//     .parts.track     the rails and what they lie on, 672 wide: { c, ox, oy }, put down by its far rail (its near one is TMF.gap under that)
//     .parts.tie       one sleeper by itself · .parts.railUp the same rails without a floor under them (for the ones in the air)
// The hands of the clock, the trains and everything that burns are drawn live (js/foes/ar-terminus-fx.js)
const TMF = { hz: 198, clock: [124, 106, 50], y: 250, gap: 18 };
{
  const SK = axfR(['#02030a', '#050916', '#0a1226', '#121e3a', '#1e3054', '#345078', '#5c80a4', '#94b8d0']), CL = axfR(['#1c2c4c', '#3c5880', '#7094b4', '#a8c8d8', '#dcf0f0', '#ffffff']), FL = axfR(['#010207', '#03060f', '#070d1c', '#0d1830', '#16284c', '#284878', '#4c7cb0']), BF = axfR(['#030a28', '#08206c', '#1050c4', '#2c98f8', '#88dcff', '#e8fcff', '#ffffff']), DN = axfR(['#0a1226', '#1a2848', '#38486c', '#6c7090', '#b09490', '#e8c49c', '#fff0d0']);
  const sky = (g, W, H, o) => {
    const [cx, cy, cr] = TMF.clock, hz = TMF.hz + 8;
    g.drawImage(axfImg(W, hz, (X, Y) => { const x = X - 8, y = Y - 8, warp = 26 * (axfN(x / 90, y / 40, 1701) - 0.5), n = axfN((x + warp) / 74 + y / 90, y / 15 + warp / 30, 1703) * 0.6 + axfN((x + warp) / 24, y / 6.5, 1705) * 0.4, dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy), cl = n > 0.56 - 0.12 * clamp((y - cy) / 60, -0.7, 1) + (o.thin || 0);
      if (d < cr && !(cl && dy > 10)) {
        const a = Math.atan2(dy, dx) / D2R, q = d / cr, m = ((a % 30) + 30) % 30, big = ((a % 90) + 90) % 90, t = Math.min(m, 30 - m) * D2R * d, tb = Math.min(big, 90 - big) * D2R * d; if (q > 0.96) return PK('#0c1830'); if (q > 0.935) return PK('#f8ffff');
        if (o.crack && d > 6) for (const A of [-58, 14, 96, 171, 232]) { const u = Math.abs((((a - A - 7 * (Math.abs(((d / 9 + A) % 2 + 2) % 2 - 1) * 2 - 1)) % 360) + 540) % 360 - 180) * D2R * d; if (u < 0.9) return PK('#0a1226'); if (u < 2) return CL[5]; }
        if (q > 0.79 && q < 0.9 && (tb < 2.8 || t < 1.2)) return PK('#0c1830'); return axfPick(CL, 4 - 1.5 * q * q + (axfN(x / 9, y / 9, 1707) - 0.5) * 1.6 - (o.crack ? 1 : 0), X, Y);
      }
      const gl = Math.exp(-Math.max(0, d - cr) / 34), low = clamp(y / TMF.hz, 0, 1); if (n < 0.47 && y < 150 && hash2(X, Y, 1709) < 0.0032) return hash2(X, Y, 1710) > 0.6 ? PK('#d0ecff') : SK[6];
      if (o.dawn) { const e = Math.pow(low, 2.4) * (0.8 + 0.5 * axfN(x / 160, 2, 1713)), k = 5.2 * e + (cl ? (n - 0.5) * 5 : 0) + 1.4 * gl; return axfPick(DN, k, X, Y); }
      const up = o.lit ? Math.pow(low, 3) * (0.7 + 0.9 * axfN(x / 70, 5, 1715)) : 0; if (up > 0.3 && cl) return axfPick(BF, (up - 0.3) * 4 * n + (n - 0.55) * 5, X, Y); return axfPick(SK, 0.6 + 1.3 * low + (cl ? (n - 0.5) * 10 : 0) + 2.4 * gl + 1.4 * up, X, Y); }), 0, 0);
    axfGlow(g, cx + 8, cy + 8, 108, '#3878c0', o.dawn ? 0.16 : 0.34);
  };
  const floor = (g, W, H, o) => {
    const [cx, , cr] = TMF.clock, hz = TMF.hz;
    g.drawImage(axfImg(W, H - hz - 8, (X, Y) => { const x = X - 8, y = Y + 0.5, z = y / 162, d = 1 / (z + 0.06), wx = (x - 320) * d / 14, n = axfN(wx * 0.5 + 40, d * 2.2, 1721), n2 = axfN(x / 38, y / 2.6, 1723); let v = 0.5 + 0.6 * n + 1.5 * Math.exp(-y / 9);
      const rf = Math.exp(-Math.pow((x - cx + 5 * Math.sin(y / 3.1)) / (cr * (0.5 + 0.5 * z)), 2)) * Math.exp(-y / 80); v += 3.1 * rf * (0.45 + 0.9 * n2); if (o.lit) v += 1.6 * Math.exp(-y / 26) * (0.5 + n2); if (o.dawn) { const e = Math.exp(-y / 30); if (e * (0.5 + n2) > 0.55) return axfPick(DN, 1 + 3.4 * e * n2, X, Y); } return axfPick(FL, v, X, Y); }), 0, hz + 8);
  };
  // rails and what they lie on. air: nothing under them
  const track = air => { const w = 672, h = 40, gap = TMF.gap; return axfPart(w, h, 0, 8, (x, y) => {
    const rail = yy => { const d = y - yy; return d === -1 ? PK('#ffffff') : d === 0 ? BF[4] : d === 1 ? BF[2] : d === 2 && !air ? BF[1] : 0; }, a = rail(0) || rail(gap); if (a) return a;
    const s = x + y * 0.55, u = ((s % 14) + 14) % 14, i = Math.floor(s / 14), y0 = -4 + 2 * hash2(i, 1, 1731), y1 = gap + 5 + 3 * hash2(i, 2, 1731); if (y > y0 && y < y1 + 3 && u < 7.4) { if (y > y1) return air ? 0 : PK('#02040a'); if (u < 1.2) return BF[3]; if (y < y0 + 1.4) return PK('#345078'); return hash2(x, y, 1733) > 0.9 ? PK('#1c2c4c') : PK(u > 6 ? '#060a14' : '#0e1628'); }
    const gl = Math.min(Math.abs(y), Math.abs(y - gap)); return !air && gl < 5 && bayer(x & 7, y & 7) > 0.42 + 0.13 * gl ? BF[0] : 0; }); };
  const all = o => function (g, W, H, K) { sky(g, W, H, o); floor(g, W, H, o); K.track = track(false); K.railUp = track(true); K.tie = axfPart(40, 34, 20, 17, (x, y) => { const u = x + y * 0.55; if (Math.abs(y) > 13 || Math.abs(u) > 6) return 0; if (u < -4.4 || y < -11.4) return BF[4]; if (u > 4) return BF[1]; if (y > 9) return PK('#02040a'); return hash2(x, y, 1737) > 0.86 ? BF[2] : PK('#0e1628'); }); };
  axfPlace('arrail', { name: 'The Last Stop', sun: { x: 124, y: 106 }, sunCol: [170, 214, 255], amb: [0.94, 1, 1.08], paint: all({}) });
  axfPlace('arrailup', { name: 'The Engine Is In', sun: { x: 124, y: 106 }, sunCol: [170, 214, 255], amb: [0.94, 1, 1.1], paint: all({ lit: 1 }) });
  axfPlace('arrailend', { name: 'One Minute Past', sun: { x: 124, y: 106 }, sunCol: [236, 220, 214], amb: [1, 1, 1.02], paint: all({ dawn: 1, crack: 1, thin: 0.06 }) });
}
