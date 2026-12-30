'use strict';
// THE TOLL (plan 44 section 4.6, plan 45 section 6; 2026-12-13): how the Collector is met on area 2 act 3's road, what he
// gives, what he takes, and the score he keeps. His voice: polite, and very curious. The scene and the picking of his
// weapons: js/scene-toll.js. The rules of what he gives: js/engine.js (cqBoost, cqGuarded, cqActEnd, cqComeBack, cqHealNext).
//
// Two ways through it, and one question:
//   SHOW HIM             the fight (js/foes/collector*.js), with three of his weapons they pick themselves. A loss ends the
//                        event, not the run (RoadEv.afterLoss). Each weapon fought offers its own boon.
//   PAY THE TOLL         he takes one spare piece of gear and looks after it: he gives it back when he is beaten.
//   ASK ABOUT THE WOODEN SWORD   a talk, once ever, then back to the choice.
// He remembers: Bank.story.collector = { how: 'won' | 'lost' | 'paid' | 'free', won, lost, beat: the weapons beaten,
// asked, token: the last skill he took in a fight he won, gear: what he has of theirs }.

// ---------------------------------------------------------------- his boons, one from each weapon
const COLLECT_BOON = { 1: 'followThru', 2: 'comesBack', 3: 'shutDoor', 5: 'snag', 6: 'caughtYou', 7: 'neverTwice', 8: 'stuckFast', 9: 'lastWord' };
{
  const B = (name, text, mod) => ({ party: true, tier: 2, set: true, own: 'THE COLLECTOR', name, text, mod });
  Object.assign(BOONS, {
    followThru: B('Follow Through', 'Each hit after the first in one move does 8% more damage than the hit before it.', { followThru: 0.08 }),
    comesBack: B('Comes Back', "Each fighter's first attack in a fight hits again at the start of their next turn, for half the damage.", { comesBack: 0.5 }),
    shutDoor: B('Shut the Door', 'Each fighter takes 15% less damage from the enemy they attacked last.', { shutDoor: 0.15 }),
    snag: B('Snag', 'A clean block removes one good effect from the enemy. If it has none, that fighter gets 1 Focus. Once per enemy move.', { snag: 1 }),
    caughtYou: B('Caught You', 'Once each fight, when a hit would knock out a fighter, the ally with the most HP takes that hit instead, at half damage.', { caughtYou: 0.5 }),
    neverTwice: B('Never Twice', "A move does 15% more damage if that fighter did not use it on their last turn.", { neverTwice: 0.15 }),
    stuckFast: B('Stuck', "Once each fight, a clean block on the last hit of an enemy's move makes it lose its next turn. A boss's next turn comes later instead.", { stuckFast: 0.5 }),
    lastWord: B('Last Word', 'A fighter who acts right before an enemy does 20% more damage.', { lastWord: 0.2 }),
  });
}
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // three crescents, each bigger than the last
    followThru: ['...........ww..', '.........wwss..', '.......wwss....', '...w..wss....w.', '..ws.wss...wws.', '.ws..ws..wwss..', '.ws.wss.wwss...', '.ws.ws..wss....', '..wswss.wss....', '...w.ws.wwss...', '.....wss.wwss..', '......wss..wws.', '.......wwss..w.', '.........wwss..', '...........ww..'],
    // the weight, out and round on its rope
    comesBack: ['....IIIIIII....', '..III.....III..', '.II.........II.', '.I...........I.', 'II...........II', 'I.............I', 'I.............I', 'I..........I..I', 'II........II.II', '.I.......IIIII.', '.II.......III..', '..oo.......I...', '.oooo..........', 'ooowoo.........', '.oooo..........'],
    // the tower shield, its sun on it
    shutDoor: ['....ggggggg....', '..gggrrrrrggg..', '..grrrrrrrrrg..', '..grrrrgrrrrg..', '..grrrrgrrrrg..', '..grrgrgrgrrg..', '..grrrgyggrrg..', '..grggyyyggrg..', '..grrrgyggrrg..', '..grrgrgrgrrg..', '..grrrrgrrrrg..', '..grrrrgrrrrg..', '..grrrrrrrrrg..', '..gggrrrrrggg..', '....ggggggg....'],
    // a hook, with somebody's charm on it
    snag: ['....wwwww......', '...wss..sw.....', '..ws.....sw....', '..ws......s....', '.........ss....', '.........ws....', '.........ws....', '...mmm...ws....', '..mmymm..ws....', '..mymym..ws....', '..mmymm..ws....', '...mmm...bb....', '.........bB....', '........bbbb...', '.........mm....'],
    // one hand with another caught by the wrist
    caughtYou: ['...........bb..', '..........bbb..', '.........nnb...', '....nn..nnn....', '...nnnnnnn.....', '...nNnnnn......', '..nnNnnNn......', '..nnnNnnnn.....', '..nnnnnNnn.....', '..nnnnNnn......', '...nnnnn.......', '...nnn.........', '..vvv..........', '.vvv...........', '.vv............'],
    // a staff, and the mark of where it was before
    neverTwice: ['.w..........d..', 'wsw........ddd.', '.ss........dd..', '..ss......dd...', '...ss....dd....', '....ss..dd.....', '.....ssdd......', '......ss.......', '.....ddss......', '....dd..ss.....', '...dd....ss....', '..dd......ss...', '.dd........ss..', 'ddd........wsw.', '.d..........w..'],
    // the axe, in up to its eye
    stuckFast: ['..........bb...', '.........bb....', '..www...bb.....', '.wsssswbb......', '.wssssssb......', 'wssssssS.......', 'wsssssSS.......', 'wssssSS........', 'wsssSSSS.......', '.wsSSSS........', 'ooooSSoooooo...', '.oooooooooooo..', '..ooooOoooooo..', '....ooooOoo....', '......oo.......'],
    // the chain whip, its dart coming down last
    lastWord: ['w..............', 'ww.............', '.ws..ssss......', '..ssss..sss....', '...s......ss...', '...s..sss..s...', '..s..s..ss..s..', '..s..s...s..s..', '..s..ss..s..s..', '...s..sss..ss..', '...ss....sss...', '....ssssss.bb..', '............bb.', '.............bb', '..............B'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- three weapons of his, cut down to fit them: the next one each time he is beaten
const COLLECT_WEAPONS = ['crescentEdge', 'hookFoil', 'ropeLantern'];
if (typeof NEW_WEAPONS !== 'undefined') {
  const W = (id, o) => { GEAR[id] = NEW_WEAPONS[id] = Object.assign({ slot: 'weapon', rar: 4, relic: true, own: 'THE COLLECTOR', embers: 200 }, o); ITEMS['relic_' + id] = { name: 'Relic: ' + o.name, rar: 4, kind: 'relic', gear: id }; };
  W('crescentEdge', { name: 'Crescent Edge', stat: { str: 30, def: 6 }, fx: { counterAll: 0.6 }, text: 'Counters strike all other enemies for 60% damage. A lone enemy takes 30% more damage.', fx5: { counterAll: 1 }, text5: 'Counters strike all other enemies for full damage. A lone enemy takes 50% more damage.' });
  W('hookFoil', { name: 'Hook Foil', who: 'duelist', stat: { str: 28, crit: 6 }, fx: { markStay: 1 }, text: 'When Simon spends his Marks, 1 stays on the target.', fx5: { markStay: 2 }, text5: 'When Simon spends his Marks, 2 stay on the target.' });
  W('ropeLantern', { name: 'Lantern on a Rope', who: 'healer', stat: { mag: 28, res: 8 }, fx: { healNext: 0.4 }, text: "Celestia's single-target heals also heal the weakest other ally for 40% as much.", fx5: { healNext: 0.7 }, text5: "Celestia's single-target heals also heal the weakest other ally for 70% as much." });
}
if (typeof WEAPON_LOOKS !== 'undefined') {
  const STEEL = ['#1a1826', '#4c4c60', '#9a9cb2', '#eef0fa'], BRONZE = ['#3a2410', '#8a5a24', '#c8924a', '#ffdca0'];
  // the halberd's crescent on a sword's grip: a great curved edge out to one side, open behind it; its red tassel
  WEAPON_LOOKS.crescentEdge = { blade: { half: [[0, 1.2, 1], [0.1, 1.6, 1], [0.34, 2.0, 1], [0.6, 2.2, 1], [0.86, 1.6, 1], [1, 0.2, 1]], core: [0.1, 0.5] }, steel: STEEL, guard: BRONZE, grip: '#4a2416', soul: ['#5a0f1c', '#c03040', '#ff9a8a'], x: ['cqCrescent'] };
  // a thin blade with the hooked sword's hook for a tip, and its crescent guard over the hand; its green tassel
  WEAPON_LOOKS.hookFoil = { len: 25, w: 0.95, blade: 'straight', guard: 'none', steel: STEEL, guardC: BRONZE, core: ['#12402c', '#2f8a5c', '#7ad8a0', '#e0ffe8'], x: ['cqHook'] };
  // the meteor hammer's rope, with a lantern where the weight was; its blue tassel
  WEAPON_LOOKS.ropeLantern = { wood: ['#22100e', '#5a3420', '#8a5a36', '#c8925c'], brass: STEEL, lamp: ['#2a4a9a', '#7ab0ff', '#d8ecff', '#ffffff'], cage: 'cqWeight', crook: 'none', bells: 0, tassel: ['#101c4a', '#2c4ca0', '#6a94e0', '#c8e0ff'] };
}
if (typeof lookSwordX === 'function') {
  const cqSwordX0 = lookSwordX;
  lookSwordX = function (H, T, P) {
    cqSwordX0(H, T, P);
    const X = P.lookX; if (!X || !X.includes('cqCrescent')) return;
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return;
    const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), g0 = 1.8, q = k => g0 + Math.max(1.5, L - g0) * k, S = P.lookR.s, G = P.lookR.g, C = P.lookR.c;
    // the edge: a half moon from near the guard to past the tip, its two horns standing clear of the blade
    const M = []; for (let i = 0; i <= 8; i++) { const a = i / 8; M.push([0.3 + 0.82 * a, 2.0 + 4.4 * Math.sin(Math.PI * (0.06 + 0.88 * a))]); }
    prPart(); prChain(M.map(([k, w]) => at(q(k), -w)), M.map((m, i) => 0.35 + 1.15 * Math.sin(Math.PI * i / 8)), S); for (let i = 1; i < 8; i++) prDot(at(q(M[i][0]), -M[i][1] - 0.9), S.h);
    prPart(); prCap(at(q(0.36), -1), at(q(0.4), -4.4), 0.6, 0.6, G); prPart(); prCap(at(q(0.82), -1), at(q(0.86), -5), 0.6, 0.6, G);
    const e = at(-3); prPart(); prEll(e, 1.1, 1.1, C); prCap(e, { x: e.x - 1.4, y: e.y + 5 }, 1, 0.5, C); prDot({ x: e.x - 0.8, y: e.y + 2.6 }, C.h);
  };
}
if (typeof lookRapier === 'function') {
  const cqRapier0 = lookRapier;
  lookRapier = function (at, L) {
    cqRapier0(at, L); if (!(L.x || []).includes('cqHook')) return;
    const S = Looks.ramp(L.steel), G = Looks.ramp(L.guardC), C = Looks.ramp(L.core), n = L.len;
    prPart(); prChain([at(n - 2), at(n + 2, 0.4), at(n + 3.4, 2.6), at(n + 1.6, 4.6), at(n - 1, 4.4)], [0.8, 0.9, 0.9, 0.8, 0.3], S); prDot(at(n + 3.2, 1.8), S.h); prDot(at(n - 0.6, 4.6), S.h);
    prPart(); prChain([at(4.6, -4.6), at(1.6, -5), at(-1.4, -4), at(-3, -1.6)], [0.3, 0.9, 0.9, 0.5], G); prDot(at(1.6, -5.4), G.h);          // the crescent over his knuckles
    const e = at(-3.2, 0.6); prPart(); prEll(e, 1, 1, C); prCap(e, { x: e.x - 1, y: e.y + 4.6 }, 0.9, 0.4, C); prDot({ x: e.x - 0.6, y: e.y + 2.4 }, C.h);
  };
}
if (typeof lookLantern === 'function') {
  const cqLantern0 = lookLantern;
  lookLantern = function (G, R, p) {
    cqLantern0(G, R, p); const L = Looks.of('healer'); if (!L || L.cage !== 'cqWeight') return;
    const I = Looks.ramp(L.brass), lit = Looks.ramp(L.lamp), W = Looks.ramp(L.wood), C = Looks.ramp(L.tassel), g = clamp(p.glow, 0, 1), LR = g > 0.25 ? lit : R.dim, c = G.lamp, t = G.top;
    // the rope: three turns round the head of the staff, then over to the lamp
    prPart(); prNoRim(); for (const k of [0.06, 0.12, 0.18]) { const q = { x: lerp(t.x, G.butt.x, k), y: lerp(t.y, G.butt.y, k) }; prCap({ x: q.x - 1.2, y: q.y + 0.4 }, { x: q.x + 1.2, y: q.y - 0.4 }, 0.7, 0.7, W); }
    prPart(); prNoRim(); prChain([t, { x: lerp(t.x, c.x, 0.5), y: Math.min(t.y, c.y) - 1.4 }, { x: c.x, y: c.y - 3.6 }], [0.7, 0.7, 0.7], W);
    // the weight, hollow now: an iron ball with its spikes on, and the flame showing through the cuts in it
    prPart(); prEll(c, 3.4, 3.4, I, 0.5); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.4; prPart(); prCap({ x: c.x + Math.cos(a) * 2.8, y: c.y + Math.sin(a) * 2.8 }, { x: c.x + Math.cos(a) * 4.8, y: c.y + Math.sin(a) * 4.8 }, 0.8, 0.25, I); }
    prPart(); for (const x of [-1.5, 0, 1.5]) prLine({ x: c.x + x, y: c.y - 1.5 }, { x: c.x + x, y: c.y + 1.5 }, g > 0.6 ? LR.h : LR.l, true); prDot({ x: c.x - 1.6, y: c.y - 2.4 }, I.h);
    const k = { x: c.x, y: c.y + 4.4 }; prPart(); prEll(k, 1, 1, C); prCap(k, { x: k.x - 0.8, y: k.y + 4 }, 0.9, 0.4, C); prDot({ x: k.x - 0.4, y: k.y + 2 }, C.h);
  };
}

