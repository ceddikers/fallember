'use strict';
// (plan 54 section 1) THE LAST BRIDGE of the stair: the rival's third duel (area 3, act 1's boss).
// Two places, one span. FIELDS.bridge: clear cold air above a sea of cloud, the wound overhead. FIELDS.bridgestorm: the
// same span after it has fallen, hanging by its chains inside a storm cloud.
//
// Only the air is in the fields' pictures. The bridge itself is drawn each frame by BridgeSpan, because it moves: it
// slides under the fighters as ground is won and lost (BridgeSpan.at, in lanterns, eased toward .to), its boards in
// perspective, its rail, posts and lanterns passing behind them. js/foes/rival3-fx.js drives it (the streaking run, the
// chains breaking, the fall). Nothing here knows the fight, so the field can be used without it.
// Light: cool from the open sky; warm only at the lanterns, which can be turned gold (his lightning in them).

const BR = { P: 192, U: 240, MID: 342, TOP: 212, BOT: 346, SB: 0.8, SF: 1.2, LAN: 128 };
const brScale = y => lerp(BR.SB, BR.SF, (y - BR.TOP) / (BR.BOT - BR.TOP));

const BridgeSpan = {
  at: 4, to: 4, n: 9, extra: 0,          // where it stands, where it is going, how many lanterns, slid on top of that (the run)
  bob: 0, tilt: 0,                       // the whole span dropped (pixels) and leaning (pixels from end to end)
  gold: [], swing: [], broke: [], flare: [],          // by lantern or chain: the second (the fight's clock) it turned gold, was set swinging, snapped, flared
  fallK: 0, rush: 0, white: 0, t: 0, last: 0,
  reset(n, at) { Object.assign(this, { n, at, to: at, extra: 0, bob: 0, tilt: 0, gold: [], swing: [], broke: [], flare: [], fallK: 0, rush: 0, white: 0 }); },
  clock: 0,          // the fight's clock, set by whoever drives it
  now() { return this.clock; },
  scroll() { return this.at + this.extra; },
  x(i) { return BR.MID + (i - this.scroll()) * BR.P; },          // a lantern's place on the screen, at the rail
  dy(x) { return this.bob + this.tilt * (x - 320) / 640; },
  lanternAt(i) {
    const x = this.x(i), t = this.t, s = this.swing[i], q = s == null ? 9 : this.now() - s;
    const wind = Math.sin(t * 1.3 + i * 1.7) * 0.05 + Math.sin(t * 2.9 + i) * 0.02, hit = q >= 0 && q < 4 ? Math.sin(q * 8) * 0.9 * Math.exp(-q * 1.1) : 0;
    const ang = lerp(wind + hit, Math.PI - 0.5 + Math.sin(t * 19 + i * 2) * 0.16, this.fallK);          // (falling, they stream upward on their hooks)
    return { x: x + 11 + Math.sin(ang) * 13, y: BR.LAN + this.dy(x) + Math.cos(ang) * 13, hx: x + 11, hy: BR.LAN + this.dy(x), ang };
  },
  isGold(i) { const g = this.gold[i]; return g != null && this.now() >= g; },
  tick(t) {
    this.t = t;
    const dt = clamp(t - this.last, 0, 0.1); this.last = t;
    // it eases after where the fight stands: a shove, not a jump
    this.at += (this.to - this.at) * (1 - Math.exp(-dt * 5)); if (Math.abs(this.to - this.at) < 0.002) this.at = this.to;
    const L = [];
    for (let i = 0; i < this.n; i++) { const p = this.lanternAt(i); if (p.x > -120 && p.x < AW + 120) L.push({ x: p.x, y: p.y, i }); }
    Stage.lanterns = L;
  },

  // ---- painted once: the boards (a strip 240 across that repeats, one row per screen row), and the iron
  art() {
    if (this._art) return this._art;
    const mk = (w, h, fn) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'), img = g.createImageData(w, h), P = new Uint32Array(img.data.buffer);
      fn((x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) P[y * w + x] = v; });
      g.putImageData(img, 0, 0); return c;
    };
    const W = ['#17121e', '#261f2d', '#392f3c', '#4e434c', '#665861', '#827480', '#a3979f'], wood = k => PK(W[clamp(Math.round(k), 0, 6)]);
    const H = BR.BOT - BR.TOP, N = 20, PW = BR.U / N;
    const boards = mk(BR.U, H, put => {
      for (let i = 0; i < N; i++) {
        const tone = hash2(i, 1, 2101) * 1.3 - 0.65, x0 = i * PW, cup = hash2(i, 2, 2101) - 0.5, worn = hash2(i, 3, 2101);
        for (let y = 0; y < H; y++) {
          const near = y / H, mid = 1 - Math.abs(y - 76) / 70;          // paler down the middle, where feet go
          for (let j = 0; j < PW; j++) {
            const x = x0 + j;
            // long grain running the board's length, a knot here and there
            const gr = Math.sin((y + hash2(i, 4, 2101) * 90) * 0.06 + j * 0.9 + Math.sin(y * 0.021 + i) * 2.4), knot = Math.hypot((j - 3 - worn * 6) * 1.5, (y - 20 - hash2(i, 5, 2101) * 90) * 0.5);
            let k = 3.1 + tone + gr * 0.45 + mid * 0.7 - near * 0.5 + (hash2(x, y, 2103) - 0.5) * 0.5;
            if (knot < 3.2) k -= 1.5 - knot * 0.2; else if (knot < 4.6) k += 0.5;
            if (j === 0) k = 0.1; else if (j === 1) k += 1.1 + cup; else if (j === PW - 1) k -= 1.6;          // the gap, the lit edge, the shaded edge
            put(x, y, wood(k + (bayer(x, y) - 0.5) * 0.9));
          }
          // frost caught in the grain of some boards: thin broken lines along the length, not patches
          if (worn > 0.5) for (const j of [3, 7]) if (flbNoise(y / 9, i * 3.7 + j, 2105) > 0.62 && hash2(i * 13 + j, y, 2106) < 0.75) put(x0 + j, y, PK('#8c8496'));
        }
        // the iron straps' nails
        for (const y of [9, H - 12]) for (const j of [4, 8]) { put(x0 + j, y, PK('#0f0c16')); put(x0 + j, y - 1, PK('#b0a8b4')); }
        // cuts across them from other fights
        if (hash2(i, 6, 2101) < 0.3) { const cy = 30 + hash2(i, 7, 2101) * 70; for (let j = 1; j < PW; j++) { put(x0 + j, cy + j * 0.5, PK('#120e18')); put(x0 + j, cy + j * 0.5 + 1, PK('#93858c')); } }
      }
      // two iron straps the length of the bridge, over the boards
      for (const [y0, h] of [[4, 5], [H - 16, 7]]) for (let x = 0; x < BR.U; x++) for (let y = 0; y < h; y++) {
        const rust = hash2(x >> 2, y0 + (y >> 1), 2107);
        put(x, y0 + y, PK(y === 0 ? '#8d8a9c' : y === h - 1 ? '#100d18' : rust < 0.16 ? '#6a4236' : rust < 0.3 ? '#3a3444' : '#4a4658'));
      }
    });
    // the deck's front edge: a beam's end under every other board, the long bearer, its shade
    const lip = mk(BR.U, 22, put => {
      for (let x = 0; x < BR.U; x++) for (let y = 0; y < 22; y++) {
        const jb = x % 24, beam = jb > 5 && jb < 18;
        if (y < 5) put(x, y, PK(y === 0 ? '#96899a' : y === 4 ? '#0e0b14' : x % 12 === 0 ? '#100c16' : hash2(x >> 3, y, 2109) < 0.4 ? '#40353f' : '#4c404a'));
        else if (y < 12) put(x, y, PK(y === 5 ? '#5b5060' : y === 11 ? '#0a0810' : hash2(x >> 2, y, 2111) < 0.25 ? '#221b28' : '#2c2432'));
        else if (beam) put(x, y, PK(jb === 6 ? '#443a48' : y === 12 ? '#0a0810' : y > 19 ? '#0c0912' : '#1d1723'));
      }
    });
    // a lantern post: iron, square, with a curled arm to the right and a ring at its foot
    const iron = ['#100d18', '#231e2e', '#39324a', '#5a5270', '#8a829c'];
    const post = mk(40, 106, put => {
      for (let y = 4; y < 104; y++) for (let x = 0; x < 6; x++) put(12 + x, y, PK(x === 0 ? iron[0] : x === 5 ? iron[1] : x === 1 ? iron[3] : y % 24 === 0 ? iron[4] : y % 24 === 1 ? iron[0] : iron[2]));
      for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) if (y > 0 || (x > 2 && x < 7)) put(10 + x, y, PK(y === 1 ? iron[4] : y === 4 ? iron[0] : iron[3]));
      for (let y = 96; y < 106; y++) for (let x = 0; x < 12 + (y > 101 ? 4 : 0); x++) put(9 + x - (y > 101 ? 2 : 0), y, PK(y === 96 || y === 102 ? iron[4] : y === 105 ? iron[0] : iron[2]));
      for (let k = 0; k <= 22; k++) { const a = k / 22 * Math.PI * 0.62, x = 18 + Math.sin(a) * 9, y = 19 - (1 - Math.cos(a)) * 9; put(x, y, PK(iron[3])); put(x, y + 1, PK(iron[1])); put(x, y + 2, PK(iron[0])); }
    });
    // one link of the great chains, face on and side on
    const link = mk(9, 14, put => { for (let y = 0; y < 14; y++) for (let x = 0; x < 9; x++) { const d = Math.hypot((x - 4) / 4.4, (y - 6.5) / 6.9), e = Math.hypot((x - 4) / 1.9, (y - 6.5) / 4); if (d <= 1 && e > 1) put(x, y, PK(x < 3 ? (y < 8 ? '#9a94ac' : '#6a647e') : x > 5 ? '#1c1826' : y < 4 ? '#7a748e' : '#2c2638')); } });
    const side = mk(9, 14, put => { for (let y = 0; y < 14; y++) for (let x = 3; x < 6; x++) put(x, y, PK(x === 3 ? '#8a849c' : x === 4 ? '#4c465c' : '#16121e')); });
    const lamp = cols => mk(13, 18, put => {
      const L = ['.....iii.....', '....i...i....', '...iiiiiii...', '..ihhhhhhhi..', '.iiiiiiiiiii.', '.igGGWWWGGgi.', '.igGWWWWWGgi.', '.igGWwwwWGgi.', '.igGWwwwWGgi.', '.igGWwwwWGgi.', '.igGWWWWWGgi.', '.iggGWWWGggi.', '.iiiiiiiiiii.', '..ihhiiiiii..', '...iiiiiii...', '.....iii.....', '......i......'];
      const C = Object.assign({ i: '#16121e', h: '#6c647e' }, cols);
      L.forEach((r, y) => [...r].forEach((ch, x) => { if (C[ch]) put(x, y, PK(C[ch])); }));
    });
    return (this._art = { boards, lip, post, link, side,
      warm: lamp({ g: '#8a4420', G: '#d8782c', W: '#f4b860', w: '#ffe6ac' }), hot: lamp({ g: '#b88a1c', G: '#ffd040', W: '#fff2a8', w: '#ffffff' }) });
  },

  // ---- the span, drawn at art size behind the fighters
  // how far it reaches either way, in boards' own pixels (lantern 0 is at 0): broken off in the storm, stone landings in the air
  ends(storm) { return storm ? [-1.12 * BR.U, (this.n - 1 + 1.12) * BR.U] : [-BR.U, this.n * BR.U]; },
  draw(q, t, storm) {
    const A = this.art(), sc = this.scroll() * BR.U, [E0, E1] = this.ends(storm);
    const X = (u, y) => BR.MID + (u - sc) * brScale(y);
    const was = this.was == null ? this.scroll() : this.was, blur = Math.min(1, Math.abs((this.scroll() - was) * BR.P) / 14); this.was = this.scroll();
    this.drawChains(q, t, storm, A);
    this.drawRail(q, t, storm, A);
    // the boards, a row at a time, each row to its own scale
    for (let y = BR.TOP; y < BR.BOT; y++) {
      const s = brScale(y), w = BR.U * s, v = y - BR.TOP;
      const rag = storm ? (hash2(v >> 3, 1, 2113) - 0.2) * 26 : 0, rag2 = storm ? (hash2(v >> 3, 2, 2113) - 0.2) * 26 : 0;
      const l = Math.max(-16, X(E0 + rag, y)), r = Math.min(AW + 16, X(E1 - rag2, y));
      if (r <= l) continue;
      const i0 = Math.floor(((l - BR.MID) / s + sc) / BR.U), i1 = Math.floor(((r - BR.MID) / s + sc) / BR.U);
      for (let i = i0; i <= i1; i++) {
        const x = X(i * BR.U, y), a = Math.max(l, x), b = Math.min(r, x + w), ra = Math.round(a), rb = Math.round(b);
        if (rb <= ra) continue;
        // (leaning, it is drawn in short steps so the slope shows)
        const st = Math.abs(this.tilt) > 1 ? 40 : 1e4;
        for (let p = ra; p < rb; p += st) { const e = Math.min(rb, p + st), sx = Math.max(0, (p - x) / s); q.drawImage(A.boards, sx, v, Math.min(BR.U - sx, Math.max(0.5, (e - p) / s)), 1, p, Math.round(y + this.dy((p + e) / 2)), e - p, 1); }
      }
      if (storm) { q.fillStyle = '#0b0912'; if (l > -16) q.fillRect(Math.round(l), Math.round(y + this.dy(l)), 2, 1); if (r < AW + 16) q.fillRect(Math.round(r) - 2, Math.round(y + this.dy(r)), 2, 1); }
    }
    if (!storm) this.landings(q, X, E0, E1);
    // the shade the rail throws on the boards
    { const l = Math.max(-16, X(E0, BR.TOP)), r = Math.min(AW + 16, X(E1, BR.TOP)); q.fillStyle = 'rgba(10,8,18,0.07)'; if (r > l) for (let k = 1; k < 10; k++) q.fillRect(Math.round(l), BR.TOP + Math.round(this.dy(320)), Math.round(r - l), k); }
    // the front edge
    {
      const y = BR.BOT, s = BR.SF, l = Math.max(-16, X(E0, y)), r = Math.min(AW + 16, X(E1, y));
      for (let i = Math.floor(((l - BR.MID) / s + sc) / BR.U); i <= Math.floor(((r - BR.MID) / s + sc) / BR.U); i++) {
        const x = X(i * BR.U, y), a = Math.max(l, x), b = Math.min(r, x + BR.U * s); if (b <= a) continue;
        q.drawImage(A.lip, Math.max(0, (a - x) / s), 0, Math.min(BR.U, (b - a) / s), 22, Math.round(a), Math.round(y + this.dy((a + b) / 2)), Math.round(b) - Math.round(a), 22);
      }
    }
    // sliding fast: the boards smear into streaks
    if (blur > 0.15) for (let k = 0; k < 34; k++) {
      const f = Math.floor(t * 30), y = BR.TOP + 4 + hash2(k, f, 2115) * (BR.BOT - BR.TOP - 8), L = 30 + 90 * blur * hash2(k, 3, 2115), x = hash2(k, f, 2117) * (AW + 80) - 60;
      q.globalAlpha = 0.5 * blur; q.fillStyle = k % 4 ? '#857884' : '#c8bcc4'; q.fillRect(Math.round(x), Math.round(y), Math.round(L), 1);
    }
    q.globalAlpha = 1;
  },
  // the stone at either end of the bridge, in clear air: a paved landing and a broken gate post on it
  landings(q, X, E0, E1) {
    for (const [e, d] of [[E0, -1], [E1, 1]]) {
      const x0 = X(e, BR.TOP), xf = X(e, BR.BOT); if (d < 0 ? Math.max(x0, xf) < -40 : Math.min(x0, xf) > AW + 60) continue;
      for (let y = BR.TOP - 3; y < BR.BOT + 20; y++) {
        const yy = Math.min(BR.BOT, Math.max(BR.TOP, y)), x = Math.round(X(e, yy)), row = Math.floor((y - BR.TOP) / 18), c = (y - BR.TOP) % 18;
        const a = d < 0 ? -16 : x, b = d < 0 ? x : AW + 16; if (b <= a) continue;
        q.fillStyle = y < BR.TOP ? '#8d879c' : y > BR.BOT ? (y > BR.BOT + 2 ? '#1b1726' : '#6c667c') : c === 0 ? '#1f1a2a' : c === 1 ? '#807a90' : row % 2 ? '#575166' : '#5f596e';
        q.fillRect(a, y, b - a, 1);
        // the joints between flags, and the worn edge toward the boards
        if (y >= BR.TOP && y <= BR.BOT) for (let k = 0; k < 14; k++) { const jx = Math.round(X(e + d * (k * 34 + (row % 2) * 17 + 12), yy)); if (jx > a && jx < b) { q.fillStyle = '#221d2e'; q.fillRect(jx, y, 1, 1); q.fillStyle = '#76708a'; q.fillRect(jx + 1, y, 1, 1); } }
        q.fillStyle = d < 0 ? '#14101c' : '#a29cb0'; q.fillRect(d < 0 ? x - 2 : x, y, 2, 1);
      }
      // the gate: two courses of the same stone, its arch gone
      const px = Math.round(x0 + d * 46), h = d < 0 ? 112 : 150;
      for (let y = 0; y < h; y++) for (let x = 0; x < 34; x++) {
        if (y < 10 && hash2(x >> 2, d + 3, 2121) * 10 > y) continue;
        const c = y % 18, jn = c === 0 || (x === 16 + (Math.floor(y / 18) % 2 ? 7 : -5));
        q.fillStyle = x === 0 ? '#1a1624' : x > 30 ? '#252030' : jn ? '#2a2536' : x < 4 ? '#a09ab0' : c === 1 ? '#8a849a' : hash2(x >> 2, y >> 2, 2123) < 0.2 ? '#565066' : '#686278';
        q.fillRect(px - 17 + x, BR.TOP + 6 - h + y, 1, 1);
      }
      q.fillStyle = 'rgba(8,6,14,0.45)'; q.fillRect(px - 20, BR.TOP + 6, 44, 3);
    }
  },
  drawRail(q, t, storm, A) {
    const n = this.n, w = Math.sin(t * 1.1) * 0.6;
    for (let i = -1; i < n; i++) {
      const x0 = this.x(i), x1 = this.x(i + 1); if (x1 < -30 || x0 > AW + 30) continue;
      if (storm && (i < 0 || i === n - 1)) { this.hang(q, i < 0 ? x1 : x0, i < 0 ? -1 : 1, t); continue; }
      for (const [y0, sag] of [[170, 13], [189, 10]]) for (let x = Math.round(x0); x < x1; x++) {
        const k = (x - x0) / (x1 - x0), half = k < 0.5 ? k * 2 : k * 2 - 1, up = this.fallK * 22;
        const y = Math.round(y0 + (sag - up) * 4 * half * (1 - half) + w * Math.sin(x * 0.05) + this.dy(x)), c = (x - Math.round(x0)) % 5;
        q.fillStyle = c < 3 ? '#8a849c' : '#3a3448'; q.fillRect(x, y, 1, 1);
        if (c !== 1) { q.fillStyle = '#1a1624'; q.fillRect(x, y + 1, 1, 1); }
        q.fillStyle = c < 3 ? '#4a445a' : '#15111d'; q.fillRect(x, y + 2, 1, 1);
      }
      // the short post between two lanterns, where a great chain comes down to the bridge
      const px = Math.round((x0 + x1) / 2), d = Math.round(this.dy(px));
      q.fillStyle = '#100d18'; q.fillRect(px - 4, 164 + d, 8, 50); q.fillStyle = '#4a445c'; q.fillRect(px - 3, 164 + d, 5, 49); q.fillStyle = '#8d879e'; q.fillRect(px - 3, 164 + d, 1, 49); q.fillRect(px - 4, 163 + d, 8, 2);
    }
    for (let i = 0; i < n; i++) {
      const x = this.x(i); if (x < -40 || x > AW + 40) continue;
      const p = this.lanternAt(i), g = this.isGold(i), fl = this.flare[i], hot = fl != null && this.now() - fl >= 0 && this.now() - fl < 0.3;
      q.drawImage(A.post, Math.round(x) - 14, 110 + Math.round(this.dy(x)));
      // three links, then the lantern
      for (let k = 1; k < 4; k++) { const u = k / 4; q.fillStyle = k % 2 ? '#8a829c' : '#2a2436'; q.fillRect(Math.round(lerp(p.hx, p.x, u * 0.5)), Math.round(lerp(p.hy, p.y, u * 0.5)), 1, 2); }
      q.save(); q.translate(Math.round(p.x), Math.round(p.y)); q.rotate(-p.ang * 0.8); q.drawImage(g ? A.hot : A.warm, -6, -4); q.restore();
      if (!g) { if (this.fallK < 0.3) faFlame(q, p.x, p.y + 4, t, i); } else {
        // his lightning shut in the glass, scratching at it
        const k = Math.floor(t * 18); for (let j = 0; j < (hot ? 5 : 2); j++) { const a = hash2(k, i * 7 + j, 2131) * TAU, r = hot ? 12 : 8; for (let m = 4; m < r; m++) faPx(q, p.x + Math.cos(a + Math.sin(m) * 0.35) * m, p.y + 4 + Math.sin(a + Math.sin(m) * 0.35) * m, m % 3 ? '#ffe070' : '#ffffff'); }
      }
    }
  },
  // a torn end of the rail, hanging off the last post over nothing
  hang(q, x, d, t) {
    for (const [y0, L] of [[170, 70], [189, 46]]) for (let k = 0; k < L; k++) {
      const u = k / L, xx = Math.round(x + d * (6 + 12 * u) + Math.sin(t * 1.6 + y0 - u * 2) * 5 * u), yy = Math.round(y0 + k * lerp(1, -0.5, this.fallK) + this.dy(x));
      q.fillStyle = k % 5 < 3 ? '#7a748c' : '#2a2436'; q.fillRect(xx, yy, 2, 1);
    }
  },
  // the great chains: one comes down between every two lanterns, out of the sky; a broken one drops its lower half and
  // the upper whips away. broke is by the chain's own number: 0 is before lantern 0
  drawChains(q, t, storm, A) {
    for (let i = -1; i < this.n; i++) {
      const x = this.x(i + 0.5); if (x < -60 || x > AW + 60) continue;
      const b = this.broke[i + 1], age = b == null ? -1 : this.now() - b, taut = storm ? 0 : Math.sin(t * 0.9 + i) * 0.8;
      if (storm && hash2(i, 5, 2141) < 0.34 && b == null) { for (let k = 0; k < 6; k++) q.drawImage(k % 2 ? A.side : A.link, Math.round(x - 4 + Math.sin(t * 1.2 + i - k * 0.4) * k * 1.2), k * 11 - 12); continue; }
      const glow = b != null && age < 0 && age > -0.5 ? 1 + age / 0.5 : 0;
      for (let k = 0; k < 17; k++) {
        let dx = taut * Math.sin(k / 17 * 3), yy = 164 - (k + 1) * 11 + this.dy(x);
        if (age >= 0) {
          if (age > 1.2) continue;
          if (k < 5) { dx += (k % 2 ? 7 : -5) * age * k; yy += age * age * 420 - 40 * age * k; }          // the stub falls in a heap
          else { dx += Math.sin(age * 16 - k * 0.5) * 26 * Math.exp(-age * 2) * (1 - (k - 5) / 13); yy -= age * 240; }
        }
        q.drawImage(k % 2 ? A.side : A.link, Math.round(x - 4 + dx), Math.round(yy));
        if (glow && k < 1 + glow * 16) { q.globalAlpha = 0.35 + 0.5 * glow; q.fillStyle = hash2(k, Math.floor(t * 24), 2143) < 0.5 ? '#ffe070' : '#fff8d0'; q.fillRect(Math.round(x - 2 + dx), Math.round(yy) + 1, 3, 11); q.globalAlpha = 1; }
      }
    }
  },
  glow(g, t) {
    for (const l of Stage.lanterns) {
      const go = this.isGold(l.i), f = this.flare[l.i], q = f != null ? this.now() - f : -1, k = q >= 0 ? clamp(1 - q / 0.35, 0, 1) : 0, fl = faFlick(t, l.i || 0);
      faBlob(g, l.x, l.y + 4, go ? 42 + 16 * k : 34, go ? [255, 206, 80] : [255, 168, 90], (go ? 0.34 + 0.16 * k : 0.3) * fl);
      faBlob(g, l.x - 4, BR.TOP + 14, go ? 70 : 60, go ? [255, 220, 120] : [255, 170, 100], (go ? 0.2 : 0.14) * fl);
    }
  },
};

