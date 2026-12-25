'use strict';
// (2026-12-15) A choice at the start of each run, the user's pick after comparing the map with Slay the Spire (Neow) and CZN:
// before the first map, three things to take one of. Two are small and free; the third is bigger and costs something.
// Not on the very first run (the story map teaches the game first).

const START_SMALL = [
  { id: 'gold', label: 'Take 75 gold', sub: 'Gold for the shops on the way', go: s => { s.gold += 75; Sfx.play('coin'); RunUI.open('map'); } },
  { id: 'boon', label: 'Take a boon', sub: 'Pick one, as after a fight', go: s => startPickReward(Run.pick(false)) },
  { id: 'hp', label: 'Grow stronger', sub: 'Everyone gets 8% more max HP for this run', go: s => { for (const p of runParty(s)) p.grow(Math.round(p.hpMax * 0.08)); Sfx.play('mend'); RunUI.open('map'); } },
  { id: 'ult', label: 'Start ready', sub: "Everyone's ultimate starts full in the first fight", go: s => { s.od = OD_MAX; for (const p of s.party || []) p.od = OD_MAX; Sfx.play('flare'); RunUI.open('map'); } },
];
const START_BIG = [
  { id: 'strong', label: 'Take a strong boon', sub: 'Pick one, as after an elite. Everyone loses 10% max HP for this run', go: s => { startCut(s, 0.1); startPickReward(Run.pick(true)); } },
  // (2026-12-15) The user: "the starting bonus to get a full item is a bit too strong, we need to remove that or make it 'get
  // the item for this run but you dont keep it'". It was a relic to keep, plus 60 gold. Now it is lent: whoever can wear it
  // has it on for this run (in place of what they wear in its slot), and it is gone when the run ends.
  { id: 'relic', label: 'Borrow a relic', sub: 'Someone wears a relic for this run only. Everyone starts at 70% HP', ok: s => startRelics(s).length > 0, go: s => {
    const id = relicRoll(makeRng((s.seed * 5281) >>> 0)(), startRelics(s));
    if (id) startLend(s, id);
    for (const p of runParty(s)) p.set(Math.max(1, Math.min(p.hp, Math.round(p.hpMax * 0.7))));
    // (2026-12-15, the user: "should SHOW you what relic you get before going back to the map") its own reveal, js/chestopen.js
    if (id) Chest.lend(id, startWearer(s, id));
    else RunUI.open('map');
  } },
  { id: 'gold2', label: 'Take 200 gold', sub: 'Everyone starts at 50% HP', go: s => { s.gold += 200; for (const p of runParty(s)) p.set(Math.max(1, Math.min(p.hp, Math.round(p.hpMax * 0.5)))); Sfx.play('coin'); RunUI.open('map'); } },
];
// the relics that could be lent: not owned yet (no point lending what they have), and worn by someone on this run
const startWearer = (s, id) => (GEAR[id].who && GEAR[id].who !== 'hero' ? GEAR[id].who : 'hero');
function startRelics(s) {
  const have = Run.have(), on = k => k === 'hero' || (s.party || []).some(p => p.kind === k);
  return Object.keys(GEAR).filter(id => (!GEAR[id].bench || (s.party || []).length > PARTY_MAX) && GEAR[id].relic && !GEAR[id].sable && !GEAR[id].own && !have[id] && on(startWearer(s, id)));
}
// it goes on in place of their piece in that slot; their health follows the change (as a temper at the road's Smith does)
function startLend(s, id) {
  const kind = startWearer(s, id), P = kind === 'hero' ? null : s.party.find(p => p.kind === kind), old = (P ? P.gear : s.gear) || [];
  const gear = old.filter(q => !GEAR[q.id] || GEAR[q.id].slot !== GEAR[id].slot).concat([{ id, lv: 0, lent: true }]);
  const d = fighterWith(kind, gear).hp - fighterWith(kind, old).hp;
  if (P) { P.gear = gear; P.hpMax += d; P.hp = Math.max(1, P.hp + d); } else { s.gear = gear; s.hpMax += d; s.hp = Math.max(1, s.hp + d); }
  s.lent = id;
}
function startCut(s, k) { for (const p of runParty(s)) { const cut = Math.max(1, Math.round(p.hpMax * k)); p.grow(-cut); p.set(Math.max(1, p.hp - cut)); } }
function startPickReward(boons) {
  Run.kind37 = null;
  RunUI.reward = { gold: 0, boons, title: 'FOR THE ROAD', drops: [], embers: 0, plain: 'Choose a boon' };
  RunUI.open('reward'); Sfx.play('flare');
}
function startEvent(s) {
  const r = makeRng((s.seed * 9311 + 17) >>> 0), small = START_SMALL.slice(), C = [];
  for (let i = 0; i < 2; i++) C.push(small.splice(Math.floor(r() * small.length), 1)[0]);
  const big = START_BIG.filter(b => !b.ok || b.ok(s)); C.push(big[Math.floor(r() * big.length)]);
  return { title: 'BEFORE THE ROAD', start: true, lines: [`The ember warms in ${KITS.hero.name}'s hand. It has one thing to give before the road.`, 'Take one.'],
    choices: C.map(c => ({ label: c.label, sub: c.sub, id: c.id, act: s => { s.startTook = c.id; c.go(s); } })) };
}
let startWant = 0;
{
  const start0 = Run.start;
  Run.start = function (...A) {
    startWant = !(Bank.story.cleared1 || Bank.story.metMage) ? 0 : 1;          // (the map may open inside start0: wanted before it)
    try { return start0.apply(this, A); } finally { if (startWant && this.s) this.s.startPick = true; startWant = 0; }
  };
  const open0 = RunUI.open;
  RunUI.open = function (mode, ...A) {
    const s = Run.s;
    if (mode === 'map' && s && (s.startPick || startWant) && !s.result && !s.startDone) { s.startPick = false; startWant = 0; s.startDone = true; this.event = startEvent(s); return open0.call(this, 'event', ...A); }
    return open0.call(this, mode, ...A);
  };
}
