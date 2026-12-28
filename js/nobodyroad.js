'use strict';
// SOMEONE ASLEEP (plan 51, sections 8 and 9; 2026-12-15): how the secret boss is found, what each of his forms pays, his three boons, and the weapon for whoever hit him
// last. The scene: js/scene-nobody.js. The fight: js/foes/nobody*.js. The weapons: js/weapons-nobody.js and weapons-nobody-fx.js. His clothes, cut for each of them: js/outfits.js.
//
// Nothing in the game says how to find him. From the first time area 2 is cleared, in its last two acts, any of these puts him at the next road stop (s.nobWay):
//   luck      now and then he is just there (much more often on the run after somebody left him a potion)
//   show      an elite beaten without one hit getting through: somebody claps, once
//   two       two secret bosses beaten in one run
//   seat      a campfire with one person too many at it, if you count them
//   whistle   three road stops passed up in one run: each time, a bit more of a tune from up the road
// And now and then, in any fight, somebody is leaning on something far back with his hands in his pockets. He is gone by the time you look again.
//
// Bank.story.nobody = { met, how: 'won' | 'lost' | 'bored' | 'fed' | 'back', won, lost, seen (the highest form fought), best (the highest form beaten), fed }
const nobPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.nobody) || null;
const nobField = s => (s && s.act === 5 ? 'ridge' : 'hills');

