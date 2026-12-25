'use strict';
// THE TAILOR, on the map (docs/plan/72-the-far-secret-bosses.md, sections 4.6 to 4.9; 2026-12-24): A LOOSE THREAD. An optional boss.
// How they are met: js/scene-thread.js. The fight: js/foes/tailor*.js. The place: FIELDS.workroom (js/fields-workroom.js).
//   They have to be found. Once the Climber and the Juggler have both been fought (won or lost), a thin bright line shows on the map in area 4's last act. It
//   isn't on a road and it doesn't move with the map: it looks like a scratch on the screen. The cursor opens it a little. A click, or T, goes in. Once a run.
//   LET THEM SEE TO IT   no fight. The scarf is mended (A Mended Scarf, for the run), and they've taken his numbers.
//   ASK ABOUT THE SKY    the fight.
//   LEAVE                free. Nobody can work out how to close it.
// What beating them gives: The Uncut Book (Sophie, the first time), a cloak lined with night sky for each of the five (the first time, js/nightcloaks.js), one of three
// boons, a Heartstone; two Heartstones each time after. After the first win their needle hangs at the Gate (js/nightcloaks.js).
// Bank.story.tailor = { how: 'won' | 'lost' | 'mended' | 'left', won, lost, mended, left, best, runs: [pieces they took, each time] }

const LT_ACT = 12, LT_AT = { x: 456, y: 5, len: 32 }, LT_SCARF = 0.08;
const ltPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.tailor) || null;
function ltKeep(how) { const P = ltPast() || {}, add = k => (P[k] || 0) + (how === k ? 1 : 0); Bank.story.tailor = Object.assign({}, P, { how, won: add('won'), lost: add('lost'), mended: add('mended'), left: add('left') }); }
const ltOpen = s => !!(s && s.map && s.act === LT_ACT && !s.threadDone && typeof RE !== 'undefined' && RE.all5(s) && typeof secFaced === 'function' && secFaced('climber') && secFaced('juggler'));

