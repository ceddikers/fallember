'use strict';
// (plan 62 step 11, plan 63 step 7) The review page's list: every move of every fighter, as a clip for tools/compare.html,
// the game before plans 62 and 63 (?kit=61) against now. Writes tools/review62-list.js (compare.html adds it under
// "Every move: ..."). Run it again when moves are added:  node tools/mkreview62.js
// Loads the game's data the way tools/check.js does (no page needed).
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math };
vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'foetells'])
  vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
const { KITS, MOVES } = ctx;
const PARTY = ['hero', 'duelist', 'archer', 'healer', 'mage'];
const WHO = { hero: 'Ash', duelist: 'Simon', archer: 'Tess', healer: 'Celestia', mage: 'Sophie' };
const SOLO = 'fight=golem&tough=20&', PAIR = 'fight=golem&bonds=1&heat=10&tough=20&with=';
const span = m => { const hs = (m.blows || []).map(b => b.at), last = hs.length ? Math.max(...hs) : Math.max(0, ...(m.lead || []).map(k => k[0])); return last + (m.end || 1); };
const r1 = x => Math.round(x * 10) / 10;
const movesOf = (k, K) => {
  const L = [K.basic, ...(K.skills || []), K.ult, K.brace, ...[].concat(K.moves || [])];
  if (PARTY.includes(k)) for (const id in MOVES) if (MOVES[id].who === k) L.push(id);
  return [...new Set(L.filter(id => typeof id === 'string' && MOVES[id]))];
};
const groups = [];
for (const k of PARTY) {
  const K = KITS[k], clips = [];
  for (const id of movesOf(k, K)) {
    const m = MOVES[id], name = WHO[k] + ': ' + (m.name || id);
    if (m.pair && m.pair.who && !m.pair.foe) clips.push([name + ' (with ' + (WHO[m.pair.who] || m.pair.who) + ')', PAIR + m.pair.who + '&first=' + k + '&move=' + id, 0.2, r1(Math.min(30, span(m) + 3)), { kit: '61' }]);
    else if (k === 'hero') clips.push([name, SOLO + 'move=' + id, 0.2, r1(Math.min(16, span(m) + 3.5)), { kit: '61' }]);
    else clips.push([name, SOLO + 'with=' + k + '&mfirst=1&mmove=' + id, 0.2, r1(Math.min(16, span(m) + 3.5)), { kit: '61' }]);
  }
  groups.push(['Every move: ' + WHO[k], clips]);
}
for (const k in KITS) {
  const K = KITS[k];
  if (PARTY.includes(k) || /Old$/.test(k) || k === 'puppet' || k === 'post' || K.passive) continue;
  const clips = [];
  for (const id of movesOf(k, K)) {
    const m = MOVES[id]; if (!m.blows || !m.blows.length) continue;
    clips.push([(K.name || k) + ': ' + (m.name || id), 'foes=' + k + '&wait=all&emove=' + id, 0.2, r1(Math.min(14, Math.max(3, span(m) + 0.6))), { kit: '61' }]);
  }
  if (clips.length) groups.push(['Every move: ' + (K.name || k), clips]);
}
// the pair moves (each its own page of code, not loaded here): the whole move, as the clips above film it
const PAIRS = [['Firestorm (Ash + Sophie)', 'mage&first=hero&move=firestorm', 25.3], ['Crossfire (Ash + Simon)', 'duelist&first=hero&move=crossfire', 25.6],
  ['Sunfall (Ash + Tess)', 'archer&first=hero&move=sunfall', 26.4], ['Dawnbreak (Ash + Celestia)', 'healer&first=hero&move=dawnbreak', 26.0],
  ['Rime Spiral (Sophie + Simon)', 'mage,duelist&mfirst=1&mmove=rimeSpiral', 26.1], ['Thunderline (Sophie + Tess)', 'mage,archer&mfirst=1&mmove=thunderline', 19.7],
  ['Tide Hymn (Sophie + Celestia)', 'mage,healer&mfirst=1&mmove=tideHymn', 22.4], ['Arrowstep (Simon + Tess)', 'duelist,archer&mfirst=1&mmove=arrowstep', 23.9],
  ['Great Bell (Simon + Celestia)', 'duelist,healer&mfirst=1&mmove=greatBell', 21.3], ['Night Hunt (Tess + Celestia)', 'archer,healer&mfirst=1&mmove=nightHunt', 27.1]];
groups.splice(5, 0, ['Every move: pair moves', PAIRS.map(([n, q, to]) => ['Pair: ' + n, PAIR + q, 0.2, to, { kit: '61' }])]);
// two fighters with one name (a lit and an unlit one, a secret boss's forms): the kit's own name after it
{ const seen = {}; for (const g of groups) seen[g[0]] = (seen[g[0]] || 0) + 1;
  for (const g of groups) if (seen[g[0]] > 1 || /\?\?\?/.test(g[0])) { const k = g[1][0][1].match(/foes=([^&]+)/)[1]; g[0] = g[0].replace(/\?\?\?/, 'Secret boss') + ' (' + k + ')'; } }
const n = groups.reduce((s, g) => s + g[1].length, 0);
fs.writeFileSync(path.join(__dirname, 'review62-list.js'), "'use strict';\n// Made by node tools/mkreview62.js: every move of every fighter, the game before plans 62 and 63 against now (" + n + ' clips).\nconst REVIEW62 = ' + JSON.stringify(groups, null, 0).replace(/\],\[/g, '],\n[') + ';\n');
console.log(groups.length + ' fighters, ' + n + ' clips');
