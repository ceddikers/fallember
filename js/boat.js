'use strict';
// THE BOAT (docs/plan/76-area-5.md, section 3.1; 2026-12-24). It's theirs: the player names it, picks a part for it three times, and in act 1 every fight is on its deck.
//   Boat.name()            what it's called (kept for good in Bank.story.boat, like Ash's name); Boat.ask(then) is the name box
//   Boat.has('bell')       on this run (Run.s.boat = { parts: [...], asked: {...}, sunk })
//   Boat.pic(o)            the whole boat from the side, as one picture: for the choosing, and for every scene that sees it from outside (js/area5-story.js)
//   Boat.pick(key, then)   the screen where one of two parts is picked
// What the parts do in a fight is in the middle of the file; what they look like on the deck is at the end (they stand on the field called opensea).
// To try it: tools/film.html?fight=a5Lean&boat=bell,redsail,patch (any of the ids of BOAT_PARTS).

const BOAT_PARTS = {
  bell:       { name: 'Brass Bell', text: 'At the start of each fight, delay the first enemy by 60% of a turn.', says: ['duelist', 'May I? Just once. All right, twice.'] },
  redsail:    { name: 'Red Sail', text: 'The party deals 8% more damage. Add 10% more when fighting downhill.', says: ['sister', 'Red. Obviously red. Why is anybody still talking?'] },
  patch:      { name: 'Vegetable Patch', text: 'Everyone recovers 6% of max HP after each fight.', says: ['archer', 'Somebody planted cabbages in a bathtub. I like this person.'] },
  anchor:     { name: 'Second Anchor', text: "Once per fight, stop the first push that would delay an ally by 20% of a turn or more.", says: ['healer', 'I like a heavy anchor. I can sleep.'] },
  stove:      { name: 'Good Stove', text: 'Healing items restore 50% more HP in combat.', says: ['mage', 'This one has an oven! I can make the bread with the bits in.'] },
  basket:     { name: "Look-out's Basket", text: 'Reveal every Unknown stop on the map.', says: ['rival', "Fine. I'll sit in the basket."] },
  figurehead: { name: 'Figurehead', text: "Each ally charges their first ultimate of the act twice as fast.", says: ['duelist', 'She looks at me as if I owe her money. I adore her.'] },
  ring:       { name: 'Rubber Ring', text: 'Once a run, someone who would be knocked out gets back up with 30% HP.', says: ['hero', "It's shaped like a duck."] },
  lantern:    { name: 'Spare Lantern', text: 'Everyone starts each fight with 1 more Focus.', says: ['archer', 'Two lamps. Now I can read the chart and see where I\'m going.'] },
};
const BOAT_IDS = Object.keys(BOAT_PARTS), BOAT_DEFAULT = 'Cabbage', BOAT_MAX = 10;

