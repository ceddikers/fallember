'use strict';
// THREE POTS, how it feels (2026-12-22). The user: "i dont want it to lock in place, but just let me drop it on the slots and it can move itself over to it if i were to drop in the middle of a pot,
// can you do that? give the game good feel. overall."
//
// Every card on the table is a body   It has a place, a lean, a size and a speed, and a spring pulls it to where it belongs. So nothing jumps: a hand closes its gap, a pot makes room, a card
//                                     let go in the wrong place comes home, all by the same rule. body() is asked for once a frame, with where the card should be; put() draws it.
// A card that is played flies          fly() carries it from wherever it was let go to its place. It lifts, then comes down fast, and what it does happens when it lands and not before.
// What it does comes in a row          later() holds the blows, the gains and the chips back by a few hundredths of a second each, so each one is seen and heard.
// The sounds                           are made here (the road's card sounds live in js/foes/dealer.js, which this page does not load, so until now a card was laid without a sound).
// People who ask for less motion       (prefers-reduced-motion) get no shaking, no lean and short flights.
const TPFeel = (() => {
  const U = TPUI, { Stage, CW, CH, card } = U, calm = !!((TP.host && TP.host.calm) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
  let last = 0, dt = 0, bodies = new Map(), jobs = [], bits = [], chips = [], ghosts = [], thump = 0, thumpV = 0;

  // ---------------------------------------------------------------- time
  // once a frame, before anything is drawn
  function frame() {
    const t = Proto.t; dt = clamp(t - last, 0, 0.05); last = t;
    // (what was put off, in the order it was meant to happen)
    if (jobs.length) { const due = jobs.filter(j => t >= j.t).sort((a, b) => a.t - b.t); if (due.length) { jobs = jobs.filter(j => t < j.t); for (const j of due) j.f(); } }
    for (let s = dt; s > 0; s -= 1 / 120) { const h = Math.min(s, 1 / 120); thumpV += (-thump * 900 - thumpV * 32) * h; thump += thumpV * h; }
    if (Math.abs(thump) < 0.05 && Math.abs(thumpV) < 2) thump = thumpV = 0;
    for (const [k, b] of bodies) if (t - b.seen > 1) bodies.delete(k);
  }
  const later = (d, f) => { jobs.push({ t: Proto.t + d, f }); };
  // a new deal: nothing is left over from the last one
  function clear() { bodies = new Map(); jobs = []; bits = []; chips = []; ghosts = []; thump = thumpV = 0; }
  // (you moved again before the last move had finished showing: what was still to come is dropped, and the table is shown as it is)
  function hurry() { jobs = []; chips = []; }

  // ---------------------------------------------------------------- the cards
  // Where card uid is now, being pulled to the middle point (cx, cy) at size z. o: r (lean), k (how hard the pull is), c (how soon it settles)
  function body(uid, cx, cy, z, o = {}) {
    const t = Proto.t; let b = bodies.get(uid); if (!b) { b = { x: cx, y: cy, s: z, r: 0, q: 0, vx: 0, vy: 0, vs: 0, vr: 0, vq: 0, h: 0, fly: null, lit: -9, seen: t, t: -1 }; bodies.set(uid, b); }
    b.seen = t; if (b.t === t) return b; b.t = t; b.tx = cx; b.ty = cy; b.tz = z; const F = b.fly;
    if (F) {
      const u = clamp((t - F.t0) / F.d, 0, 1); if (u >= 1) { b.fly = null; b.h = b.sh = 0; b.x = cx; b.y = cy; b.s = z; b.r = b.vx = b.vy = b.vs = b.vr = 0; b.q = calm ? 0 : -F.hit; b.vq = 0; b.hide = false; if (F.land) F.land(b); return b; }
      // (at work it has a way of its own: threepots-deeds.js)
      if (F.path) { F.path(b, u, F, cx, cy, z); return b; }
      // (it leaves at once and arrives faster still: that is what makes it land and not just stop)
      const k = 0.55 * u + 0.45 * u * u * u, up = Math.sin(Math.pow(u, 0.8) * Math.PI); b.x = lerp(F.x, cx, k); b.y = lerp(F.y, cy, k); b.h = up * F.up; b.s = lerp(F.s, z, k) * (1 + up * F.big); b.r = F.r * (1 - k) + F.spin * up; b.sh = F.sh * (1 - u); b.turn = F.flip ? clamp(u / 0.75, 0, 1) : 1; return b;
    }
    const k = o.k || 330, c = o.c || 27, kr = o.kr || 260, cr = o.cr || 17, r = calm ? 0 : o.r || 0;
    for (let s = dt; s > 0; s -= 1 / 120) { const h = Math.min(s, 1 / 120); b.vx += ((cx - b.x) * k - b.vx * c) * h; b.vy += ((cy - b.y) * k - b.vy * c) * h; b.vs += ((z - b.s) * 420 - b.vs * 30) * h; b.vr += ((r - b.r) * kr - b.vr * cr) * h; b.vq += (-b.q * 900 - b.vq * 26) * h; b.x += b.vx * h; b.y += b.vy * h; b.s += b.vs * h; b.r += b.vr * h; b.q += b.vq * h; }
    // (at rest it is put exactly in its place, so the picture stays sharp)
    if (Math.abs(cx - b.x) < 0.12 && Math.abs(cy - b.y) < 0.12 && Math.abs(b.vx) + Math.abs(b.vy) < 5) { b.x = cx; b.y = cy; b.vx = b.vy = 0; } if (Math.abs(z - b.s) < 0.003 && Math.abs(b.vs) < 0.05) { b.s = z; b.vs = 0; } if (Math.abs(r - b.r) < 0.007 && Math.abs(b.vr) < 0.1) { b.r = r; b.vr = 0; } if (Math.abs(b.q) < 0.004 && Math.abs(b.vq) < 0.1) b.q = b.vq = 0;
    return b;
  }
  const still = b => !b.fly && b.x === b.tx && b.y === b.ty && b.s === b.tz && !b.r && !b.q && !b.h;
  // draw it. oy: moved by so much for the screen's own coming in; up: how high it is held (its shadow falls that far away)
  function put(b, c, o = {}, oy = 0, up = 0) {
    if (b.hide) return; const g = UI.g, hi = b.h + up + (b.sh || 0), L = Proto.t - b.lit, x0 = b.x - CW * b.s / 2, y0 = b.y - CH * b.s / 2 + oy;
    if (hi > 1) { const w = CW * b.s, h = CH * b.s, d = Math.min(16, hi * 0.7); g.save(); g.globalAlpha *= 0.42; g.fillStyle = '#05040a'; g.translate(b.x + d * 0.5, b.y + oy + d); g.rotate(b.r); g.beginPath(); if (g.roundRect) g.roundRect(-w / 2, -h / 2, w, h, 5); else g.rect(-w / 2, -h / 2, w, h); g.fill(); g.restore(); }
    if (still(b)) card(g, c, x0, y0, Object.assign({ z: b.s }, o));
    else { g.save(); g.translate(b.x, b.y + oy - b.h); if (b.r) g.rotate(b.r); g.scale(b.s * (1 - b.q * 0.7), b.s * (1 + b.q)); g.imageSmoothingEnabled = true; g.translate(-CW / 2, -CH / 2); loose(g, c, o); g.restore(); }
    if (L >= 0 && L < 0.12) { g.save(); g.globalAlpha = 0.6 * (1 - L / 0.12); g.translate(b.x, b.y + oy - b.h); g.rotate(b.r); g.fillStyle = b.litCol || '#fff2cc'; g.fillRect(-CW * b.s / 2, -CH * b.s / 2, CW * b.s, CH * b.s); g.restore(); }
  }
  // (a card in motion is not held to whole dots, or it would shiver)
  function loose(g, c, o) { const k = Stage.k; Stage.k = 64; try { card(g, c, 0, 0, Object.assign({}, o, { z: 1 })); } finally { Stage.k = k; } }
  // send it to its place. o: d (seconds), up (how high), flip (it turns face up on the way), hit (how flat it lands), land (what happens then)
  function fly(uid, o) { const b = bodies.get(uid); if (!b) return 0; b.hide = false; const d = calm ? Math.min(o.d, 0.14) : o.d; b.fly = { t0: Proto.t, d, x: b.x, y: b.y - (o.lift || 0), s: b.s, r: b.r, up: calm ? 0 : o.up, big: calm ? 0 : o.big == null ? 0.1 : o.big, spin: calm ? 0 : o.spin || 0, flip: o.flip, sh: o.sh || 0, hit: o.hit || 0.1, land: o.land, path: calm ? null : o.path }; b.turn = o.flip ? 0 : 1; b.h = 0; return d; }
  // (one of yours is carried off the table, back to your hand: it lies where it lay until d seconds from now)
  function carry(uid, d) { const b = bodies.get(uid); if (!b || calm) return; const x = b.x, y = b.y, s = b.s, T = d + 0.34; fly(uid, { d: T, up: 0, hit: 0.08, path(b, u, f, cx, cy, z) { const k = clamp((u * T - d) / 0.34, 0, 1), e = k * k * (3 - 2 * k); b.x = lerp(x, cx, e); b.y = lerp(y, cy, e) - Math.sin(k * Math.PI) * 16; b.s = lerp(s, z, e); b.r = Math.sin(k * Math.PI) * 0.3; b.h = 0; b.sh = Math.sin(k * Math.PI) * 14; b.turn = 1; } }); }
  // put it somewhere at once (a card about to leave their hand)
  const seat = (uid, x, y, z) => { bodies.set(uid, { x, y, s: z, r: 0, q: 0, vx: 0, vy: 0, vs: 0, vr: 0, vq: 0, h: 0, fly: null, lit: -9, seen: Proto.t, t: -1 }); };
  const kick = (uid, vx, vy, vr = 0) => { const b = bodies.get(uid); if (b && !b.fly && !calm) { b.vx += vx; b.vy += vy; b.vr += vr; } };
  const hop = uid => { const b = bodies.get(uid); if (b && !b.fly && !calm) { b.vq += 3.2; b.vy -= 70; } };
  const light = (uid, col) => { const b = bodies.get(uid); if (b) { b.lit = Proto.t; b.litCol = col; } };
  const of = uid => bodies.get(uid);
  const shake = n => { if (!calm) thumpV += n * 34; };

  // ---------------------------------------------------------------- what comes off them
  // specks that fall back down. o: n, col [three], v (speed), up, spread, life, size
  function spray(x, y, o) { const n = calm ? Math.ceil(o.n / 3) : o.n; for (let i = 0; i < n; i++) { const a = o.a0 + (Math.random() - 0.5) * o.spread, v = o.v * (0.4 + Math.random() * 0.8); bits.push({ x: x + (Math.random() - 0.5) * (o.w || 0), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g == null ? 260 : o.g, a: 0, l: (o.life || 0.4) * (0.6 + Math.random() * 0.7), col: o.col, s: o.s || 1.4 }); } }
  // dust from under a card as it lands
  function dust(b, big) { const w = CW * b.s, y = b.y + CH * b.s / 2 - 2; for (const d of [-1, 1]) spray(b.x + d * w / 2, y, { n: big ? 8 : 5, a0: d < 0 ? Math.PI : 0, spread: 1, v: big ? 95 : 65, g: -20, life: 0.34, s: big ? 2.2 : 1.7, w: 6, col: ['#cfe8d0', '#6fae86', '#2f6a4a'] }); }
  function drawBits() {
    const g = UI.g; for (const p of bits) { p.a += dt; p.vy += p.g * dt; p.vx *= 1 - 3 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } bits = bits.filter(p => p.a < p.l);
    for (const p of bits) { const k = p.a / p.l, s = p.s * (1 - k * 0.6); g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; g.fillStyle = p.col[Math.min(2, Math.floor(k * 3))]; g.fillRect(p.x - s / 2, p.y - s / 2, s, s); } g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- the chips
  const CHIP = [['#f0ece0', '#a8a296'], ['#c45050', '#6e1420'], ['#e0a040', '#8a5a1c']];
  // (2026-12-24, the Dealer's shop: chip sets. They lie in every pot all game, where a back of your own is hardly ever seen: "card backs dont really make sense since you'll never see them".
  // Three chips to a set: [its face, its side, the marks round its edge, the middle, what is painted there], and what that is)
  const SETS = {
    blossom: { of: [['#fff1f3', '#c08a9c', '#ea7a9e', '#fbd0da', '#dc5c88'], ['#f08caa', '#9c3a5c', '#fff1f3', '#d75d86', '#ffeaf0'], ['#93325a', '#4c1230', '#f7b0c4', '#6a1c40', '#ffc2d2']],
      paint(g, i, C) { g.fillStyle = C[4]; for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * Math.PI * 0.4); g.beginPath(); g.moveTo(0, -0.05); g.bezierCurveTo(-0.3, -0.24, -0.34, -0.52, -0.11, -0.56); g.lineTo(0, -0.46); g.lineTo(0.11, -0.56); g.bezierCurveTo(0.34, -0.52, 0.3, -0.24, 0, -0.05); g.fill(); g.restore(); } g.fillStyle = C[3]; g.beginPath(); g.arc(0, 0, 0.1, 0, 7); g.fill(); } },
    moon: { of: [['#eef3ff', '#8492be', '#5670c4', '#cdd8f4', '#3f57a6'], ['#6280d4', '#26367a', '#eef3ff', '#3f59ac', '#f2f5ff'], ['#2a3570', '#0f1433', '#93a9ea', '#171d45', '#dfe7ff']],
      paint(g, i, C) { if (i !== 0) CardFace.crescent(g, i === 2 ? -0.08 : 0.04, 0, 0.46, -0.35, C[4]); if (i !== 1) CardFace.star4(g, i ? 0.27 : 0, i ? -0.16 : 0, i ? 0.24 : 0.54, C[4]); } },
    dawn: { of: [['#ffe9a8', '#b97f2c', '#e2622c', '#ffcf6a', '#bc4a1c'], ['#f28a42', '#8a3412', '#ffeab4', '#d6602a', '#ffeaaa'], ['#97304f', '#491024', '#f7ac54', '#6b1c38', '#ffca6c']],
      paint(g, i, C) { g.fillStyle = g.strokeStyle = C[4]; g.beginPath(); g.arc(0, 0.16, 0.28, Math.PI, 0); g.fill(); g.lineWidth = 0.09; for (let k = 0; k < 5; k++) { const a = Math.PI * (1.1 + k * 0.2); g.beginPath(); g.moveTo(Math.cos(a) * 0.36, 0.16 + Math.sin(a) * 0.36); g.lineTo(Math.cos(a) * 0.56, 0.16 + Math.sin(a) * 0.56); g.stroke(); } g.fillRect(-0.5, 0.23, 1, 0.09); g.fillRect(-0.3, 0.38, 0.6, 0.08); } },
  };
  // a chip from straight above, as a picture (n: how many dots across)
  const faces = {}, chipFace = (kind, i, n = 256) => {
    const key = kind + i + '/' + n; if (faces[key]) return faces[key]; const S = SETS[kind], C = S ? S.of[i] : [CHIP[i][0], CHIP[i][1], CHIP[i][0], CHIP[i][1], CHIP[i][1]], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n; g.translate(n / 2, n / 2); g.scale(n / 2, n / 2);
    g.fillStyle = C[0]; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); if (!S) { g.fillStyle = C[1]; g.beginPath(); g.arc(0, 0, 0.5, 0, 7); g.fill(); return (faces[key] = c); }
    g.fillStyle = C[2]; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; g.beginPath(); g.arc(0, 0, 1, a, a + 0.34); g.arc(0, 0, 0.76, a + 0.34, a, true); g.fill(); }
    if (n > 60) { g.strokeStyle = C[1]; g.lineWidth = 0.03; g.beginPath(); g.arc(0, 0, 0.75, 0, 7); g.stroke(); } g.fillStyle = C[3]; g.beginPath(); g.arc(0, 0, 0.68, 0, 7); g.fill(); g.save(); S.paint(g, i, C); g.restore(); return (faces[key] = c);
  };
  // (set: which one, yours if it isn't said. big: near enough to see what is painted on it)
  function chipAt(x, y, i, q = 1, set = TP.save.chips, big) {
    const g = UI.g, n = ((i % 3) + 3) % 3, S = SETS[set], C = S ? S.of[n] : CHIP[n], h = 2.5 * q; g.fillStyle = INK; g.beginPath(); g.ellipse(x, y + 1, 7.4, h + 1, 0, 0, 7); g.fill(); g.fillStyle = C[1]; g.beginPath(); g.ellipse(x, y + 0.8, 6.4, h + 0.1, 0, 0, 7); g.fill();
    if (!S) { g.fillStyle = C[0]; g.beginPath(); g.ellipse(x, y - 0.4, 6.4, h, 0, 0, 7); g.fill(); g.fillStyle = C[1]; g.beginPath(); g.ellipse(x, y - 0.4, 3.2, h * 0.48, 0, 0, 7); g.fill(); return; }
    g.fillStyle = C[2]; for (const a of [0.55, 1.2, 1.85, 2.5]) g.fillRect(x + Math.cos(a) * 6.1 - 0.7, y - 0.4 + Math.sin(a) * h, 1.4, 1.1); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(chipFace(set, n, big ? 256 : 48), x - 6.4, y - 0.4 - h, 12.8, h * 2); g.restore();
  }
  // one chip, thrown from here to there after d seconds. land: when it gets there
  function toss(x0, y0, x1, y1, d, i, land, o = {}) { const T = calm ? 0.12 : o.T || clamp(0.2 + Math.hypot(x1 - x0, y1 - y0) / 1500, 0.22, 0.42); chips.push({ x0, y0, x1, y1, t0: Proto.t + d, T, i, up: calm ? 0 : o.up == null ? 22 : o.up }); if (land) later(d + T, land); return d + T; }
  function drawChips() { const t = Proto.t; chips = chips.filter(c => t < c.t0 + c.T); for (const c of chips) { const u = (t - c.t0) / c.T; if (u < 0) continue; const k = u * (0.55 + 0.45 * u); chipAt(lerp(c.x0, c.x1, k), lerp(c.y0, c.y1, k) - Math.sin(u * Math.PI) * c.up, c.i, 0.5 + 0.9 * Math.abs(Math.cos(u * 9))); } }

  // ---------------------------------------------------------------- cards that leave the table: eaten by another, or taken back into their hand
  // (up: it goes in an arc that high, and big: larger on the way. flip: it turns face down as it goes: into a deck, threepots-deck.js)
  function ghost(c, b, x, y, d, T, o = {}) { ghosts.push({ c: Object.assign({}, c), x0: b.x, y0: b.y, s: b.s, x1: x, y1: y, t0: Proto.t + d, T, o, s1: o.s1 == null ? 0.1 : o.s1 }); }
  function drawGhosts() { const g = UI.g, t = Proto.t; ghosts = ghosts.filter(q => t < q.t0 + q.T); for (const q of ghosts) { const u = clamp((t - q.t0) / q.T, 0, 1); if (t < q.t0 && q.o.up != null) continue; const k = q.o.up == null ? u * u : u * u * (3 - 2 * u), arc = Math.sin(u * Math.PI), x = lerp(q.x0, q.x1, k), y = lerp(q.y0, q.y1, k) - arc * (q.o.up || 0), s = lerp(q.s, q.s1, k) * (1 + arc * (q.o.big || 0)); g.save(); g.translate(x, y); g.rotate((q.o.spin || 0) * (q.o.up == null ? k : arc)); g.scale(s, s); g.imageSmoothingEnabled = true; g.translate(-CW / 2, -CH / 2); loose(g, q.c, q.o.flip ? Object.assign({ turn: 1 - clamp(u / 0.6, 0, 1), free: true }, q.o.face) : q.o.face || {}); g.restore(); } }

  // The two cards stay in their rows. Only the weapon crosses the felt.
  // Use the pre-hit slots, including the gaps left by defeated cards.
  function drawStrike(strike, L) {
    const g = UI.g, B = TPBrush, { C, seg, out, glow, burst, ring, star, poly } = B;
    const { pair, t0, hit, end } = strike, t = Proto.t - t0, age = t - hit;
    const [src, dst] = pair.map(q => {
      const s = L.zOf(q.n), [x, y] = L.slot(q.p, q.w, q.c.at, q.n);
      return { x: x + CW * s / 2, y: y + CH * s / 2, s };
    });
    const dx = dst.x - src.x, dy = dst.y - src.y, angle = Math.atan2(dy, dx);
    const K = pair[0].w ? C.ice : C.gold, charge = out(seg(t, 0, 0.16)), fly = seg(t, 0.16, hit);
    const pull = calm ? 0 : charge * (1 - out(seg(fly, 0, 0.5)));
    const fade = 1 - seg(t, end - 0.095, end);
    g.save(); B.use(g);
    for (const [i, b] of [src, dst].entries()) {
      const q = pair[i], loss = q.gone ? seg(age, 0.075, 0.26) : 0;
      const recoil = calm ? 0 : Math.sin(seg(age, 0.03, 0.235) * Math.PI) * (i ? 5 : -3);
      const shift = recoil - (i ? 0 : 5 * pull);
      const x = b.x + Math.cos(angle) * shift, y = b.y + Math.sin(angle) * shift;
      const scale = b.s * (1 + (i ? 0 : 0.13 * pull)) * (calm ? 1 : 1 - 0.25 * loss);
      g.save();
      if (age < 0) glow(x, y, CW * scale, i ? '#ff5932' : K[2], 0.85 * charge, 1.22);
      g.globalAlpha *= 1 - loss;
      g.translate(x, y); g.rotate((i ? 0 : -0.11 * pull) + recoil * 0.026); g.scale(scale, scale);
      g.translate(-CW / 2, -CH / 2);
      loose(g, age < 0 ? q.c : { ...q.c, v: q.v1 }, { free: true });
      if (age < 0) {
        g.strokeStyle = i ? '#ff7956' : K[3]; g.lineWidth = 1.6 / scale;
        g.strokeRect(1, 1, CW - 2, CH - 2);
      } else if (!calm && age < 0.09) {
        g.fillStyle = B.rgba('#fff4da', 0.72 * (1 - age / 0.09)); g.fillRect(0, 0, CW, CH);
      }
      g.restore();
      if (!calm && age >= 0) {
        ring(x, y, i ? 36 : 24, 3, seg(age, 0, 0.19), K);
        burst(x, y, q.gone ? 20 : 9, seg(age, 0.02, 0.38), q.gone ? C.fire : K, { s: q.uid, v: q.gone ? 42 : 29, g: 24 });
      }
    }
    if (!calm) {
      // Wind up, accelerate along the line of aim, then hold the impact for a beat.
      const travel = fly * fly, x = src.x + dx * travel, y = src.y + dy * travel;
      if (age < 0.04) {
        g.save(); g.translate(x, y); g.rotate(angle);
        const k = 1.45 * charge;
        if (fly > 0) {
          const tail = -Math.hypot(dx, dy) * travel;
          poly([[tail, 0], [-8, -6], [4, 0], [-8, 6]], B.rgba(K[2], 0.72));
          poly([[tail, 0], [-5, -2], [4, 0], [-5, 2]], K[4]);
        }
        g.scale(Math.max(k, 0.01), Math.max(k, 0.01)); g.rotate(-0.65 * pull);
        glow(0, 0, 23, K[2], 0.9);
        B.blade(16, 0, 0, 30, C.steel);
        g.restore();
      }
      star(src.x, src.y, 16, seg(t, 0.09, 0.28), K);
      B.slash(dst.x - 21, dst.y - 16, 30, -0.51, 1.97, 10, seg(age, -0.012, 0.215), K);
      star(dst.x, dst.y, 31, seg(age, -0.01, 0.16), K, angle);
    }
    if (age >= 0) for (const [i, b] of [src, dst].entries()) {
      const q = pair[i], n = q.v0 - q.v1, pop = calm ? 1 : 1 + 0.2 * Math.sin(Math.PI * seg(age, 0, 0.13));
      g.save(); g.translate(b.x, b.y); g.scale(pop, pop); g.globalAlpha *= fade;
      // Serrated red seal with a brass edge, readable over light and dark card art.
      for (const [r, color] of [[20, '#210f16'], [18, '#ffc970'], [15, '#a12821']]) {
        const points = [];
        for (let j = 0; j < 24; j++) {
          const a = j * Math.PI / 12, d = r * (j % 2 ? 0.76 : 1);
          points.push([Math.cos(a) * d * (n >= 10 ? 1.2 : 1), Math.sin(a) * d]);
        }
        poly(points, color);
      }
      txt(g, '-' + n, 0, q.gone ? -11 : -8, 2, '#fff9dd', { outline: INK, align: 'center' });
      if (q.gone) txt(g, 'OUT', 0, 6, 1, '#ffd17b', { outline: INK, align: 'center' });
      g.restore();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- the sounds: felt, card and clay
  const N = (f, n) => f * Math.pow(2, n / 12), UPS = [0, 4, 7, 12, 16, 19, 24];
  const MINE = {
    tpLift(S, t) { S.swish(t, { dur: 0.07, f0: 1500, fp: 3400, f1: 2400, q: 1.1, gain: 0.05, peak: 0.4, pan: 0.05 }); S.burst(t, { dur: 0.012, f: 2600, q: 1.6, gain: 0.05, air: 0 }); },
    tpOver(S, t) { S.burst(t, { dur: 0.014, f: 1700, q: 2, gain: 0.11, air: 0 }); },
    tpHome(S, t) { S.swish(t, { dur: 0.13, f0: 2600, fp: 1900, f1: 900, q: 1.2, gain: 0.05, peak: 0.25, pan: 0 }); S.burst(t + 0.12, { dur: 0.018, f: 1300, q: 1.4, gain: 0.07, air: 0 }); },
    tpThrow(S, t) { S.swish(t, { dur: 0.16, f0: 700, fp: 2300, f1: 1200, q: 1.1, gain: 0.07, peak: 0.7, pan: 0.05 }); },
    // (w: how heavy the card is, 0 to 1)
    tpLand(S, t, w = 0.4) { S.burst(t, { dur: 0.028, f: 1250 - 350 * w, q: 0.9, gain: 0.2 + 0.08 * w, air: 0.1 }); S.thump(t, { f0: 165 - 45 * w, f1: 58, dur: 0.09 + 0.07 * w, gain: 0.15 + 0.13 * w }); S.burst(t + 0.012, { dur: 0.06, f: 420, q: 0.8, gain: 0.07, air: 0.1 }); },
    // (i: which chip of a run it is. Each one rings a little higher)
    tpChip(S, t, i = 0) { const f = N(1950, UPS[i % 7] / 2); S.tone(t, 0.05, { type: 'triangle', f0: f, f1: f * 0.94, gain: 0.07, attack: 0.001 }); S.tone(t + 0.022, 0.06, { type: 'triangle', f0: f * 1.31, f1: f * 1.24, gain: 0.032, attack: 0.001 }); S.burst(t, { dur: 0.008, f: 3600, q: 2, gain: 0.05, air: 0 }); },
    tpCut(S, t, i = 0) { S.swish(t, { dur: 0.09, f0: 5200, fp: 3600, f1: 1300, q: 1.8, gain: 0.17, peak: 0.12, pan: 0.1 }); S.burst(t + 0.012, { dur: 0.035, f: 900 - 60 * i, q: 1, gain: 0.3, air: 0.1 }); S.ring(t + 0.01, { f: 1480 - 90 * i, dur: 0.14, gain: 0.022, parts: [1, 2.76], vary: 0.02 }); },
    tpUp(S, t, i = 0) { S.pluck(t, { f: N(523, UPS[i % 7]), gain: 0.05, dur: 0.28 }); },
    tpFrost(S, t) { [0, 7, 14].forEach((n, i) => S.ring(t + i * 0.03, { f: N(1568, n), dur: 0.4, gain: 0.02, parts: [1, 2.76], vary: 0.01 })); S.burst(t, { dur: 0.05, f: 5200, q: 1.2, gain: 0.06, air: 0.2 }); },
    tpEat(S, t) { S.burst(t, { dur: 0.05, f: 620, q: 1.6, gain: 0.2, air: 0 }); S.thump(t, { f0: 130, f1: 60, dur: 0.1, gain: 0.24 }); S.burst(t + 0.09, { dur: 0.04, f: 480, q: 1.8, gain: 0.15, air: 0 }); },
    tpDeal(S, t) { S.burst(t, { dur: 0.02, f: 1900, q: 1.4, gain: 0.08, air: 0 }); S.swish(t, { dur: 0.06, f0: 1700, fp: 3000, f1: 1800, q: 1.2, gain: 0.03, peak: 0.3, pan: 0.05 }); },
    // (drawing: the top card slides off the deck, w: off theirs, further away. Shuffled: the two halves run into each other, faster and faster, and are knocked square)
    tpDraw(S, t, w = 0) { const q = w ? 0.55 : 1; S.swish(t, { dur: 0.11, f0: 1300, fp: 4200, f1: 2600, q: 1.2, gain: 0.085 * q, peak: 0.35, pan: 0.05 }); S.burst(t, { dur: 0.016, f: 2300, q: 1.5, gain: 0.1 * q, air: 0 }); S.burst(t + 0.05, { dur: 0.03, f: 3600, q: 1, gain: 0.045 * q, air: 0.1 }); },
    tpShuffle(S, t) { for (let i = 0; i < 13; i++) { const u = i / 12, at = 0.03 + 0.3 * (1 - Math.pow(1 - u, 1.6)); S.burst(t + at, { dur: 0.012, f: 1700 + 900 * u + (i % 2) * 260, q: 1.6, gain: 0.05 + 0.05 * u, air: 0 }); } S.swish(t + 0.02, { dur: 0.3, f0: 1100, fp: 2900, f1: 1900, q: 1, gain: 0.04, peak: 0.7, pan: 0 }); S.burst(t + 0.41, { dur: 0.022, f: 1300, q: 1.6, gain: 0.15, air: 0 }); S.thump(t + 0.41, { f0: 170, f1: 90, dur: 0.05, gain: 0.1 }); },
    tpPress(S, t) { S.burst(t, { dur: 0.016, f: 1100, q: 1.4, gain: 0.17, air: 0 }); },
// mana (threepots-gems.js). A stone takes light: glass, each a step higher than the one before. The new one rings longer. Paying: they crack, and are drawn in. What is left goes out
    tpMana(S, t, i = 0) { const f = N(988, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i % 12]); S.ring(t, { f, dur: 0.3, gain: 0.022, parts: [1, 2.76], vary: 0.004 }); S.burst(t, { dur: 0.008, f: 5200, q: 2, gain: 0.03, air: 0.1 }); },
    tpManaNew(S, t, i = 0) { const f = N(988, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i % 12]); S.burst(t, { dur: 0.012, f: 3800, q: 1.4, gain: 0.07, air: 0.2 }); S.ring(t, { f, dur: 0.75, gain: 0.034, parts: [1, 2, 2.76], vary: 0.004 }); S.ring(t + 0.05, { f: f * 1.5, dur: 0.6, gain: 0.018, parts: [1, 2.76], vary: 0.004 }); },
    tpPay(S, t, n = 1) { S.swish(t, { dur: 0.2, f0: 5200, fp: 3000, f1: 900, q: 1.3, gain: 0.05 + 0.006 * n, peak: 0.3, pan: 0.05 }); for (let i = 0; i < Math.min(n, 7); i++) { S.burst(t + i * 0.028, { dur: 0.012, f: 6200 - 420 * i, q: 1.8, gain: 0.06, air: 0.1 }); S.ring(t + i * 0.028, { f: N(1976, -i * 2), dur: 0.12, gain: 0.014, parts: [1, 2.76], vary: 0.02 }); } },
    tpManaOut(S, t) { [7, 4, 0].forEach((n, i) => S.ring(t + i * 0.05, { f: N(740, n), dur: 0.22, gain: 0.012, parts: [1, 2.76], vary: 0.01 })); S.swish(t, { dur: 0.22, f0: 2600, fp: 1500, f1: 600, q: 1.2, gain: 0.025, peak: 0.3, pan: 0 }); },
    tpKnock(S, t) { S.burst(t, { dur: 0.03, f: 520, q: 2, gain: 0.2, air: 0.1 }); S.thump(t, { f0: 190, f1: 110, dur: 0.06, gain: 0.2 }); },          // (a turn is over: a knuckle on the table)
    // (the breath before the last pot: chips run through the fingers, faster and faster. d: how long)
    tpRoll(S, t, d = 0.8) { const n = 11; for (let i = 0; i < n; i++) { const u = i / n, at = d * (1 - (1 - u) * (1 - u)) * 0.96; S.burst(t + at, { dur: 0.01, f: 2500 + 900 * u, q: 2, gain: 0.03 + 0.05 * u, air: 0 }); S.tone(t + at, 0.03, { type: 'triangle', f0: 1500 + 700 * u, f1: 1400 + 700 * u, gain: 0.012 + 0.02 * u, attack: 0.001 }); } },
    // (a raise: a heavy chip slapped on the wood, and a ring that rises. Staying in: the chip is turned over, and up it goes)
    tpRaise(S, t) { S.burst(t, { dur: 0.04, f: 900, q: 0.9, gain: 0.34, air: 0.1 }); S.thump(t, { f0: 210, f1: 52, dur: 0.2, gain: 0.36 }); S.ring(t + 0.01, { f: 1175, dur: 0.5, gain: 0.04, parts: [1, 2.76, 5.4], vary: 0.01 }); [0, 5].forEach((n, i) => S.ring(t + 0.09 + i * 0.09, { f: N(784, n), dur: 0.36, gain: 0.03, parts: [1, 2], vary: 0.01 })); },
    tpStay(S, t) { S.swish(t, { dur: 0.2, f0: 900, fp: 3200, f1: 2200, q: 1.1, gain: 0.08, peak: 0.6, pan: 0.05 }); [0, 4, 7, 12].forEach((n, i) => S.ring(t + 0.17 + i * 0.055, { f: N(784, n), dur: 0.42, gain: 0.035, parts: [1, 2], vary: 0.01 })); S.thump(t + 0.17, { f0: 150, f1: 70, dur: 0.12, gain: 0.2 }); },
    // (three that had no sound on this page until 2026-12-24: choosing a row, cards laid out on the table, and the Magistrate's frame shutting round a pot)
    ok(S, t) { SOUNDS.ui(S, t); },
    dlLay(S, t) { for (let i = 0; i < 5; i++) S.burst(t + i * 0.06, { dur: 0.02, f: 1900, q: 2.2, gain: 0.13 }); },
    bossSlam(S, t) { S.burst(t, { dur: 0.05, f: 700, q: 0.8, gain: 0.3, air: 0.1 }); S.thump(t, { f0: 180, f1: 44, dur: 0.24, gain: 0.4 }); S.ring(t + 0.01, { f: 392, dur: 0.4, gain: 0.03, parts: [1, 2.76, 5.4], vary: 0.01 }); },
    dlSquare(S, t) { S.burst(t, { dur: 0.025, f: 1500, q: 2, gain: 0.12 }); S.burst(t + 0.012, { dur: 0.04, f: 600, q: 1.5, gain: 0.08 }); },
    dlTable(S, t) { S.burst(t, { dur: 0.05, f: 380, q: 2.4, gain: 0.26 }); S.thump(t, { f0: 150, f1: 80, dur: 0.12, gain: 0.24 }); },
  };
  if (typeof SOUNDS !== 'undefined') for (const k in MINE) if (!SOUNDS[k]) SOUNDS[k] = MINE[k];
  // Scheduled jobs already run on the animation clock. Web Audio needs
  // wall seconds for intervals within a cue, without changing its pitch.
  const say = (name, arg) => {
    if (snd.mute) return;
    const rate = Proto.animationRate ?? 1;
    if (rate !== 1 && Number.isFinite(arg?.span)) {
      arg = { ...arg };
      for (const k of ['span', 'windup', 'back', 'lead', 'lockAt'])
        if (Number.isFinite(arg[k])) arg[k] /= rate;
    }
    try { Sfx.real(name, 0, arg); } catch (e) {}
  };
  // (a phone gives a small tick under the finger, where it can)
  const buzz = ms => { if (Stage.touch && !calm && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };

  return { frame, later, clear, hurry, body, put, fly, carry, seat, kick, hop, light, of, shake, spray, dust, drawBits, chipAt, chipFace, SETS, toss, drawChips, ghost, drawGhosts, drawStrike, say, buzz, calm, get dy() { return U.snap(thump); }, get busy() { return jobs.length > 0; }, _: { get bodies() { return bodies; }, get ghosts() { return ghosts; }, get chips() { return chips; } } };
})();
window.TPFeel = TPFeel;