// ---------------------------------------------------------------- his boons (only beating him offers them)
Object.assign(FIGHT_MODS, { elseMul: 0, mineBack: 0, upAgain: 0 });
PARTY_MODS.push('elseMul', 'mineBack', 'upAgain');
Object.assign(BOONS, {
  nbElse: { party: true, tier: 2, set: true, own: '???', name: 'Do Something Else', text: "A fighter's skill deals 25% more damage when it isn't the one they used last.", mod: { elseMul: 0.25 } },
  nbMine: { party: true, tier: 2, set: true, own: '???', name: 'Mine Now', text: 'Once each fight, when a fighter blocks every hit of an attack CLEAN, the enemy takes all of its damage.', mod: { mineBack: 1 } },
  nbUp:   { party: true, tier: 2, set: true, own: '???', name: 'Five More Minutes', text: 'The first fighter knocked out in each fight gets back up after the next enemy turn, with 40% of their HP.', mod: { upAgain: 0.4 } },
});
const NOB_BOONS = ['nbElse', 'nbMine', 'nbUp'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // two different blades, crossed
    nbElse: ['.............ww', '.y..........wNw', '.yy........wNn.', '..yyg.....wNn..', '...yyg...wNn...', '....yyg.wNn....', '.....yywNn.....', '......wNg......', '.....wNnyg.....', '..b.wNn.yyg....', '..bbNn...yyg.b.', '...bb.....yybb.', '..bb.b.....bb..', '.bb.......b.bb.', '............b..'],
    // an open hand, and what it has caught
    nbMine: ['......r........', '.....rwr...r...', '...r.rwr..rr...', '...rrwwwrrr....', '....rwwwwr.....', '..rrwwwwwwrr...', '....rwwwwr.....', '.n..rrwwrr..n..', '.nn..r..r..nn..', '.nNn......nNn..', '..nNnnnnnnNn...', '..nNNNNNNNNn...', '...nNNNNNNn....', '....nNNNNn.....', '....nnnnnn.....'],
    // an alarm clock
nbUp: ['..kkk.....kkk..', '.kyyk.....kyyk.', '.kyk.kkkkk.kyk.', '..k.kwwwwwk.k..', '...kwwwkwwwk...', '..kwwwwkwwwwk..', '..kwwwwkwwwwk..', '..kwwwwkkkwwk..', '..kwwwwwwwwwk..', '..kwwwwwwwwwk..', '...kwwwwwwwk...', '....kwwwwwk....', '...kykkkkkyk...', '..kyk.....kyk..', '..kk.......kk..'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
{
  // Do Something Else
  const tb = twBoost; twBoost = function (F, a, b, beat) {
    const k = tb(F, a, b, beat), u = a.actor, m = a.move; if (!F.mods.elseMul || u.side !== 'hero' || a.counter || beat || !m.cost || m.ult || !(b.def.str || b.def.mag)) return k;
    if (a.nbElse == null) a.nbElse = !!u.nbLast && u.nbLast !== (m.name || ''); if (!a.nbElse) return k; fightBoonOnce(F, a, u, 'elseMul'); return k * (1 + F.mods.elseMul);
  };
  const fe = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = fe(F); if (!a || F.over) return r; const u = a.actor, m = a.move; if (u.side === 'hero') { if (m.cost && !m.ult && !a.counter) u.nbLast = m.name || ''; return r; }
    if (a.counter) return r;
    // Five More Minutes (first whoever was already lying there, so that nobody gets up in the turn that put them down)
    if (F.mods.upAgain && !F.nbUsed) {
      const h = F.nbWait; if (h && h.down && F.units.includes(h)) { F.nbUsed = true; h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * F.mods.upAgain)); h.next = F.now + 100 / h.spd; h.stag = 0; h.haste = h.slow = 0; h.fx = {}; fightEmit(F, 'boonRise', { unit: h, heal: h.hp }); fightBoon(F, h, 'upAgain'); }
      else F.nbWait = F.units.find(q => q.side === 'hero' && q.down) || null;
    }
    // Mine Now
    const B = a.nbIn || []; if (F.mods.mineBack && !F.nbMined && !u.down && B.length && B.length >= a.blows.filter(b => !b.def.beat).length && B.every(b => b.g === 'clean')) {
      const n = Math.round(B.reduce((s, b) => s + fightDamage(u, b.who, b.def, m, 1, F.K), 0)); if (n > 0) { F.nbMined = true; const h = B[B.length - 1].who; fightHurt(F, u, n); F.stats.dealt += n; fightEmit(F, 'boonHit', { unit: u, from: h, dmg: n, kind: 'mineBack' }); fightBoon(F, h, 'mineBack'); if (!F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); } }
    }
    return r;
  };
}
if (typeof BoonPop !== 'undefined') {
  const e0 = BoonPop.event; BoonPop.event = function (V, e) {
    if (e.type !== 'boonHit' || e.kind !== 'mineBack') return e0.call(this, V, e); const a = SigFx.body(V, e.from), c = SigFx.body(V, e.unit), T = 0.42;          // (a black hand's worth of it, thrown back)
    Fx.kind('nbThrow', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, hitBehind: e.unit, t0: e.t, fly: T, life: T + 0.5 }); Sfx.play('nobCloth', Math.max(0, e.t - V.F.t)); SigFx.struck(V, { unit: e.unit, dmg: e.dmg, killed: e.unit.down }, e.t + T, e.from, 'crit', 1);
  };
  const OIL = ['#9cfad8', '#6a8cf8', '#c87af0', '#f4f6ff'], px = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
  FX_KINDS.nbThrow = (q, e, u, dt, t) => {
    const k = clamp(dt / e.fly, 0, 1), at = v => ({ x: lerp(e.x0, e.x1, v), y: lerp(e.y0, e.y1, v) - 34 * Math.sin(Math.PI * v) }), g = k * k * (3 - 2 * k);
    if (k < 1) { for (let i = 60; i >= 0; i--) { const v = g - i * 0.008; if (v < 0) continue; const p = at(v), r = 6 * (1 - i / 62); if (hash2(i, Math.floor(t * 30), 3) < i / 80) continue; px(q, p.x - r / 2, p.y - r, '#0c0c14', Math.ceil(r), Math.ceil(r * 2)); if (i % 2) px(q, p.x, p.y - r, OIL[(i >> 1) % 4], 1, 2); } return; }
    const s = (dt - e.fly) / 0.5; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + 0.2 * hash2(i, 1, 9), L0 = 8 + 34 * easeOut(s), L1 = L0 + 22 * (1 - s); for (let d = L0; d < L1; d++) px(q, e.x1 + Math.cos(a) * d, e.y1 + Math.sin(a) * d * 0.8, d > L1 - 4 ? OIL[i % 4] : '#12121c', 2, 2); }
  };
}

