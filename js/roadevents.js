'use strict';
// ROAD EVENTS (v0.63.0, docs/plan/done/20-act-events.md): the small stops on an act's map where something happens on
// the road. The user (2026-12-07): "yeah more act events please! NO AI WRITING", then picked the style from options:
//  - Characters set the scene. No narrator before the choice: the party (and whoever they meet) say what they see.
//  - A short back-and-forth before the choice, 4-6 lines; one or two an act run to about 12.
//  - The choices are plain actions with their cost under them ("Hero loses 20 HP").
//  - After: a couple of character lines, then one or two warm narrated lines, then what was gained.
//  - The hero jokes to cover nerves. The mage is "a bit of a clutz but means well and is sweet and positive. an
//    optimist" (the user's words).
// The peddler's mule is the user's approved sample, word for word.
//
// How one plays: the talk, in the camp's slab with the talk faces (one line at a time, Space for the next); then the
// choices, with the talk above them; then the after-talk; then the gain, and on down the road. A choice can be a
// gamble (odds: even chances, from the run's dice), a fight (after-talk first, then the fight, then more talk), or the
// mage's candle game (watch the candles light, then press their keys in that order).
//
// An event is { title, act, when(s), talk: [lines], choices: [choice] }. A line is { who, mood, text } (who: a party
// member's kind, or name: for someone they meet) or { say: text } (the narrator, only after the choice). A choice is
// { label, sub, fx(s), after: [lines], gain } or, for a gamble, { label, sub, odds, win: {...}, lose: {...} }.
// gain: the line of what changed, in plain words; boon: true opens a choice of boons after.

// ---------------------------------------------------------------- what a choice can do
const RE = {
  has: (s, k) => k === 'hero' || (s.party || []).some(p => p.kind === k),
  // (2026-12-23) a set amount is what it costs in area 1. The party has half as much HP again in area 2 and twice as much in area 3, where 40 HP
  // for 40 gold was no price at all: it grows with them, and what the choice says grows with it (costText)
  cost(s, n) { const a = typeof areaOf === 'function' && s ? areaOf(s) : 1; return a <= 1 ? n : Math.round(n * (a === 2 ? 1.5 : 2) / 5) * 5; },
  costText(t, s) { return typeof t !== 'string' ? t : t.replace(/(\bloses? |\blose |-)(\d+)( HP\b)/g, (m, a, n, b) => a + RE.cost(s, +n) + b)
    .replace(/\+(\d+) gold\b/g, (m, n) => '+' + Run.bonusGold(+n) + ' gold'); },
  // a set amount off one of them (never below 1)
  hurt(s, k, n0) {
    const n = this.cost(s, n0);
    if (k === 'hero') { s.hp = Math.max(1, s.hp - n); return; }
    const p = (s.party || []).find(q => q.kind === k); if (p) p.hp = Math.max(1, p.hp - n);
  },
  // a share of max HP, on or off everyone
  all(s, f) { for (const p of runParty(s)) p.set(clamp(p.hp + Math.round(p.hpMax * f), 1, p.hpMax)); },
  // A paid heal must reach someone other than the fighter paying in HP.
  healLock(s, except) {
    if (runParty(s).some(p => p.kind !== except && p.hp < p.hpMax)) return '';
    return except ? 'Everyone else is at full HP' : 'Everyone is at full HP';
  },
  ringLock(s, all = false) {
    if ((s.od || 0) < OD_MAX) return '';
    if (all && (s.party || []).slice(0, PARTY_MAX).some(p => (p.od || 0) < OD_MAX)) return '';
    return all ? 'All active ultimates are ready' : 'Ultimate already ready';
  },
  room(id, count = 1) { return (Bank.pouch?.[id] || 0) + count <= pouchMax(); },
  gold(s, n) { s.gold = Math.max(0, s.gold + Run.bonusGold(n)); },
  bottle(id, n = 1) {
    if (typeof Bank === 'undefined' || !Bank.pouch) return;
    const have = Bank.pouch[id] || 0;
    Bank.pouch[id] = n < 0 ? Math.max(0, have + n) : Math.min(have + n, Math.max(have, pouchMax()));
  },
  // (plan 106: Bank.pouch is what every fight starts with, so a bottle is one more, or one less, in each until the run ends)
  // parts for the Forge, into the pack
  parts(s, n) {
    const dr = makeRng((s.seed * 389 + s.n * 53) >>> 0), got = {};
    for (let i = 0; i < n; i++) { const id = ESSENCES[Math.floor(dr() * ESSENCES.length)]; got[id] = (got[id] || 0) + 1; }
    Run.stow(got, 0);
  },
  // for the next fight only: k is a fighter's kind, or 'all'
  next(s, k, mods) {
    const N = s.nextFx = s.nextFx || {}, prev = N[k] || {};
    // Consecutive stops affect the same fight. Add Focus changes in either order,
    // preserving a "no Focus" penalty and the other modifiers' existing rules.
    if (mods.startFocus != null && prev.startFocus != null) {
      const none = -FOCUS_MAX * 2;
      const startFocus = prev.startFocus === none || mods.startFocus === none ? none : prev.startFocus + mods.startFocus;
      mods = { ...mods, startFocus };
    }
    N[k] = Object.assign(prev, mods);
  },
  // (v0.84.0) the rarer things an event can give
  // an ultimate's ring filled now, so it starts the next fight full (k: a kind, or 'all' on the field)
  ring(s, k) { for (const q of k === 'all' ? Run.field() : [k]) { const o = q === 'hero' ? s : (s.party || []).find(p => p.kind === q); if (o) o.od = OD_MAX; } },
  // a keepsake: a boon only events give, kept for the run
  keep(s, id) { if (!Run.owns(id)) Run.gain(id); },
  // a material for the Forge, into the pack
  mat(s, id, n = 1) { Run.stow({ [id]: n }, 0); },
  embers(s, n) { Run.stow({}, n); },
  // something rare: a relic not yet found, or else a Heartstone (what it was: s.rareGot, for the gain line)
  rare(s) {
    const r = makeRng((s.seed * 5011 + s.n * 41) >>> 0), id = relicPick(r(), Run.have());
    if (id) { Run.stow({ ['relic_' + id]: 1 }, 0); s.rareGot = GEAR[id].name + ', found whole'; }
    else { Run.stow({ heartstone: 1 }, 0); s.rareGot = '+1 Heartstone'; }
  },
  // one worn piece, at random, tempered +1 for this run (what it was: s.temperGot)
  temper(s) {
    const r = makeRng((s.seed * 7307 + s.n * 59) >>> 0), all = [];
    for (const k of Run.field()) { const o = k === 'hero' ? s : (s.party || []).find(p => p.kind === k); for (const p of (o && o.gear) || []) if (GEAR[p.id] && p.lv < TEMPER_MAX) all.push([k, p]); }
    if (!all.length) { RE.gold(s, 30); s.temperGot = 'Nothing to temper: +30 gold'; return; }
    const [k, p] = all[Math.floor(r() * all.length)]; Run.temper(k, p);
    s.temperGot = KITS[k].name + "'s " + GEAR[p.id].name + ' +' + p.lv + ' for this run';
  },
  // the Unknown stops on this act's map turned over: they show what they are
  reveal(s) { for (const n of Object.values(s.map.nodes)) if (n.type === 'unknown') { Run.reveal(n); n.shown = true; } },
  // Only a stop the player can still reach is worth spending a choice on.
  ahead(s) {
    const { nodes, edges } = s.map;
    if (!s.at) return Object.values(nodes);
    const ids = new Set(edges[s.at] || []);
    for (const id of ids) for (const next of edges[id] || []) ids.add(next);
    return Array.from(ids, id => nodes[id]);
  },
  unknowns: s => RE.ahead(s).some(n => n.type === 'unknown'),
  // bond points for a pair (from area 2's first campfire on)
  bond(s, a, b, n) { if (typeof bondGain !== 'function' || !Bank.story.bonds) return; const ups = bondGain([a, b], n); if (ups.length && typeof bondTell === 'function') bondTell(ups); Bank.save(); },
  all5: s => ['mage', 'duelist', 'archer', 'healer'].every(k => RE.has(s, k)),
};

// (v0.84.0) KEEPSAKES: boons only events give (the draw never offers them), each for the whole party
Object.assign(BOONS, {
  kRoadStone:    { party: true, keep: true, set: true, tier: 2, name: 'Road Stone',    text: "Everyone's first attack in each fight deals 25% more.", mod: { firstMul: 0.25 } },
  kBottledEmber: { party: true, keep: true, set: true, tier: 2, name: 'Bottled Ember', text: "Everyone's ultimate fills 15% faster.", mod: { odRate: 0.15 } },
  kStormGlass:   { party: true, keep: true, set: true, tier: 2, name: 'Storm Glass',   text: 'Hits fill the stagger bar 15% faster.', mod: { stagMul: 1.15 } },
  kWhelpScale:   { party: true, keep: true, set: true, tier: 2, name: 'Whelp Scale',   text: 'When a hit is blocked in time, the attacker takes 20% of its damage.', mod: { thorn: 0.2 } },
});

