// Builds js/vfxgen-refs.js: the catalogue of references the VFX generator draws on (plan 33).
//   node tools/vfxrefs.js
// It reads:
//   - every effect kind in the game (FX_KINDS entries in js/**/*.js), with the comment above it;
//   - the sprite library's reference sheets (sprite-library/vfx/sheets, its boss sheets) and their notes in vfx/README.md;
//   - the sprite library's effect code (vfx/code/*.js), function by function;
//   - the reference pictures in docs/look (folders named for what they show).
// Each entry gets tags: the generator parts it is like (vgArc, vgRing ...), its element, and whose it is, so
// VfxGen.refsFor() can say "for this recipe, look at these" and a beat can reuse an existing kind by name.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), LIB = path.resolve(ROOT, '..', '..', 'sprite-library');

// words in a name or a note -> tags
const WORDS = [
  [/slash|crescent|cut|swing|arc\b|sweep|cleave|scar/i, 'vgArc'], [/needle|thrust|lunge|pierce|stab|fleche/i, 'vgNeedle'],
  [/star|flare|impact|flash|hit\b/i, 'vgStar'], [/shard|chip|spark|debris|bits|grit|ember|feather|leaf|petal|note|bubble|mote|snow/i, 'vgBits'],
  [/ring|wave|shock|ripple|toll|pulse|halo/i, 'vgRing'], [/crack|seam|fissure|split|groove/i, 'vgCrack'],
  [/shaft|pillar|column|geyser|beam of light|sun ?ray/i, 'vgShaft'], [/lightning|bolt|thunder|spark chain|zap|shock/i, 'vgBolt'],
  [/spiral|tornado|whirl|vortex|helix|cyclone|twister|vine/i, 'vgSpiral'], [/rune|sigil|glyph|circle|crest|seal/i, 'vgSigil'],
  [/gather|wisp|charge|pull in|draw in/i, 'vgWisp'], [/bloom|crystal|spike|icicle|petals|flower|thorn/i, 'vgBloom'],
  [/beam|streak|lance|ray|laser/i, 'vgBeam'], [/arrow|orb|bolt\b|shot|comet|projectile|throw|bottle|lark/i, 'vgShot'],
  [/shatter|glass|break|plate|shell/i, 'vgShatter'], [/skate|rink|ice floor|glide/i, 'vgSkate'],
  [/aura|buff|ward|bless|regen|haste|protect|shield/i, 'vgAura'], [/afterimage|ghost|blink|dash|trail/i, 'vgDash'],
  [/dark|dusk|night|shadow|void|dim/i, 'vgDusk'], [/speed line|lines/i, 'vgLines'], [/lantern|lamp|candle/i, 'vgLantern'],
  [/fire|flame|ember|blaze|burn|pyre|heat|scorch|ash/i, 'fire'], [/frost|ice|snow|rime|freeze|frozen|hail|cold/i, 'frost'],
  [/storm|lightning|thunder|spark/i, 'storm'], [/water|tide|wave|rain|mist|bubble|drown/i, 'water'],
  [/earth|stone|rock|dust|mud|grit|quarry|boulder|sand/i, 'earth'], [/wind|gust|gale|air|breeze/i, 'wind'],
  [/bell|chime|song|note|toll|hymn|lantern/i, 'lantern'], [/leaf|feather|vine|thorn|briar|seed|wood/i, 'leaf'],
  [/poison|venom|bile|toxic/i, 'thorn'], [/gold|golden/i, 'gold'], [/violet|steel|blade|sword/i, 'steel'],
];
const WHO = [[/plus[\\/]hero|skillfx|hero/i, 'hero'], [/mage|magefx/i, 'mage'], [/duel/i, 'duelist'], [/archer|pairarcher|lore/i, 'archer'], [/healer|pairhealer|chime/i, 'healer']];
const tagsOf = (text, file) => {
  const T = new Set();
  for (const [re, tg] of WORDS) if (re.test(text)) T.add(tg);
  for (const [re, tg] of WHO) if (re.test(file)) T.add(tg);
  if (/foes[\\/]|monsters|golem|tusker|wyvern|shellbeast|stranger|duskwing/i.test(file)) T.add('foe');
  if (/pair/i.test(file)) T.add('pair');
  return [...T];
};
const walk = (d, ok) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(d, f.name), ok) : ok(f.name) ? [path.join(d, f.name)] : []) : [];
const rel = f => path.relative(ROOT, f).replace(/\\/g, '/');
const refs = [];