// auto-battle: a skill that isn't the last one is worth that much more
if (typeof sigAuto === 'function') { const sa = sigAuto; sigAuto = function (F, u, id, m, t) { let v = sa(F, u, id, m, t); if (F.mods.elseMul && m && m.blows && m.cost && !m.ult && !m.ally && t && t.side === 'enemy' && u.nbLast && u.nbLast !== (m.name || '')) v += F.mods.elseMul * m.blows.reduce((n, b) => n + (b.str || b.mag ? fightDamage(u, t, b, m, 1, F.K) : 0), 0); return v; }; }

// ---------------------------------------------------------------- what is counted in the fight
// F.nobFrom: the form it started at. F.nobFell: somebody was knocked out in the last one. F.nobBurnt: whose burn (or poison) it was that finished him
function nobForms(F) { const u = nobOf(F); if (!u) return { from: 1, at: 1, beat: 0 }; const K = KITS[u.kind], at = K.four ? 4 : K.form || 1; return { from: F.nobFrom || 1, at, beat: F.over === 'won' ? at : at - 1 }; }
{
  const fu = fightUpdate; fightUpdate = function (F) {
    const r = fu(F), u = F.nobFrom === undefined ? nobOf(F) : null; if (u) { const K = KITS[u.kind]; F.nobFrom = K.four ? 4 : K.form || 1; if (F.nobFrom === 2) { nobMind(F).v = 3; } } else if (F.nobFrom === undefined) F.nobFrom = 0;
    if (F.nobFrom && !F.over && !F.nobFake && KITS[nobOf(F).kind].four && F.units.some(h => h.side === 'hero' && h.down)) F.nobFell = true; return r;
  };
  const em = fightEmit; fightEmit = function (F, type, o) { if (type === 'land' && o && o.act && o.blow && o.act.actor.side === 'enemy' && !o.act.counter && !o.blow.def.beat && (o.blow.tgt || o.act.target || {}).side === 'hero') (o.act.nbIn = o.act.nbIn || []).push({ who: o.blow.tgt || o.act.target, g: o.grade, def: o.blow.def });          // (who each of his hits was on, and how it was blocked)
    if (type === 'fxTick' && o && o.dmg > 0 && F.nobFrom && o.unit === nobOf(F) && o.unit.hp <= 0) F.nobBurnt = o.by || null; return em.apply(this, arguments); };
}
// who hit him last: whoever laid what finished him; or whose turn it was (a counter, a pair move too); or whoever blocked the last of his own
function nobLastHit(F) {
  const H = F.units.filter(h => h.side === 'hero'), up = H.filter(h => !h.down), b = F.nobBurnt; if (b && b.side === 'hero') return b;
  const a = F.act || F.lastAct, h = a && (a.actor.side === 'hero' ? a.actor : a.nbIn && a.nbIn.length && a.nbIn[a.nbIn.length - 1].who || a.target); return up.includes(h) ? h : up[0] || H[0];
}
// whether this fight gives its experience even though it was lost (js/main.js): his first form pays the moment it falls
const nobPays = F => !!F.nobFrom && F.nobFrom === 1 && nobForms(F).beat >= 1;
{ const xp = Levels.xpOf; Levels.xpOf = function (F, kind) { if (!F.nobFrom) return xp.call(this, F, kind); const out = {}, n = nobPays(F) ? NOB_PAY.xp : 0; for (const u of F.units) if (u.side === 'hero') out[u.kind] = n; for (const u of F.bench || []) if (out[u.kind] == null) out[u.kind] = Math.round(n * this.benchShare(u)); return out; }; }

