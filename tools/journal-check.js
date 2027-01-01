// Plan 107: does every effect in the Glossary have a home, and does the enemy glossary hold everyone and fit?
//   node tools/still/nlab.js tools/journal-check.js        (tools/still/README.md)
// Says which effects are in no tab and on no enemy's page (they need a row in JOURNAL, js/journal.js), rows that name something that is not
// there, enemies of an act that are missing, areas with more cards than fit, and names and effects too long for a page.
LAB.ready();
{
  const bad = [], M = Bank.story.metFx, S = Bank.seen, RA = Town.reachedActs; Bank.seen = {}; for (const k in KITS) Bank.seen[k] = { met: 1 };
  Bank.story.metFx = {}; for (const e of GLOSSARY) if (e.id) Bank.story.metFx[e.id] = true; Town.reachedActs = () => Object.keys(ACTS).map(id => ({ id: +id }));
  const count = {}; for (const e of GLOSSARY) if (e.id) count[e.id] = (count[e.id] || 0) + 1;
  for (const id in count) if (count[id] > 1) bad.push('listed twice: ' + id);
  for (const e of GLOSSARY) if (e.id && !e.lesson && !e.tab && !Journal.of[e.id]) bad.push('no home: ' + e.id + ' (' + e.name + ')');
  for (const e of GLOSSARY) if (e.tab && !GLOSS_TABS.includes(e.tab)) bad.push('unknown tab: ' + e.id + ' ' + e.tab);
  for (const [act, ks, fx] of JOURNAL) { for (const k of ks.split(' ')) if (!KITS[k]) bad.push('no such enemy: ' + k); for (const id of fx.split(' ')) if (!GLOSS[id]) bad.push('no such effect: ' + id); if (act !== 99 && act % 1 === 0 && !ACTS[act]) bad.push('no such act: ' + act + ' ' + ks); }
  for (const r of JOURNAL_REST) for (const id of r[2].split(' ')) if (!GLOSS[id]) bad.push('no such effect: ' + id);
  const P = Journal.all(), kinds = P.flatMap(p => p.kinds); let pages = 0;
  for (const k of new Set(kinds)) if (kinds.filter(q => q === k).length > 1) bad.push('on two pages: ' + k);
  for (const n of Object.keys(ACTS).map(Number)) for (const k of destKinds(n)) if (!kinds.includes(k) && k !== 'golem' && foeKept(k)) bad.push('missing: ' + k + ', act ' + n);
  for (const p of P) {
    if (uiTextW(p.name.toUpperCase(), { font: 'M', n: 1, track: 2 }) > Journal.RW) bad.push('name too long: ' + p.name);
    const L = Journal.pages(p); pages += L.length; if (L.reduce((n, q) => n + (q.fx ? q.fx.length : 0), 0) !== p.fx.length) bad.push('effects lost: ' + p.id);
    for (const q of L) if (q.fx) { const r = q.fx[q.fx.length - 1], end = r.y + r.h - 11; if (end > Journal.END + 2) bad.push('does not fit: ' + p.id + ' ' + r.id + ' ends at ' + end); }
    if (!ART[KITS[p.id].art]) bad.push('no picture: ' + p.id); for (const a in p.where) if (!JOURNAL_PLACES[Journal.picOf(p, +a)]) bad.push('no place: ' + p.id + ' ' + a);
  }
  for (const q of Journal.areas()) {
    Journal.area = q.a;
    for (const g of q.G) { Journal.cur = g.L[0]; const C = Journal.cards()[0].C; if (C.length !== g.L.length) bad.push('cards lost in ' + q.a + ', ' + g.T[1]); for (const c of C) if (c.x < Journal.CX || c.x + c.w + Journal.SL > Journal.CR + 1 || c.y < Journal.CY || c.y + c.h > Journal.CB + 1) bad.push('off the screen: ' + c.p.id + ' ' + c.x + ',' + c.y); }
    { Journal.cur = q.L[0]; const t = Journal.kinds().pop(); if (t.x + t.w > Journal.CR) bad.push('types too wide in ' + q.a); }
    LAB.log(Journal.areaName(q.a) + ': ' + q.G.map(g => g.T[1] + ' ' + g.L.length).join(', '));
  }
  Bank.story.metFx = M; Bank.seen = S; Town.reachedActs = RA;
  for (const b of bad) LAB.log('WRONG  ' + b);
  LAB.log(P.length + ' enemies, ' + pages + ' pages, ' + P.reduce((n, p) => n + p.fx.length, 0) + ' effects, ' + bad.length + ' wrong');
}