// ---------------------------------------------------------------- their boons, and what the scarf does
Object.assign(FIGHT_MODS, {
  offcut: 0,          // Offcut: the first time a fighter loses more than a third of their max HP to one hit, this share of it comes back on their next turn
  seamRoom: 0,        // Room in the Seams: works on the reward screen, not in a fight
  mendScarf: 0,       // A Mended Scarf: Ash takes this much less damage
  uncut: 0,           // the Uncut Book: a spell of hers leaves a cut open; the next hit deals this much more and closes it
});
const TAILOR_BOONS = ['tlrMend', 'tlrOffcut', 'tlrSeams'];
if (typeof BOONS !== 'undefined') Object.assign(BOONS, {
  tlrMend:   { party: true, tier: 2, set: true, own: 'THE TAILOR', name: 'Invisible Mending', text: 'A clean block also heals that fighter for 6% of their max HP.', mod: { blockHeal: 0.06 } },
  tlrOffcut: { party: true, tier: 2, set: true, own: 'THE TAILOR', name: 'Offcut', text: "The first time a fighter loses more than a third of their max HP to one hit, half of it comes back on their next turn. Once each a fight.", mod: { offcut: 0.5 } },
  tlrSeams:  { party: true, tier: 2, set: true, own: 'THE TAILOR', name: 'Room in the Seams', text: 'The next time you pick a boon, you can take two of them. Once.', mod: { seamRoom: 1 } },
  kScarf:    { party: true, keep: true, set: true, tier: 2, name: 'A Mended Scarf', text: 'Ash takes 8% less damage.', mod: { mendScarf: LT_SCARF } },
});
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a needle going through a heart, the thread behind it
    tlrMend: ['...........ww..', '..........wGw..', '..rrr....wGw...', '.rrrrr..rGwr...', 'rrwrrrrrGwrrr..', 'rwrrrrrGwrrrr..', 'rrrrrrGwrrrrr..', 'rrrrrGwrrrrrr..', '.rrrGwrrrrrr...', '.yrGwrrrrrr....', '.yyrrrrrrr.....', 'y..yrrrrr......', 'y...yrrr.......', '.yyyy.r........', '...............'],
    // a pair of small shears and the piece that fell off
    tlrOffcut: ['.G...........G.', '.wG.........Gw.', '..wG.......Gw..', '..wwG.....Gww..', '...wwG...Gww...', '....wwG.Gww....', '.....wwyww.....', '......wyw......', '.....nn.nn.....', '...nnn...nnn...', '..n..n...n..n..', '..n..n...n..n..', '...nn..r..nn...', '.....rrrr......', '....rrwrrr.....'],
    // a sleeve let out: the seam open, stitches down both sides
    tlrSeams: ['.vvvvvvvvvvvvv.', 'vVVVVVVVVVVVVVv', 'vVwVVVyyyVVVwVv', 'vVVVVyy.yyVVVVv', 'vVwVVy...yVVwVv', 'vVVVVy...yVVVVv', 'vVwVVy...yVVwVv', 'vVVVVy...yVVVVv', 'vVwVVy...yVVwVv', 'vVVVVy...yVVVVv', 'vVwVVyy.yyVVwVv', 'vVVVVVyyyVVVVVv', 'vVwVVVVyVVVVwVv', 'vVVVVVVVVVVVVVv', '.vvvvvvvvvvvvv.'],
    // his scarf, with one neat line of stitches
    kScarf: ['...............', '..rrrrrrrrrrr..', '.rrRRRRRRRRRrr.', '.rRRRRRRRRRRRr.', '.rrRRRRRRRRRrr.', '..rrrrrrrrrrr..', '....rRRr.rRr...', '....rRRr.rRRr..', '....rwRr.rRRr..', '....rRwr..rRRr.', '....rwRr..rRRr.', '....rRRr...rrr.', '....rRRr.......', '....rrrr.......', '....r.r.r......'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'offcut', name: 'Offcut', icon: 'offcut', short: 'Half of that hit comes back on their next turn.', full: 'Comes from the Offcut boon. This fighter lost more than a third of their max HP to one hit. Half of what it took comes back when their next turn starts. It happens once a fight for each fighter.' },
  { id: 'uncut', name: 'Open Cut', icon: 'uncut', short: 'The next hit on this enemy deals more damage.', full: "Comes from the Uncut Book. Sophie's spell left a cut that hasn't closed. The next hit from anyone deals more damage and closes it." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof STATUS_ART !== 'undefined') {
  STATUS_ART.offcut = { pal: { r: '#e8485c', w: '#f6f1e6', y: '#ffd27a' }, rows: ['w.....w', '.w...w.', '..w.w..', '...y...', '..y.y..', '.rrr...', 'rrwrr..'] };
  STATUS_ART.uncut = { pal: { r: '#c01c30', p: '#ff6478', w: '#ffffff' }, rows: ['......r', '....rpr', '...rwp.', '..rwp..', '.rwp...', 'rpr....', 'r......'] };
}
if (typeof giftStatuses === 'function') { const gs0 = giftStatuses; giftStatuses = function (F, u, add) { gs0(F, u, add); if (u.ofOwed && !u.down) add('offcut'); if (u.uncut && !u.down) add('uncut'); }; }
{
  // more on an open cut, and less on a mended scarf
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    const u = a.actor, T = b.struckU || a.target; let k = tb0(F, a, b, beat);
    if (u && u.side === 'hero' && T && T.uncut && T.uncut.act !== a) k *= 1 + T.uncut.n; if (u && u.side === 'enemy' && T && T.kind === 'hero' && F.mods.mendScarf) k *= 1 - F.mods.mendScarf; return k;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const H = F.mods.offcut && a.actor && a.actor.side === 'enemy' ? F.units.filter(h => h.side === 'hero').map(h => [h, h.hp]) : null, r = fr0.apply(this, arguments), u = a.actor, T = b.struckU || a.target;
    if (H) for (const [h, was] of H) { const n = was - h.hp; if (!h.ofUsed && !h.down && n > h.hpMax / 3) { h.ofUsed = true; h.ofOwed = Math.round(n * F.mods.offcut); fightBoon(F, h, 'offcut'); } }
    if (u && u.side === 'hero' && T && T.side === 'enemy' && b.dmg > 0) {
      if (T.uncut && T.uncut.act !== a) { T.uncut = null; fightEmit(F, 'ltShut', { unit: T }); }
      const M = a.move; if (u.mods && u.mods.uncut && u.kind === 'mage' && M && M.kind === 'cast' && !a.counter && !T.down) { T.uncut = { n: u.mods.uncut, act: a }; fightEmit(F, 'ltCut', { unit: T, from: u }); }
    }
    return r;
  };
  const tm0 = turnMends; turnMends = function (F, u) { tm0(F, u); if (u.side !== 'hero' || u.down || !u.ofOwed) return; const n = Math.min(u.hpMax - u.hp, u.ofOwed); u.ofOwed = 0; u.hp += n; if (n > 0) { fightEmit(F, 'fxTick', { unit: u, id: 'regen', heal: n }); fightBoon(F, u, 'offcut'); } };
}

