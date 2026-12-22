'use strict';
// Rematches in the Yard (polish, 2026-12-23). The Yard said "practice against monsters you have met" and had three of them. Now every
// elite and boss you have met is there, the optional ones too, to learn before you meet them on the road again: the party as it is now,
// levels, skills and gear, every ultimate ready, nothing won and nothing lost.
//
// A boss's fight reads the run it is in (its act's rule and place, how strong its act makes it), so a rematch has a run of its own
// while it lasts: no boons, no gold, and `result` already set, which is what keeps it from ever being saved or gone on with. The
// real one, if there is one, is put back as the fight is left.

const YardBoss = {
  on: null, kept: null,
  // the optional bosses: the act they are met in, and their place
  ROAD: [
    { act: 1, name: 'The Dealer', kinds: ['dealer'], field: 'cliff' },
    { act: 2, name: 'The Ink Master', kinds: ['inkmaster'] },
    { act: 3, name: 'Sable', kinds: ['sable'] },
    { act: 4, name: 'Six-Shot', kinds: ['sixshot'] },
    { act: 4, name: 'The Storm Drummer', kinds: ['drummer'], field: 'steppe' },
    { act: 4, name: 'The Outrider', kinds: ['outrider', 'outhorse'] },
    { act: 5, name: 'The Shrouded Man', kinds: ['shroud'], field: 'ridgenight', calm: true },
    { act: 5, name: 'Selka, the Moon Reaper', kinds: ['reaper'], field: 'hillsnight' },
    { act: 6, name: 'The Collector', kinds: ['collector'] },
    { act: 6, name: 'The Saint', kinds: ['saint'], field: 'hillsnight', calm: true },
    { act: 6, name: 'The Two as One', kinds: ['asone'], field: 'hillsnight', calm: true },
    { act: 8, name: 'The Magistrate', kinds: ['magistrate'], field: 'hangcourt' },
  ],
  // every one met, in the order of the road: { enc, act, kind: 'elite' | 'boss', road }
  list() {
    const out = [], top = Math.max(1, ...Town.dests().map(d => d.id)), had = new Set();
    for (let n = 1; n <= 9; n++) {
      if (!ACTS[n]) continue;
      for (const kind of ['elite', 'boss']) for (const enc of actPool({ act: n }, kind)) {
        const k = enc.kinds[0], key = enc.name; if (enc.standIn || !KITS[k] || had.has(key + n)) continue;
        if (n > top || !metKind(k) || (k === 'rival' && n >= top)) continue;          // (he is met in every area: a round of his is here once it is behind you)
        if (kind === 'elite' && enc.kinds.length > 1 && out.some(q => q.act === n && q.enc.kinds[0] === k)) continue;          // (the Ogre with a bird along: the Ogre is enough)
        had.add(key + n); out.push({ enc, act: n, kind });
      }
      for (const enc of this.ROAD) if (enc.act === n && KITS[enc.kinds[0]] && metKind(enc.kinds[0])) out.push({ enc, act: n, kind: 'elite', road: true });
    }
    return out;
  },
  rows() { return this.list().map(q => ({ label: q.enc.name.replace(/^Elite: (the )?/i, '').replace(/^./, c => c.toUpperCase()), rematch: q, act: () => { Sfx.play('ui'); App.backTo = 'town'; this.start(q); } })); },
  start(q) {
    if (!this.on) { this.kept = Run.s; this.story = JSON.stringify(Bank.story); }
    this.on = q; this.busy = true;
    try {
      const seed = (Date.now() % 100000) + 1, gear = wornNowOf('hero'), hp = heroWith(gear).hp, order = partyOf().concat(ROSTER.filter(k => rosterOpen(k) && !partyOf().includes(k)));
      Run.s = { seed, r: makeRng(seed), map: { nodes: {}, edges: {}, rows: 9 }, story: false, at: null, path: [], hp, hpMax: hp, gold: 0, boons: [], fights: 9, n: 5, result: 'practice', practice: true, gear, act: q.act,
        party: order.map(kind => { const g = wornNowOf(kind), h = fighterWith(kind, g).hp; return { kind, hp: h, hpMax: h, gear: g }; }), pack: {}, embers: 0, home: null, seen: {}, elites: 0, before: null };
      const s = Run.s, enc = q.enc, all = (enc.solo ? [] : s.party).map(p => ({ kind: p.kind, hp: p.hp, hpMax: p.hpMax, stats: Run.statsOf(p.kind), od: OD_MAX })), sc = enc.scale;
      const foes = placeEnemies(enc.kinds).map(e => (!sc ? e : Object.assign(e, { hpMax: Math.round(KITS[e.kind].hp * (sc.hp || 1)), stats: { str: Math.round(KITS[e.kind].stats.str * (sc.str || 1)) } }))).map(e => (q.road ? e : lateElite(e, enc, q.kind, s)));
      const def = withParty({ name: enc.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp, hpMax: hp, stats: Run.stats(), od: OD_MAX }], enemies: foes }, all.slice(0, PARTY_MAX), all.slice(PARTY_MAX));
      def.field = enc.field || (q.act > 1 ? actField(s, q.kind) : q.kind === 'boss' ? 'tidecourt' : 'shrine');
      if (ACTS[q.act].rule && !enc.calm) def.rule = ACTS[q.act].rule;
      if (q.enc.kinds[0] === 'collector' && typeof collPicks === 'function') def.cqPicks = collPicks(s);
      def.act = actNo(s); def.area = areaOf(s);
      FIGHTS.rematch = def; App.fight = 'rematch'; App.runKind = null; App.yardKind = q.kind;
      beginFight(Run.dress(def), seed, Run.mods()); App.F.pouch = Object.assign({}, Bank.pouch);          // (its own bottles: what is drunk here isn't gone)
    } finally { this.busy = false; }
  },
  // what was learned stays learned (effects seen, moves tried, lessons); what a fight writes down about the story (the Rival's count,
  // what was said at the nest) goes back as it was: this one didn't happen
  KEEP: /^(near|yardFast|metFx|od|ups|tried|bestRow|taught.*|lesson.*|coach.*|seen.*)$/,
  end() {
    if (!this.on) return; const was = JSON.parse(this.story || '{}'), S = Bank.story, owed = this.owed; this.on = null; this.owed = false;
    for (const k of new Set(Object.keys(S).concat(Object.keys(was)))) if (!this.KEEP.test(k) && JSON.stringify(S[k]) !== JSON.stringify(was[k])) { if (k in was) S[k] = was[k]; else delete S[k]; }
    App.yardKind = null; Run.s = this.kept; this.kept = null; delete FIGHTS.rematch; if (App.fight === 'rematch') App.fight = FIGHT_ORDER[0]; if (owed) Bank.save();
  },
};