const Boat = {
  S() { const s = Run.s; return s ? s.boat || (s.boat = { parts: [], asked: {} }) : { parts: [], asked: {} }; },
  parts() { if (typeof window !== 'undefined' && window.BOAT_TEST) return window.BOAT_TEST; return Run.s && Run.s.boat ? Run.s.boat.parts : []; },
  has(id) { return this.parts().includes(id); },
  name() { const b = typeof Bank !== 'undefined' && Bank.story && Bank.story.boat; return (b && typeof b.n === 'string' && b.n) || BOAT_DEFAULT; },
  named() { return !!(Bank.story && Bank.story.boat && Bank.story.boat.n); },
  // what is painted on her board: nothing before the name box has been up (left with Escape, she goes by the default)
  painted() { const b = Run.s && Run.s.boat; return this.named() || (b && b.asked && b.asked.name) ? this.name() : ''; },
  ask(then) { Naming.ask(then, () => { this.S().asked.name = true; then(); }, { title: 'WHAT IS SHE CALLED?', value: this.name(), max: BOAT_MAX, dflt: BOAT_DEFAULT, set: n => { Bank.story.boat = { n }; }, pic: (g, x, y) => { const B = Boat.pic({ set: 1 }); g.drawImage(B.c, 40, 18, 150, 128, x - 22, y - 14, 98, 84); } }); },
  // two parts not on it yet, the same two whenever this run is asked again
  offer(key) { const s = Run.s, r = makeRng((s.seed * 7919 + key.length * 131 + key.charCodeAt(0)) >>> 0), L = BOAT_IDS.filter(id => !this.has(id)), out = []; while (out.length < 2 && L.length) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); return out; },
  pick(key, then) {
    const B = this.S(), L = this.offer(key); if (B.asked[key] || !L.length) return then(); B.asked[key] = true;
    const W = { first: ['The shed behind the harbour is full of things people took off other boats.', 'There is room for one of these. Which?'], mid: ['A crate has been following the boat since noon. There are two good things in it.', 'There is room for one. Which?'], raft: ['Somebody at the market has two things for a boat, and wants a song for one of them.', 'Simon sings. Which?'] }[key];
    this.screen({ title: key === 'raft' ? 'SOMETHING FOR THE BOAT' : 'A PART FOR THE BOAT', lines: W, ids: L, go: id => { B.parts.push(id); if (id === 'basket' && typeof RE !== 'undefined') Boat.look(); Sfx.play('smith'); then(); } });
  },
  // act 3: the boat is on the rocks; one part comes up the beach, the rest are gone
  keep(then) {
    const B = this.S(); if (B.sunk) return then(); B.sunk = true; const L = B.parts.slice(); if (!L.length) return then();
    const go = id => { B.lost = L.filter(q => q !== id); B.parts = [id]; Sfx.play('hvCreak'); then(); };
    this.screen({ title: 'ONE THING', lines: ['The boat is breaking up. There is time to carry one thing up the beach.', 'Which one comes with you?'], ids: L, wreck: true, go });
  },
  screen(o) {
    const ev = { title: o.title, start: true, boat: o, lines: o.lines, choices: o.ids.map(id => ({ label: BOAT_PARTS[id].name, sub: BOAT_PARTS[id].text, tall: true, act: () => { if (ev.done) return; ev.done = true; o.go(id); } })),
      draw(g, open) {
        const B = o.ids[clamp(RunUI.sel, 0, o.ids.length - 1)], own = o.wreck ? [B] : Boat.parts().concat([B]), w = UIA.now(), P = Boat.pic({ set: o.wreck ? 0 : 1, parts: own, hot: Math.floor(w * 2.2) % 2 ? B : null, wreck: o.wreck }), k = uiEase(open - 0.2, 0.35), bob = o.wreck ? 0 : Math.round(2 * Math.sin(w * 1.1));
        const x = Math.round(UW - 236 + (1 - k) * 20), y = 128; g.save(); g.globalAlpha *= k; g.drawImage(P.c, x, y + bob); for (let i = 0; i < 26; i++) { const r = hash2(i, 1, 5301), X = x + 8 + r * 208, Y = y + 164 + Math.floor(hash2(i, 2, 5301) * 14), L = 6 + Math.round(12 * hash2(i, 3, 5301) + 4 * Math.sin(w * 1.4 + i)); uiBox(X, Y, L, 1, i % 4 ? '#2c6c88' : '#8ad8d8'); } g.restore();
        const voice = BOAT_PARTS[B].says;
        const s = !voice || ['sister','rival','hero'].includes(voice[0]) || Run.s?.party?.some(p=>p.kind===voice[0]) ? voice : ({
          bell:['sister',"How loud do you think it is?"],
          patch:['hero',"How did they get the bathtub up here?"],
          anchor:['rival',"I could lift that. With a bit of help."],
          stove:['sister',"I want the first loaf. Both ends."],
          figurehead:['hero',"She's got my nose."],
          lantern:['sister',"One for the chart and one for my book."],
        })[B];
        if (!o.wreck && s) { const nm = s[0] === 'sister' ? 'HIS SISTER' : s[0] === 'rival' ? 'THE RIVAL' : KITS[s[0]].name.toUpperCase(); uiText(nm, x + 6, 104, { color: HY.gold, edge: 'line' }); uiWrap('"' + s[1] + '"', x + 6, 116, 222, { color: HY.body, edge: 'line' }, 11); }
      } };
    App.screen = 'run'; RunUI.event = ev; RunUI.open('event');
  },
  // the Look-out's Basket: every Unknown stop turned over, on this map and the ones after it
  look() { const s = Run.s; if (!s || !s.map || !this.has('basket')) return; for (const n of Object.values(s.map.nodes)) if (n.type === 'unknown') Run.reveal(n); },
};

if (typeof location !== 'undefined') { const q = /[?&]boat=([a-z,]+)/.exec(location.search || ''); if (q) window.BOAT_TEST = q[1].split(',').filter(id => BOAT_PARTS[id]); }

