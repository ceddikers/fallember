// (audit jobs start with this pasted in by audit.js: the shared set-up) A pretend run at a place in the game, and fights played by the bot.
// AU.run({ act, area, lv, party, bench, boons, gear }): a run with nothing saved. AU.fight(enc, kind, seed, skill): plays one, not drawn.
window.AU = {
  at(kind, LV) { const gain = {}; for (const k of ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit', 'cdmg']) { const g = lvAvgGain(kind, k, LV); if (g) gain[k] = g; } return { lv: LV, xp: 0, gain }; },
  // the best piece of a rarity or below in each slot that fits, in the order GEAR lists them (rar 0: base gear)
  run(o) {
    const act = o.act || 1, area = o.area || 1, no = 3 * (area - 1) + act, LV = o.lv || lvPar(act, area), party = o.party || ['mage'];
    if (area > 1) Object.assign(Bank.story, { cleared1: true, kindle: true }); if (area > 2) Bank.story.cleared2 = true;
    for (const k of ROSTER) Bank.story['met' + k.charAt(0).toUpperCase() + k.slice(1)] = party.includes(k) || !!(o.bench || []).includes(k);
    Bank.lv = {}; for (const k of ['hero', ...ROSTER]) Bank.lv[k] = AU.at(k, k === 'hero' ? LV : Math.max(1, LV - 1));
    Bank.arts = o.arts || {}; applyArts();          // (the skills their level has taught them, equipped as the game would fill them)
    const G = o.gear || {}, base = k => ['weapon', 'armor', 'charm'].map(s => ({ id: 'base_' + k + '_' + s, lv: 0 })), of = k => (G[k] || G.all && base(k).map((b, i) => (G.all[i] && fitsWho(GEAR[G.all[i]], k) ? { id: G.all[i], lv: 0 } : b)) || base(k)).map(p => Object.assign({}, p));
    const hg = of('hero'), hp = fighterWith('hero', hg).hp;
    Run.s = { seed: 1, r: makeRng(1), map: { nodes: {}, edges: {}, rows: 9 }, story: false, at: null, path: [], hp, hpMax: hp, gold: 0, boons: [], fights: 9, n: 5, result: null, gear: hg, act: no, bargainAt: 0,
      party: party.concat(o.bench || []).map(kind => { const g = of(kind), h = fighterWith(kind, g).hp; return { kind, hp: h, hpMax: h, gear: g }; }), pack: {}, embers: 0, home: null, seen: {}, elites: 0, before: null };
    for (const e of o.boons || []) Run.gain(e);
    return Run.s;
  },
  // starts it (the first fight in a new place can open with a scene instead: asked again, it is the fight)
  start(enc, kind) { if (typeof Coach !== 'undefined') Coach.holds = () => false; App.live = false; App.auto = false; const F0 = App.F, cw = Store.canWrite; Store.canWrite = true; try { for (let i = 0; i < 4 && App.F === F0; i++) Run.fight(enc, kind); } finally { Store.canWrite = cw; } App.F.odOn = true; return App.F; },          // (canWrite: with it off a fight uses the old ultimates that cost Focus. The browser's profile is thrown away)
  // one fight from full health: { won, hp (the party's share of health left), foe (the enemies'), t, turns, downs, fired: { boon key: times }, focus }
  fight(enc, kind, seed, skill, o = {}) {
    const s = Run.s; s.seed = seed; s.n = 5; s.hp = s.hpMax; const od = o.od != null ? o.od : seed * 17 % 100; s.od = od; s.party.forEach((p, i) => { p.hp = p.hpMax; p.od = o.od != null ? o.od : (od + 37 * (i + 1)) % 100; });          // (ultimate rings part full, as they are partway through a run)
    AU.start(enc, kind);
    const F = App.F; F.firstTry = null;
    const B = botMake(F, { seed: seed * 31 + 7, skill, auto: true }), fired = {}, dmg = {}, R = { focus: 0 };
    let turns = 0, foeTurns = 0, last = null, big = 0, downs = 0, acts = {};
    while (!F.over && F.t < (o.max || 900)) {
      botStep(B); F.step();
      for (const e of F.events) {
        if (e.type === 'boon') fired[e.key] = (fired[e.key] || 0) + 1;
        if (e.type === 'boonHit' && e.dmg) dmg[e.kind] = (dmg[e.kind] || 0) + e.dmg;
        if (e.type === 'down' || e.type === 'fall') if (e.unit && e.unit.side === 'hero') downs++;
      }
      if (F.act && F.act !== last) { last = F.act; if (last.actor.side === 'hero') { turns++; const m = last.move && last.move.id || (last.move && last.move.name); acts[m] = (acts[m] || 0) + 1; } else foeTurns++; }
      F.events.length = 0;
    }
    const H = F.units.filter(u => u.side === 'hero'), E = F.units.filter(u => u.side === 'enemy'), sh = L => L.reduce((n, u) => n + Math.max(0, u.hp), 0) / Math.max(1, L.reduce((n, u) => n + u.hpMax, 0));
    return { won: F.over === 'won' ? 1 : 0, over: F.over || 'long', hp: sh(H), foe: sh(E), t: F.t, turns, foeTurns, downs: H.filter(u => u.down).length, fired, dmg, acts, F };
  },
  // a fight in one number: health left when won; minus the enemy's health left when lost
  score: r => (r.won ? r.hp : -r.foe),
  // the game's own frames for secs seconds (the page's clock is off), then a picture of the screen: return it from the job
  now: 1000,
  frames(secs) { for (let i = 0; i < secs * 60; i++) { AU.now += 1000 / 60; frame(AU.now); } },
  shot(name, secs = 1, scale = 1) { AU.frames(secs); const c = App.canvas; let d = c; if (scale !== 1) { d = document.createElement('canvas'); d.width = c.width * scale; d.height = c.height * scale; d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); } return { shot: name, png: d.toDataURL('image/jpeg', 0.88) }; },
};
