'use strict';
// MAKE YOURSELF AT HOME, drawn (the rule: js/foes/offers-moves.js). Whatever it is comes gliding over the boards from whoever offered it and stops beside
// the fighter with a small polite bounce: a biscuit on a stool, soup, a chair with a red cushion, a coat on its stand, a music box. The third one brings the bed.
// Here too: the key that says Thank you, the bed itself, the sounds, the icons and the short lesson.

const OFR_ART = {
  // a = brightest, then down. w/e/r/t wood, c/d cloth, k line
  stool: { pal: { k: '#2a1420', w: '#d89a5c', e: '#a86a3c', r: '#784428', t: '#4c2a20' }, rows: ['kkkkkkkkkkkkkkk', 'kwwwwwwwwweeeek', 'keeeeerrrrrrrtk', '.kkkkkkkkkkkkk.', '..kwek...kerk..', '..kwek...kerk..', '..kwekkkkkerk..', '..kweerrrrrtk..', '..kwekkkkkerk..', '..kwek...kertk.', '.kwek.....kerk.', '.kwek.....kerk.', '.kkkk.....kkkk.'] },
  biscuit: { pal: { k: '#2a1420', a: '#fff4e0', b: '#d8c8c8', c: '#9a8898', g: '#ffd890', h: '#e0a04c', i: '#a8662c', j: '#6c3a20', r: '#e0485c' }, rows: ['....kkkkk....', '...kggghhk...', '..kgjgghihk..', '..kgggrhhik..', '..khgjhhiik..', 'kkkkhhhiikkkk', 'kaaakkkkkbbck', '.kaaaaaabbck.', '..kkkkkkkkk..'] },
  soup: { pal: { k: '#1a1630', a: '#ffffff', b: '#cfd8ea', c: '#8a98bc', d: '#5a6490', s: '#ffc868', t: '#e08a34', u: '#a8541c', g: '#8ac860', z: '#e8e0f0', y: '#a8a0b8' }, rows: ['..........zz.', '.........zyk.', '..kkkkkkkzykk', '.kstsgtsszytk', 'kasttstgsttuk', 'kaakkkkkkkcck', 'kabbbbbbccddk', '.kabbbbccddk.', '.kaabbbccddk.', '..kkabbccdk..', '...kkkkkkk...'] },
  chair: { pal: { k: '#241018', w: '#e0a468', e: '#b47444', r: '#804a2c', t: '#502c22', c: '#ff8a7a', d: '#d8404c', f: '#982440', g: '#5c1430', y: '#ffd878' },
    rows: ['.............kkk....', '............kwyek...', '............kwerk...', '...........kwerrk...', '...........kwdfrk...', '...........kwdfrk...', '...........kwcdfk...', '...........kwcdfk...', '...........kwddfk...', '...........kwdfrk...', '..kkkkkkkkkkkdfrk...', '.kcccccddddddffrk...', 'kcdddddddddfffgrk...', 'kkkkkkkkkkkkkkkrk...', 'kwwwweeeeeeerrrtk...', '.kwekkkkkkkkkkerk...', '.kwek..kwk...kerk...', '.kwek..kek...kerk...', '.kwek..kek...kertk..', '.kwekkkkekkkkkkerk..', '.kweerrrrrrrrrtert..', '.kwek..kkk....kerk..', '.kwek.........kertk.', '.kkkk..........kkkk.'] },
  coat: { pal: { k: '#141a34', w: '#c88a54', r: '#6c3e28', a: '#7ab0d8', b: '#4a78b0', c: '#305084', d: '#203460', y: '#ffd878', f: '#fff0d8', g: '#d8b898' },
    rows: ['......kkkk......', '..kk..kwrk..kk..', '..kwkkkwrkkkrk..', '...kwwwwrrrrk...', '....kkfffgkk....', '...kaffffggck...', '..kabbffggccdk..', '.kabbbkfgkccddk.', '.kabbbbkkcccddk.', 'kabbkbbycccckdck', 'kabbkbbkccccdkck', 'kabkkbbyccccdkdk', 'kabkkbbkccccdkdk', '.kkkabbyccccddk.', '...kabbkccccddk.', '...kabbyccccddk.', '...kabbkccccddk.', '..kabbbkcccccddk', '..kabbbkcccccddk', '..kkkkkkkkkkkkkk', '......kwrk......', '......kwrk......', '......kwrk......', '....kkkwrkkk....', '...kwwkwrkrrk...', '...kkk.kk.kkk...'] },
  song: { pal: { k: '#1c1028', a: '#fff0b8', y: '#ffcc58', o: '#d88a2c', q: '#8c4c1c', w: '#c07848', r: '#6c3828', t: '#48222a', b: '#58a0b8' }, rows: ['.kkkkkkk........', 'kaayyyyokk......', 'kayyyoooqkk.....', '.kayyooqqtkk....', '..kkoqqttkyok...', '....kkkkk.kyok..', '..........kyok..', '.........kyok...', '.kkkkkkkkkyokkk.', 'kwwwwwwwwwkkrrrk', 'kwbkbkbkbwrrrrtk', 'kwwwwwwwrrrrrttk', 'krrrrrrrrttttttk', '.kkkkkkkkkkkkkk.'] },
};
// (what is left on the stool, and what goes to whoever took it)
OFR_ART.plate = { pal: OFR_ART.biscuit.pal, rows: ['kkkkkkkkkkkkk', 'kaaaaaabbbbck', '.kaaaaaabbck.', '..kkkkkkkkk..'] };
OFR_ART.cookie = { pal: OFR_ART.biscuit.pal, rows: ['..kkkkk..', '.kggghhk.', 'kgjgghihk', 'kgggrhhik', 'khgjhhiik', '.khhhiik.', '..kkkkk..'] };
OFR_ART.bitten = { pal: OFR_ART.biscuit.pal, rows: ['....kkk..', '....khhk.', '..k.kghik', '.kgkrhhik', '.khgjhiik', '.khhhiik.', '..kkkkk..'] };
OFR_ART.coatOn = { pal: OFR_ART.coat.pal, rows: OFR_ART.coat.rows.slice(4, 20) };
OFR_ART.coatStand = { pal: OFR_ART.coat.pal, rows: OFR_ART.coat.rows.map((r, j) => (j > 3 && j < 20 ? '......kwrk......' : r)) };
const ofrPaint = (() => { const C = {}; return (q, id, x, y, sx = 1) => {
  const A = OFR_ART[id]; let c = C[id]; if (!c) { const W = Math.max(...A.rows.map(r => r.length)); c = C[id] = document.createElement('canvas'); c.width = W; c.height = A.rows.length; const g = c.getContext('2d'); A.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (A.pal[r[i]]) { g.fillStyle = A.pal[r[i]]; g.fillRect(i, j, 1, 1); } }); }
  const X = Math.round(x), Y = Math.round(y) - c.height; if (sx < 0) { q.save(); q.translate(X, 0); q.scale(-1, 1); q.drawImage(c, -Math.floor(c.width / 2), Y); q.restore(); } else q.drawImage(c, X - Math.floor(c.width / 2), Y);
}; })();
const ofrPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const OFR_X = 25, OFR_Y = 7, OFR_IN = 0.62;
// steam off the soup, notes off the music box, a warm shine now and then on the rest
function ofrLife(q, id, x, y, t) {
  if (id === 'soup') for (let k = 0; k < 3; k++) for (let i = 0; i < 13; i++) { const s = i / 13, X = x - 4 + k * 4 + Math.sin(t * 2.4 + i * 0.6 + k * 2) * (1 + 2.4 * s), on = Math.sin(t * 3.1 + i * 0.7 + k * 1.9) > -0.45 + s; if (on) ofrPx(q, X, y - 24 - i, s < 0.4 ? '#fff6ec' : '#c8b8c8'); }
  if (id === 'song') for (let k = 0; k < 3; k++) { const s = (t * 0.5 + k / 3) % 1, X = x - 6 - s * 14 + Math.sin(s * 7 + k) * 4, Y = y - 13 - s * 34; if (s > 0.92) continue; const c = ['#ffe28a', '#ffa8b0', '#a8e0f0'][k]; ofrPx(q, X, Y, '#1c1028', 5, 5); ofrPx(q, X, Y + 1, c, 3, 3); ofrPx(q, X + 3, Y - 5, '#1c1028', 2, 8); ofrPx(q, X + 3, Y - 4, c, 1, 6); ofrPx(q, X + 4, Y - 4, c, 2, 2); }
  const g = (t * 0.45 + 0.3) % 1; if (g < 0.16) { const l = Math.round(3 * Math.sin(g / 0.16 * Math.PI)), X = x + 5, Y = y - 17; ofrPx(q, X - l, Y, '#fff8e0', l * 2 + 1, 1); ofrPx(q, X, Y - l, '#fff8e0', 1, l * 2 + 1); }
}
function ofrItem(q, id, x, y, t) {
  for (let j = -2; j <= 2; j++) { const w = Math.round(12 * Math.sqrt(1 - j * j / 7)); q.globalAlpha = 0.4; ofrPx(q, x - w, y + j, '#120a24', w * 2 + 1); } q.globalAlpha = 1;
  if (id === 'biscuit' || id === 'soup') { ofrPaint(q, 'stool', x, y); ofrPaint(q, id, x, y - 11); } else if (id === 'song') { ofrPaint(q, 'stool', x, y); ofrPaint(q, 'song', x, y - 11); } else ofrPaint(q, id, x, y, id === 'chair' ? -1 : 1);          // (the chair has its back to them: they only have to sit down)
  ofrLife(q, id, x, id === 'song' ? y - 11 : y, t);
}
// the bed: a dark headboard with a brass knob, a white pillow, a patched blanket that goes up and down, a tuft of the sleeper's hair and one hand hanging out
const OFR_HAIR = { hero: ['#ffffff', '#d0d4e4', '#8a90ac'], mage: ['#ffb070', '#d06838', '#8c3c28'], duelist: ['#8c7cd0', '#443a78', '#221c44'], archer: ['#8c6448', '#54382c', '#2c1c1c'], healer: ['#a0785c', '#5c4034', '#30221f'] };
const OFR_QUILT = [['#e8606c', '#b43854', '#7c2044'], ['#5c98d0', '#3a68a4', '#284678'], ['#f0c060', '#c88a38', '#8c5828'], ['#74b488', '#46846c', '#2c5854']];
// whoever it is, on their side with their eyes shut
const OFR_HEAD = ['...kk.kkk.....', '..kaakaahkk...', '.kahhahhhhhk..', 'kahhhhhhhdssk.', 'khhahhhddssssk', 'kahhhhdhsseesk', 'khhhhhddssssbk', '.khhdhhdssssk.', '..kddddksskk..', '...kkkkkkk....'];
function ofrBedDraw(q, x, y, t, kind, k) {
  const br = Math.sin(t * 1.7) * 1.3, H = OFR_HAIR[kind] || OFR_HAIR.hero, X0 = Math.round(x - 31), P = (a, b, c, w = 1, h = 1) => ofrPx(q, X0 + a, y + b, c, w, h);
  q.globalAlpha = 0.45; for (let j = -3; j <= 4; j++) { const w = Math.round(36 * Math.sqrt(1 - j * j / 20)); ofrPx(q, x - w, y + j, '#120a24', w * 2); } q.globalAlpha = 1;
  const wood = ['#e0a468', '#b47444', '#7c4a2e', '#4c2a22', '#241018'], board = (a, h, w) => { P(a - 1, -h - 1, wood[4], w + 2, h + 2); P(a, -h, wood[2], w, h); P(a, -h, wood[0], w, 1); P(a, -h, wood[1], 2, h); P(a + w - 1, -h + 1, wood[3], 1, h - 1); for (let i = 5; i < h - 2; i += 5) P(a + 1, -h + i, wood[3], w - 2, 1); P(a + (w >> 1) - 2, -h - 4, wood[4], 5, 4); P(a + (w >> 1) - 1, -h - 3, '#ffd878', 3, 2); P(a + (w >> 1), -h - 3, '#fff8d8', 1, 1); };
  board(0, 31, 6);
  P(6, -13, wood[4], 51, 10); P(6, -12, wood[1], 51, 3); P(6, -9, wood[2], 51, 4); P(6, -12, wood[0], 51, 1);
  // the pillow, the hair, a cheek
  for (let i = 0; i < 20; i++) { const h = Math.round(7 + 4 * Math.sin((i + 1) / 21 * Math.PI)); P(6 + i, -13 - h, '#241a44'); P(6 + i, -12 - h, i < 11 ? '#c4c8f0' : '#a4a4d8', 1, h - 1); P(6 + i, -14, '#7470ac', 1, 2); }
  const lie = clamp((k - 0.6) / 0.12, 0, 1);          // (empty until they land in it)
  if (lie) OFR_HEAD.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = r[i]; if (c !== '.') P(9 + i, -28 + j + (br > 0.7 ? -1 : 0), c === 'k' ? '#1c1028' : c === 's' ? '#ffd8b8' : c === 'b' ? '#f0a08c' : c === 'e' ? '#5c2c38' : H['ahd'.indexOf(c)]); } });
  // the blanket: a mound over whoever it is, feet up at the end
  for (let i = 0; i < 34; i++) { const u = i / 33, top = Math.round(17 + (4 + br) * lie * Math.sin(Math.min(1, u * 1.7) * Math.PI) + (u > 0.8 ? 5 * lie * Math.sin((u - 0.8) / 0.2 * Math.PI) : 0)); P(24 + i, -top - 1, '#1c1028'); for (let j = 0; j < top - 3; j++) { const Q = OFR_QUILT[(Math.floor(i / 9) + Math.floor((j + 2) / 7)) % 4], seam = i % 9 === 0 || (j + 2) % 7 === 0; P(24 + i, -top + j, j < 1 ? '#fff0d8' : seam ? Q[2] : j < 5 ? Q[0] : j < 11 ? Q[1] : Q[2]); } }
  P(22, -18, '#1c1028', 1, 14); P(23, -18, '#f4ecf4', 5, 14); P(27, -17, '#b8a8cc', 1, 13);
  board(57, 22, 5);
  // Z, z, z
  if (k > 1.6) for (let i = 0; i < 3; i++) { const s = (t * 0.32 + i / 3) % 1, z = 3 + Math.round(s * 4), zx = 20 + s * 16 + Math.sin(s * 6) * 3, zy = -32 - s * 26; if (s > 0.94) continue; for (const [c, o] of [['#1c1028', 1], ['#dfe8ff', 0]]) { P(zx + o, zy + o, c, z, 1); P(zx + o, zy + z - 1 + o, c, z, 1); for (let j = 1; j < z - 1; j++) P(zx + z - 1 - j + o, zy + j + o, c, 1, 1); } }
}
// thank you: a ring of warm light opens at their feet and small bright crumbs go up round them
FX_KINDS.ofrTa = (q, e, u) => { for (let i = 0; i < 20; i++) { const z = j => hash2(i, j, e.seed), s = clamp(u * 1.35 - z(1) * 0.35, 0, 1); if (s <= 0 || s >= 1) continue; const a = i / 20 * TAU + s * 2.2, r = 17 * (1 - 0.4 * s), X = e.x + Math.cos(a) * r, Y = e.y - s * 50 * (0.6 + 0.6 * z(2)) + Math.sin(a) * r * 0.3; ofrPx(q, X, Y, s < 0.4 ? '#ffffff' : e.col, s < 0.5 ? 2 : 1, s < 0.5 ? 2 : 1); ofrPx(q, X, Y + 2, e.col, 1, 3 - Math.round(2 * s)); } };
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, F = V.F, T = e.t; if (!ofrOn(F)) return r;
    if (F.ofrDrawn !== V) {
      F.ofrDrawn = V; const P = V.props || (V.props = []);
      for (let i = 0; i < V.vis.length; i++) { const w = V.vis[i]; if (w.u.side !== 'hero') continue; P.push({ F, t0: -1, t1: 1e9, y: () => w.u.y + (ofrSits(w) ? -1 : OFR_Y), draw: (q, t) => ofrStage(q, w, t) }); }
    }
    if (e.type === 'ofrGive') { const v = V.of(e.unit), by = e.by && V.of(e.by); if (v) { v.ofrS = { id: e.id, t0: T, from: by ? by.x - 20 : AW + 30, out: null }; Sfx.play('ofrGlide'); Sfx.play('ofrSet', OFR_IN); } }
    if (e.type === 'ofrTake') { const v = V.of(e.unit); if (v) { if (v.ofrS) v.ofrS.out = { t0: T, how: 'took' }; const col = { biscuit: '#ffd890', soup: '#ffb050', chair: '#ff9a8a', coat: '#8cc4f0', song: '#ffe28a' }[e.id]; Fx.kind('ofrTa', { x: e.unit.x, y: e.unit.y, col, seed: 3 + e.n, t0: T, life: 0.85 }); V.lights.push({ x: e.unit.x, y: e.unit.y - 24, r: 70, col: [255, 214, 150], a: 0.4, t0: T, life: 0.7 }); Sfx.play('ofrThanks'); if (e.id === 'song') Sfx.play('ofrTune', 0.1); V.num(e.unit, null, 0, e.n >= OFR_BED ? 'GOOD NIGHT' : e.id === 'biscuit' || e.id === 'soup' ? 'FOCUS' : e.id === 'coat' ? 'SHIELD' : 'THANK YOU', 'haste', T + 0.1); } }
    if (e.type === 'ofrGone') { const v = V.of(e.unit); if (v && v.ofrS && !v.ofrS.out) v.ofrS.out = { t0: T, how: 'left' }; }
    if (e.type === 'ofrBed') { const v = V.of(e.unit); if (v) { v.ofrB = { t0: T }; v.fallT = null; Sfx.play('ofrBedIn'); Sfx.play('ofrYawn', 0.8); } }
    if (e.type === 'ofrWake') { const v = V.of(e.unit); if (v) { v.ofrB = null; Sfx.play('ofrSet'); } }
    return r;
  };
  // whoever is in bed isn't standing there
  const po0 = View.poseOf;
  View.poseOf = function (v, t) { const r = po0.call(this, v, t); if (v.u.ofrBed && v.ofrB) { const k = t - v.ofrB.t0; if (k > 0.62) { v.clipY = -9000; v.shK = 0; v.ofrHid = true; } else r.dy = (r.dy || 0) - Math.round(26 * Math.sin(clamp((k - 0.2) / 0.42, 0, 1) * Math.PI)); } else if (ofrSits(v)) r.dy = (r.dy || 0) - ofrSeat(t - v.ofrS.out.t0); if (!v.u.ofrBed && v.ofrHid) { v.ofrHid = false; v.shK = null; } return r; };
}
// in the chair: up, down on the cushion, a breath or two, and up again
const ofrSits = v => !!(v.ofrS && v.ofrS.id === 'chair' && v.ofrS.out && v.ofrS.out.how === 'took');
const ofrSeat = s => (s < 0.3 ? Math.round(16 * Math.sin(s / 0.3 * Math.PI * 0.78)) : s < 1.0 ? 9 + (s < 0.4 ? -2 : 0) + Math.round(Math.sin(s * 5) * 0.7) : s < 1.2 ? Math.round(9 + 7 * Math.sin((s - 1) / 0.2 * Math.PI) - 9 * ((s - 1) / 0.2)) : 0);
// they take it. s: seconds since. The thing itself goes to them, and what it stood on goes back the way it came
function ofrTook(q, v, id, X, Y, s, t) {
  const L0 = { biscuit: 0.4, soup: 0.95, chair: 1.15, coat: 0.45, song: 1.15 }[id] * (v.u.ofrBed ? 0.6 : 1), go = clamp((s - L0) / 0.5, 0, 1), GX = X + go * go * 320, hx = v.x + 9, hy = v.u.y + (v.lift || 0) - 24, a = smooth(clamp(s / 0.26, 0, 1)); if (go >= 1) return false;
  const shade = (x, w0 = 12) => { for (let j = -2; j <= 2; j++) { const w = Math.round(w0 * Math.sqrt(1 - j * j / 7)); q.globalAlpha = 0.4; ofrPx(q, x - w, Y + j, '#120a24', w * 2 + 1); } q.globalAlpha = 1; }, arc = (x0, y0, x1, y1, k, up) => [lerp(x0, x1, k), lerp(y0, y1, k) - up * Math.sin(k * Math.PI)];
  if (id === 'chair') { const k = smooth(clamp(s / 0.24, 0, 1)); ofrItem(q, 'chair', go > 0 ? lerp(v.u.x - 2, v.u.x + 330, go * go) : lerp(X, v.u.x - 2, k), Y - 6 * k * (1 - go), t); return true; }
  shade(GX);
  if (id === 'song') { ofrPaint(q, 'stool', GX, Y); ofrPaint(q, 'song', GX, Y - 11 - Math.round(2 * Math.abs(Math.sin(s * 12)) * (go ? 0 : 1)));
    for (let i = 0; i < 5; i++) { const k = clamp((s - i * 0.05) / 0.95, 0, 1); if (k <= 0 || k >= 1) continue; const g = k * 6 + i / 5 * TAU, r = 8 + 17 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2), nx = lerp(X, v.x, Math.min(1, k * 2.4)) + Math.cos(g) * r, ny = lerp(Y - 26, v.u.y - 14 - 40 * k, Math.min(1, k * 2.4)) + Math.sin(g) * r * 0.4 - (i % 2) * 6 * k, c = ['#ffe28a', '#ffa8b0', '#a8e0f0', '#ffcc58', '#c8f0b0'][i]; ofrPx(q, nx - 1, ny - 1, '#1c1028', 5, 5); ofrPx(q, nx, ny, c, 3, 3); ofrPx(q, nx + 2, ny - 7, '#1c1028', 3, 7); ofrPx(q, nx + 3, ny - 6, c, 1, 7); ofrPx(q, nx + 4, ny - 6, c, 2, 2); } return true; }
  if (id === 'coat') { ofrPaint(q, 'coatStand', GX, Y); const [x, y] = arc(X, Y - 6, v.x + 1, v.u.y + (v.lift || 0) - 6, a, 18); if (s < 0.95) { if (s > 0.68) q.globalAlpha = 1 - (s - 0.68) / 0.27; ofrPaint(q, 'coatOn', x, y, a > 0.5 ? -1 : 1); q.globalAlpha = 1; } return true; }
  ofrPaint(q, 'stool', GX, Y);
  if (id === 'soup') { const b = smooth(clamp((s - (v.u.ofrBed ? 0.4 : 0.7)) / 0.22, 0, 1)), [x, y] = b > 0 ? arc(hx, hy + 6, X, Y - 11, b, 8) : arc(X, Y - 11, hx, hy + 6, a, 10), tip = s > 0.28 && s < 0.68 && !b ? 0.5 + 0.3 * Math.sin((s - 0.28) * 16) : 0; q.save(); q.translate(Math.round(go ? GX : x), Math.round(y) - 5); q.rotate(-tip); ofrPaint(q, 'soup', 0, 5); q.restore(); if (s > 0.3 && s < 0.9) for (let i = 0; i < 7; i++) { const z = ((s * 2.2 + i / 7) % 1); ofrPx(q, hx - 6 + (i * 5) % 13 + Math.sin(z * 6 + i) * 2, hy - 2 - 18 * z, z < 0.5 ? '#fff6ec' : '#d8c4cc'); } return true; }
  ofrPaint(q, 'plate', GX, Y - 11);
  if (s < 0.56) { const [x, y] = arc(X, Y - 14, hx, hy + 3, a, 12); ofrPaint(q, s < 0.4 ? 'cookie' : 'bitten', x, y); }
  for (const [n, t0] of [[0, 0.4], [1, 0.56]]) { const d = s - t0; if (d > 0 && d < 0.4) for (let i = 0; i < 6; i++) ofrPx(q, hx + (i - 2.5) * (3 + 26 * d) * (0.6 + 0.7 * hash2(i, n, 3)), hy + 1 - 26 * d * hash2(i, n, 7) + 190 * d * d, i % 2 ? '#ffd890' : '#a8662c', 2 - (i & 1), 2 - (i & 1)); }
  return true;
}
function ofrStage(q, v, t) {
  const S = v.ofrS, B = v.u.ofrBed && v.ofrB, x = v.u.x + OFR_X, y = v.u.y + OFR_Y;
  if (S) {
    let X = x, Y = y; const a = clamp((t - S.t0) / OFR_IN, 0, 1), k = 1 - Math.pow(1 - a, 3); X = lerp(S.from, x, k); const s = t - S.t0 - OFR_IN; if (s > 0 && s < 0.26) Y -= Math.round(5 * Math.sin(s / 0.26 * Math.PI)); else if (s >= 0.26 && s < 0.4) Y -= Math.round(2 * Math.sin((s - 0.26) / 0.14 * Math.PI));
    if (S.out && S.out.how === 'took') { if (!ofrTook(q, v, S.id, X, Y, t - S.out.t0, t)) v.ofrS = null; }
    else { const o = S.out ? clamp((t - S.out.t0) / 0.5, 0, 1) : 0; X += o * o * 320; if (o >= 1) v.ofrS = null; else ofrItem(q, S.id, X, Y, t); }
    if (a < 1) for (let i = 0; i < 5; i++) ofrPx(q, X + 12 + i * 5 * (1 - a), Y - 2 - i * 3, i % 2 ? '#ffe8b0' : '#c89058', Math.max(1, Math.round((9 - i) * (1 - a))), 1);
  }
  if (B) { const k = clamp((t - B.t0) / 0.6, 0, 1), e = 1 - Math.pow(1 - k, 3), b = t - B.t0 - 0.6; ofrBedDraw(q, lerp(-60, v.u.x, e), v.u.y + 2 + (b > 0 && b < 0.2 ? Math.round(3 * Math.sin(b / 0.2 * Math.PI)) : 0), t, v.u.kind, t - B.t0); }
}

