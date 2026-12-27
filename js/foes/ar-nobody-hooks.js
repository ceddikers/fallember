'use strict';
// SUPER ???: his words, icons, the line under each move, what a hit of his looks and sounds like. Loads after ar-nobody-big.js
{
  for (const k of ANB_KINDS) { FOE_WORD[k] = 'He'; FOE_PROPER.add(k); }
  // (his face in the turn order: without the bar he used to carry on his back. The one the book and the arena's own screens show, asked for with only a kind, is the colours alone with
  // room around them: he's narrower than their frame, and they'd cut into the other layers of the drawing)
  if (typeof Portraits !== 'undefined') {
    const of0 = Portraits.of; Portraits.of = function (u) {
      if (!u || !anbIs(u)) return of0.apply(this, arguments); const C = this.cache; if (!ANB_RULES && !C.nobody) of0.apply(this, arguments);
      if (!C.anbFace) { const st = C.anbFace = {}, N = ART.nobody, P = 40; N.draw(Object.assign({}, N.poses[N.rest], { bo: 1 }), st, {}); const c = document.createElement('canvas'); c.width = st.w + 2 * P; c.height = st.h + 2 * P; c.getContext('2d').drawImage(st.c, 0, 0, st.w, st.h, P, P, st.w, st.h); C.anbBook = { c, w: c.width, h: c.height, ox: st.ox - P, oy: st.oy - P }; }
      return u.side ? C.anbFace : C.anbBook;
    };
  }
  const PAL = { w: '#f4f2f6', s: '#a09ab8', d: '#4a4660', o: '#f080c8', g: '#58e8b4', b: '#6a8cf8', t: '#e6b89c', T: '#a8705e', y: '#ffd890', h: '#e2c890' };
  clbIcons(A => { Object.assign(A, {
    anbForm1: { pal: PAL, rows: ['.w.w.w.', '.s.s.s.', '.s.s.s.', '.s.s.s.', 'ddddddd', '.g.o.b.', '.......'] },
    anbForm2: { pal: PAL, rows: ['.....ww', '....wsw', '...wsd.', 'h.wsd..', '.hsd...', '.dhh...', 'y...h..'] },
    anbForm3: { pal: PAL, rows: ['.......', '.tttt..', 'tTtTtT.', 'tttttTt', 'tTTTTtt', '.ttttT.', '..tTT..'] },
    anbCatch: { pal: PAL, rows: ['..www..', '.w...w.', 'w..y..w', 'w.yyy.w', 'w..y..w', '.w...w.', '..www..'] },
  }); });
  const H = c => N3.hex(c), S1 = ['#ffffff', '#f1e6d2', '#b9bccb', '#5f6680'].map(H), S2 = ['#ffffff', '#ffe9c0', '#eeb478', '#96543e'].map(H), U = (s, a, b) => clamp((s - a) / (b - a), 0, 1);
  Object.assign(FX_KINDS, {
    // the knight's sword: one long cut, that opens
    anbGash(q, e, u, dt) { const k = U(dt, 0, e.life), R = e.R, c = Math.cos(e.a), s = Math.sin(e.a), L = R * easeOut(U(k, 0, 0.3)), gp = 1 + 7 * smooth(U(k, 0.25, 1)), th = R * 0.2 * (1 - U(k, 0.35, 1)); N3.paint(q, e.x - R - 8, e.y - R - 8, 2 * R + 16, 2 * R + 16, put => { for (let l = -L; l <= L; l += 0.8) { const v = 1 - (l / Math.max(1, R)) ** 2, w = th * v; for (const g of [-1, 1]) for (let m = 0; m < w; m += 0.8) { const z = m / Math.max(1, w), o = g * (gp * v * U(k, 0.2, 0.6) + m); if (k > 0.55 && ((l | 0) + (m | 0)) & 1) continue; put(e.x + c * l - s * o, e.y + s * l + c * o, S1[z < 0.35 ? 0 : z < 0.6 ? 1 : z < 0.85 ? 2 : 3]); } } }); },
    // his fist: pressed in, and out again all round
    anbDent(q, e, u, dt) { const k = U(dt, 0, e.life), R = e.R; N3.paint(q, e.x - R * 1.5, e.y - R * 1.5, 3 * R, 3 * R, put => { const n = 11; for (let i = 0; i < n; i++) { const g = i / n * TAU + e.a, r0 = R * (0.22 + 0.7 * easeOut(k)), r1 = r0 + R * (0.5 + 0.3 * hash2(i, 2, 4)) * (1 - k), w0 = R * 0.13 * (1 - k); for (let r = r0; r < r1; r += 0.8) { const w = w0 * (1 - (r - r0) / Math.max(1, r1 - r0)); for (let m = -w; m <= w; m += 0.8) put(e.x + Math.cos(g) * r - Math.sin(g) * m, e.y + Math.sin(g) * r + Math.cos(g) * m, S2[Math.abs(m) < w * 0.5 ? 0 : Math.abs(m) < w * 0.8 ? 1 : 2]); } } if (k < 0.4) { const r = R * 0.34 * (1 - k * 2.2); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y < r * r) put(e.x + x, e.y + y, S2[x * x + y * y < r * r * 0.5 ? 0 : 1]); } }); },
  });
  // (which way each of them cuts. A key on its own is a fist)
  const GA = { m1: 0.06, m2: -0.12, m3: 1.2, blade: 1.15, top: 1.35, r: 0.05, rz: 1.2 }, FI = { knee: 24, one: 40, l: 24, r: 28, rz: 36, w: 26, wz: 36, p: 30, pz: 36, blk: 30, fin: 40 };
  const cut = (V, o) => { const k = o.b.def.k; if (GA[k] != null) o.put('anbGash', { R: k === 'r' || k === 'm1' || k === 'm2' ? 36 : 46, a: GA[k], life: 0.32 }); else o.put('anbDent', { R: 24, a: 0.2, life: 0.26 }); }, hit = (V, o) => { const k = o.b.def.k; o.put('anbDent', { R: FI[k] || 28, a: 0.3 * (o.b.i || 0), life: k === 'one' || k === 'fin' ? 0.36 : 0.27 }); };
  const SAY = { tells: { anbDown: 'He puts his swords away for a bigger one', anbMind: 'He tries it on each of you, near to far', anbBehind: 'He gets there first, then the sword does', anbTop: 'He rides it down on all of you', anbRound: 'It swings him round. Block all five', anbShow: 'He does your move back, next to you',
    anbBack: 'He gives the sword back', anbOne: 'One punch, and it\'s very strong', anbLR: 'Two punches, a wait, then two more', anbAll: 'He walks through all of you, six hits', anbPock: 'He kicks from the side of that pocket', anbTurn: 'Hit him, then block him, turn by turn' } };
  for (const k of ANB_KINDS) sfkHook(k, { tones: ['#ffffff', '#f1e6d2', '#b9bccb', '#5f6680'], drops: [], note: 'I got greedy and hit him late, so he did it right back to me.', tells: SAY.tells,
    shapes: { anbMind: cut, anbBehind: cut, anbTop: cut, anbRound: cut, anbOne: hit, anbLR: hit, anbAll: hit, anbPock: hit, anbTurn: hit }, snd: { anbMind: 'fhBlade', anbBehind: 'fhClub', anbTop: 'fhClub', anbRound: 'fhBlade', anbOne: 'fhClub', anbLR: 'fhClub', anbAll: 'fhClub', anbPock: 'fhClub', anbTurn: 'fhClub' } });
}
