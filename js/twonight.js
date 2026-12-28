'use strict';
// ONE LONG NIGHT (plan 50, section 1; 2026-12-13): how the two as one are met, and what beating them gives. The user: "i want it to be an
// interaction where if you've done both of the events in the same run, you have a chance to get the fusion event. getting one of the
// events boosts the chances for the second one, and the third one is guaranteed after that."
//
//   THE FIRST    the Shrouded Man (js/nightman.js, the Storm Ridge and the Ember Hills) or the Saint (js/quietnight.js, the Ember
//                Hills): the first time ever is certain, then about half of runs.
//   THE SECOND   with one of them done, the other is TWO_CHANCE at each road stop left in the run.
//   THE THIRD    both done: a full moon comes up over the road, and there is a stop under it that wasn't on the map (twoMoon): after the
//                last camp, before the last boss. "Done" is any end to it but turning back (twoMark).
//
// The run keeps s.twoMet = { him, her }, how each of them ended. The save keeps Bank.story.twoTogether = { how, won, lost }.
// The scene: js/scene-twonight.js. The fight: js/foes/asone*.js. The rules of what it gives: js/engine.js (tw*: nextHit, takeHalf,
// pairKeep, ringShare).
const TWO_CHANCE = 0.9;
function twoMark(who, how) { const s = typeof Run !== 'undefined' && Run.s; if (!s || how === 'back') return; (s.twoMet = s.twoMet || {})[who] = how; }
// whether one of them is at this road stop: by their own dice, or much more likely once the other one has been met
function twoDice(s, who, own) {
  const M = s.twoMet || {}; if (M[who]) return false; if (!M[who === 'him' ? 'her' : 'him']) return own;
  const n = s.map && s.at && s.map.nodes[s.at]; return makeRng((s.seed * 5501 + (n ? n.row * 131 + (n.c || 0) * 17 : 0) + 23) >>> 0)() < TWO_CHANCE;
}

