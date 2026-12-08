'use strict';
// BOND TALKS (v0.67.0): docs/plan/24-area-2.md step 2, plan 13 section 3d, plan 12 section 9.
//
// From area 2's first campfire (js/area2.js: bondsBegin), every pair has a bond. Fights won with both of them on the
// field count for it (Bank.story.bonds[pair]). When a pair has fought together enough and both are at the fire, a
// "Bond talk" row comes up at a rest or the camp between acts: a short talk of their own about their running thing.
// Three per pair; the third ends with a pair move (js/pairmoves.js). One bond talk a fire. Never in area 1.
//
// A line may carry ask: [{ label, lines }]: a small choice, the lines after it are the chosen one's. A line may carry
// fx: a sound and a flash as it starts (her little lightning).
//
// Written first: the hero and the mage. "She asks. He dodges. She keeps a page on him and reads from it."

// (v0.70.4) Bond ranks. The user: "they'll need bond rank 5 (going through events and fighting with them in your party
// gives bond exp) and add a tutorial explaining bonds and what reward you get for getting them to 5. maybe some sort of
// small reward from 1-4 too?" A pair's bond points (Bank.story.bonds[pair]) come from fights won with both on the field
// (1, an elite 2, a boss 3) and from every event both are in the party for (1). Points make the rank, 0 to 5. Each
// rank from 1 to 4 gives both a small boost in fights they are both on the field for; rank 5 opens the last talk, and
// with it their pair move. A fighter with several bonds on the field uses the best one (the boosts don't stack).
const BOND_XP = [3, 7, 12, 18, 25];          // points for ranks 1 to 5
const BOND_TALK_AT = [1, 3, 5];          // the rank each talk needs
const BOND_PERKS = [
  null,
  { text: 'Both start fights with 1 more Focus.', mod: { startFocus: 1 } },
  { text: 'Both fill their ultimate ring 10% faster.', mod: { odRate: 0.1 } },
  { text: 'Both start fights with 2 more Focus.', mod: { startFocus: 1 } },          // (each rank adds to the one before)
  { text: 'Both fill their ultimate ring 20% faster.', mod: { odRate: 0.1 } },
  { text: 'Their last bond talk, and their pair move.' },
];
const BOND_GAIN = { fight: 1, elite: 2, boss: 3, event: 1 };
const bondPts = pair => (typeof Bank !== 'undefined' && Bank.story.bonds && Bank.story.bonds[pair]) || 0;
const bondRank = pair => BOND_XP.filter(n => bondPts(pair) >= n).length;
// points to every pair among these fighters; the ranks that went up, as [{ pair, rank }]
function bondGain(kinds, n) {
  const B = Bank.story.bonds, ups = []; if (!B || !n) return ups;
  const K = [...new Set(kinds)];
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) {
    const pair = bondKey(K[i], K[j]); if (!BOND_PAIRS.includes(pair)) continue;
    const r0 = bondRank(pair); B[pair] = (B[pair] || 0) + n;
    const r1 = bondRank(pair); if (r1 > r0) ups.push({ pair, rank: r1 });
  }
  return ups;
}
// a rank reached, said plainly: what it gives, and the talk it opens
function bondUpText(u) {
  const P = BOND_PERKS[u.rank], talk = BOND_TALKS[u.pair] && BOND_TALK_AT.includes(u.rank);
  return bondNames(u.pair) + ': bond rank ' + u.rank + '. ' + (u.rank < 5 ? P.text : '') + (talk ? (u.rank < 5 ? ' ' : '') + 'A bond talk is ready at a rest.' : '');
}
// the best bond a fighter has with someone else on the field
function bondBest(kind, field) { return Math.max(0, ...field.filter(k => k !== kind).map(k => bondRank(bondKey(kind, k)))); }