// ---------------------------------------------------------------- the sky's own lightning (white, never gold)
// Inside the cloud: now and then a patch of it lights from behind. BridgeSky.flash(at, x) asks for one (Borrowed Thunder).
const BridgeSky = {
  asked: [],
  flash(at, x = 320, k = 1) { this.asked = this.asked.filter(f => Math.abs(at - f.at) < 4).concat([{ at, x, k }]); },
  // the flashes on now: [x, y, strength]
  on(t) {
    const out = [], n = Math.floor(t / 2.3), f = BridgeSpan.now();
    for (const i of [n - 1, n]) { const q = t - i * 2.3 - hash2(i, 1, 2151) * 1.6; if (q >= 0 && q < 0.5) out.push([hash2(i, 2, 2151) * 600 + 20, 30 + hash2(i, 3, 2151) * 110, this.env(q) * 0.55]); }
    for (const a of this.asked) { const q = f - a.at; if (q >= 0 && q < 0.6) out.push([a.x, 60, this.env(q) * a.k]); }
    return out;
  },
  env: q => (q < 0.05 ? 1 : q < 0.1 ? 0.35 : q < 0.16 ? 0.9 : Math.max(0, 0.9 * (1 - (q - 0.16) / 0.34))),
};

// ---------------------------------------------------------------- the two airs
// a sea of cloud in rows of heaped tops, each lit along its crown and dark in its folds; the far rows small and pale
function brCloudSea(c, y0, y1, rows, tones, seed, cx = 320) {
  const M = c.M;
  for (let r = 0; r < rows; r++) {
    const k = r / (rows - 1), at = j => lerp(y0, y1, Math.pow(j / (rows - 1), 1.35)), base = at(r), sz = lerp(7, 44, k), tops = new Float32Array(AW + M * 2).fill(1e9), nx = new Float32Array(AW + M * 2);
    for (let i = -1; i < (AW + 80) / (sz * 0.8); i++) {
      const px = i * sz * 0.8 - 40 + (hash2(i, r, seed) - 0.5) * sz, py = base + (hash2(i, r, seed + 1) - 0.5) * sz * 0.5, rr = sz * (0.6 + 0.6 * hash2(i, r, seed + 2)), ry = rr * 0.62;
      for (let x = Math.ceil(px - rr); x <= px + rr; x++) { const X = x + M; if (X < 0 || X >= tops.length) continue; const u = (x - px) / rr, y = py - ry * Math.sqrt(Math.max(0, 1 - u * u)); if (y < tops[X]) { tops[X] = y; nx[X] = u; } }
    }
    const next = r === rows - 1 ? AH + M : at(r + 1) + 26;
    for (let X = 0; X < tops.length; X++) {
      const x = X - M; if (tops[X] > 1e8) tops[X] = base + sz * 0.3;
      const lit = clamp(1 - Math.abs(nx[X] - clamp((cx - x) / 400, -0.5, 0.5)) * 0.9, 0, 1);
      for (let y = Math.floor(tops[X]); y < next; y++) {
        const d = (y - tops[X]) / (sz * 0.85), n = (flbNoise(x / (sz * 0.5), y / (sz * 0.3), seed + 5 + r) - 0.5) * 0.9;
        c.put(x, y, PK(tones[Math.round(clamp(d * 4.2 + (1 - lit) * 1.7 + n * 2 - 0.5 + k * 1.1 + (bayer(x, y) - 0.5) * 0.9, 0, tones.length - 1))]));
      }
    }
  }
}

