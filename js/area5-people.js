'use strict';
// AREA 5's PEOPLE WHO DON'T FIGHT (2026-12-24): the cabin boy the Two Admirals shout through, the old oarsman, the woman with the charcoal, and four people of the
// Raft with a lamp each. Only for the scenes (js/area5-story.js) and wherever a boss needs the cabin boy. Drawn with area 5's brush (js/foes/a5-kit.js).
//   ART.cabinboy  ART.oarsman  ART.charcoal  ART.raft1 .. raft4      poses: idle, talk, and the ones named below
// A pose: hx hy hips, cx cy cl chest and its lean, ff fb feet, tip nod, rx ry / lx ly hands (rx: the hand nearest us), ey eyes (0 open, 1 half shut, 2 shut, 3 happy)
if (typeof ART !== 'undefined' && typeof a5cRig === 'function') {
  const EY = ['open', 'calm', 'shut', 'happy'], base = { hx: 0, hy: -24, cx: 1, cy: -34, cl: 3, ff: 6, ffu: 0, fb: -5, fbu: 0, tip: 0, rx: 4, ry: -22, lx: 10, ly: -23, er: 1, el: 1, ey: 0, drop: 0, lean: 0, go: 0, gait: 0, sit: 0, lamp: 0, tm: 0 };
  const ps = L => { const o = {}; for (const k in L) o[k] = Object.assign({}, base, L[k]); return o; };
  // the walk, the breath and leaning in to talk, on top of any pose
  const live = p => { const q = Object.assign({}, p), d = (p.drop || 0) * 0.5; if (p.go > 0) { const a = p.gait * TAU, s = Math.sin(a), c = Math.cos(a); q.ff = 1 + 8 * s; q.fb = 1 - 8 * s; q.ffu = Math.max(0, c) * 4; q.fbu = Math.max(0, -c) * 4; q.hy -= Math.abs(c) * 1.2; q.cy -= Math.abs(c) * 1.2; } q.cy += d; q.cx += (p.lean || 0) * 0.7; q.cl += (p.lean || 0); q.ry += d; q.ly += d; return q; };
  const add = (k, poses, paint, o = {}) => { ART[k] = Object.assign({ poses, rest: 'idle', still: true, mirror: false, draw(p, st) { paint(live(p)); a5Light(o.lamp || {}); sprKeep(st, true, null); return st; } }, o); };
  const R5 = L => a5R(L), SK = { fair: R5(['#6c2c20', '#a85c40', '#e89c70', '#ffd0a4', '#fff0d8']), brown: R5(['#40201c', '#7c4430', '#bc7850', '#e8ac78', '#ffdcac']), dark: R5(['#1c0c0c', '#442018', '#7c4430', '#b47850', '#e0a878']) };
  const FP = { fair: { a: '#6c2c20', s: '#a85c40', S: '#e89c70', T: '#ffd0a4', q: '#f08868' }, brown: { a: '#40201c', s: '#7c4430', S: '#bc7850', T: '#e8ac78', q: '#d0785c' }, dark: { a: '#1c0c0c', s: '#442018', S: '#7c4430', T: '#b47850', q: '#9c4c38' } };
  const face = (G, p, sk, b, i = '#241810') => a5eFace(G.hd, a5Pal(Object.assign({ b, k: '#0c0a10', i, w: '#ffffff' }, FP[sk])), EY[Math.round(p.ey) || 0], p.tip);
  const legs = (G, trouser, boot, o = {}) => { for (const [x, k, a, far] of [[o.w || 2, G.kF, G.aF, 1], [-(o.w || 2), G.kB, G.aB, 0]]) { a5eBoot(a, boot, { s: o.s || 0.88, h: o.h || 5, m: { amb: far ? 0 : 0.14 } }); a5eTrouser(G.h(x, 0), k, a, (far ? 4.4 : 5) * (o.t || 1), trouser, { k: 0.8, m: { amb: far ? 0 : 0.12 } }); } };
  const trunk = (G, R, o = {}) => { const { C, h } = G, w = o.w || 1; a5Mass([['p', a5Sp([C(-2, -8.8), C(-8 * w, -7), C(-8 * w, 2), h(-7.4 * w, 1), h(0, 4 + (o.long || 0)), h(7.4 * w, 1), C(8 * w, 2), C(7.6 * w, -7), C(3, -9.4)], 6), 8, 0.85]], R, Object.assign({ dir: 1.5, len: 6, grain: 0.18, amb: 0.14 }, o.m || {})); };
  const neck = (G, sk) => a5Mass([['c', G.n, clbOff(G.hd, -1, 3), 2.7, 2.6]], SK[sk], { grain: 0 });
  // a small lamp on a ring, hanging from a hand; it sways
  const lamp = (c, t) => { c = a5P(c); const s = Math.sin(t * 1.7) * 1.2, x = c.x + s, y = c.y + 3; a5cLine([c.x, c.y], [x, y + 1], A5EIR.t[4]); a5Mass([['c', [x - 2.6, y + 1.4], [x + 2.6, y + 1.4], 1.1, 1.1], ['c', [x - 2.8, y + 10], [x + 2.8, y + 10], 1.2, 1.2]], A5EIR, { grain: 0, amb: 0.2 }); a5eGlow({ x, y: y + 5.8 }, 3.4); a5cLine([x - 3.4, y + 2], [x - 3.4, y + 9.4], A5EIR.t[3]); a5cLine([x + 3.4, y + 2], [x + 3.4, y + 9.4], A5EIR.t[3]); };

  // ---------------------------------------------------------------- THE CABIN BOY: one side of him is red and the other's blue, because nobody could agree
  {
    const red = R5(['#4c0c18', '#941c28', '#d83c34', '#ff7c5c', '#ffc0a0']), blue = R5(['#0c1848', '#1c3c8c', '#3068cc', '#6ca4f4', '#c4e4ff']), wh = R5(['#5c6c8c', '#a0b0c4', '#dce4e4', '#fffcf0', '#ffffff']), hair = R5(['#3c1c0c', '#7c4014', '#c47828', '#f4b458', '#ffe4a0']), bag = R5(['#2c1c14', '#5c3c24', '#946840', '#c89c68', '#f0d0a0']), L = { sw: 5.2, sy: -5, ua: 8.6, fa: 8.2, th: 8.4, ca: 8.2, hw: 2, nk: -7.6, hd: -6.6 };
    const st = (o = {}) => Object.assign({ hy: -16, cy: -24, cx: 0, cl: 8, ff: 4, fb: -4, tip: 8, rx: 3, ry: -14, lx: 6, ly: -14.6, ey: 1 }, o);
    add('cabinboy', ps({ idle: st(), talk: st({ cl: 3, tip: 0, lx: 13, ly: -25, ey: 0 }), left: st({ cl: 2, tip: -10, lx: 9, ly: -30, ey: 0 }), paper: st({ cl: 2, tip: -6, lx: 15, ly: -30, rx: 13, ry: -28, ey: 1, sit: 0, lamp: 2 }), sleep: st({ hy: -9, cy: -17, cl: 22, tip: 24, ff: 14, fb: 10, rx: 8, ry: -8, lx: 11, ly: -8, ey: 2 }) }), p => {
      prBegin(-24, -62, 30, 8); const G = a5eRig(p, L), { C, h, hh } = G, half = (R, f) => a5Recol(R, f);
      a5eSleeve(G.sL, G.eL, G.hL, 3.4, blue, { k: 0.86 }); a5Palm(G.hL, 0, SK.fair, 0.72, 1);
      for (const [x, k, a, far, M] of [[1.6, G.kF, G.aF, 1, wh], [-1.6, G.kB, G.aB, 0, wh]]) { a5eBoot(a, R5(['#0c0a10', '#241c28', '#4c4454', '#847c90']), { s: 0.68, h: 3, m: { amb: far ? 0 : 0.14 } }); a5eTrouser(h(x, 0), k, a, 3.9, M, { k: 0.72, r2: 1.1, m: { amb: far ? 0 : 0.1 } }); }
      trunk(G, red, { w: 0.82 }); half(red, (x, y) => (x - (G.C(1.6, 0).x) > 0 ? blue : null)); a5Mass([['p', [C(-3, -7), C(5.4, -7.6), C(4.6, -2), C(1.2, 1), C(-2.4, -2)], 1.6, 0.6]], wh, { grain: 0, amb: 0.22 }); a5Ln([C(-1.6, -4), C(1.2, 0), C(3.6, -4)], blue.t[2]);
      for (const y of [1.4, 4]) { a5eGlow(C(2, y), 0.8, A5EBR); }
      // the bag with the messages in it, and one sticking out
      a5cLine(C(4, -6), h(-5, 2), bag.t[1]); a5Mass([['p', [h(-10, -1), h(-2, -1), h(-1.6, 6), h(-10.6, 6)], 1.6, 0.6]], bag, { grain: 0.2, amb: 0.2 }); a5Mass([['p', [h(-8, -4), h(-4, -4.6), h(-3.6, -1), h(-8, -1)], 0.8, 0.4]], wh, { grain: 0, soft: 0, amb: 0.3 }); a5Ln([h(-10, 1.6), h(-2, 1.6)], bag.t[4], false);
      neck(G, 'fair'); a5Mass([...a5Lock([hh(-3, -3), hh(-8, -1), hh(-9, 5)], 3, 0.6), ...a5Lock([hh(-2, -4), hh(-7, -4), hh(-10, 0)], 3, 0.6)], hair, { grain: 0.24, dir: 1.3, amb: 0.14 }); face(G, p, 'fair', '#7c4014'); a5Mass([...a5Lock([hh(0, -6), hh(5, -5), hh(7, -1)], 2.4, 0.6), ...a5Lock([hh(-2, -6), hh(2, -4), hh(3, -1.6)], 2.2, 0.5)], hair, { grain: 0.24, dir: 0.5, amb: 0.26 });
      // a round white hat with half a ribbon of each
      a5Mass([['c', hh(-6, -7), hh(6.4, -8), 2.8, 2.8], ['c', hh(-4, -10), hh(4, -10.8), 2.6, 2.6]], wh, { grain: 0, dir: 0, amb: 0.2 }); a5Mass([['c', hh(-7, -5.6), hh(7, -6.8), 1.2, 1.2]], red, { grain: 0, amb: 0.3 }); half(red, x => (x > hh(1, 0).x ? blue : null)); a5Mass([...a5Lock([hh(-7, -5.6), hh(-10, -2), hh(-11.6, 3)], 1.2, 0.5)], red, { grain: 0, amb: 0.2 });
      a5eSleeve(G.sR, G.eR, G.hR, 3.6, red, { k: 0.86 }); a5Palm(G.hR, 20, SK.fair, 0.74, 1); if (p.lamp === 2) { const c = clbMix(G.hR, G.hL, 0.5); a5Mass([['p', [clbOff(c, -5, -9), clbOff(c, 6, -9), clbOff(c, 6, 5), clbOff(c, -5, 5)], 0.8, 0.4]], wh, { grain: 0, soft: 0, amb: 0.3 }); for (let i = 0; i < 4; i++) a5Ln([clbOff(c, -3, -6 + i * 2.6), clbOff(c, 3 - (i === 3 ? 3 : 0), -6 + i * 2.6)], wh.t[0], false); }
    });
  }
  // ---------------------------------------------------------------- THE OLD OARSMAN: on a crate at the last boat, with the oar he won't put down
  {
    const wool = R5(['#0c2430', '#1c4c58', '#3c8488', '#7cc4b4', '#d0f8e0']), pants = R5(['#201818', '#443430', '#74604c', '#a89474', '#dccca4']), hair = R5(['#68748c', '#a4b0c0', '#e0e8e8', '#ffffff', '#ffffff']), cap = R5(['#181c2c', '#343c54', '#5c6884', '#94a0b8', '#d4dce8']), rug = R5(['#4c1420', '#8c2c30', '#cc5440', '#f49468', '#ffd8a8']);
    const st = (o = {}) => Object.assign({ hx: -5, hy: -17, cx: -2, cy: -28, cl: 12, ff: 11, fb: 4, tip: 6, rx: 12, ry: -34, lx: 13, ly: -24, ey: 1 }, o);
    add('oarsman', ps({ idle: st(), talk: st({ cl: 6, tip: -4, lx: 21, ly: -30, ey: 0 }), far: st({ cl: 2, tip: -10, cx: -3, ey: 1 }), nod: st({ cl: 16, tip: 14, ey: 2 }) }), p => {
      prBegin(-34, -84, 34, 10); const G = a5cRig(p), { C, h, hh } = G;
      a5Mass([['p', [[-18, -14], [6, -14], [6, 1], [-18, 1]], 1.4, 0.4]], A5EWD, { dir: 0, len: 12, wid: 1.6, grain: 0.3, amb: 0.1 }); for (const y of [-9, -4]) a5Ln([[-18, y], [6, y]], A5EWD.t[0], false);
      { const a = { x: 16, y: 5 }, b = { x: 9, y: -78 }; a5Mass([['c', a, clbMix(a, b, 0.66), 1.5, 1.4]], A5EWD, { dir: 1.6, len: 10, wid: 1, grain: 0.22, amb: 0.14 }); a5Mass([['p', a5Sp([a5ePt(clbMix(a, b, 0.64)), a5ePt(clbOff(clbMix(a, b, 0.74), -4, 0)), a5ePt(clbOff(b, -3.4, 0)), a5ePt(clbOff(b, 3, -0.4)), a5ePt(clbOff(clbMix(a, b, 0.74), 4, 0))], 4), 2, 0.5]], A5EWD, { dir: 1.6, len: 12, wid: 1.2, grain: 0.24, amb: 0.2 }); a5Ln([clbMix(a, b, 0.68), clbMix(a, b, 0.98)], A5EWD.t[1]); a5Mass([['p', [clbOff(b, -3.4, 0), clbOff(b, 3, -0.4), clbOff(b, 3.6, 8), clbOff(b, -4, 8)], 1, 0.4]], rug, { grain: 0, soft: 0, amb: 0.2 }); }
      a5eSleeve(G.sL, G.eL, G.hL, 4.4, wool, { k: 0.82 }); a5Grip(G.hL, 60, SK.brown, 0.88, 1, 1);
      for (const [x, k, a, far] of [[2, G.kF, G.aF, 1], [-1, G.kB, G.aB, 0]]) { a5eBoot(a, R5(['#141018', '#342c30', '#645850', '#a09078']), { s: 0.94, h: 7, m: { amb: far ? 0 : 0.14 } }); a5eTrouser(h(x, 0), k, a, far ? 4.6 : 5.2, pants, { k: 0.6, m: { amb: far ? 0.02 : 0.14 } }); }
      trunk(G, wool, { w: 1.06, m: { len: 5, wid: 1.4, grain: 0.24 } }); a5Mass([['c', C(-3, -8.6), C(3.6, -9), 3, 3]], wool, { grain: 0.2, dir: 0, amb: 0.24 });
      // a blanket over his knees
      a5Mass([['p', a5Sp([a5ePt(h(-6, -3)), a5ePt(h(6, -5)), a5ePt(h(15, -3)), a5ePt(h(17, 7)), a5ePt(h(9, 10)), a5ePt(h(-6, 8))], 5), 5, 0.7]], rug, { dir: 1.2, len: 6, grain: 0.2, amb: 0.16 }); a5Recol(rug, (x, y) => ((Math.round(x * 0.9 + y * 0.3) % 6 + 6) % 6 === 0 || (Math.round(y - x * 0.2) % 7 + 7) % 7 === 0 ? hair : null));
      a5Mass([['c', hh(-6, -1), hh(-5, 3), 3, 2.4]], hair, { grain: 0.2, dir: 1.4, amb: 0.14 }); face(G, p, 'brown', '#dce4e8'); a5Mass([...a5Lock([hh(5, 4), hh(8, 5), hh(9, 8)], 2.2, 0.6), ...a5Lock([hh(4, 4), hh(1, 5), hh(-1, 9)], 2.4, 0.6)], hair, { dir: 0.4, len: 4, grain: 0.24, amb: 0.24 });
      a5Mass([['p', a5Sp([a5ePt(hh(-8, -5)), a5ePt(hh(-8.6, -9)), a5ePt(hh(-2, -12.4)), a5ePt(hh(6, -11)), a5ePt(hh(8, -7))], 5), 3, 0.7]], cap, { dir: 0.2, len: 4, grain: 0.24, amb: 0.16 }); a5Mass([['c', hh(3, -6.4), hh(11, -6), 1.4, 1]], cap, { grain: 0, amb: 0.28 });
      a5eSleeve(G.sR, G.eR, G.hR, 4.8, wool, { k: 0.82 }); a5Grip(G.hR, 92, SK.brown, 0.94, 1, 1);
    });
  }
  // ---------------------------------------------------------------- THE WOMAN WITH THE CHARCOAL: black to the elbows, three pencils in her hair, a board on her knees
  {
    const smock = R5(['#5c4028', '#9c7444', '#d4ac70', '#f8dca4', '#fff8dc']), skirt = R5(['#241430', '#48285c', '#7c4c90', '#b484c0', '#e8c4ec']), hair = R5(['#0c0a14', '#201c30', '#40384c', '#706880', '#a8a0b4']), coal = R5(['#08080c', '#18181f', '#303038', '#54545e']), paper = R5(['#6c4c30', '#a47c50', '#d8b080', '#f0d4a8', '#fff0d0']);
    const st = (o = {}) => Object.assign({ hx: -5, hy: -17, cx: -3, cy: -28, cl: 9, ff: 12, fb: 7, tip: 10, rx: 13, ry: -24, lx: 6, ly: -18, ey: 1, tm: 0 }, o);
    add('charcoal', ps({ idle: st(), talk: st({ cl: 3, tip: -6, rx: 16, ry: -36, ey: 0 }), look: st({ cl: 2, tip: -10, rx: 11, ry: -40, ey: 1 }), work: st({ rx: 15, ry: -27 }), show: st({ cl: -2, tip: -4, rx: 17, ry: -34, lx: 15, ly: -20, ey: 3, lamp: 3 }) }), p => {
      prBegin(-34, -70, 40, 10); const G = a5cRig(p), { C, h, hh } = G, wk = p.lamp === 3 ? 0 : 1;
      for (const [a, b] of [[[-12, -14], [-16, 0]], [[-6, -14], [-6, 0]], [[0, -14], [4, 0]]]) a5Mass([['c', a, b, 1.7, 1.3]], A5EWD, { grain: 0.2, amb: 0.1 }); a5Mass([['c', [-13, -14], [1, -14], 2.2, 2.2]], A5EWD, { grain: 0.3, dir: 0, len: 8, amb: 0.2 });
      a5eBoot(G.aF, coal, { s: 0.8, h: 5 }); a5eBoot(G.aB, coal, { s: 0.8, h: 5, m: { amb: 0.14 } });
      a5Mass([['p', a5Sp([a5ePt(h(-8, -2)), a5ePt(h(6, -4)), a5ePt(h(14, 0)), a5ePt(h(19, 13), 1), a5ePt(h(8, 14.4)), a5ePt(h(-4, 13), 1), a5ePt(h(-10, 5))], 5), 7, 0.8]], skirt, { dir: 1.3, len: 8, wid: 1.7, grain: 0.2, amb: 0.14, folds: [{ p: [h(4, -2), h(7, 6), h(8, 13)], w: 2.4, d: 0.26 }] });
      trunk(G, smock, { w: 0.92 }); for (let i = 0; i < 16; i++) { const q = C(-6 + 12 * hash2(i, 1, 71), -6 + 11 * hash2(i, 2, 71)); a5Dot(q.x, q.y, coal.t[2]); a5Dot(q.x + 1, q.y, coal.t[2]); }
      // the board, with brown paper pinned to it and a drawing going on it
      { const q = clbFrame({ x: 15 + 6 * (1 - wk), y: -21 - 6 * (1 - wk) }, wk ? 34 : 6), c = [q(-9, -11), q(9, -11), q(9, 11), q(-9, 11)]; a5Mass([['p', c, 1.2, 0.4]], A5EWD, { grain: 0.2, amb: 0.2 }); a5Mass([['p', [q(-7.6, -9.6), q(7.6, -9.6), q(7.6, 9.6), q(-7.6, 9.6)], 0.8, 0.3]], paper, { grain: 0.08, soft: 0, amb: 0.3 }); for (const [x, y, l] of [[-5, 0, 7], [-2, -2, 9], [1, 1, 6], [4, -1, 8]]) { a5Ln([q(x, y), q(x, y + l)], coal.t[1], false); a5Dot(q(x, y - 1.6).x, q(x, y - 1.6).y, coal.t[1]); a5Dot(q(x + 1, y - 1.6).x, q(x + 1, y - 1.6).y, coal.t[0]); } }
      a5eSleeve(G.sL, G.eL, G.hL, 3.8, smock, { k: 0.5 }); a5Mass([['c', clbMix(G.eL, G.hL, 0.44), G.hL, 2.3, 2]], coal, { grain: 0.1, amb: 0.14 }); a5Grip(G.hL, 20, coal, 0.8, 1, 1);
      neck(G, 'dark'); a5Mass([['c', hh(-6, -3), hh(-5.4, 2), 3.6, 2.8]], hair, { grain: 0.2, dir: 1.4, amb: 0.14 }); a5Mass([['c', hh(-9, -9), hh(-8.4, -8.6), 4.6, 4.2]], hair, { grain: 0.26, dir: 0.6, amb: 0.2 }); for (const [a, c] of [[-150, '#e8b830'], [-118, '#d84838'], [-84, '#4c9cd8']]) { const u = castAt(hh(-9, -9), a); a5Mass([['c', u(-6), u(8), 0.9, 0.9]], R5([c, c, c, '#ffffff']), { grain: 0, soft: 0, amb: 0.2 }); }
      face(G, p, 'dark', '#201c30'); a5Mass([...a5Lock([hh(0, -6), hh(5, -5.4), hh(8, -2)], 2.6, 0.6), ...a5Lock([hh(-2, -6), hh(-6, -3), hh(-7, 2)], 2.8, 0.6), ['c', hh(-6, -6), hh(4, -7), 2.8, 2.4]], hair, { grain: 0.2, dir: 0.4, amb: 0.2 }); a5Dot(hh(4, 3).x, hh(4, 3).y, coal.t[1]); a5Dot(hh(5, 3).x, hh(5, 3).y, coal.t[1]);
      a5eSleeve(G.sR, G.eR, G.hR, 4.2, smock, { k: 0.5 }); a5Mass([['c', clbMix(G.eR, G.hR, 0.44), G.hR, 2.5, 2.1]], coal, { grain: 0.1, amb: 0.2 }); a5Grip(G.hR, -30, coal, 0.84, 1, 1); { const u = castAt(G.hR, -40); a5Mass([['c', u(0), u(6), 1, 0.8]], coal, { grain: 0, amb: 0.3 }); }
    });
  }
  // ---------------------------------------------------------------- PEOPLE OF THE RAFT: what they were wearing the night they went out, nine years on. Each has a lamp
  const FOLK = [
    { sk: 'dark', top: ['#4c1c0c', '#944014', '#dc7428', '#ffac54', '#ffe0a0'], leg: ['#141c2c', '#28384c', '#485c70', '#7c94a4'], hair: ['#0c0a14', '#201c30', '#40384c', '#706880'], hat: ['#1c3018', '#3c5c30', '#6c9450', '#a8cc80'], b: '#201c30', kind: 'scarf' },
    { sk: 'fair', top: ['#143c38', '#24685c', '#3ca084', '#7cd4ac', '#d0fcd8'], leg: ['#40200c', '#784418', '#b87c34', '#e8b868'], hair: ['#4c2810', '#885020', '#c88838', '#f4c468'], hat: null, b: '#885020', kind: 'long' },
    { sk: 'brown', top: ['#241448', '#48287c', '#7c50b8', '#b48ce4', '#ecdcff'], leg: ['#201818', '#443430', '#74604c', '#a89474'], hair: ['#68748c', '#a4b0c0', '#e0e8e8', '#ffffff'], hat: ['#5c1020', '#a02838', '#e05050', '#ff9c88'], b: '#dce4e8', kind: 'cap' },
    { sk: 'fair', top: ['#5c5c74', '#9c9cac', '#d4d4d8', '#fffcf0', '#ffffff'], leg: ['#0c1848', '#183480', '#2c64c8', '#6ca4f4'], hair: ['#5c1808', '#a83c10', '#ec7424', '#ffb45c'], hat: null, b: '#a83c10', kind: 'curl' },
  ];
  FOLK.forEach((o, n) => {
    const top = R5(o.top), leg = R5(o.leg), hair = R5(o.hair), hat = o.hat && R5(o.hat), boot = R5(['#1c100c', '#442818', '#805030', '#bc8854']);
    const st = (q = {}) => Object.assign({ hy: -23.6, cy: -34, lx: 12, ly: -31, rx: 3, ry: -21, ey: 0, lamp: 1 }, q);
    add('raft' + (n + 1), ps({ idle: st({ ey: n % 3 ? 0 : 1 }), up: st({ cl: -4, tip: -10, lx: 14, ly: -56, rx: -3, ry: -52, er: -1, ey: 3 }), up2: st({ cl: 2, tip: -6, lx: 16, ly: -51, rx: -6, ry: -47, er: -1, ey: 3 }), down: st({ cl: 8, tip: 12, lx: 9, ly: -26, rx: 4, ry: -20, ey: 1 }), clap: st({ cl: 4, tip: -2, lx: 10, ly: -31, rx: 9, ry: -30, ey: 3, lamp: 0 }), clap2: st({ cl: 4, tip: -4, lx: 14, ly: -34, rx: 2, ry: -27, ey: 3, lamp: 0 }), haul: st({ hx: -4, cx: -8, cl: -16, tip: -4, ff: 11, fb: -8, lx: 11, ly: -26, rx: 8, ry: -24, ey: 1, lamp: 0 }) }), p => {
      prBegin(-30, -84, 34, 10); const G = a5cRig(p), { C, h, hh } = G;
      a5eSleeve(G.sL, G.eL, G.hL, 4, top, { k: 0.7 }); a5Mass([['c', clbMix(G.eL, G.hL, 0.64), G.hL, 2.4, 2]], SK[o.sk], { grain: 0, amb: 0.12 }); if (p.lamp === 1 || (p.lamp > 0.5 && p.lamp < 1.5)) lamp(G.hL, p.tm + n); a5Grip(G.hL, 0, SK[o.sk], 0.84, 1, 1);
      legs(G, leg, boot); trunk(G, top, { long: n === 1 ? 6 : 1 });
      if (n === 0) a5Ribbon([C(-4, -8), C(3, -6), C(5, 0), C(3, 7)], 2.4, hat, { twist: 0.5 });
      neck(G, o.sk); const long = o.kind === 'long'; a5Mass([...a5Lock([hh(-3, -3), hh(-9, -1), hh(-10, long ? 10 : 5), hh(-8, long ? 19 : 8)], 4, 0.6), ...a5Lock([hh(-3, -3), hh(-8, 2), hh(-6, long ? 14 : 7)], 3.2, 0.6)], hair, { dir: 1.4, len: 5, wid: 1, grain: 0.28, amb: 0.14 }); face(G, p, o.sk, o.b);
      a5Mass([...a5Lock([hh(0, -6), hh(5, -5), hh(8, -1)], 2.6, 0.6), ...a5Lock([hh(-2, -6), hh(-7, -4), hh(-9, 2)], 3, 0.6), ['c', hh(-5, -6.4), hh(4, -7.4), 2.8, 2.6]], hair, { dir: 0.5, len: 4, wid: 1, grain: 0.28, amb: 0.22 });
      if (o.kind === 'curl') a5Mass([[-7, -8], [-2, -11], [4, -10], [8, -6], [-10, -3]].map(([x, y]) => ['c', hh(x, y), hh(x + 0.4, y), 3.6, 3.4]), hair, { grain: 0.3, dir: 0.7, amb: 0.2 });
      if (o.kind === 'cap') { a5Mass([['p', a5Sp([a5ePt(hh(-8, -5)), a5ePt(hh(-8, -10)), a5ePt(hh(-3, -15)), a5ePt(hh(5, -13)), a5ePt(hh(7.4, -7))], 5), 4, 0.8]], hat, { dir: 1.4, len: 5, grain: 0.24, amb: 0.16 }); a5Mass([['c', hh(-8, -6), hh(7, -7.6), 1.8, 1.8]], hat, { grain: 0.2, dir: 1.5, len: 3, amb: 0.26 }); a5Mass([['c', hh(-4, -16), hh(-3.6, -16), 2.4, 2.4]], hair, { grain: 0.2, amb: 0.24 }); }
      a5eSleeve(G.sR, G.eR, G.hR, 4.4, top, { k: 0.7 }); a5Mass([['c', clbMix(G.eR, G.hR, 0.64), G.hR, 2.6, 2.2]], SK[o.sk], { grain: 0, amb: 0.2 }); a5Grip(G.hR, 10, SK[o.sk], 0.88, 1, 1);
    });
  });
}
