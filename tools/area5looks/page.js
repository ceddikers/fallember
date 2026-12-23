'use strict';
// The page that shows the looks (tools/area5looks.html): a dark sea at night, each boss standing and in one move, at three times their size.
window.onerror = (m, f, l) => { const e = document.createElement('pre'); e.id = 'err'; e.textContent = m + ' @' + String(f).split('/').pop() + ':' + l; document.body.appendChild(e); };
if (typeof boot !== 'undefined') window.removeEventListener('load', boot);
const A5Q = new URLSearchParams(location.search);
const a5Keep = u => { const p = document.createElement('pre'); p.id = 'frames'; p.style.display = 'none'; p.textContent = u; document.body.appendChild(p); };
function a5Canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
// a finished sprite in art pixels at x, y, facing left as a foe does
function a5Put(g, st, x, y, flip = true) { g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1); g.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); g.restore(); }
const a5Pose = (k, n, more) => Object.assign({}, A5[k].poses[n], more || {});
const a5Up = (c, z) => { const [d, g] = a5Canvas(c.width * z, c.height * z); g.drawImage(c, 0, 0, d.width, d.height); return d; };

if (A5Q.get('raw')) {
  const z = +(A5Q.get('z') || 3), W = +(A5Q.get('w') || 220), H = +(A5Q.get('h') || 170), L = A5Q.get('raw').split(','), [c, g] = a5Canvas(W * L.length, H);
  L.forEach((s, i) => { const [k, n] = s.split(':'), st = {}; g.fillStyle = A5Q.get('bg') || (A5Q.get('sil') ? '#8c98a8' : i % 2 ? '#13263c' : '#112236'); g.fillRect(i * W, 0, W, H); if (!A5[k]) return; A5[k].draw(a5Pose(k, n), st); if (A5Q.get('sil')) { const q = st.g; q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#05060a'; q.fillRect(0, 0, st.w, st.h); q.globalCompositeOperation = 'source-over'; } a5Put(g, st, i * W + W * (+(A5Q.get('fx') || 0.5)), H - 28, A5Q.get('flip') !== '0'); });
  const d = a5Up(c, z); document.body.appendChild(d); a5Keep(d.toDataURL('image/png'));
}
else a5Sheets();

// how much of a drawn sprite is there, left, right and up from its feet, as it is shown (facing left)
function a5Span(st) { const d = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data; let a = 1e9, b = -1e9, t = 1e9; for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) if (d[(y * st.w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y); } return { l: b + 1 + st.ox, r: -(a + st.ox), up: -(t + st.oy) }; }
// a dark sea at night: the sky, a line of far water, and wet boards or water to stand on, lit warm from a deck lamp on the left
function a5Ground(g, W, H, F) {
  const Y0 = F - 34, C = ['#0a1630', '#0b1a37', '#0d1f40', '#102549'], px = (x, y, w, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), 1); g.globalAlpha = 1; };
  for (let y = 0; y < Y0; y++) { const v = y / Y0 * 3; for (let x = 0; x < W; x += 4) { const i = clamp(Math.floor(v + (hash2(x >> 2, y, 4) - 0.5) * 0.7), 0, 3); g.fillStyle = C[i]; g.fillRect(x, y, 4, 1); } }
  for (let i = 0; i < W * Y0 / 2600; i++) { const x = hash2(i, 1, 8) * W, y = hash2(i, 2, 8) * Y0 * 0.72; px(x, y, 1, i % 4 ? '#3c5a8c' : '#8cb0dc', 0.8); }
  for (let y = Y0; y < H; y++) { const v = (y - Y0) / (H - Y0); g.fillStyle = v < 0.05 ? '#1d3f66' : v < 0.35 ? '#0f2a48' : v < 0.7 ? '#0c2340' : '#091b34'; g.fillRect(0, y, W, 1); }
  for (let i = 0; i < W * 1.1; i++) { const v = Math.pow(hash2(i, 3, 5), 0.8), y = Y0 + 1 + v * (H - Y0 - 1), x = hash2(i, 4, 5) * W, l = 3 + 22 * v * hash2(i, 5, 5), k = hash2(i, 6, 5); px(x, y, l, k > 0.86 ? '#2f6c90' : k > 0.4 ? '#16395a' : '#071630', 0.75); if (x < W * 0.4 && k > 0.93) px(x + 2, y, l * 0.4, '#c08848', 0.5 * (1 - x / (W * 0.4))); }
}
function a5Say(g, s, x, y, F, n, col, mid) { const T = textArt(s, F, n, 1, col, '#040814', false), X = mid ? x - T.w / 2 : x; g.drawImage(T.c, Math.round(X + T.x), Math.round(y + T.y)); return T.w; }
// L: rows of { k: a look, n: its pose, x: where (0: laid out by itself), say, under }
function a5Sheet(file, title, sub, L, o = {}) {
  const gap = o.gap || 26, M = 24; let x = M, up = 0; L.forEach(e => { if (e.k === 'ash') { const A = ART.heroGC, st = {}; A.draw(Object.assign({}, CAST_BASE, A.poses[A.rest || 'idle']), st, {}); e.st = st; const s = a5Span(st); e.s = { l: s.r, r: s.l, up: s.up }; } else if (e.k === 'home') { e.st = a5Home(); e.s = a5Span(e.st); } else { const st = {}; A5[e.k].draw(a5Pose(e.k, e.n), st); const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; c.getContext('2d').drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); e.st = { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy }; e.s = a5Span(e.st); } e.x = Math.round(x + e.s.l + (e.pad || 0)); x = e.x + e.s.r + gap; up = Math.max(up, e.s.up); });
  const W = x - gap + M, F = up + 42, H = F + 44, [c, g] = a5Canvas(W, H); a5Ground(g, W, H, F);
  for (const e of L) { g.save(); g.translate(e.x, F); if (e.k !== 'ash') g.scale(-1, 1); a5Mirror(g, e.st, 0, 1, 0.26, 0.4); g.restore(); } for (const e of L) a5Put(g, e.st, e.x, F, e.k !== 'ash');
  a5Say(g, title, 12, 19, FONTS.M, 1, '#fff0cc'); if (sub) a5Say(g, sub, 12, 32, FONTS.S, 1, '#9cc0e0'); for (const e of L) for (const [dx, t] of e.also || []) a5Say(g, t, e.x + dx, H - 9, FONTS.S, 1, '#ffe0a0', true); for (const e of L) if (e.say) a5Say(g, e.say, clamp(e.x + (e.at || 0), 8 + textArt(e.say, FONTS.S, 1, 1, '#ffe0a0', '#040814', false).w / 2, W - 8 - textArt(e.say, FONTS.S, 1, 1, '#ffe0a0', '#040814', false).w / 2), H - 9, FONTS.S, 1, '#ffe0a0', true);
  const d = a5Up(c, 3); d.id = file; d.style.marginBottom = '24px'; document.body.appendChild(d); return d;
}
// the weather house with the two of them on its beam, as one picture: he's at the front end, she's at the back
function a5Home() { const P = [['weatherhouse', 'idle', 0], ['foul', 'idle', -86], ['fair', 'idle', 82]].map(([k, n, x]) => { const st = {}; A5[k].draw(a5Pose(k, n), st); const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; c.getContext('2d').drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); return { c, w: st.w, h: st.h, ox: st.ox + x, oy: st.oy }; }), x0 = Math.min(...P.map(q => q.ox)), y0 = Math.min(...P.map(q => q.oy)), x1 = Math.max(...P.map(q => q.ox + q.w)), y1 = Math.max(...P.map(q => q.oy + q.h)), [c, g] = a5Canvas(x1 - x0, y1 - y0); for (const q of P) g.drawImage(q.c, q.ox - x0, q.oy - y0); return { c, w: c.width, h: c.height, ox: x0, oy: y0 }; }
function a5Sheets() {
  const only = A5Q.get('only'), S = {
    whaler: () => a5Sheet('whaler', 'The Whaler', 'Area 5, act 1 boss', [{ k: 'whaler', n: 'idle', say: 'Standing' }, { k: 'whaler', n: 'throw', say: 'Morning Throw' }]),
    admirals: () => a5Sheet('admirals', 'The Two Admirals', 'Area 5, act 2 boss', [{ k: 'admiralred', n: 'idle', say: 'Admiral of the Red' }, { k: 'admiralblue', n: 'idle', say: 'Admiral of the Blue' }, { k: 'admiralred', n: 'extend', say: 'Extend' }, { k: 'admiralblue', n: 'saw', say: 'Repel Boarders' }]),
    keeper: () => a5Sheet('keeper', 'The Keeper', 'Area 5, act 3 boss', [{ k: 'keeper', n: 'idle', say: 'Standing' }, { k: 'keeper', n: 'crank', say: 'Crank' }], { gap: 40 }),
    all: () => a5Sheet('all', 'Area 5 bosses beside Ash', '', [{ k: 'ash', say: 'Ash' }, { k: 'whaler', n: 'idle', say: 'The Whaler' }, { k: 'admiralred', n: 'idle', say: 'Admiral of the Red' }, { k: 'admiralblue', n: 'idle', say: 'Admiral of the Blue' }, { k: 'keeper', n: 'idle', say: 'The Keeper' }], { gap: 22 }),
    fairfoul: () => a5Sheet('fairfoul', 'Fair and Foul', 'Area 5, act 1 secret boss', [{ k: 'home', also: [[-84, 'Fair'], [86, 'Foul']] }, { k: 'fair', n: 'glorious', say: 'Glorious' }, { k: 'foul', n: 'up', say: 'Up' }]),
    lodger: () => a5Sheet('lodger', 'The Lodger', 'Area 5, act 3 secret boss', [{ k: 'lodger', n: 'idle', say: 'Standing' }, { k: 'lodger', n: 'tour', say: "Knight's Tour" }], { gap: 34 }),
    modelmaker: () => a5Sheet('modelmaker', 'The Model Maker', 'Area 5, act 2 secret boss', [{ k: 'modelmaker', n: 'idle', say: 'Standing' }, { k: 'modelmaker', n: 'masts', say: 'Up With the Masts' }], { gap: 30 }),
    secret: () => a5Sheet('secret', 'Area 5 secret bosses beside Ash', '', [{ k: 'ash', say: 'Ash' }, { k: 'fair', n: 'idle', say: 'Fair' }, { k: 'foul', n: 'idle', say: 'Foul' }, { k: 'modelmaker', n: 'idle', say: 'The Model Maker' }, { k: 'lodger', n: 'idle', say: 'The Lodger' }], { gap: 24 }),
    commons1: () => a5Sheet('commons1', 'Act 1 common enemies', 'Area 5, the open sea', [...[['swordfish', 'The Swordfish'], ['walrus', 'The Walrus'], ['loosecannon', 'The Loose Cannon'], ['boarder', 'The Boarder'], ['jellies', 'The Jellies']].map(([k, say]) => ({ k, n: 'idle', say })), { k: 'ash', say: 'Ash' }], { gap: 20 }),
    commons2: () => a5Sheet('commons2', 'Act 2 common enemies', 'Area 5, the Raft', [...[['stallholder', 'The Stallholder'], ['netmender', 'The Net Mender'], ['goose', 'The Goose'], ['jouster', 'The Jouster'], ['shipscat', "The Ship's Cat"]].map(([k, say]) => ({ k, n: 'idle', say })), { k: 'ash', say: 'Ash' }], { gap: 24 }),
    commons3: () => a5Sheet('commons3', 'Act 3 common enemies', 'Area 5, the lighthouse', [...[['puffins', 'The Puffins'], ['lampmoths', 'The Lamp Moths'], ['tinsailor', 'The Tin Sailor'], ['castaway', 'The Castaway'], ['hornblower', 'The Horn Blower']].map(([k, say]) => ({ k, n: 'idle', say })), { k: 'ash', say: 'Ash' }], { gap: 22 }),
    elites1: () => a5Sheet('elites1', 'Act 1 elites', 'Area 5, the open sea', [{ k: 'octopus', n: 'idle', say: 'The Octopus' }, { k: 'rocketeer', n: 'idle', say: 'The Rocketeer' }, { k: 'theeight', n: 'idle', say: 'The Eight' }, { k: 'ash', say: 'Ash' }], { gap: 16 }),
    elites2: () => a5Sheet('elites2', 'Act 2 elites', 'Area 5, the Raft', [{ k: 'firechief', n: 'idle', say: 'The Fire Chief' }, { k: 'shipwright', n: 'idle', say: 'The Shipwright' }, { k: 'kitefighter', n: 'idle', say: 'The Kite Fighter' }, { k: 'ash', say: 'Ash' }], { gap: 24 }),
    elites3: () => a5Sheet('elites3', 'Act 3 elites', 'Area 5, the lighthouse', [{ k: 'postman', n: 'idle', say: 'The Postman' }, { k: 'shadowplayer', n: 'idle', say: 'The Shadow Player' }, { k: 'glassblower', n: 'idle', say: 'The Glassblower' }, { k: 'ash', say: 'Ash' }], { gap: 24 }),
  };
  const L = Object.keys(S).filter(k => (only ? k === only : !/^(elites|commons)/.test(k) || A5[{ commons1: 'jellies', commons2: 'shipscat', commons3: 'hornblower', elites1: 'theeight', elites2: 'kitefighter', elites3: 'glassblower' }[k]])).map(k => S[k]()); if (only && L[0]) a5Keep(L[0].toDataURL('image/png'));
}