FIELDS.bridge = {
  name: 'The Last Bridge', sun: { x: 320, y: 70 }, sunCol: [226, 214, 255], amb: [0.70, 0.72, 0.86], lanterns: [], lights: [{ x: 320, y: 66, r: 250, col: [255, 196, 170], a: 0.22 }],
  paint(S) {
    const c = fieldCanvas();
    fieldSky(c, [[0, '#0b1230'], [0.25, '#152350'], [0.5, '#2c4276'], [0.72, '#5d729e'], [0.88, '#9fb0c8'], [1, '#d3d8e0']], -c.M, 214, 30);
    // stars, high up, where the air is thin
    for (let i = 0; i < 150; i++) {
      const x = hash2(i, 1, 2161) * AW, y = Math.pow(hash2(i, 2, 2161), 1.6) * 110, b = hash2(i, 3, 2161);
      c.put(x, y, PK(b < 0.15 ? '#ffffff' : b < 0.5 ? '#a8b8e0' : '#5a70a8'));
      if (b < 0.05) for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.put(x + a, y + e, PK('#8fa4d8'));
    }
    // long high streaks of ice cloud, drawn in toward the wound
    for (let i = 0; i < 26; i++) {
      const x0 = hash2(i, 4, 2161) * 700 - 30, y0 = 18 + hash2(i, 5, 2161) * 120, L = 50 + hash2(i, 6, 2161) * 130, sl = (y0 - 60) / 900 * Math.sign(x0 - 320);
      for (let j = 0; j < L; j++) { const e = Math.sin(Math.PI * j / L), y = y0 + j * sl + Math.sin(j * 0.07 + i) * 1.4; for (let m = 0; m < 1 + e * 2.4; m++) if (bayer(Math.round(x0 + j), Math.round(y + m)) < e * 0.72) c.put(x0 + j, y + m, PK(m === 0 ? '#c4cce0' : '#6f82ae')); }
    }
    brCloudSea(c, 168, 372, 8, ['#f6f2f2', '#dfe0ea', '#c0c6da', '#9ca8c6', '#7888b0', '#586a98', '#42527e', '#303e66'], 2171);
    // what is left of the stair behind him: broken flights standing up out of the cloud, small and blue with distance
    for (const [x0, y0, n, d] of [[70, 186, 9, 1], [556, 178, 12, -1], [470, 172, 5, 1]]) for (let i = 0; i < n; i++) {
      if (hash2(i, x0, 2163) < 0.14) continue;
      const x = x0 + d * i * 7, y = y0 - i * 6, h = 9 + (n - i) * 1.5;
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < 9; xx++) if (yy < 5 || bayer(x + xx, y + yy) > (yy - 5) / 12) c.put(x + xx, y + yy, PK(yy === 0 ? '#c8d0e4' : xx === (d > 0 ? 8 : 0) ? '#42568a' : '#5f739f'));
    }
    S.bg = c.done(); S.front = fieldCanvas().done();
  },
};

