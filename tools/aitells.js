'use strict';
// Finds the patterns that make text read as machine-written (docs/plan/14-writing-style.md, section 12) in every
// line of player text: node tools/aitells.js [--all] [pattern-id]
// It reads text:, say:, sub:, gain:, full:, hint:, label: and cost: strings in js/. A hit is a line to look at, not
// a line that is wrong.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'js');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js') && !/vfxgen|animgen|hero2/.test(f)) files.push(p); } })(DIR);
const RX = /\b(text|say|sub|gain|full|hint|label|cost)\s*:\s*(['"`])((?:\\.|(?!\2)[^\\])*)\2/g;
const lines = [];
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(RX)) {
    const s = m[3].replace(/\\(['"])/g, "$1");
    if (s.length < 12 || !/[a-z]/.test(s) || /^[a-z]+[A-Z]/.test(s)) continue;
    lines.push({ f: path.relative(path.join(__dirname, '..'), f).split(path.sep).join('/'), ln: src.slice(0, m.index).split('\n').length, kind: m[1], s });
  }
}
const W = '(?:[A-Za-z\'-]+ ?){1,4}';
const P = [
  ['dash', 'long dash', /[—–]| - /],
  ['semi', 'semicolon in prose', /;/],
  ['notbut', '"not X, but Y" / "it\'s not X, it\'s Y"', new RegExp("\bnot (?:just |only |a |an |the )?" + W + "[,.] (?:but|it'?s|it is|they'?re)\b", 'i')],
  ['purple', 'fancy fantasy words', /\b(testament|tapestry|whisper(?:s|ed|ing)?|embrace[sd]?|shattered|ancient|forgotten|realm|destiny|fate|echo(?:es|ed|ing)?|weight of|hums?|humming|linger(?:s|ed|ing)?|resonat\w+|ethereal|beacon|unspoken|palpable|solace|tendrils?|cascade|symphony|dance of|journey)\b/i],
  ['soft', 'feeling-telling adverbs', /\b(quietly|softly|gently|slowly|somehow|for once|finally|simply|truly|deeply|a little too)\b/i],
  ['three', 'list of three (X, Y and Z)', /\b\w+, \w+(?: \w+)?,? and \w+\b/],
  ['frag', 'clipped fragment chain (Short. Short. Short.)', /(?:^|[.!?] )(?:[A-Z][a-z']*(?: [a-z']+){0,2}\. ){2,}[A-Z]/],
  ['asif', 'simile in narration (like a / as if)', /\b(as if|as though|like a|like an)\b/i],
  ['wry', 'wry closing twist', /\b(still|anyway|somehow|of course|again|though)\.$/i],
  ['lesson', 'stating the lesson', /\b(sometimes the|the real|what matters|that's what|it was never about|maybe that's)\b/i],
];
const want = process.argv.slice(2).filter(a => !a.startsWith('--'))[0], all = process.argv.includes('--all');
const tally = {};
for (const [id, name, rx] of P) {
  const hits = lines.filter(l => rx.test(l.s) && !(id === 'three' && /^(STR|DEF|MAG|RES|SPD|CRIT)/.test(l.s)));
  tally[id] = hits.length;
  if (want && want !== id) continue;
  console.log(`\n== ${id}: ${name} (${hits.length})`);
  for (const h of hits.slice(0, all || want ? 1e9 : 6)) console.log(`  ${h.f}:${h.ln}  [${h.kind}]  ${h.s.slice(0, 140)}`);
}
console.log('\nlines read:', lines.length, ' ·  hits:', JSON.stringify(tally));
