'use strict';
// TRADE, drawn (the rule: js/foes/trade-moves.js). The key and its two short lists, what changes hands between two friends, and the handshake: somebody over there
// puts a hand out, both hands come in, and whoever is quicker gets the better of it. Here too: the sounds and the sister's lesson.

const trPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const TR_HAND = ['..........kkkk..............', '.........kaaabk.............', '........kaaabk..............', '.......kaaabk...............', 'kkkkkkkkaaabkkkkkkkkkkkk....', 'cddkhaaaaaaaaaaaaaaaaaabk...', 'cddkhaaaaaaaaabkkkkkkkkk....', 'cddkaaaaaaaaaaaaaaaaaaaabk..', 'cedkaaaaaaaaaabkkkkkkkkkkk..', 'cddkaaaaaaaaaaaaaaaaaaaaabk.', 'cedkbaaaaaaaaabkkkkkkkkkkk..', 'cddkbbaaaaaaaaaaaaaaaaabbk..', 'cddkbbbaaaaaaabkkkkkkkkk....', 'cddkbbbbaaaaaaaaaaaaabbk....', 'kkkkkbbbbbbbbbkkkkkkkkk.....', '....kkkkkkkkkk..............'];
const TR_FIST = ['.........kkkkk..............', '........khaaabkk............', '.......khaaaaaabk...........', 'kkkkkkkaaaaaaaaabk..........', 'cddkhaaaaabkkkkkkbk.........', 'cddkhaaaaaaaaaaaabkk........', 'cddkaaaaaaabkkkkkkbk........', 'cedkaaaaaaaaaaaaabbk........', 'cddkaaaaaaabkkkkkkbk........', 'cedkbaaaaaaaaaaaabbk........', 'cddkbbaaaaabkkkkkkk.........', 'cddkbbbaaaaaaaabbk..........', 'cddkkbbbbbbbbbkkk...........', 'kkkk.kkkkkkkkk..............'];
// (the party's: a dark red cuff; theirs: a patched blue one)
const TR_PAL = { hero: { k: '#241018', h: '#fff4e4', a: '#ffd8b8', b: '#d89a7c', c: '#7c2430', d: '#b83a44', e: '#ffd878' }, enemy: { k: '#141a30', h: '#f4e4d0', a: '#d8b08c', b: '#9c7058', c: '#28405c', d: '#4a7088', e: '#d8c088' } };
const trArt = (() => { const C = {}; return (q, rows, side, x, y, flip) => { const key = side + (rows === TR_FIST ? 'f' : 'o') + (flip ? 'm' : ''); let c = C[key]; if (!c) { const W = rows[0].length, P = TR_PAL[side]; c = C[key] = document.createElement('canvas'); c.width = W; c.height = rows.length; const g = c.getContext('2d'); rows.forEach((r, j) => { for (let i = 0; i < W; i++) if (P[r[i]]) { g.fillStyle = P[r[i]]; g.fillRect(flip ? W - 1 - i : i, j, 1, 1); } }); } q.drawImage(c, Math.round(x), Math.round(y)); }; })();
const TR_ICON = {
  turn: { pal: { k: '#241018', a: '#ffe08c', b: '#c88a38', c: '#8c4c28', w: '#fff8e0' }, rows: ['kkkkkkkkk', 'kabbbbbck', '.kwaaack.', '..kaack..', '...kak...', '..kwack..', '.kwaaack.', 'kabbbbbck', 'kkkkkkkkk'] },
  fx: { pal: { k: '#1c1030', a: '#d8a0ff', b: '#9058d0', c: '#5c2c94', w: '#f8ecff' }, rows: ['....k....', '...kak...', '...kak...', '..kaabk..', '.kawabbk.', '.kwaabbk.', '.kaabbck.', '..kbbck..', '...kkk...'] },
  focus: { pal: { k: '#2c0c0c', a: '#ffe08c', b: '#ff8a34', c: '#d8402c', w: '#fff8e0' }, rows: ['....k....', '...kck...', '..kcbk...', '..kbbckk.', '.kcbabck.', '.kbaabbk.', '.kbwaabk.', '..kbabk..', '...kkk...'] },
};
const trTok = (() => { const C = {}; return (q, id, x, y, n = 2) => { const A = (TR_THINGS[id] && TR_THINGS[id].icon) || TR_ICON[id] || TR_ICON.fx; let c = C[id]; if (!c) { c = C[id] = document.createElement('canvas'); c.width = A.rows[0].length; c.height = A.rows.length; const g = c.getContext('2d'); A.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (A.pal[r[i]]) { g.fillStyle = A.pal[r[i]]; g.fillRect(i, j, 1, 1); } }); } q.drawImage(c, Math.round(x - c.width * n / 2), Math.round(y - c.height * n / 2), c.width * n, c.height * n); }; })();