FIELDS.bridgestorm = {
  name: 'Inside the Storm', sun: { x: 320, y: 40 }, sunCol: [150, 170, 220], amb: [0.44, 0.47, 0.64], lanterns: [], lights: [],
  paint(S) {
    const c = fieldCanvas(), T = ['#05060d', '#0a0c18', '#111527', '#1a2038', '#262e4b', '#343e60', '#465377', '#5d6c90'];
    // the inside of the cloud: great rolled walls of it turning round the span, darkest in the middle and below
    for (let y = -c.M; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const dx = (x - 320) / 1.5, dy = y - 190, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + r * 0.006, wx = Math.cos(a) * r, wy = Math.sin(a) * r;
      const n1 = flbNoise(wx / 62, wy / 40, 2181), n2 = flbNoise(wx / 26 + n1 * 2, wy / 17, 2183), n3 = flbNoise(wx / 10 + n2 * 2, wy / 7, 2185);
      const up = flbNoise(wx / 26 + n1 * 2, (wy - 6) / 17, 2183);          // lit from above: what stands up from its neighbour
      const v = 1 + n1 * 2.6 + (n2 - up) * 9 + n2 * 1.3 + (n3 - 0.5) * 1.1 + clamp((150 - y) / 150, -0.8, 0.8) * 1.1 + (bayer(x, y) - 0.5) * 0.8;
      c.put(x, y, PK(T[clamp(Math.round(v), 0, 7)]));
    }
    S.bg = c.done(); S.front = fieldCanvas().done();
  },
};
if (typeof FIELD_DETAIL !== 'undefined') { FIELD_DETAIL.bridge = null; FIELD_DETAIL.bridgestorm = null; }

