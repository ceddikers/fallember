'use strict';
// LIGHTS OUT (plan 49, step 5; 2026-12-13): the Saint, met in the Ember Hills on a run after the dragon has been beaten. The scene is
// js/scene-lightsout.js, the place js/fields-hillsnight.js. The rules of what she gives: js/engine.js (qn*: fullTurn, giveBack,
// benchNap, startRegen, lentLight).
//
//   WAKE EVERYONE UP       the fight (js/foes/saint*.js). A loss ends the event, not the run (RoadEv.afterLoss).
//   SIT DOWN FOR A MINUTE  the hero has to stay awake. Awake: her blanket, or 30% health if they have it. Asleep: the enemies go first
//                          in the next fight.
//   KEEP WALKING           nothing.
// She remembers: Bank.story.saintMet = { how: 'won' | 'lost' | 'woke' | 'slept' | 'back', won, lost }.

// ---------------------------------------------------------------- her boons (only beating her offers them), and the blanket
Object.assign(BOONS, {
  qnFull:  { party: true, tier: 2, set: true, own: 'THE SAINT', count: true, name: 'Full Moon', text: "On every 4th turn a fighter takes, their attacks deal 75% more damage.", mod: { fullTurn: 4, fullMul: 0.75 } },
  qnGive:  { party: true, tier: 2, set: true, own: 'THE SAINT', name: 'Give It Back', text: "When a hit takes more than 20% of a fighter's max HP, their next attack deals 50% more damage.", mod: { giveBack: 0.5 } },
  qnNap:   { party: true, tier: 2, set: true, own: 'THE SAINT', name: 'Sleep It Off', text: 'Each time one of your fighters starts a turn, everyone on the bench heals 5% of their max HP.', mod: { benchNap: 0.05 } },
  kBlanket: { party: true, keep: true, set: true, tier: 2, name: 'Her Blanket', text: 'Everyone starts each fight with Regen for 3 turns.', mod: { startRegen: 3 } },
});
const QUIET_BOONS = ['qnFull', 'qnGive', 'qnNap'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a full moon with its seas, and two stars
    qnFull: ['s..............', '.....wwwww.....', '...wwwyyyyww...', '..wwyyyyygyyw..', '..wyyggyyyyyy..', '.wyygggyyyyyyg.', '.wyyyggyyyygyg.', '.wyyyyyyyyyygg.', '.wyygyyyggyyyg.', '..yyyyyyggyyg..', '..gyyyyyyyygg..', '...ggyyyyggg...', '.....ggggg.....', 's.............s', '.............sS'],
    // a ring of light coming back the way it went, its point first
    qnGive: ['....wwyyyy.....', '..wwyy..yyyg...', '.wyy.......gg..', '.wy.........g..', 'wy..........gg.', 'wy...........g.', 'yy...........g.', 'yy..w........g.', '.y.ww.......gg.', '.yyww.......g..', '.wwwwww....gg..', '..wwww...ggg...', '...ww..ggg.....', '....w..........', '...............'],
    // a moon lying down, asleep
    qnNap: ['..........sss..', '............s..', '...........s...', '......ss..sss..', '.......s.......', '......ss.......', '...............', '.w...........w.', '.wy.........yg.', '.wyy.......yyg.', '..yyyy...yyyg..', '..gyyyyyyyyyg..', '...ggyyyyygg...', '.....ggggg.....', '...............'],
    // a folded blanket with a stripe down it
    kBlanket: ['...............', '...............', '...............', '...ssssssssss..', '..sSSSSSooSSSs.', '..sSSSSSooSSSS.', '..SSSSSSOOSSSd.', '..ddddddddddd..', '..sssssssoosss.', '..SSSSSSSooSSS.', '..SSSSSSSOOSSd.', '..dddddddddddd.', '.OOOOOOOOOOOOO.', '...............', '...............'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- the Night Lamp, for the healer: what is left of her moon, round a lantern
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.nightLamp = NEW_WEAPONS.nightLamp = { name: 'The Night Lamp', slot: 'weapon', who: 'healer', rar: 4, relic: true, own: 'THE SAINT', stat: { mag: 28, hp: 24 },
    fx: { lentLight: 0.2 }, text: 'The last ally Celestia healed glows and deals 20% more damage until an attack hurts them.',
    fx5: { lentLight: 0.3 }, text5: 'The last ally Celestia healed glows and deals 30% more damage until an attack hurts them.', embers: 200 };
  ITEMS.relic_nightLamp = { name: 'Relic: The Night Lamp', rar: 4, kind: 'relic', gear: 'nightLamp' };
}
// Its shape: black wood, and the lamp hung inside a thin ivory moon
if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.nightLamp = { wood: ['#10101c', '#262a46', '#444c74', '#8890b8'], brass: ['#7a4c38', '#e0a860', '#ffe4b4', '#fffbea'], lamp: ['#e0a860', '#ffe4b4', '#fffbea', '#ffffff'], cage: 'qnMoon', crook: 'none', bells: 0, tassel: ['#3a0c1c', '#6e1a34', '#a83850', '#e08a90'] };
if (typeof lookLantern === 'function') {
  const qnLantern0 = lookLantern;
  lookLantern = function (G, R, p) {
    qnLantern0(G, R, p); const L = Looks.of('healer'); if (!L || L.cage !== 'qnMoon') return;
    const I = Looks.ramp(L.brass), lit = Looks.ramp(L.lamp), W = Looks.ramp(L.wood), C = Looks.ramp(L.tassel), g = clamp(p.glow, 0, 1), c = G.lamp, t = G.top, a0 = Math.atan2(t.y - c.y, t.x - c.x);
    // the moon: thick behind the lamp and away from the staff, its two points coming round to the top
    const P = []; for (let i = 0; i <= 14; i++) { const a = a0 + 0.62 + (TAU - 1.24) * i / 14; P.push({ x: c.x + Math.cos(a) * 7, y: c.y + Math.sin(a) * 7 }); }
    prPart(); prNoRim(); prCap(t, { x: lerp(t.x, c.x, 0.4), y: lerp(t.y, c.y, 0.4) - 0.6 }, 0.8, 0.6, W);
    prPart(); prChain(P, P.map((_, i) => 0.2 + 1.35 * Math.pow(Math.sin(Math.PI * i / 14), 1.2)), I, 0.6); for (let i = 5; i < 10; i++) prDot({ x: c.x + (P[i].x - c.x) * 1.12, y: c.y + (P[i].y - c.y) * 1.12 }, I.h);
    prPart(); prNoRim(); prEll(c, 1.7 + 0.5 * g, 1.9 + 0.5 * g, g > 0.2 ? lit : R.dim); prDot({ x: c.x - 0.5, y: c.y - 0.6 }, lit.h);
    const k = { x: c.x, y: c.y + 9 }; prPart(); prEll(k, 0.9, 0.9, C); prCap(k, { x: k.x - 0.8, y: k.y + 4 }, 0.9, 0.3, C); prDot({ x: k.x - 0.4, y: k.y + 1.6 }, C.h);
  };
}

// ---------------------------------------------------------------- what she remembers
function quietKeep(how) { const P = loPast() || {}; Bank.story.saintMet = { how, won: (P.won || 0) + (how === 'won' ? 1 : 0), lost: (P.lost || 0) + (how === 'lost' ? 1 : 0) }; twoMark('her', how); }

// ---------------------------------------------------------------- the event
const QUIET_CHANCE = 0.5;          // (how many runs have her once she has been met: her own dice, so the map stays as it was)
const quietFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 4; };          // (built for three levels over the act's usual)
function quietSpoils(s) {
  const got = { heartstone: 1 }, lamp = !Run.have().nightLamp; s.quietFirst = !((loPast() || {}).won);
  if (lamp) got.relic_nightLamp = 1; else got.heartstone = 2;
  s.quietLamp = lamp; Run.stow(got, 0); quietKeep('won');
  const R = RunUI.reward;
  if (R) {
    R.title = 'THE SAINT DEFEATED'; R.drops = (R.drops || []).concat(itemList(got));
    const left = QUIET_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left;
  }
}
const quietHer = 'THE SAINT';
ROAD_SCENES.lightsout = () => LightsOut;
ROAD_EVENTS.saintnight = {
  title: 'LIGHTS OUT', act: 6, scene: 'lightsout',
  when: s => RE.all5(s) && !!(Bank.story && Bank.story.cleared2) && quietFar(s) && twoDice(s, 'her', !loPast() || makeRng((s.seed * 6271 + 97) >>> 0)() < QUIET_CHANCE),
  talk: [],
  choices: [
    { label: 'Wake everyone up', go: 'fight',
      fight: { name: 'The Saint', kinds: ['saint'], kind: 'elite', field: 'hillsnight', calm: true },
      won: { fx: quietSpoils,
        get after() {
          const s = Run.s || {}, L = [];
          if (s.quietFirst) L.push(
            { say: 'Her moon goes out. She sits down on the road all at once, and puts a hand on the ground to stay sitting.' },
            { name: quietHer, text: "My legs won't get up. What is this?" },
            { who: 'healer', mood: 'surprised', text: "You're tired. When did you last sleep?" },
            { name: quietHer, text: "I don't think I have." },
            { say: "She's asleep before Celestia has found a blanket for her. All over the hill people are sitting up, and somebody asks what month it is." },
            { who: 'archer', mood: 'neutral', text: "I'll find out where that man's from. He looks like he could use somebody to walk him home." });
          else L.push(
            { say: 'Her moon goes out. She sits down on the road, and then she yawns.' },
            { name: quietHer, text: "Oh, I know this feeling now. Will you stay till I fall asleep?" },
            { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, cueWord: "blanket", text: "Here, take my blanket. I can share if it gets cold." },
            { say: "She's asleep before anyone can say goodbye, so they go past her quietly." });
          L.push(s.quietLamp ? { say: 'A piece of her moon is still lying on the road. Celestia hangs her lantern inside it, and it fits.' } : { say: 'There are two stones where she was sitting, and they are still warm.' });
          return L;
        },
        gain: s => (s.quietLamp ? 'The Night Lamp (for Celestia)  ·  +1 Heartstone' : '+2 Heartstones') + '  ·  one of her three boons' },
      lost: {
        get after() {
          quietKeep('lost');
          return [
            { name: quietHer, text: "There. You can lie down now." },
            { say: "It's morning when they wake up. There's a blanket over each of them, and everything hurts." },
            { who: 'healer', mood: 'hurt', text: 'Is everyone here? Can somebody count?' },
            { who: 'hero', mood: 'hurt', text: 'Five.' },
            { who: 'duelist', mood: 'bored', text: "I thought we won. I remember getting up and walking away." },
            { who: 'archer', mood: 'hurt', text: "I know. You were giving a speech. Keep it down, she's still up there." },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Sit down for a minute', go: 'rest', after: [],
      fx: s => { const ok = !!s.saintUp; s.quietGift = ok && !Run.owns('kBlanket'); if (!ok) s.foesFirst = true; else if (s.quietGift) RE.keep(s, 'kBlanket'); else RE.all(s, 0.3); quietKeep(ok ? 'woke' : 'slept'); },
      gain: s => (!s.saintUp ? 'The enemies go first in your next fight' : s.quietGift ? 'Keepsake: Her Blanket' : 'Everyone heals 30% of their max HP') },
    { label: 'Keep walking', go: 'back', fx: () => quietKeep('back'), after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[6] = DEST_EXTRA[6] || []; if (!DEST_EXTRA[6].includes('saint')) DEST_EXTRA[6].push('saint'); }

// ---------------------------------------------------------------- what they look like in a fight
// (the one wearing the lamp's light: a small moon over their shoulder, for as long as they have it)
if (typeof STATUS_ART !== 'undefined') STATUS_ART.qnGlow = { pal: { a: '#fffbea', b: '#ffe4b4', c: '#e0a860' }, rows: ['..aabb..', '.ab.....', 'ab......', 'ab...c..', 'bb......', 'bbc....c', '.bbc..cc', '..bccc..'] };
if (typeof GLOSSARY !== 'undefined') { const e = { id: 'qnGlow', name: 'Lamplight', icon: 'qnGlow', short: 'Deals more damage until an attack hurts them.', full: "From the Night Lamp. The last fighter Celestia healed deals 20% more damage (30% when the lamp is fully tempered), until an attack hurts them." }; GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
function qnStatuses(F, u, add) { if (F.qnLit && F.qnLit.u === u && !F.qnLit.by.down) add('qnGlow'); }
if (typeof BoonPop !== 'undefined') {
  const e0 = BoonPop.event;
  BoonPop.event = function (V, e) {
    if (e.type !== 'boonHit' || !['lampLit', 'lampOut'].includes(e.kind)) return e0.call(this, V, e);
    const u = e.unit, t = e.t, c = SigFx.body(V, u);
    if (e.kind === 'lampLit') { const a = SigFx.body(V, e.from); Fx.kind('qnLend', { x0: a.x, y0: a.y - 6, x1: c.x, y1: c.y - 8, u, t0: t + 0.15, life: 1.25 }); V.lights.push({ x: c.x, y: c.y, r: 56, col: [255, 226, 180], a: 0.4, t0: t + 0.7, life: 0.5 }); Sfx.play('saiBell', Math.max(0, t + 0.2 - V.F.t), { i: 3, soft: true }); }
    else { Fx.kind('qnDrop', { x: c.x, y: c.y - 12, t0: t + 0.05, life: 0.7 }); }
  };
  const qPut = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); }, MN = ['#fffbea', '#ffe4b4', '#e0a860', '#7a4c38'];
  // a little crescent goes from her lamp to them, over the heads of the others, and settles as a thin ring behind them
  FX_KINDS.qnLend = (q, e, u, dt) => {
    const k = clamp(dt / 0.55, 0, 1), s = smooth(k), pos = v => ({ x: lerp(e.x0, e.x1, v), y: lerp(e.y0, e.y1, v) - 30 * Math.sin(Math.PI * v) });
    if (k < 1) { for (let i = 0; i < 26; i++) { const v = s - i * 0.012; if (v < 0) break; const p = pos(v); if (hash2(i, Math.floor(dt * 24), 2831) > i / 26) qPut(q, p.x, p.y + 1.5 * Math.sin(i * 0.9), MN[Math.min(3, i >> 3)]); } const p = pos(s); for (let j = -5; j <= 5; j++) { const w = Math.sqrt(25 - j * j), h = Math.sqrt(Math.max(0, 20 - (j + 2) * (j + 2))); for (let i = -5; i <= 5; i++) if (Math.abs(i) <= w && !(Math.abs(i) < h && j < 3)) qPut(q, p.x + i, p.y + j, j > 2 ? MN[1] : MN[0]); } return; }
    const g = (dt - 0.55) / 0.7, n = 60, r = 13 + 3 * easeOut(g); for (let i = 0; i < n; i++) { if (hash2(i, 3, 2831) < g * 1.1 - 0.1) continue; const a = i / n * TAU; qPut(q, e.x1 + Math.cos(a) * r, e.y1 - 6 + Math.sin(a) * r * 0.36, MN[Math.min(3, Math.floor(g * 3.4))]); }
  };
  // and it comes off them as a few motes when they are hurt
  FX_KINDS.qnDrop = (q, e, u) => { for (let i = 0; i < 14; i++) { const a = hash2(i, 1, 2833) * TAU, r = 6 + 12 * easeOut(u) * hash2(i, 2, 2833); if (hash2(i, 4, 2833) < u) continue; qPut(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.5 + 16 * u * u, MN[Math.min(3, 1 + Math.floor(u * 3))]); } };
}

// ---------------------------------------------------------------- auto-battle: what they are worth to it
{
  const sa = typeof sigAuto === 'function' ? sigAuto : null;
  if (sa) sigAuto = function (F, u, id, m, t) {
    let v = sa(F, u, id, m, t); if (!m || !m.blows || !t) return v; const M = F.mods;
    // the Night Lamp: healing somebody who can use the light
    if (m.ally) { const k = modsOf(F, u).lentLight; if (k && m.blows.some(b => b.heal) && t !== u && !(F.qnLit && F.qnLit.u === t)) v += k * Math.max(t.st.str, t.st.mag) * DMG_K * 1.5; return v; }
    if (t.side !== 'enemy' || !(M.fullTurn || M.giveBack)) return v;
    const sum = m.blows.reduce((n, b) => n + (b.str || b.mag ? fightDamage(u, t, b, m, 1, F.K) : 0), 0); if (!sum) return v;
    if (M.fullTurn && (u.cnt || {}).fullTurn >= M.fullTurn) v += sum * M.fullMul;          // the full moon is for the heaviest thing they have
    if (M.giveBack && u.qnOwed) v += sum * M.giveBack;
    return v;
  };
}