// 1. the game's own effect kinds
for (const f of walk(path.join(ROOT, 'js'), n => n.endsWith('.js') && !n.startsWith('vfxgen'))) {
  const L = fs.readFileSync(f, 'utf8').split('\n');
  let inKinds = false;
  L.forEach((line, i) => {
    if (/Object\.assign\(FX_KINDS|const FX_KINDS = \{/.test(line)) inKinds = true;
    let m = line.match(/^FX_KINDS\.(\w+)\s*=/) || (inKinds ? line.match(/^\s{2,4}(\w+)\s*\(q, e\b|^\s{2,4}(\w+):\s*(?:function\s*)?\(q, e\b/) : null);
    if (!m) return;
    const id = m[1] || m[2];
    const note = [];
    for (let j = i - 1; j >= 0 && j > i - 8 && /^\s*\/\//.test(L[j]); j--) note.unshift(L[j].replace(/^\s*\/\/\s?/, ''));
    const text = (id + ' ' + note.join(' ')).replace(/\s+/g, ' ');
    refs.push({ id, kind: 'fx', file: rel(f), line: i + 1, tags: tagsOf(text, f), note: note.join(' ').slice(0, 220) });
  });
}
// 2. the sprite library's sheets, with their notes from vfx/README.md
const readme = fs.existsSync(path.join(LIB, 'vfx', 'README.md')) ? fs.readFileSync(path.join(LIB, 'vfx', 'README.md'), 'utf8') : '';
for (const f of walk(path.join(LIB, 'vfx', 'sheets'), n => n.endsWith('.png'))) {
  const name = path.basename(f), row = readme.split('\n').find(l => l.includes('`' + name + '`')) || '';
  const note = row.split('|').slice(2, 3).join(' ').trim();
  refs.push({ id: name.replace('.png', ''), kind: 'sheet', file: 'sprite-library/vfx/' + path.relative(path.join(LIB, 'vfx'), f).replace(/\\/g, '/'), tags: tagsOf(name + ' ' + note, ''), note: note.slice(0, 220) });
}
// 3. the sprite library's effect code, function by function
for (const f of walk(path.join(LIB, 'vfx', 'code'), n => n.endsWith('.js'))) {
  const L = fs.readFileSync(f, 'utf8').split('\n');
  L.forEach((line, i) => {
    const m = line.match(/^\s*(?:function\s+(\w+)|(\w+)\s*\([a-z, ]*\)\s*\{|(\w+):\s*function)/); if (!m) return;
    const id = m[1] || m[2] || m[3]; if (!id || /^(if|for|while|switch|return)$/.test(id)) return;
    const note = []; for (let j = i - 1; j >= 0 && j > i - 6 && /^\s*\/\//.test(L[j]); j--) note.unshift(L[j].replace(/^\s*\/\/\s?/, ''));
    if (!note.length) return;
    refs.push({ id, kind: 'libcode', file: 'sprite-library/vfx/code/' + path.basename(f), line: i + 1, tags: tagsOf(id + ' ' + note.join(' '), ''), note: note.join(' ').slice(0, 220) });
  });
}
// 4. reference pictures in docs/look (the folder says what they are)
for (const f of walk(path.join(ROOT, 'docs', 'look'), n => /\.(png|jpe?g|gif|webp)$/i.test(n))) {
  const r = rel(f); if (!/ref|fx|vfx|foes|pair|moves|kindle/i.test(r)) continue;
  refs.push({ id: path.basename(f).replace(/\.\w+$/, ''), kind: 'picture', file: r, tags: tagsOf(r, r), note: '' });
}

const out = `'use strict';\n// Made by tools/vfxrefs.js (${new Date().toISOString().slice(0, 10)}): the references the VFX generator draws on, ${refs.length} in all.\n// kind: fx (an effect in the game, reusable by name), sheet (a sprite-library picture sheet), libcode (sprite-library effect\n// code), picture (a reference picture in docs/look). tags: the generator parts each is like, its element, whose it is.\nconst VG_REFS = [\n${refs.map(r => '  ' + JSON.stringify(r)).join(',\n')}\n];\n`;
fs.writeFileSync(path.join(ROOT, 'js', 'vfxgen-refs.js'), out);
const by = refs.reduce((m, r) => (m[r.kind] = (m[r.kind] || 0) + 1, m), {});
console.log('vfxgen-refs.js:', refs.length, 'references', JSON.stringify(by));
