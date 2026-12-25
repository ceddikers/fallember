'use strict';
// HESTER, SIX O'CLOCK (area 6 act 1's boss, docs/plan/83, section 5; 2026-12-25): how she's drawn, both halves. Tall, about sixty, very straight. A long coat that was blue before the light got
// it: it's white all down the front and still blue at the back. Short gray hair. Her right arm's white, like paper with a lamp behind it. That's the hand that was over the edge, and she keeps it
// behind her back (p.hb). In the second half it's out, and the sleeve's gone to threads (p.s2, from the rules by way of state()).
const HES = {
  blue: a5R(['#050a24', '#0e1a48', '#1a3072', '#2f4f9e', '#5c80c8', '#a0bce8']), pale: a5R(['#4c587e', '#8c98bc', '#c0cae2', '#e6ecf8', '#ffffff', '#ffffff']), skin: a5R(['#4c2c30', '#8c6058', '#c49884', '#ecc8b0', '#fff0e0']), hair: a5R(['#1c2030', '#3e4456', '#6c7486', '#a0a8b8', '#dce2ec']),
  pants: a5R(['#070916', '#12182e', '#222a48', '#3a4468', '#64749c']), boot: a5R(['#0a0812', '#1e1828', '#3a3046', '#645470', '#a08cac']), belt: a5R(['#050a20', '#101c44', '#20386c', '#4468a4']), paper: a5R(['#a4b8e4', '#dce6fc', '#fbfcff', '#ffffff', '#ffffff']), shirt: a5R(['#5c647c', '#98a0b4', '#d0d6e4', '#f8faff']),
};
const HES_B = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, sw: 0, hx: 0, hy: -42, cx: 0.4, cy: -61, cl: 0, ff: 5, ffu: 0, fb: -5, fbu: 0, tip: 4, rx: -9, ry: -41, lx: 11, ly: -36, er: -1, el: 1, eye: 1, hb: 1, op: 0, la: 80, ra: 80, bt: 0, tm: 0, s2: 0 }, HES_POSES = { idle: Object.assign({}, HES_B) };
const hesW = (n, o, b) => { const p = HES_POSES[n] = Object.assign({}, b ? HES_POSES[b] : HES_B, o); for (const c of ['wk', 'wg', 'hid', 'roll', 'piv']) if (p[c] == null) p[c] = c === 'piv' ? 46 : 0; return p; };
{
  const W = hesW, O = { hb: 0, er: 1 };
  W('guard', { hx: -2, hy: -40.6, cx: -2, cy: -59, cl: -3, ff: 9, fb: -9, lx: 21, ly: -64, op: 1, la: -90, tip: 6 }); W('hurt', { hx: -7, hy: -40, cx: -14, cy: -57, cl: -20, ff: 10, fb: -12, tip: -14, lx: 8, ly: -70, el: -1, eye: 2, op: 1, la: -60 }); W('daze', { hx: -1, hy: -30, cx: 6, cy: -46, cl: 30, ff: 12, fb: -17, tip: 26, lx: 19, ly: -20, eye: 2, op: 1 });
  W('wk', { cx: 1.6, cl: 3, tip: 3, lx: 9, ly: -36 }); W('hoA', { hy: -33, cx: 3, cy: -51, cl: 14, ff: 9, fb: -9, lx: -9, ly: -40, el: -1 }); W('hoB', { hy: -44, cx: -2, cy: -62.4, cl: -6, ff: 4, ffu: 9, fb: -8, fbu: 15, lx: 20, ly: -58, tip: -4, bt: 24, op: 1, la: -30 });
  // THERE NOW: the hand at her hip, palm up. And then it's on you
  W('thA', { hx: -2, hy: -40.6, cx: -2, cy: -58.8, cl: -4, ff: 9, fb: -9, lx: 5, ly: -46, el: -1, op: 1, la: -10, tip: 4 }); W('thB', { hx: -4.4, hy: -39, cx: -6, cy: -57, cl: -9, ff: 11, fb: -11, lx: -4, ly: -47, el: -1, tip: 8 }, 'thA'); W('thC', { hx: 6, hy: -36.4, cx: 10.4, cy: -54.4, cl: 13, ff: 18, fb: -15, lx: 36, ly: -53, el: 1, op: 1, la: -88, tip: -2, eye: 1 }); W('thT', { hx: 2, hy: -41, cx: 2, cy: -60, cl: 0, ff: 9, fb: -8, lx: 25, ly: -56, op: 1, la: -88, tip: 5 });
  // SIT DOWN: wrist, elbow, shoulder
  W('s1A', { hx: -1, hy: -41, cx: -1, cy: -59.8, cl: -3, ff: 9, fb: -8, lx: 13, ly: -60, op: 0.6, la: -60, tip: 6 }); W('s1C', { hx: 3, hy: -39, cx: 5, cy: -57.6, cl: 7, ff: 13, fb: -11, lx: 31, ly: -41, op: 0.2, la: 30, tip: 10 }); W('s2A', { hx: 1, hy: -39, cx: 1, cy: -57.6, cl: 0, ff: 13, fb: -11, lx: 16, ly: -34, op: 1, la: 0, tip: 8 }); W('s2C', { hx: 4, hy: -40, cx: 6, cy: -59, cl: 2, ff: 13, fb: -11, lx: 29, ly: -62, op: 1, la: -90, tip: 2 }); W('s3A', { hx: -1, hy: -42.4, cx: -2, cy: -61.4, cl: -7, ff: 12, fb: -10, fbu: 3, lx: 15, ly: -88, el: -1, op: 1, la: -100, tip: 10 }); W('s3C', { hx: 6, hy: -31, cx: 12, cy: -47.4, cl: 25, ff: 19, fb: -17, lx: 33, ly: -39, op: 1, la: 40, tip: 14, eye: 1 });
  // BEHIND YOU: down on one knee, her palm on the sand, and it turns over
  W('shU', { hx: -2, hy: -38, cx: 2, cy: -56, cl: 10, ff: 11, fb: -12, lx: 22, ly: -44, op: 1, la: 40, tip: 16 }); W('shA', { hx: -3, hy: -23, cx: 6, cy: -38, cl: 36, ff: 16, fb: -20, lx: 29, ly: -3, op: 1, la: 0, tip: 20 }); W('shB', { hx: -5, hy: -22, cx: 3, cy: -37.4, lx: 25, ly: -6, la: 24, tip: 14 }, 'shA'); W('shC', { hx: 0, hy: -24, cx: 9, cy: -39.4, cl: 33, lx: 31, ly: -13, op: 0.4, la: -50, tip: 4 }, 'shA');
  // TURN ROUND: she's walking past. It's the back of her hand
  W('tuA', { cx: 1, cl: 2, lx: 21, ly: -51, op: 0.8, la: -40, tip: 2, eye: 2 }); W('tuC', { hx: 1, cx: 1, cl: -2, ff: 9, fb: -9, lx: -21, ly: -53, el: -1, op: 1, la: 180, tip: 2, eye: 2 });
  // THIS WAY
  W('wyA', { hx: 3, hy: -40, cx: 4, cy: -58.6, cl: 4, ff: 12, fb: -10, lx: 30, ly: -47, op: 0.1, la: 20, tip: 6 }); W('wyB', { hx: 0, hy: -40.4, cx: -1, cy: -59, cl: -5, ff: 10, fb: -9, lx: -8, ly: -52, el: -1, op: 1, la: 170, tip: -4 });
  // I KNOW: two fingers
  W('knS', { hx: 2, hy: -40, cx: 5, cy: -58, cl: 8, lx: 12, ly: -42, tip: 0 }); W('knG', { hx: 4, hy: -39, cx: 9, cy: -56.6, cl: 14, ff: 14, fb: -14, fbu: 4, lx: -12, ly: -46, el: -1, tip: -6 }); W('knA', { hx: 0, hy: -41, cx: 1, cy: -60, cl: 0, ff: 8, fb: -8, lx: 21, ly: -70, op: 0.3, la: -10, tip: 8 }); W('knC', { hx: 3, hy: -40, cx: 5, cy: -58.6, cl: 6, ff: 11, fb: -10, lx: 33, ly: -66, op: 0.6, la: 0, tip: 0 });
  // HER OTHER HAND. idO: how she stands from now on, with it down at her side
  W('idO', Object.assign({}, O, { rx: 9, ry: -33, ra: 76, lx: 12, ly: -37, tip: 5 })); W('wkO', { cx: 1.6, cl: 3, rx: 12, ry: -37, tip: 3 }, 'idO'); W('otA', { rx: -9, ry: -42, tip: 16, eye: 2, lx: 12, ly: -38 }); W('otB', Object.assign({}, O, { hx: 1, rx: 24, ry: -62, op: 1, ra: -60, lx: 9, ly: -36, tip: 0, eye: 1 }));
  W('ohA', { hx: -2, hy: -40.6, cx: -2, cy: -58.8, cl: -4, ff: 9, fb: -9, rx: 2, ry: -46, er: -1, op: 1, ra: -10, tip: 4 }, 'idO'); W('ohB', { hx: -4.4, hy: -39, cx: -6, cy: -57, cl: -9, ff: 11, fb: -11, rx: -9, ry: -47, tip: 8 }, 'ohA'); W('ohC', { hx: 6, hy: -36.4, cx: 10.4, cy: -54.4, cl: 13, ff: 18, fb: -15, rx: 36, ry: -53, op: 1, ra: -88, lx: -4, ly: -38, el: -1, tip: -2 }, 'idO');
  // the hand that's done: it hangs in the air, open (oT). And it shuts (oS)
  W('oT', { hx: 1, hy: -41, cx: 1, cy: -60, cl: 0, ff: 9, fb: -8, rx: 23, ry: -58, op: 1, ra: -80, tip: 6 }, 'idO'); W('oS', { rx: 21, ry: -54, op: 0, ra: -40, tip: 10, eye: 2 }, 'oT');
  // SIX: across, up, down
  W('x0A', { hx: -3, hy: -39, cx: -5, cy: -57.4, cl: -8, ff: 11, fb: -12, rx: -26, ry: -60, er: -1, op: 1, ra: 190, lx: 18, ly: -48, tip: 4 }, 'idO'); W('x0C', { hx: 6, hy: -36, cx: 11, cy: -53.6, cl: 15, ff: 19, fb: -16, rx: 35, ry: -48, op: 1, ra: 10, lx: -10, ly: -42, el: -1, tip: 0 }, 'idO'); W('x1A', { hx: -1, hy: -34, cx: 4, cy: -51, cl: 20, ff: 13, fb: -13, rx: -14, ry: -28, er: -1, op: 1, ra: 120, lx: 20, ly: -50, tip: 4 }, 'idO'); W('x1C', { hx: 4, hy: -42.4, cx: 4, cy: -61.6, cl: -6, ff: 10, fb: -12, fbu: 4, rx: 24, ry: -91, op: 1, ra: -80, lx: -12, ly: -38, el: -1, tip: -12 }, 'idO');
  W('x2A', { hx: -4, hy: -41, cx: -6, cy: -59.6, cl: -12, ff: 13, fb: -11, rx: -6, ry: -94, er: -1, op: 1, ra: -110, lx: 20, ly: -56, tip: 8 }, 'idO'); W('x2C', { hx: 7, hy: -32, cx: 14, cy: -48.6, cl: 27, ff: 21, fb: -18, rx: 35, ry: -27, op: 1, ra: 50, lx: -8, ly: -46, el: -1, tip: 8 }, 'idO');
  // DON'T LOOK: from behind, over your eyes. Then she takes it away, and you go with it
  W('eyA', { hx: 1, hy: -41, cx: 3, cy: -59.8, cl: 6, ff: 8, fb: -9, rx: 23, ry: -39, op: 1, ra: -20, lx: 18, ly: -30, tip: 16, eye: 2 }, 'idO'); W('eyB', { hx: 2, cx: 4.4, rx: 25, ry: -40 }, 'eyA'); W('eyC', { hx: -3, hy: -37, cx: -6, cy: -54.8, cl: -12, ff: 13, fb: -12, rx: 6, ry: -26, er: -1, op: 0.6, ra: 120, lx: 20, ly: -30, tip: 10, eye: 1 }, 'idO');
  // DAYLIGHT: one line
  W('dyA', { hx: -4, hy: -37, cx: -6, cy: -55, cl: -7, ff: 14, fb: -14, rx: -29, ry: -40, er: -1, op: 1, ra: 170, lx: 22, ly: -52, tip: 2 }, 'idO'); W('dyB', { hx: -7, hy: -35.4, cx: -10, cy: -53, cl: -12, rx: -33, ry: -44, tip: 6 }, 'dyA'); W('dyC', { hx: 8, hy: -35, cx: 13, cy: -52.4, cl: 16, ff: 22, fb: -18, rx: 38, ry: -56, op: 1, ra: -8, lx: -14, ly: -44, el: -1, tip: -2 }, 'idO');
  // WHAT SHE SAW: she holds it out flat, and turns it over
  W('svA', { rx: 22, ry: -48, op: 1, ra: 6, tip: 12, eye: 2 }, 'idO'); W('svB', { cx: 1.6, cl: 2, rx: 29, ry: -57, op: 1, ra: 2, tip: 4, eye: 1 }, 'idO'); W('svC', { cx: 1.6, cl: 1, rx: 29, ry: -60, op: 1, ra: -24, tip: -4, eye: 0 }, 'idO');
  // how she turns up: standing there. The way you'd stop a cart
  W('inA', { tip: 6, eye: 2 }); W('inB', { hx: 1, cx: 1.4, lx: 27, ly: -66, op: 1, la: -90, tip: 0, eye: 1 });
  // and how she goes: her legs won't. She sits on the sand with it in her lap
  W('fa1', { hx: -3, hy: -30, cx: 0, cy: -47.4, cl: 12, ff: 14, fb: -17, tip: 16, lx: 21, ly: -26, eye: 2, op: 0.6 }, 'idO'); W('fa2', { hx: -5, hy: -8, cx: -5, cy: -27.4, cl: 3, ff: 21, fb: 13, rx: 9, ry: -13, ra: 20, op: 0.6, lx: 13, ly: -12, tip: 24, eye: 1 }, 'idO'); W('fa3', { rx: 14, ry: -25, ra: -10, op: 1, tip: 14 }, 'fa2'); W('fa4', { cl: -4, cx: -7, tip: -16, eye: 0 }, 'fa3'); W('fa5', { cl: 11, cx: -2, cy: -26, tip: 34, eye: 2, op: 0.4 }, 'fa2');
}
const HES_RIG = { sw: 7.8, sy: -8.6, ua: 16.4, fa: 17, th: 21, ca: 20.6, hw: 2.8, nk: -13, hd: -7.8 };
// an open hand. k: 1 flat and open, 0 shut
const hesPalm = (h, ang, R, k, s = 0.92) => (k < 0.35 ? a5Hand(h, ang, R, s, [[-10, 5.4], [2, 5.8], [14, 5.2], [26, 4.4], [-46, 4]]) : a5Hand(h, ang, R, s, [[-22 * k, 7.4], [-7 * k, 8.8], [7 * k, 8.5], [20 * k, 7], [-64, 5.2]]));
function hesPaint(p) {
  prBegin(-92, -124, 92, 16); const G = a5eRig(p, HES_RIG), R = HES, { C, h } = G, two = p.s2 > 0.5, bk = p.hb > 0.5, sw = clamp(p.sw || 0, -14, 14), cu = p.cu || 0, sit = p.hy > -16, D = (x, y, k, c) => { const q = h(x - sw * k, y - cu * k); return [q.x, Math.min(1.4, q.y), c]; }, wv = Math.sin((p.tm || 0) * 0.05);
  const front = (x, y) => { const e = x - p.hx - (y - p.hy) * -Math.tan(p.cl * D2R) * (y < p.hy ? 1 : 0); return e > -1.5 + 2.6 * Math.sin(y * 0.16) + 3.4 * (hash2(x >> 1, y >> 1, 9) - 0.5); };
  // the hand behind her back, before anything: you can see it past the edge of her
  if (bk) { a5eSleeve(G.eR, clbMix(G.eR, G.hR, 0.5), G.hR, 4.4, R.blue, { k: 0.5, r1: 0.95, r2: 0.95 }); hesPalm(G.hR, 200, R.paper, 0.3, 0.86); }
  // the coat, down her back, to the ankles
  { const L = sit ? [a5ePt(C(3, -11.6)), a5ePt(C(-7, -10.6)), a5ePt(C(-9.6, -3)), D(-10, -4, 0.2), D(-17, 4, 0.4), D(-22, 9, 0.6, 1), D(-6, 9.4, 0.2), D(10, 9, 0.1), D(24, 9, 0, 1), D(20, 1, 0), a5ePt(C(8, 1))]
      : [a5ePt(C(4, -12)), a5ePt(C(-6, -11.6)), a5ePt(C(-9.8, -5)), D(-9, -9, 0.2), D(-10.6, 4, 0.5), D(-14, 22, 0.85), D(-17, 35, 1.1, 1), D(-9, 37.4, 1.05), D(-2, 35.4, 1, 1), D(4, 37, 0.95), D(10, 35, 0.8, 1), D(9, 20, 0.5), D(8, 2, 0.1), a5ePt(C(8.6, 0))];
    a5Mass([['p', a5Sp(L, 6), 9, 0.85]], R.blue, { dir: 1.6, len: 13, wid: 2, grain: 0.14, amb: 0.08, gain: 0.5, folds: sit ? [] : [{ p: [C(-6, -7), D(-8, 0, 0.3), D(-12, 24, 0.95)], w: 4, d: 0.3, end: 0 }, { p: [C(-2, -4), D(-3, 6, 0.3), D(-5, 30, 1)], w: 4, d: 0.3, end: 0 }, { p: [D(2, 4, 0.2), D(2, 30, 0.9)], w: 3.6, d: 0.26, end: 0 }] }); a5Recol(R.blue, (x, y) => (front(x - 5, y) ? R.pale : null)); }
  // far arm
  a5eSleeve(G.sL, G.eL, G.hL, 4.5, R.pale, { k: 0.8, r1: 0.92, r2: 0.96, cuff: R.blue, cw: 1.5, m: { amb: 0.04 } }); hesPalm(G.hL, p.la, R.skin, p.op);
  // legs and boots
  for (const [hx, k, a, far] of [[2.6, G.kF, G.aF, 1], [-2.6, G.kB, G.aB, 0]]) { const lift = (far ? p.ffu : p.fbu) > 6; a5eTrouser(h(hx, 0), k, a, far ? 4.5 : 5, R.pants, { k: 0.62, r2: 0.86, m: { amb: far ? 0.02 : 0.12 } }); a5eBoot(a, R.boot, { s: 1, h: 13, t: lift ? p.bt : 0 }); }
  // her front: buttoned to the neck, and all the color's gone out of it
  a5Mass([['p', a5Sp([a5ePt(C(-3, -12.8)), a5ePt(C(-8, -9.4)), a5ePt(C(-7.6, 0)), a5ePt(h(-6.4, -3)), a5ePt(h(-7.6, 3)), a5ePt(h(0, 5)), a5ePt(h(8, 2.6)), a5ePt(h(6.8, -3)), a5ePt(C(8.2, 0)), a5ePt(C(8.6, -6)), a5ePt(C(5.6, -12)), a5ePt(C(1, -13))], 6), 8, 0.85]], R.blue, { dir: 1.5, len: 9, wid: 1.7, grain: 0.1, amb: 0.14, folds: [{ p: [C(7, -5), C(3, -1), h(1, -5)], w: 2.4, d: 0.22 }, { p: [C(-5, -5), C(-4.4, 1), h(-4, -4)], w: 2.4, d: 0.24 }] }); a5Recol(R.blue, (x, y) => (front(x, y) ? R.pale : null));
  // the skirt of it, over the near leg
  if (!sit) { a5Mass([['p', a5Sp([a5ePt(h(-6.6, -3)), D(-8.6, 8, 0.4), D(-11, 24, 0.8), D(-12, 34.6, 1, 1), D(-4, 36, 0.95), D(3.6, 33.6, 0.85, 1), D(2.4, 18, 0.5), a5ePt(h(3.6, 2)), a5ePt(h(3, -3))], 6), 6, 0.8]], R.blue, { dir: 1.55, len: 12, wid: 1.8, grain: 0.12, amb: 0.14, folds: [{ p: [h(-3, 0), D(-4.6, 14, 0.5), D(-6, 32, 0.95)], w: 3, d: 0.3, end: 0 }, { p: [h(1, 0), D(0, 16, 0.5), D(-1, 32, 0.9)], w: 2.8, d: 0.26, end: 0 }] }); a5Recol(R.blue, (x, y) => (front(x + 1, y) ? R.pale : null));
    a5Mass([['p', a5Sp([a5ePt(h(3, -3)), a5ePt(h(4.4, 6)), D(6.6, 20, 0.4), D(8, 33, 0.7, 1), D(14.4, 32, 0.6, 1), D(11.6, 16, 0.3), a5ePt(h(8.6, 2)), a5ePt(h(7, -3))], 6), 4, 0.8]], R.pale, { dir: 1.5, len: 12, wid: 1.8, grain: 0.1, amb: 0.1, folds: [{ p: [h(6, 1), D(8, 14, 0.3), D(10.4, 30, 0.6)], w: 2.8, d: 0.26, end: 0 }] }); }
  a5Mass([['c', h(-6.4, -3.6), h(7, -4.2), 1.9, 1.8]], R.belt, { dir: 0.1, len: 5, grain: 0.1, amb: 0.2 }); for (let i = 0; i < 4; i++) { const q = C(4.2 - i * 0.2, -8.6 + i * 3.6); a5Dot(q.x, q.y, R.blue.t[1]); a5Dot(q.x, q.y + 1, R.pale.t[1]); }
  // a high collar, and the clock hand through it
  a5Mass([['c', clbOff(G.n, 0, 3), clbOff(G.hd, -0.6, 4), 2.7, 2.6]], R.skin, { grain: 0, amb: -0.02 }); a5Mass([['p', a5Sp([a5ePt(C(-5, -11.6)), a5ePt(C(-5.4, -17)), a5ePt(C(-1, -16.4)), a5ePt(C(4.4, -16.6)), a5ePt(C(5.6, -11.4)), a5ePt(C(0, -10.4))], 5), 3, 0.85]], R.blue, { dir: 0.2, len: 6, grain: 0.1, amb: 0.2 }); a5Recol(R.blue, (x, y) => (y > G.hd.y - 2 && y < G.sR.y + 2 && front(x + 1, y) ? R.pale : null)); hrsMark(C(3.6, -12.8), -118 + p.cl, 1.02);
  // her head: gray, cut short, brushed back
  const tn = Math.round(p.tip / 6) * 6, f = clbFrame(G.hd, tn); a5Mass([['c', f(-2.8, -2.4), f(0.4, -3.8), 5.7, 5.7]], R.hair, { dir: 1.9, len: 9, wid: 1.4, grain: 0.2, amb: -0.02 }); a5Mass([...a5Lock([f(-4, -7), f(-8, -2), f(-8.2, 4.4)], 2.4, 0.5), ...a5Lock([f(-3, -5), f(-6, 0), f(-5.8, 6)], 2.4, 0.5)], R.hair, { dir: 1.8, len: 9, wid: 1.4, grain: 0.2, amb: -0.04 });
  a5eFace(G.hd, a5Pal({ a: '#7c5450', s: '#ac8074', S: '#dcb4a0', T: '#f8dcc8', b: '#8890a4', k: '#141828', i: '#6c9cc8', w: '#ffffff', q: '#c08880' }), ['open', 'calm', 'shut', 'happy', 'hard'][Math.round(p.eye)] || 'calm', tn);
  a5Mass([...a5Lock([f(2.6, -9.6), f(-3, -9.4), f(-7, -4.6), f(-7.6, 1.4)], 2.3, 0.4), ...a5Lock([f(2.6, -9), f(-1.4, -7), f(-4.4, -2.6), f(-4.2, 2.4)], 2, 0.4)], R.hair, { dir: 2.2, len: 10, wid: 1.4, grain: 0.2, amb: 0.16 }); a5Mass([...a5Lock([f(2, -9.8), f(6.2, -8.6), f(8, -4.6), f(7.4, -1.6)], 1.9, 0.3)], R.hair, { dir: 0.9, len: 8, wid: 1.4, grain: 0.16, amb: 0.3 });
  // near arm
  if (bk) { a5eSleeve(G.sR, clbMix(G.sR, G.eR, 0.6), G.eR, 4.9, R.blue, { k: 1, r1: 1, r2: 0.94 }); a5Mass([['c', clbMix(G.sR, G.eR, 0.92), G.eR, 4.5, 4.4]], R.blue, { grain: 0.1, amb: 0.1 }); return; }
  if (!two) { a5eSleeve(G.sR, G.eR, G.hR, 4.9, R.blue, { k: 0.84, r1: 0.92, r2: 0.98 }); a5Recol(R.blue, (x, y) => (Math.hypot(x - G.hR.x, y - G.hR.y) < 13 + 4 * hash2(x >> 1, y >> 1, 5) ? R.pale : null)); hesPalm(G.hR, p.ra, R.paper, p.op); return; }
  // the sleeve's gone. What's left of it is at the shoulder, and it moves
  a5eArm(G.sR, G.eR, G.hR, 3.5, R.paper); hesPalm(G.hR, p.ra, R.paper, p.op, 1); const ua = Math.atan2(G.eR.y - G.sR.y, G.eR.x - G.sR.x) / D2R, u = castAt(G.sR, ua); a5Mass([['c', G.sR, u(6.6), 5, 4.8]], R.blue, { dir: 1.2, len: 6, wid: 1.4, grain: 0.2, amb: 0.14 });
  for (let i = 0; i < 6; i++) { const q = u(6 + (i & 1), (i - 2.5) * 1.7), L = 5 + 7 * hash2(i, 2, 12), a = 90 + (i - 2.5) * 10 + sw * 3 + 14 * Math.sin((p.tm || 0) * 0.06 + i), e = castAt(q, a); a5Mass([['c', q, e(L * 0.5), 1.1, 0.8], ['c', e(L * 0.5), castAt(e(L * 0.5), a - sw * 3)(L * 0.5), 0.8, 0.45]], i & 1 ? R.pale : R.blue, { grain: 0, amb: 0.2 }); }
}
a5Art('hester', HES_POSES, hesPaint, { piv: 46, hitY: 48, hitX: 0, stride: 50, rim: '#ffdcb8', smooth: { hold: { tip: 0.6, cl: 0.4 } },
  live(p, q, k, v, t) {
    // she waits. Now and then she looks past you, at the beach. In the second half it's the hand she looks at
    const s = Math.sin(q * 1.05), two = v.hesTw > 0.5, a = rfeIn(q % 12, 4.4, 7, 0.7) * k; p.cy += 0.6 * s * k; p.ry += 0.7 * Math.sin(q * 1.05 - 0.5) * k; p.ly += 0.7 * Math.sin(q * 1.05 - 0.7) * k; p.tm = q * 26; if (a > 0) { if (two) { p.rx = lerp(p.rx, 17, a); p.ry = lerp(p.ry, -51, a); p.ra = lerp(p.ra, -30, a); p.tip += 9 * a; } else p.tip -= 7 * a; } if (q % 4.6 < 0.12 && k > 0.4) p.eye = 2;
  },
  state(v, p, t, a) {
    rfeWalk(p, 19, 4.6, 1); const F = View.F, H = v.hesHd || (v.hesHd = {}); for (const n of ['eye', 'er', 'el', 'hb']) { const r = Math.round(p[n] || 0) || (n === 'er' || n === 'el' ? 1 : 0); if (H[n] == null || Math.abs((p[n] || 0) - r) < 0.004) H[n] = r; p[n] = H[n]; }
    const S = v.hesS && v.hesS.F === F ? v.hesS : (v.hesS = { F, t, x: v.x, y: v.y + (v.lift || 0), a: 0, b: 0, va: 0, vb: 0 }), dt = clamp(t - S.t, 0, 0.06), Z = p.fl > 0.5 ? -1 : 1; if (dt > 0) { const y = v.y + (v.lift || 0), vx = clamp((v.x - S.x) / dt * Z, -460, 460), vy = clamp((y - S.y) / dt, -420, 420), A = 1.4 * Math.sin(t * 1.1) + vx * 0.03, B = vy * 0.03; S.va += ((A - S.a) * 90 - S.va * 11) * dt; S.vb += ((B - S.b) * 90 - S.vb * 11) * dt; S.a += S.va * dt; S.b += S.vb * dt; S.x = v.x; S.y = y; } S.t = t;
    p.sw = clamp(S.a, -14, 14); p.cu = clamp(S.b, -9, 12); if (a || !p.tm) p.tm = t * 26; const tw = !!(F && F.hesHalf) || !!(a && a.id === 'hesOther' && t - a.t0 > 1.6); v.hesTw = p.s2 = tw ? 1 : 0;
    // she stands with it down once it's out, whatever pose belongs to the first half
    if (tw && p.hb > 0.5) { p.hb = 0; p.er = 1; p.rx = p.hx + 9; p.ry = p.hy + 9; p.ra = 80; p.op = Math.min(p.op, 0.5); }
    if (a && a.sf && a.sf.hid) for (const [x, y] of a.sf.hid) if (t - a.t0 >= x && t - a.t0 < y) v.alpha = 0; v.hesP = p; if (F && typeof hesEach === 'function') hesEach(v, F, t);
  },
  art: { tall: 88, wide: 44, front: 18, mass: 1.6, face: { x: -12, y: -80 }, glowOf(v, t, out) { if (v.hesTw > 0.5 && v.alpha > 0.4) { const h = hesHand(v, 1); out.push({ x: h.x, y: h.y, r: 46, col: [255, 244, 224], a: 0.26 + 0.05 * Math.sin(t * 3) }); } }, hurt: (q, p) => Object.assign({ lean: p.lean - 5 }, 'cl' in p ? { cl: p.cl - 7, tip: p.tip - 8 } : {}) } });
