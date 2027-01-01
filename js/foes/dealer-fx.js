'use strict';
// THE DEALER's effects (plan 56, step 2). Paper, bone and clay: cards that cut the air with a thin pale edge, a ribbon of them, dice that
// crack on the floor, chips that fly. No glow and no magic. The pot on his table, the card lying on it, his walk, and what the screen says
// about the pot. The rules are in dealer-moves.js, the body and the table in dealer.js.

const DL_FACE = ['#b4ac98', '#f4eedc', '#dcd4c0'], DL_BACK = ['#f4eedc', '#2a7048', '#174a30'];
// the four suits, seven by seven: two tones each
const DL_SIGN = {
  blade: { pal: { a: '#2c3a58', b: '#6c86b4' }, rows: ['...b...', '...b...', '..bab..', '..bab..', '..bab..', '.aaaaa.', '...a...'] },
  cup: { pal: { a: '#8c1c2a', b: '#d04a50' }, rows: ['bbbbbbb', 'abbbbba', '.abbba.', '..aba..', '...a...', '...a...', '.aaaaa.'] },
  leaf: { pal: { a: '#1c5a38', b: '#3c9a5c' }, rows: ['.....bb', '..bbbba', '.bbbab.', '.bbabb.', '.babba.', '.aaaa..', 'a......'] },
  stone: { pal: { a: '#2e2620', b: '#6a5a4c' }, rows: ['.......', '..bbb..', '.bbbbb.', 'bbbbbaa', 'bbbbaaa', '.aaaaa.', '.......'] },
};
const dlHash = (a, b, c) => hash2(a, b, c);
// a card anywhere: c its middle, ang degrees, sq how side-on it is (cos of its spin: below 0 its back), suit or '' for a plain pip
function dlCardQ(q, x, y, o = {}) {
  const w = o.w || 5, h = o.h || 7, sq = o.sq == null ? 1 : o.sq, face = o.back ? sq < 0 : sq >= 0, W = Math.max(1, w * Math.abs(sq)), a = (o.ang || 0) * D2R, ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.hypot(W, h) / 2) + 1, al = o.a == null ? 1 : o.a;
  const S = o.suit && DL_SIGN[o.suit], k = w >= 9 ? 1 : 7 / Math.max(3, w - 2);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const u = i * ca + j * sa, v = -i * sa + j * ca; if (Math.abs(u) > W / 2 || Math.abs(v) > h / 2) continue;
    const edge = Math.abs(u) > W / 2 - 1 || Math.abs(v) > h / 2 - 1; let c = face ? (edge ? DL_FACE[0] : DL_FACE[1]) : edge ? DL_BACK[0] : (Math.round(u) + Math.round(v)) & 1 ? DL_BACK[1] : DL_BACK[2];
    if (face && !edge && W > 2) { if (S) { const g = S.rows[Math.round(v * k) + 3], z = g && g[Math.round(u / Math.max(0.3, Math.abs(sq)) * k) + 3]; if (z && z !== '.') c = S.pal[z]; } else if (Math.abs(u) < 1 && Math.abs(v) < 1) c = '#a02430'; }
    dlPx(q, x + i, y + j, c, al);
  }
  q.globalAlpha = 1;
}
// a bone die: rounded, lit from above, n pips showing
const DL_PIPS = { 1: [[0, 0]], 2: [[-2, -2], [2, 2]], 3: [[-2, -2], [0, 0], [2, 2]], 4: [[-2, -2], [2, -2], [-2, 2], [2, 2]], 5: [[-2, -2], [2, -2], [0, 0], [-2, 2], [2, 2]], 6: [[-2, -2], [2, -2], [-2, 0], [2, 0], [-2, 2], [2, 2]] };
function dlDieQ(q, x, y, ang, n, al = 1) {
  const a = Math.round(ang / 15) * 15 * D2R, ca = Math.cos(a), sa = Math.sin(a), r = 4.6;
  for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) {
    const u = i * ca + j * sa, v = -i * sa + j * ca, m = Math.max(Math.abs(u), Math.abs(v)), s = Math.abs(u) + Math.abs(v); if (m > r || s > r * 1.72) continue;
    let c = m > r - 1 || s > r * 1.72 - 1 ? (i + j < 0 ? '#8a7c64' : '#4a3e30') : j > 2 ? '#c4b494' : i + j < -4 ? '#fffaf0' : '#e8dcc0'; if (m <= r - 1) for (const [p, t] of DL_PIPS[n]) if (Math.abs(u - p) < 0.75 && Math.abs(v - t) < 0.75) c = n === 1 ? '#a02430' : '#2c2018';
    dlPx(q, x + i, y + j, c, al);
  }
  q.globalAlpha = 1;
}
const DL_CHIP = [['#f0ece0', '#a8a296'], ['#c45050', '#6e1420'], ['#3c9060', '#16402a']];
const dlChipQ = (q, x, y, i, sq, al = 1) => { const C = DL_CHIP[((i % 3) + 3) % 3], h = Math.max(1, Math.round(3 * Math.abs(sq))); for (let j = 0; j < h; j++) for (let k = -2; k <= 2; k++) if (!(h === 3 && Math.abs(k) === 2 && j !== 1)) dlPx(q, x + k, y + j - 1, (k + i) % 2 ? C[0] : C[1], al); q.globalAlpha = 1; };