// ---------------------------------------------------------------- act 1: the road
const ROAD_EVENTS = {
  // (the user's approved sample)
  mule: {
    title: "THE PEDDLER'S MULE", act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { name: 'THE PEDDLER', friends: { mage: 'look' }, cueWord: "wheel", text: "Grab the strap! The wheel's off the edge!" },
      { who: 'mage', mood: 'surprised', text: "I've got her! Can you get around to the other side?" },
      { name: 'THE PEDDLER', text: "Thirty gold if you get her back up. That cart's all I've got." },
      { who: 'hero', mood: 'neutral', text: "What's in this thing? It's murder on my hands." },
      { name: 'THE PEDDLER', friends: { hero: 'tilt' }, cueWord: "Forty", text: 'Honey. Forty jars. Pull, will you?' },
    ],
    choices: [
      { label: 'Pull the mule up', sub: '{hero} loses 20 HP. +30 gold, +1 Honey each fight: restores 20% of max HP and 2 Focus', fx: s => { RE.hurt(s, 'hero', 20); RE.gold(s, 30); RE.bottle('honey'); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'She bit me.' },
          { who: 'mage', mood: 'neutral', text: "Really? She won't even let me near her." },
          { who: 'hero', mood: 'hurt', friends: { mage: 'recoil' }, text: "Give her a minute. She's still got me." },
          { name: 'THE PEDDLER', text: "She bites when she's scared. Here. Thirty, like I said." },
          { say: 'He pays them, and gives Sophie a jar of honey as well.' },
        ], gain: '+30 gold  ·  +1 Honey' },
      { label: 'Freeze the wheel to the road', sub: 'Sophie starts the next fight with no Focus. +30 gold, +1 Honey each fight: restores 20% of max HP and 2 Focus', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.gold(s, 30); RE.bottle('honey'); },
        after: [
          { who: 'mage', mood: 'casting', text: 'Wheel, stay. Stay. ...It stayed.' },
          { name: 'THE PEDDLER', friends: { mage: 'duck' }, text: "My boot's frozen to the road with it." },
          { who: 'mage', mood: 'worried', text: "Can you get your foot out? Here, lean on me. I'll get your boot back." },
          { say: 'The ice holds until the mule is back on the road. The peddler pays the thirty and adds a jar of honey.' },
        ], gain: '+30 gold  ·  +1 Honey' },
      { label: 'Keep walking', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'worried', friends: { hero: 'bow' }, cueWord: 'helping', text: "We're really not helping?" },
          { name: 'THE PEDDLER', text: 'Fine! Go on, then!' },
          { say: 'When they look back, he is still pulling on the strap.' },
        ] },
    ],
  },

  stones: {
    title: 'THE STACKING STONES', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'neutral', text: "Somebody stacked a bunch of stones on that little shrine. What's it for?" },
      { who: 'hero', mood: 'neutral', text: 'Luck. You put one on top, and if it stays up, the road goes easy on you.' },
      { who: 'mage', mood: 'neutral', text: 'What if it falls?' },
      { who: 'hero', mood: 'neutral', text: 'Then you leave a coin in the bowl.' },
      { who: 'mage', mood: 'neutral', friends: { hero: 'duck' }, cueWord: "sit", text: "So when you said we should stop here, did you mean for luck or for a sit down?" },
      { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, cueWord: "feet", text: "Both. My feet hurt." },
    ],
    choices: [
      { label: 'Stack a stone', sub: '50/50: everyone heals 30% of max HP', odds: 0.5,
        win: { fx: s => RE.all(s, 0.3),
          after: [
            { who: 'mage', mood: 'surprised', friends: { hero: 'tilt' }, cueWord: 'breathe', text: "It's staying up! Don't breathe on it." },
            { who: 'hero', mood: 'neutral', text: "I wasn't going to." },
            { who: 'mage', mood: 'neutral', text: "Well, you were leaning over it and I got nervous." },
            { say: 'The stone stays up. They sit by the shrine for a while, and their aches ease off.' },
          ], gain: 'Everyone heals 30% of max HP' },
        lose: {
          after: [
            { who: 'mage', mood: 'flustered', text: "It fell. Is that bad luck? That's probably bad luck." },
            { who: 'hero', mood: 'hurt', friends: { mage: 'recoil' }, text: 'It fell on my foot, so yeah.' },
            { who: 'mage', mood: 'worried', text: "Oh, I'm sorry! Which foot?" },
            { who: 'hero', mood: 'hurt', text: "The one you're standing on.", friends: { mage: 'recoil' }, cueWord: 'standing' },
            { say: 'They stack it again more carefully and leave it there for whoever comes next.' },
          ] } },
      { label: 'Leave a coin in the bowl', sub: '-15 gold. Sophie starts the next fight with 2 more Focus', fx: s => { RE.gold(s, -15); RE.next(s, 'mage', { startFocus: 2 }); },
        after: [
          { who: 'hero', mood: 'neutral', text: 'Fifteen. That should cover both of us.' },
          { who: 'mage', mood: 'surprised', text: 'Can you pay for two people?' },
          { who: 'hero', mood: 'half', friends: { mage: 'soft' }, text: "I don't know. I put yours in first, just in case." },
          { who: 'mage', mood: 'surprised', text: "Which one was mine?" },
          { who: 'hero', mood: 'half', text: "The shiny one. Why?" },
          { who: 'mage', mood: 'happy', text: "I was going to use my wish on you.", friends: { hero: 'soft' }, cueWord: 'you' },
          { say: 'Sophie marks the shrine in her book so they can find it again on the way home.' },
        ], gain: '-15 gold  ·  Sophie: +2 Focus next fight', need: s => s.gold >= 15 },
      { label: 'Take the coins', sub: '+25 gold. {hero} loses 50 HP', fx: s => { RE.gold(s, 25); RE.hurt(s, 'hero', 50); },
        after: [
          { say: 'He reaches into the bowl, and the whole stack slides off the shrine onto his hand.', friends: { hero: 'recoil', mage: 'look' }, cueWord: 'hand' },
          { who: 'hero', mood: 'hurt', text: 'Ow! Get it off!' },
          { who: 'mage', mood: 'pout', friends: { hero: 'duck' }, cueWord: 'shrine', text: 'Those were for the shrine!' },
          { who: 'hero', mood: 'embarrassed', text: "I know. I'll pay it back on the way down." },
        ], gain: '+25 gold  ·  {hero} -50 HP' },
    ],
  },

  coldCamp: {
    title: 'THE COLD CAMP', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'neutral', text: 'Somebody camped here.' },
      { who: 'hero', mood: 'neutral', text: "Yeah. Not for a while, though. There's grass coming up through the fire." },
      { who: 'mage', mood: 'worried', friends: { hero: 'lean' }, cueWord: 'sword', text: "They left their sword. You won't even let yours out of your sight to wash your socks." },
      { who: 'hero', mood: 'deadpan', friends: { mage: 'duck' }, cueWord: "creek", text: "You dropped it in the creek the last time I left it with you." },
      { who: 'mage', mood: 'flustered', text: "I got it back, didn't I?" },
      { who: 'hero', mood: 'worried', friends: { mage: 'bow' }, cueWord: 'back', text: "...Think whoever left this is coming back?" },
    ],
    choices: [
      { label: 'Take the sword', sub: '+2 materials for the Forge', fx: s => RE.parts(s, 2),
        after: [
          { who: 'hero', mood: 'neutral', text: "It's a good blade. Somebody kept it sharp." },
          { who: 'mage', mood: 'worried', text: 'Is it okay to just take it?' },
          { who: 'hero', mood: 'neutral', friends: { mage: 'nod' }, text: "...I don't know. Help me look for a name on it first." },
          { say: 'They find no name, even under the leather grip. {hero} wraps the blade in the bedroll for the forge.' },
        ], gain: '+2 materials for the Forge' },
      { label: 'Stand it up as a marker', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => RE.next(s, 'all', { startFocus: 2 }),
        after: [
          { who: 'mage', mood: 'sad', text: 'Here? By the fire?' },
          { who: 'hero', mood: 'neutral', friends: { mage: 'nod' }, cueWord: 'see', text: 'Yeah. So people can see it from the road.' },
          { who: 'mage', mood: 'worried', text: "If somebody was looking for me, I'd want them to know which way I went." },
          { who: 'hero', mood: 'neutral', text: "Do you see any tracks?" },
          { who: 'mage', mood: 'sad', text: "Just ours.", friends: { hero: 'bow' }, cueWord: 'ours' },
          { say: 'They push the sword into the ground by the ashes and put stones around it.' },
        ], gain: 'Everyone: +2 Focus next fight' },
      { label: 'Leave it for them', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'neutral', friends: { hero: 'bow' }, cueWord: 'time', text: "What if they just need more time to get back here?" },
          { who: 'hero', mood: 'neutral', text: "Yeah. Can you get me that bit of canvas? At least we can keep it dry." },
          { say: "When they leave, the sword is back where it was, wrapped up against the rain." },
        ] },
    ],
  },

  chick: {
    title: 'THE DUSKWING CHICK', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a baby one on the ground. I think it fell out of the nest." },
      { who: 'hero', mood: 'worried', text: "That's a duskwing. They bite." },
      { who: 'mage', mood: 'surprised', text: "It's tiny!" },
      { who: 'hero', mood: 'neutral', friends: { mage: 'look' }, cueWord: "mother", text: "It's got a mother." },
      { who: 'mage', mood: 'worried', text: "...Then we'd better be quick." },
    ],
    choices: [
      { label: 'Lift her up to the nest', sub: '{hero} loses 60 HP. Choose a boon', fx: s => RE.hurt(s, 'hero', 60), boon: true,
        after: [
          { who: 'mage', mood: 'determined', text: "Okay, hold still. I'm getting on your shoulders." },
          { who: 'hero', mood: 'hurt', friends: { mage: 'recoil' }, text: "Ow, Sophie. That's my ear." },
          { who: 'mage', mood: 'flustered', text: "Sorry. Can you get a little closer?" },
          { who: 'hero', mood: 'hurt', text: "My nose is up against the tree." },
          { who: 'mage', mood: 'determined', text: "Just... there!" },
          { who: 'mage', mood: 'surprised', text: "It's in! Run, run, the mother's back!" },
          { say: "The mother gets him twice before they're clear.", friends: { hero: 'recoil', mage: 'bow' }, cueWord: 'twice' },
          { who: 'mage', mood: 'worried', text: 'Oh, your ear! Did she get you there too?' },
          { who: 'hero', mood: 'deadpan', text: 'That was you.' },
          { who: 'mage', mood: 'flustered', friends: { hero: 'soft' }, cueWord: 'cold', text: "Right. Sorry. Want something cold on it?" },
        ], gain: '{hero} -60 HP' },
      { label: 'Freeze a ramp up the tree', sub: 'Sophie loses 50 HP. Choose a boon', fx: s => RE.hurt(s, 'mage', 50), boon: true,
        after: [
          { who: 'mage', mood: 'neutral', text: 'There, a ramp. Up you go, little guy.' },
          { who: 'hero', mood: 'neutral', friends: { mage: 'tilt' }, text: "It's sliding back down." },
          { who: 'mage', mood: 'determined', text: "All right, we'll try a little lower. You stay there and catch him." },
          { say: 'On the fourth try it hops up by itself. Sophie slips on her own ramp twice and lands hard both times.', friends: { mage: 'recoil', hero: 'lean' }, cueWord: 'slips' },
          { who: 'hero', mood: 'worried', text: 'Here. Give me your hand.' },
          { who: 'mage', mood: 'flustered', text: "Wait. Did he get to the top?" },
          { who: 'hero', mood: 'half', friends: { mage: 'soft' }, cueWord: 'hand', text: "Yeah. Now can I have your hand?" },
        ], gain: 'Sophie -50 HP' },
      { label: 'Leave it for its mother', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'hero', mood: 'worried', friends: { mage: 'look' }, cueWord: 'mother', text: "You hear that? That's the mother." },
          { who: 'mage', mood: 'worried', text: 'She sounds really big.' },
          { who: 'hero', mood: 'determined', text: 'Walk faster.' },
          { say: 'Something heavy lands on the road behind them. When they look back, the chick is gone.', friends: { hero: 'alert', mage: 'look' }, cueWord: 'lands' },
        ] },
    ],
  },

  // (v0.86.1) rewritten as the sample of the plainer way of writing (the user: "dialogue still feels super AI"): people
  // want things and push back, one joke at most and never as the last line, the closing line only says what happened
  soup: {
    title: 'THE SOUP CART', act: 1, when: s => RE.has(s, 'mage') && !!Bank.story.campNight,          // (his soup, from the first night)
    talk: [
      { name: 'THE COOK', text: 'Soup. Ten gold a bowl.' },
      { who: 'mage', mood: 'surprised', text: "Ten? It's four in town." },
      { name: 'THE COOK', friends: { mage: 'duck' }, text: "Town's a day's walk down. I pushed this pot up here." },
      { who: 'hero', mood: 'neutral', text: "What's in it?" },
      { name: 'THE COOK', friends: { mage: 'look', hero: 'tilt' }, cueWord: "on the road", text: 'Barley and onion, and a duskwing I found on the road this morning.' },
    ],
    choices: [
      { label: 'Buy two bowls', sub: '-20 gold. Everyone heals 40% of max HP', need: s => s.gold >= 20, blocked: RE.healLock, fx: s => { RE.gold(s, -20); RE.all(s, 0.4); },
        after: [
          { who: 'mage', mood: 'worried', text: "Could we swap? I think I've got the foot." },
          { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'barley', text: "Here. Mine's mostly barley." },
          { who: 'mage', mood: 'neutral', text: "I was sort of hoping you'd tell me it wasn't a foot." },
          { who: 'hero', mood: 'neutral', text: "Do you want me to ask her?" },
          { who: 'mage', mood: 'flustered', text: "No, no. Your barley's lovely.", friends: { hero: 'laugh' }, cueWord: 'barley' },
          { say: 'They eat standing by the cart. The cook counts the coins twice.' },
        ], gain: '-20 gold  ·  Everyone heals 40% of max HP' },
      { label: 'Haggle', sub: '50/50: free soup for everyone, or no soup at all', odds: 0.5,
        win: { fx: s => RE.all(s, 0.4),
          after: [
            { who: 'hero', mood: 'smirk', text: 'Nobody else is coming up this road. Who are you going to sell it to?' },
            { name: 'THE COOK', text: 'You two. Where are you going, anyway?' },
            { who: 'hero', mood: 'neutral', text: 'Up to the wound.' },
            { name: 'THE COOK', text: '...' },
            { name: 'THE COOK', friends: { hero: 'bow', mage: 'bow' }, cueWord: 'went up', text: "My brother went up. Sit down. I'm not charging you for it." },
            { who: 'mage', mood: 'worried', text: "What's his name? In case we see him." },
            { name: 'THE COOK', text: "Ned. If you do, tell him the cart's his when he gets back." },
            { who: 'hero', mood: 'neutral', text: "Ned. All right.", friends: { mage: 'nod' }, cueWord: 'Ned' },
            { say: 'She fills the bowls to the top and watches the road while they eat.' },
          ], gain: 'Everyone heals 40% of max HP' },
        lose: {
          after: [
            { who: 'hero', mood: 'smirk', text: 'Nobody else is coming up this road. Five for both.' },
            { name: 'THE COOK', text: "Then I'll eat it myself." },
            { who: 'mage', mood: 'pout', friends: { hero: 'duck' }, cueWord: 'twenty', text: "I had the twenty out! I was going to treat you!" },
            { who: 'hero', mood: 'surprised', text: "You were?" },
            { who: 'mage', mood: 'pout', text: "You cooked last night. I wanted a turn." },
            { who: 'hero', mood: 'embarrassed', text: "Hang on. I'll go and tell her I was an idiot.", friends: { mage: 'soft' }, cueWord: 'idiot' },
            { say: 'The cook puts the lid on and pushes the cart on up the road.' },
          ] } },
      { label: 'Ask her to teach him', sub: '-10 gold. Rests heal 10% more for the rest of the run', need: s => s.gold >= 10, fx: s => { RE.gold(s, -10); s.restMore = (s.restMore || 0) + 0.1; },
        after: [
          { who: 'mage', mood: 'neutral', text: 'He cooks for us at night. Could you show him how you do yours?' },
          { name: 'THE COOK', text: 'What do you put in first?' },
          { who: 'hero', mood: 'embarrassed', friends: { mage: 'bow' }, text: 'Water.' },
          { name: 'THE COOK', text: "Onions. In fat, till they're soft. Then the water. Ten gold." },
          { say: "She makes him do it once on her fire before she lets them go." },
          { who: 'hero', mood: 'neutral', text: "Well? How is it?" },
          { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, cueWord: 'more', text: "Is there any more?" },
          { who: 'hero', mood: 'half', text: "Here, have mine." },
        ], gain: '-10 gold  ·  Rests heal 10% more' },
    ],
  },

  candles: {
    title: 'CANDLES IN ORDER', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's writing on this door. It's runes. I can read, like, half of it." },
      { who: 'hero', mood: 'neutral', text: "What's it say?" },
      { who: 'mage', mood: 'neutral', text: 'Four candles. If you light them in the right order, it opens.' },
      { who: 'hero', mood: 'neutral', text: 'And the wrong order?' },
      { who: 'mage', mood: 'flustered', friends: { hero: 'tilt' }, text: "I can't read that bit." },
      { who: 'mage', mood: 'neutral', text: "Stand over here with me. I need to be sure we're counting from the same end." },
    ],
    choices: [
      { label: 'Let her read them out', sub: 'Watch the candles light, then press their keys in that order. +2 materials, +1 Focus Draught each fight', game: 'candles',
        win: { fx: s => { RE.parts(s, 2); RE.bottle('draught'); },
          after: [
            { who: 'mage', mood: 'surprised', friends: { hero: 'look' }, cueWord: 'open', text: "All four! It's open!" },
            { who: 'hero', mood: 'neutral', text: "You got it right. Sophie, look at all this." },
            { who: 'mage', mood: 'happy', text: "Hang on. I want to write down how I did it." },
            { say: 'Inside is a small dusty room with supplies on a shelf, left there for anyone who could read the door.' },
          ], gain: '+2 materials for the Forge  ·  +1 Focus Draught' },
        lose: {
          after: [
            { who: 'mage', mood: 'flustered', friends: { hero: 'recoil' }, cueWord: 'left', text: 'No, the other one! The left one! Your left!' },
            { who: 'hero', mood: 'neutral', text: '...They all went out.' },
            { who: 'mage', mood: 'worried', text: "You did start at the end by the tree, didn't you?" },
            { who: 'hero', mood: 'neutral', text: "Yeah." },
            { who: 'mage', mood: 'flustered', text: "...Oh. I was reading the bit about putting them out.", friends: { hero: 'tilt' }, cueWord: 'out' },
            { say: "The candles won't light again. Sophie copies the runes into her book to try next time." },
          ] } },
      { label: 'Kick the door', sub: '{hero} loses 50 HP. +1 material for the Forge', fx: s => { RE.hurt(s, 'hero', 50); RE.parts(s, 1); },
        after: [
          { who: 'hero', mood: 'determined', text: 'Stand back.' },
          { who: 'mage', mood: 'worried', friends: { hero: 'look' }, text: "Wait, you're just going to kick it?" },
          { friends: { hero: 'recoil', mage: 'look' }, cueWord: 'cracks', say: 'The door holds. On the third kick a plank cracks, and he can reach in and pull out some old iron for the forge. He limps for an hour.' },
        ], gain: '+1 material for the Forge  ·  {hero} -50 HP' },
      { label: 'Leave it shut', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'sad', text: "I really wanted to see what's in there." },
          { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'help', text: "Copy it for me? I'll help you work it out tonight." },
          { say: 'She copies the whole door into her book.' },
        ] },
    ],
  },

  bridge: {
    title: 'THE OLD BRIDGE', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'Oh, a bridge! How much walking does it save us?' },
      { who: 'hero', mood: 'neutral', text: 'Half a day.' },
      { who: 'mage', mood: 'worried', friends: { hero: 'bow' }, text: 'And how many planks is it missing?' },
      { who: 'hero', mood: 'neutral', friends: { mage: 'look' }, cueWord: "seven", text: "Six, maybe seven. You can hold on to my belt if you want." },
    ],
    choices: [
      { label: 'Cross it', sub: '50/50: +40 gold, or everyone loses 15% of max HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'hero', mood: 'worried', text: "Don't look down." },
            { who: 'mage', mood: 'surprised', friends: { hero: 'tilt' }, cueWord: 'purse', text: "I have to, there's a purse under that post." },
            { say: "The leather's gone stiff. Nobody's been back for it in years, so they take it." },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.all(s, -0.15),
          after: [
            { who: 'mage', mood: 'worried', friends: { hero: 'recoil' }, text: "That plank's going! That one too!" },
            { who: 'hero', mood: 'shout', friends: { mage: 'lean' }, cueWord: 'rope', text: "Grab the rope! I've got you!" },
            { say: 'They haul themselves along the ropes. Even on solid ground, he keeps a fistful of her sleeve.', friends: { hero: 'breath' }, cueWord: 'ground' },
            { who: 'mage', mood: 'worried', text: "Are you all right? You can let go now." },
            { who: 'hero', mood: 'worried', friends: { mage: 'bow' }, text: "Give me a second." },
            { say: 'Sophie sits down beside him. They stay there until his hand stops shaking.', friends: { hero: 'breath' }, cueWord: 'beside him' },
          ], gain: 'Everyone loses 15% of max HP' } },
      { label: 'Freeze the planks over', sub: "Cold hands: the next fight's timing windows are 15% smaller. +40 gold", fx: s => { RE.cold(s); RE.gold(s, 40); },
        after: [
          { who: 'mage', mood: 'casting', text: 'There. Ice where the planks were.' },
          { who: 'hero', mood: 'worried', text: "My boots won't grip it." },
          { who: 'mage', mood: 'flustered', text: "Oh. Like the steps at the shrine." },
          { who: 'hero', mood: 'half', text: "I nearly broke my neck on those.", friends: { mage: 'duck' }, cueWord: 'neck' },
          { who: 'mage', mood: 'determined', friends: { hero: 'look' }, cueWord: 'slide', text: "Then sit down and slide. I'll go with you." },
          { say: "They slide most of the way across sitting down. Someone's left a purse under the last post." },
        ], gain: '+40 gold  ·  Cold hands next fight' },
      { label: 'Take the long road', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'hero', mood: 'neutral', text: "We'll go around." },
          { who: 'mage', mood: 'neutral', text: "Half a day, you said?" },
          { who: 'hero', mood: 'neutral', text: "If we hurry." },
          { who: 'mage', mood: 'neutral', text: "Oh, good. You can finish telling me about that fight at the mill." },
          { who: 'hero', mood: 'neutral', text: "I thought you fell asleep." },
          { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'did', text: "I did. That's why I don't know how it ends." },
          { say: 'They reach the far side of the river as it gets dark.' },
        ] },
    ],
  },

  // (the long one of act 1)
  bellTower: {
    title: 'THE FLOODED BELL TOWER', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: 'Do you hear a bell?' },
      { who: 'hero', mood: 'neutral', text: "It's the tower out on the water. Someone's ringing it." },
      { name: 'THE BOY', enterOnCall: true, friends: { hero: 'look', mage: 'alert' }, cueWord: 'Up here', text: "Hey! Up here! The river came up and I can't get down!" },
      { who: 'hero', mood: 'shout', text: 'How long have you been up there?' },
      { name: 'THE BOY', friends: { mage: 'bow' }, cueWord: 'yesterday', text: 'Since yesterday. I came up for duskwing eggs.' },
      { who: 'mage', mood: 'worried', text: 'Are you hurt?' },
      { name: 'THE BOY', text: "No. But there's a nest up here with two big ones in it, and they keep looking at me." },
      { who: 'hero', mood: 'neutral', text: 'Stay by the bell, away from the nest.' },
      { name: 'THE BOY', friends: { mage: 'bow' }, cueWord: "mum", text: "My mum thinks I'm at my aunt's. Please hurry." },
      { who: 'mage', mood: 'determined', text: "We're coming! Just stay where you are!" },
    ],
    choices: [
      { label: 'Swim out for him', sub: '{hero} loses 90 HP. +30 gold. Choose a boon', fx: s => { RE.hurt(s, 'hero', 90); RE.gold(s, 30); }, boon: true,
        after: [
          { who: 'hero', mood: 'determined', text: 'When I get there, get on my back and hold on to my collar.' },
          { name: 'THE BOY', friends: { mage: 'lean' }, text: "I can't swim!" },
          { who: 'hero', mood: 'neutral', text: "You don't have to. Sophie, can you be there when I get back? I might need a hand getting out." },
          { who: 'mage', mood: 'determined', text: "Right here. Aim for me!" },
          { say: "The duskwings dive at them the whole way back. Sophie wades in and pulls them both up the bank.", friends: { mage: 'lean', hero: 'breath' }, cueWord: 'wades' },
          { name: 'THE BOY', text: "Mum says I have to pay you for getting me down." },
          { who: 'mage', mood: 'surprised', text: "She knows you're here?" },
          { name: 'THE BOY', friends: { hero: 'tilt' }, cueWord: 'last time', text: "She told me last time." },
          { who: 'hero', mood: 'surprised', text: "Last time?" },
          { name: 'THE BOY', text: "It was a different tower.", friends: { mage: 'laugh' }, cueWord: 'different' },
          { say: "He counts thirty gold into Sophie's hand." },
        ], gain: '+30 gold  ·  {hero} -90 HP' },
      { label: 'Climb the outside', sub: 'Fight the nest at the top. +30 gold after', fight: { name: 'The bell tower nest', kinds: ['duskwing', 'duskwing'] },
        after: [
          { who: 'hero', mood: 'determined', text: "I'll climb up the outside. Keep him talking." },
          { who: 'mage', mood: 'worried', text: 'About what?' },
          { who: 'hero', mood: 'neutral', text: 'Anything. Just keep him away from that nest.' },
          { who: 'mage', mood: 'flustered', friends: { hero: 'look' }, cueWord: 'bell', text: "How old are you? No, don't show me! Hold on to the bell!" },
          { name: 'THE BOY', text: "Eleven! They're getting up!" },
        ],
        won: { gold: 30,
          after: [
            { name: 'THE BOY', text: "You knocked it into the bell! I've never heard it that loud." },
            { say: 'They climb down with the boy between them. On the bank he gives Sophie all his money, thirty gold.' },
            { who: 'mage', mood: 'worried', text: "You don't have to do that. He's just glad you're all right." },
            { name: 'THE BOY', friends: { mage: 'soft' }, cueWord: 'mum', text: 'My mum would make me.' },
          ], gain: '+30 gold' } },
    ],
  },

  // ---------------------------------------------------------------- act 2: Mistpine Hollow
  // The duelist (picked 2026-12-07): "like sanji from one piece". Gallant with girls, rude and competitive with the
  // boys, cooks, cocky but humble. Two of these come before he joins, so they're the hero and the mage alone.
  sap: {
    title: 'THE STICKY PINE', act: 2, when: s => RE.has(s, 'mage') && !RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'This tree smells like cake. Come smell it.' },
      { who: 'hero', mood: 'neutral', text: "That's sap. Don't touch it." },
      { who: 'mage', mood: 'surprised', friends: { hero: 'look' }, text: "...I'm stuck." },
      { who: 'hero', mood: 'neutral', text: 'How stuck?' },
      { who: 'mage', mood: 'flustered', friends: { hero: 'duck' }, cueWord: "hands", text: 'Both hands, and some of my hair.' },
    ],
    choices: [
      { label: 'Pull her off', sub: 'Sophie loses 40 HP. +1 material for the Forge', fx: s => { RE.hurt(s, 'mage', 40); RE.parts(s, 1); },
        after: [
          { who: 'hero', mood: 'determined', friends: { mage: 'recoil' }, cueWord: 'One', text: 'On three. One.' },
          { who: 'mage', mood: 'hurt', friends: { hero: 'recoil' }, text: 'Ow! You said three!' },
          { who: 'hero', mood: 'embarrassed', text: "I'm sorry. I thought it'd hurt less if I did it quick." },
          { who: 'mage', mood: 'worried', text: "There's some in my hair. I want all three numbers this time." },
          { who: 'hero', mood: 'neutral', text: "You count. I'll pull when you say." },
          { who: 'mage', mood: 'worried', text: "One. Two... wait." },
          { who: 'hero', mood: 'neutral', text: "I'm waiting." },
          { who: 'mage', mood: 'determined', text: "Three!", friends: { hero: 'lean' }, cueWord: 'Three' },
          { say: 'She comes away with sap up to her elbows and a lump of amber about the size of an egg. The forge can use it.' },
        ], gain: '+1 material for the Forge  ·  Sophie -40 HP' },
      { label: 'Freeze the sap and snap it', sub: "+1 material. Cold hands: the next fight's timing windows are 15% smaller", fx: s => { RE.cold(s); RE.parts(s, 1); },
        after: [
          { who: 'mage', mood: 'casting', friends: { hero: 'lean' }, cueWord: 'freezes', text: 'If it freezes, it should snap. I think.' },
          { who: 'hero', mood: 'worried', text: 'Watch your fingers.' },
          { say: 'The frozen sap breaks off clean. She keeps the biggest lump of amber for the forge.' },
        ], gain: '+1 material for the Forge  ·  Cold hands next fight' },
      { label: 'Wait for it to soften', sub: 'Everyone loses 10% of max HP to the cold. +1 Honey each fight', need: () => RE.room('honey'), needSay: 'Honey: limit reached', fx: s => { RE.all(s, -0.1); RE.bottle('honey'); },
        after: [
          { who: 'hero', mood: 'neutral', text: 'It goes soft when it warms up. We just wait.' },
          { who: 'mage', mood: 'worried', text: 'How long?' },
          { who: 'hero', mood: 'neutral', text: "About an hour. Here, you can lean on me." },
          { who: 'mage', mood: 'neutral', text: "You can go on if you want. I can catch up." },
          { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, text: "I'm staying. You haven't got a hand free to scratch your nose." },
          { who: 'mage', mood: 'flustered', text: "It didn't itch until you said that." },
          { who: 'hero', mood: 'half', text: "Which side?" },
          { who: 'mage', mood: 'giggle', text: "A bit to the left. There.", friends: { hero: 'soft' }, cueWord: 'There' },
          { say: "It takes an hour, and they're both shivering by the end. She scrapes the soft sap into a jar to eat later." },
        ], gain: '+1 Honey  ·  Everyone -10% HP' },
    ],
  },

  lantern: {
    title: 'A LANTERN IN THE MIST', act: 2, when: s => RE.has(s, 'mage') && !RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a light in the trees. Is someone out there?" },
      { who: 'hero', mood: 'worried', text: "I don't know. Hold on, I'll come look with you." },
      { who: 'mage', mood: 'worried', friends: { hero: 'lean' }, cueWord: 'lantern', text: "Does that look like a lantern to you?" },
      { who: 'hero', mood: 'neutral', friends: { mage: 'tilt' }, cueWord: "high", text: "Maybe. It's awfully high up." },
    ],
    choices: [
      { label: 'Go and get it', sub: '50/50: +2 materials and the lantern (a keepsake: every ? stop on the map shows what it is), or {hero} loses 50 HP', odds: 0.5,
        win: { fx: s => { RE.parts(s, 2); RE.keep(s, 'kMistLantern'); },
          after: [
            { who: 'mage', mood: 'neutral', text: "Oh, it's just a lantern on a hook." },
            { who: 'hero', mood: 'neutral', text: 'Someone hung it there and never came back for it.' },
            { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'keep', text: '...Can I keep it? It still works.' },
            { who: 'hero', mood: 'neutral', text: "Sure. You'll be able to read after I put the fire out." },
            { who: 'mage', mood: 'surprised', text: "You knew I was still up?" },
            { who: 'hero', mood: 'half', text: "You read the funny bits out loud.", friends: { mage: 'duck' }, cueWord: 'loud' },
            { say: 'Under the hook is an old pack, soaked through. The tools inside are still good.' },
          ], gain: '+2 materials for the Forge  ·  Keepsake: Mist Lantern' },
        lose: { fx: s => RE.hurt(s, 'hero', 50),
          after: [
            { who: 'hero', mood: 'surprised', friends: { mage: 'recoil' }, text: "It moved. That's not a lantern." },
            { say: "A huge moth flies straight into his face. A cloud of glowing dust hangs in the air.", friends: { hero: 'recoil', mage: 'lean' }, cueWord: 'face' },
            { who: 'mage', mood: 'worried', text: "Are you all right?" },
            { who: 'hero', mood: 'hurt', text: "Yeah. Why are you staring?" },
            { who: 'mage', mood: 'surprised', friends: { hero: 'look' }, cueWord: 'glowing', text: "Your eyebrows are glowing." },
          ], gain: '{hero} -50 HP' } },
      { label: 'Keep to the path', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'worried', text: "What if it's somebody lost?" },
          { who: 'hero', mood: 'neutral', friends: { mage: 'nod' }, cueWord: 'give', text: "Then let's give them something to follow. How does that song of yours go?" },
          { say: 'They sing the first verse twice. Nobody answers. The light recedes into the mist.' },
        ] },
    ],
  },

  goats: {
    title: 'THE LOST GOATS', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { name: 'THE GOATHERD', text: 'Have you seen my goats? White ones, nine of them. They ran off in the mist.' },
      { who: 'duelist', mood: 'neutral', text: 'How far can they get?' },
      { name: 'THE GOATHERD', friends: { duelist: 'look' }, cueWord: "drop", text: "Far. There's a drop past the pines. If they go over it, that's my winter gone." },
      { who: 'hero', mood: 'neutral', text: "We can't even see our own feet out here." },
      { name: 'THE GOATHERD', text: "I'll pay you thirty-five. Please." },
      { who: 'duelist', mood: 'smirk', friends: { hero: 'tilt' }, cueWord: "horses", text: "I used to call the horses in back home. Goats can't be that much harder." },
    ],
    choices: [
      { label: 'Search the mist together', sub: 'Everyone loses 15% of max HP. +35 gold', fx: s => { RE.all(s, -0.15); RE.gold(s, 35); },
        after: [
          { who: 'mage', mood: 'happy', text: 'Found one! It was eating my bag.' },
          { who: 'duelist', mood: 'hurt', text: 'Seven, eight... ow! That one kicks. Nine.' },
          { who: 'hero', mood: 'hurt', friends: { duelist: 'recoil' }, text: "I found the drop." },
          { who: 'duelist', mood: 'cold', text: "Hey! Don't move. I'll come get you." },
          { who: 'mage', mood: 'determined', friends: { duelist: 'nod' }, cueWord: 'belt', text: "Simon, let me get hold of your belt first." },
          { who: 'duelist', mood: 'worried', text: "Got me? Good. {hero}, say something. I can't see you." },
          { who: 'hero', mood: 'worried', text: "Down here. A little to your left." },
          { who: 'duelist', mood: 'neutral', text: "There you are. Come on, I've got you.", friends: { mage: 'breath' }, cueWord: 'got' },
          { say: 'By dark all nine are back in the pen. The goatherd counts them twice before she pays the thirty-five.' },
        ], gain: '+35 gold  ·  Everyone -15% HP' },
      { label: 'Let Simon call them', sub: '50/50: +35 gold, or Simon loses 60 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 35),
          after: [
            { who: 'duelist', mood: 'smirk', text: 'You keep it low and slow. Took me a whole summer to get that right.' },
            { who: 'hero', mood: 'surprised', friends: { duelist: 'soft' }, cueWord: 'like', text: "Look at that. They like you." },
            { who: 'duelist', mood: 'neutral', text: "Well, of course they do. Go on, give it a try. A little lower." },
            { say: 'They follow him out of the mist in a line. The goatherd pays them and shuts the gate behind the last one.' },
          ], gain: '+35 gold' },
        lose: { fx: s => RE.hurt(s, 'duelist', 60),
          after: [
            { who: 'duelist', mood: 'hurt', friends: { mage: 'look' }, text: "That's... a big goat." },
            { who: 'mage', mood: 'worried', text: "That's the ram! Run!" },
            { say: 'The ram chases him around a pine three times before the goatherd whistles it off. The other goats come in on their own.' },
          ], gain: 'Simon -60 HP' } },
      { label: 'Wish her luck', sub: 'Nothing gained, nothing lost',
        after: [
          { name: 'THE GOATHERD', text: "Fine. I'll find them myself." },
          { who: 'duelist', mood: 'sad', friends: { hero: 'bow' }, cueWord: 'helped', text: "We could've helped her, you know." },
          { who: 'hero', mood: 'neutral', text: "I know. I couldn't see where you were and you were right next to me." },
          { say: 'They can hear her whistling out in the mist for a long time.' },
        ] },
    ],
  },

  frozenPond: {
    title: 'FISH UNDER THE ICE', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There are fish under the ice! Right there, look." },
      { who: 'duelist', mood: 'neutral', text: "Those are silverbacks. They're good eating if you cook them right." },
      { who: 'hero', mood: 'neutral', text: 'You cook?' },
      { who: 'duelist', mood: 'smirk', friends: { mage: 'look', hero: 'look' }, cueWord: "forty", text: 'I used to feed forty people after the late show. Mind you, I burned the first hundred fish.' },
      { who: 'mage', mood: 'happy', friends: { duelist: 'soft' }, cueWord: "now", text: 'Could you do some now?' },
    ],
    choices: [
      { label: 'Cut a hole and fish', sub: '{hero} loses 30 HP. Everyone heals 35% of max HP', fx: s => { RE.hurt(s, 'hero', 30); RE.all(s, 0.35); },
        after: [
          { who: 'hero', mood: 'hurt', friends: { duelist: 'lean' }, text: 'Found the thin part. With my leg.' },
          { who: 'duelist', mood: 'smirk', text: 'You found a fish too. Hand it here and go dry off.' },
          { say: "By the time his boots stop steaming, Simon's got the fish sizzling on a flat stone.", friends: { mage: 'lean' }, cueWord: 'sizzling' },
          { who: 'mage', mood: 'happy', text: "This is so good. What's on it?" },
          { who: 'duelist', mood: 'smirk', text: "Pine salt. Here, rub a little between your fingers. Smell that?" },
          { say: "{hero} holds out his palm for some, too. They eat until there's nothing left but bones.", friends: { hero: 'lean', duelist: 'soft' }, cueWord: 'palm' },
        ], gain: 'Everyone heals 35% of max HP  ·  {hero} -30 HP' },
      { label: 'Freeze one out for him', sub: 'Sophie starts the next fight with no Focus. Everyone heals 35% of max HP', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.all(s, 0.35); },
        after: [
          { who: 'mage', mood: 'casting', text: 'If I freeze around one, we can lift it straight out.' },
          { who: 'duelist', mood: 'surprised', friends: { mage: 'soft' }, cueWord: 'clever', text: "...Okay, that's clever." },
          { who: 'mage', mood: 'happy', text: "Could you show me how to cook it?" },
          { who: 'duelist', mood: 'smirk', text: "Of course. First thing you do is get all that ice off it.", friends: { mage: 'laugh' }, cueWord: 'ice' },
          { who: 'mage', mood: 'giggle', text: "I think that might be your bit." },
          { who: 'duelist', mood: 'smirk', friends: { mage: 'look' }, cueWord: 'turn', text: "All right. You turn it when I tell you." },
          { say: "He tells her when to turn the fish. She tells him when his sleeve starts to smoke. They eat every bit." },
        ], gain: 'Everyone heals 35% of max HP  ·  Sophie: no Focus next fight' },
      { label: 'Walk on', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'duelist', mood: 'bored', text: 'Dried bread again, then.' },
          { who: 'mage', mood: 'neutral', text: "I like it fine." },
          { who: 'duelist', mood: 'neutral', friends: { mage: 'duck' }, cueWord: 'dipping', text: "You've been dipping it in your water so you can bite through it." },
          { who: 'mage', mood: 'neutral', text: "I didn't say I liked it dry." },
          { who: 'duelist', mood: 'smirk', friends: { mage: 'laugh' }, cueWord: 'lake', text: "Next lake, I'm cooking." },
        ] },
    ],
  },

  armWrestle: {
    title: "THE WOODCUTTER'S STUMP", act: 2, when: s => RE.has(s, 'duelist'),
    talk: [
      { name: 'THE WOODCUTTER', text: 'Beat me at the stump and the purse is yours, forty gold. Lose, and you chop my wood.' },
      { who: 'duelist', mood: 'smirk', friends: { hero: 'tilt' }, cueWord: "never", text: "I've never lost one of these." },
      { who: 'hero', mood: 'neutral', text: 'Never?' },
      { who: 'duelist', mood: 'flustered', friends: { hero: 'laugh' }, text: '...Twice. Both times to the same woman.' },
      { name: 'THE WOODCUTTER', text: "Either of you. I've got all day, and a lot of wood." },
    ],
    choices: [
      { label: '{hero} goes', sub: '50/50: +40 gold, or {hero} loses 40 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'hero', mood: 'surprised', text: 'Wait, I won?' },
            { name: 'THE WOODCUTTER', text: 'Fair and square.' },
            { who: 'duelist', mood: 'laughing', friends: { hero: 'soft' }, cueWord: 'hand', text: "I thought he had you! Look at my hand. I was squeezing right along with you." },
            { say: 'The woodcutter pays the forty and shakes his hand.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.hurt(s, 'hero', 40),
          after: [
            { who: 'hero', mood: 'hurt', friends: { duelist: 'look' }, cueWord: 'bend', text: "My arm doesn't bend that way." },
            { who: 'duelist', mood: 'worried', text: "Can you move your fingers?" },
            { who: 'hero', mood: 'hurt', text: "A bit. How much wood is there?" },
            { who: 'duelist', mood: 'neutral', text: "Don't look. I'll take the first pile.", friends: { hero: 'breath' }, cueWord: 'first' },
            { name: 'THE WOODCUTTER', text: "Axe is by the shed." },
            { say: 'They chop his wood until sundown. He gives them supper after.' },
          ], gain: '{hero} -40 HP' } },
      { label: 'Simon goes', sub: '50/50: +40 gold, or Simon loses 40 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'duelist', mood: 'smirk', text: "It's all in the wrist. Two years of fencing, every morning." },
            { name: 'THE WOODCUTTER', friends: { duelist: 'soft' }, cueWord: 'shoulder', text: 'I felt that up to my shoulder. Here, forty.' },
            { say: 'The woodcutter pays up and asks him to come back for another go.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.hurt(s, 'duelist', 40),
          after: [
            { who: 'duelist', mood: 'hurt', friends: { hero: 'lean' }, text: "Ow. That's three, then." },
            { who: 'hero', mood: 'worried', friends: { duelist: 'soft' }, cueWord: 'axe', text: "Give me the axe. I'll start. You let me know when you can feel your fingers." },
            { name: 'THE WOODCUTTER', text: 'Axe is by the shed.' },
            { say: 'They chop his wood until sundown. Simon does his share left-handed.' },
          ], gain: 'Simon -40 HP' } },
      { label: 'Chop his wood for pay', sub: 'Everyone starts the next fight with 1 less Focus. +20 gold', fx: s => { RE.next(s, 'all', { startFocus: -1 }); RE.gold(s, 20); },
        after: [
          { name: 'THE WOODCUTTER', text: "No contest, then? I'll still pay you for chopping. Twenty." },
          { who: 'duelist', mood: 'bored', text: "Twenty's twenty." },
          { who: 'mage', alt: 'hero', mood: 'neutral', friends: { duelist: 'nod' }, cueWord: 'show', text: "I'll stack. Simon, will you show me how you do the ends?" },
          { who: 'duelist', mood: 'neutral', text: "Two this way, two across. Now give it a push." },
          { who: 'duelist', mood: 'flustered', text: "...A much smaller push.", friends: { hero: 'laugh' }, cueWord: 'smaller' },
          { say: "The third pile stays up. They leave tired, with twenty gold." },
        ], gain: '+20 gold  ·  Everyone: -1 Focus next fight' },
    ],
  },

  toll: {
    title: 'THE TOLL ROPE', act: 2, when: s => RE.has(s, 'duelist'),
    talk: [
      { name: 'THE TOLL SISTERS', text: "Road's closed. Thirty gold to pass." },
      { who: 'hero', mood: 'neutral', friends: { duelist: 'soft' }, cueWord: "rope", text: "It's a rope." },
      { name: 'THE TOLL SISTERS', text: "It's our rope. We cleared this road after the rockslide. Nobody else did." },
      { who: 'duelist', mood: 'neutral', friends: { hero: 'tilt' }, cueWord: "complaining", text: "We've been complaining about those rocks for two days. I'd pay them." },
      { name: 'THE TOLL SISTERS', text: "Listen to your friend. We'll even tell you which path the wolves use." },
    ],
    choices: [
      { label: 'Pay the toll', sub: '-30 gold. Everyone starts the next fight with 2 more Focus', fx: s => { RE.gold(s, -30); RE.next(s, 'all', { startFocus: 2 }); }, need: s => s.gold >= 30,
        after: [
          { name: 'THE TOLL SISTERS', friends: { duelist: 'look' }, cueWord: 'left', text: 'Stay off the left path. Take the shortcut by the split rock.' },
          { who: 'duelist', mood: 'bow', text: 'Thank you. And thanks for clearing the road.' },
          { say: "The shortcut saves them half a day, and they don't see a single wolf." },
        ], gain: '-30 gold  ·  Everyone: +2 Focus next fight' },
      { label: 'Step over the rope', sub: 'Fight the toll keepers’ wolves. +30 gold after', fight: { name: 'The toll rope', kinds: ['fogfang', 'fogfang'] },
        after: [
          { who: 'hero', mood: 'neutral', text: "I'm stepping over it." },
          { name: 'THE TOLL SISTERS', friends: { duelist: 'look' }, text: 'Dogs!' },
          { who: 'hero', mood: 'surprised', text: "Those aren't dogs." },
          { who: 'duelist', mood: 'cold', text: "They're wolves! Back up, I'll take this side." },
        ],
        won: { gold: 30,
          after: [
            { name: 'THE TOLL SISTERS', text: 'All right! All right, you can use the road.' },
            { who: 'duelist', mood: 'worried', text: "You knew which path the wolves use because they're yours?" },
            { name: 'THE TOLL SISTERS', text: "They followed us home. We only fed them once." },
            { who: 'hero', mood: 'deadpan', text: "What did you feed them?", friends: { duelist: 'look' }, cueWord: 'feed' },
            { say: 'The sisters leave thirty gold on the rope post and go back up the hill. They take the rope with them.' },
          ], gain: '+30 gold' } },
    ],
  },

  // (the long one of act 2)
  cottage: {
    title: 'THE COTTAGE IN THE SNOW', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a cottage, with smoke. Someone lives all the way out here?" },
      { name: 'THE OLD WOMAN', enterOnCall: true, friends: { mage: 'look' }, cueWord: 'Stay', text: 'Stay where you are! There are wolves about.' },
      { who: 'hero', mood: 'neutral', text: "Yeah, we've met." },
      { name: 'THE OLD WOMAN', friends: { duelist: 'bow' }, cueWord: "nights", text: "Three nights they've been at my door. I'm out of wood and I can't get to the pile." },
      { who: 'duelist', mood: 'neutral', text: 'How many?' },
      { name: 'THE OLD WOMAN', text: 'Three. A big gray one leads them.' },
      { who: 'mage', mood: 'worried', text: 'Where are they now?' },
      { name: 'THE OLD WOMAN', friends: { mage: 'recoil', duelist: 'recoil' }, cueWord: "Behind", text: 'Behind you, dear.' },
      { who: 'duelist', mood: 'cold', text: "Get inside. We've got this." },
    ],
    choices: [
      { label: 'Stand at her door', sub: 'Fight the pack. +40 gold and +2 materials after', fight: { name: 'The cottage door', kinds: ['fogfang', 'fogfang', 'fogfang'] },
        after: [
          { who: 'hero', mood: 'determined', friends: { duelist: 'nod' }, cueWord: 'each', text: 'Three of them, so one each.' },
          { who: 'duelist', mood: 'smirk', text: "I'll take the gray one." },
          { who: 'mage', mood: 'determined', text: "I've got the left one!" },
        ],
        won: { gold: 40, fx: s => RE.parts(s, 2),
          after: [
            { name: 'THE OLD WOMAN', text: "Come in, and take your boots off. You'll eat before you go." },
            { who: 'hero', mood: 'neutral', text: "In a minute. Let me bring you some wood first." },
            { who: 'duelist', mood: 'smirk', friends: { hero: 'nod' }, cueWord: 'fire', text: "I'll get the fire going. Ma'am, could I borrow your kitchen?" },
            { who: 'mage', mood: 'neutral', friends: { duelist: 'soft' }, cueWord: 'peel', text: "I'll peel. Will you show me how you make those little curls?" },
            { who: 'duelist', mood: 'smirk', friends: { mage: 'soft' }, cueWord: 'longest', text: "Pick out the longest carrot you can find." },
            { say: 'Over stew, the old woman tells them about her husband, who built the cottage. Sophie stays up to hear the whole story.' },
            { say: "In the morning she pays them, and gives them his old tools from the shed." },
          ], gain: '+40 gold  ·  +2 materials for the Forge' } },
      { label: 'Chop her wood and stay the night', sub: 'Everyone loses 20% of max HP to the cold. Rests heal 10% more', fx: s => { RE.all(s, -0.2); s.restMore = (s.restMore || 0) + 0.1; },
        after: [
          { who: 'hero', mood: 'neutral', text: "If we keep the fire going all night, they won't come near it." },
          { say: 'They chop wood in the snow until their hands go numb. The wolves keep to the trees.' },
          { name: 'THE OLD WOMAN', text: "See how I leave a gap under the logs? That's where you want the air to get in." },
          { who: 'mage', mood: 'happy', text: "I'm writing that down." },
          { who: 'duelist', mood: 'neutral', text: "I'll take first watch. I'm used to late nights." },
          { who: 'mage', mood: 'neutral', friends: { duelist: 'look' }, cueWord: 'together', text: "How about we take it together? You can tell me about the shows." },
          { who: 'duelist', mood: 'smirk', friends: { mage: 'laugh' }, cueWord: 'trapdoor', text: "Did I ever tell you how I got stuck in the trapdoor?" },
          { who: 'mage', mood: 'surprised', text: "On your way up or on your way down?" },
          { who: 'duelist', mood: 'flustered', text: "Well, I was meant to be on my way up. My trousers went down.", friends: { mage: 'laugh' }, cueWord: 'trousers' },
          { say: 'Long after midnight, {hero} can still hear Sophie laughing.' },
        ], gain: 'Rests heal 10% more  ·  Everyone -20% HP' },
    ],
  },

  // ---------------------------------------------------------------- act 3: Hollowdeep
  // The mine. The archer and healer join at its door (the act's second stop), so every one of these has them.
  // Archer (picked 2026-12-07): wild and loud, an excitable outdoorsy kid, big reactions, jumps in first.
  // Healer (picked 2026-12-07): gentle and soft, quiet, kind, nervous about fights, worries out loud.
  // (2026-12-10 rewrite: the archer talks blunt and short but in whole sentences; the healer is bossy in a caring way)
  cart: {
    title: 'THE RUNAWAY CART', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { who: 'archer', mood: 'surprised', text: "There's a cart coming down the rails." },
      { who: 'healer', mood: 'worried', text: 'Is anyone in it?' },
      { who: 'archer', mood: 'neutral', friends: { healer: 'look' }, cueWord: "ore", text: "Just ore. And it doesn't have any brakes." },
      { who: 'mage', alt: 'hero', mood: 'worried', text: "It's going really fast." },
      { who: 'archer', mood: 'grin', friends: { healer: 'look', duelist: 'soft' }, cueWord: "ride", text: 'We could ride it.' },
      { who: 'healer', mood: 'surprised', text: "You used to make me get out and walk on this bit." },
      { who: 'archer', mood: 'grin', text: "You used to scream the whole way down.", friends: { healer: 'duck' }, cueWord: 'scream' },
      { who: 'healer', mood: 'stern', text: 'Tess.' },
    ],
    choices: [
      { label: 'Jump in', sub: '50/50: +40 gold, or everyone loses 15% of max HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { say: 'The cart hits a pile of sacks at the bottom of the hill and stops.', friends: { healer: 'recoil', hero: 'duck' }, cueWord: 'hits' },
            { who: 'archer', mood: 'laughing', text: 'Again!' },
            { who: 'hero', mood: 'neutral', friends: { archer: 'duck' }, cueWord: 'push', text: "You want to push it all the way back up?" },
            { who: 'archer', mood: 'neutral', text: "...How far did we go?" },
            { say: 'As they climb out, they find silver mixed in with the ore.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.all(s, -0.15),
          after: [
            { friends: { healer: 'recoil', archer: 'duck', mage: 'look' }, cueWord: 'tips over', say: 'The cart tips over at the bottom and throws them all into a heap of sacks.' },
            { who: 'healer', mood: 'stern', text: 'Nobody get up yet. Tess?' },
            { who: 'archer', mood: 'hurt', friends: { healer: 'duck' }, text: "I'm here. You're sitting on my coat." },
            { who: 'healer', mood: 'worried', text: "Oh, sorry. I couldn't tell whose knee that was." },
            { who: 'archer', mood: 'neutral', text: "Mine. That's yours I've been holding on to." },
          ], gain: 'Everyone -15% HP' } },
      { label: 'Stop it', sub: '{hero} loses 50 HP. +2 materials', fx: s => { RE.hurt(s, 'hero', 50); RE.parts(s, 2); },
        after: [
          { who: 'hero', mood: 'determined', text: "I'll stop it." },
          { who: 'hero', mood: 'hurt', friends: { duelist: 'lean' }, text: "I'm going backwards." },
          { who: 'duelist', mood: 'neutral', text: 'Plant your feet wide and lean into it. Like this.' },
          { who: 'hero', mood: 'hurt', text: "Simon, you're on my foot." },
          { who: 'duelist', mood: 'flustered', text: "Sorry! Don't let go!", friends: { hero: 'recoil' }, cueWord: 'go' },
          { say: 'Between them they stop it a step from the drop. Some of the ore is good enough for the forge.' },
        ], gain: '+2 materials for the Forge  ·  {hero} -50 HP' },
      { label: 'Let it go by', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'sulking', text: 'We could have ridden it.' },
          { who: 'healer', mood: 'neutral', friends: { archer: 'look' }, cueWord: 'yes', text: "I know. I nearly said yes." },
          { who: 'archer', mood: 'surprised', text: "You did?" },
          { who: 'healer', mood: 'teasing', text: "Well, I used to like the first bit.", friends: { archer: 'laugh' }, cueWord: 'first' },
        ] },
    ],
  },

  canary: {
    title: 'THE LITTLE YELLOW BIRD', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'mage', alt: 'hero', mood: 'surprised', text: "There's a bird in a cage down here. Why would anyone bring a bird into a mine?" },
      { who: 'archer', mood: 'neutral', friends: { mage: 'bow' }, text: 'If the air goes bad, it stops singing.' },
      { who: 'mage', alt: 'hero', mood: 'sad', text: 'Oh.' },
      { who: 'healer', mood: 'worried', friends: { archer: 'look' }, cueWord: "water", text: "Its water's almost gone. Somebody left in a hurry." },
      { who: 'archer', mood: 'neutral', text: "Here, use my water. I'll have a look down that tunnel." },
      { who: 'healer', mood: 'stern', text: "Only as far as you can hear him.", friends: { archer: 'nod' }, cueWord: 'hear' },
    ],
    choices: [
      { label: 'Take the bird with you', sub: 'A keepsake: in each fight, the bird sings before the first enemy attack. You get double the time to block it', fx: s => RE.keep(s, 'kCanary'),
        after: [
          { who: 'healer', mood: 'smile', text: 'Come on, then. You can ride with me.' },
          { say: "Celestia hums a few notes. The bird sings them back.", friends: { archer: 'lean' }, cueWord: 'back' },
          { who: 'mage', alt: 'hero', mood: 'happy', friends: { healer: 'soft' }, cueWord: 'song', text: "It likes that song! Keep going, Celestia." },
          { who: 'archer', mood: 'grin', text: "You remember the rest?" },
          { who: 'healer', mood: 'amused', text: "I was hoping you would." },
          { who: 'archer', mood: 'neutral', text: "I only know the bit you used to sing over and over." },
          { who: 'healer', mood: 'teasing', friends: { archer: 'soft' }, cueWord: 'both', text: "Good. That's the bit we can both sing." },
          { say: 'The bird joins in halfway through. When they stop, it starts the verse again.' },
        ], gain: 'Keepsake: Canary' },
      { label: 'Go down the tunnel', sub: '50/50: +3 materials, or everyone loses 20% of max HP', odds: 0.5,
        win: { fx: s => RE.parts(s, 3),
          after: [
            { who: 'archer', mood: 'laughing', text: 'They left half a dig down here. Look at all this.' },
            { who: 'healer', mood: 'stern', friends: { archer: 'nod' }, cueWord: 'song', text: "Back before the song ends, Tess. And if he stops singing, you run." },
            { say: 'It sings the whole time. They come back up with full packs and soot on their faces.' },
          ], gain: '+3 materials for the Forge' },
        lose: { fx: s => RE.all(s, -0.2),
          after: [
            { who: 'mage', alt: 'hero', mood: 'worried', friends: { healer: 'recoil' }, text: 'Is it hard to breathe, or is it just me?' },
            { who: 'healer', mood: 'stern', text: 'Everyone out, right now.' },
            { who: 'archer', mood: 'worried', text: "I can't hear the bird." },
            { say: "Tess grabs the cage on the way out. They sit in the fresh air, coughing." },
            { who: 'healer', mood: 'worried', text: "Come on, little one." },
            { say: "A single, scratchy note. Tess finally takes her hand off the latch.", friends: { healer: 'breath', archer: 'bow' }, cueWord: 'note' },
          ], gain: 'Everyone -20% HP' } },
      { label: 'Open the cage', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'grin', text: 'Go on, get out.' },
          { who: 'hero', mood: 'neutral', friends: { archer: 'look' }, cueWord: 'tunnel', text: 'It went down the tunnel.' },
          { who: 'archer', mood: 'worried', text: "Hang on. Come back here, you." },
          { who: 'healer', mood: 'smile', text: "Tess. Look up." },
          { say: "The bird circles once above their heads and slips out through a crack in the roof.", friends: { archer: 'look' }, cueWord: 'above' },
        ] },
    ],
  },

  mushrooms: {
    title: 'THE GLOWING MUSHROOMS', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'archer', mood: 'grin', text: "Those are glow caps. I'm eating one." },
      { who: 'healer', mood: 'stern', friends: { archer: 'tilt' }, cueWord: "Wait", text: 'Wait. Let me look at them first.' },
      { who: 'archer', mood: 'sulking', text: 'I ate these all the time when I was a kid.' },
      { who: 'healer', mood: 'neutral', text: 'Some kinds, sure.' },
      { who: 'mage', alt: 'hero', mood: 'worried', text: 'What do the other kinds do?' },
      { who: 'healer', mood: 'neutral', friends: { mage: 'look', archer: 'duck' }, cueWord: "things", text: "You see things. Then you're sick." },
    ],
    choices: [
      { label: 'Let her eat one', sub: '50/50: Tess +3 Focus next fight, or Tess -60 HP', odds: 0.5,
        win: { fx: s => RE.next(s, 'archer', { startFocus: 3 }),
          after: [
            { who: 'archer', mood: 'laughing', friends: { healer: 'look' }, text: 'I feel great. I can hear everything.' },
            { who: 'healer', mood: 'worried', text: 'Your eyes are really big. Is that normal?' },
            { who: 'archer', mood: 'surprised', text: "Did you just say something about my eyes?" },
            { who: 'healer', mood: 'worried', text: "I whispered it.", friends: { archer: 'look' }, cueWord: 'whispered' },
            { say: 'She runs ahead of everyone for an hour.' },
          ], gain: 'Tess: +3 Focus next fight' },
        lose: { fx: s => RE.hurt(s, 'archer', 60),
          after: [
            { who: 'archer', mood: 'hurt', friends: { healer: 'look' }, cueWord: 'bad', text: 'That was a bad one. That was a really bad one.' },
            { who: 'healer', mood: 'healing', text: "I've got you. Here. Small sips." },
            { who: 'archer', mood: 'worried', text: "You're going to tell me you knew it." },
            { who: 'healer', mood: 'neutral', friends: { archer: 'soft' }, cueWord: 'ask', text: "I was going to ask if you'd like me to get your hair out of your face." },
            { who: 'archer', mood: 'hurt', text: "...Please." },
            { who: 'healer', mood: 'smile', text: "There. Lean on me.", friends: { archer: 'soft' }, cueWord: 'Lean' },
            { say: 'Celestia stays with her until she can stand.' },
          ], gain: 'Tess -60 HP' } },
      { label: 'Let Celestia pick some', sub: 'Everyone heals 20% of max HP. Celestia starts the next fight with no Focus', fx: s => { RE.all(s, 0.2); RE.next(s, 'healer', { startFocus: -FOCUS_MAX * 2 }); },
        after: [
          { who: 'healer', mood: 'neutral', text: 'These ones are fine. Never the spotty ones.' },
          { who: 'hero', mood: 'neutral', text: 'How do you know?' },
          { who: 'healer', mood: 'amused', friends: { archer: 'tilt' }, text: "I ate a spotty one." },
          { who: 'archer', mood: 'neutral', text: "How old were you?" },
          { who: 'healer', mood: 'neutral', text: "Old enough to be embarrassed about it, thank you." },
          { say: 'She sorts them for a long time and boils the good ones into a broth for everyone.' },
        ], gain: 'Everyone heals 20% of max HP  ·  Celestia: no Focus next fight' },
      { label: 'Keep walking', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'sulking', friends: { healer: 'tilt' }, cueWord: 'waste', text: "That's a waste of good caps." },
          { who: 'healer', mood: 'teasing', text: "What's in your pocket?" },
          { who: 'archer', mood: 'sulking', text: "Oh, fine." },
          { say: "Tess puts three of them back. Celestia waits for the fourth." },
        ] },
    ],
  },

  lampOil: {
    title: 'THE LAMP SELLER', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { name: 'THE LAMP SELLER', text: "Lamp oil, twenty a flask. There's no light at all in the deep tunnels." },
      { who: 'mage', alt: 'hero', mood: 'surprised', text: 'Twenty? For oil?' },
      { name: 'THE LAMP SELLER', text: 'I carry it down four hundred steps. If you want it cheaper, carry it yourself.' },
      { who: 'duelist', mood: 'smirk', friends: { hero: 'tilt' }, cueWord: "talk", text: "Let me talk to her. I'm good at this." },
      { who: 'hero', mood: 'neutral', friends: { duelist: 'duck' }, text: 'Are you?' },
      { who: 'duelist', mood: 'neutral', friends: { mage: 'soft' }, cueWord: "Usually", text: '...Usually.' },
    ],
    choices: [
      { label: 'Buy a flask', sub: '-20 gold. Everyone starts the next fight with 1 more Focus', fx: s => { RE.gold(s, -20); RE.next(s, 'all', { startFocus: 1 }); }, need: s => s.gold >= 20,
        after: [
          { name: 'THE LAMP SELLER', text: 'Keep the wick short. It burns longer.' },
          { who: 'mage', alt: 'hero', mood: 'neutral', text: "Simon, could you hold the lamp a bit higher? Simon?" },
          { who: 'duelist', mood: 'neutral', text: "I'm over here." },
          { who: 'mage', alt: 'hero', mood: 'happy', friends: { duelist: 'laugh' }, cueWord: 'pack', text: "Oh! Simon, I've been talking to your pack. I thought you were facing me." },
          { say: "With the lamps turned up, they can see each turn in the tunnel before they get to it." },
        ], gain: '-20 gold  ·  Everyone: +1 Focus next fight' },
      { label: 'Let Simon haggle', sub: '50/50: everyone +2 Focus next fight, or -40 gold', odds: 0.5,
        win: { fx: s => RE.next(s, 'all', { startFocus: 2 }),
          after: [
            { who: 'duelist', mood: 'neutral', text: "Two flasks for twenty, and we tell everyone up top where to find you." },
            { name: 'THE LAMP SELLER', text: "...Fine. Take two. Nobody's come down in weeks." },
            { who: 'archer', mood: 'surprised', friends: { duelist: 'soft' }, cueWord: 'shopping', text: "Nice work, Simon. Come shopping with me when we get back." },
            { say: 'They walk the next mile with both lamps burning.' },
          ], gain: 'Everyone: +2 Focus next fight' },
        lose: { fx: s => RE.gold(s, -40),
          after: [
            { who: 'duelist', mood: 'neutral', text: 'Fifteen?' },
            { name: 'THE LAMP SELLER', friends: { duelist: 'recoil' }, text: 'Forty.' },
            { who: 'hero', mood: 'surprised', text: 'You just said twenty!' },
            { name: 'THE LAMP SELLER', text: 'That was before he said fifteen.' },
            { who: 'duelist', mood: 'sad', friends: { hero: 'soft' }, text: "I'll make up the difference. Just don't tell Tess." },
            { who: 'hero', mood: 'neutral', text: "She's going to ask where the money went, Simon." },
            { who: 'archer', mood: 'neutral', text: "I heard the whole thing.", friends: { duelist: 'duck' }, cueWord: 'whole' },
            { who: 'duelist', mood: 'flustered', text: "...How far up those steps can you hear us?" },
            { who: 'archer', mood: 'grin', text: "I heard the bit about you being good at this." },
            { say: 'They pay the forty. The flask lasts them the rest of the mine.' },
          ], gain: '-40 gold' } },
      { label: 'Walk on in the dark', sub: 'Nothing lost',
        after: [
          { name: 'THE LAMP SELLER', friends: { mage: 'bow' }, cueWord: 'darker', text: 'Your choice. It only gets darker from here.' },
          { who: 'hero', mood: 'neutral', text: "We'll manage." },
          { who: 'duelist', mood: 'neutral', text: "All right. Everyone take hold of the pack in front." },
          { who: 'archer', mood: 'neutral', text: "That's my braid.", friends: { duelist: 'recoil' }, cueWord: 'braid' },
        ] },
    ],
  },

  echo: {
    title: 'THE BIG ECHO', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'archer', mood: 'grin', text: 'This cave is huge. Hello!' },
      { who: 'healer', mood: 'stern', text: "Don't yell in caves." },
      { who: 'archer', mood: 'laughing', text: 'Listen, it yelled back! Hello!' },
      { who: 'healer', mood: 'stern', text: "Tess, how many times did you shout?" },
      { who: 'archer', mood: 'neutral', text: "Twice. Why?" },
      { who: 'mage', alt: 'hero', mood: 'worried', friends: { archer: 'look', duelist: 'look' }, cueWord: "last", text: "...That last one didn't sound like her." },
      { who: 'hero', mood: 'worried', text: "Something's coming." },
    ],
    choices: [
      { label: 'See what answered', sub: 'Fight what lives in the cave. +30 gold after', fight: { name: 'The big echo', kinds: ['moth', 'rockjaw'] },
        after: [
          { who: 'archer', mood: 'aiming', text: "I woke it up, so the first shot's mine." },
          { who: 'healer', mood: 'stern', friends: { archer: 'nod' }, cueWord: 'reach', text: 'Stay where I can reach you.' },
        ],
        won: { gold: 30,
          after: [
            { who: 'archer', mood: 'cocky', text: 'See? It was fine.' },
            { who: 'healer', mood: 'tired', friends: { archer: 'bow' }, text: 'Tess.' },
            { who: 'archer', mood: 'neutral', text: "...Sorry. I didn't see how close it got to you. Are you hurt?" },
            { who: 'healer', mood: 'worried', text: "No. I turned round and you were gone." },
            { who: 'archer', mood: 'worried', text: "I went round behind it. I thought you saw me." },
            { who: 'healer', mood: 'tired', text: "I couldn't see a thing. All I could hear was you yelling my name.", friends: { archer: 'bow' }, cueWord: 'name' },
            { who: 'archer', mood: 'worried', text: "...I'll stay with you on the way back." },
            { say: 'Its nest is full of things it took from miners, mostly coins. They split them by the light of the lantern.' },
          ], gain: '+30 gold' } },
      { label: 'Hush her and sneak past', sub: 'Tess starts the next fight with 1 less Focus (she sulks)', fx: s => RE.next(s, 'archer', { startFocus: -1 }),
        after: [
          { who: 'archer', mood: 'sulking', text: "Fine. I'll be quiet." },
          { who: 'healer', mood: 'smile', friends: { archer: 'look' }, cueWord: 'Tess', text: "Thank you. And Tess? You can still talk to me." },
          { say: "They tiptoe past the nest. At the next bend, Tess catches Celestia by the sleeve." },
          { who: 'archer', mood: 'neutral', text: "Was I really that loud?" },
          { who: 'healer', mood: 'amused', text: "I could hear you over the echo.", friends: { archer: 'duck' }, cueWord: 'echo' },
        ], gain: 'Tess: -1 Focus next fight' },
    ],
  },

  rooftop: {
    title: 'THE COIN IN THE ROOF', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { who: 'archer', mood: 'cocky', text: "There's a coin stuck up in the roof. I can hit it from here." },
      { who: 'duelist', mood: 'neutral', text: 'From here? No way.' },
      { who: 'archer', mood: 'cocky', friends: { duelist: 'tilt' }, text: 'Bet me.' },
      { who: 'healer', mood: 'worried', text: "Please don't shoot the roof we're standing under." },
      { who: 'hero', mood: 'neutral', friends: { healer: 'tilt', archer: 'soft' }, cueWord: "much", text: "How much were you thinking, Tess?" },
      { who: 'archer', mood: 'grin', text: "Twenty. Simon?" },
      { who: 'duelist', mood: 'smirk', text: "Twenty from you, thirty from me. One shot?", friends: { healer: 'sweat' }, cueWord: 'shot' },
    ],
    choices: [
      { label: 'Bet on Tess', sub: '50/50: +30 gold, or -20 gold', odds: 0.5, need: s => s.gold >= 20,
        win: { fx: s => RE.gold(s, 30),
          after: [
            { say: "The coin lands at Simon's feet. Three more tumble out after it." },
            { who: 'archer', mood: 'laughing', text: 'Pay up.' },
            { who: 'duelist', mood: 'surprised', friends: { archer: 'tilt' }, cueWord: 'again', text: "Can you do it again? I was watching your hand. I missed the whole thing." },
            { who: 'healer', mood: 'stern', text: "Once was plenty." },
            { who: 'archer', mood: 'grin', text: "I'll show you outside. Bring another thirty.", friends: { duelist: 'duck' }, cueWord: 'thirty' },
            { say: 'Simon counts out thirty gold into {hero}\'s hand.' },
          ], gain: '+30 gold' },
        lose: { fx: s => RE.gold(s, -20),
          after: [
            { who: 'archer', mood: 'surprised', text: 'It moved. I swear it moved.' },
            { who: 'duelist', mood: 'neutral', text: "It didn't. Twenty, please." },
            { who: 'healer', mood: 'worried', friends: { archer: 'look' }, text: "Some of the roof's coming down. Can we go?" },
            { say: 'Her arrow is still stuck up in the rock when they leave.' },
          ], gain: '-20 gold' } },
      { label: 'Talk them out of it', sub: 'Nothing lost',
        after: [
          { who: 'hero', mood: 'neutral', text: "Nobody's shooting the roof." },
          { who: 'archer', mood: 'sulking', text: 'I would have hit it.' },
          { who: 'healer', mood: 'smile', friends: { archer: 'soft' }, cueWord: 'worried', text: "I know you would. I was worried you'd bring the rest down with it." },
        ] },
    ],
  },

  // (the long one of act 3)
  oldMiner: {
    title: 'THE LAST MINER', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'mage'),
    talk: [
      { name: 'THE OLD MINER', text: "Who's there? If you're a crawler, I'm warning you, I bite back." },
      { who: 'hero', mood: 'neutral', text: "We're not crawlers." },
      { name: 'THE OLD MINER', friends: { healer: 'lean' }, text: "Huh, people. I haven't seen people down here in a month." },
      { who: 'healer', mood: 'worried', text: "You've been down here a month with that arm? Where's everybody else?" },
      { name: 'THE OLD MINER', text: "Went up top. I dug this mine for forty years. I'm not leaving it to bugs." },
      { who: 'archer', mood: 'neutral', text: 'How many are there?' },
      { name: 'THE OLD MINER', text: "Too many to count. They come up the east shaft every night. I haven't slept in a week." },
      { who: 'mage', mood: 'determined', friends: { hero: 'soft' }, cueWord: "sleep", text: "You need some sleep. We could take a watch." },
      { name: 'THE OLD MINER', text: "Can't pay you much." },
      { who: 'healer', mood: 'worried', text: "We'll work that out later. Can you bend your elbow?" },
      { name: 'THE OLD MINER', friends: { archer: 'recoil' }, cueWord: "Hear", text: "...Quiet. Hear that? They're early." },
    ],
    choices: [
      { label: 'Hold the east shaft', sub: 'Fight the crawlers. +40 gold and +2 materials after', fight: { name: 'The east shaft', kinds: ['moth', 'crawler', 'crawler'] },
        after: [
          { who: 'archer', mood: 'aiming', friends: { mage: 'nod' }, cueWord: 'Sophie', text: "There they are. Sophie, can you light up the far side for me?" },
          { who: 'mage', mood: 'determined', text: "Here?" },
          { who: 'archer', mood: 'aiming', text: "Perfect. Keep it there." },
          { who: 'healer', mood: 'stern', text: 'Stay close to me, all of you.' },
          { who: 'hero', mood: 'determined', text: 'Nothing gets past the shaft.' },
        ],
        won: { gold: 40, fx: s => RE.parts(s, 2),
          after: [
            { name: 'THE OLD MINER', friends: { archer: 'breath' }, text: "Hear that? Nothing. I can't remember the last time it was this quiet." },
            { who: 'mage', mood: 'happy', text: "You can get some sleep now." },
            { name: 'THE OLD MINER', text: "In a minute. Let me show you something first." },
            { say: 'He gives them the silver from his last dig, and shows Celestia the knot he ties his lamp off with.' },
            { say: "He lies down with his boots on. By the time Celestia gets the knot right, he's snoring.", friends: { mage: 'soft' }, cueWord: 'snoring' },
            { who: 'healer', mood: 'smile', text: "We should stay till he wakes up. I don't want him to eat breakfast alone." },
            { who: 'hero', mood: 'half', text: "How does he like his eggs?" },
            { name: 'THE OLD MINER', text: "Fried.", friends: { healer: 'look', mage: 'laugh' }, cueWord: 'Fried' },
          ], gain: '+40 gold  ·  +2 materials for the Forge' } },
      { label: 'Walk him up to daylight', sub: '+1 Potion each fight. Everyone starts the next fight with 1 less Focus', need: () => RE.room('potion'), needSay: 'Potions: limit reached', fx: s => { RE.bottle('potion'); RE.next(s, 'all', { startFocus: -1 }); },
        after: [
          { who: 'healer', mood: 'neutral', text: "If you can show us the way out, I can fix that arm in daylight." },
          { name: 'THE OLD MINER', text: "All right. Just till they're gone." },
          { say: "At the top Celestia takes off his sling. He keeps his eyes shut long after she's finished." },
          { who: 'mage', mood: 'neutral', text: "What's in the little bottle?" },
          { name: 'THE OLD MINER', friends: { mage: 'soft' }, cueWord: 'wife', text: "A potion. My wife made it for me. Here, you take it." },
          { who: 'healer', mood: 'worried', text: "What about your arm?" },
          { name: 'THE OLD MINER', text: "You've seen to that. I can bend it again, look." },
        ], gain: '+1 Potion  ·  Everyone: -1 Focus next fight' },
    ],
  },

  // ---------------------------------------------------------------- act 3: Sable (plan 21)
  // The optional boss. A crossroads, two swords in the road, and she waits. She never starts it. Built for the whole
  // party at level 9 (act 3's usual level is 7). A loss ends the event, not the run: everyone keeps the damage.
  // (v0.65.0) played as a scene (js/crossroads.js): they hide behind an ore cart and watch her practise, the archer
  // knows her, she turns round, and the choice comes up over the scene as it plays. The talk and the lines before the fight are the scene's; what comes after is said here.
  sable: {
    title: 'THE CROSSROADS', act: 3, scene: 'crossroads', when: s => (s.party || []).length >= 4 && (!Bank.story.sableMet || makeRng((s.seed * 4271 + 9) >>> 0)() < SABLE_CHANCE),          // (2026-12-07) the user: the first act 3 always has her, then it's a chance
    talk: [],
    choices: [
      { label: 'Confront her', go: 'confront',
        fight: { name: 'Sable', kinds: ['sable'], kind: 'elite' },
        won: { fx: s => sableSpoils(s),
          get after() {
            // Resolve after the drops. Seamcutter is only awarded once.
            const s = Run.s, again = s?.sableBlade === false;
            if (s && !RE.has(s, 'duelist')) return [
              { name: 'SABLE', text: "You moved before the dust stopped." },
              { who: 'hero', mood: 'neutral', text: "I still couldn't see the cut." },
              { name: 'SABLE', text: "You were looking in the right place, then." },
              ...(again ? [
                { who: 'hero', mood: 'surprised', text: "Did you put something in my pocket?" },
                { name: 'SABLE', text: "A Heartstone. The other one's in your coat." },
              ] : [
                { say: "She lays the shorter sword across the cart." },
                { who: 'hero', mood: 'surprised', text: "You're leaving that here?" },
                { name: 'SABLE', text: "Take it. If you know a good fencer, pass it on." },
              ]),
            ];
            const tess = !s || RE.has(s, 'archer');
            if (again) return [
              { who: 'duelist', mood: 'neutral', text: "Well? Did I get out of the way in time?" },
              { name: 'SABLE', text: "Almost. Turn around." },
              { who: 'duelist', mood: 'worried', text: "How bad is it?" },
              { who: tess ? 'archer' : 'hero', mood: tess ? 'grin' : 'half', text: "Just the coat.", friends: { duelist: 'breath' }, cueWord: 'coat' },
              { name: 'SABLE', text: "Here. For the tailor." },
              { say: "Simon finds two Heartstones in his pocket. He can see them through the new hole.", friends: { duelist: 'duck', [tess ? 'archer' : 'hero']: 'laugh' }, cueWord: 'hole' },
            ];
            return [
              { name: 'SABLE', text: "You moved before the dust stopped." },
              ...(tess ? [
                { who: 'duelist', mood: 'neutral', text: "Well, Tess called it." },
                { who: 'archer', mood: 'neutral', text: "I was going to. You'd already ducked.", friends: { duelist: 'look' }, cueWord: 'already' },
                { who: 'duelist', mood: 'surprised', text: "I did?" },
              ] : [
                { who: 'duelist', mood: 'surprised', text: "I did? I could feel the blade on my cheek." },
                { name: 'SABLE', text: "That was the flat of it." },
              ]),
              { name: 'SABLE', text: "Now, if you'd take your foot off my sword..." },
              { who: 'duelist', mood: 'flustered', text: "Oh! Sorry. Here." },
              { name: 'SABLE', text: "Keep it. It's a better length for you anyway.", friends: { duelist: 'notice' }, cueWord: 'Keep' },
              { who: 'duelist', mood: 'surprised', text: "Are you sure?" },
              { name: 'SABLE', text: "Try turning with it. See if the tip still catches on the ground." },
              ...(tess ? [
                { say: "The tip clears the ground by an inch. Simon turns to Tess before he's even finished.", friends: { archer: 'soft' }, cueWord: 'inch' },
                { who: 'archer', mood: 'grin', text: "Yeah, I saw." },
              ] : [
                { say: "The tip clears the ground by an inch. Simon tries the turn again." },
                { who: 'duelist', mood: 'neutral', text: "Oh, I like that. Thank you." },
              ]),
            ];
          }, gain: s => sableGain(s) },
        lost: {
          get after() {
            const s = Run.s;
            if (s && !RE.has(s, 'duelist')) return [
              { name: 'SABLE', text: "Easy. Hold still." },
              { say: "She presses a folded cloth to the cut." },
              { who: 'hero', mood: 'hurt', text: "How late was I?" },
              { name: 'SABLE', text: "You waited for the dust to stop. Try again when that heals." },
            ];
            if (s && !RE.has(s, 'archer')) return [
              { who: 'hero', mood: 'worried', text: "Simon! Why didn't you duck?" },
              { who: 'duelist', mood: 'hurt', text: "I wanted to see the cut." },
              { name: 'SABLE', text: "I used to do that. Here." },
              { say: "She holds out a hand. Simon gets as far as his knees." },
              { who: 'duelist', mood: 'hurt', text: "Do you mind if I stay down here a minute?" },
              { who: 'hero', mood: 'hurt', text: "Mind if I join you?" },
            ];
            const celestia = !s || RE.has(s, 'healer');
            return [
              { who: 'archer', mood: 'hurt', text: "Simon? I'm sorry. I called it too late." },
              { who: 'duelist', mood: 'worried', text: "I heard you. I stayed up to see the cut.", friends: { archer: 'look' }, cueWord: 'heard' },
              { who: 'archer', mood: 'surprised', text: "You did what?" },
              { name: 'SABLE', text: "I used to do that. Here." },
              { say: "She holds out a hand. Simon gets as far as his knees." },
              { who: celestia ? 'healer' : 'hero', mood: celestia ? 'stern' : 'worried', text: "Let him sit. Tess, can you hold this here?" },
              { who: 'duelist', mood: 'hurt', text: "Tess? I'm sorry." },
              { who: 'archer', mood: 'worried', text: "I thought she'd got your neck.", friends: { duelist: 'bow' }, cueWord: 'neck' },
              { say: celestia ? "Tess holds the bandage in place while Celestia sees to the others." : "Tess holds the bandage in place until the bleeding stops." },
            ];
          }, gain: 'Nothing gained. Everyone is left badly hurt' } },
      { label: 'Go around', go: 'around' },
    ],
  },
};