// ---------------------------------------------------------------- what he pays
const NOB_PARTS = () => { const L = Object.keys(ITEMS).filter(id => ITEMS[id].rar === 3 && ITEMS[id].kind === 'part'), K = L.filter(id => Bank.seen && Bank.seen[ITEMS[id].from]); return K.length ? K : L; };          // (a rare one, from something they have met)
function nobKeep(how, B) { const P = nobPast() || {}; Bank.story.nobody = Object.assign({}, P, { met: true, how, won: (P.won || 0) + (how === 'won' ? 1 : 0), lost: (P.lost || 0) + (how === 'lost' ? 1 : 0), seen: Math.max(P.seen || 0, B ? B.at : 0), best: Math.max(P.best || 0, B ? B.beat : 0), fed: how === 'fed' }); }
// s.nobGot: { beat, at, last (a kind), weapon, fit, stones, part } for what is said after and the line of gains
function nobSpoils(s, F) {
  const B = nobForms(F), G = s.nobGot = { beat: B.beat, at: B.at, from: B.from, gold: 0 }, got = {}, paid = n => B.beat >= n && B.from <= n; let boons = 0;
  if (paid(1)) { G.gold = NOB_PAY.gold; s.gold += NOB_PAY.gold; got.heartstone = 1; G.stones = 1; }
  if (paid(2)) boons++;
  if (paid(3)) { boons++; const L = NOB_PARTS(), r = makeRng((s.seed * 6007 + s.n * 71) >>> 0); if (L.length) { const id = L[Math.floor(r() * L.length)]; got[id] = (got[id] || 0) + 1; G.part = id; } }
  if (B.beat >= 4) {
    const k = (F.nobWho || nobLastHit(F)).kind, id = NOB_WEAPON_OF[k]; G.last = k;
    if (!Bank.gear.some(p => p.id === id)) { Bank.add('relic_' + id, 1); G.weapon = id; if (!F.nobFell && typeof fitGive === 'function' && fitGive(k)) G.fit = k; }
    else if (typeof fitGive === 'function' && fitGive(k)) G.fit = k; else { got.heartstone = (got.heartstone || 0) + 2; G.stones = got.heartstone; }
  }
  Run.stow(got, 0); G.boons = NOB_BOONS.filter(id => !Run.owns(id)).length ? Math.min(boons, NOB_BOONS.filter(id => !Run.owns(id)).length) : 0; G.got = got; return G;
}
const NOB_WEAPON_OF = { hero: 'nobHero', mage: 'nobMage', duelist: 'nobDuelist', archer: 'nobArcher', healer: 'nobHealer' };
function nobGainLine(G) {          // (on a win the reward screen says the rest)
  const L = []; if (G.weapon) L.push('The weapon, for ' + KITS[G.last].name); if (G.fit) L.push('An outfit for ' + KITS[G.fit].name + ' (at the Gate)'); return L.join('  ·  ');
}
// the reward screen's picks: one of his boons, and then another if two of his forms gave one
function nobPicks(G, R) { if (!G.boons) { R.boons = []; return; } const left = NOB_BOONS.filter(id => !Run.owns(id)); R.boons = left; if (G.boons > 1) R.again = () => NOB_BOONS.filter(id => !Run.owns(id)); }

for (const id in NOB_WEAPONS) ITEMS['relic_' + id] = { name: NOB_WEAPONS[id].name, rar: 5, kind: 'relic', gear: id };

