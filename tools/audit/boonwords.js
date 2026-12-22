// Every boon as it stands once everything has loaded: its tier, who it's for, its words at each level and what its mods come to there.
async (S, N, A) => {
  const L = [];
  for (const id of Object.keys(BOONS)) { const B = BOONS[id], max = B.gone ? 1 : boonMax(id);
    const at = [];
    for (let n = 1; n <= max; n++) { const m = {}; for (let i = 0; i < n; i++) for (const k in B.mod || {}) modAdd(m, k, B.mod[k]); at.push(boonTextAt(id, n) + '  ' + JSON.stringify(m)); }
    L.push([id, B.name, 't' + (B.tier || 1), B.gone ? 'GONE' : '', B.party ? 'party' : '', B.any ? 'any' : '', B.for || '', B.sig ? 'sig' : '', B.pair ? 'pair' : '', B.keep ? 'keep' : '', B.sable || B.own ? 'own' : '', B.area || '', BOON_ICONS[id] ? '' : 'NOICON', B.stat || B.all ? JSON.stringify(B.stat || B.all) : '', B.run ? 'run' + JSON.stringify(B.run) : ''].filter(Boolean).join(' ') + ' | ' + at.join(' || ')); }
  return L;
}
