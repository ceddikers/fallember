'use strict';
// The optional bosses on the map (2026-12-15). The user: "He should have his own map icon once you face him once so players can
// actively choose to fight him ... for all the secret bosses, i want them to be revealed by their map icon only after facing them
// once whether you win or lose".
//
//   BEFORE   nothing is different: they are behind ordinary event stops, by their own chances.
//   AFTER    a fight with one of them, won or lost: from the next map of their act on, that act always has a stop that is theirs, with
//            its own icon and their name. They are no longer drawn at random on a map that has their stop.
//
// Walking away without a fight doesn't count. Bank.story.faced = { id: { won, lost } }. A save from before this is read from what each
// of them already remembers (secOld).
// The two as one (plan 50) keep their rule: their stop only comes up once both have been met on the run. Both can be picked now.
const SECRET = {
  painter:    { kind: 'inkmaster', acts: [2],    row: 4, name: 'INK MASTER',   col: '#e8503a', her: true },
  sable:      { kind: 'sable',     acts: [3],    row: 2, name: 'SABLE',        col: '#b08aff', her: true },
  gunman:     { kind: 'sixshot',   acts: [4],    row: 3, name: 'SIX-SHOT',     col: '#f0b040' },
  nightman:   { kind: 'shroud',    acts: [5, 6], row: 4, name: 'SHROUDED MAN', col: '#7a8ae0' },
  collector:  { kind: 'collector', acts: [6],    row: 4, name: 'COLLECTOR',    col: '#d06a4a' },
  saintnight: { kind: 'saint',     acts: [6],    row: 4, name: 'THE SAINT',    col: '#f4e2b0', her: true },
  nobody:     { kind: 'nobody',    acts: [5, 6], row: 3, name: '???',          col: '#5ad8c0' },
  twonight:   { kind: 'asone',     acts: [],     row: 0, name: 'THE TWO AS ONE', tag: 'THE TWO', col: '#ffe4b4', them: true },
};

// ---------------------------------------------------------------- who has been fought
function secOld(id) {
  const S = Bank.story, n = P => (P ? (P.won || 0) + (P.lost || 0) : 0);
  if (id === 'painter') { const P = S.painter; return !!P && ((P.beat || 0) > 0 || P.how === 'won' || P.how === 'lost'); }
  if (id === 'sable') return (S.sableBeat || 0) > 0 || !!(Bank.seen.sable && Bank.seen.sable.met);
  if (id === 'nobody') return !!S.nobody && ((S.nobody.seen || 0) > 0 || n(S.nobody) > 0);
  return n({ gunman: S.gunman, nightman: S.nightman, collector: S.collector, saintnight: S.saintMet, twonight: S.twoTogether, drumman: S.drumman, moonmaid: S.moonmaid, outrider: S.outrider, magistrate: S.magistrate, dealer: S.dealer, juggler: S.juggler, climber: S.climber, haru: S.haru, thread: S.tailor }[id]) > 0;
}
const secFaced = id => !!(SECRET[id] && typeof Bank !== 'undefined' && Bank.story && ((Bank.story.faced && Bank.story.faced[id]) || secOld(id)));
{
  const af = Run.afterFight; Run.afterFight = function (F, kind) {
    const A = this.s && this.s.roadAfter, id = A && SECRET[A.id] ? A.id : null;
    if (id) {
      const L = Bank.story.faced = Bank.story.faced || {}, first = !secFaced(id), P = L[id] || { won: 0, lost: 0 };
      P[this.wonFight(F) ? 'won' : 'lost']++; L[id] = P; Bank.save();
      if (first && id !== 'twonight' && id !== 'thread') RunUI.secSay = id;
    }
    return af.call(this, F, kind);
  };
  // (said once, on the map after the first fight with them)
  const op = RunUI.open; RunUI.open = function (mode) {
    const r = op.apply(this, arguments);
    if (mode === 'map' && this.secSay && Run.s) { const S = SECRET[this.secSay], nm = S.name === '???' ? 'He' : KITS[S.kind].name; this.msg = { text: S.say || nm + (S.name === '???' ? ' has his' : ' has ' + (S.them ? 'their' : S.her ? 'her' : 'his')) + ' own stop on the map from the next run on.', t0: App.wall }; this.secSay = null; }
    return r;
  };
}