// two things change hands: each goes in its own arc, a tail of its own colour behind it, and drops into the other's hands
function trCross(q, S, t) {
  const s = (t - S.t0) / 0.62, [A, B] = S.p, col = { turn: '#ffe08c', fx: '#c088ff', focus: '#ff9a4a' }[S.id] || '#ffe08c';
  for (const [f, g, up, on] of [[A, B, 1, S.a], [B, A, -1, S.b]]) {
    if (!on || s > 1.25) continue; const at = u => { const k = smooth(clamp(u, 0, 1)); return [lerp(f[0], g[0], k) + up * 10 * Math.sin(k * Math.PI) * (Math.abs(f[1] - g[1]) > 20 ? 2 : 0.6), lerp(f[1], g[1], k) - 26 - (up > 0 ? 34 : 14) * Math.sin(k * Math.PI)]; };
    for (let i = 9; i > 0; i--) { const u = s - i * 0.028; if (u <= 0 || u >= 1) continue; const [x, y] = at(u); trPx(q, x - 1, y - 1, i > 6 ? '#5c3a4c' : col, i > 5 ? 1 : 2, i > 5 ? 1 : 2); }
    if (s > 0 && s < 1) { const [x, y] = at(s); trTok(q, S.id, x, y); }
    if (s >= 1) { const d = (s - 1) / 0.25; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = 5 + 13 * d; trPx(q, g[0] + Math.cos(a) * r, g[1] - 26 + Math.sin(a) * r, i % 2 ? '#ffffff' : col, 2, 2); } }
  }
}
// the handshake. s: seconds since the hand came out; at: when they meet
function trHands(q, S, t) {
  const s = t - S.t0, L = S.at - S.t0, X = Math.round((S.by.x + S.to.x) / 2), Y = FIGHT_Y - 74, d = t - (S.done || 1e9); if (s < 0) return;
  // the paper it's written on, held up behind the hands
  const inn = 1 - Math.pow(1 - clamp(s / 0.34, 0, 1), 3), close = clamp((t - (S.at - 0.34)) / 0.34, 0, 1), wave = 3 * Math.sin(s * 5), gap = d >= 0 ? 0 : lerp(lerp(150, 34 + wave, inn), 0, close * close), out = d > 0.62 ? clamp((d - 0.62) / 0.34, 0, 1) : 0;
  const shake = d >= 0 && d < 0.55 ? Math.round(5 * Math.sin(d * 34) * (1 - d / 0.55)) : 0, clean = S.g === 'clean', miss = S.g === 'miss', off = 190 * out * out;
  if (d >= 0 && S.g === 'good') { const e = clamp(d / 0.5, 0, 1), k = e * e; trArt(q, TR_HAND, 'hero', X - 30 - 120 * k, Y - 8 + 10 * e, false); trArt(q, TR_HAND, 'enemy', X + 2 + 120 * k, Y - 8 + 10 * e, true); return; }          // (no deal: both hands go back)
  if (d >= 0) {
    // it's shaken on: whoever got the better of it has their hand on top
    const a = () => trArt(q, TR_FIST, 'hero', X - 16 - off, Y - 7 + shake, false), b = () => trArt(q, TR_FIST, 'enemy', X - 12 + off, Y - 7 + shake, true); if (clean) { b(); a(); } else { a(); b(); }
    if (d < 0.3) for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + 0.2, r = 14 + 60 * d, l = Math.round(8 * (1 - d / 0.3)); for (let j = 0; j < l; j++) trPx(q, X + Math.cos(an) * (r + j), Y + Math.sin(an) * (r + j) * 0.8, clean ? (i % 2 ? '#ffffff' : '#ffe08c') : miss ? (i % 2 ? '#ff8a6e' : '#8c2440') : '#c8d4e8', 2, 2); }
  } else { trArt(q, TR_HAND, 'enemy', X + 1 + gap, Y - 8 + Math.round(Math.sin(s * 5) * 1.5), true); const me = clamp((s - 0.3) / 0.4, 0, 1); if (me > 0) trArt(q, TR_HAND, 'hero', X - 29 - lerp(150, gap, 1 - Math.pow(1 - me, 3)), Y - 8, false); }
}
{
  for (const k of ['hero', 'mage', 'duelist', 'archer', 'healer']) { const A = typeof ART !== 'undefined' && KITS[k] && ART[KITS[k].art]; if (A && !A.poses.trReach) A.poses.trReach = A.poses.ready || A.poses[A.rest]; }
  const on0 = View.on, po0 = View.poseOf, sp0 = View.spotOf, co0 = View.contactAt;
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, F = V.F, T = e.t; if (!trOn(F)) return r; const P = V.props || (V.props = []);
    if (e.type === 'trSwap') {
      const a = e.a, b = e.b, hop = e.what; F.trH = { t0: T, u: [a, b] }; const S = { t0: T + 0.08, id: e.what, p: [[a.x, a.y], [b.x, b.y]], a: e.what !== 'fx' || (e.go || []).length, b: e.what !== 'fx' || (e.come || []).length };
      P.push({ F, t0: T, t1: T + 1.0, y: () => 1e6, draw: (q, t) => trCross(q, S, t) }); Sfx.play('trToss'); Sfx.play('trCatch', 0.68); const W = { turn: 'SWAPPED PLACES', fx: 'SWAPPED EFFECTS', focus: 'SWAPPED FOCUS' }[hop] || (TR_THINGS[hop] && TR_THINGS[hop].done) || 'SWAPPED';
      if (!e.quiet) V.num(b, null, 0, W, 'haste', T + 0.7);
    }
    if (e.type === 'trOffer') { const D = e.deal, S = F.trS = { t0: T, at: e.at, by: D.by, to: D.to, D, done: 0, g: null }; P.push({ F, t0: T, t1: e.at + 2.2, y: () => 1e6, draw: (q, t) => trHands(q, S, t) }); Sfx.play('trOffer'); }
    if (e.type === 'trDone') {
      const S = F.trS, D = e.deal; if (S) { S.done = T; S.g = e.grade; } Sfx.play(e.grade === 'good' ? 'trOff' : 'trClap'); if (e.grade !== 'good') V.shake = { t0: T, amp: e.grade === 'clean' ? 2 : 3 };
      const w = e.grade === 'clean' ? (D.what === 'turn' ? 'YOU GO SOONER' : trGood(D.to).length ? 'YOU GET THE GOOD PART' : '+2 FOCUS') : e.grade === 'good' ? 'NO DEAL' : D.what === 'turn' ? 'THEY GO SOONER' : D.what === 'focus' ? 'YOU GOT A FISH' : 'YOU GOT ' + TR_NAME[D.give]; V.num(D.to, null, 0, w, e.grade === 'clean' ? 'haste' : e.grade === 'good' ? 'slow' : 'bad', T + 0.2);
    }
    return r;
  };
  // a small hop as they swap
  View.poseOf = function (v, t) { const r = po0.call(this, v, t), H = this.F && this.F.trH; if (H && H.u.includes(v.u) && v.u.side === 'hero' && !this.actOf(v, t)) { const s = t - H.t0; if (s > 0 && s < 0.3) r.dy = (r.dy || 0) - Math.round(7 * Math.sin(s / 0.3 * Math.PI)); } return r; };
  // everyone stays in the picture for a handshake, and the ring closes round the hands
  View.spotOf = function (a) { return a && a.trDeal ? null : sp0.apply(this, arguments); };
  View.contactAt = function (a) { const c = co0.apply(this, arguments), D = a && a.trDeal; return D && !a.blows[0].grade ? { x: Math.round((D.by.x + D.to.x) / 2), y: FIGHT_Y - 74 } : c; };
}