// the wound over the bridge: it stands bigger in the sky the higher the fight climbs
const brWounds = {};
function brWound(q) {
  const s = Math.round(clamp(BridgeSpan.at, 0, 8) * 4) / 4, size = 1.05 + s * 0.13;
  let w = brWounds[s];
  if (!w) {
    const R = Math.ceil(90 * size), c = document.createElement('canvas'); c.width = c.height = R * 2;
    const G = c.getContext('2d'), img = G.createImageData(R * 2, R * 2), P = new Uint32Array(img.data.buffer), rec = fieldWound.rec;
    fieldWound.rec = null;
    fieldWound({ put: (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < R * 2 && y < R * 2) P[y * R * 2 + x] = v; } }, R, R, size, '#7a4a70');
    fieldWound.rec = rec; G.putImageData(img, 0, 0); w = brWounds[s] = { c, R };
  }
  q.drawImage(w.c, 322 - w.R, 62 - w.R);
}
// cloud going up past the falling span: torn rags of it, long with speed. k 0..1 how thick
function brRush(q, t, k, seed, light, near) {
  if (k <= 0) return;
  const n = near ? 9 : 26;
  for (let i = 0; i < n * k; i++) {
    const H = AH + 260, z = (t * (near ? 1500 : 760) * (0.7 + 0.6 * hash2(i, 1, seed))) / H + hash2(i, 2, seed), cyc = Math.floor(z), y = AH + 130 - (z - cyc) * H;
    const x = hash2(i, cyc, seed + 1) * (AW + 120) - 60, w = (near ? 46 : 24) * (0.6 + hash2(i, cyc, seed + 2)), h = (near ? 150 : 90) * (0.6 + 0.8 * hash2(i, cyc, seed + 3));
    for (let yy = -h / 2; yy < h / 2; yy++) {
      const u = yy / (h / 2), e = (1 - u * u) * (0.75 + 0.25 * Math.sin(yy * 0.3 + i)), hw = w * e * 0.5, sx = Math.sin(yy * 0.05 + i * 2) * 5;
      q.globalAlpha = (near ? 0.22 : 0.42) * Math.min(1, e * 1.6); q.fillStyle = light[(i + (yy < -h * 0.2 ? 1 : 0)) % light.length]; q.fillRect(Math.round(x + sx - hw), Math.round(y + yy), Math.round(hw * 2), 1);
    }
  }
  q.globalAlpha = 1;
}
// the thick of the cloud, as the span goes through it: BridgeSpan.white 0..1
function brWhite(q) { const k = BridgeSpan.white; if (k <= 0) return; q.globalAlpha = Math.min(1, k); q.fillStyle = BridgeSpan.whiteCol || '#c6d0e6'; q.fillRect(-16, -16, AW + 32, AH + 32); q.globalAlpha = 1; }