const hesHand = (v, r) => { const p = v.hesP || HES_B; return r ? rfePin(v, p.rx, p.ry) : rfePin(v, p.lx, p.ly); };
// ---------------------------------------------------------------- she's there. She's been there a long time
ARRIVE.hester = { len: 5.4, there: true, star: true, cam: { z: 0.74, dx: -60, dy: -14 }, keys: [[0, 'inA', 0], [2.9, 'inA', 0], [3.3, 'inB', 0.3], [4.6, 'inB', 0], [5.1, 'idle', 0.4]], at: () => ({ dx: 0, dy: 0 }), cues: [[0, hrsInLate], [3.3, (V, v, t) => { Sfx.play('hesHush', 0); rv2Say(V, v.u, "That's far enough.", t + 0.1, 1.5, { color: '#f0f4ff' }); }]] };
function hrsInLate(V, v, t) { if (typeof hrsIn === 'function') hrsIn(V, v, t); }
FALL.hester = { len: 8.2, lie: 1.4, keys: [[0.16, 'hurt', 0.12, 'out'], [0.6, 'fa1', 0.3], [1.3, 'fa1', 0], [1.6, 'fa2', 0.34, 'in'], [2.8, 'fa2', 0], [3.3, 'fa3', 0.5], [4.4, 'fa3', 0], [4.9, 'fa4', 0.5], [6.0, 'fa4', 0], [6.8, 'fa5', 0.8]], cues: [[1.58, (V, v, t) => { Sfx.play('hesSand', 0); Fx.dust({ x: v.x, y: v.u.y, dir: 1, n: 6, t0: t }); Fx.dust({ x: v.x, y: v.u.y, dir: -1, n: 6, t0: t }); }], [3.4, (V, v, t) => rv2Say(V, v.u, 'She can go. I only wanted to say.', t, 2.2, { color: '#f0f4ff' })], [7.2, (V, v, t) => hrsSleep(V, v, t)]] };