// ---------------------------------------------------------------- their stops
// one stop each, from the act's plain fights and event stops, never two on a row while there is a choice; where both of them are due
// (the Shrouded Man and the Saint), on one road, so both can be reached. Its own dice: the rest of the map is as it was.
function secDue(s) {
  const met = s.roadMet || [];
  return Object.keys(SECRET).filter(id => SECRET[id].acts.includes(s.act) && secFaced(id) && !met.includes(id) && !(id === 'nobody' && s.nobDone) && !(id === 'nightman' && s.twoMet && s.twoMet.him));
}
function secPlace(M, s) {
  const N = Object.values(M.nodes); if (M.set) return M;          // (an act's first map is set by hand: left as it is)
  const due = secDue(s); M.secrets = due.slice(); if (!due.length) return M;
  const r = makeRng((s.seed * 3571 + (s.act || 1) * 977) >>> 0), last = mapRows(M) - 2, mid = Math.round(last / 2);
  // what a stop costs the act when it is taken: a fight nothing, then events, unknowns, spare camps, and a shop or an elite last of all
  const COST = { fight: 0, event: 0.6, unknown: 1.5, well: 3, rest: 3, smith: 4, shop: 5, elite: 5 };
  const can = N.filter(n => n.row > 0 && n.row < last && n.row !== mid && COST[n.type] != null && !(n.type === 'event' && n.event));
  const down = {}, reach = (a, b) => { if (!down[a]) { const q = [a], S = down[a] = new Set(); while (q.length) for (const c of M.edges[q.pop()] || []) if (!S.has(c)) { S.add(c); q.push(c); } } return down[a].has(b); };
  const low = (id, n) => (n.row < SECRET[id].row ? 8 : 0), easy = (id, n) => low(id, n) + COST[n.type] <= 0.6;
  let best = null;
  for (let k = 0; k < 240; k++) {
    const at = {}, used = []; let pts = r() * 0.5;
    for (const id of due) { const free = can.filter(n => !used.includes(n)), E = free.filter(n => easy(id, n)), L = E.length && r() < 0.7 ? E : free; if (!L.length) { pts -= 100; continue; } const n = L[Math.floor(r() * L.length)]; at[id] = n; used.push(n); pts -= low(id, n) + COST[n.type]; }
    for (let i = 0; i < used.length; i++) {
      const n = used[i]; if (N.some(q => q.row === n.row && !used.includes(q))) pts += 2;          // a way round them
      for (let j = i + 1; j < used.length; j++) { const q = used[j]; if (q.row === n.row) pts -= 3; else if (Math.abs(q.row - n.row) === 1 && (reach(n.id, q.id) || reach(q.id, n.id))) pts -= 1; }
    }
    const a = at.nightman, b = at.saintnight; if (a && b && !reach(a.id, b.id) && !reach(b.id, a.id)) pts -= 20;
    if (!best || pts > best.pts) best = { pts, at };
  }
  for (const id in best.at) { const n = best.at[id]; n.type = 'event'; n.road = true; n.event = id; n.secret = true; delete n.was; }
  if (best.at.nobody) delete Bank.story.nobOwe;
  return M;
}
{
  const am = actMap; actMap = function (s) { return secPlace(am(s), s); };
  // on the map with their own stop, they aren't also drawn at an ordinary one
  const rf = roadFits; roadFits = function (s, id) { if (SECRET[id] && s.map && (s.map.secrets || []).includes(id)) return false; return rf(s, id); };
  const en = Run.enter; Run.enter = function (n) { const s = this.s; if (n && n.secret) { const L = s.roadMet = s.roadMet || []; if (!L.includes(n.event)) L.push(n.event); } return en.apply(this, arguments); };
  // he needs no finding any more: nothing calls him, and he isn't at the fire
  const nc = nobCall; nobCall = function () { return secFaced('nobody') ? false : nc.apply(this, arguments); };
  const ns = RunUI.nobSeat; RunUI.nobSeat = function () { return secFaced('nobody') ? false : ns.apply(this, arguments); };
}