// what each of them says with it in their hands
const NOB_TAKEN = {
  hero: [{ who: 'hero', mood: 'surprised', text: 'This was a bow a second ago.' }, { who: 'mage', mood: 'surprised', text: 'Was it?' }],
  mage: [{ who: 'mage', mood: 'surprised', text: 'It was a sword a second ago. Now it has pages.' }, { who: 'healer', mood: 'neutral', text: 'What do they say?' }, { who: 'mage', mood: 'flustered', text: "It's... all the things I said today." }],
  duelist: [{ who: 'duelist', mood: 'surprised', text: "It was a huge sword a second ago! Now it's my size." }, { who: 'archer', mood: 'neutral', text: 'Maybe it wants to be carried.' }],
  archer: [{ who: 'archer', mood: 'surprised', text: 'It was a sword a second ago.' }, { who: 'duelist', mood: 'surprised', text: 'It was. I saw it. It had a handle!' }],
  healer: [{ who: 'healer', mood: 'surprised', text: 'It was a sword a second ago. I was going to say no.' }, { who: 'hero', mood: 'half', text: 'I think it heard you.' }],
};
const nobHim = '???';
function nobAfterWon(s) {
  const G = s.nobGot || {}, L = []; if (G.beat >= 4) {
    if (G.weapon) L.push(...NOB_TAKEN[G.last]); else if (G.fit) L.push({ say: 'He left his coat on the road. It has been cut to fit somebody smaller.' }, { who: G.fit, mood: 'surprised', text: 'It fits me. Why does it fit me?' }); else L.push({ say: "There's nothing in the road this time but two warm stones, set down side by side." });
    L.push({ who: 'archer', mood: 'neutral', text: "His footprints stop right there. There's nothing after that." }, { who: 'mage', mood: 'worried', text: 'So where did he go?' }, { who: 'hero', mood: 'tired', text: "I don't know. Let's sit down for a bit." });
    return L;
  }
  // (he was bored, and left)
  if (G.beat === 1) L.push({ who: 'duelist', mood: 'smirk', text: "We won! Somebody saw that, right?" }, { who: 'archer', mood: 'worried', text: "He's walking away. He isn't even limping." }, { who: 'mage', mood: 'neutral', text: 'I think we bored him.' });
  else L.push({ who: 'mage', mood: 'surprised', text: "He's leaving? We were winning!" }, { who: 'healer', mood: 'tired', text: "Let him. I don't want to see what's next." }, { who: 'archer', mood: 'neutral', text: 'He was having fun, and then he stopped. Did we keep doing the same thing?' });
  return L;
}