if (typeof FIELD_ANIM !== 'undefined') {
  FIELD_ANIM.bridge = {
    tick(t) { BridgeSpan.tick(t); },
    back(q, t) {
      const sc = BridgeSpan.at * 26;
      brWound(q);
      faSlide(q, faBand('brMist1', 900, 26, '#dfe4f0', 0.5, 3), 168, 4, t + sc / 4, 0.75);
      faSlide(q, faBand('brMist2', 760, 34, '#b4c0da', 0.5, 5), 190, 9, t + sc / 5, 0.7);
      brRush(q, t, BridgeSpan.rush, 2191, ['#dfe6f4', '#a8b6d4', '#8496bc'], false);
      BridgeSpan.draw(q, t, false);
    },
    front(q, t) {
      // frost blown along the boards
      for (let i = 0; i < 26; i++) { const u = (t * (0.25 + hash2(i, 1, 2193) * 0.3) + hash2(i, 2, 2193)) % 1, x = -20 + u * (AW + 40), y = 120 + hash2(i, 3, 2193) * 230 + Math.sin(t * 2 + i) * 4; faPx(q, x, y, i % 3 ? '#cdd8ee' : '#ffffff'); if (i % 3 === 0) faPx(q, x - 1, y, '#8fa2c8'); }
      brRush(q, t, BridgeSpan.rush, 2195, ['#f4f6fc', '#c8d2e6'], true);
      brWhite(q);
    },
    glow(g, t) { const s = BridgeSpan.at; faBlob(g, 322, 62, 120 + s * 10, [255, 150, 120], 0.16 + 0.04 * Math.sin(t * 1.1)); faBlob(g, 322, 62, 40 + s * 4, [255, 220, 170], 0.16 + 0.05 * Math.sin(t * 1.9)); BridgeSpan.glow(g, t); },
  };
  FIELD_ANIM.bridgestorm = {
    tick(t) {
      BridgeSpan.tick(t);
      const L = FIELDS.bridgestorm.lights = [];
      for (const [x, y, k] of BridgeSky.on(t)) L.push({ x, y, r: 330, col: [214, 228, 255], a: 0.8 * k }, { x, y: 280, r: 340, ry: 0.4, col: [200, 216, 255], a: 0.45 * k });
      Light.extra = L;
    },
    back(q, t) {
      // loose cloud turning past behind the span, and the bolt itself inside it on a flash
      flbDrift(q, flbHaze('brStorm1', 512, 256, '#39456a', 0.55, 2201, 64), t * 26, t * 5, 0.6, -10, AH);
      flbDrift(q, flbHaze('brStorm2', 448, 224, '#0b0e1a', 0.7, 2203, 56), -t * 44, t * 9, 0.75, -10, AH);
      for (const [x, y, k] of BridgeSky.on(t)) {
        if (k < 0.3) continue;
        const s = Math.floor(x); let px = x, py = -8;
        for (let j = 0; j < 15 && py < 196; j++) {
          const nx = px + (hash2(j, s, 2205) - 0.5) * 46, ny = py + 9 + hash2(j, s, 2207) * 11, N = Math.max(Math.abs(nx - px), ny - py);
          for (let m = 0; m < N; m++) { const X = lerp(px, nx, m / N), Y = lerp(py, ny, m / N); faPx(q, X, Y, '#f4f8ff'); faPx(q, X + 1, Y, '#9fb6f0'); }
          px = nx; py = ny;
        }
      }
      brRush(q, t, BridgeSpan.rush, 2191, ['#4a5880', '#2c3756', '#1c2440'], false);
      BridgeSpan.draw(q, t, true);
    },
    front(q, t) {
      // rain, thin and slanting, and rags of cloud going by in front
      for (let i = 0; i < 46; i++) { const u = (t * (1 + hash2(i, 1, 2209)) * 1.4 + hash2(i, 2, 2209)) % 1, x = hash2(i, 3, 2209) * (AW + 120) - u * 80, y = -20 + u * (AH + 40); q.fillStyle = i % 4 ? 'rgba(140,160,208,0.4)' : 'rgba(214,226,255,0.55)'; for (let j = 0; j < 7; j++) q.fillRect(Math.round(x + j * 0.22), Math.round(y - j), 1, 1); }
      flbDrift(q, flbHaze('brStorm3', 640, 160, '#1a2138', 0.5, 2211, 80), t * 90, 0, 0.45, 318, AH + 10);
      brRush(q, t, BridgeSpan.rush, 2195, ['#6a7aa8', '#3c486c'], true);
      brWhite(q);
    },
    glow(g, t) {
      for (const [x, y, k] of BridgeSky.on(t)) { faBlob(g, x, y, 210, [190, 208, 255], 0.5 * k); faBlob(g, x + 60, y + 30, 120, [236, 242, 255], 0.35 * k); }
      BridgeSpan.glow(g, t);
    },
  };
}