// ---------------------------------------------------------------- how the cards fly. k: 0 as it leaves his hand, 1 as it gets there
const dlBez = (a, c, b, k) => ({ x: (1 - k) * (1 - k) * a.x + 2 * k * (1 - k) * c.x + k * k * b.x, y: (1 - k) * (1 - k) * a.y + 2 * k * (1 - k) * c.y + k * k * b.y });
function dlPath(e, k) {
  const A = { x: e.x0, y: e.y0 }, B = { x: e.x1, y: e.y1 }, dx = B.x - A.x;
  if (e.way === 'cup') { const u = 1 - Math.pow(1 - k, 1.35), top = 128; return { x: lerp(A.x, B.x, Math.min(1, u * 1.04)), y: lerp(A.y, B.y, k) - top * 4 * k * (1 - k) }; }
  if (e.way === 'leaf') return dlBez(A, { x: A.x + dx * 0.72, y: Math.max(A.y, B.y) + 118 }, B, k);
  if (e.way === 'stone') { const s = DL_SUITS.stone.skip / DL_SUITS.stone.fly, F = { x: A.x + dx * 0.62, y: e.fy }; return k < s ? { x: lerp(A.x, F.x, k / s), y: lerp(A.y, F.y, Math.pow(k / s, 1.3)) } : { x: lerp(F.x, B.x, (k - s) / (1 - s)), y: lerp(F.y, B.y, (k - s) / (1 - s)) - 14 * Math.sin(Math.PI * (k - s) / (1 - s)) }; }
  const bow = { low: 5, mid: -3, high: -9 }[e.way] || 0; return { x: A.x + dx * k, y: lerp(A.y, B.y, k) + bow * Math.sin(Math.PI * k) };
}
// a card in the air: turning on itself, its two corners drawing thin pale lines behind it that break up
FX_KINDS.dlCardFly = function (q, e, u) {
  const k = clamp(u, 0, 1), P = dlPath(e, k), big = !!e.suit, n = big ? 16 : 9, step = (big ? 0.018 : 0.03) * (e.way === 'blade' ? 3 : 1) * (e.way === 'cup' || e.way === 'leaf' ? 0.8 : 1);
  for (let i = n; i > 0; i--) {
    const a = dlPath(e, Math.max(0, k - i * step)), b = dlPath(e, Math.max(0, k - (i - 1) * step)), L = Math.hypot(b.x - a.x, b.y - a.y), z = i / n; if (L < 0.2) continue;
    const nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, m = Math.ceil(L);
    for (const s of big ? [-4 * (1 - z), 0, 4 * (1 - z)] : [-2.5 * (1 - z), 0]) for (let j = 0; j < m; j++) { const c = { x: lerp(a.x, b.x, j / m), y: lerp(a.y, b.y, j / m) }; if (dlHash(Math.round(c.x), Math.round(c.y + s), e.seed || 1) < z * z * 0.9 + (s === 0 ? 0.5 : 0)) continue; dlPx(q, c.x + nx * s, c.y + ny * s, z < 0.35 ? '#ffffff' : z < 0.7 ? '#dcd4c0' : '#8fb89c', 1 - z * 0.75); }
  }
  const a = dlPath(e, Math.max(0, k - 0.02)), b = dlPath(e, Math.min(1, k + 0.02)), dir = Math.atan2(b.y - a.y, b.x - a.x) / D2R, t = u * e.life;
  if (e.way === 'cup') dlCardQ(q, P.x, P.y, { w: 9, h: 12, suit: e.suit, sq: Math.cos(t * 11), ang: 8 * Math.sin(t * 5) });          // (end over end, slowly)
  else if (e.way === 'leaf') dlCardQ(q, P.x, P.y, { w: 9, h: 12, suit: e.suit, sq: 0.55 + 0.45 * Math.cos(t * 9), ang: dir + 90 + t * 420 });
  else if (big) dlCardQ(q, P.x, P.y, { w: 9, h: 12, suit: e.suit, sq: e.way === 'blade' ? 0.8 : 0.6, ang: dir + 90 + (e.way === 'stone' ? t * 900 : 0) });
  else dlCardQ(q, P.x, P.y, { w: 7, h: 9, back: true, sq: Math.cos(t * 22), ang: dir + 90 + t * 300 });
};
// (2026-12-21) a blind throw: face down out of his hand in a flat spinning arc to a spot in front of them, and there it hangs, turning
// slowly on itself and bobbing, for as long as e.hang. Then it snaps face up (e.flip: dlTurnSnap) and the strike takes over (dlCardFly)
FX_KINDS.dlCardHang = function (q, e, u, dt) {
  const s = dt; if (s > e.toss + e.hang + e.flip) return;
  if (s < e.toss) { const k = s / e.toss, x = lerp(e.x0, e.x1, 1 - Math.pow(1 - k, 2)), y = lerp(e.y0, e.y1, k) - 16 * Math.sin(Math.PI * k);
    for (let i = 1; i <= 6; i++) { const k2 = Math.max(0, k - i * 0.05), x2 = lerp(e.x0, e.x1, 1 - Math.pow(1 - k2, 2)), y2 = lerp(e.y0, e.y1, k2) - 16 * Math.sin(Math.PI * k2); dlPx(q, x2, y2, i < 3 ? '#dcd4c0' : '#8fb89c', 1 - i / 7); }
    dlCardQ(q, x, y, { w: 9, h: 12, back: true, sq: 0.25 + 0.75 * Math.abs(Math.cos(s * 30)), ang: s * 900 }); return; }
  const h = s - e.toss, bob = Math.sin(h * 7 + e.seed) * 1.5, slow = Math.max(0.25, 1 - h / (e.hang + 0.001) * 0.75);
  if (h < e.hang) { dlCardQ(q, e.x1, e.y1 + bob, { w: 9, h: 12, back: true, sq: 0.2 + 0.8 * Math.abs(Math.cos(h * 9 * slow + 1)), ang: 6 * Math.sin(h * 3) });
    // a faint ring of dust motes turning round it, so it reads as held up there
    for (let i = 0; i < 5; i++) { const an = h * 2.4 + i * 1.256, r = 9 + Math.sin(h * 3 + i) * 1.5; dlPx(q, e.x1 + Math.cos(an) * r, e.y1 + bob + Math.sin(an) * r * 0.45, '#cfe8d8', 0.35); }
    return; }
  // the snap face up: the card flattens to an edge and opens out with its face showing
  const k = (h - e.hang) / e.flip; dlCardQ(q, e.x1, e.y1 + bob, { w: 9, h: 12, suit: k > 0.5 ? e.suit : '', back: k <= 0.5, sq: Math.abs(Math.cos(k * Math.PI)), ang: 0 });
};
// the moment it turns over: short pale lines thrown out from its edges, and its suit's colour for an instant
FX_KINDS.dlTurnSnap = function (q, e, u) {
  const col = { blade: '#e8eef8', cup: '#f0d080', leaf: '#9ee0a8', stone: '#c8b8a0' }[e.suit] || '#ffffff';
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + 0.2, r0 = 6 + u * 10, r1 = r0 + 5 * (1 - u); for (let j = r0; j < r1; j++) dlPx(q, e.x + Math.cos(an) * j, e.y + Math.sin(an) * j * 0.8, i % 2 ? col : '#ffffff', 1 - u); }
};
// a card knocked away: up and back, tumbling, to the floor, where it lies and fades
FX_KINDS.dlCardDrop = function (q, e, u, dt) {
  const g = 330, land = (-e.vy + Math.sqrt(Math.max(0, e.vy * e.vy + 2 * g * (e.fy - e.y)))) / g, s = Math.min(dt, land), x = e.x + e.vx * s + (dt < land ? Math.sin(s * 11 + e.seed) * 2 : 0), y = e.y + e.vy * s + g / 2 * s * s, al = dt > land ? 1 - clamp((dt - land - 0.5) / 0.35, 0, 1) : 1;
  if (dt > land) dlCardQ(q, x, e.fy, { w: e.suit ? 9 : 7, h: 3, suit: '', back: !e.suit, sq: 1, a: al }); else dlCardQ(q, x, y, { w: e.suit ? 9 : 7, h: e.suit ? 12 : 9, suit: e.suit, back: !e.suit, sq: Math.cos(s * 13 + e.seed), ang: s * 380 * e.d + e.seed * 40 });
};
// paper on somebody: the cut itself, a thin white line through them, and scraps off it. big: the Showdown's
FX_KINDS.dlSnick = function (q, e, u, dt) {
  const L = e.r * (u < 0.3 ? u / 0.3 : 1), a = (e.ang || 0) * D2R, n = Math.round(L * 2), from = u > 0.4 ? (u - 0.4) / 0.6 : 0;
  for (let i = 0; i < n; i++) { const z = i / n; if (z < from) continue; const r = (z - 0.5) * 2 * L, th = (1 - Math.abs(z - 0.5) * 2) * (e.big ? 2.4 : 1.4) * (1 - u); for (let j = -Math.ceil(th); j <= th; j++) dlPx(q, e.x + Math.cos(a) * r * e.d - Math.sin(a) * j * e.d, e.y + Math.sin(a) * r + Math.cos(a) * j, Math.abs(j) < 1 ? '#ffffff' : '#e8f4dc', 1); }
  for (let i = 0; i < (e.big ? 16 : 7); i++) { const h = dlHash(i, e.seed, 1), v = e.d * (30 + 90 * h), y = e.y + (dlHash(i, e.seed, 2) - 0.6) * 100 * dt + 130 * dt * dt; dlPx(q, e.x + v * dt, y, i % 3 ? '#f4eedc' : '#5aa47a', 1 - u, (i + Math.floor(dt * 20)) % 2 ? 2 : 1); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- the dice
// out of his hand, two bounces along the floor, and up into them on the third; then off whoever blocked it, or on past whoever didn't
function dlDiePath(e, dt) {
  const T = DL_ROLL, dx = e.x1 - e.x0, d = Math.sign(dx) || 1, hop = (k, a, b, h) => { const s = (k - a) / (b - a); return 4 * h * s * (1 - s); }, f = e.fy - 4;
  if (dt < T) { const k = dt / T, x = e.x0 + dx * k; return { x, y: k < 0.24 ? lerp(e.y0, f, Math.pow(k / 0.24, 1.6)) : k < 0.6 ? f - hop(k, 0.24, 0.6, 15) : f - hop(k, 0.6, 1.4, e.f2y), spin: dt * 720 * d }; }
  const s = dt - T, h0 = e.f2y, back = e.back ? -1 : 1, v = back * d * (e.back ? 70 : 78), end = 0.62, m = Math.min(s, end), x = e.x1 + v * m * (1 - 0.35 * m / end), B = s < 0.26 ? lerp(h0, 0, Math.pow(s / 0.26, 1.7)) + (e.back ? 26 * Math.sin(Math.PI * s / 0.26) : 0) : s < 0.48 ? hop(s, 0.26, 0.48, 6) : s < end ? hop(s, 0.48, end, 2.5) : 0;
  return { x, y: f - B, spin: s < end ? (T + m) * 720 * d * back : 0, rest: s >= end };
}
FX_KINDS.dlDie = function (q, e, u, dt) {
  e.f2y = e.f2y || Math.max(8, (e.fy - 4) - e.y1); const P = dlDiePath(e, dt), al = 1 - clamp((dt - e.life + 0.4) / 0.4, 0, 1);
  for (let i = 5; i > 0 && !P.rest; i--) { const B = dlDiePath(e, Math.max(0, dt - i * 0.014)); dlPx(q, B.x, B.y - 3, '#f4eedc', 0.6 - i * 0.1); dlPx(q, B.x, B.y + 3, '#c4b494', 0.5 - i * 0.08); }
  for (let i = -4; i <= 4; i++) dlPx(q, P.x + i, e.fy + 1, '#05060c', 0.35 * al); dlDieQ(q, P.x, P.y, P.spin, P.rest ? e.n : 1 + Math.floor(dt * 14 + e.n) % 6, al);
};
FX_KINDS.dlChipsOff = function (q, e, u, dt) { for (let i = 0; i < (e.n || 8); i++) { const a = dlHash(i, e.seed, 1) * Math.PI, v = 30 + 60 * dlHash(i, e.seed, 2), y = Math.min(e.fy || 1e9, e.y - Math.sin(a) * v * dt + 190 * dt * dt); dlPx(q, e.x + Math.cos(a) * v * dt, y, i % 3 ? '#c4b494' : '#fffaf0', 1 - u); } q.globalAlpha = 1; };

// ---------------------------------------------------------------- chips on their way: to the pot off whoever was hit, or out of it
FX_KINDS.dlChipFly = function (q, e, u, dt) { const k = clamp(u, 0, 1), f = e.fast ? k * k * (0.4 + 0.6 * k) : smooth(k), x = lerp(e.x0, e.x1, f), y = lerp(e.y0, e.y1, f) - e.up * Math.sin(Math.PI * f); if (e.fast) { const g = Math.max(0, k - 0.06), h = g * g * (0.4 + 0.6 * g); dlPx(q, lerp(e.x0, e.x1, h), lerp(e.y0, e.y1, h) - e.up * Math.sin(Math.PI * h), DL_CHIP[e.i % 3][0], 0.5); } dlChipQ(q, x, y, e.i, Math.cos(dt * 17 + e.i)); };
FX_KINDS.dlChipFall = function (q, e, u, dt) { const g = 420, v = e.vy, land = (-v + Math.sqrt(Math.max(0, v * v + 2 * g * (e.fy - e.y)))) / g, s = Math.min(dt, land), r = dt - land, hop = r > 0 && r < 0.2 ? 5 * Math.sin(Math.PI * r / 0.2) : 0; dlChipQ(q, e.x + e.vx * (s + Math.max(0, Math.min(r, 0.2)) * 0.4), r > 0 ? e.fy - hop : e.y + v * s + g / 2 * s * s, e.i, r > 0.2 ? 0.2 : Math.cos(dt * 15 + e.i), 1 - clamp((u - 0.8) / 0.2, 0, 1)); };
const dlTabAt = v => { const d = View.dirOf(v.u); return { x: v.u.x - d * DL_TX, y: v.u.y + DL_TY, d }; };          // (the middle of the table's front legs, on the floor; its top is DL_TH up)
const dlPotAt = v => { const T = dlTabAt(v); return { x: T.x - 4, y: T.y - DL_TH - 5 }; };
const dlBody = h => ({ x: h.x, y: h.y - 22 });
function dlChipsTo(v, from, n, t) { const B = dlPotAt(v), m = clamp(Math.round(n / 14) + 1, 1, 7); for (let i = 0; i < m; i++) Fx.kind('dlChipFly', { x0: from.x + (dlHash(i, n, 3) - 0.5) * 12, y0: from.y + (dlHash(i, n, 4) - 0.5) * 14, x1: B.x + (dlHash(i, n, 5) - 0.5) * 12, y1: B.y, up: 34 + 16 * dlHash(i, n, 6), i, t0: t + 0.05 + i * 0.035, life: DL_FLY }); }
const DL_FLY = 0.5;

// ---------------------------------------------------------------- the pot and the card on his table
// how much of it has got there: the chips take a moment to land, so the stack and the number follow them
function dlPotNow(v, t) { const L = v.dlPS || []; let p = v.dlPot0 == null ? (v.dlPot0 = L.length ? 0 : View.F.dlPot) : v.dlPot0, at = -1; for (const o of L) if (o.t <= t && o.t >= at) { p = o.pot; at = o.t; } return p; }
const dlPotSet = (v, t, pot) => { (v.dlPS = v.dlPS || []).push({ t, pot }); if (v.dlPS.length > 60) v.dlPS.splice(0, 30); };
const DL_STACKS = [-5, -1, -9, 3];
// (dealer.js dlTableProp asks for this) the chips on the table: a few of his own, and the pot, a chip for every twenty or so
function dlPotChips(v, t) { const F = View.F; if (!F || !F.dlSeat || v.u.down) return null; let n = clamp(Math.ceil(dlPotNow(v, t) / 22), 0, 32); const S = []; DL_STACKS.forEach((x, i) => { const left = DL_STACKS.length - i, m = Math.min(9, Math.ceil(n / left + (i < 2 ? 1 : 0))), k = Math.min(n, m); n -= k; if (k + (i < 1 ? 2 : 0)) S.push([x, k + (i < 1 ? 2 : 0), 3 + i]); }); return S; }
const dlCardUp = (F, v, t) => { const a = F.act, arr = F.arrive && F.arrive[v.u.id]; return !v.u.down && !(arr != null && t < arr + 5.5) && !(a && a.id === 'dlShow' && t >= a.t0 + DL_SHOW.take && !a.dlNew); };
function dlPotDraw(q, v, t) { const F = View.F; if (!F.dlSeat || !dlCardUp(F, v, t)) return; const T = dlTabAt(v); const L = dlCards(F), n = L.length; L.forEach((s, i) => dlCardQ(q, T.x + (n > 1 ? 4 + i * 9 : 9), T.y - DL_TH - 7, { w: 9, h: 12, suit: s, back: F.dlHid, ang: n > 1 ? -5 + i * 11 : 6 })); }

// ---------------------------------------------------------------- his walk, the ribbon, the springing cards
const dlHand = (v, far) => { const G = dlRig(v.p), h = far ? G.handL : G.hand; return dlAt(v, h); };
{
  const st0 = ART.dealer.state;
  ART.dealer.state = function (v, p, t, a) {
    if (a && a.move.dlWalk && p.adv > 0.001 && p.adv < 0.9995) {          // (a foot stays where it was put while he goes over it)
      const dir = View.dirOf(v.u), D = Math.abs(View.strikeAt(a).x - v.u.x), d = (p.fl > 0.5 ? p.adv : 1 - p.adv) * D, w = smooth(clamp(Math.min(d, D - d) / 9, 0, 1)), C = 40, R = 9, sg = 1;
      const foot = ph => { const u = ((ph % 1) + 1) % 1; return u < 0.5 ? { x: lerp(R, -R, u * 2), up: 0 } : { x: lerp(-R, R, smooth((u - 0.5) * 2)), up: 4 * Math.sin(Math.PI * (u - 0.5) * 2) }; }, f = foot(d / C + 0.25), b = foot(d / C + 0.75), n = Math.floor(d / C * 2 + 0.5);
      p.ff = lerp(p.ff, sg * f.x + 1, w); p.fb = lerp(p.fb, sg * b.x + 1, w); p.ffy = f.up * w; p.fby = b.up * w; p.drop += w * (1 + 0.8 * Math.cos(d / C * 4 * Math.PI));
      if (v.dlStepN != null && v.dlStepN !== n && t - (v.dlStepT || -9) > 0.1) { v.dlStepT = t; Sfx.play('dlStep'); Fx.dust({ x: v.x, y: v.y, dir: p.fl > 0.5 ? -dir : dir, n: 2, t0: t }); } v.dlStepN = n;
    } else v.dlStepN = null;
    const r = st0.call(this, v, p, t, a); if (a && p.sp > 0.5) p.face = 0; return r;
  };
}
// the ribbon: each card follows the way the hand pointed a little earlier, so it trails round behind it like a whip
const DL_RIB = 15, DL_GAP = 3.3;
function dlRibbon(q, v, t) {
  const R = v.dlRa = (v.dlRa || []).filter(o => o.t <= t && t - o.t < 0.4); if (!v.p || !(v.p.rl > 0.03)) { R.length = 0; return; }
  if (!R.length || R[R.length - 1].t < t) R.push({ t, a: v.p.ra }); const at = s => { for (let i = R.length - 1; i > 0; i--) if (R[i - 1].t <= s) return lerp(R[i - 1].a, R[i].a, clamp((s - R[i - 1].t) / Math.max(1e-4, R[i].t - R[i - 1].t), 0, 1)); return R[0].a; };
  const line = back => { const G = dlRig(v.p), P = []; let c = { x: G.hand.x, y: G.hand.y }; for (let i = 0; i < DL_RIB; i++) { const a = at(t - back - i * 0.0055) + 5 * Math.sin(t * 17 - i * 0.7) * (i / DL_RIB), g = DL_GAP * v.p.rl; c = { x: c.x + Math.cos(a * D2R) * g, y: c.y + Math.sin(a * D2R) * g }; P.push(Object.assign(dlAt(v, c), { a: v.flip ? 180 - a : a })); } return P; };
  const N = line(0), sp = R.length > 1 ? Math.abs(R[R.length - 1].a - R[R.length - 2].a) / Math.max(1e-3, R[R.length - 1].t - R[R.length - 2].t) : 0;
  // (the air it has just gone through: a pale fan between where the far half is and where it was)
  if (sp > 350) for (let k = 5; k >= 1; k--) { const O = line(k * 0.012); for (let i = 4; i < DL_RIB; i++) { if (dlHash(i, k, Math.round(t * 60)) < k * 0.12) continue; dlPx(q, O[i].x, O[i].y, i > 11 ? '#ffffff' : i > 7 ? '#dcd4c0' : '#5aa47a', 0.8 - k * 0.13, i > 11 ? 2 : 1); } }
  q.globalAlpha = 1; N.forEach((c, i) => dlCardQ(q, c.x, c.y, { w: 4.4, h: 6.6, ang: c.a, back: i % 2 > 0, sq: 1 }));
}
function dlSpring(q, v, t) {
  if (!v.p || !(v.p.sp > 0.4)) return; const A = dlHand(v), B = dlHand(v, true), n = 11, d = v.flip ? -1 : 1;
  for (let i = 0; i < n; i++) { const k = (i / n + t * 2.6) % 1, b = Math.sin(Math.PI * k) * 8; dlCardQ(q, lerp(A.x, B.x, k) + d * b, lerp(A.y, B.y, k), { w: 5, h: 3.4, ang: d * (30 - 60 * k), back: i % 2 > 0, sq: 1 }); }
}
ART.dealer.drawOver = function (q, v, t) {
  const F = View.F, a = F.act; dlSpring(q, v, t); dlRibbon(q, v, t); if (!v.p) return;
  // the Showdown's card in his hand, its face to the player
  if (a && a.actor === v.u && a.id === 'dlShow') { const s = t - a.t0, far = dlHand(v, true), h = dlHand(v);
    (a.dlSuits || []).forEach((suit, i) => {          // (one in each hand; face down, each is turned over as it comes up)
      const T = a.dlT[i] - a.t0, to = i ? T - 0.66 : DL_SHOW.take; if (s < DL_SHOW.take || s >= T) return; if (s < to) { dlCardQ(q, far.x + (v.flip ? -3 : 3), far.y - 4, { w: 7, h: 9, suit, back: a.dlHid, ang: v.flip ? -24 : 24 }); return; }
      const up = smooth(clamp((s - (i ? T - 0.72 : 1.1)) / (i ? 0.2 : 0.3), 0, 1)) * (1 - smooth(clamp((s - (i ? T - 0.22 : 1.72)) / 0.2, 0, 1))), turn = a.dlHid ? clamp((s - (i ? T - 0.66 : 1.14)) / 0.14, 0, 1) : 1;
      dlCardQ(q, h.x, h.y - 2 - 5 * up, { w: lerp(7, 11, up), h: lerp(9, 15, up), suit, sq: -Math.cos(Math.PI * turn), ang: (1 - up) * (v.flip ? 30 : -30) });
    }); }
  if (a && a.actor === v.u && a.id === 'dlShow' && a.dlNew === undefined && a.done && t > a.lastL + 1.2 && v.p.cd > 1.5) { const h = dlHand(v); dlCardQ(q, h.x, h.y - 1, { w: 7, h: 9, back: true, sq: 1, ang: 20 }); }
  if (v.p.dc > 0.5) { const h = dlHand(v); if (v.p.dc > 1.5) dlDieQ(q, h.x + 3, h.y - 4, 20, 5); dlDieQ(q, h.x - 3, h.y - 2, -10, 3); }
  // the sleeve card's cut: a thin arc up after it
  if (a && a.actor === v.u && a.id === 'dlPalm') { const s = t - a.blows[0].L; if (s > -0.08 && s < 0.2) { const c = dlAt(v, { x: 8, y: -24 }), d = v.flip ? -1 : 1, k0 = clamp((s - 0.04) / 0.16, 0, 1), k1 = clamp((s + 0.08) / 0.14, 0, 1); for (let i = Math.floor(k0 * 44); i < k1 * 44; i++) { const z = i / 44, an = lerp(70, -95, z) * D2R, th = 2.6 * Math.sin(Math.PI * z); for (let r = 0; r <= th; r++) dlPx(q, c.x + d * Math.cos(an) * (17 - r), c.y + Math.sin(an) * (19 - r), r < 1 ? '#ffffff' : '#cfe8d4', 1 - k0); } q.globalAlpha = 1; } }
};

// ---------------------------------------------------------------- what goes with each move
ART.dealer.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return; const T0 = a.t0, id = a.id, play = (n, at) => Sfx.play(n, Math.max(0, at - t)), live = b => !(a.done && b.i >= a.bi), from = (x, y) => ({ x: a.actor.x + dir * x, y: a.actor.y + y });
  if (id === 'dlDeal') {
    if (due('sq', T0 + 0.3)) play('dlSquare', T0 + 0.3);
    a.blows.forEach((b, i) => { if (!live(b) || !due('fl' + i, b.L - DL_FLICK)) return; const h = b.def.hgt, A = h === 'low' ? from(15, -11) : h === 'high' ? from(16, -31) : from(16, -24), g = b.tgt || a.target; play('dlFlick', b.L - DL_FLICK); Fx.kind('dlCardFly', { x0: A.x, y0: A.y, x1: g.x - dir * 3, y1: g.y - { low: 11, mid: 22, high: 33 }[h], way: h, t0: b.L - DL_FLICK, life: DL_FLICK, hit: b.L, seed: i + 1 }); });
  }
  if (id === 'dlBones') {
    [0.55, 0.66, 0.77, 0.88, 0.99].forEach((k, i) => { if (due('sh' + i, T0 + k)) play('dlRattle', T0 + k); });
    a.blows.forEach((b, i) => { const R = b.L - DL_ROLL; if (!live(b) || !due('ro' + i, R)) return; const A = i ? from(14, -15) : from(13, -8), g = a.target; play('dlToss', R); for (const k of [0.24, 0.6]) play('dlDice', R + k * DL_ROLL); b.dlFx = Fx.kind('dlDie', { x0: A.x, y0: A.y, x1: g.x - dir * 4, y1: g.y - 18, fy: g.y + 2, n: a.dlPips[i], t0: R, life: 2.6, hit: b.L, seed: 4 + i }); });
  }
  if (id === 'dlCut') {
    [0.3, 0.75, 1.2, 1.65].forEach((k, i) => { if (due('sp' + i, T0 + k)) play('dlSpringS', T0 + k); }); if (due('sl', a.blows[1].L + 0.62)) play('dlSlap', a.blows[1].L + 0.62);
    a.blows.forEach((b, i) => { if (live(b) && due('wh' + i, b.L - 0.12)) play('dlWhip', b.L - 0.12); });
  }
  if (id === 'dlPalm') { if (due('cl', T0 + 0.1)) play('dlCloth', T0 + 0.1); if (due('cu', a.blows[0].L - 0.09)) play('dlFlick', a.blows[0].L - 0.09); }
  if (id === 'dlAnte') { if (due('cl', T0 + 0.1)) play('dlCloth', T0 + 0.1); if (due('pu', T0 + 1.02)) play('dlChips', T0 + 1.02); }
  if (id === 'dlFolded') { if (due('rk', T0 + 0.55)) play('dlChips', T0 + 0.55); }
  if (id === 'dlShow') {
    DL_SHOW.sq.forEach((k, i) => { if (due('q' + i, T0 + k)) play('dlSquare', T0 + k); }); if (due('tk', T0 + DL_SHOW.take)) play('dlLay', T0 + DL_SHOW.take); if (due('sw', T0 + 1.2)) play('dlShowS', T0 + 1.2);
    a.blows.forEach((b, i) => { const s = a.dlSuits[i], g = b.tgt || a.target, at0 = a.dlT[i]; if (i && due('sw1', at0 - 0.62)) play('dlShowS', at0 - 0.62); if (!live(b) || !due('th' + i, at0)) return;
      const A = { blade: from(19, -24), cup: from(8, -44), leaf: from(16, -29), stone: from(17, -7) }[s], y = { blade: 23, cup: 40, leaf: 20, stone: 19 }[s];
      const hang = a.dlHang && a.dlHang[i]; let S0 = A, st = at0;
      if (hang != null) {          // (a blind throw: tossed face down, it hangs, snaps over, then strikes as its suit does)
        const H = { x: g.x - dir * 40, y: g.y - 36 }, R = at0 + DL_TOSS + hang; play('dlFlick', at0);
        Fx.kind('dlCardHang', { x0: from(16, -26).x, y0: from(16, -26).y, x1: H.x, y1: H.y, toss: DL_TOSS, hang, flip: DL_FLIP, suit: s, t0: at0, life: DL_TOSS + hang + DL_FLIP, seed: 5 + i });
        play('dlFling', R); Fx.kind('dlTurnSnap', { x: H.x, y: H.y, suit: s, t0: R, life: 0.22 }); S0 = H; st = R + DL_FLIP;
      } else play(s === 'blade' ? 'dlFling' : 'dlFlick', at0);
      const fl = b.L - st; if (s === 'cup') play('dlLob', st); if (s === 'leaf') play('dlCurve', st);
      Fx.kind('dlCardFly', { x0: S0.x, y0: S0.y, x1: g.x - dir * 2, y1: g.y - y, fy: g.y + 3, way: s, suit: s, t0: st, life: fl, hit: b.L, seed: 9 + i });
      if (s === 'stone') { const at = st + DL_SUITS.stone.skip * fl / DL_SUITS.stone.fly, x = lerp(S0.x, g.x, 0.62); play('dlSkip', at); Fx.kind('dlChipsOff', { x, y: g.y + 2, fy: g.y + 4, n: 12, t0: at, life: 0.5, seed: 3 }); for (const d of [1, -1]) Fx.dust({ x, y: g.y + 3, dir: d, n: 3, t0: at }); }
    });
    if (a.done && due('ly', a.lastL + 1.46)) play('dlLay', a.lastL + 1.46);
  }
};
// the camera: a little nearer while he holds the Showdown's card up, and out again to see it thrown
ART.dealer.cineCam = function (V, a, t, c) {
  if (a.id !== 'dlShow' || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) return null; const s = t - a.t0, k = smooth(clamp((s - 0.15) / 0.6, 0, 1)) * (1 - smooth(clamp((s - 1.6) / 0.4, 0, 1))); if (k <= 0) return null;
  return { z: lerp(c.z, Math.max(c.z, 1.35), k), x: lerp(c.x, a.actor.x + 6, k), y: lerp(c.y, a.actor.y - 46, k) };
};

// ---------------------------------------------------------------- as each thing lands, and the words that go up
{
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), F = this.F, u = F && F.units && F.units.find(dlIs), v = u && this.of(u); if (!v) return r; const t = e.t, dir = View.dirOf(u);
    if (e.type === 'land' && e.act && e.act.actor === u && e.blow) {
      const b = e.blow, g = b.struckU || e.act.target, k = b.def.dl, stop = b.grade === 'clean' || (b.grade === 'good' && b.key !== 'dodge'), miss = b.dmg > 0, c = dlBody(g), dodged = b.key === 'dodge' && b.grade !== 'miss';
      if (k === 'card') { const y = g.y - { low: 11, mid: 22, high: 33 }[b.def.hgt]; if (!dodged) { Sfx.play('dlCardHit'); Fx.kind('dlSnick', { x: g.x, y, d: dir, r: 11, ang: { low: -24, mid: 8, high: 28 }[b.def.hgt], t0: t, life: 0.24, seed: 2 + b.i }); } Fx.kind('dlCardDrop', { x: g.x - dir * 4, y, vx: stop ? -dir * 46 : dir * (dodged ? 120 : 34), vy: stop ? -105 : -34, d: -dir, fy: g.y + 4, t0: t, life: 1.5, seed: 1 + b.i }); }
      if (k === 'down' || k === 'up') { if (!dodged) { Sfx.play('dlRibHit'); Fx.kind('dlSnick', { x: c.x, y: c.y, d: dir, r: 19, big: true, ang: k === 'down' ? 52 : -48, t0: t, life: 0.28, seed: 7 }); } for (let i = 0; i < 3; i++) Fx.kind('dlCardDrop', { x: c.x, y: c.y, vx: (i - 1) * 40 + dir * 20, vy: -70 - 25 * i, d: i % 2 ? 1 : -1, fy: g.y + 2 + i * 2, t0: t + i * 0.02, life: 1.3, seed: i + 3 }); this.shake = { t0: t, amp: 2, dir, len: 0.16 }; }
      if (k === 'die') { if (b.dlFx) b.dlFx.back = stop; if (!dodged) { Sfx.play('dlDiceHit'); Fx.kind('dlChipsOff', { x: c.x - dir * 3, y: g.y - 18, fy: g.y + 3, n: 12, t0: t, life: 0.45, seed: 5 + b.i }); this.shake = { t0: t, amp: 2.2, dir, len: 0.16 }; } Sfx.play('dlDice', 0.26); Sfx.play('dlDice', 0.48); this.num(g, c.x + (stop ? -dir : dir) * 40, g.y - 18, '+' + e.act.dlPips[b.i], 'word', t + 0.7); }
      if (k === 'palm' && !dodged) { Sfx.play('dlCardHit'); Fx.kind('dlSnick', { x: c.x, y: c.y, d: dir, r: 14, ang: -64, t0: t, life: 0.24, seed: 6 }); }
      if (k === 'show') dlPay(this, v, e.act, b, g, t, dir);
    }
    if (e.type === 'dlPot') { const A = e.how === 'ante' ? null : e.unit ? dlBody(e.unit) : null; if (A) dlChipsTo(v, e.how === 'die' ? { x: A.x + dir * 30, y: A.y + 18 } : A, e.n, e.how === 'die' ? t + 0.75 : t + 0.08); const at = t + (e.how === 'ante' ? 0 : e.how === 'die' ? 1.3 : 0.6); dlPotSet(v, at, e.pot); if (A) Sfx.play('dlChipIn', at - t); }
    if (e.type === 'dlPalmed') { this.num(e.unit, null, 0, '-' + e.n + ' FOCUS', 'slow', t + 0.3); }
    if (e.type === 'dlFold') { dlPotSet(v, t + 0.2, e.pot); this.num(e.unit, null, 0, 'FOLDED', 'slow', t + 0.15); if (e.n > 0) { const A = dlPotAt(v), B = dlBody(e.unit), m = clamp(Math.round(e.n / 14) + 1, 1, 7); for (let i = 0; i < m; i++) Fx.kind('dlChipFly', { x0: A.x, y0: A.y, x1: B.x, y1: B.y, up: 40, i, t0: t + 0.05 + i * 0.035, life: DL_FLY }); Sfx.play('dlChips', 0.1); } }
    if (e.type === 'dlRake') { dlPotSet(v, t, e.pot); Sfx.play('dlChips'); }
    if (e.type === 'dlPaid') { if (e.how === 'tie') this.num(e.unit, null, 0, 'TIE', 'word', t + 0.25); else dlPotSet(v, t + 0.12, e.pot); }
    return r;
  };
}
// the pot paid: the whole stack leaves the table for whoever lost it. Blocked CLEAN the card goes back first, and the chips go after it
function dlPay(V, v, a, b, g, t, dir) {
  const how = b.dlHow, s = a.dlSuits[b.i], N = b.def.dlPart, c = dlBody(g), y = g.y - { blade: 23, cup: 40, leaf: 20, stone: 19 }[s], P = dlPotAt(v), n = clamp(Math.round(N / 16) + 6, 8, 34);
  if (how === 'tie') { if (!(b.key === 'dodge')) { Sfx.play('dlCardHit'); Fx.kind('dlSnick', { x: c.x, y, d: dir, r: 14, ang: 10, t0: t, life: 0.24, seed: 4 }); } Fx.kind('dlCardDrop', { x: g.x - dir * 5, y, vx: -dir * 26, vy: -90, d: -dir, suit: s, fy: g.y + 4, t0: t, life: 1.7, seed: 2 }); return; }
  const me = { x: a.actor.x, y: a.actor.y - 24 }, back = how === 'back', B = back ? me : c, T = t + (back ? 0.2 : 0.04), big = clamp(N / 400, 0.4, 1);
  Sfx.play('dlCardHit'); Fx.kind('dlSnick', { x: c.x, y, d: back ? -dir : dir, r: back ? 16 : 26, big: true, ang: back ? -20 : 24, t0: t, life: 0.3, seed: 4 });
  if (back) { Fx.kind('dlCardFly', { x0: c.x, y0: y, x1: me.x, y1: me.y, way: 'blade', suit: s, t0: t, life: 0.2, seed: 8 }); Fx.kind('dlCardDrop', { x: me.x, y: me.y, vx: -dir * 30, vy: -120, d: 1, suit: s, fy: a.actor.y + 4, t0: t + 0.2, life: 1.7, seed: 2 }); Sfx.play('dlCardHit', 0.2); }
  else Fx.kind('dlCardDrop', { x: g.x, y, vx: dir * 36, vy: -110, d: dir, suit: s, fy: g.y + 4, t0: t, life: 1.7, seed: 2 });
  Sfx.play('dlPour', T - t); for (let i = 0; i < n; i++) {
    const h = dlHash(i, n, 1), at = T + 0.3 * i / n, tx = B.x + (dlHash(i, n, 2) - 0.5) * 16, ty = B.y + (dlHash(i, n, 3) - 0.5) * 24; Fx.kind('dlChipFly', { x0: P.x + (h - 0.5) * 18, y0: P.y - 4 * dlHash(i, n, 4), x1: tx, y1: ty, up: (back ? 26 : 46) + 16 * h, i, fast: true, t0: at, life: back ? 0.24 : 0.3 });
    Fx.kind('dlChipFall', { x: tx, y: ty, vx: (h - 0.5) * 130 + (back ? -dir : dir) * 30, vy: -60 - 90 * dlHash(i, n, 5), i, fy: (back ? a.actor.y : g.y) + 2 + 7 * dlHash(i, n, 6), t0: at + (back ? 0.24 : 0.3), life: 1.3 });
  }
  const L = T + (back ? 0.26 : 0.32); Fx.kind('dlSnick', { x: B.x, y: B.y, d: back ? -dir : dir, r: 20 + 12 * big, big: true, ang: -30, t0: L, life: 0.28, seed: 5 }); V.shake = { t0: L, amp: 3 + 4 * big, dir: back ? -dir : dir, len: 0.34 }; V.punch = { t0: L, amp: 0.08 + 0.07 * big, x: B.x, y: B.y }; Sfx.play('dlPotHit', L - t);
  if (back) { v.hit = { t0: L, amp: 4, dir: -dir, fl: 1 }; v.flashT = L; V.num(a.actor, me.x, me.y, N, 'counter', L); }
}