// ---------------------------------------------------------------- THE UNCUT BOOK: a grimoire nobody has read. Its pages are still joined at the edges, and it is held shut by a needle
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.uncutBook = NEW_WEAPONS.uncutBook = { name: 'The Uncut Book', slot: 'weapon', who: 'mage', rar: 4, relic: true, own: 'THE TAILOR', stat: { mag: 52, crit: 6 },
    fx: { uncut: 0.2 }, text: 'Her spells leave a cut on the enemy that stays open. The next hit on it, from anyone, deals 20% more damage and closes it.', fx5: { uncut: 0.3 }, text5: 'Her spells leave a cut on the enemy that stays open. The next hit on it, from anyone, deals 30% more damage and closes it.', embers: 360 };
  ITEMS.relic_uncutBook = { name: 'Relic: The Uncut Book', rar: 4, kind: 'relic', gear: 'uncutBook' };
  if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.uncutBook = { cover: ['#0a0a24', '#1a1a4c', '#3c3890', '#a8a0f0'], trim: ['#5a0c18', '#b01c30', '#ff4c60', '#ffc8cc'], corners: 'none', emblem: 'none', crystal: ['#3a3478', '#8a80e0', '#e0dcff', '#ffffff'], page: ['#8a86a0', '#c8c4d8', '#f2f0fa', '#ffffff'], shape: 'rect', w: 1.06, h: 1.14, x: ['ltNeedle'], glow: '#b0a8ff' };
  if (typeof lookBookX === 'function') { const bx = lookBookX; lookBookX = function (at, R, L, w, h, lit, open) {
    bx(at, R, L, w, h, lit, open); if (!(L.x || []).includes('ltNeedle')) return; const S = Looks.ramp(['#3a4258', '#8a98b4', '#d8e2f0', '#ffffff']), T = R.gold;
    if (!open) { for (const [x, y] of [[-0.6, -0.5], [0.3, -0.7], [0.5, 0.2], [-0.4, 0.4], [0.05, -0.1], [-0.7, 0.05], [0.7, 0.65]]) prDot(at(w * x, h * y), hash2(x * 9, y * 9, 5) > 0.5 ? PK('#ffffff') : PK('#a8a0f0')); prDot(at(w * 0.35, -h * 0.35), PK('#ffe8b0')); prDot(at(w * 0.35 + 1, -h * 0.35), PK('#ffe8b0')); }
    prPart(); prCap(at(-w - 1.4, -h * 0.62), at(-w + 3.4, h * 0.5), 0.6, 0.3, S, 0.6); prDot(at(-w - 1.4, -h * 0.62), S.h); prPart(); prChain([at(-w - 1.2, -h * 0.5), at(-w - 2.6, 0), at(-w - 1.6, h * 0.6), at(-w - 2.4, h + 2.4)], [0.5, 0.5, 0.5, 0.4], T, 0.4);
  }; }
  if (typeof IT_ART !== 'undefined') { IT_ART.uncut = '..CCCCCCCC./.CccwcccwCC/.CcccccwcCC/sCcwcccccCC/sCccccwccCC/oCcccwcccCC/oCwcccccwCC/oCcccwcccCC/oCccccccwCC/.CCCCCCCCCC/.CwwwwwwwwC/..CCCCCCCC.'; IT_SPECIAL.uncutBook = 'uncut'; if (typeof IT_PAL !== 'undefined') IT_PAL.uncutBook = ['#1a1a4c', '#5a54c0', '#0a0a24']; }
}
// the cut in a fight: a thin red-white mark across them that stays till it is hit
if (typeof View !== 'undefined' && typeof FX_KINDS !== 'undefined' && View.on) {
  FX_KINDS.ltMark = function (q, e, u, dt) {
    const v = e.v, c = e.end ? clamp((dt - (e.end - e.t0)) / 0.2, 0, 1) : 0; if (c >= 1 || v.u.down) return; const k = easeOut(clamp(dt / 0.16, 0, 1)), x = v.x, y = v.y - (v.art && v.art.hitY || 34), L = 15, W = (0.9 + 0.5 * Math.sin(dt * 3)) * (1 - c) + 2.6 * c * (1 - c) * 4;
    for (let i = -L; i <= L * (2 * k - 1); i++) { const z = 1 - Math.abs(i) / L, w = W * z, X = Math.round(x + i * 0.72), Y = Math.round(y + i * 0.7); q.globalAlpha = 1 - c; q.fillStyle = '#7a1024'; q.fillRect(X - 1, Math.round(Y - w - 1), 2, Math.max(2, Math.round(w * 2 + 2))); q.fillStyle = z > 0.6 ? '#ffffff' : '#ff98a4'; q.fillRect(X, Math.round(Y - w * 0.5), 1, Math.max(1, Math.round(w + 0.4))); } q.globalAlpha = 1;
  };
  const vo0 = View.on; View.on = function (e) {
    if (e.type === 'ltCut') { const v = this.vis.find(q => q.u === e.unit); if (v) { if (v.ltMark) v.ltMark.end = v.ltMark.end || e.t; v.ltMark = Fx.kind('ltMark', { v, t0: e.t, life: 1e7 }); if (SOUNDS.tlrNick) Sfx.play('tlrNick', 0.05); } return; }
    if (e.type === 'ltShut') { const v = this.vis.find(q => q.u === e.unit); if (v && v.ltMark) { v.ltMark.end = e.t; v.ltMark.life = e.t - v.ltMark.t0 + 0.25; v.ltMark = null; } return; }
    return vo0.apply(this, arguments);
  };
}
// the auto-battle: an open cut is worth hitting
if (typeof clbAuto === 'function') { const ca = clbAuto; clbAuto = function (F, u, id, m, t) { const v = ca(F, u, id, m, t); return t && t.uncut && !m.ally && (m.blows || []).length ? v + t.uncut.n * autoDamage(F, u, m, t).dmg / Math.max(1, m.blows.length) : v; }; }

