'use strict';
// Area 4 for the full-run autopilot (tools/autorun.html?area=4&skill=0.6&n=8&tries=8), copied from autorun-area3.js (2026-12-24, plan 71).
// A save that has just cleared area 3 (level 20, all five, Kindle, rare gear at +3) sets out for area 4, and after a lost run goes home to the Forge
// and sets out again from the act it had reached, until the area is cleared or the tries run out. &from=1|2|3: start at that act. &lv=, &gear=base|rare|none.
(() => {
  const Q = new URLSearchParams(location.search);
  if (Q.get('area') !== '4') return;
  const TRIES = +(Q.get('tries') || 8), LV0 = +(Q.get('lv') || 20), KIT = Q.get('gear') || 'rare';
  const ALL = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  const START = { hero: ['ashenBlade', 'bastionCoat', 'frostBead'], mage: ['runeGrimoire', 'windrunner', 'duskCharm'], duelist: ['talonEstoc', 'boarhideCoat', 'tuskToken'],
    archer: ['talonLongbow', 'featherCloak', 'tuskToken'], healer: ['runeLantern', 'boarhideCoat', 'tuskToken'] };
  const give = (who, id, lv) => { const p = { uid: Bank.uid++, id, lv }; Bank.gear.push(p); Bank.wornOf(who)[GEAR[id].slot] = p.uid; };
  const worth = p => { const G = GEAR[p.id], S = gearStat(G, p.lv); return G.rar * 20 + Object.values(S).reduce((a, b) => a + b, 0) * 0.1; };

  // the Forge between runs: for each of them, the best piece that can be paid for if it beats what they wear; then temper
  function forge() {
    const made = [];
    for (const who of ALL) for (const slot of ['weapon', 'armor', 'charm']) {
      const on = Bank.piece(Bank.wornOf(who)[slot]), have = on ? GEAR[on.id].rar : 0;
      const can = Object.keys(GEAR).filter(id => { const G = GEAR[id]; return G.slot === slot && !G.relic && !G.base && G.needs && G.rar > have && Bank.knows(id) && (slot === 'weapon' ? (G.who || 'hero') === who : !G.who || G.who === who) && !Forge.short(G.needs, G.embers); })
        .sort((a, b) => GEAR[b].rar - GEAR[a].rar);
      if (!can.length) continue;
      const uid = Bank.uid; if (Forge.craft(can[0])) continue;
      Bank.who = who; Forge.wear(slot, uid); made.push(can[0]);
    }
    for (const slot of ['weapon', 'armor', 'charm']) for (const who of ALL) { const p = Bank.piece(Bank.wornOf(who)[slot]); for (let i = 0; i < 5 && p && !Forge.temper(p.uid); i++) made.push('+'); }
    Bank.who = 'hero';
    return made;
  }

  window.AUTORUN_CAMP = {
    n: 0, done: false, last: null,
    start(seed) {
      if (!this.n) {
        const B = Bank.story;
        Object.assign(B, { intro: true, metMage: true, metDuelist: true, metArcher: true, metHealer: true, cleared1: true, reach1: 3, cleared2: true, reach2: 3, cleared3: true, reach3: 3, reach4: +(Q.get('from') || 1), areaView4: true, kindle: true, nestWon: true, gateFive: true, ashFirst: true, nestGround: true, fiveBack: true, gateTop: true, areaView3: true, beatShell: true, rival1: 'won', rival2Met: true, bearerSword: true, metStranger: true,
          campNight: true, campFirst: true, campActNight: true, lessons86: true, metFx: { all: true } });
        if (typeof COACH !== 'undefined') for (const id in COACH) B['taught.' + id] = true;
        Bank.runs = 6; Bank.wins = 1;
        for (const k of ALL) { const R = Levels.own(k); R.lv = LV0; R.xp = 0; for (const s of ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit']) { const g = lvAvgGain(k, s, LV0); if (g) R.gain[s] = g; } if (KIT !== 'none') START[k].forEach(id => give(k, id, KIT === 'rare' ? 3 : 0)); }
        // what a player has left over from area 1: some of each material, and embers
        if (KIT !== 'none') { for (const id in ITEMS) { const I = ITEMS[id]; if (I.from && ['tusker', 'duskwing', 'golem', 'shellbeast', 'fogfang'].includes(I.from)) Bank.items[id] = I.rar === 1 ? 6 : I.rar === 2 ? 2 : 0; } Bank.embers = 200; }
        // (plan 51) &nob=1: area 2 cleared before, starting from act &from=2; every time he is called is noted
        if (Q.get('nob')) { const c = nobCall, L = (window.NOBCALLS = []); nobCall = function (s, way) { const r = c(s, way); L.push([way, s.act, s.n, r]); return r; }; }
        applyArts();
      } else this.made = forge();
      this.n++; App.area = 4; App.pickAct = null; Bank.who = 'hero'; App.seed = seed + this.n * 7919;
      Run.start(App.seed); this.from = Run.s.act;
      // (plan 72) &road=juggler: every stop of the act's fourth row is that one
      if (Q.get('road')) for (const n of Object.values(Run.s.map.nodes || {})) if (n.row === +(Q.get('row') || 4)) { n.type = 'event'; n.road = true; n.event = Q.get('road'); }
    },
    // a run is over: note it; true = play on
    again(R, why) {
      const s = Run.s;
      if (this.last === s) return !this.done;
      this.last = s;
      const F = R.fights[R.fights.length - 1];
      if (window.NOBCALLS) { R.nobCalls = NOBCALLS.slice(); R.nobMet = Bank.story.nobody; R.fits = Bank.story.fits; }
      (R.runs = R.runs || []).push({ from: this.from - 9, to: s.act - 9, n: s.n, why: why || s.result, foe: s.result === 'won' ? '' : F && F.name, left: F && F.foe, lv: Levels.level('hero'), boons: (s.boons || []).length, keeps: (s.boons || []).filter(b => typeof KEEP_OF !== 'undefined' && Object.values(KEEP_OF).includes(b)).length, gold: s.gold,
        gear: ALL.map(k => wornNowOf(k).map(p => p.id + '+' + p.lv).join(',')), made: this.made, kindle: !!Bank.story.kindle, lore: ((Bank.lore || {}).archer || []).slice(), pouch: Object.assign({}, Bank.pouch), fights: R.fights.length, embers: Bank.embers, items: Object.assign({}, Bank.items), prints: Object.keys(Bank.prints) });
      if (why || s.result === 'won' || this.n >= TRIES) this.done = true;
      return !this.done;
    },
  };
})();