// ---------------------------------------------------------------- what the parts do
{
  const on = () => Boat.parts(), has = (F, id) => !!(F && F.boat && F.boat.includes(id)), S = () => (Run.s ? Boat.S() : {}), say = (F, part, unit, o) => fightEmit(F, 'boatPart', Object.assign({ part, unit }, o));
  const mk0 = makeFight; makeFight = function (def, o) {
    const F = mk0.apply(this, arguments), P = on(); if (!P.length || (typeof SisStep !== 'undefined' && SisStep.on && def && def.enemies && def.enemies[0] && def.enemies[0].kind === 'sister')) return F; F.boat = P.slice();
    if (has(F, 'redsail')) F.mods.lnSail = (F.mods.lnSail || 0) + 0.1;
    if (has(F, 'lantern')) for (const h of F.units.concat(F.bench || [])) if (h.side === 'hero' && !h.down) fightGain(h, 1);
    if (has(F, 'bell')) { const E = F.living('enemy').filter(e => !e.passive && !e.off).sort((a, b) => a.next - b.next)[0]; if (E) { E.next += 60 / E.spd; F.bellRung = E; say(F, 'bell', E); } }
    return F;
  };
  const tb0 = twBoost; twBoost = function (F, a, b, beat) { const k = tb0.apply(this, arguments); return has(F, 'redsail') && a.actor.side === 'hero' && !beat ? k * 1.08 : k; };
  const fp0 = fightPush; fightPush = function (F, u, p, kind = 'push') { if (has(F, 'anchor') && !F.boatHeld && u.side === 'hero' && kind === 'push' && p >= 0.2) { F.boatHeld = true; say(F, 'anchor', u); return { unit: u, kind, n: 0, less: true, capped: false }; } return fp0.call(this, F, u, p, kind); };
  const it0 = fightItem; fightItem = function (F, a) { const I = POUCH[a.item]; if (!has(F, 'stove') || !I || !I.heal) return it0.apply(this, arguments); const h = I.heal; I.heal = h * 1.5; try { return it0.apply(this, arguments); } finally { I.heal = h; } };
  const once = u => { const B = S(), k = (Run.s ? Run.s.act : 0) + u.kind; return !(B.ult && B.ult[k]); }, spent = (F, u) => { if (!has(F, 'figurehead') || !Run.s) return; const B = S(); (B.ult = B.ult || {})[Run.s.act + u.kind] = 1; };
  const od0 = fightOd; fightOd = function (F, u, mode, n, count) { return od0.call(this, F, u, mode, has(F, 'figurehead') && u.side === 'hero' && once(u) ? n * 2 : n, count); };
  const oa0 = fightOdAny; fightOdAny = function (F, u, n) { return oa0.call(this, F, u, has(F, 'figurehead') && u.side === 'hero' && once(u) ? n * 2 : n); };
  const fs0 = fightStart; fightStart = function (F, u, id) { const r = fs0.apply(this, arguments), a = F.act; if (a && u && u.side === 'hero' && a.move && MOVES[id] && (MOVES[id].ult || MOVES[id].od || (KITS[u.kind] && [].concat(KITS[u.kind].ult || []).includes(id)))) spent(F, u); return r; };
  // the rubber ring: once a run
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    const w = u.ward ? u.ward.n : 0; if (!(has(F, 'ring') && u.side === 'hero' && u.hp > 0 && dmg >= u.hp + w && !F.ringUsed && !S().ring && !F.a5Hold)) return fh0.apply(this, arguments);
    F.ringUsed = true; S().ring = true; const r = fh0.call(this, F, u, Math.max(0, u.hp + w - 1)); u.hp = Math.max(u.hp, Math.round(u.hpMax * 0.3)); u.down = false; say(F, 'ring', u, { n: u.hp }); return r;
  };
}
if (typeof Run !== 'undefined' && Run.afterFight) {
  const af0 = Run.afterFight; Run.afterFight = function (F) { const s = this.s; if (F.over === 'won' && Boat.has('patch') && s && !s.duel) { for (const u of F.units.concat(F.bench || [])) if (u.side === 'hero' && !u.down && u.hp > 0) u.hp = Math.min(u.hpMax, u.hp + Math.ceil(u.hpMax * 0.06)); } return af0.apply(this, arguments); };
  // the basket looks ahead whenever there's a new map
  const op0 = RunUI.open; RunUI.open = function (m) { if (m === 'map' && Run.s) Boat.look(); return op0.apply(this, arguments); };
}

