// node tools/audit.js tools/audit/boon-eligibility.js "" 1
// Exercise the campaign draw wrappers and the actual recipient menus in a disposable profile.
async (S, N) => {
  if (N !== 1 || !window.__errs) throw Error('Run one audit tab');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const swaps = ['tagOut', 'glare'], party = ['mage', 'duelist', 'archer', 'healer'];
  // Leave one card in the ordinary draw so eligibility never depends on a lucky seed.
  const draw = (id, who = null) => Run.draw(who, BOONS[id].tier === 2, Object.keys(BOONS).filter(k => k !== id));
  for (const n of [0, 1, 2, 3, 4]) {
    const s = AU.run({ area: 2, party: party.slice(0, n) }), bench = n > PARTY_MAX;
    for (const id of swaps) {
      const free = anyFree(s, id);
      check(free.length === (bench ? n : 0) && !free.includes('hero'), id + ' recipients with ' + n + ' allies');
    }
    check((draw('freshLegs') === 'freshLegs') === bench, 'Fresh Legs with ' + n + ' allies');
    check((draw('fanFlames', 'hero') === 'fanFlames@hero') === !!n, 'Fan the Flames with ' + n + ' allies');
    check(fuCards(s, false).includes('fanFlames@hero') === !!n, 'Follow-up slot with ' + n + ' allies');
    for (let i = 0; i < 64; i++) {
      const choices = Run.pick(i % 4 === 0).concat(Run.offer(3, !!(i % 2)));
      if (!bench) check(!choices.some(e => BOONS[boonId(e)].bench || swaps.includes(boonId(e))), 'Reserve boon before reserves');
      if (!n) check(!choices.includes('fanFlames@hero'), 'Solo follow-up');
    }
  }
  const s = AU.run({ area: 2, party });
  for (const id of swaps) {
    let taken;
    RunUI.mode = 'reward';
    RunUI.reward = { boons: [id + '@any'], taken: e => { taken = e; } };
    RunUI.rows()[0].act();
    const rows = RunUI.rows();
    check(!rows[0].ok && rows[0].face === 'hero' && rows[RunUI.sel].ok, 'Initial selection for ' + id);
    rows[0].act();
    check(!taken, 'Ash received ' + id);
    rows.find(r => r.face === 'archer').act();
    check(taken === id + '@archer', 'Reserve could not take ' + id);
    s.boons = [taken];
    check(!anyFree(s, id).includes('archer') && !bpCands(s, 'hero').includes(id), 'Duplicate or unusable copy');
    RunUI.reward = { boons: ['blueprint@any'], taken: e => { taken = e; } };
    RunUI.rows()[0].act();
    check(!RunUI.rows()[0].ok, 'Ash could copy ' + id);
    RunUI.rows().find(r => r.face === 'duelist').act();
    RunUI.rows().find(r => r.boon === id + '@duelist').act();
    check(taken === id + '@duelist', 'Companion could not copy ' + id);
    s.boons = party.map(k => id + '@' + k);
    check(!anyFree(s, id).length, 'All companions already have ' + id);
    s.boons = [];
  }
  s.boons = ['tagOut@hero', 'luckyCharm@mage'];
  check(bpCands(s, 'hero').includes('luckyCharm') && bpCands(s, 'mage').includes('tagOut'), 'Existing boons unavailable');
  check(s.boons[0] === 'tagOut@hero', 'Legacy holder changed');
  const ready = ArenaReady.salt.make();
  check(ready.boons.filter(e => boonId(e) === 'glare').length === 2 && !ready.boons.includes('glare@hero'), 'Arena Glare holders');
  return ['Boon eligibility passed for solo through full party, recipients, Blueprint and Arena'];
}