// ---------------------------------------------------------------- (v0.84.0) events for anywhere, each area, area 2's acts
// The user (2026-12-09): "develop some more random events with more unique rewards, act specific, area specific,
// general ones". any: on any act's road; area: either act of that area; act: that act only. Their rewards are the
// rarer kinds: keepsakes (boons only events give), the map's ? stops shown, a piece tempered, an ultimate filled,
// bond points, a relic.
Object.assign(ROAD_EVENTS, {
  // ---- anywhere
  mapCase: {
    title: 'THE MAP CASE', any: true, when: s => RE.has(s, 'mage') && RE.unknowns(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "Look what I found under that sack. Is it a map case?" },
      { who: 'hero', mood: 'neutral', text: "Yeah. Looks new, too." },
      { who: 'mage', mood: 'worried', friends: { hero: 'tilt' }, cueWord: "open", text: 'Should we open it? What if they come back?' },
      { who: 'hero', mood: 'half', text: "You've already got the lid off.", friends: { mage: 'duck' }, cueWord: 'lid' },
      { who: 'mage', mood: 'flustered', text: "It came off when I picked it up!" },
      { who: 'hero', mood: 'half', text: "Well, look for a name while you're in there." },
    ],
    choices: [
      { label: 'Read the map', sub: 'Reveal all ? stops on this map', fx: s => RE.reveal(s),
        after: [
          { who: 'mage', mood: 'surprised', friends: { hero: 'lean' }, text: "Every little stop is marked. I can barely read it." },
          { who: 'hero', mood: 'neutral', text: "Hold those two corners. I think it folds out." },
          { who: 'mage', mood: 'happy', text: "Oh! Go back a step." },
          { who: 'hero', mood: 'surprised', text: "How big is this thing?" },
          { who: 'mage', mood: 'giggle', text: "Keep going. I haven't got to the edge yet.", friends: { hero: 'duck' }, cueWord: 'edge' },
          { say: "Sophie copies the stops onto their map." },
        ], gain: 'The ? stops on this map are shown' },
      { label: 'Keep the case', sub: "+35 gold. It's good leather", fx: s => RE.gold(s, 35),
        after: [
          { who: 'hero', mood: 'neutral', text: "No name on the lid. Just the maker's stamp." },
          { who: 'hero', mood: 'neutral', text: "This is good leather. That's thirty-five gold, easy." },
          { who: 'mage', mood: 'pout', friends: { hero: 'duck' }, text: "You didn't even look at the map!" },
          { who: 'hero', mood: 'embarrassed', text: "...It's a really nice case." },
          { say: 'He folds the map and puts it back under the sack.' },
        ], gain: '+35 gold' },
    ],
  },

  roadStone: {
    title: 'THE STONE WITH A HOLE', any: true, when: s => RE.has(s, 'mage') && !Run.owns('kRoadStone'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'Look, a stone with a hole right through it. My aunt says those are lucky.' },
      { who: 'hero', mood: 'neutral', text: 'Lucky how?' },
      { who: 'mage', mood: 'neutral', text: "Well, she carried hers everywhere and she once fell off a roof without breaking anything." },
      { who: 'hero', mood: 'neutral', text: 'And if you look through the hole?' },
      { who: 'mage', mood: 'worried', friends: { hero: 'lean' }, text: "She'd never say. She'd just tell me to go find my own." },
    ],
    choices: [
      { label: 'Keep it', sub: "Road Stone stops one hit per fight if it would cost more than 25% of max HP", fx: s => RE.keep(s, 'kRoadStone'),
        after: [
          { who: 'mage', mood: 'neutral', text: "You keep it. You get hit more than I do." },
          { who: 'hero', mood: 'half', text: "That's because you're usually behind me." },
          { who: 'mage', mood: 'happy', text: "I know.", friends: { hero: 'soft' }, cueWord: 'know' },
          { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'back', text: "I'll carry it. You can have it back the next time you're going up on a roof." },
          { say: 'He ties it to his belt with a bit of string. It knocks against his sword with every step.' },
        ], gain: 'Keepsake: Road Stone' },
      { label: 'Look through the hole', sub: '50/50: everyone heals 25% of max HP, or {hero} loses 30 HP', odds: 0.5,
        win: { fx: s => RE.all(s, 0.25),
          after: [
            { who: 'mage', mood: 'surprised', text: 'Well? What do you see?' },
            { who: 'hero', mood: 'neutral', text: 'Your nose. Back up a bit.' },
            { who: 'mage', mood: 'flustered', text: "Oh. Let me see you." },
            { who: 'hero', mood: 'neutral', text: "See anything?" },
            { who: 'mage', mood: 'neutral', friends: { hero: 'duck' }, cueWord: 'cut', text: "You've got a little cut on your chin. When did you do that?" },
            { who: 'hero', mood: 'neutral', text: "This morning. I was shaving." },
            { who: 'mage', mood: 'surprised', text: "With what?" },
            { who: 'hero', mood: 'deadpan', text: "My knife. Why are you looking at my sword?", friends: { mage: 'laugh' }, cueWord: 'sword' },
            { say: "Sophie dabs the cut with a wet cloth. They sit a while longer, taking turns looking through the stone." },
          ], gain: 'Everyone heals 25% of max HP' },
        lose: { fx: s => RE.hurt(s, 'hero', 30),
          after: [
            { who: 'hero', mood: 'hurt', friends: { mage: 'look' }, text: 'Something flew in my eye.' },
            { who: 'mage', mood: 'worried', text: 'Hold still, let me see.' },
            { say: "It's a beetle, and it bites him twice before she gets it out." },
          ], gain: '{hero} -30 HP' } },
    ],
  },

  bundle: {
    title: 'THE WRAPPED BUNDLE', any: true, when: s => RE.has(s, 'mage') && s.gold >= 25,
    talk: [
      { name: 'THE TRADER', text: "Fifty gold. Don't ask what's in it." },
      { who: 'mage', mood: 'surprised', friends: { hero: 'duck' }, text: "What's in it?" },
      { name: 'THE TRADER', text: 'Something I need gone today.' },
      { who: 'hero', mood: 'neutral', friends: { mage: 'tilt' }, text: "It's heavy. Feels like metal." },
      { name: 'THE TRADER', text: 'Fifty. Yes or no?' },
    ],
    choices: [
      { label: 'Buy it', sub: '-50 gold. Something rare', need: s => s.gold >= 50, fx: s => { RE.gold(s, -50); RE.rare(s); },
        after: [
          { who: 'mage', mood: 'worried', friends: { hero: 'tilt' }, cueWord: 'stolen', text: "If it's stolen we'll have to take it back. You know that, right?" },
          { who: 'hero', mood: 'neutral', text: "Yeah. Ask him where he got it, will you? I'll get this knot out." },
          { who: 'mage', mood: 'worried', text: "...Where'd he go?", friends: { hero: 'look' }, cueWord: 'go' },
          { say: 'Inside, rolled up in an old shirt, is something worth a lot more than fifty gold.' },
        ], gain: s => '-50 gold  ·  ' + s.rareGot },
      { label: 'Haggle', sub: '50/50: it costs 25 gold, or the trader walks off', odds: 0.5,
        win: { fx: s => { RE.gold(s, -25); RE.rare(s); },
          after: [
            { who: 'hero', mood: 'neutral', text: 'Twenty-five.' },
            { name: 'THE TRADER', text: 'Forty.' },
            { who: 'hero', mood: 'neutral', text: 'Twenty-five. You said you need it gone today.' },
            { name: 'THE TRADER', friends: { mage: 'look' }, text: '...Fine. Take it.' },
            { say: 'He takes the coins and is gone up the road before they even open it.' },
          ], gain: s => '-25 gold  ·  ' + s.rareGot },
        lose: {
          after: [
            { who: 'hero', mood: 'neutral', text: 'Twenty.' },
            { name: 'THE TRADER', friends: { mage: 'bow' }, cueWord: 'else', text: "Then I'll find someone else." },
            { say: 'He puts the bundle on his shoulder and walks off.' },
            { who: 'mage', mood: 'neutral', text: "You'd have paid twenty-five, wouldn't you?" },
            { who: 'hero', mood: 'embarrassed', text: "I thought he'd come down a bit first.", friends: { mage: 'tilt' }, cueWord: 'first' },
          ], gain: 'Nothing gained' } },
      { label: 'Walk on', sub: 'Nothing gained, nothing lost',
        after: [
          { name: 'THE TRADER', text: 'Your loss.' },
          { who: 'mage', mood: 'worried', text: 'Do you think it was stolen?' },
          { who: 'hero', mood: 'neutral', text: "Probably. What did you think it was?" },
          { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'nice', text: "I was hoping for a really nice pan. Ours burns everything in the middle." },
        ] },
    ],
  },

  smithKids: {
    title: "THE SMITH'S KIDS", any: true, when: s => RE.has(s, 'mage'),
    talk: [
      { name: 'A KID', text: 'Is that a real sword? Can we see it?' },
      { who: 'hero', mood: 'neutral', text: "Don't touch the edge." },
      { name: 'A KID', friends: { mage: 'look', hero: 'duck' }, cueWord: "chipped", text: "It's all chipped. Our dad's a smith, he could fix that." },
      { who: 'mage', mood: 'happy', text: 'Would he?' },
      { name: 'A KID', friends: { mage: 'soft' }, cueWord: "move", text: 'If you show us a move first. A real one.' },
      { who: 'hero', mood: 'neutral', text: "Did your dad say that?" },
      { name: 'A KID', text: "He said to get you to stay till he gets back.", friends: { mage: 'laugh' }, cueWord: 'stay' },
    ],
    choices: [
      { label: 'Show them a move', sub: '{hero} loses 20 HP. One equipped piece is tempered +1 for this run', fx: s => { RE.hurt(s, 'hero', 20); RE.temper(s); },
        after: [
          { say: 'He shows them a spinning cut. On the fourth try he lands on his back.' },
          { name: 'A KID', text: 'Again!' },
          { who: 'mage', mood: 'happy', friends: { hero: 'duck' }, cueWord: 'mean', text: "Did you mean to do the bit at the end?" },
          { who: 'hero', mood: 'hurt', text: "Help me up, will you?" },
          { say: 'Their dad comes out to watch and works on their gear while the kids beg for more.' },
        ], gain: s => '{hero} -20 HP  ·  ' + s.temperGot },
      { label: 'Let Sophie show a spell', sub: '50/50: one equipped piece tempered +1, or Sophie loses 40 HP', odds: 0.5,
        win: { fx: s => RE.temper(s),
          after: [
            { who: 'mage', mood: 'casting', text: 'Okay, one little snowflake. A really small one.' },
            { name: 'A KID', friends: { mage: 'look' }, cueWord: 'Bigger', text: 'Bigger!' },
            { who: 'mage', mood: 'happy', text: "All right. Put your hands together. Both of you." },
            { name: 'A KID', text: "Dad! Come quick, it's snowing in my hands!", friends: { mage: 'soft' }, cueWord: 'hands' },
            { say: 'Their dad comes out to see the snow, and works on their gear while he watches.' },
          ], gain: s => s.temperGot },
        lose: { fx: s => RE.hurt(s, 'mage', 40),
          after: [
            { who: 'mage', mood: 'flustered', text: 'That was supposed to be smaller.' },
            { name: 'A KID', friends: { mage: 'duck' }, cueWord: 'roof', text: "Our roof's frozen." },
            { who: 'hero', mood: 'neutral', text: "I'll go up with you. I'll take the sunny side." },
            { who: 'mage', mood: 'neutral', text: "Oh, very generous." },
            { say: 'She spends the afternoon up on the roof thawing it, and falls off once.' },
          ], gain: 'Sophie -40 HP' } },
      { label: 'Not today', sub: 'Nothing gained, nothing lost',
        after: [
          { name: 'A KID', friends: { hero: 'duck' }, cueWord: 'moves', text: "You can't do any moves. I knew it." },
          { who: 'hero', mood: 'neutral', text: 'Another day.' },
          { say: 'They follow him to the edge of the village, asking the whole way.' },
        ] },
    ],
  },

  // ---- area 1
  emberFall: {
    title: 'EMBERS FROM THE SKY', area: 1, when: s => RE.has(s, 'mage') && !Run.owns('kBottledEmber'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "Is it snowing? It's warm. Why is it warm?" },
      { who: 'hero', mood: 'neutral', friends: { mage: 'look' }, cueWord: "snow", text: "That's not snow. Those are embers, from the hole." },
      { who: 'mage', mood: 'worried', text: 'Should we be standing in it?' },
      { who: 'hero', mood: 'neutral', text: 'No.' },
      { who: 'mage', mood: 'neutral', friends: { hero: 'tilt' }, text: '...Could I catch one first? In a jar?' },
    ],
    choices: [
      { label: 'Catch one in a jar', sub: "Sophie loses 40 HP. A keepsake: in boss fights, everyone's ultimate starts full", fx: s => { RE.hurt(s, 'mage', 40); RE.keep(s, 'kBottledEmber'); },
        after: [
          { who: 'mage', mood: 'hurt', friends: { hero: 'recoil' }, cueWord: 'Ow', text: "Got it! Ow. It's in." },
          { who: 'hero', mood: 'worried', text: "Give me your hand. The other one, Sophie. The one you're hiding." },
          { who: 'mage', mood: 'flustered', text: "I thought it would go out if I dropped it." },
          { who: 'hero', mood: 'worried', text: "Here, I'll hold the jar. Can you cool your fingers?" },
          { who: 'mage', mood: 'neutral', text: "Mm-hm. Don't put the lid on yet.", friends: { hero: 'nod' }, cueWord: 'lid' },
          { say: 'The ember sits at the bottom of the jar and glows all night. She checks on it every hour.' },
        ], gain: 'Sophie -40 HP  ·  Keepsake: Bottled Ember' },
      { label: 'Sweep them up', sub: '+30 embers for the Forge. Everyone loses 10% of max HP', fx: s => { RE.embers(s, 30); RE.all(s, -0.1); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Twenty-nine, thirty. Ow, these are hot.' },
          { who: 'mage', mood: 'worried', friends: { hero: 'look' }, cueWord: 'smoking', text: "Your gloves are smoking. Come here, I'll cool them off." },
          { say: 'They get thirty into a pot for the forge before the embers stop falling.' },
        ], gain: '+30 embers  ·  Everyone -10% HP' },
      { label: 'Get under cover', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'hero', mood: 'worried', text: "Under here, quick." },
          { who: 'mage', mood: 'neutral', text: "I could still reach one from here if you held on to my belt." },
          { who: 'hero', mood: 'deadpan', text: "Sophie." },
          { who: 'mage', mood: 'flustered', text: "I'm putting the jar away.", friends: { hero: 'breath' }, cueWord: 'away' },
          { say: 'They wait under a ledge until it stops. The road smokes for an hour after.' },
        ] },
    ],
  },

  castShell: {
    title: 'THE EMPTY SHELL', area: 1, when: s => RE.has(s, 'mage') && !!Bank.story.beatShell,
    talk: [
      { who: 'mage', mood: 'surprised', text: "That's a Shell Beast. Nobody move." },
      { who: 'hero', mood: 'neutral', friends: { mage: 'look' }, cueWord: "empty", text: "It's empty." },
      { who: 'mage', mood: 'worried', text: "You thought the last one was a rock." },
      { who: 'hero', mood: 'half', text: "I can see daylight through this one. Come round here.", friends: { mage: 'lean' }, cueWord: 'daylight' },
      { who: 'mage', mood: 'surprised', text: "It's just the shell? They grow out of them?" },
      { who: 'hero', mood: 'neutral', text: 'Looks like it.' },
      { who: 'mage', mood: 'worried', friends: { hero: 'look' }, text: "So there's a bigger one somewhere." },
    ],
    choices: [
      { label: 'Break off a plate', sub: '+2 Tide Plates for the Forge. {hero} loses 40 HP', fx: s => { RE.mat(s, 'tidePlate', 2); RE.hurt(s, 'hero', 40); },
        after: [
          { say: "The plate snaps in two. A red line opens across {hero}'s palm.", friends: { mage: 'recoil' }, cueWord: 'palm' },
          { who: 'hero', mood: 'hurt', text: 'The edge is still sharp.' },
          { who: 'mage', mood: 'worried', friends: { hero: 'duck' }, cueWord: 'wrap', text: "Let me wrap that. And don't tell me it's fine, you're getting it all over my sleeve." },
          { who: 'hero', mood: 'embarrassed', text: "Sorry about your sleeve." },
          { who: 'mage', mood: 'worried', text: "You can wash it later. Press here." },
          { say: 'Sophie packs both pieces away for the forge.' },
        ], gain: '+2 Tide Plates  ·  {hero} -40 HP' },
      { label: 'Rest inside it', sub: 'Everyone heals 35% of max HP', fx: s => RE.all(s, 0.35),
        after: [
          { who: 'mage', mood: 'happy', text: "It's warm in here. It smells like the sea." },
          { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'bag', text: "Move your bag over a bit? I think there's room for me too." },
          { who: 'mage', mood: 'happy', text: "Here. You can use it for a pillow." },
          { who: 'hero', mood: 'half', text: "Your book's in here." },
          { who: 'mage', mood: 'giggle', text: "Oh, sorry! Try it now.", friends: { hero: 'soft' }, cueWord: 'now' },
          { say: 'They sleep for an hour inside the shell, out of the wind.' },
        ], gain: 'Everyone heals 35% of max HP' },
    ],
  },

  // ---- area 2 (all five walk it)
  buried: {
    title: 'THE BURIED CARAVAN', area: 2, when: s => RE.all5(s),
    talk: [
      { who: 'archer', mood: 'neutral', text: "There's a wagon wheel under the ash." },
      { who: 'duelist', mood: 'neutral', text: "I'll dig." },
      { who: 'healer', mood: 'worried', friends: { duelist: 'duck' }, cueWord: "gloves", text: 'Not without gloves. That ash is still hot underneath.' },
      { who: 'mage', mood: 'worried', friends: { archer: 'bow' }, text: 'Could there be people under there?' },
      { who: 'archer', mood: 'worried', friends: { mage: 'bow' }, cueWord: "wheel", text: "Look at the wheel. It's rotted right through. This happened years ago." },
      { who: 'mage', mood: 'worried', text: "I know. I meant... did they get out?" },
      { who: 'archer', mood: 'neutral', text: "Somebody unhitched the horses. Look, they cut the straps.", friends: { mage: 'lean' }, cueWord: 'straps' },
    ],
    choices: [
      { label: 'Dig out the wagon', sub: 'Everyone loses 15% of max HP. +40 gold and +3 materials', fx: s => { RE.all(s, -0.15); RE.gold(s, 40); RE.parts(s, 3); },
        after: [
          { who: 'duelist', mood: 'hurt', friends: { healer: 'look' }, cueWord: 'back', text: 'Ow, my back.' },
          { who: 'healer', mood: 'teasing', text: "Come here. Put your hands on my shoulders. Now try to straighten up." },
          { say: "Under the ash are crates of old coins and tools, packed by someone careful. By the end everyone's hands are burnt raw." },
        ], gain: '+40 gold  ·  +3 materials  ·  Everyone -15% HP' },
      { label: 'Read their tracks', sub: 'The ? stops on this map show what they are', need: s => RE.unknowns(s), needSay: 'No ? stops left on this map', fx: s => RE.reveal(s),
        after: [
          { who: 'archer', mood: 'neutral', text: 'They came down that way, then they turned off there.' },
          { who: 'mage', mood: 'surprised', text: "How can you tell? It's all gray." },
          { who: 'archer', mood: 'neutral', text: 'Two ruts, same distance apart. Look.' },
          { who: 'mage', mood: 'worried', text: "I'm looking." },
          { who: 'archer', mood: 'neutral', friends: { mage: 'lean' }, cueWord: 'beside', text: "Here, get down beside me. See where my finger is?" },
          { who: 'mage', mood: 'neutral', friends: { archer: 'soft' }, cueWord: 'other', text: "Oh! There's the other one! Can you draw the rest for me?" },
          { who: 'archer', mood: 'neutral', text: "Pass me an arrow. I used to take this road with the caravans." },
          { say: "Tess draws the turns in the ash. Sophie copies them down before the wind can fill them in." },
        ], gain: 'The ? stops on this map are shown' },
      { label: 'Leave the wagon', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'healer', mood: 'neutral', text: "Come on, Sophie. You can see where they led the horses away." },
          { who: 'mage', mood: 'worried', text: "Will you show me?" },
          { who: 'healer', mood: 'smile', text: "Here. Take my hand. It's steep.", friends: { mage: 'soft' }, cueWord: 'hand' },
        ] },
    ],
  },

  glassField: {
    title: 'THE GLASS FIELD', area: 2, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "The ground's all glass. Did lightning do this?" },
      { who: 'archer', mood: 'neutral', text: 'Every storm does. Watch your feet.' },
      { who: 'hero', mood: 'hurt', friends: { healer: 'lean' }, text: 'Too late.' },
      { who: 'healer', mood: 'worried', text: 'Sit. Show me.' },
      { who: 'hero', mood: 'hurt', text: "It's in my boot. There's a piece right through the sole." },
      { who: 'duelist', mood: 'worried', text: "Here, lean on me. Can you get it out, Celestia?" },
      { who: 'healer', mood: 'neutral', text: "There. Look how thick that is.", friends: { hero: 'breath' }, cueWord: 'There' },
      { who: 'duelist', mood: 'neutral', text: "It went through leather? The forge could use some of this." },
    ],
    choices: [
      { label: 'Gather the best pieces', sub: '+3 Storm Glass for the Forge. {hero} loses 30 HP', fx: s => { RE.mat(s, 'stormGlass', 3); RE.hurt(s, 'hero', 30); },
        after: [
          { who: 'hero', mood: 'hurt', friends: { healer: 'bow' }, cueWord: 'three', text: "That's three more cuts." },
          { who: 'healer', mood: 'tired', text: 'Give me your hands.' },
          { say: 'They wrap the pieces in his spare shirt and put them in the pack.' },
        ], gain: '+3 Storm Glass  ·  {hero} -30 HP' },
      { label: 'Have Sophie polish a shard', sub: "Sophie loses 30 HP. Once per fight, a critical hit fills the stagger bar to at least 50%", need: s => !Run.owns('kStormGlass'), needSay: 'You already have one', fx: s => { RE.hurt(s, 'mage', 30); RE.keep(s, 'kStormGlass'); },
        after: [
          { who: 'mage', mood: 'casting', text: 'A little water, a little wind... there.' },
          { who: 'duelist', mood: 'surprised', text: 'I can see my whole face in it.' },
          { who: 'archer', mood: 'grin', friends: { duelist: 'duck' }, cueWord: 'still', text: "Hold it still, Simon. I've been trying to get this grit out of my eye all morning." },
          { who: 'duelist', mood: 'worried', text: "Hang on. Sophie, your fingers." },
          { who: 'mage', mood: 'worried', text: "I didn't even feel it. Can you tie it on for me?" },
          { say: "Simon ties the glass to her book while Celestia dresses the cuts. At the first rumble of thunder the shard begins to hum." },
        ], gain: 'Sophie -30 HP  ·  Keepsake: Glass Shard' },
      { label: 'Walk around it', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'archer', mood: 'neutral', friends: { duelist: 'bow' }, cueWord: 'hours', text: "We'll go the long way. It's two hours." }] },
    ],
  },

  // ---- area 2, act 1: the Ash Flats
  ashSpring: {
    title: 'THE HOT SPRING', act: 4, when: s => RE.all5(s),
    talk: [
      { who: 'healer', mood: 'smile', text: 'A hot spring! Everyone in. I mean it.' },
      { who: 'duelist', mood: 'flustered', friends: { archer: 'tilt' }, cueWord: "front", text: 'What, in front of everyone?' },
      { who: 'archer', mood: 'neutral', friends: { duelist: 'duck', mage: 'laugh' }, cueWord: "mask", text: 'Keep the mask on, then.' },
      { who: 'duelist', mood: 'neutral', friends: { archer: 'soft' }, text: 'I was going to.' },
      { who: 'hero', mood: 'neutral', text: 'Only four of us are going to fit.' },
      { who: 'duelist', mood: 'neutral', text: "I'll wait. Wake me if I doze off." },
      { who: 'archer', mood: 'grin', text: "Get in, Simon. You were limping all the way up here.", friends: { duelist: 'look' }, cueWord: 'limping' },
      { who: 'hero', mood: 'half', text: "I'll sit on the edge." },
    ],
    choices: [
      { label: 'Everyone in', sub: 'Everyone heals 40% of max HP', fx: s => RE.all(s, 0.4),
        after: [
          { who: 'mage', mood: 'happy', text: "I'm never leaving." },
          { who: 'hero', mood: 'neutral', text: "Can I at least get my feet in?" },
          { who: 'mage', mood: 'neutral', friends: { hero: 'tilt' }, cueWord: 'foot', text: "Oh, that's your foot? Sorry. I thought that was a rock." },
          { say: 'Five of them fit, if {hero} sits on the edge.' },
        ], gain: 'Everyone heals 40% of max HP' },
      { label: 'Race across it', sub: '{hero} and Simon: bond +3. Both lose 30 HP', fx: s => { RE.hurt(s, 'hero', 30); RE.hurt(s, 'duelist', 30); RE.bond(s, 'hero', 'duelist', 3); },
        after: [
          { who: 'duelist', mood: 'laughing', text: 'I win!' },
          { who: 'hero', mood: 'neutral', text: 'You dived.' },
          { who: 'duelist', mood: 'smirk', text: "You can dive too." },
          { who: 'hero', mood: 'neutral', friends: { duelist: 'soft' }, cueWord: 'ready', text: "You were still saying \"ready\" when you went in." },
          { say: 'They race four more times and knock heads once. Neither of them will say who won the most.' },
        ], gain: '{hero} and Simon: bond +3  ·  Both -30 HP' },
      { label: 'Fill bottles to take', sub: '+2 Potions each fight', fx: s => RE.bottle('potion', 2),
        after: [
          { who: 'healer', mood: 'smile', text: "Bottle some up. It's good for cuts." },
          { who: 'archer', mood: 'neutral', text: "Give me one. Simon, sit down." },
          { who: 'duelist', mood: 'neutral', text: "It's only a blister." },
          { who: 'archer', mood: 'neutral', text: "I know. Other foot, too.", friends: { duelist: 'soft' }, cueWord: 'too' },
          { say: 'They fill two bottles and wrap them in cloth to keep them warm.' },
        ], gain: '+2 potions' },
    ],
  },

  // ---- area 2, act 2: the Storm Ridge
  kite: {
    title: 'THE KITE ON THE RIDGE', act: 5, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a kite stuck on the rocks. A real one, with a tail." },
      { who: 'archer', mood: 'neutral', friends: { mage: 'look' }, text: 'In a lightning storm? No.' },
      { who: 'mage', mood: 'surprised', text: "I didn't say anything!" },
      { who: 'archer', mood: 'neutral', friends: { hero: 'soft' }, cueWord: "going", text: 'You were going to.' },
      { who: 'mage', mood: 'worried', text: "It's probably some kid's." },
    ],
    choices: [
      { label: 'Shoot the string free', sub: 'Tess and Sophie: bond +3. Tess loses 30 HP. A keepsake: the first dodge in time each fight gives everyone Haste for 1 turn', fx: s => { RE.hurt(s, 'archer', 30); RE.bond(s, 'archer', 'mage', 3); RE.keep(s, 'kKiteString'); },
        after: [
          { who: 'archer', mood: 'aiming', text: 'I only need one arrow.' },
          { who: 'mage', mood: 'determined', text: "I'll catch it!" },
          { say: "The string snaps and the kite drops into Sophie's arms. The next strike hits the rock by Tess and knocks her flat." },
          { who: 'archer', mood: 'hurt', text: "I'm all right. Did you catch it?" },
          { who: 'mage', mood: 'worried', friends: { archer: 'look' }, cueWord: 'kite', text: "Tess, forget the kite! Can you sit up?" },
          { who: 'archer', mood: 'hurt', text: "Give me a hand. Slowly." },
          { who: 'mage', mood: 'worried', text: "I shouldn't have asked." },
          { who: 'archer', mood: 'neutral', text: "You didn't. I saw you looking at it.", friends: { mage: 'soft' }, cueWord: 'looking' },
          { say: 'They leave the kite by the path with a stone on it, where its owner might look.' },
          { who: 'archer', mood: 'cocky', text: "I'm keeping the string. It's good string." },
        ], gain: 'Tess and Sophie: bond +3  ·  Tess -30 HP  ·  Keepsake: Kite String' },
      { label: 'Hold it up in the storm', sub: "{hero} loses 60 HP. {hero}'s ultimate starts the next fight full", blocked: RE.ringLock, fx: s => { RE.hurt(s, 'hero', 60); RE.ring(s, 'hero'); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Ow.' },
          { who: 'mage', mood: 'surprised', friends: { duelist: 'look' }, cueWord: 'hair', text: "Your hair's standing straight up!" },
          { who: 'duelist', mood: 'surprised', text: "His sword's still crackling." },
          { who: 'healer', mood: 'stern', friends: { mage: 'recoil' }, cueWord: 'touch', text: "Don't touch him yet! Wait till it stops. Can you hear me?" },
          { who: 'hero', mood: 'hurt', text: "I can hear you. Is Sophie all right?" },
          { who: 'mage', mood: 'worried', text: "I'm right here. You let go of the string just in time.", friends: { hero: 'breath' }, cueWord: 'here' },
          { who: 'healer', mood: 'worried', text: "It's stopped. Simon, help me get him up." },
        ], gain: "{hero} -60 HP  ·  {hero}'s ultimate is ready" },
      { label: 'Leave it', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'archer', mood: 'neutral', friends: { mage: 'bow' }, cueWord: 'walking', text: "The storm will bring it down. Keep walking." }] },
    ],
  },

  // ---- area 2, act 3: the Ember Hills
  warmEgg: {
    title: 'THE WARM EGG', act: 6, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "It's an egg. It's huge, and it's really warm." },
      { who: 'archer', mood: 'neutral', text: "It's a whelp egg. It rolled out of the nest." },
      { who: 'mage', mood: 'surprised', text: "There! Two little taps.", friends: { duelist: 'lean' }, cueWord: 'taps' },
      { who: 'mage', mood: 'surprised', text: "Here, Simon. Feel." },
      { who: 'duelist', mood: 'neutral', text: "Hello in there.", friends: { mage: 'soft' }, cueWord: 'Hello' },
      { who: 'healer', mood: 'worried', friends: { mage: 'bow' }, cueWord: "mother", text: "The mother's going to think we took it." },
      { who: 'hero', mood: 'neutral', text: "...They're watching us." },
      { who: 'archer', mood: 'worried', text: 'How many?' },
      { who: 'hero', mood: 'neutral', friends: { archer: 'recoil' }, text: 'Four.' },
    ],
    choices: [
      { label: 'Put it back in the nest', sub: 'Fight two Ember Whelps. +40 gold after', fight: { name: 'The nest', kinds: ['whelp', 'whelp'] },
        after: [
          { who: 'hero', mood: 'determined', text: "I'll carry it. Watch the sky." },
          { who: 'healer', mood: 'worried', friends: { hero: 'nod' }, cueWord: 'drop', text: "Careful. Don't drop it." },
          { who: 'archer', mood: 'worried', text: "Two of them are coming down!" },
          { who: 'mage', mood: 'determined', text: "Give it to me, {hero}. You'll need both hands.", friends: { hero: 'nod' }, cueWord: 'hands' },
        ],
        won: { gold: 40,
          after: [
            { who: 'mage', mood: 'happy', friends: { archer: 'soft' }, cueWord: 'back', text: "It's back in! You can let go of my arm now. I won't fall." },
            { who: 'archer', mood: 'worried', text: "When you've got both feet on the ground." },
            { who: 'mage', mood: 'happy', text: "There. Both feet." },
            { who: 'hero', mood: 'neutral', text: "The other two are still circling. Let's go.", friends: { archer: 'look' }, cueWord: 'circling' },
            { say: 'Something knocks from inside the shell. They leave before it hatches.' },
          ], gain: '+40 gold' } },
      { label: 'Take the egg that knocks', sub: 'Simon loses 40 HP. A whelp joins the party. It has a 35% chance to spit sparks at attacking enemies', need: s => !Run.owns('kWhelpScale'), needSay: 'You already have one', fx: s => { RE.hurt(s, 'duelist', 40); RE.keep(s, 'kWhelpScale'); },
        after: [
          { who: 'duelist', mood: 'hurt', text: 'It hatched in my hands. Then it bit me.' },
          { who: 'archer', mood: 'neutral', friends: { duelist: 'recoil' }, cueWord: 'mother', text: "It thinks you're its mother." },
          { who: 'duelist', mood: 'surprised', text: "Why'd it bite me, then?" },
          { who: 'archer', mood: 'neutral', text: "It's hungry. Go on, give it a bit of your breakfast." },
          { who: 'duelist', mood: 'neutral', friends: { archer: 'look' }, cueWord: 'most', text: "I already did. It's had most of yours, too." },
          { say: "After that the whelp rides on his shoulder. It won't let anyone else hold it." },
        ], gain: 'Simon -40 HP  ·  Keepsake: Hatchling' },
      { label: 'Back away', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'healer', mood: 'neutral', friends: { duelist: 'duck' }, cueWord: 'sound', text: 'Nobody make a sound. Just back up.' }] },
    ],
  },
});