// ================================================================ what it looks like (the pages only)
if (typeof a5Mass === 'function' && typeof document !== 'undefined') {
  const WOOD = a5R(['#1a0f10', '#3a2018', '#6a3c24', '#9a6236', '#c88a50', '#f0bc7c']), DARK = a5R(['#0c0a12', '#1e1820', '#3a2a28', '#5c4034', '#84604a']), PAINT = a5R(['#07202c', '#0e3a48', '#1a5e6a', '#2e8a90', '#64c0b8', '#b4f0e0']), CREAMR = a5R(['#6a5a48', '#a8906c', '#dcc89c', '#f6eccc', '#fffaf0']), REDR = a5R(['#2e0810', '#6a1420', '#a82a2c', '#d84c3c', '#f08a68', '#ffc8a8']), CLOTHR = a5R(['#4a4458', '#7e748a', '#b8aab4', '#e2d6d2', '#f8f2e8', '#ffffff']);
  const BRASSR = a5R(['#3a2208', '#7a4e14', '#b8842a', '#e8b84c', '#ffe08c', '#fff8d8']), IRONR = a5R(['#0a0e18', '#1c2434', '#36445a', '#5a6c84', '#90a4b8']), LEAF = a5R(['#0e2414', '#1e4a24', '#3a7a34', '#6aae4c', '#a8dc7c']), YEL = a5R(['#6a4408', '#b8820c', '#f0bc20', '#ffe25c', '#fff6b4']), ROPER = a5R(['#2a1c10', '#5a4228', '#927044', '#c4a068', '#ecd09c']), SKIN = a5R(['#5a3428', '#9a6248', '#d8a07c', '#f4ccaa', '#ffe8d4']);
  const HP = '#05040c', cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // paint f into its own canvas, outlined; [canvas, where (0, 0) is]
  const cut = (x0, y0, x1, y1, f, lamp) => { prBegin(x0, y0, x1, y1); f(); if (lamp !== false) a5Light(lamp || {}); PR.b = [0, 0, PR.w - 1, PR.h - 1]; prOutline(); const c = cv(PR.w, PR.h), g = c.getContext('2d'), im = g.createImageData(PR.w, PR.h), P = new Uint32Array(im.data.buffer); for (let y = 0; y < PR.h; y++) P.set(PR.col.subarray(y * PR.SW, y * PR.SW + PR.w), y * PR.w); g.putImageData(im, 0, 0); return { c, ox: PR.ox, oy: PR.oy }; };
  const m = (parts, R, o) => { prPart(); a5Mass(parts, R, Object.assign({ seed: 5 }, o)); }, cap = (a, b, r, q, R, o) => m([['c', a, b, r, q]], R, o), poly = (P, r, f, R, o) => m([['p', a5Sp(P), r, f]], R, o), line = (a, b, c) => { prPart(); prNoRim(); prLine(a5P(a), a5P(b), PK(c)); };

  // ---- the parts, each about (0, 0), its foot or where it hangs: used on the deck (big) and on the little boat (k smaller)
  const A = Boat.ART = {
    bell(k = 1, sw = 0) {
      const p = (x, y) => [x * k, y * k], u = (x, y) => { const a = sw * 0.5; return [(x * Math.cos(a) - y * Math.sin(a)) * k, (x * Math.sin(a) + y * Math.cos(a)) * k]; };
      cap(p(-9, -3), p(9, -3), 1.6 * k, 1.4 * k, IRONR); poly([u(-3, 0), u(3, 0), u(5.4, 7), u(8.6, 15, 1), u(0, 17), u(-8.6, 15, 1), u(-5.4, 7)], 7 * k, 0.8, BRASSR, { grain: 0.1 }); if (k > 0.6) { prLine(a5P(u(-7, 12.6)), a5P(u(7, 12.6)), BRASSR.t[1], true); prLine(a5P(u(-3, 3)), a5P(u(-5, 11)), BRASSR.t[5], true); } cap(u(0, 16), u(sw * 6, 20), 1.5 * k, 2.2 * k, IRONR); prPart(); if (k > 0.6) a5Rope([u(sw * 6, 21), u(sw * 7 + 1, 28), u(sw * 8 - 1, 35)], 1.1 * k, ROPER);
    },
    patch(k = 1) {
      const p = (x, y) => [x * k, y * k]; for (const x of [-17, 17]) cap(p(x, -5), p(x * 1.1, 0), 2.2 * k, 1.6 * k, BRASSR);
      for (const [x, y, r] of [[-15, -22, 7], [-4, -25, 8], [8, -23, 7.4], [18, -21, 6]]) { poly([p(x - r, y + 3), p(x - r * 0.8, y - r * 0.6), p(x, y - r), p(x + r * 0.8, y - r * 0.6), p(x + r, y + 3), p(x, y + r)], 6 * k, 0.9, LEAF, { grain: 0.24, seed: x + 40 }); if (k > 0.6) for (const s of [-1, 0, 1]) prLine(a5P(p(x, y + 3)), a5P(p(x + s * r * 0.7, y - r * 0.5)), LEAF.t[4], true); }
      poly([p(-25, -20), p(25, -20), p(23, -9), p(16, -3), p(-16, -3), p(-23, -9)], 8 * k, 0.8, CLOTHR, { grain: 0.08 }); cap(p(-26, -20), p(26, -20), 1.9 * k, 1.9 * k, CLOTHR); if (k > 0.6) { cap(p(21, -27), p(25, -24), 1.4, 1.4, BRASSR); cap(p(21, -27), p(21, -21), 1.2, 1.2, BRASSR); }
    },
    anchor(k = 1) {
      const p = (x, y) => [x * k, y * k]; cap(p(0, 3), p(0, 30), 2.4 * k, 2.6 * k, IRONR); cap(p(-9, 8), p(9, 8), 1.8 * k, 1.8 * k, DARK); m([['c', p(-14, 21), p(-9, 30), 1.6 * k, 2.4 * k], ['c', p(-9, 30), p(0, 34), 2.4 * k, 3 * k], ['c', p(0, 34), p(9, 30), 3 * k, 2.4 * k], ['c', p(9, 30), p(14, 21), 2.4 * k, 1.6 * k]], IRONR); for (const s of [-1, 1]) poly([p(s * 18, 20, 1), p(s * 14, 15, 1), p(s * 11, 24)], 3 * k, 0.6, IRONR);
      for (let a = 0; a < 10; a++) { const x = Math.cos(a * 0.628) * 3.6, y = 0 + Math.sin(a * 0.628) * 3.6; cap(p(x, y), p(x, y), 1.0 * k, 1.0 * k, IRONR); }
    },
    basket(k = 1, t = 0) {
      const p = (x, y) => [x * k, y * k];          // the rival, ill, over the edge of it
      const H = [2, -13 + Math.round(Math.sin(t))]; poly([p(-8, -6), p(-5, -12), p(8, -12), p(11, -6), p(8, 2), p(-6, 2)], 6 * k, 0.8, a5R(['#120e18', '#262030', '#3e3648', '#5e5468', '#8a7e90']), { seed: 9 }); m([['c', p(H[0], H[1] - 5), p(H[0] + 1, H[1] - 3), 6.4 * k, 6 * k]], SKIN, { grain: 0 });
      const G = a5R(['#4a3410', '#8a6420', '#d0a43c', '#f4d874', '#fff4c0']); poly([p(-6, -14), p(-8, -20), p(-3, -26), p(5, -26), p(10, -21), p(9, -17), p(5, -21), p(1, -18), p(-2, -20), p(-4, -13)], 5 * k, 0.8, G, { grain: 0.24 }); for (const s of [[-7, -18, -11, -13], [-4, -24, -10, -27], [6, -25, 11, -29]]) cap(p(s[0], s[1]), p(s[2], s[3]), 2 * k, 0.5 * k, G);
      if (k > 0.6) { prPart(); prNoRim(); prDot(a5P(p(4, -17)), PK('#2a1a24')); prDot(a5P(p(5, -17)), PK('#2a1a24')); prDot(a5P(p(7.6, -17)), PK('#2a1a24')); prDot(a5P(p(2, -14)), PK('#a8c878')); prDot(a5P(p(3, -14)), PK('#a8c878')); }
      poly([p(-14, -4), p(14, -4), p(11, 12), p(-11, 12)], 7 * k, 0.8, ROPER, { grain: 0.1 }); if (k > 0.6) for (let j = 0; j < 4; j++) for (let i = -12; i <= 12; i++) if (((i >> 1) + j) & 1) a5Dot(i * k, (-1 + j * 3.4) * k, ROPER.t[1]); cap(p(-14, -4), p(14, -4), 1.8 * k, 1.8 * k, ROPER); m([['c', p(-9, -6), p(-7, -2), 2 * k, 2 * k], ['c', p(12, -7), p(11, -2), 2 * k, 2 * k]], SKIN, { grain: 0 });
    },
    figurehead(k = 1, wink) {
      const p = (x, y) => [x * k, y * k], H = a5R(['#5a2410', '#a04c1c', '#d8803a', '#f8b468', '#ffe0a8']), D = a5R(['#0c2c4a', '#1a4e78', '#3a86b0', '#7cc4dc', '#d4f4ff']);
      poly([p(-14, 14), p(-8, 2), p(0, -4), p(6, 2), p(2, 12), p(-8, 22)], 7 * k, 0.8, D, { grain: 0.2 }); poly([p(-10, -2), p(-8, -14), p(0, -21), p(7, -18), p(4, -12), p(0, -6), p(-4, 2)], 6 * k, 0.8, H, { grain: 0.26, dir: 1.4 }); m([['c', p(4, -12), p(5, -10), 4.6 * k, 4.2 * k]], SKIN, { grain: 0 }); cap(p(-1, -4), p(5, -2), 3 * k, 2.4 * k, SKIN, { grain: 0 }); m([['c', p(2, -1), p(8, 3), 1.8 * k, 1.5 * k], ['c', p(8, 3), p(6, 8), 1.5 * k, 1.4 * k]], SKIN, { grain: 0 }); cap(p(-2, -19), p(6, -17), 1.4 * k, 1.2 * k, BRASSR);
      if (k > 0.6) { prPart(); prNoRim(); if (wink) { prDot(a5P(p(6, -11)), PK('#5a3428')); prDot(a5P(p(7, -11)), PK('#5a3428')); } else { prDot(a5P(p(6.6, -12)), PK('#1a2a4a')); prDot(a5P(p(6.6, -11)), PK('#1a2a4a')); } }
    },
    ring(k = 1) {
      const p = (x, y) => [x * k, y * k]; m(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, b = (i + 1) / 16 * TAU; return ['c', p(Math.cos(a) * 10, Math.sin(a) * 9), p(Math.cos(b) * 10, Math.sin(b) * 9), 4 * k, 4 * k]; }), YEL, { grain: 0 }); m([['c', p(9, -9), p(10, -15), 3.6 * k, 4.6 * k]], YEL, { grain: 0 }); cap(p(14, -15), p(18, -14), 1.8 * k, 1.2 * k, REDR, { grain: 0 }); if (k > 0.6) { prPart(); prNoRim(); prDot(a5P(p(11.5, -16.6)), PK('#14101c')); prDot(a5P(p(11.5, -15.6)), PK('#14101c')); prDot(a5P(p(-7, -5)), PK('#ffffff')); prDot(a5P(p(-6, -7)), PK('#ffffff')); } else { prPart(); prDot(a5P(p(11.5, -16)), PK('#14101c')); }
    },
    lantern(k = 1) {
      const p = (x, y) => [x * k, y * k]; cap(p(0, 0), p(0, -62), 2 * k, 1.6 * k, WOOD); cap(p(0, -61), p(10, -64), 1.5 * k, 1.1 * k, IRONR); poly([p(5, -58), p(15, -58), p(15, -45), p(5, -45)], 3 * k, 0.5, a5R(['#b8621a', '#f0a03c', '#ffd070', '#fff0b8', '#ffffff']), { grain: 0 }); cap(p(4, -59), p(16, -59), 1.4 * k, 1.4 * k, BRASSR); cap(p(4, -44.6), p(16, -44.6), 1.4 * k, 1.4 * k, BRASSR); cap(p(10, -61), p(10, -63), 2 * k, 1 * k, BRASSR);
    },
    stove(k = 1) {
      const p = (x, y) => [x * k, y * k]; cap(p(0, 0), p(0, -40), 3.2 * k, 3 * k, IRONR); cap(p(0, -40), p(9, -46), 3 * k, 3 * k, IRONR); cap(p(9, -46), p(13, -46), 3.6 * k, 3.6 * k, IRONR); if (k > 0.6) for (const y of [-12, -27]) { prPart(); cap(p(-3.4, y), p(3.4, y), 1, 1, BRASSR); }
    },
    redsail(k = 1) { },
  };
  A.redsail = null;
  const kept = {}; Boat.part = (id, k = 1, x) => { const key = id + k + (x || ''); return kept[key] || (kept[key] = cut(-34 * k - 3, -72 * k - 3, 34 * k + 3, 42 * k + 3, () => A[id](k, x), { k: 0.9 })); };
  const put = (q, B, x, y) => q.drawImage(B.c, Math.round(x + B.ox), Math.round(y + B.oy)); Boat.put = put;

  // ---- the whole boat, from the side: 216 wide, 176 high; the water comes to y 160. o: { parts, set: the sail up, hot: a part to light, wreck }
  const pics = {};
  Boat.pic = function (o = {}) {
    const P = o.parts || this.parts(), nm = this.painted(), key = [P.join(), o.set ? 1 : 0, o.hot || '', o.wreck ? 1 : 0, nm].join('|'); if (pics[key]) return pics[key];
    const c = cv(216, 176), g = c.getContext('2d'), red = P.includes('redsail'), SA = red ? REDR : CLOTHR, deck = x => 118 - 15 * Math.pow(Math.max(0, (x - 108) / 92), 2) - 12 * Math.pow(Math.max(0, (108 - x) / 92), 2), T = id => P.includes(id), hot = [];
    const add = (id, B, x, y) => { put(g, B, x, y); if (o.hot === id) hot.push([B, x, y]); };
    if (T('lantern')) add('lantern', this.part('lantern', 0.6), 28, 112);
    // the mast, its ropes, the boom and the sail
    const M = cut(0, 0, 216, 176, () => {
      const mx = 112; for (const x of [58, 70, 154, 166]) line([mx, 14], [x, deck(x)], '#6a5238'); line([mx, 12], [203, 92], '#6a5238'); line([mx, 12], [16, 100], '#6a5238');
      cap([mx, 122], [mx, 8], 3.2, 2, WOOD, { dir: Math.PI / 2, grain: 0.3 });
      if (o.set) { poly([[mx - 3, 22, 1], [mx - 3, 84, 1], [40, 90, 1], [30, 74], [44, 52], [76, 30]], 16, 0.7, SA, { grain: 0.12, seed: 3, folds: [{ p: [[106, 28], [80, 52], [44, 84]], w: 5, d: 0.2 }, { p: [[106, 50], [84, 66], [60, 86]], w: 4, d: 0.16 }] }); poly([[mx + 5, 26, 1], [mx + 6, 90], [184, 98, 1], [150, 66]], 12, 0.6, SA, { grain: 0.12, seed: 8, folds: [{ p: [[120, 40], [130, 66], [160, 92]], w: 5, d: 0.18 }] }); a5Rope([[38, 90], [112, 86]], 1.6, ROPER); cap([36, 91], [mx, 88], 2, 2.2, WOOD); }
      else { cap([36, 80], [mx, 86], 2, 2.2, WOOD); m([['c', [40, 76], [60, 76], 3.4, 5], ['c', [60, 76], [86, 80], 5, 4.4], ['c', [86, 80], [108, 82], 4.4, 3.4]], SA, { grain: 0.2, dir: 0.1 }); for (const x of [52, 68, 84, 98]) { prPart(); prLine({ x, y: 71 + (x - 52) * 0.1 }, { x: x + 1, y: 86 }, PK('#5a4228')); } }
      if (red) { poly([[mx, 4, 1], [mx + 26, 8, 1], [mx, 13, 1]], 4, 0.5, REDR); }
      cap([mx + 3, 36], [mx + 12, 34], 1.4, 1, IRONR); poly([[mx + 8, 36], [mx + 17, 36], [mx + 17, 47], [mx + 8, 47]], 3, 0.5, a5R(['#b8621a', '#f0a03c', '#ffd070', '#fff0b8', '#ffffff']), { grain: 0 }); cap([mx + 7, 35], [mx + 18, 35], 1.3, 1.3, BRASSR); cap([mx + 7, 48], [mx + 18, 48], 1.3, 1.3, BRASSR);
    }, { k: 0.8 }); put(g, M, 0, 0);
    if (T('basket')) add('basket', this.part('basket', 0.74), 112, 30);
    // what stands on the deck, its feet behind the side
    const D = cut(0, 0, 216, 176, () => {
      m([['c', [30, 92], [30, 112], 2.4, 2.4]], WOOD); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; cap([30, 90], [30 + Math.cos(a) * 11, 90 + Math.sin(a) * 11], 0.8, 0.9, WOOD); } for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; m([['c', [30 + Math.cos(a) * 8, 90 + Math.sin(a) * 8], [30 + Math.cos(a + 0.4) * 8, 90 + Math.sin(a + 0.4) * 8], 1.2, 1.2]], WOOD); }
      poly([[136, 104, 1], [150, 104, 1], [150, 120, 1], [136, 120, 1]], 3, 0.5, WOOD); poly([[148, 98, 1], [160, 98, 1], [160, 120, 1], [148, 120, 1]], 3, 0.5, DARK); cap([170, 100], [170, 116], 5.4, 5.6, IRONR); cap([170, 98], [170, 90], 2, 2, IRONR);
    }, { k: 0.8 }); put(g, D, 0, 0);
    if (T('stove')) add('stove', this.part('stove', 0.62), 170, 98); if (T('patch')) add('patch', this.part('patch', 0.62), 74, 119); if (T('bell')) add('bell', this.part('bell', 0.6), 121, 74);
    // the hull: planks, a painted band, a cream line, the name at the back
    const H = cut(0, 0, 216, 176, () => {
      const top = []; for (let x = 8; x <= 204; x += 14) top.push([x, deck(x)]); poly([[6, deck(6) - 1, 1], ...top.slice(1), [207, deck(206) - 4, 1], [198, 128], [178, 150], [140, 166], [70, 166], [30, 156], [14, 138]], 17, 0.7, WOOD, { grain: 0.2, dir: 0.02, len: 16, seed: 11 });
      a5Recol(WOOD, (x, y) => { const d = y - deck(x); return d < 3 ? DARK : d < 14 ? PAINT : d < 16 ? CREAMR : null; }); for (const d of [23, 31, 39]) for (let x = 16; x < 200; x++) if (hash2(x >> 3, d, 5) > 0.12) a5Dot(x, deck(x) + d + 0.02 * Math.pow((x - 108) / 10, 2), WOOD.t[1]);
      cap([207, deck(206) - 6], [214, deck(206) - 18], 2.2, 1.4, WOOD); cap([199, deck(200) - 1], [207, deck(207) - 6], 2.4, 2.2, DARK);
      if (o.wreck) for (const [x, y, r] of [[96, 140, 13], [108, 128, 9], [88, 152, 12]]) poly([[x - r, y - 2, 1], [x - r * 0.4, y - r, 1], [x + 2, y - r * 0.5, 1], [x + r, y - r * 0.8, 1], [x + r * 0.6, y + 2, 1], [x + r, y + r * 0.7, 1], [x - r * 0.2, y + r * 0.6, 1]], 3, 0.2, a5R(['#02030a', '#04060e', '#080a14']), { grain: 0 });
    }, { k: 0.9 }); put(g, H, 0, 0);
    // (nobody has named her yet: the board is there with nothing on it)
    { const L = textArt(nameIn(nm || BOAT_DEFAULT), FONTS.S, 1, 0, '#3a2018', null, false), w = L.w + 8, x = 16, y = 112; g.fillStyle = HP; g.fillRect(x - 1, y - 1, w + 2, 11); g.fillStyle = '#f0dca8'; g.fillRect(x, y, w, 9); g.fillStyle = '#b89458'; g.fillRect(x, y + 8, w, 1); if (nm) g.drawImage(L.c, x + 4 + L.x, y + 7 + L.y); }
    if (T('anchor')) add('anchor', this.part('anchor', 0.62), 188, 100); if (T('ring')) add('ring', this.part('ring', 0.6), 120, 128); if (T('figurehead')) add('figurehead', this.part('figurehead', 0.7), 206, 96);
    // the foot of it goes into the water
    for (let y = 158; y < 170; y++) for (let x = 0; x < 216; x++) if (hash2(x >> 2, y, 3) < (y - 157) / 9) g.clearRect(x, y, 1, 1); g.clearRect(0, 168, 216, 8);
    if (o.hot === 'redsail') hot.push([M, 0, 0]);
    if (hot.length) { const h = cv(216, 176), q = h.getContext('2d'); for (const [B, x, y] of hot) put(q, B, x, y); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff0b0'; q.fillRect(0, 0, 216, 176); g.globalAlpha = 0.34; g.drawImage(h, 0, 0); g.globalAlpha = 1; }
    return (pics[key] = { c, w: 216, h: 176, water: 160 });
  };

  // ---- on the deck of the field called opensea: behind the fighters, big
  let sail = null, board = null;
  const RED = () => sail || (sail = cut(84, 60, 400, 124, () => { m([['c', [96, 86], [170, 92], 8, 9], ['c', [170, 92], [250, 98], 9, 9.6], ['c', [250, 98], [330, 104], 9.6, 8.6], ['c', [330, 104], [388, 109], 8.6, 6]], REDR, { grain: 0.24, dir: 0.075, len: 14, tone: (x, y) => 0.12 * Math.sin(x / 7 + y / 3) - 0.04 }); for (let x = 112; x < 388; x += 31) { const y = 87 + (x - 96) * 0.077; cap([x, y - 9.4], [x + 3, y + 9.4], 1.4, 1.4, ROPER); } }, { k: 0.7 }));
  const NAME = () => { const n = Boat.name(); if (board && board.n === n) return board; const L = textArt(nameIn(n), FONTS.M, 1, 0, '#3a2018', null, false), w = L.w + 16, c = cv(w, 16), g = c.getContext('2d'); g.fillStyle = HP; g.fillRect(0, 0, w, 16); g.fillStyle = '#c49a5c'; g.fillRect(1, 1, w - 2, 14); g.fillStyle = '#ecd09c'; g.fillRect(2, 2, w - 4, 10); g.fillStyle = '#8a6438'; g.fillRect(2, 13, w - 4, 1); g.fillStyle = '#5a4228'; g.fillRect(4, 7, 1, 1); g.fillRect(w - 5, 7, 1, 1); g.drawImage(L.c, 8 + L.x, 11 + L.y); return (board = { n, c, w }); };
  const at = { bell: [mx => mx - 20, 136], patch: [326, 214], anchor: [450, 150], stove: [508, 184], lantern: [194, 214], ring: [250, 186], figurehead: [548, 164], basket: [mx => mx, 146] };          // (all inside what the camera shows in a fight)
  Boat.deck = (q, t) => {
    const mx = OSEA.mast, F = App.F, X = id => (typeof at[id][0] === 'function' ? at[id][0](mx) : at[id][0]), H = id => Boat.has(id), shine = F && F.boatFx || {}, s = id => (shine[id] != null ? t - shine[id] : 99);
    if (H('redsail')) put(q, RED(), 0, 0); if (H('basket')) put(q, Boat.part('basket', 1, Math.floor(t * 0.8) % 2), X('basket'), at.basket[1]);
    if (H('stove')) { put(q, Boat.part('stove'), X('stove'), at.stove[1]); for (let i = 0; i < 16; i++) { const u = ((t * 0.32 + i / 16) % 1), z = hash2(i, 1, 5401), x = X('stove') + 14 + u * 26 * (0.5 + z) + 4 * Math.sin(t + i), y = at.stove[1] - 48 - u * 58, r = 2 + Math.round(4 * u); q.globalAlpha = 0.42 * (1 - u); q.fillStyle = i % 3 ? '#8494b0' : '#b8c4d8'; q.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), r, r); } q.globalAlpha = 1; }
    if (H('lantern')) put(q, Boat.part('lantern', 1.1), X('lantern'), at.lantern[1]); if (H('anchor')) { const k = s('anchor'); put(q, Boat.part('anchor', 1.05), X('anchor') + (k < 0.6 ? Math.round(3 * Math.sin(k * 44) * (1 - k / 0.6)) : 0), at.anchor[1]); }
    if (H('ring')) put(q, Boat.part('ring', 1), X('ring'), at.ring[1]); if (H('patch')) put(q, Boat.part('patch', 0.95), X('patch'), at.patch[1]);
    if (H('figurehead')) put(q, Boat.part('figurehead', 1.3, (t % 9) > 8.7 ? 1 : 0), X('figurehead'), at.figurehead[1]);
    if (H('bell')) { const k = s('bell'), sw = k < 2.4 ? Math.sin(k * 15) * Math.exp(-k * 1.5) : 0.04 * Math.sin(t * 1.3); put(q, Boat.part('bell', 1, Math.round(sw * 8) / 8), X('bell'), at.bell[1]); }
    const N = NAME(); q.drawImage(N.c, 146, 188);
  };
  if (typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM.opensea) {
    const A0 = FIELD_ANIM.opensea, b0 = A0.back, g0 = A0.glow; A0.back = function (q, t) { b0.apply(this, arguments); if (!A0.noBoat) Boat.deck(q, t); };
    A0.glow = function (g, t) { g0.apply(this, arguments); if (Boat.has('lantern')) { const f = faFlick(t, 5); faBlob(g, 205, 157, 16, [255, 206, 130], 0.4 * f); faBlob(g, 205, 157, 64, [255, 176, 96], 0.12 * f); } };
  }
  if (typeof View !== 'undefined' && View.on) {
    const on0 = View.on; View.on = function (e) {
      const r = on0.apply(this, arguments); if (e.type !== 'boatPart') return r; const F = this.F || App.F, T = e.t; (F.boatFx = F.boatFx || {})[e.part] = T;
      if (e.part === 'bell') { this.num(e.unit, null, 0, 'THE BELL: WAIT', 'slow', T + 0.5); Sfx.play('btBell', 0.3); }
      if (e.part === 'anchor') { this.num(e.unit, null, 0, "THE ANCHOR HOLDS", 'haste', T + 0.1); Sfx.play('hvCreak'); }
      if (e.part === 'ring') { this.num(e.unit, null, 0, 'RUBBER RING: ' + e.n + ' HP', 'heal', T + 0.3); const v = this.of(e.unit); if (v) Fx.list.push({ type: 'btRing', v, t0: T + 0.12, life: 1.5, front: true }); Sfx.play('btQuack', 0.12); }
      return r;
    };
    // it drops over them from above, bounces, and stays for a moment
    FX_KINDS.btRing = (q, e, u, dt) => { const k = clamp(dt / 0.24, 0, 1), y0 = e.v.y - 24, y = k < 1 ? y0 - 120 * (1 - k * k) : y0 - 9 * Math.abs(Math.sin((dt - 0.24) * 11)) * Math.exp(-(dt - 0.24) * 4), a = 1 - clamp((dt - 1.2) / 0.3, 0, 1); q.save(); q.globalAlpha = a; q.translate(Math.round(e.v.x), Math.round(y)); q.scale(1, k < 1 ? 1.15 : 1); const B = Boat.part('ring', 1.5); q.drawImage(B.c, B.ox, B.oy); q.restore(); };
  }
  if (typeof SFX_DEFS !== 'undefined' || typeof SOUNDS !== 'undefined') Object.assign(typeof SOUNDS !== 'undefined' ? SOUNDS : SFX_DEFS, {
    btBell(S, t) { for (const [d, g] of [[0, 1], [0.42, 0.6]]) for (const [f, a, l] of [[740, 0.16, 1.8], [1482, 0.1, 1.1], [2230, 0.05, 0.7], [3110, 0.03, 0.4]]) S.tone(t + d, l, { f0: f, f1: f * 0.997, type: 'sine', gain: a * g, attack: 0.003 }); },
    btQuack(S, t) { for (const [d, f] of [[0, 520], [0.19, 640]]) { S.tone(t + d, 0.13, { f0: f * 1.2, f1: f * 0.8, type: 'sawtooth', gain: 0.12, attack: 0.008 }); S.noise(t + d, 0.1, { filter: 'bandpass', f0: 1300, f1: 900, q: 5, gain: 0.12, attack: 0.006 }); } },
  });
}