// what a stop is shown as: one of theirs by its own icon once they have been fought (never before)
function secLook(n, type) {
  const id = type === 'moon' ? 'twonight' : type === 'event' && SECRET[n.event] ? n.event : null;
  return id && secFaced(id) ? 'sec_' + id : type;
}
// how it has gone so far, for the stop's card
function secRecord(id) {
  const S = Bank.story, P = (S.faced && S.faced[id]) || {}, o = { sable: { won: S.sableBeat }, painter: { won: S.painter && S.painter.beat }, gunman: S.gunman, nightman: S.nightman, collector: S.collector, saintnight: S.saintMet, twonight: S.twoTogether, nobody: S.nobody, drumman: S.drumman, moonmaid: S.moonmaid, outrider: S.outrider, magistrate: S.magistrate, dealer: S.dealer, juggler: S.juggler, climber: S.climber, haru: S.haru, thread: S.tailor }[id] || {};
  const w = Math.max(P.won || 0, o.won || 0), l = Math.max(P.lost || 0, o.lost || 0), x = k => (k === 1 ? 'once' : k === 2 ? 'twice' : k + ' times');
  return w && l ? `You won ${x(w)} and lost ${x(l)}.` : w ? `You won ${x(w)}.` : l ? `You lost ${x(l)}.` : '';
}