const BOND_TALKS = {
  'hero+mage': [
    // 1: the page
    [
      { who: 'mage', mood: 'happy', text: 'Okay, so I started a page on you.' },
      { who: 'hero', mood: 'neutral', text: 'A page.' },
      { who: 'mage', mood: 'neutral', text: 'In the book. Everyone gets one. Yours is the shortest.' },
      { who: 'hero', mood: 'half', text: 'Good.' },
      { who: 'mage', mood: 'pout', text: 'It\'s not good. It says "white hair" and "soup".' },
      { who: 'hero', mood: 'deadpan', text: 'Both true.' },
      { who: 'mage', mood: 'determined', text: 'Tell me one thing. Where\'d you learn the sword?' },
      { who: 'hero', mood: 'neutral', text: 'The yard. Down the hill.' },
      { who: 'mage', mood: 'surprised', text: 'That\'s a place. I asked for a story.' },
      { who: 'hero', mood: 'half', text: 'It\'s a short story.' },
      { who: 'mage', mood: 'giggle', text: 'Okay. Writing "short story". Underlined.' },
    ],
    // 2: the counting (a choice)
    [
      { who: 'mage', mood: 'neutral', text: 'Okay, so, real question. You count things.' },
      { who: 'hero', mood: 'neutral', text: 'Do I.' },
      { who: 'mage', mood: 'determined', text: 'Steps. Swings. Bowls of soup. I\'ve watched you do it.' },
      { who: 'mage', mood: 'neutral', text: 'Why?',
        ask: [
          { label: 'Tell her', lines: [
            { who: 'hero', mood: 'half', text: '...It keeps my head quiet.', cps: 18 },
            { who: 'mage', mood: 'surprised', text: 'Oh.' },
            { who: 'mage', mood: 'neutral', text: 'That\'s a really good answer, actually.' },
            { who: 'hero', mood: 'deadpan', text: 'Don\'t write it down.' },
            { who: 'mage', mood: 'giggle', text: 'Already did. Sorry.' },
          ] },
          { label: 'Dodge it', lines: [
            { who: 'hero', mood: 'deadpan', text: 'Nine.' },
            { who: 'mage', mood: 'pout', text: 'Nine what?' },
            { who: 'hero', mood: 'half', text: 'Questions. Tonight.' },
            { who: 'mage', mood: 'flustered', text: 'That\'s... okay, that\'s fair. I\'m writing that down too.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'mage', mood: 'determined', text: 'Okay, so, hold your sword up. Higher.' },
      { who: 'hero', mood: 'neutral', text: 'Why.' },
      { who: 'mage', mood: 'happy', text: 'I want to try something. Don\'t move.' },
      { who: 'hero', mood: 'worried', text: '...Is it lightning?' },
      { who: 'mage', mood: 'giggle', text: 'It\'s a little lightning.' },
      { who: 'hero', mood: 'surprised', text: '...', fx: 'zap', cps: 4 },
      { who: 'mage', mood: 'surprised', text: 'It caught! Your fire took my storm!' },
      { who: 'hero', mood: 'smirk', text: 'Again.' },
      { who: 'mage', mood: 'happy', text: 'Okay. That\'s a new page. That\'s a whole new page.' },
    ],
  ],
  // (v0.69.0) the hero and the duelist. "He shows off. The hero doesn't take the bait, and that gets to him." The
  // third talk is where they work out Crossfire: the sword thrown back and forth.
  'hero+duelist': [
    // 1: the feet
    [
      { who: 'duelist', mood: 'smirk', text: 'You plant your feet too much. Like a fence post.' },
      { who: 'hero', mood: 'neutral', text: 'Fence posts don\'t fall over.' },
      { who: 'duelist', mood: 'laughing', text: 'Fair. They don\'t dodge either, though.' },
      { who: 'duelist', mood: 'neutral', text: 'Weight on the front foot. Now step.' },
      { who: 'hero', mood: 'deadpan', text: '...I stepped.' },
      { who: 'duelist', mood: 'smirk', text: 'You stomped. It\'s fine. Took me a winter.' },
      { who: 'hero', mood: 'half', text: 'You fell on your nose.' },
      { who: 'duelist', mood: 'flustered', text: 'Once! Who told you that?' },
      { who: 'hero', mood: 'smirk', text: 'You did. At the fire.' },
      { who: 'duelist', mood: 'bow', text: '...Right. I did.' },
    ],
    // 2: the mask (a choice)
    [
      { who: 'duelist', mood: 'neutral', text: 'You never ask about the mask.' },
      { who: 'hero', mood: 'neutral', text: 'Didn\'t seem like my business.' },
      { who: 'duelist', mood: 'sly', text: 'Everyone asks. She asked twice in one night.' },
      { who: 'hero', mood: 'half', text: 'Want me to ask?',
        ask: [
          { label: 'Ask', lines: [
            { who: 'hero', mood: 'neutral', text: 'Why the mask?' },
            { who: 'duelist', mood: 'neutral', text: 'I fight better with it on. Calmer.' },
            { who: 'hero', mood: 'half', text: 'And with it off?' },
            { who: 'duelist', mood: 'sly', text: 'With it off I fight like I mean it.' },
            { who: 'duelist', mood: 'bored', text: 'That\'s worse for everyone. Mostly me.' },
          ] },
          { label: 'Don\'t', lines: [
            { who: 'hero', mood: 'neutral', text: 'No.' },
            { who: 'duelist', mood: 'laughing', text: 'No?' },
            { who: 'hero', mood: 'deadpan', text: 'Tell me when you feel like it.' },
            { who: 'duelist', mood: 'bow', text: '...Okay. That\'s nicer than I expected.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'duelist', mood: 'smirk', text: 'Can I hold your sword?' },
      { who: 'hero', mood: 'worried', text: 'Why.' },
      { who: 'duelist', mood: 'sly', text: 'It\'s heavy. Heavy swords are fun.' },
      { who: 'hero', mood: 'neutral', text: 'It\'s also on fire. Sometimes.' },
      { who: 'duelist', mood: 'laughing', text: 'Even better.' },
      { who: 'duelist', mood: 'neutral', text: 'Listen. You heat it up. You throw it. I cut with it.' },
      { who: 'hero', mood: 'half', text: 'And then?' },
      { who: 'duelist', mood: 'smirk', text: 'Then I throw it back to you. In the air.' },
      { who: 'hero', mood: 'deadpan', text: 'If you drop it...' },
      { who: 'duelist', mood: 'bow', text: 'I won\'t. Mind if I borrow it?' },
      { who: 'hero', mood: 'smirk', text: 'Bring it back.' },
    ],
  ],
  // (v0.70.0) the hero and the archer: her counting, a miss, and Sunfall
  'hero+archer': [
    // 1: the count
    [
      { who: 'archer', mood: 'neutral', text: 'Eleven arrows left.' },
      { who: 'hero', mood: 'neutral', text: 'That\'s fine.' },
      { who: 'archer', mood: 'neutral', text: 'It\'s eleven. Not fine.' },
      { who: 'hero', mood: 'half', text: 'I have one sword.' },
      { who: 'archer', mood: 'grin', text: 'And you drop it.' },
      { who: 'hero', mood: 'deadpan', text: 'Once.' },
      { who: 'archer', mood: 'laughing', text: 'Twice. I counted.' },
      { who: 'hero', mood: 'smirk', text: 'Of course you did.' },
    ],
    // 2: the miss (a choice)
    [
      { who: 'archer', mood: 'sulking', text: 'I missed today.' },
      { who: 'hero', mood: 'neutral', text: 'Didn\'t see.' },
      { who: 'archer', mood: 'neutral', text: 'You did. You looked away.' },
      { who: 'hero', mood: 'half', text: 'Want me to say something?',
        ask: [
          { label: 'Say something', lines: [
            { who: 'hero', mood: 'neutral', text: 'You don\'t miss much.' },
            { who: 'archer', mood: 'surprised', text: '...That\'s it?' },
            { who: 'hero', mood: 'deadpan', text: 'Two today. Counted.' },
            { who: 'archer', mood: 'laughing', text: 'Liar. It was one.' },
          ] },
          { label: 'Don\'t', lines: [
            { who: 'hero', mood: 'neutral', text: 'No.' },
            { who: 'archer', mood: 'neutral', text: 'Good.' },
            { who: 'archer', mood: 'grin', text: 'You\'re learning.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'archer', mood: 'aiming', text: 'Your sword catches fire.' },
      { who: 'hero', mood: 'neutral', text: 'Sometimes.' },
      { who: 'archer', mood: 'neutral', text: 'Could it light an arrow?' },
      { who: 'hero', mood: 'worried', text: 'Why.' },
      { who: 'archer', mood: 'grin', text: 'I shoot one. Very high.' },
      { who: 'hero', mood: 'half', text: 'And then?' },
      { who: 'archer', mood: 'cocky', text: 'You go get it.' },
      { who: 'hero', mood: 'deadpan', text: 'Arrows come down.' },
      { who: 'archer', mood: 'laughing', text: 'Not as one.' },
      { who: 'archer', mood: 'neutral', text: 'One arrow. You light it.' },
      { who: 'hero', mood: 'smirk', text: 'Just one?' },
    ],
  ],
  // (v0.70.0) the hero and the healer: a blanket, her song, and Dawnbreak
  'hero+healer': [
    // 1: the blanket
    [
      { who: 'healer', mood: 'smile', text: 'Sit.' },
      { who: 'hero', mood: 'neutral', text: 'I\'m fine.' },
      { who: 'healer', mood: 'stern', text: 'Sit. You\'re bleeding on my blanket.' },
      { who: 'hero', mood: 'half', text: 'It\'s my blanket.' },
      { who: 'healer', mood: 'teasing', text: 'Then bleed on yours. Sitting down.' },
      { who: 'hero', mood: 'deadpan', text: '...Sitting.' },
      { who: 'healer', mood: 'smile', text: 'Good. Arm out. Don\'t flinch.' },
      { who: 'hero', mood: 'neutral', text: 'Didn\'t.' },
      { who: 'healer', mood: 'amused', text: 'You flinched twice. I\'m humming now.' },
    ],
    // 2: the song (a choice)
    [
      { who: 'healer', mood: 'tired', text: 'You always stand at the edge.' },
      { who: 'hero', mood: 'neutral', text: 'Someone has to watch.' },
      { who: 'healer', mood: 'worried', text: 'Watch from here. By the fire.' },
      { who: 'hero', mood: 'half', text: 'What are you humming?',
        ask: [
          { label: 'Ask about it', lines: [
            { who: 'hero', mood: 'neutral', text: 'That song. Where\'s it from?' },
            { who: 'healer', mood: 'sad', text: 'Someone taught me. A long time ago.' },
            { who: 'healer', mood: 'smile', text: 'I get the words wrong. Every time.' },
            { who: 'hero', mood: 'smirk', text: 'I noticed.' },
          ] },
          { label: 'Just sit', lines: [
            { who: 'hero', mood: 'neutral', text: 'Fine. Sitting.' },
            { who: 'healer', mood: 'surprised', text: 'Without arguing? Who are you?' },
            { who: 'healer', mood: 'smile', text: 'Stay right there. I\'ll get soup.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'healer', mood: 'neutral', text: 'There\'s a song for mornings.' },
      { who: 'hero', mood: 'neutral', text: 'Is there.' },
      { who: 'healer', mood: 'smile', text: 'It brings the sun up. Slowly.' },
      { who: 'hero', mood: 'half', text: 'How slowly?' },
      { who: 'healer', mood: 'teasing', text: "Three songs. You'd have to wait." },
      { who: 'hero', mood: 'worried', text: "I don't wait." },
      { who: 'healer', mood: 'teasing', text: "I know. So don't. Go hit something." },
      { who: 'healer', mood: 'smile', text: "Every song goes into your sword. After the third, come back to me." },
      { who: 'healer', mood: 'stern', text: "Keep swinging. I'll keep singing." },
      { who: 'hero', mood: 'deadpan', text: "Deal." },
    ],
  ],
};

// ---------------------------------------------------------------- the bond itself
const bondSeen = pair => (Bank.story.bonds && Bank.story.bonds.lv && Bank.story.bonds.lv[pair]) || 0;
const bondNames = pair => pair.split('+').map(k => k === 'hero' ? 'Hero' : KITS[k].name).join(' and ');
// the talk due at this fire, if any: { pair, n }
function bondDue(s) {
  const B = Bank.story.bonds;
  if (!B || !s || (s.act || 1) <= 3) return null;
  if (s.bondAt === (s.actCamp ? 'camp' + s.act : s.at)) return null;          // (one a fire)
  const here = k => k === 'hero' || (s.party || []).some(p => p.kind === k);
  for (const pair of Object.keys(BOND_TALKS)) {
    const n = bondSeen(pair), [a, b] = pair.split('+');
    if (n < BOND_TALKS[pair].length && here(a) && here(b) && bondRank(pair) >= BOND_TALK_AT[n]) return { pair, n };
  }
  return null;
}
// a talk heard: the bond goes up; the third teaches their pair move
function bondDone(pair) {
  const B = Bank.story.bonds; if (!B) return null;
  B.lv = Object.assign({}, B.lv || {}); B.lv[pair] = (B.lv[pair] || 0) + 1;
  let learned = null;
  if (B.lv[pair] >= BOND_TALKS[pair].length && typeof PAIR_MOVES !== 'undefined' && PAIR_MOVES[pair]) {
    B.moves = (B.moves || []).filter(k => k !== pair).concat(pair); learned = PAIR_MOVES[pair];
  }
  Bank.save();
  return learned;
}

// ---------------------------------------------------------------- at the fire: the row
if (typeof RunUI !== 'undefined') {
  const rRows = RunUI.rows;
  RunUI.rows = function () {
    const R = rRows.call(this), s = Run.s;
    if (this.mode !== 'rest' || !s) return R;
    const due = bondDue(s);
    if (!due) return R;
    const row = { label: 'Bond talk', sub: bondNames(due.pair) + (due.n === BOND_TALKS[due.pair].length - 1 ? ': the last one' : ''), act: () => bondTalk(s, due) };
    const at = R.findIndex(r => r.label === 'Talk' || r.label === 'Go home');
    return at < 0 ? R.concat(row) : R.slice(0, at).concat(row, R.slice(at));
  };
}
function bondTalk(s, due) {
  s.bondAt = s.actCamp ? 'camp' + s.act : s.at;
  CampTalk.say(BOND_TALKS[due.pair][due.n].map(L => Object.assign({}, L)));
  CampTalk.bond = due.pair; CampTalk.askSel = 0;
}

// ---------------------------------------------------------------- CampTalk: choices, flashes, and the end of a bond talk
if (typeof CampTalk !== 'undefined') {
  const cKey = CampTalk.key, cEnd = CampTalk.end, cDraw = CampTalk.drawTalk;
  const asking = C => { const L = C.on && C.kind === 'talk' && C.lines[C.i]; return L && L.ask && Math.floor((App.wall - C.lt0) * C.CPS) >= L.text.length ? L : null; };
  CampTalk.askRects = function (L) {
    const w = 150, h = 18, x = AW - 24 - w, y0 = AH - 92 - 8 - L.ask.length * (h + 4);
    return L.ask.map((o, i) => [x, y0 + i * (h + 4), w, h]);
  };
  CampTalk.pickAsk = function (L, i) {
    const o = L.ask[i]; delete L.ask;
    this.lines.splice(this.i + 1, 0, ...o.lines.map(q => Object.assign({}, q)));
    this.chose = o.label;
    this.i++; this.lt0 = App.wall; Sfx.play('ui');
  };
  CampTalk.key = function (code) {
    const L = asking(this);
    if (L) {
      if (code === 'ArrowUp' || code === 'KeyW') { this.askSel = (this.askSel + L.ask.length - 1) % L.ask.length; Sfx.play('uiMove'); return true; }
      if (code === 'ArrowDown' || code === 'KeyS') { this.askSel = (this.askSel + 1) % L.ask.length; Sfx.play('uiMove'); return true; }
      if (ACT_KEYS.has(code)) { this.pickAsk(L, clamp(this.askSel || 0, 0, L.ask.length - 1)); return true; }
      if (code === 'Escape' || DODGE_KEYS.has(code)) { this.pickAsk(L, clamp(this.askSel || 0, 0, L.ask.length - 1)); }          // (skipping picks what is lit)
    }
    return cKey.call(this, code);
  };
  CampTalk.hover = function (x, y) {
    const L = asking(this); if (!L) return;
    const i = this.askRects(L).findIndex(([rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh);
    if (i >= 0 && i !== this.askSel) { this.askSel = i; Sfx.play('uiMove'); }
  };
  CampTalk.click = function (x, y, button) {
    const L = asking(this); if (!L || button === 2) return false;
    const i = this.askRects(L).findIndex(([rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh);
    if (i >= 0) { this.pickAsk(L, i); return true; }
    return true;          // (a click elsewhere waits for a choice)
  };
  CampTalk.end = function () {
    const pair = this.bond;
    this.bond = null;
    cEnd.call(this);
    if (pair) {
      const id = bondDone(pair);
      RunUI.msg = { text: id ? bondNames(pair) + ' learned a pair move: ' + MOVES[id].name + '. Find it in the hero\'s Skills.' : bondNames(pair) + ': bond talk ' + bondSeen(pair) + ' of ' + BOND_TALKS[pair].length, t0: App.wall };
      if (id) Sfx.play('lvBright');
    }
  };
  CampTalk.drawTalk = function () {
    const L = this.lines[this.i];
    // a line's sound and flash, as it starts
    if (L && L.fx && !L.fxT) { L.fxT = App.wall; Sfx.play(L.fx); }
    if (L && L.fxT && App.wall - L.fxT < 0.25) { const g = UI.g; g.save(); g.globalAlpha = 0.5 * (1 - (App.wall - L.fxT) / 0.25); uiBox(0, 0, AW, AH, '#d8ccff'); g.restore(); }
    cDraw.call(this);
    const A = asking(this);
    if (A) this.askRects(A).forEach(([x, y, w, h], i) => {
      const on = i === (this.askSel || 0);
      uiSlab(x, y, w, h, { lean: 6 });
      if (on) { uiBox(x + 4, y + h - 2, w - 8, 1, HY.hot[2]); uiBox(x + 2, y + 4, 2, h - 8, HY.hot[1]); }
      uiText(A.ask[i].label, x + 12, y + 12, { color: on ? '#fff2cc' : HY.body, edge: 'line' });
    });
  };
}

// ---------------------------------------------------------------- (v0.70.4) points from fights and events; the boosts
if (typeof Run !== 'undefined') {
  // each fighter's boost from their best bond on the field
  const rDress = Run.dress;
  Run.dress = function (def) {
    const d = rDress.call(this, def);
    if (!Bank.story.bonds) return d;
    const field = (d.heroes || []).map(h => h.kind);
    for (const h of d.heroes || []) {
      const r = Math.min(4, bondBest(h.kind, field));
      h.mods = h.mods || {};
      for (let i = 1; i <= r; i++) for (const k in BOND_PERKS[i].mod) modAdd(h.mods, k, BOND_PERKS[i].mod[k]);
    }
    return d;
  };
  // a fight won together: every pair on the field at the end (an elite counts 2, a boss 3)
  const rAfter = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s;
    const ups = F.over === 'won' && s && (s.act || 1) > 3 && !s.duel ? bondGain(F.units.filter(u => u.side === 'hero').map(u => u.kind), BOND_GAIN[kind] || BOND_GAIN.fight) : [];
    const out = rAfter.call(this, F, kind);
    if (ups.length) bondTell(ups);
    return out;
  };
  // an event: everyone in the party
  const rEnter = Run.enter;
  Run.enter = function (n) {
    const s = this.s, ev = n && n.type === 'event' && s && (s.act || 1) > 3;
    const ups = ev ? bondGain(['hero'].concat((s.party || []).map(p => p.kind)), BOND_GAIN.event) : [];
    const out = rEnter.call(this, n);
    if (ups.length) bondTell(ups);
    return out;
  };
}
// rank-ups waiting to be shown: a slab each at the top of the run's screens, a few seconds apiece
function bondTell(ups) { if (typeof RunUI === 'undefined') return; RunUI.bondUps = (RunUI.bondUps || []).concat(ups.map(u => ({ text: bondUpText(u), t0: null }))); Bank.save(); }
if (typeof RunUI !== 'undefined') {
  const rDraw = RunUI.draw;
  RunUI.draw = function (t) {
    rDraw.call(this, t);
    const Q = this.bondUps; if (!Q || !Q.length || (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on)) return;
    const u = Q[0]; if (u.t0 == null) { u.t0 = App.wall; Sfx.play('lvBright'); }
    const age = App.wall - u.t0, a = clamp(age / 0.2, 0, 1) * clamp((3.4 - age) / 0.3, 0, 1);
    if (age > 3.4) { Q.shift(); return; }
    const g = UI.g, w = Math.min(AW - 200, uiTextW(u.text) + 36), x = Math.round(188 + (AW - 188 - w) / 2), y = AH - 46;
    g.save(); g.globalAlpha *= a;
    uiSlab(x, y, w, 20, { lean: 8 });
    uiText(u.text, x + w / 2, y + 13, { color: '#ffe08c', edge: 'line', align: 'center' });
    g.restore();
  };
}