// ---------------------------------------------------------------- the score
const collPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.collector) || null;
const collAll = () => Object.assign({ won: 0, lost: 0, beat: [] }, collPast() || {});
function collKeep(o) { Bank.story.collector = Object.assign(collAll(), o); }
// the piece he would take: the plainest one nobody has on (never a relic, never what they set out with)
function collSpare() {
  if (typeof Bank === 'undefined' || !Bank.gear) return null;
  const s = typeof Run !== 'undefined' && Run.s;
  const worn = new Set(s?.spareGear ? [s, ...s.party].flatMap(m => m.gear.map(p => p.uid)) : []);
  return Bank.gear.filter(p => GEAR[p.id] && !GEAR[p.id].relic && !GEAR[p.id].base && !Bank.wearer(p.uid) && !worn.has(p.uid)).sort((a, b) => (GEAR[a.id].rar || 0) - (GEAR[b.id].rar || 0) || a.lv - b.lv || a.uid - b.uid)[0] || null;
}
function collPay(s) {
  const p = collSpare(); s.tollGear = null;
  if (!p) { collKeep({ how: 'free' }); return; }
  const had = collAll().gear || [];
  if (s.spareGear) s.spareGear = s.spareGear.filter(q => q.uid !== p.uid);
  Bank.gear = Bank.gear.filter(q => q !== p); s.tollGear = GEAR[p.id].name; collKeep({ how: 'paid', gear: had.concat({ id: p.id, lv: p.lv }) });
}