// ---------------------------------------------------------------- Sable's spoils (plan 21)
// How often she's at the crossroads in a run's act 3 (her own dice, so the map stays as it was).
const SABLE_CHANCE = 0.5;
// Beating her: her blade for the duelist (once; a Heartstone in its place after that), a Heartstone for sure, and a
// pick of her three boons in place of the usual ones.
function sableSpoils(s) {
  const got = { heartstone: 1 }, blade = !Run.have().seamcutter;
  if (blade) got.relic_seamcutter = 1; else got.heartstone = 2;
  s.sableBlade = blade;
  Run.stow(got, 0);
  Bank.story.sableBeat = (Bank.story.sableBeat || 0) + 1;
  const R = RunUI.reward;
  if (R) {
    R.title = 'SABLE DEFEATED';
    R.drops = (R.drops || []).concat(itemList(got));
    const left = SABLE_BOONS.filter(id => !Run.owns(id));
    if (left.length) R.boons = left;
  }
}
function sableGain(s) {
  return (s.sableBlade ? 'Seamcutter (a sword for Simon)  ·  +1 Heartstone' : '+2 Heartstones') + '  ·  one of her three boons';
}

// ---------------------------------------------------------------- where they go on the map
// The event stops are dealt out with the rest of the map (mapKinds, js/run.js). Which event each one is, is drawn when it's reached,
// from those that fit the act and haven't been met yet this run.
// (v0.84.0) an event fits an act when it is that act's (act: a number), its area's (area: 1 or 2), or anyone's
// (any: true); once: met in one run at most, ever only once a save (Bank.story.ev_<id>)
function roadFits(s, id) {
  const E = ROAD_EVENTS[id], act = s.act || 1, met = s.roadMet || [];
  const here = E.any || (E.area ? E.area === areaOf(s) : E.act === act) || (Array.isArray(E.acts) && E.acts.includes(act));
  return here && !met.includes(id) && !(E.once && Bank.story['ev_' + id]) && (!E.when || E.when(s));
}
function roadLeft(s) { return Object.keys(ROAD_EVENTS).filter(id => roadFits(s, id)).length; }
// the event a road stop holds: one of the act's not yet met this run that fits the party now
function roadPick(s) {
  const met = s.roadMet = s.roadMet || [], act = s.act || 1;
  const all = Object.keys(ROAD_EVENTS).filter(id => roadFits(s, id));
  // (v0.84.0) the act's own come first, then its area's, then the ones that can happen anywhere
  const own = all.filter(id => ROAD_EVENTS[id].act === act), area = all.filter(id => ROAD_EVENTS[id].area), any = all.filter(id => ROAD_EVENTS[id].any);
  const ids = own.length && s.r() < 0.6 ? own : area.length && s.r() < 0.6 ? area : any.length ? any : all;
  if (!ids.length) return null;
  const id = (all.includes('sable') && !Bank.story.sableMet) ? 'sable' : all.includes('saintnight') ? 'saintnight' : all.includes('nightman') ? 'nightman' : all.includes('painter') ? 'painter' : all.includes('gunman') ? 'gunman' : all.includes('dealer') ? 'dealer' : all.includes('outrider') ? 'outrider' : all.includes('magistrate') ? 'magistrate' : all.includes('juggler') ? 'juggler' : all.includes('haru') && !(all.includes('climber') && s.seed % 2) ? 'haru' : all.includes('climber') ? 'climber' : ids[Math.floor(s.r() * ids.length)];          // (her first time is sure: the first act 3 road stop is hers)
  if (id === 'sable') Bank.story.sableMet = true;
  if (ROAD_EVENTS[id].once) Bank.story['ev_' + id] = true;
  met.push(id);
  return id;
}