// ---------------------------------------------------------------- the event
const nobCan = s => RE.all5(s) && !!(Bank.story && Bank.story.cleared2);
const NOB_LUCK = 0.07, NOB_FED = 0.4;
function nobLuck(s) { const n = s.map && s.at && s.map.nodes[s.at], P = nobPast() || {}; return !!n && n.row >= 3 && makeRng((s.seed * 8111 + s.act * 401 + n.row * 59 + (n.c || 0) * 13) >>> 0)() < (P.fed ? NOB_FED : NOB_LUCK); }
ROAD_SCENES.nobody = () => NobodyScene;
ROAD_EVENTS.nobody = {
  title: 'SOMEONE ASLEEP', act: 6, acts: [5, 6, 7, 8, 9],          // (plan 52: a rare stop in any act of area 3 too)
  scene: 'nobody', when: s => nobCan(s) && (!!s.nobWay || nobLuck(s)), talk: [],
  choices: [
    ...[['fight', 'nobody'], ['hands', 'nobody2']].map(([go, kind]) => ({ label: go === 'fight' ? 'Wake him up' : '"Take your hands out of your pockets."', go,
      fight: { name: '???', kinds: [kind], kind: 'elite', get field() { return nobField(Run.s); }, calm: true },
      won: { fx: s => { s.nobWay = null; const F = App.F, R = RunUI.reward; if (R) s.gold = Math.max(0, s.gold - R.gold); const G = nobSpoils(s, F); nobKeep(G.beat >= 4 ? 'won' : 'bored', nobForms(F)); if (G.beat >= 4) RE.all(s, 1); if (R) { R.title = G.beat >= 4 ? 'YOU BEAT HIM' : 'HE WALKED OFF'; R.gold = G.gold; R.drops = (G.weapon ? [['relic_' + G.weapon, 1]] : []).concat(itemList(G.got)); R.xp = Levels.lastXp; delete R.keep; nobPicks(G, R); } },
        get after() { return nobAfterWon(Run.s || {}); }, gain: s => nobGainLine(s.nobGot || {}) || (s.nobGot.gold || s.nobGot.boons ? 'He left you something' : 'Nothing gained') },
      lost: { fx: s => {
        const F = App.F, G = nobSpoils(s, F); s.nobWay = null; nobKeep('lost', nobForms(F)); RE.bottle('potion'); Bank.save();
        if (G.beat || G.gold) { const R = RunUI.reward = { gold: G.gold, xp: Levels.lastXp, boons: [], title: 'WHAT YOU EARNED', drops: itemList(G.got), embers: 0 }; nobPicks(G, R); }
      }, reward: s => !!s.nobGot.beat && (s.nobGot.gold > 0 || s.nobGot.boons > 0), get after() {
        const G = Run.s.nobGot || {}, L = [{ who: 'healer', mood: 'hurt', text: "Who left this by my hand? I thought we'd used the last one." }, { who: 'archer', mood: 'hurt', text: 'He did. He got down on one knee and put it by your hand.' }];
        L.push(...(G.beat >= 3 ? [{ who: 'duelist', mood: 'hurt', text: 'He was smiling. The whole time, he was smiling.' }, { who: 'hero', mood: 'determined', text: "We'll find him again." }] : G.beat >= 1 ? [{ who: 'duelist', mood: 'hurt', text: "But we won! I heard the music!" }, { who: 'hero', mood: 'tired', text: "I don't think he did." }] : [{ who: 'duelist', mood: 'hurt', text: 'He never even took his hands out of his pockets!' }, { who: 'mage', mood: 'hurt', text: 'I know. I was there.' }]));
        return L;
      }, gain: '+1 Potion. Everyone is left badly hurt' } })),
    { label: 'Leave him a potion', go: 'food', fx: s => { Bank.pouch.potion = Math.max(0, (Bank.pouch.potion || 0) - 1); s.nobWay = null; s.nobDone = true; nobKeep('fed'); }, after: [], gain: '-1 Potion' },
    { label: 'Tiptoe past', go: 'back', fx: s => { s.nobWay = null; nobKeep('back'); }, after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
// he goes before anybody else who might be at that stop
{ const rp = roadPick; roadPick = function (s) { if (roadFits(s, 'nobody')) { (s.roadMet = s.roadMet || []).push('nobody'); delete Bank.story.nobOwe; return 'nobody'; } return rp(s); }; }
// a stop for him, if there is a reason he is coming and no road stop right ahead: one plain fight of the next row turns into one
function nobStop(s) {
  if (!s || !s.map || !s.nobWay || s.act < 5 || !nobCan(s) || (s.roadMet || []).includes('nobody') || !s.at) return; const next = Run.next(); if (!next.length || next.some(n => n.type === 'event' && n.road && (!n.event || n.event === 'nobody'))) return;
  const n = next.find(q => q.type === 'fight' && !q.enc); if (n) { n.type = 'event'; n.road = true; n.event = 'nobody'; }
}
{ const op = RunUI.open; RunUI.open = function (mode) { if (mode === 'map' && Run.s) nobStop(Run.s); const r = op.apply(this, arguments); if (mode === 'map' && this.nobSay) { this.msg = { text: this.nobSay, t0: App.wall }; this.nobSay = null; } return r; }; }

// ---------------------------------------------------------------- the ways he is found
function nobCall(s, way) { if (!nobCan(s) || s.nobWay || s.nobDone || (s.roadMet || []).includes('nobody')) return false; s.nobWay = way; Bank.story.nobOwe = way; Bank.save(); return true; }
// (called too late in a run for a stop to be left: he is on the next one instead)
{ const st = Run.start; Run.start = function () { const r = st.apply(this, arguments); if (this.s && Bank.story && Bank.story.nobOwe) this.s.nobWay = Bank.story.nobOwe; return r; }; }
{
  // SHOW: an elite, and nothing got through. TWO: the second road boss of the run
  const fe = fightEndAction; fightEndAction = function (F) { const a = F.act; if (a && a.actor.side === 'enemy' && !a.counter) for (const b of a.nbIn || []) { F.nobSaw = (F.nobSaw || 0) + 1; if (b.g === 'miss' || b.g === 'wrong') F.nobThru = true; } return fe(F); };
  const af = Run.afterFight; Run.afterFight = function (F, kind) {
    const s = this.s, road = s && s.roadAfter; if (s && F.over === 'won' && !F.nobFrom) {
      const boss = road && F.units.some(u => u.side === 'enemy' && KITS[u.kind] && KITS[u.kind].bossy); if (boss) { s.bossBeat = (s.bossBeat || 0) + 1; if (s.bossBeat >= 2) nobCall(s, 'two'); }
      if (kind === 'elite' && !F.nobThru && (F.nobSaw || 0) >= 4 && nobCall(s, 'show')) { Sfx.play('nobClap', 0.8); RunUI.nobSay = 'Somebody clapped, once. Nobody here did.'; }
    }
    return af.call(this, F, kind);
  };
  // WHISTLE: the quiet way past a road stop, three times. Each time there is a bit more of the tune
  const st = RoadEv.settle; RoadEv.settle = function (res, boon) {
    const s = Run.s, g = typeof res.gain === 'function' ? '' : res.gain || ''; if (s && areaOf(s) >= 2 && nobCan(s) && this.id !== 'nobody' && !s.nobDone && (!g || /^Nothing gained/.test(g))) { const n = s.nobQuiet = (s.nobQuiet || 0) + 1; for (let i = 0; i < Math.min(6, n * 2); i++) Sfx.play('nobNote' + i, 1.2 + [0, 0.46, 0.92, 1.38, 2.3, 2.76][i]); if (n >= 3) { if (nobCall(s, 'whistle')) RunUI.nobSay = 'Somebody is whistling, just up the road.'; } else RunUI.nobSay = n === 1 ? 'Was that somebody whistling?' : 'There it is again, a bit closer.'; }
    return st.call(this, res, boon);
  };
  // SEAT: one person too many at the fire (one camp in six)
  const seat = s => { if (!s || !nobCan(s) || s.act < 5 || s.nobWay || s.nobDone || s.nobLeft === s.at || (s.roadMet || []).includes('nobody')) return false; return makeRng((s.seed * 9173 + s.act * 211 + s.n * 37) >>> 0)() < 0.17; };
  RunUI.nobSeat = seat; const rw = RunUI.rows; RunUI.rows = function () {
    const R = rw.apply(this, arguments), s = Run.s; if (this.mode !== 'rest' || !RunUI.nobSeat(s)) return R; const i = R.findIndex(r => r.label === 'Go home'), row = { label: 'Count everyone', sub: 'Just to be sure', act: () => { if (nobCall(s, 'seat')) { s.nobLeft = s.at; Camp.nobGo = App.wall; Sfx.play('nobCloth', 1.1); Sfx.play('nobLand', 1.6); this.msg = { text: 'Six. The one lying down gets up, nods, and walks off.', t0: App.wall + 2 }; } } }; R.splice(i < 0 ? R.length : i, 0, row); return R;
  };
  const rd = Camp.render; Camp.render = function (g, t) {
    const s = typeof Run !== 'undefined' && Run.s, go = this.nobGo != null ? App.wall - this.nobGo : -1, on = go >= 0 && go < 6 || App.screen === 'run' && RunUI.mode === 'rest' && RunUI.nobSeat(s); if (!on) return rd.call(this, g, t);
    // lying by the fire with the rest of them, one boot going, like he has always been there. Counted, he gets up and goes
    const r = rd.call(this, g, t), S = this.nobS = this.nobS || { st: {}, m: {} }, w = Math.max(0, go - 2.6), T = { eye: go < 0 ? 1e9 : 0.1, rise: go < 0 ? 1e9 : 0.9 }, p = NobodyScene.nobPose.call({ T }, go < 0 ? t : go); if (w > 0) nobWalk(p, w * 40, 1);
    const a = 1 - clamp((w - 2.2) / 0.8, 0, 1); if (a <= 0) return r; S.st = S.st || {}; ART.nobody.draw(p, S.st, {}); const st = w > 0 ? S.st : sprFlip(S.st, S.m) || S.m; g.save(); g.globalAlpha = a; campSprite(g, w > 0 ? S.st : S.m, CAMP.fire.x - 4 + w * 40, CAMP.fire.y + 17, this.flick(t)); g.restore(); return r;
  };
}

// ---------------------------------------------------------------- far back in a fight, leaning on nothing much
// (about one fight in sixteen, any area, until he is met; gone for good as soon as the camera has been somewhere else)
{
  const on = F => { if (F.nobLean !== undefined) return F.nobLean; const s = Run.s; if (!s || !App.runKind || App.runKind === 'lesson' || App.runKind === 'boss' || nobPast() || F.units.some(u => u.side === 'enemy' && KITS[u.kind].bossy)) return (F.nobLean = null); const r = makeRng((s.seed * 4423 + s.n * 97 + (s.act || 1) * 11) >>> 0); return (F.nobLean = r() < 1 / 16 ? { x: r() < 0.5 ? 70 + 60 * r() : 500 + 70 * r(), d: r() < 0.5 } : null); };
  const sd = Stage.draw; Stage.draw = function (g) {
    const r = sd.apply(this, arguments); if (App.screen !== 'fight' || !App.F || typeof ART.nobody === 'undefined') return r; const F = App.F, L = on(F); if (!L || L.gone) return r;
    if (Cam.zoom > 1.25) L.away = true; if (L.away && Cam.zoom < 1.12) { L.gone = true; return r; } if (L.away) return r;
    if (!L.st) { const p = Object.assign({}, NOB_POSES.idle, { lean: -2, rt: -7, ff: 8, ffy: 0, fb: 1, tip: 10 }), st = {}; ART.nobody.draw(p, st, {}); const c = document.createElement('canvas'), k = 0.5; c.width = Math.ceil(st.w * k); c.height = Math.ceil(st.h * k); const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(20,14,32,0.72)'; q.fillRect(0, 0, c.width, c.height); L.st = { c, ox: Math.round(st.ox * k), oy: Math.round(st.oy * k) }; }
    const y = FLOOR_TOP + 7, S = L.st; g.save(); g.imageSmoothingEnabled = false; g.fillStyle = 'rgba(8,5,14,0.45)'; g.fillRect(Math.round(L.x - 6), y, 13, 1); if (L.d) { g.translate(Math.round(L.x), 0); g.scale(-1, 1); g.drawImage(S.c, S.ox, y + S.oy); } else g.drawImage(S.c, Math.round(L.x) + S.ox, y + S.oy); g.restore(); return r;
  };
}
if (typeof SOUNDS !== 'undefined') SOUNDS.nobClap = function (S, t) { S.burst(t, { dur: 0.03, f: 1500, q: 1.1, gain: 0.3 }); S.burst(t + 0.006, { dur: 0.07, f: 900, f1: 500, q: 0.9, gain: 0.22 }); S.burst(t + 0.09, { dur: 0.16, f: 1100, q: 0.8, gain: 0.03 }); };
// on the list of who is in the act only once he has been met, like the two as one
if (typeof destKinds === 'function') { const dk = destKinds; destKinds = function (id) { const L = dk(id); if ((id === 5 || id === 6) && nobPast() && !L.includes('nobody')) L.push('nobody'); return L; }; }