// what they're asking for, over the hands
if (typeof drawStrip === 'function') { const ds0 = drawStrip; drawStrip = function (t) { const r = ds0.apply(this, arguments), F = App.F, S = F && F.trS; if (S && !F.over && F.t > S.t0 + 0.1 && (!S.done || F.t < S.done + 0.1)) { const p = View.toUI((S.by.x + S.to.x) / 2, FIGHT_Y - 74), w = '"' + S.D.words + '?"', k = uiEase(F.t - S.t0 - 0.1, 0.2), y = Math.max(58, p.y - 46); UI.g.save(); UI.g.globalAlpha = k; const tw = uiTextW(w); uiBox(p.x - tw / 2 - 8, y - 9, tw + 16, 13, '#0a0607'); uiBox(p.x - tw / 2 - 8, y + 4, tw + 16, 1, HY.hot[3]); uiText(w, p.x, y + 1, { color: '#fff3d6', edge: 'line', align: 'center' }); UI.g.restore(); } return r; }; }

// ---------------------------------------------------------------- the key and the lists
const trMenu = () => {
  const M = Menu, key = code => code === 'KeyC' || (App.padUsed && code === 'KeyA');
  const nth = (F, u) => { const L = F.forecast ? F.forecast(8) : [], i = L.indexOf(u); return i > 0 ? 'GOES ' + ['', '2ND', '3RD', '4TH', '5TH', '6TH', '7TH', '8TH'][i] : 'LATER'; };
  const who = (F, what) => { const u = F.turn, L = trWho(F, u, what); a5List(L.map(h => ({ label: h.name, note: what === 'turn' ? nth(F, h) : what === 'focus' ? h.focus + ' FOCUS' : what === 'fx' ? (trBad(h).map(k => TR_NAME[k]).join(', ') || 'NOTHING BAD') : TR_THINGS[what].note ? TR_THINGS[what].note(F, h) : '',
    hint: what === 'turn' ? h.name + ' goes now, and ' + u.name + ' goes when ' + h.name + ' would have' : what === 'focus' ? u.name + ' gets ' + h.focus + ' Focus, ' + h.name + ' gets ' + u.focus : what === 'fx' ? u.name + ' gets ' + (trBad(h).map(k => TR_NAME[k].toLowerCase()).join(', ') || 'nothing bad') + ', ' + h.name + ' gets ' + (trBad(u).map(k => TR_NAME[k].toLowerCase()).join(', ') || 'nothing bad') : TR_THINGS[what].name,
    go: () => { trDo(F, what, h); if (F.phase !== 'menu') Menu.mode = null; } })), { from: () => open(F) }); };
  const open = F => { const u = F.turn, row = (id, label, hint, why) => { const L = trWho(F, u, id); return { label, hint, why, ok: L.length > 0, go: () => { who(F, id); return null; } }; };
    a5List([row('turn', 'Turn places', 'Swap places in the turn order with a friend. They go now', u.trStuck ? u.name + ' is stuck in place' : 'Nobody can swap places right now'), row('fx', 'Bad effects', 'Swap every bad effect with a friend', 'Neither of them has anything bad'), row('focus', 'Focus', 'Swap Focus with a friend', 'They all have the same Focus')].concat(Object.keys(TR_THINGS).filter(k => trWho(F, u, k).length).map(k => row(k, TR_THINGS[k].name, TR_THINGS[k].hint || TR_THINGS[k].name, '')))); };
  M.trOpen = open; const kk = M.key; M.key = function (code) { if (this.mode === 'main' && key(code) && trCan(App.F, App.F.turn)) { open(App.F); return true; } return kk.call(this, code); };
  const cl = M.click; M.click = function (x, y, b) { const R = this.trR; if (this.mode === 'main' && b === 0 && R && x >= R[0] && x < R[0] + R[2] && y >= R[1] && y < R[1] + R[3] && trCan(App.F, App.F.turn)) { open(App.F); return; } return cl.call(this, x, y, b); };
  const dr = M.draw; M.draw = function (t) {
    const r = dr.call(this, t), F = App.F; this.trR = null; if (this.mode !== 'main' || !trCan(F, F && F.turn)) return r; const x = 446, y = 18;
    cueKey(x, y, 13, { letter: App.padUsed ? (typeof PAD_NAME !== 'undefined' ? PAD_NAME.KeyA : 'LT') : 'C', next: true }); uiText('TRADE', x + 12, y + 4, { color: HY.gold, edge: 'line' }); this.trR = [x - 10, y - 8, 54, 18]; Tips.add(...this.trR, 'TRADE', 'Once a round, swap turn places, bad effects or Focus with a friend. It doesn\'t use the turn up.'); return r;
  };
};
if (typeof Menu !== 'undefined') trMenu(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') trMenu(); });
if (typeof COACH !== 'undefined') {
  COACH.trade = { who: 'sister', face: 'calm', title: 'TRADE', pages: [
    'Nobody here has any money. They swap. So we can too. Press C, once a round, on anybody\'s turn.',
    'You can swap places in the turn order, or your bad effects, or your Focus. It\'s free. Simon has already tried to swap a hat.',
    'They\'ll try it on you as well. If somebody puts a hand out, press as the hands meet. Clean, and you get the good half.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('trade');
  const up0 = Coach.update; Coach.update = function (F) { const r = up0.call(this, F); if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && Menu.mode === 'main' && App.runKind && App.runKind !== 'lesson' && trCan(F, F.turn)) this.tryF(F, 'trade'); return r; };
}
Object.assign(SOUNDS, {
  trToss(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 900, f1: 2200, q: 2, gain: 0.12, attack: 0.03 }); S.noise(t + 0.12, 0.3, { filter: 'bandpass', f0: 1600, f1: 700, q: 2, gain: 0.08, attack: 0.05 }); },
  trCatch(S, t) { S.burst(t, { dur: 0.02, f: 1500, q: 2, gain: 0.16 }); S.thump(t, { f0: 260, f1: 140, dur: 0.07, gain: 0.2 }); for (const [i, f] of [784, 988, 1175].entries()) S.ring(t + 0.03 + i * 0.05, { f, dur: 0.4, gain: 0.05, parts: [1, 2, 3] }); },
  trOffer(S, t) { S.burst(t, { dur: 0.02, f: 2400, q: 6, gain: 0.12 }); S.ring(t + 0.01, { f: 2093, dur: 0.4, gain: 0.05, parts: [1, 1.5, 2.7] }); S.burst(t + 0.16, { dur: 0.02, f: 2600, q: 6, gain: 0.1 }); S.noise(t + 0.2, 0.3, { filter: 'bandpass', f0: 1200, f1: 1700, q: 2, gain: 0.07, attack: 0.05 }); },
  trClap(S, t) { S.burst(t, { dur: 0.03, f: 1300, q: 1.2, gain: 0.34 }); S.burst(t + 0.012, { dur: 0.05, f: 700, q: 1, gain: 0.26 }); S.thump(t, { f0: 210, f1: 110, dur: 0.09, gain: 0.3 }); for (let i = 1; i < 4; i++) S.thump(t + i * 0.13, { f0: 170, f1: 110, dur: 0.05, gain: 0.12 }); },
  trOff(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 1500, f1: 800, q: 2, gain: 0.1, attack: 0.02 }); },
});