{
  // (nothing is written to the save during one: the Nest's fall in it would have opened Kindle for good if the game was closed right then)
  const sv0 = Bank.save; Bank.save = function () { if (YardBoss.on) { YardBoss.owed = true; return; } return sv0.apply(this, arguments); };
  // R starts the same one again; any other fight, the town or the title ends it
  const nf = newFight; newFight = function () { if (YardBoss.on && App.fight === 'rematch') return YardBoss.start(YardBoss.on); YardBoss.end(); return nf.apply(this, arguments); };
  const to = Town.open; Town.open = function () { YardBoss.end(); return to.apply(this, arguments); };
  if (typeof Title !== 'undefined') { const ti = Title.open; Title.open = function () { YardBoss.end(); return ti.apply(this, arguments); }; }
  // (the rows are asked for many times a frame: made again twice a second)
  const rows0 = Town.rows; Town.rows = function () { if (this.mode !== 'yard') return rows0.apply(this, arguments); const Y = YardBoss; if (!Y.L || Y.n !== this.n || App.wall - Y.t > 0.5) { const B = Y.rows(); Y.L = rows0.apply(this, arguments).filter(r => r.fight !== 'shell' || !B.some(q => q.rematch.enc.kinds[0] === 'shellbeast')).concat(B); Y.n = this.n; Y.t = App.wall; } return Y.L; };
}