// ---------------------------------------------------------------- icons, notes, the number over the pot, the strip
Object.assign(STATUS_ART, {
  dlPot: { pal: { w: '#f0ece0', r: '#c45050', R: '#6e1420', g: '#3c9060', G: '#16402a', d: '#a8a296' }, rows: ['.......', '..rrr..', '.RrrrR.', '.wdwdw.', '.gGgGg.', '.wdwdw.', '.rRrRr.'] },
  dlMost: { pal: { w: '#f0ece0', r: '#ff6a5a', y: '#ffd070' }, rows: ['...r...', '...r...', '.r.r.r.', '..rrr..', '...r...', '.ywywy.', '.wywyw.'] },
  dlFold: { pal: { w: '#dcd4c0', g: '#2a7048', G: '#174a30' }, rows: ['.......', '.wwwww.', '.wgGgw.', '.wGgGw.', '.wgGgw.', '.wwwww.', '.......'] },
  dlUp: { pal: { r: '#ff7a5a', w: '#f0ece0', R: '#c43a30' }, rows: ['...r...', '..rrr..', '.rrrrr.', '...R...', '...R...', '.wRwRw.', '.RwRwR.'] },
});
for (const s of DL_SUIT_IDS) STATUS_ART['dl_' + s] = { pal: DL_SIGN[s].pal, rows: DL_SIGN[s].rows };
if (typeof GLOSSARY !== 'undefined') {
  const add = g => { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; };
  add({ id: 'dlPot', name: 'The Pot', icon: 'dlPot', short: 'Half of all damage adds to the pot. The Showdown decides who it hits.', full: 'Half of all damage, from both sides, also goes into the pot. When everyone has had a turn he throws a card at whoever put the most in. Blocking it CLEAN makes the whole pot hit him. Blocking or dodging it in time keeps the pot. A miss makes the pot hit that fighter, for at most 95% of their max HP. At half HP or less he throws two cards, each with half of the pot. After the first Showdown, every card goes up face down and hangs in the air. Wait for the card to flip over, then block.' });
  add({ id: 'dlMost', name: 'Most Chips', icon: 'dlMost', short: 'The Showdown goes to this fighter. Brace to fold and take the chips out.', full: 'This fighter\'s hits have put the most in the pot, so the Showdown goes to them. Bracing folds: their chips come out of the pot, and he cannot throw the card at them unless they attack again first.' });
  add({ id: 'dlFold', name: 'Folded', icon: 'dlFold', short: 'The Showdown cannot go to them this round unless they attack again.', full: 'This fighter braced and took their chips out of the pot. The Showdown cannot go to them this round unless they attack again. If everyone folds, he takes a quarter of the pot and heals.' });
  add({ id: 'dlUp', name: 'Ante', icon: 'dlUp', short: 'His next attack hits 35% harder.', full: 'The Dealer put his own chips in the pot. His next attack hits 35% harder.' });
}
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (!F.dlSeat || u.down || !dlOf(F)) return; if (dlIs(u)) { add('dlPot', F.dlPot); if (u.dlUp) add('dlUp'); } else if (u.side === 'hero') { if (F.dlFold.has(u.id)) add('dlFold'); else if (dlSeatOf(F, u) > 0 && dlTop(F) === u) add('dlMost'); } }; }
{
  const ui0 = HeroFx.drawUI; HeroFx.drawUI = function (t) {
    const r = ui0.apply(this, arguments), F = View.F, u = F && F.dlSeat && dlOf(F), v = u && View.of(u); if (!v || F.over || App.noHud) return r;
    const T = dlTabAt(v), arr = F.arrive && F.arrive[u.id]; if (arr != null && t < arr + 5.5) return r; const p = View.toUI(T.x, T.y - DL_TH - 24), z = View.toUI(T.x - 14, T.y - DL_TH - 22), w = View.toUI(T.x + 16, T.y - DL_TH + 2);
    uiText('POT ' + dlPotNow(v, t), Math.round(p.x), Math.round(p.y), { color: HY.gold, align: 'center', track: 1, edge: 'line' });
    if (dlCardUp(F, v, t)) { const L = dlCards(F), two = L.length > 1, m = View.toUI(T.x + (two ? -1 : 3), T.y - DL_TH - 14), cw = (w.x - m.x) / L.length;
      L.forEach((s, i) => Tips.add(Math.round(m.x + cw * i), Math.round(m.y), Math.round(cw), Math.round(w.y - m.y), F.dlHid ? 'Face Down' : 'The ' + DL_SUITS[s].name, F.dlHid ? 'He turns it over just before he throws it.' : (two ? (i ? 'The second card he throws' : 'The first card he throws') + ', with half the pot on it. ' : 'The card he throws at the end of the round. ') + 'It flies ' + DL_SUITS[s].say + '.')); Tips.add(Math.round(z.x), Math.round(z.y), Math.round(m.x - z.x), Math.round(w.y - z.y), 'The Pot: ' + F.dlPot, GLOSS.dlPot.short, 'dlPot'); }
    return r;
  };
}
function dlStripDraw(x, y, s) { const F = App.F, g = UI.g, k = s >= 24 ? 2 : 1, W = 9 * k, H = 12 * k + (k > 1 ? -2 : 4), X = x + Math.round((s - W) / 2), Y = y + Math.round((s - H) / 2); uiBox(x, y, s, s, '#12301f'); if (F.dlCard2) { uiBox(X + 3, Y - 1, W, H, DL_FACE[0]); uiBox(X + 4, Y, W - 2, H - 2, F.dlHid ? DL_BACK[2] : DL_FACE[2]); } uiBox(X, Y, W, H, DL_FACE[0]); uiBox(X + 1, Y + 1, W - 2, H - 2, F.dlHid ? DL_BACK[1] : DL_FACE[1]); if (F.dlHid) { for (let j = 2; j < H - 2; j += 2) for (let i = 2 + (j >> 1 & 1); i < W - 2; i += 2) uiBox(X + i, Y + j, 1, 1, DL_BACK[2]); return; } const S = DL_SIGN[F.dlCard]; S.rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') uiBox(X + Math.round((W - 7 * k) / 2) + i * k, Y + Math.round((H - 7 * k) / 2) + j * k, k, k, S.pal[c]); })); }

Object.assign(SOUNDS, {
  dlFlick(S, t) { S.swish(t, { dur: 0.13, f0: 1600, fp: 4600, f1: 2200, q: 1.8, gain: 0.08, peak: 0.4, pan: 0.2 }); S.burst(t, { dur: 0.014, f: 3000, q: 2, gain: 0.1 }); },
  dlLob(S, t) { S.swish(t, { dur: 0.95, f0: 700, fp: 1500, f1: 600, q: 1.4, gain: 0.05, peak: 0.45, pan: 0 }); },
  dlCurve(S, t) { S.swish(t, { dur: 0.75, f0: 900, fp: 2600, f1: 1500, q: 2.4, gain: 0.07, peak: 0.75, pan: -0.1 }); },
  dlSkip(S, t) { S.burst(t, { dur: 0.03, f: 1500, q: 2.4, gain: 0.24 }); S.burst(t + 0.015, { dur: 0.05, f: 520, q: 1.6, gain: 0.14 }); },
  dlShowS(S, t) { S.swish(t, { dur: 0.2, f0: 1200, fp: 3200, f1: 1800, q: 1.6, gain: 0.05, peak: 0.6, pan: 0.2 }); S.burst(t + 0.18, { dur: 0.02, f: 2600, q: 2.6, gain: 0.14 }); },
  dlSpringS(S, t) { for (let i = 0; i < 14; i++) S.burst(t + i * 0.024, { dur: 0.012, f: 1700 + 70 * i, q: 2.2, gain: 0.05 }); },
  dlWhip(S, t) { S.swish(t, { dur: 0.22, f0: 500, fp: 2600, f1: 900, q: 1, gain: 0.16, peak: 0.6, pan: 0 }); for (let i = 0; i < 8; i++) S.burst(t + 0.03 + i * 0.016, { dur: 0.01, f: 2600, q: 2, gain: 0.06 }); },
  dlRibHit(S, t) { for (let i = 0; i < 5; i++) S.burst(t + i * 0.012, { dur: 0.02, f: 2300 - 200 * i, q: 2, gain: 0.16 }); S.thump(t, { f0: 190, f1: 80, dur: 0.1, gain: 0.26 }); },
  dlSlap(S, t) { S.burst(t, { dur: 0.03, f: 1300, q: 1.4, gain: 0.26 }); S.burst(t + 0.01, { dur: 0.06, f: 480, q: 1.2, gain: 0.16 }); },
  dlRattle(S, t) { for (const [d, f] of [[0, 1900], [0.03, 1500], [0.05, 2200]]) S.burst(t + d, { dur: 0.016, f, q: 4, gain: 0.11 }); },
  dlToss(S, t) { S.swish(t, { dur: 0.2, f0: 300, fp: 900, f1: 400, q: 0.8, gain: 0.1, peak: 0.4, pan: 0.2 }); },
  dlDice(S, t) { S.burst(t, { dur: 0.022, f: 1250, q: 4, gain: 0.26 }); S.tone(t, 0.05, { type: 'triangle', f0: 720, f1: 520, gain: 0.08, attack: 0.001 }); },
  dlDiceHit(S, t) { S.burst(t, { dur: 0.03, f: 980, q: 2.6, gain: 0.34 }); S.thump(t, { f0: 210, f1: 80, dur: 0.12, gain: 0.34 }); },
  dlChipIn(S, t) { for (let i = 0; i < 2; i++) S.tone(t + i * 0.035, 0.05, { type: 'triangle', f0: 2400 + 300 * i, f1: 2200, gain: 0.03, attack: 0.001 }); },
  dlPour(S, t) { for (let i = 0; i < 16; i++) S.tone(t + i * 0.021, 0.05, { type: 'triangle', f0: 1900 + 90 * ((i * 7) % 11), f1: 1800, gain: 0.04, attack: 0.001 }); },
  dlPotHit(S, t) { S.thump(t, { f0: 170, f1: 44, dur: 0.28, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 1600, q: 1.2, gain: 0.26 }); for (let i = 0; i < 10; i++) S.tone(t + 0.03 + i * 0.03, 0.06, { type: 'triangle', f0: 2100 + 160 * ((i * 5) % 7), f1: 1900, gain: 0.035, attack: 0.001 }); },
});
