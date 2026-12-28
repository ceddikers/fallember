'use strict';
// THE FLAT BIT, on the road (docs/plan/81-area-6-enemies.md section 8; 2026-12-28). Halfway up the last dune there's a bit of flat sand, and his sister's got there first.
// It's on every road of area 6's third act until they've fought it out once, under its own icon from the start; after that it's one stop on the map. Walking past is free.
//   FIRST TO THREE      the spar (js/foes/lastspar*.js). He's on his own; everybody else sits down and watches. Nobody loses any health.
//   KEEP WALKING        free.
// Win or lose, he keeps the spinny one: it goes on the end of Three Cuts (js/foes/lastspar-hooks.js).
// Bank.story.flatbit = { how, won, lost, left }: his wins, and hers.

const FLB_ACT = 18, flbPast = () => a5Past('flatbit'), flbDone = () => !!(flbPast().won || flbPast().lost);
{
  const S = (text, mood, friends) => ({ name: 'HIS SISTER', mood: mood || 'happy', text, friends }), F = (who, mood, text, o) => Object.assign({ who, mood, text }, o || {});
  const his = () => flbPast().how === 'won', first = () => (flbPast().won || 0) + (flbPast().lost || 0) < 2;
  const won = {
    fx: s => {
      const F1 = App.F, w = F1 && F1.osp && F1.osp.win === 's' ? 'lost' : 'won', R = RunUI.reward; a5Keep('flatbit', w); const g = w === 'won' ? { heartstone: first() ? 2 : 1 } : null; if (g) Run.stow(g, 0);
      s.flbGot = (first() ? 'Three Cuts ends with the Spinny One now' : '') + (g ? (first() ? '  ·  ' : '') + `+${g.heartstone} Heartstone${g.heartstone > 1 ? 's' : ''}` : ''); if (R) { R.title = w === 'won' ? 'THREE CLEAN CUTS' : 'SHE GOT THREE'; if (g) R.drops = (R.drops || []).concat(itemList(g)); }
    },
    get after() {
      if (his()) return first() ? [S('Do it again.'), F('hero', 'neutral', 'No.'), S("Do it on the next thing that tries to eat us, then."), F('hero', 'happy', 'All right.')] : [S('Best of five?'), F('hero', 'neutral', "You're lying down."), S("I'm resting. It's different.")];
      return first() ? [{ say: 'She stands behind him and moves his arms. Turn, turn, cut. The third time, he does it by himself.' }, S("You'll forget it.", 'neutral'), F('hero', 'neutral', "I won't.")] : [S("I'm not even tired."), F('hero', 'neutral', "You're lying down."), S('I can win from here.')];
    },
    gain: s => s.flbGot || 'Nothing gained, nothing lost',
  };
  ROAD_EVENTS.flatbit = {
    title: 'THE FLAT BIT', act: FLB_ACT, when: () => false,          // (it's put on the map by hand, below: never drawn at an ordinary stop)
    get talk() {
      if (flbDone()) return [{ say: "She's there before any of you again, in the middle of the flat bit, bouncing on her toes." }, S('Hurry up!'), F('hero', 'neutral', "You've got shorter legs. How do you do that?"), S('I run.')];
      return [{ say: "Halfway up, there's a flat bit. {Sis} got there first. She's bouncing on her toes." }, S("It's flat here."), F('hero', 'neutral', "It's sand."), S("It's flat sand. Come on. One more, before the top.", 'happy', { hero: 'look' }), F('archer', 'grin', 'Go on. My legs could do with it.', { friends: { mage: 'look', duelist: 'look' } })];
    },
    choices: [
      { get label() { return flbDone() ? 'First to three, again' : 'First to three'; }, go: 'fight', get sub() { return `${KITS.hero.name} on his own  ·  nobody loses any health`; }, get after() { return flbDone() ? [F('hero', 'neutral', 'Same rules?'), S("I'm not learning new ones.")] : [F('hero', 'half', "You'll tell everybody if I don't."), S("I'll tell everybody anyway."), { say: 'The others sit down in the long grass.' }]; }, fight: { name: 'The Last Spar', kinds: ['lastsis'], kind: 'elite', field: 'flatbit', solo: true }, won, lost: won },
      { label: 'Keep walking', go: 'leave', sub: 'Nothing gained, nothing lost', fx: () => { if (!flbDone()) a5Keep('flatbit', 'left'); }, get after() { return flbDone() ? [F('hero', 'neutral', 'Not today.'), S('Suit yourself. I win.')] : [F('hero', 'neutral', 'On the way back down.'), S('Promise?', 'worried'), F('hero', 'neutral', 'Yes.')]; }, gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[FLB_ACT] = DEST_EXTRA[FLB_ACT] || []).push('lastsis');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.flatbit = ['heartstone']; ROAD_BOSS.flatbit = true; }
  A5_AFTER_AT.flatbit = 'flatbit';
}
// ---------------------------------------------------------------- on the map: two rings of flames on a flat bit of sand, two swords crossed over them, and the sun just coming over
a5Secret('flatbit', { kind: 'lastsis', acts: [FLB_ACT], row: 3, name: 'HIS SISTER', tag: 'THE FLAT BIT', col: '#ffb878', her: true, say: '{hsis} has her own stop on the map from your next run on.' }, P => {
  P.box(0, 3, 26, 9, '#5a86c8'); P.box(0, 3, 26, 3, '#3c5ca4'); P.disc(20, 8, 4, '#ffe08c'); P.disc(20, 8, 2.6, '#fffbe0'); P.box(0, 11, 26, 9, '#d8a86c'); P.box(0, 11, 26, 1, '#5c8c58'); P.box(0, 12, 26, 1, '#f0cc90'); P.box(0, 18, 26, 2, '#a8784c');
  for (const [x, y, a, b] of [[2, 15, '#ff8c30', '#fff0c0'], [6, 17, '#ff8c30', '#fff0c0'], [9, 14, '#ff8c30', '#fff0c0'], [16, 14, '#e8487c', '#ffe8c8'], [19, 17, '#e8487c', '#ffe8c8'], [23, 15, '#e8487c', '#ffe8c8']]) { P.box(x, y - 1, 2, 3, a); P.px(x, y - 2, a); P.px(x, y + 1, b); P.px(x + 1, y, b); }
  P.line(5, 2, 17, 15, '#1c1024', 3); P.line(20, 2, 8, 15, '#1c1024', 3); P.line(5, 2, 17, 15, '#d4d8ec', 1.6); P.line(20, 2, 8, 15, '#ff9a4c', 1.6); P.line(5, 1, 16, 13, '#ffffff', 0.8); P.line(19, 2, 9, 13, '#ffe0a0', 0.8); P.line(14, 15, 19, 12, '#8a5cc8', 1.6); P.line(6, 12, 11, 15, '#a82c2c', 1.6); P.line(17, 15, 19, 17, '#5a3592', 1.8); P.line(8, 15, 6, 17, '#3a2018', 1.8);
});
{
  // until it's been fought: every road goes through it. One row of the map where whatever's plain (a fight, a talk, an unknown) is her; shops, camps and elites stay as they are
  const am = actMap; actMap = function (s) {
    const M = am(s); if (!s || s.act !== FLB_ACT || M.set || flbDone() || (s.roadMet || []).includes('flatbit') || !RE.all5(s)) return M; const N = Object.values(M.nodes), last = mapRows(M) - 2, ok = n => ['fight', 'event', 'unknown'].includes(n.type) && !n.event && !n.secret; let best = null;
    for (let r = 2; r < last; r++) { const L = N.filter(n => n.row === r), k = L.filter(ok).length; if (!k) continue; const p = k / L.length * 10 - Math.abs(r - (last / 2 + 1)); if (!best || p > best.p) best = { p, L: L.filter(ok) }; }
    if (best) { for (const n of best.L) { n.type = 'event'; n.road = true; n.event = 'flatbit'; n.secret = true; delete n.was; } (M.secrets = M.secrets || []).push('flatbit'); } return M;
  };
  const lk = secLook; secLook = function (n, type) { return type === 'event' && n && n.event === 'flatbit' ? 'sec_flatbit' : lk.apply(this, arguments); };
  // the others, once she's been met at one: that row's done with, and they go back to being a talk like any other
  const rc = secRecord; secRecord = function (id) { if (id !== 'flatbit') return rc.apply(this, arguments); const P = flbPast(), x = k => (k === 1 ? 'once' : k === 2 ? 'twice' : k + ' times'), w = P.won || 0, l = P.lost || 0; return w && l ? `You won ${x(w)} and she won ${x(l)}.` : w ? `You won ${x(w)}.` : l ? `She won ${x(l)}.` : ''; };
}