// ---------------------------------------------------------------- their icons: 20 x 20, light from the top left
// (a wing: the shoulder at the right, the arm up and over to the left, long feathers hanging off it)
function secWing(P, ox, oy, k) {
  const at = (x, y) => [ox + x * k, oy + y * k], L = (a, b, c, w) => P.line(...at(...a), ...at(...b), c, w);
  const F = [[[6, 2], [0, 4]], [[8, 3], [0, 9]], [[10, 4], [2, 14]], [[12, 6], [6, 18]], [[14, 9], [11, 17]], [[16, 12], [15, 18]]];
  for (const [a, b] of F.slice().reverse()) { L(a, b, '#1e2656', 3.4 * k); L(a, b, '#4050ac', 2 * k); L(a, b, '#7c90ea', 1); }
  L([17, 15], [13, 6], '#5a6ac8', 3.4 * k); L([13, 6], [5, 2], '#5a6ac8', 3.2 * k); L([16, 13], [12, 5], '#c4d0ff', 1); L([12, 5], [4, 1], '#e8eeff', 1);
}
const SEC_DRAW = {
  // a wide brush, loaded with black, one red band on the handle
  painter(P) {
    P.line(2, 2, 10, 10, '#8a4a22', 3); P.line(2, 1, 10, 9, '#c88444', 1); P.line(5, 5, 7, 7, '#d83a2a', 3); P.line(9, 9, 12, 12, '#e8d8b0', 5); P.line(9, 8, 12, 11, '#fff4d8', 1);
    P.disc(14, 14, 3.6, '#2c3044'); P.disc(13, 13, 1.6, '#4e5674'); P.line(15, 15, 18, 18, '#1c2030', 3); P.px(13, 12, '#9aa6cc');
  },
  // an hourglass: time is hers
  sable(P) {
    for (const y of [1, 17]) { P.box(3, y, 14, 2, '#c8ccdc'); P.box(3, y, 14, 1, '#ffffff'); P.box(13, y + 1, 4, 1, '#70748c'); }
    for (let i = 0; i < 7; i++) { const w = [10, 10, 9, 7, 5, 3, 2][i], x = 10 - Math.ceil(w / 2); P.box(x, 3 + i, w, 1, '#3a2c66'); P.box(x, 16 - i, w, 1, '#3a2c66'); P.px(x, 3 + i, '#e8e4ff'); P.px(x, 16 - i, '#e8e4ff'); P.px(x + w - 1, 3 + i, '#8a7cc8'); P.px(x + w - 1, 16 - i, '#8a7cc8'); }
    P.box(7, 6, 6, 1, '#c8a0ff'); P.box(8, 7, 4, 1, '#a070f0'); P.box(9, 8, 2, 1, '#a070f0'); P.box(9, 9, 1, 4, '#c8a0ff'); P.box(8, 13, 4, 1, '#c8a0ff'); P.box(7, 14, 6, 1, '#a070f0'); P.box(6, 15, 8, 1, '#8050d8'); P.px(8, 13, '#f0e0ff');
  },
  // the cylinder of a revolver, one round in it
  gunman(P) {
    P.disc(9.5, 9.5, 9.2, '#7a5420'); P.disc(9.5, 9.5, 8, '#c88a34'); P.disc(8.5, 8.5, 6.6, '#e8b04c'); P.disc(9.5, 9.5, 5.6, '#c88a34');
    for (let i = 0; i < 6; i++) { const a = (i * 60 - 90) * Math.PI / 180, x = 9.5 + Math.cos(a) * 5.6, y = 9.5 + Math.sin(a) * 5.6; P.disc(x, y, 1.9, '#2a1a10'); if (!i) { P.disc(x, y, 1.6, '#ff5a3a'); P.px(Math.round(x) - 1, Math.round(y) - 1, '#ffd8b0'); } }
    P.disc(9.5, 9.5, 1.5, '#4a3014'); P.px(9, 9, '#ffe4a0'); P.line(3, 4, 5, 2, '#ffe4a0', 1);
  },
  // his one wing
  nightman(P) { secWing(P, 0, 0, 1); },
  // his bundle: three weapons out of a red sack
  collector(P) {
    P.line(4, 2, 8, 12, '#dfe6f0', 2); P.line(4, 2, 7, 9, '#ffffff', 1); P.line(10, 1, 10, 12, '#8a5a2a', 1); P.box(8, 1, 5, 4, '#b8c0d0'); P.px(8, 1, '#ffffff'); P.box(8, 2, 1, 2, '#ffffff'); P.px(10, 0, '#e8ecf4');
    P.line(16, 2, 12, 12, '#8a5a2a', 2); P.line(16, 1, 18, 4, '#f0a030', 2); P.px(16, 1, '#ffe4a0');
    P.disc(9.5, 14, 5.4, '#a02a2a'); P.disc(8, 13, 3.4, '#cc463a'); P.px(6, 12, '#f0907a'); P.box(4, 10, 12, 2, '#e8b040'); P.box(4, 10, 8, 1, '#ffe090'); P.box(9, 14, 2, 3, '#e8b040');
  },
  // the moon she fights with: a thin blade of a crescent
  saintnight(P) {
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const a = Math.hypot(x - 9.5, y - 9.5), b = Math.hypot(x - 13.2, y - 7); if (a <= 9.3 && b > 7.4) P.px(x, y, a > 8.2 && x + y < 22 ? '#ffffff' : b < 8.4 ? '#c89a5a' : a > 7.4 ? '#fff0c8' : '#f0d498'); }
    P.px(13, 7, '#ffffff'); P.px(12, 7, '#ffe8b0'); P.px(14, 7, '#ffe8b0'); P.px(13, 6, '#ffe8b0'); P.px(13, 8, '#ffe8b0');
  },
  // his sword, still wrapped
  nobody(P) {
    P.line(7, 12, 16, 3, '#8a7a62', 5); P.line(6.6, 11.4, 15.4, 2.6, '#d0c0a0', 3); P.line(6, 11, 15, 2, '#fff4dc', 1); P.px(18, 1, '#d0c0a0'); P.px(17, 1, '#fff4dc');
    for (const [x, y] of [[8, 8], [11, 5], [14, 2]]) P.line(x, y, x + 4, y + 4, '#5a4c3c', 1);
    P.line(5, 14, 1, 18, '#3a4258', 3); P.line(4, 14, 1, 17, '#6a7694', 1); P.line(3, 9, 10, 16, '#2c3246', 2); P.line(3, 9, 9, 15, '#39e0c0', 1); P.px(3, 9, '#d0fff4'); P.px(4, 10, '#a8f4e4');
    P.line(11, 15, 14, 17, '#e0d0b0', 1); P.line(14, 17, 13, 19, '#b8a888', 1);
  },
  // her moon, whole, with his wing across it
  twonight(P) {
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const a = Math.hypot(x - 10.5, y - 9.5); if (a <= 9 && a > 6.4 && !(x < 11 && y > 5)) P.px(x, y, a > 8 && x + y < 19 ? '#ffffff' : a > 7.4 ? '#fff0c8' : '#d8a868'); }
    secWing(P, 0, 3, 0.8);
  },
};
const secIcon = (id, grey) => mapPic('sec_' + id, SEC_DRAW[id], grey);          // (js/runmap.js: drawn as every other stop's icon is)
if (typeof SECRET_JOIN !== 'undefined') for (const f of SECRET_JOIN) f();          // (the Storm Drummer, the Moon Reaper: told in their own files, which load before this one)
for (const id in SECRET) { const S = SECRET[id]; RUN_STOP['sec_' + id] = { k: S.name, say: '', col: S.col, pic: id, tag: S.tag }; }
// (until both of them together have been fought, the moon says nothing about who is under it)
RUN_STOP.moon.say = "This stop wasn't on the map before.";