// ---------------------------------------------------------------- the event
const COLLECT_CHANCE = 0.5;          // (how many runs have him at all: his own dice, so the map stays as it was)
const collFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 4; };          // (built for two levels over the act's usual)
const COLLECT_EIGHT = [1, 2, 3, 5, 6, 7, 8, 9];
const collPicks = s => (s && s.tollPicks && s.tollPicks.length === 3 ? s.tollPicks : [1, 7, 9]);
function collSpoils(s) {
  const P = collAll(), picks = collPicks(s), next = COLLECT_WEAPONS.find(id => !Run.have()[id]), got = { heartstone: next ? 1 : 2 };
  if (next) got['relic_' + next] = 1;
  s.collWeapon = next || null; Run.stow(got, 0);
  // what he was looking after comes back
  const back = (P.gear || []).filter(p => GEAR[p.id]); for (const p of back) Bank.gear.push({ uid: Bank.uid++, id: p.id, lv: p.lv || 0 });
  s.collBack = back.map(p => GEAR[p.id].name);
  collKeep({ how: 'won', won: P.won + 1, beat: [...new Set(P.beat.concat(picks))], gear: [] });
  const R = RunUI.reward;
  if (R) {
    R.title = 'THE COLLECTOR DEFEATED'; R.drops = (R.drops || []).concat(itemList(got));
    const left = picks.map(w => COLLECT_BOON[w]).filter(id => id && !Run.owns(id)); if (left.length) R.boons = left;
  }
}
const collHim = 'THE COLLECTOR';
ROAD_SCENES.toll = () => Toll;
ROAD_EVENTS.collector = {
  title: 'THE TOLL', act: 6, scene: 'toll',
  when: s => RE.all5(s) && collFar(s) && makeRng((s.seed * 5171 + 83) >>> 0)() < COLLECT_CHANCE,
  talk: [],
  choices: [
    { label: 'Show him', go: 'fight',
      get fight() { return { name: 'The Collector', kinds: ['collector'], kind: 'elite', cqPicks: collPicks(Run.s) }; },
      won: { fx: collSpoils,
        get after() {
          const s = Run.s, P = collAll(), w = s && s.collWeapon, L = [
            P.won > 2 ? { name: collHim, text: "I watched your feet that time and I still missed it. Would you show me the last step again?" }
              : P.won > 1 ? { name: collHim, text: "You caught me on the same side twice. How did you get round my guard?" }
                : { name: collHim, text: "I haven't had to sit down like this in eleven years. How did you get past me at the end?" },
            { who: 'duelist', mood: 'tired', friends: { archer: 'soft' }, cueWord: "idea", text: 'Honestly? No idea.' },
            { name: collHim, text: "I'll try it slowly later. You've more than paid your toll." },
          ];
          if (w === 'crescentEdge') L.push({ name: collHim, text: 'Please take this, it was the end of my halberd. I cut it down to a sword while you were getting your breath back.' }, { who: 'hero', mood: 'surprised', text: "Don't you need it?" }, { name: collHim, text: 'I still have the pole. I can put something else on that.' });
          else if (w === 'hookFoil') L.push({ name: collHim, text: "This one is for you. It's one of my hooked swords, and I made the blade thin because I've seen how you stand." }, { who: 'duelist', mood: 'surprised', text: 'This is really good. How long did it take you?' }, { name: collHim, text: "I started it the day after you were here last time." });
          else if (w === 'ropeLantern') L.push({ name: collHim, text: 'I took the weight off my rope and put a lamp in it. It swings from one person to the next, so I thought it would suit you.' }, { who: 'healer', mood: 'surprised', text: 'You made this for me? We were fighting you a minute ago.' }, { name: collHim, text: 'Yes, and you were looking after everybody the whole time. I noticed that.' });
          else L.push({ name: collHim, text: "Can I pick them? My friend likes the ones with the little holes in." }, { who: 'mage', mood: 'happy', text: 'Stones are great, thank you.' });
          if (s && s.collBack && s.collBack.length) L.push({ say: `He gives back what he took as a toll, too: ${s.collBack.join(', ')}. It has been cleaned.` });
          return L;
        },
        gain: s => (s.collWeapon ? GEAR[s.collWeapon].name + '  ·  +1 Heartstone' : '+2 Heartstones') + (s.collBack && s.collBack.length ? '  ·  Got back ' + s.collBack.join(', ') : '') },
      lost: {
        get after() {
          // (the last skill he had hold of when it ended: he is still practising it the next time)
          const F = typeof App !== 'undefined' && App.F, c = F && F.units.find(u => u.kind === 'collector'), q = c && (c.mem.cqCaught || []).slice(-1)[0], P = collAll();
          collKeep({ how: 'lost', lost: P.lost + 1, token: (q && q.id) || P.token || null });
          return [
            { name: collHim, text: "That's enough, I think. Please don't get up yet." },
            { who: 'mage', mood: 'hurt', text: "Do we have to leave our weapons here? I told you we should've shown him the spoon." },
            { name: collHim, text: "Only if you want to. I'd much rather you kept them and came back for another try." },
            { say: 'He picks up a snapped sword, wipes the dust off it and puts it with the others beside the road.' },
            q && MOVES[q.id] ? { name: collHim, text: `I'd like to practise ${MOVES[q.id].name} for a while, if that's all right. I've nearly got it.` } : { name: collHim, text: "That last move of yours, the one I caught. I'd like to see how it ends." },
            { who: 'healer', mood: 'tired', text: "Give us a chance to practise it first." },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Pay the toll', go: 'pay', fx: collPay, after: [], gain: s => (s.tollGear ? 'The Collector has your ' + s.tollGear + '. Beat him to get it back' : 'Nothing to pay') },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[6] = DEST_EXTRA[6] || []; if (!DEST_EXTRA[6].includes('collector')) DEST_EXTRA[6].push('collector'); }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.collector = COLLECT_WEAPONS.map(id => 'relic_' + id).concat('heartstone'); ROAD_BOSS.collector = true; }

// ---------------------------------------------------------------- what his boons look like in a fight
if (typeof BoonPop !== 'undefined') {
  const e0 = BoonPop.event, KINDS = ['round', 'snag', 'stuck', 'caught', 'back', 'swing'];
  BoonPop.event = function (V, e) {
    if (e.type !== 'boonHit' || !KINDS.includes(e.kind)) return e0.call(this, V, e);
    const u = e.unit, c = SigFx.body(V, u), a = e.from ? SigFx.body(V, e.from) : c, t = e.t, d = q => Math.max(0, t + q - V.F.t), dir = Math.sign(c.x - a.x) || 1;
    if (e.kind === 'round') {          // the counter's edge goes on through the rest of them
      Fx.kind('clMoon', { x: c.x, y: c.y, dir, t0: t + 0.06, life: 0.4 }); V.lights.push({ x: c.x, y: c.y, r: 46, col: [255, 190, 170], a: 0.35, t0: t + 0.1, life: 0.16 });
      SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + 0.13, e.from, 'good', dir); Sfx.play('cqSwing', d(0.04));
    } else if (e.kind === 'snag') {          // a hook goes out on a green cord, and brings it back
      Fx.kind('clHook', { x0: c.x, y0: c.y, x1: a.x, y1: a.y, got: !!e.id, t0: t, life: 0.62 }); Sfx.play('cqTick', d(0)); Sfx.play(e.id ? 'cqHandBack' : 'cqTick', d(0.46));
      V.num(u, null, 0, e.id ? 'SNAGGED ' + (FX[e.id] && FX[e.id].name ? FX[e.id].name : e.id).toUpperCase() : '+1 FOCUS', 'word', t + 0.46);
    } else if (e.kind === 'stuck') {          // its weapon goes into the ground and stays there
      const f = SigFx.feet(V, u); Fx.kind('clBite', { x: f.x, y: f.y, t0: t + 0.04, life: 0.9 }); for (const s of [1, -1]) Fx.dust({ x: f.x, y: f.y, dir: s, n: 5, t0: t + 0.04 });
      V.shake = { t0: t, amp: 2.4, down: true, len: 0.22 }; V.num(u, null, 0, 'STUCK', 'word', t + 0.1); Sfx.play('cqThunkS', d(0.02));
    } else if (e.kind === 'caught') {          // the one who gets in the way of it: a line from one to the other, and the blow lands there
      Fx.kind('clCatch', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, t0: t, life: 0.5 }); SigFx.struck(V, { unit: u, dmg: e.dmg, killed: false }, t + 0.16, null, 'hurt', -1); V.num(e.from, null, 0, 'CAUGHT YOU', 'word', t + 0.1); Sfx.play('cqCaught', d(0.14));
    } else if (e.kind === 'back') {          // the same blow again, swinging back in from behind it on the end of a rope
      Fx.kind('clWeight', { x: c.x, y: c.y, dir: -dir, t0: t, life: 0.7 }); SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + 0.34, e.from, 'good', -dir);
      V.lights.push({ x: c.x, y: c.y, r: 50, col: [150, 180, 255], a: 0.4, t0: t + 0.34, life: 0.16 }); V.shake = { t0: t + 0.34, amp: 2.6, dir: -dir, len: 0.2 }; V.num(u, null, 0, 'COMES BACK', 'word', t + 0.4); Sfx.play('cqThunkS', d(0.34));
    } else Fx.kind('clSwing', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, t0: t, life: 0.55 });          // her lantern's light, from one of them to the next
  };
  const P = (q, x, y, c, a = 1) => { q.globalAlpha = a; chPut(q, x, y, c); };
  // a crescent of light passing through, thick in the middle, its horns trailing
  FX_KINDS.clMoon = (q, e, u) => {
    const k = 1 - Math.pow(1 - Math.min(1, u * 2), 3), X = e.x + e.dir * lerp(-30, 26, k), al = u > 0.5 ? (1 - u) * 2 : 1;
    for (let i = -30; i <= 30; i++) { const s = i / 30, w = 7 * Math.sqrt(1 - s * s) * (1 - 0.6 * u); for (let j = 0; j < w; j++) P(q, X + e.dir * (9 * (1 - s * s) - j), e.y + i, j < 1 ? '#ffffff' : j < w * 0.45 ? '#ffd8c8' : '#e0485a', al * (1 - j / (w + 3))); }
    q.globalAlpha = 1;
  };
  FX_KINDS.clHook = (q, e, u) => {
    const k = u < 0.4 ? smooth(u / 0.4) : 1 - smooth((u - 0.45) / 0.35), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - 14 * Math.sin(Math.PI * k), n = 34, al = u > 0.85 ? (1 - u) / 0.15 : 1; if (k <= 0) return;
    for (let i = 0; i < n; i++) { const s = i / n * k; P(q, lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s) - 14 * Math.sin(Math.PI * s), i % 2 ? '#7ad8a0' : '#2f8a5c', al); }
    const D = Math.sign(e.x1 - e.x0) || 1; for (const [i, j] of [[-1, 0], [0, 0], [1, 0], [2, 1], [3, 2], [3, 3], [2, 4], [1, 4], [0, 3]]) P(q, x + D * i, y + j, j < 2 ? '#ffffff' : '#9a9cb2', al);
    if (e.got && u > 0.4) for (let a = 0; a < 12; a++) { const r = 4 + (a % 2), b = a / 12 * TAU + u * 8; P(q, x + Math.cos(b) * r, y + 2 + Math.sin(b) * r, a % 3 ? '#ffe69c' : '#ffffff', al); }
    q.globalAlpha = 1;
  };
  // cracks run out from under it, and a ring of broken ground stands up round its feet
  FX_KINDS.clBite = (q, e, u) => {
    const k = smooth(Math.min(1, u / 0.14)), al = u > 0.6 ? (1 - u) / 0.4 : 1, h = 7 * Math.sin(Math.PI * Math.min(1, u * 1.4 + 0.12));
    for (let a = 0; a < 9; a++) {
      const b = a / 9 * TAU + 0.3 * hash2(a, 1, 9), L = (16 + 12 * hash2(a, 2, 9)) * k;
      for (let i = 5; i < L; i++) P(q, e.x + Math.cos(b) * i + 1.6 * Math.sin(i * 0.9 + a), e.y + Math.sin(b) * i * 0.34, i < L * 0.5 ? '#ffd0a0' : '#8a3a1e', al);
      for (let j = 0; j < h; j++) for (let i = -1; i <= 1; i++) P(q, e.x + Math.cos(b) * 15 + i, e.y + Math.sin(b) * 5 - j, i < 0 ? '#b2a090' : '#4a3a38', al);
    }
    q.globalAlpha = 1;
  };
  FX_KINDS.clCatch = (q, e, u) => {
    const k = smooth(Math.min(1, u / 0.3)), al = u > 0.5 ? (1 - u) * 2 : 1, r = 6 + 20 * u;
    for (let i = 0; i <= 50; i++) { const s = i / 50; if (s > k) break; const w = 2.6 * Math.sin(Math.PI * s) * (1 - u); for (let j = -w; j <= w; j++) P(q, lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s) + j, Math.abs(j) < 0.8 ? '#ffffff' : '#ffb46a', al); }
    for (let a = 0; a < 40; a++) P(q, e.x1 + Math.cos(a / 40 * TAU) * r, e.y1 + Math.sin(a / 40 * TAU) * r, '#ffe0b0', al * 0.8); q.globalAlpha = 1;
  };
  FX_KINDS.clWeight = (q, e, u) => {
    const g = Math.min(1, u / 0.486), a = lerp(-2.2, 0, g * g), R = 62, at = b => ({ x: e.x + e.dir * R * (1 - Math.cos(b)) * 0.9, y: e.y + R * Math.sin(b) }), c = at(a), al = u > 0.7 ? (1 - u) / 0.3 : 1, f = u > 0.486 ? (u - 0.486) / 0.5 : 0;
    for (let i = 1; i < 26 && !f; i++) { const b = at(a - i * 0.03); P(q, b.x, b.y, i < 9 ? '#c8e0ff' : '#4a74c8', 1 - i / 28); P(q, b.x, b.y + 1, i < 9 ? '#8ab4ff' : '#2c4ca0', 1 - i / 28); }
    if (f < 0.5) for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const r = Math.hypot(i, j); if (r < 4.4 || ((!i || !j) && r < 6.5)) P(q, c.x + i, c.y + j, i + j < -4 ? '#eef0fa' : i + j < 1 ? '#80829a' : '#2a2a3a', al * (1 - f)); }
    if (f) for (let s = 0; s < 16; s++) { const b = s / 16 * TAU, L = (s % 2 ? 12 : 24) * Math.min(1, f * 2.4); for (let i = L * Math.max(0, f * 1.6 - 0.5); i < L; i++) P(q, e.x + Math.cos(b) * i, e.y + Math.sin(b) * i, i < L * 0.5 ? '#ffffff' : '#8ab4ff', al); }
    q.globalAlpha = 1;
  };
  FX_KINDS.clSwing = (q, e, u) => {
    const k = smooth(Math.min(1, u / 0.7)), al = u > 0.7 ? (1 - u) / 0.3 : 1, at = s => ({ x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) + 18 * Math.sin(Math.PI * s) });
    for (let i = 0; i < 24; i++) { const s = k - i * 0.014; if (s < 0) break; const p = at(s); P(q, p.x, p.y, i < 4 ? '#ffffff' : i < 12 ? '#d8ecff' : '#7ab0ff', al * (1 - i / 25)); if (i < 3) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(q, p.x + a, p.y + b, '#d8ecff', al); }
    q.globalAlpha = 1;
  };
}

// ---------------------------------------------------------------- auto-battle: what they are worth to it
{
  const sa = typeof sigAuto === 'function' ? sigAuto : null;
  if (sa) sigAuto = function (F, u, id, m, t) {
    let v = sa(F, u, id, m, t); const M = F.mods;
    if (!m || !m.blows || !t || t.side !== 'enemy' || m.ally || !(M.followThru || M.neverTwice || M.comesBack)) return v;
    const H = m.blows.filter(b => b.str || b.mag), all = H.reduce((n, b) => n + fightDamage(u, t, b, m, 1, F.K), 0); if (!all) return v;
    if (M.followThru && H.length > 1) v += all * M.followThru * Math.min(H.length - 1, 5) / 2;
    if (M.neverTwice && u.cqMove != null && u.cqMove !== id) v += all * M.neverTwice;
    if (M.comesBack && !u.cqCame) v += all * M.comesBack * 0.6;
    return v;
  };
}