// ---------------------------------------------------------------- Room in the Seams: the next pick, twice
if (typeof RunUI !== 'undefined') {
  const op = RunUI.open; RunUI.open = function (mode) {
    const s = Run.s, R = this.reward;
    if (mode === 'reward' && s && R && !s.seamUsed && s.boons.includes('tlrSeams') && (R.boons || []).length > 1 && !R.again && !R.svc && !R.ltSeam) { const L = R.boons.slice(); R.ltSeam = true; R.again = () => { s.seamUsed = true; return L.filter(e => !Run.owns(e) && R.boons !== e && !s.boons.includes(e)); }; }
    return op.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- the event
function ltSpoils(s) {
  const book = typeof GEAR !== 'undefined' && !Run.have().uncutBook, got = { heartstone: book ? 1 : 2 }; if (book) got.relic_uncutBook = 1; s.ltBook = book; s.ltCloaks = typeof Cloaks !== 'undefined' && Cloaks.give(); Run.stow(got, 0); ltKeep('won');
  const R = RunUI.reward; if (R) { R.title = 'THE TAILOR DEFEATED'; R.drops = (R.drops || []).concat(itemList(got)); const left = TAILOR_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left; }
}
// how long it took and what they had off you, for their notebook
if (typeof Run !== 'undefined') { const af = Run.afterFight; Run.afterFight = function (F, kind) {
  const u = F && F.units && F.units.find(q => q.kind === 'tailor'); if (u && this.s && this.s.roadAfter && this.s.roadAfter.id === 'thread') this.s.ltNote = { t: Math.round(F.t || 0), n: u.tlrTook || 0, won: F.over === 'won' }; return af.apply(this, arguments);
}; }
if (typeof tlrSnip === 'function') { const ts = tlrSnip; tlrSnip = function (F, u) { const g = ts.apply(this, arguments); if (g && u) u.tlrTook = (u.tlrTook || 0) + 1; return g; }; }
function ltNote(s) { const N = s.ltNote, P = ltPast(); if (!N || !P) return; s.ltNote = null; P.runs = (P.runs || []).concat({ n: N.n, w: N.won ? 1 : 0 }).slice(-8); if (N.won) P.best = P.best ? Math.min(P.best, N.t) : N.t; }
const ltThem = 'THE TAILOR', ltSis = 'HIS SISTER';
if (typeof ROAD_SCENES !== 'undefined') {
  ROAD_SCENES.thread = () => LooseThread;
  ROAD_EVENTS.thread = {
    title: 'A LOOSE THREAD', act: LT_ACT, scene: 'thread', when: () => false, talk: [],
    choices: [
      { label: 'Ask about the sky', go: 'sky', fight: { name: 'The Tailor', kinds: ['tailor'], kind: 'elite', field: 'workroom' },
        won: { fx: s => { ltSpoils(s); ltNote(s); },
          get after() {
            const s = Run.s || {}, n = (ltPast() || {}).won || 0, C = s.ltCloaks ? [{ name: ltThem, text: 'There was some sky left over. I made one each.' }, { say: 'Five cloaks. The night sky is sewn inside them.', cloaks: 1 }, { who: 'duelist', mood: 'surprised', text: "The stars don't move when I do.", cloaks: 1 }, { name: ltThem, text: 'Why would they?', cloaks: 1 }, { say: 'Everyone keeps theirs on. You can change outfits at the Gate.', cloaks: 1 }] : [];
            if (n < 2) return [{ who: 'hero', mood: 'tired', text: 'Can you sew it back up? The sky?' }, { name: ltThem, text: "I cut. That's a different shop." }, { who: 'duelist', mood: 'surprised', text: "There's another shop?" }, { name: ltThem, text: "I've never needed it." },
              { name: ltSis, text: 'You missed a stitch.' }, { say: 'They look down. They look for quite a while.' }, { name: ltThem, text: '...So I did.' }].concat(C, s.ltBook ? [{ name: ltThem, text: 'Which of you reads?' }, { who: 'mage', mood: 'happy', text: 'Me! I do!' }, { name: ltThem, text: 'Take this, then. Nobody has ever cut the pages.' }, { say: 'It has a needle through it to keep it shut. The needle is still threaded.' }] : [{ say: 'They pick the seam open again and start over. She holds the lamp for them.' }]);
            return [{ name: ltThem, text: 'That was the same leg as last time.' }, { who: 'archer', mood: 'half', text: "It's a skirt." }, { name: ltThem, text: 'The same panel, then.' }, { name: ltSis, text: "I'll thread it for you. You're slow at that bit." }, { name: ltThem, text: '...Thank you.' }].concat(C);
          }, gain: s => (s.ltBook ? 'The Uncut Book (a grimoire for Sophie)  ·  +1 Heartstone' : '+2 Heartstones') + (s.ltCloaks ? '  ·  five cloaks (at the Gate)' : '') + '  ·  one of their three boons' },
        lost: { fx: s => { ltKeep('lost'); ltNote(s); },
          get after() {
            return [{ name: ltThem, text: 'All done. Your things are on the chair.' }, { who: 'duelist', mood: 'worried', text: "Where's my other sleeve? I had a very good handkerchief in there." }, { name: ltThem, text: 'I kept the better one.' }, { who: 'hero', mood: 'worried', text: "Where's my sister?" }, { name: ltSis, text: "I'm here. I'm all right." }, { name: ltThem, text: "I asked her about the thread. She said no, so that's that." }, { say: 'They hold the edge of it open until everyone has climbed out.' }];
          }, gain: 'Nothing gained. Everyone is left badly hurt' } },
      { label: 'Let them see to it', go: 'mend', fx: s => { RE.keep(s, 'kScarf'); ltKeep('mended'); }, after: [], gain: 'A Mended Scarf: Ash takes 8% less damage for the rest of the run' },
      { label: 'Leave', go: 'leave', fx: () => ltKeep('left'), after: [], gain: 'Nothing gained, nothing lost' },
    ],
  };
}
// the talk after it is in the workroom too, not back on the pier
if (typeof Stage !== 'undefined' && Stage.use) { const us0 = Stage.use; Stage.use = function (id) { return us0.call(this, typeof RoadEv !== 'undefined' && typeof App !== 'undefined' && RoadEv.E === ROAD_EVENTS.thread && RoadEv.phase !== 'scene' && App.screen === 'run' && RunUI.mode === 'event' ? 'workroom' : id); }; }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.thread = ['heartstone', 'relic_uncutBook']; ROAD_BOSS.thread = true; }

// ---------------------------------------------------------------- THE SCRATCH ON THE MAP
const Scratch = {
  on() { return typeof RunUI !== 'undefined' && RunUI.mode === 'map' && !RunUI.travel && ltOpen(Run.s); },
  near(x, y) { return x > LT_AT.x - 12 && x < LT_AT.x + 24 && y > LT_AT.y - 8 && y < LT_AT.y + LT_AT.len + 8; },
  k: 0, over: false, t0: 0,
  enter() { const s = Run.s; if (!ltOpen(s)) return false; s.threadDone = true; Bank.save(); this.over = false; this.k = 0; Sfx.play('tlrRip'); Sfx.play('tlrThr', 0.1); RoadEv.begin('thread'); return true; },
  // a hair of light, bent once; open, the lamp and the hanging cloths behind it
  draw(g) {
    const t = UIA.now(), s = Run.s; if (!this.t0 || this.s !== s) { this.s = s; this.t0 = t; } this.k += ((this.over ? 1 : 0) - this.k) * 0.16; const k = this.k, A = clamp((t - this.t0 - 1.2) / 1.6, 0, 1), n = LT_AT.len, gl = 0.72 + 0.28 * Math.sin(t * 1.7); if (A <= 0) return; g.save();
    const X = i => LT_AT.x + i * 0.42 + 1.8 * Math.sin(i * 0.2) + (i > n * 0.6 ? (i - n * 0.6) * 0.3 : 0), C = ['#3a2a70', '#ff8a58', '#1c7a80', '#ffd890', '#5a2a68'];
    for (let i = 0; i < n; i++) {
      const z = Math.sin(Math.PI * (i + 0.5) / n), w = k * 6.4 * z, x = X(i), y = LT_AT.y + i; if (w > 0.6) { for (let j = -Math.round(w); j <= Math.round(w); j++) { g.globalAlpha = A; g.fillStyle = C[((Math.floor((j + 40 + 1.4 * Math.sin(t * 0.9 + i * 0.1)) / 2.6) % 5) + 5) % 5]; g.fillRect(Math.round(x + j), y, 1, 1); } g.globalAlpha = A; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - w - 1), y, 1, 1); g.fillRect(Math.round(x + w + 1), y, 1, 1); g.globalAlpha = A * 0.25; g.fillStyle = '#ffe8c0'; g.fillRect(Math.round(x - w - 3), y, 2, 1); g.fillRect(Math.round(x + w + 2), y, 2, 1); }
      else { g.globalAlpha = A * gl * (0.35 + 0.65 * z); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), y, 1, 1); if (z > 0.7) { g.globalAlpha = A * gl * 0.25; g.fillRect(Math.round(x) + 1, y, 1, 1); } }
    }
    // the end of a red thread, hanging out of the bottom of it
    g.globalAlpha = A * clamp(k * 1.6 + (ltPast() ? 0.6 : 0), 0, 1); g.fillStyle = '#ff4458'; for (let i = 0; i < 9; i++) g.fillRect(Math.round(X(n - 1) + 1.3 * Math.sin(i * 0.6 + t * 2)), LT_AT.y + n + i, 1, 1);
    // (T: with the cursor on it, or by itself after a while)
    const h = Math.max(k, clamp((t - this.t0 - 14) / 2, 0, 0.55), ltPast() ? 0.8 * A : 0); if (h > 0.02) { g.globalAlpha = h; uiText('T', LT_AT.x - 9, LT_AT.y + 20, { color: HY.cream, align: 'center' }); } if (k > 0.5 && ltPast()) { g.globalAlpha = (k - 0.5) * 2; uiText('THE TAILOR', LT_AT.x + 16, LT_AT.y - 6, { color: '#ffb4c0', align: 'right' }); } g.restore(); g.globalAlpha = 1;
  },
};
if (typeof RunUI !== 'undefined') {
  const dm = RunUI.drawMapNew, ke = RunUI.key, ho = RunUI.hover, cl = RunUI.click;
  RunUI.drawMapNew = function (t) { dm.apply(this, arguments); if (ltOpen(Run.s) && !this.travel) Scratch.draw(UI.g); };
  RunUI.key = function (code) { if (code === 'KeyT' && Scratch.on() && UIA.now() - Scratch.t0 > 1.2 && Scratch.enter()) return true; return ke.apply(this, arguments); };
  RunUI.hover = function (x, y) { if (Scratch.on() && UIA.now() - Scratch.t0 > 1.2) { const o = Scratch.near(x, y); if (o && !Scratch.over) Sfx.play('tlrThr', 0, { k: 1.2 }); Scratch.over = o; if (o) { this.offNode = true; return; } } else Scratch.over = false; return ho.apply(this, arguments); };
  RunUI.click = function (x, y, b) { if (b !== 2 && Scratch.on() && UIA.now() - Scratch.t0 > 1.2 && Scratch.near(x, y) && !(App.mouse && Math.abs(App.mouse[0] - x) > 4)) { Scratch.enter(); return; } return cl.apply(this, arguments); };
}