// ---------------------------------------------------------------- playing one
// the scenes an event can be played as (E.scene)
const ROAD_SCENES = { crossroads: () => Crossroads };
const RoadEv = {
  E: null, phase: null, lines: [], i: 0, lt0: 0, CPS: 42, log: [], out: null, game: null,
  NAMES() { return (typeof CampTalk !== 'undefined' && CampTalk.NAMES) || {}; },

  // into the event: its talk first
  begin(id) {
    const E = ROAD_EVENTS[id];
    this.skit = null;
    this.E = E; this.id = id; this.log = []; this.out = null; this.game = null;
    RunUI.event = { title: E.title, choices: [], road: true };
    // (v0.65.0) an event played as a scene: it has its own talk and choice, and calls back with the choice taken
    if (E.scene && ROAD_SCENES[E.scene]) { this.phase = 'scene'; this.scene().start(Run.s, go => this.sceneDone(go)); RunUI.open('event'); return; }
    this.play(E.talk, 'choose');
    RunUI.open('event');
  },
  // a run of lines; then the phase after them
  play(lines, then) {
    const previous = this.phase === 'choose' || this.phase === 'game' ? this.skit : null;
    this.phase = 'talk';
    // Some early events can turn up before Sophie joins this party.
    this.lines = (lines || []).map(l => l.alt && !RE.has(Run.s, l.who) ? { ...l, who: l.alt, mood: 'neutral' } : l);
    this.skit = typeof Skit !== 'undefined' && this.lines.length ? Skit.make(this.lines, true, previous) : null;
    this.i = 0; this.lt0 = App.wall + 0.5; this.nextTap = App.wall + 0.12;
    this.portraitAt = App.wall;
    this.queuedAdvance = false;
    this.listener = null;
    this.then = then;
    if (!this.lines.length) this.go(then);
  },
  go(ph) {
    this.phase = ph; RunUI.sel = 0; RunUI.t0 = App.wall; RunUI.n = (RunUI.n || 0) + 1;
    if (ph === 'done' && this.out && this.out.onDone) { const f = this.out.onDone; this.out.onDone = null; f(); }
  },
  scene() { return ROAD_SCENES[this.E.scene](); },          // (plan 44: the Painter's too)
  busy() { return this.phase === 'talk' || this.phase === 'game' || this.phase === 'scene'; },
  // These two handoffs already fill the stage with the actual painting / costumes.
  inSkit() {
    return this.phase === 'talk' && this.skit && !this.lines[this.i]?.cloaks &&
      !(this.id === 'painter' && this.i >= 4 && painterPast()?.how === 'won');
  },
  // (v0.65.0) the scene is over: its fight, or on down the road
  sceneDone(go) {
    const s = Run.s, c = this.E.choices.find(q => q.go === go);
    this.phase = null;
    if (c && !c.fight && (c.fx || c.gain)) { this.settle(c); return; }          // (plan 44) no fight, but something gained or paid: what it was, on the event's own screen
    if (c && c.fight) { s.roadAfter = { id: this.id, won: c.won, lost: c.lost }; this.E = null; Run.fight(c.fight, c.fight.kind || 'fight'); return; }
    this.E = null; Bank.save(); RunUI.open('map');
  },

  // Recheck the same requirements on selection as when displaying the choice.
  lockedReason(c, s) {
    if (c.need && !c.need(s)) return c.needSay || 'Not enough gold';
    return c.blocked ? c.blocked(s) : '';
  },
  // a choice taken: its cost now, then its after-talk
  choose(c) {
    const s = Run.s;
    const reason = this.lockedReason(c, s);
    if (reason) { RunUI.no(reason); return; }
    if (c.game) { this.game = { c, seq: [], at: 0, t0: App.wall + 0.6, n: 0, miss: false }; const r = makeRng((s.seed * 211 + s.n * 7) >>> 0), q = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } this.game.seq = q; this.phase = 'game'; return; }
    const res = c.odds ? (s.r() < c.odds ? c.win : c.lose) : c;
    // A storm draws its elite on access. The same encounter must carry
    // through the conversation and into combat, with only one roll.
    const fight = res.fight;
    if (fight) {
      // the lines before it, then the fight; what comes after it waits in s.roadAfter
      s.roadAfter = { id: this.id, won: res.won, lost: res.lost };
      this.out = { onDone: () => Run.fight(fight, fight.kind || 'fight') };
      this.play(res.after, 'done'); return;
    }
    this.settle(res, c.boon);
  },
  settle(res, boon) {
    const s = Run.s;
    if (res.fx) res.fx(s);
    Bank.save();
    this.out = { gain: RE.costText((typeof res.gain === 'function' ? res.gain(s) : res.gain) || '', s), boon: !!(boon || res.boon) };          // (v0.84.0: a gain line can be worked out)
    Sfx.play(res.gain ? 'coin' : 'ui');
    this.play(res.after, 'done');
  },
  // after the fight a choice started: the rest of its talk, then the reward screen
  afterFight(s) {
    const A = s.roadAfter; s.roadAfter = null;
    if (!A || !A.won) return false;
    const E = ROAD_EVENTS[A.id];
    this.E = E; this.id = A.id; this.log = []; this.game = null;
    RunUI.event = { title: E.title, choices: [], road: true };
    if (A.won.fx) A.won.fx(s);
    if (A.won.gold) { RE.gold(s, A.won.gold); if (RunUI.reward) RunUI.reward.gold += Run.bonusGold(A.won.gold); }          // (on the reward screen's gold too)
    this.out = { gain: RE.costText((typeof A.won.gain === 'function' ? A.won.gain(s) : A.won.gain) || '', s), toReward: true };
    // The reward already includes the extra gold. Keep a separate recap for special effects, gifts or other news.
    const R = RunUI.reward, bonus = Run.bonusGold(A.won.gold);
    const covered = !this.out.gain || (bonus > 0 && this.out.gain === '+' + bonus + ' gold');
    if (covered && !A.won.fx && R && !R.plain && !R.whoFor && !R.copyFor) {
      this.out.onDone = () => { if (!this.out.items?.length) this.finish(); };
    }
    this.play(A.won.after, 'done');
    if (this.E) RunUI.open('event');          // an empty after-talk may already have opened the reward
    return true;
  },
  // (plan 21) a road fight that can be lost (Sable): everyone keeps what she left them (at least a quarter), the rest of
  // its talk, and on down the road. False when the fight lost wasn't one of these (the run ends as usual).
  afterLoss(s) {
    const A = s.roadAfter;
    if (!A || !A.lost) return false;
    s.roadAfter = null;
    // (v0.64.3) at least a quarter of their health: the healer sees to them ("I've got all of you"). At 1 HP the next fight
    // ended the run every time (full autopilot runs: 3 of 33 at 60% timing lost to her, then fell to the Bell Wardens),
    // so "losing ends this, not the run" wasn't true. The rival's duel leaves the hero 35% the same way.
    s.hp = Math.max(Math.round(s.hpMax * 0.25), s.hp);
    for (const p of s.party || []) p.hp = Math.max(Math.round(p.hpMax * 0.25), p.hp);
    const E = ROAD_EVENTS[A.id];
    this.E = E; this.id = A.id; this.log = []; this.game = null;
    RunUI.event = { title: E.title, choices: [], road: true };
    if (A.lost.fx) A.lost.fx(s);          // (plan 51) a fight lost can pay for how far it got
    this.out = { gain: RE.costText((typeof A.lost.gain === 'function' ? A.lost.gain(s) : A.lost.gain) || '', s), toReward: !!(A.lost.reward && A.lost.reward(s)) };
    Bank.save();
    this.play(A.lost.after, 'done');
    RunUI.open('event');
    return true;
  },
  // done: on to the boons, the reward, or the map
  finish() {
    const s = Run.s, O = this.out || {};
    this.E = null; this.phase = null;
    if (O.toReward) { RunUI.open('reward'); return; }
    if (O.boon) { RunUI.reward = { gold: 0, road: true, boons: Run.pick(false), title: 'A THANK-YOU', drops: [], embers: 0 }; RunUI.open('reward'); return; }
    RunUI.open('map');
  },

  rows() {
    const s = Run.s;
    if (this.phase === 'choose') return this.E.choices.map(c => {
      const lockedReason = this.lockedReason(c, s);
      return { label: c.label, sub: RE.costText(c.sub, s), tall: true, act: () => this.choose(c),
        dim: !!lockedReason, lockedReason };
    });
    if (this.phase === 'done') return [{ label: this.out && this.out.boon ? 'Choose a boon' : this.out && this.out.toReward ? 'On to the spoils' : 'On down the road', act: () => this.finish() }];
    return [];
  },
  top() { return this.phase === 'done' ? 172 : Math.min(200, 92 + this.logLines().length * 12 + 8, 316 - (this.rowsH || 0)); },
  // (plan 40) what has been said, wrapped to the content column: the last lines that fit (at most nine)
  logLines() {
    const N = this.NAMES(), out = [];
    this.log.slice(-5).forEach((l, i, A) => {
      const name = l.say ? '' : l.name || N[l.who] || (l.who || '').toUpperCase(), nw = name ? uiTextW(name) + 6 : 0;
      uiWrapLines(this.text(l), 412 - nw, {}).forEach((r, j) => out.push({ name: j ? '' : name, nw, text: r, last: i === A.length - 1 }));
    });
    // (2026-12-12) fewer when the choices need the room: a choice's effect can take two lines
    return out.slice(-clamp(Math.floor((216 - (this.phase === 'choose' ? this.rowsH || 0 : 0)) / 12), 1, 9));
  },

  key(code) {
    if (this.phase === 'game') return this.gameKey(code);
    if (this.phase === 'scene') return this.scene().key(code);          // (v0.65.0) the crossroads
    if (this.phase !== 'talk') return false;
    if (!ACT_KEYS.has(code) && !DODGE_KEYS.has(code)) return true;
    const L = this.lines[this.i], typed = Math.floor((App.wall - this.lt0) * this.CPS);
    if (DODGE_KEYS.has(code)) { this.log.push(...this.lines.slice(this.i)); this.go(this.then); Sfx.play('uiBack'); return true; }
    if (App.wall < this.nextTap) return true;
    this.nextTap = App.wall + 0.12;
    if (L && typed < this.text(L).length) this.lt0 = App.wall - this.text(L).length / this.CPS - 0.01;
    else {
      // Don't flash a friend's face for one frame after revealing a joke.
      // Only wait for a reaction that actually made it onto the screen.
      if (this.holdingLine()) {
        this.queuedAdvance = true;
        if (this.listener) this.listener.queued = true;
        return true;
      }
      this.advanceTalk();
    }
    Sfx.play('ui');
    return true;
  },
  holdingLine() {
    if (!uiMotion()) return false;
    if (this.inSkit() && App.wall - this.portraitAt < (this.i ? 0.4 : 0.62)) return true;
    if (this.inSkit() && Skit.holding(this.skit, this.lines[this.i], this.i === this.lines.length - 1, App.wall)) return true;
    const beat = this.listener;
    return beat?.line === this.lines[this.i] && App.wall < beat.at + (beat.span ?? 0.48);
  },
  advanceTalk() {
    this.queuedAdvance = false;
    this.listener = null;
    this.log.push(this.lines[this.i]);
    if (++this.i >= this.lines.length) this.go(this.then);
    else this.lt0 = this.portraitAt = App.wall;
  },
  reactionTick() {
    if (this.phase !== 'talk' || !this.queuedAdvance || this.holdingLine()) return;
    this.advanceTalk();
    this.nextTap = App.wall + 0.12;
    Sfx.play('ui');
  },
  text: L => nameIn(L.text || L.say),

  // ---- the candles: four of them, on the mage's keys; they light in turn, go out, and are lit again by their keys
  KEYS: ['q', 'w', 'e', 'r'],
  gameKey(code) {
    const G = this.game, t = App.wall - G.t0, shown = t > G.seq.length * 0.55 + 0.4;
    // main.js already translates the player's binding to its original action key.
    const k = this.KEYS.findIndex(a => 'Key' + a.toUpperCase() === code);
    if (k < 0 || !shown || G.end) return true;
    if (k === G.seq[G.at]) { G.at++; G.lit = { k, t: App.wall }; Sfx.play('ui'); }
    else { G.miss = true; G.lit = { k, t: App.wall, bad: true }; Sfx.play('deny'); }
    if (G.miss || G.at >= G.seq.length) { G.end = App.wall; G.won = !G.miss; }
    return true;
  },
  gameStep() {
    const G = this.game;
    if (G && G.end && App.wall - G.end > 0.9) { const c = G.c; this.game = null; this.settle(G.won ? c.win : c.lose); }
  },
  drawGame() {
    const G = this.game, t = App.wall - G.t0, show = G.seq.length * 0.55 + 0.4, cx = 418, y = 210;
    for (let k = 0; k < 4; k++) {
      const x = cx - 96 + k * 64;
      // which are lit: while showing, the one whose turn it is; after, the ones already pressed (all, at the end)
      const si = Math.floor(t / 0.55), showing = t >= 0 && t < show - 0.4 && G.seq[si] === k && t - si * 0.55 < 0.42;
      const done = t >= show && G.seq.slice(0, G.at).includes(k);
      const bad = G.lit && G.lit.bad && G.lit.k === k && App.wall - G.lit.t < 0.6;
      const lit = showing || done;
      uiBox(x - 5, y, 10, 30, '#d8c8a8'); uiBox(x - 5, y, 2, 30, '#fff4d8'); uiBox(x + 3, y, 2, 30, '#a8987a');
      uiBox(x - 7, y + 30, 14, 4, '#5a4030');
      uiBox(x, y - 5, 1, 5, '#2a2020');
      if (lit) {
        const f = Math.sin(App.wall * 22 + k) > 0 ? 1 : 0;
        uiBox(x - 3, y - 13 - f, 7, 9, '#ff9a3a'); uiBox(x - 2, y - 16 - f, 5, 6, '#ffd070'); uiBox(x - 1, y - 18 - f, 3, 4, '#fff4c8');
      }
      if (bad) uiBox(x - 4, y - 8, 9, 3, '#8a8a9a');
      // (plan 40) its key on a small slab under it, heated steel while it burns
      const label = keyLabel(this.KEYS[k]), half = clamp(Math.ceil(uiTextW(label, { font: 'M' }) / 2) + 5, 13, 30);
      if (lit) blade(UI.g, x - half, y + 38, 2 * half, 16, 4, 0, steel); else slab(UI.g, x - half, y + 38, 2 * half, 16, 4, '#191213');
      uiText(label, x + 1, y + 50, { color: lit ? HOT[0] : CREAM, align: 'center', font: 'M' });
    }
    const say = t < show ? 'Watch the candles.' : G.end ? '' : 'Now light them in the same order.';
    if (say) { r2Panel(UI.g, cx - 110, 146, 220, 20, { lean: 8 }); uiText(say, cx + 4, 160, { color: CREAM, align: 'center' }); }
    txt(UI.g, `${G.at} / ${G.seq.length}`, cx, 276, 2, G.at ? HOT[1] : HY.dim, { outline: INK, align: 'center' });
  },

  // ---- drawing (inside the run's choice screen, under its title)
  draw(open) {
    this.gameStep();
    this.reactionTick();
    const N = this.NAMES(), nm = L => (L.say ? '' : L.name || N[L.who] || (L.who || '').toUpperCase());
    if (this.inSkit()) {
      const line = this.lines[this.i], typed = Math.max(0, Math.floor((App.wall - this.lt0) * this.CPS));
      Skit.draw(this.skit, this, line, typed, this.text(line), nm(line), this.E?.title);
      return;
    }
    if (this.phase === 'game') { this.drawGame(); return; }
    // what has been said, above the choices (the last five lines)
    if (this.phase === 'choose') {
      this.logLines().forEach((l, i) => {
        if (open < 0.1 + i * 0.04) return;
        const y = 92 + i * 12;
        if (l.name) uiText(l.name, 198, y, { color: HOT[2] });
        uiText(l.text, 198 + l.nw, y, { color: l.last ? '#fff2cc' : HY.body, edge: 'line' });
      });
    }
    if (this.phase === 'done' && this.out) RoadGain.draw(this.out, open);          // (js/sidefx.js: each gain lands as its own chip)
    if (this.phase !== 'talk') return;
    // a line in the slab: the face on the speaker's side (the hero left, everyone else right); the narrator has none
    const L = this.lines[this.i]; if (!L) return;
    // (beside the run's panel on the left, not over it)
    // (plan 40) a coal panel over the foot bar, which shows the keys
    const X0 = 190, X1 = AW - 16, top = 248, right = L.who !== 'hero', n = Math.max(0, Math.floor((App.wall - this.lt0) * this.CPS));
    r2Panel(UI.g, X0, top, X1 - X0, 68, { lean: 12 });
    const face = L.who && TalkFaces.has(L.who);
    if (face) {
      const prev = this.lines[this.i - 1];
      const changed = !prev || prev.who !== L.who || prev.mood !== L.mood;
      // Keep both mouths in the same slot during an expression change.
      // Never leave the outgoing portrait on top of the new text.
      const mix = changed && uiMotion() ? smooth((App.wall - this.portraitAt) / 0.15) : 1;
      const x = right ? X1 - 12 - 64 : X0 + 12;
      const portrait = line => uiPortrait(line.who, line.mood || 'neutral', x, top + 1, 64,
        { flip: TalkFaces.face(line.who) !== (right ? -1 : 1) });
      if (mix < 1 && prev?.who && (prev.who !== 'hero') === right && TalkFaces.has(prev.who)) portrait(prev);
      UI.g.save();
      UI.g.globalAlpha *= mix;
      portrait(L);
      UI.g.restore();
    }
    uiListener(this, L, n, this.text(L).length, !right, top, X0, X1);
    const x = face && !right ? X0 + 88 : X0 + 22, w = X1 - X0 - 88 - 22 - 8, name = nm(L);
    if (name) { const nw = uiTextW(name, { track: 1 }) + 22; blade(UI.g, x - 10, top - 8, nw, 14, 4, 4, steel); uiText(name, x, top + 3, { color: CREAM, track: 1 }); }
    const rows = uiWrapLines(this.text(L), w, { color: HY.cream });
    let left = n;
    rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + (name ? 22 : 18) + i * 12, { color: L.say ? HY.body : HY.cream, edge: 'line' }); left -= r.length + 1; });
  },
};
