'use strict';
// Summarize drop bonuses in a single line below Victory. The glossary has the rules.
const GoodLoot = {
  F: null, L: [],
  // what this fight earned (runs only: nothing drops in a lesson or in the Yard)
  earned(F) {
    if (!Run.s || !App.runKind || App.runKind === 'lesson' || Run.s.duel || F.qsAwayEnd || F.nobFake || (typeof YardBoss !== 'undefined' && YardBoss.on)) return [];
    const E = F.units.filter(u => u.side === 'enemy' && u.kind && (DROPS_OF[u.kind] || []).length); if (!E.length) return [];
    const L = [];
    if (F.stats && !F.stats.taken) L.push('No damage taken: double drops');
    if (E.some(u => u.fellBroken)) L.push('Broken enemy: double rare drop chance');
    if (E.some(u => u.countered)) L.push('Counter: higher rare drop chance');
    return L;
  },
  get(F) {
    if (this.F !== F) {
      this.F = F;
      this.L = this.earned(F);
      if (this.L.length && Bank.story) Bank.story.goodloot = true;
    }
    return this.L;
  },
  draw(F, age, y) {
    const L = this.get(F);
    if (L.length && age >= 0.25) uiText(L.join('   ·   '), AW / 2, y + 6, { color: HY.cream, edge: 'line', align: 'center' });
  },
};
// (in the Glossary once the first one is earned)
{ const at = GLOSSARY.findIndex(e => e.id === 'pack'), e = { id: 'goodloot', name: 'Better drops', when: () => typeof Bank !== 'undefined' && Bank.story && Bank.story.goodloot, short: 'Ways to get more drops from enemies.',
  full: 'Three things raise enemy drops. If nobody loses HP in a fight, every enemy drops twice. Defeating a broken enemy doubles its chance to drop rare materials. Each counter against an enemy also raises that chance slightly.' }; if (at >= 0) { GLOSSARY.splice(at + 1, 0, e); GLOSS.goodloot = e; } }