// ---------------------------------------------------------------- once they have been fought (js/secretbosses.js: the record; no stop on the road, they are still behind the scratch)
var SECRET_JOIN = SECRET_JOIN || [];
{ const join = () => {
  SECRET.thread = { kind: 'tailor', acts: [], row: 0, name: 'THE TAILOR', tag: 'TAILOR', col: '#ffb4c0', them: true };
  // their shears, open, with the thread through them
  SEC_DRAW.thread = P => {
    P.line(4, 1, 12, 13, '#141828', 4); P.line(16, 1, 8, 13, '#141828', 4); P.line(4, 1, 12, 13, '#a8b4cc', 2); P.line(16, 1, 8, 13, '#e8eefa', 2); P.line(16, 1, 9, 11, '#ffffff', 1);
    P.disc(6, 16, 3.4, '#141828'); P.disc(14, 16, 3.4, '#141828'); P.disc(6, 16, 2.6, '#4a5470'); P.disc(14, 16, 2.6, '#4a5470'); P.disc(6, 16, 1.2, '#141828'); P.disc(14, 16, 1.2, '#141828'); P.disc(10, 10, 1.4, '#ffd45a'); P.line(1, 8, 8, 6, '#ff4458', 1); P.line(8, 6, 13, 8, '#c01c30', 1); P.line(13, 8, 19, 5, '#ff4458', 1);
  };
};
  if (typeof SECRET === 'undefined') SECRET_JOIN.push(join); else { join(); if (typeof RUN_STOP !== 'undefined') RUN_STOP.sec_thread = { k: SECRET.thread.name, say: '', col: SECRET.thread.col, pic: 'thread', tag: SECRET.thread.tag }; } }
