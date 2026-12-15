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
  { id: 'relic', label: 'Take a relic and 60 gold', sub: 'A finished piece of gear to keep. Everyone starts at 60% HP', ok: s => !!relicPick(0, Run.have()), go: s => {
    const id = relicPick(makeRng((s.seed * 5281) >>> 0)(), Run.have()); s.gold += 60;
    for (const p of runParty(s)) p.set(Math.max(1, Math.min(p.hp, Math.round(p.hpMax * 0.6))));
    if (id) { Run.stow({ ['relic_' + id]: 1 }, 0); RunUI.reward = { gold: 60, boons: [], title: 'A RELIC', drops: itemList({ ['relic_' + id]: 1 }), embers: 0 }; RunUI.open('reward'); } else RunUI.open('map');
  } },
  { id: 'gold2', label: 'Take 200 gold', sub: 'Everyone starts at 50% HP', go: s => { s.gold += 200; for (const p of runParty(s)) p.set(Math.max(1, Math.min(p.hp, Math.round(p.hpMax * 0.5)))); Sfx.play('coin'); RunUI.open('map'); } },
];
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