// ---------------------------------------------------------------- the stop under the moon
function twoMoon(s) {
  const M = s && s.map, T = s && s.twoMet; if (!M || s.act !== 6 || !T || !T.him || !T.her || M.nodes.moon || s.moonUp) return false;
  const N = Object.values(M.nodes), boss = N.find(n => n.type === 'boss'), in0 = Object.keys(M.edges).filter(a => (M.edges[a] || []).includes(boss && boss.id)); if (!boss || !in0.length || s.path.includes(boss.id)) return false;
  const cs = N.filter(n => n !== boss && n.c != null).map(n => n.c), row = mapRows(M) - 1;
  M.nodes.moon = { id: 'moon', type: 'moon', row, c: (Math.min(...cs) + Math.max(...cs)) / 2 }; M.rows = mapRows(M) + 1; boss.row = row + 1;
  for (const a of in0) M.edges[a] = M.edges[a].map(b => (b === boss.id ? 'moon' : b)); M.edges.moon = [boss.id]; s.moonUp = true; if (typeof Bank !== 'undefined') Bank.save(); return true;
}
if (typeof RunUI !== 'undefined') {
  const op = RunUI.open, dm = RunUI.drawMapNew, rt = runStopTile, SHOW = 4.2;
  RunUI.open = function (mode) { if (mode === 'map' && Run.s && twoMoon(Run.s)) this.twUp = -1; return op.apply(this, arguments); };
  // the map goes along the road to look at it, and comes back
  RunUI.drawMapNew = function (t) {
    if (this.twUp === -1) this.twUp = UIA.now() + 0.7; const k = this.twUp != null ? UIA.now() - this.twUp : 99, on = k >= 0 && k < SHOW;
    if (on && !this.twOn) { this.twOn = true; this.lookY = mapScroll(Run.s.map); if (typeof SOUNDS !== 'undefined' && SOUNDS.saiBell) Sfx.play('saiBell', 0.35, { i: 0 }); } if (!on && this.twOn) { this.twOn = false; this.lookY = null; this.twUp = null; } if (this.travel && this.twOn) { this.twOn = false; this.twUp = null; this.lookY = null; }
    dm.call(this, t); if (!this.twOn) return;
    const a = uiEase(k, 0.35) * (1 - clamp((k - SHOW + 0.5) / 0.5, 0, 1)), g = UI.g, y = 106 - 8 * (1 - uiEase(k, 0.35)); g.save(); g.globalAlpha = a; r2Panel(g, 162, y - 18, 250, 42, { lean: 12 });
    uiText('A FULL MOON IS UP', 287, y, { color: '#ffe4b4', align: 'center', font: 'M' }); uiText("There's a new stop on the road, just before the boss.", 287, y + 16, { color: HY.body, align: 'center' }); g.restore();
  };
  // and it shines
  runStopTile = function (g, type, x, y, state, o) {
    if ((type === 'moon' || type === 'sec_twonight') && state !== 'done' && state !== 'past') { const T = UIA.now(), up = RunUI.twOn ? smooth(clamp((T - RunUI.twUp - 0.4) / 1.2, 0, 1)) : 1; if (up < 0.02) return; g.save(); for (const [r, a] of [[30, 0.05], [25, 0.07], [20, 0.1]]) { g.globalAlpha = a * up * (0.8 + 0.2 * Math.sin(T * 1.6)); g.fillStyle = '#ffe4b4'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.globalAlpha = up; rt(g, type, x, Math.round(y + 14 * (1 - up)), state === 'chosen' || state === 'here' ? state : 'next', RunUI.twOn && state !== 'chosen' ? Object.assign({}, o, { label: 'FULL MOON', labelCol: '#ffe4b4' }) : o); g.restore(); return; }
    return rt.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- their boons (only beating them offers them)
Object.assign(BOONS, {
  twBack: { party: true, tier: 2, set: true, own: 'THE TWO AS ONE', name: 'Back to Back', text: 'When two fighters attack the same enemy one after the other, with no enemy turn in between, the second deals 35% more damage.', mod: { nextHit: 0.35 } },
  twHalf: { party: true, tier: 2, set: true, own: 'THE TWO AS ONE', name: 'Half Each', text: "When a hit would take more than 20% of a fighter's max HP, whoever else has the most HP takes half of it for them.", mod: { takeHalf: 0.2 } },
  twSay:  { party: true, tier: 2, set: true, own: 'THE TWO AS ONE', name: 'Finish My Sentence', text: 'Pair moves only use up half of each ultimate ring.', mod: { pairKeep: 0.5 } },
});
const TWO_BOONS = ['twBack', 'twHalf', 'twSay'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // two of them, standing back to back: one pale, one dark
    twBack: ['...............', '...yyy...VVV...', '..yyyyg.XVvvV..', '..yyygg.XVVvV..', '...ygg...XVV...', '....g.....X....', '..yyygg.XVVVv..', '.yyyygg.XVVVvv.', '.yy.ygg.XVV.vv.', '.y..ygg.XVV..v.', '....ygg.XVV....', '...yygg.XVVv...', '...yygg.XVVv...', '..yyygg.XVVvv..', '...............'],
    // a heart in two halves, one of each of them
    twHalf: ['...............', '...............', '..yyyy...VVvv..', '.yyyyygg.XVVvv.', '.yyyyygg.XVVVv.', '.yyyyyg.XVVVVv.', '.gyyyyg.XVVVVV.', '..gyyygg.XVVV..', '...gyygg.XVV...', '....gyg.XVV....', '.....gg.XV.....', '......g.X......', '...............', '...............', '...............'],
    // two things said, the second one ending the first
    twSay: ['.nnnnnnnn......', 'nnnnnnnnnn.....', 'nNnNnNnnnn.....', 'nnnnnnnnnn.....', '.nnnnnnnn......', '..nnn..........', '..n....vvvvvv..', '......vvvvvvvv.', '......vwwwwwwv.', '......vvvvvvvv.', '......vwwwwvvv.', '......vvvvvvvv.', '.......vvvvvv..', '..........vvv..', '............v..'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- Half a Moon: a charm, for anyone
GEAR.halfMoon = { name: 'Half a Moon', slot: 'charm', rar: 4, relic: true, own: 'THE TWO AS ONE', stat: { spd: 3, crit: 5 },
  fx: { ringShare: 0.2 }, text: "The wearer's ultimate fills 20% of each ally's ultimate ring, including reserves.",
  fx5: { ringShare: 0.3 }, text5: "The wearer's ultimate fills 30% of each ally's ultimate ring, including reserves.", embers: 200 };
if (typeof ITEMS !== 'undefined') ITEMS.relic_halfMoon = { name: 'Relic: Half a Moon', rar: 4, kind: 'relic', gear: 'halfMoon' };
if (typeof IT_ART !== 'undefined') { IT_ART.halfmoon = '.....oo..../....o..o.../.....oo..../...yywS..../..yywyS..../.yywyyS..../.yyyywS..../.yywyyS..../.yyyywS..../..yywyS..../...yyyS..../.....yS....'; IT_SPECIAL.halfMoon = 'halfmoon'; }

// ---------------------------------------------------------------- what is remembered
const twoPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.twoTogether) || null;
function twoKeep(how) { const P = twoPast() || {}; Bank.story.twoTogether = { how, won: (P.won || 0) + (how === 'won' ? 1 : 0), lost: (P.lost || 0) + (how === 'lost' ? 1 : 0) }; }

// ---------------------------------------------------------------- the event (never at a road stop: only the full moon opens it)
function twoSpoils(s) {
  const got = { heartstone: 2 }, moon = !Run.have().halfMoon; s.twoFirst = !((twoPast() || {}).won);
  if (moon) got.relic_halfMoon = 1; else got.heartstone = 3;
  s.twoCharm = moon; Run.stow(got, 0); twoKeep('won'); RE.all(s, 1);
  const R = RunUI.reward;
  if (R) {
    R.title = 'THE TWO AS ONE DEFEATED'; R.drops = (R.drops || []).concat(itemList(got));
    const left = TWO_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left;
  }
}
const twoHer = 'THE SAINT', twoHim = 'THE SHROUDED MAN';
ROAD_SCENES.twonight = () => TwoNight;
ROAD_EVENTS.twonight = {
  title: 'ONE LONG NIGHT', act: 6, scene: 'twonight', when: () => false,
  talk: [],
  choices: [
    { label: 'Stop them', go: 'fight',
      fight: { name: 'The Two as One', kinds: ['asone'], kind: 'elite', field: 'hillsnight', calm: true },
      won: { fx: twoSpoils,
        get after() {
          const s = Run.s || {}, L = [{ say: 'It comes apart, and then there are two of them again, sitting on the road back to back.' }];
          if (s.twoFirst) L.push(
            { who: 'healer', mood: 'worried', text: 'Are you two hurt?' },
            { name: twoHer, text: "No. I think we're just" },
            { name: twoHim, text: 'tired.' },
            { who: 'healer', mood: 'smile', text: "Close your eyes. I'll wake you when it gets light." },
            { say: "They're asleep before she finishes. All the rain that was hanging there comes down at once, and behind the hills it's getting light." },
            { who: 'mage', mood: 'happy', text: "Could we wait under those rocks? I don't think I can stay awake either." },
            { say: 'They find a dry spot under the rocks and sleep until the sun is up.' });
          else L.push(
            { name: twoHer, text: 'All right. We can try again tomorrow.' },
            { who: 'healer', mood: 'stern', friends: { mage: 'soft' }, cueWord: "sleep", text: "How about you sleep in tomorrow? Give everybody else a chance to get up." },
            { name: twoHim, text: 'Fine.' },
            { say: "They're asleep a minute later. The rain comes down, and everyone waits under the rocks until it's light." });
          L.push(s.twoCharm ? { say: "There's half of a small moon lying on the road when they walk on. He's asleep with the other half in his hand, so they leave him that one." } : { say: 'There are three stones on the road next to them, still warm.' });
          return L;
        },
        gain: s => (s.twoCharm ? 'Half a Moon (a charm, for anyone)  ·  +2 Heartstones' : '+3 Heartstones') + '  ·  one of their three boons  ·  everyone is back to full HP' },
      lost: {
        get after() {
          twoKeep('lost'); if (Run.s) { RE.all(Run.s, 1); Bank.save(); }
          return [
            { name: twoHer, text: "There. Now that's everyone." },
            { say: "It stays dark for a long time. Then a dog starts barking down the hill, somebody gets up to see what it wants, and the sun comes up." },
            { who: 'healer', mood: 'worried', text: 'How long were we asleep?' },
            { who: 'archer', mood: 'neutral', text: "Two days, the man with the dog says." },
            { who: 'duelist', mood: 'surprised', text: "Two days? Have you got any of that bread left?" },
            { who: 'hero', mood: 'neutral', text: "Here, we'll split it on the way. I'd like to get off this hill before they wake up." },
          ];
        }, gain: 'Nothing gained, but everyone slept. Back to full HP' } },
    { label: 'Walk on', go: 'back', fx: () => twoKeep('back'), after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
// (on the list of who is in the act only once they have been met, with no blank for them before: nobody should be told there is a third)
if (typeof destKinds === 'function') { const dk = destKinds; destKinds = function (id) { const L = dk(id); if (id === 6 && Bank.seen && Bank.seen.asone && !L.includes('asone')) L.push('asone'); return L; }; }

// ---------------------------------------------------------------- what they look like in a fight
if (typeof BoonPop !== 'undefined') {
  const e0 = BoonPop.event;
  BoonPop.event = function (V, e) {
    if (e.type !== 'boonHit' || !['twHalf', 'twRing'].includes(e.kind)) return e0.call(this, V, e);
    const u = e.unit, t = e.t, c = SigFx.body(V, u), a = SigFx.body(V, e.from);
    if (e.kind === 'twHalf') {          // half of it goes across to the one who takes it, dark; the other half stays where it landed
      Fx.kind('twOver', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, t0: t, life: 0.55 }); SigFx.struck(V, { unit: u, dmg: e.dmg, killed: false }, t + 0.2, null, 'hurt', -1); Sfx.play('shrClack', Math.max(0, t + 0.16 - V.F.t), { i: 2 });
    } else for (const h of V.F.living('hero')) if (h !== u) { const b = SigFx.body(V, h); Fx.kind('twShare', { x0: a.x, y0: a.y - 10, x1: b.x, y1: b.y - 8, t0: t + 0.25, life: 1.1 }); V.lights.push({ x: b.x, y: b.y, r: 46, col: [255, 226, 180], a: 0.4, t0: t + 0.8, life: 0.4 }); Sfx.play('saiBell', Math.max(0, t + 0.7 - V.F.t), { i: 2, soft: true }); }
  };
  const PX = (q, x, y, c, w = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, 1); }, LT = ['#fff6e2', '#ffe4b4', '#e0a860', '#7a4c38'], DK = ['#ffd6bc', '#f58aa0', '#a43e66', '#3a1440'];
  // a half disc on its way over, its flat side first, with threads of it behind
  const half = (q, x, y, r, col, sd) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); PX(q, sd < 0 ? x - w : x, y + j, col, w); } };
  FX_KINDS.twOver = (q, e, u, dt) => { const k = clamp(dt / 0.2, 0, 1), s = k * k, d = Math.sign(e.x1 - e.x0) || 1; for (let i = 0; i < 40; i++) { const v = s - i * 0.02; if (v < 0 || hash2(i, 1, 2901) < u) continue; PX(q, lerp(e.x0, e.x1, v), lerp(e.y0, e.y1, v) + 5 * Math.sin(i * 0.7) * (i / 40), DK[Math.min(3, i / 10 | 0)], 2); } if (k < 1) half(q, lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s), 6, DK[0], d); else for (let i = 0; i < 26; i++) { const a = hash2(i, 2, 2901) * TAU, r = 24 * easeOut(clamp((dt - 0.2) / 0.35, 0, 1)) * (0.4 + hash2(i, 3, 2901)); if (hash2(i, 4, 2901) > (dt - 0.2) / 0.35) PX(q, e.x1 + Math.cos(a) * r, e.y1 + Math.sin(a) * r * 0.8, DK[(i % 3)]); } };
  // the light of it, from one of them to each of the others in an arc, settling as a half ring behind them
  FX_KINDS.twShare = (q, e, u, dt) => { const k = smooth(clamp(dt / 0.5, 0, 1)), pos = v => [lerp(e.x0, e.x1, v), lerp(e.y0, e.y1, v) - 34 * Math.sin(Math.PI * v)]; if (dt < 0.5) { for (let i = 0; i < 30; i++) { const v = k - i * 0.012; if (v < 0) break; const [x, y] = pos(v); if (hash2(i, Math.floor(dt * 24), 2903) > i / 30) PX(q, x, y, LT[Math.min(3, i >> 3)], i < 6 ? 2 : 1); } const [x, y] = pos(k); half(q, x, y, 5, LT[0], -1); return; } const g = (dt - 0.5) / 0.6; for (let i = 0; i < 40; i++) { const a = Math.PI * (0.5 + i / 40), r = 16 + 5 * easeOut(g); if (hash2(i, 5, 2903) > g) PX(q, e.x1 + Math.cos(a) * r, e.y1 + Math.sin(a) * r, LT[Math.min(3, g * 3.5 | 0)]); } };
}

// ---------------------------------------------------------------- auto-battle: what they are worth to it
{
  const sa = typeof sigAuto === 'function' ? sigAuto : null;
  if (sa) sigAuto = function (F, u, id, m, t) {
    const v = sa(F, u, id, m, t); if (!m || !m.blows || !t || t.side !== 'enemy' || !F.mods.nextHit || !F.twLast || F.twLast.u === u || F.twLast.t !== t) return v;
    return v + F.mods.nextHit * m.blows.reduce((n, b) => n + (b.str || b.mag ? fightDamage(u, t, b, m, 1, F.K) : 0), 0);
  };
}