// ---------------------------------------------------------------- the key beside it, while they choose
const ofrKey = code => code === 'KeyC' || (App.padUsed && code === 'KeyA');
const ofrMenu = () => {
  const draw0 = Menu.draw;
  Menu.draw = function (t) {
    const r = draw0.call(this, t), F = App.F, u = F && F.turn; this.ofrR = null; if (this.mode !== 'main' || !ofrCan(F, u)) return r;
    const O = OFR[u.ofr.id], p = View.toUI(u.x + OFR_X, u.y + OFR_Y - 34), last = (u.ofrN || 0) + 1 >= OFR_BED && !ofrLast(F, u), y = Math.max(58, p.y - 14 - Math.round(1.5 * Math.sin(UIA.now() * 4)));
    cueKey(p.x, y, 13, { letter: App.padUsed ? (typeof PAD_NAME !== 'undefined' ? PAD_NAME.KeyA : 'LT') : 'C', next: true });
    uiText('THANK YOU', p.x, y - 27, { color: HY.gold, align: 'center', edge: 'line' }); uiText(last ? 'Their third. They\'ll go to bed' : (u.ofrN || 0) + ' of 3 taken', p.x, y - 16, { color: last ? '#ff9a8a' : HY.dim, align: 'center', edge: 'line' });
    this.ofrR = [p.x - 18, y - 12, 36, 40]; Tips.add(...this.ofrR, O.name.toUpperCase(), O.text + '. ' + GLOSS.ofrN.short, 'ofrN'); return r;
  };
  const key0 = Menu.key; Menu.key = function (code) { if (this.mode === 'main' && ofrKey(code) && ofrCan(App.F, App.F.turn)) { if (ofrTake(App.F)) { Sfx.play('ui'); if (App.F.phase !== 'menu') this.mode = null; } return true; } return key0.call(this, code); };
  const click0 = Menu.click; Menu.click = function (x, y, b) { const R = this.ofrR; if (this.mode === 'main' && b === 0 && R && x >= R[0] && x < R[0] + R[2] && y >= R[1] && y < R[1] + R[3] && ofrTake(App.F)) { Sfx.play('ui'); if (App.F.phase !== 'menu') this.mode = null; return; } return click0.call(this, x, y, b); };
};
if (typeof Menu !== 'undefined') ofrMenu(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') ofrMenu(); });
if (typeof COACH !== 'undefined') {
  COACH.offers = { who: 'duelist', title: 'MAKE YOURSELF AT HOME', pages: [
    'They keep bringing us things. On your turn, press C to take it. It doesn\'t use the turn up, unless you sit down.',
    'Take three in one fight and you\'re off to bed until it\'s over. The beds are very good. That\'s the trouble.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('offers');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && ofrCan(F, F.turn)) this.tryF(F, 'offers'); return r; };
}
Object.assign(SOUNDS, {
  ofrGlide(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 500, f1: 1100, q: 1.4, gain: 0.08, attack: 0.08 }); for (let i = 0; i < 6; i++) S.burst(t + 0.05 + i * 0.09, { dur: 0.012, f: 700 + i * 30, q: 3, gain: 0.05 }); },
  ofrSet(S, t) { S.thump(t, { f0: 220, f1: 110, dur: 0.08, gain: 0.2 }); S.burst(t, { dur: 0.02, f: 1300, q: 2, gain: 0.12 }); S.ring(t + 0.02, { f: 1318, dur: 0.5, gain: 0.05, parts: [1, 2.76] }); },
  ofrThanks(S, t) { for (const [i, f] of [659, 831, 988].entries()) S.ring(t + i * 0.07, { f, dur: 0.6, gain: 0.07, parts: [1, 2, 3] }); },
  ofrTune(S, t) { for (const [i, f] of [988, 1175, 1319, 1175, 1568].entries()) S.ring(t + i * 0.13, { f, dur: 0.4, gain: 0.06, parts: [1, 3.01, 5.4] }); },
  ofrBedIn(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 240, f1: 600, q: 1.2, gain: 0.18, attack: 0.1 }); S.thump(t + 0.6, { f0: 150, f1: 60, dur: 0.18, gain: 0.4 }); S.noise(t + 0.62, 0.5, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.12, attack: 0.02 }); },
  ofrYawn(S, t) { for (const [i, f] of [784, 659, 523, 392].entries()) S.ring(t + i * 0.2, { f, dur: 1.1, gain: 0.06, parts: [1, 2] }); },
});
clbIcons(A => {
  A.ofrN = { pal: { a: '#fff8ec', b: '#e8606c', c: '#b47444' }, rows: ['c......', 'c.aa...', 'caaabbb', 'cbbbbbb', 'ccccccc', 'c.....c', '.......'] };
  A.ofrHas = { pal: { a: '#ffe28a', b: '#d8404c', c: '#8c2440' }, rows: ['..a.a..', '...a...', 'bbbabbb', 'bbbabbb', 'aaaaaaa', 'bbbabbc', 'bccaccc'] };
});
