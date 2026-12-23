'use strict';
// Makes tools/spar.html, the page to play the first spar with Ash's sister on (plan 69, step 3): everything index.html loads, and then her files,
// which index.html doesn't have yet. Run it again whenever index.html gains a script: node tools/sparpage.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const game = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script src="js\/[^"]+"><\/script>/g).map(x => x.replace('src="js/', 'src="../js/'));
const hers = ['sister', 'sister-moves', 'sister-fx', 'sister-light', 'sister-suns', 'sister-spar-moves', 'sister-spar'].map(f => `<script src="../js/foes/${f}.js"></script>`).filter(x => !game.includes(x));
fs.writeFileSync(path.join(__dirname, 'spar.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fallember: the first spar</title>
<style>
  html, body { margin: 0; height: 100%; background: #05040a; overflow: hidden; }
  canvas { display: block; width: 100vw; height: 100vh; image-rendering: pixelated; outline: none; }
</style>
</head>
<body>
<canvas id="game" tabindex="0" aria-label="Game"></canvas>
<!-- (plan 69, step 3) The first spar with Ash's sister, to play. She isn't in the game yet. Your saves are never read or written; your settings are.
     Reload the page to go again. Made by tools/sparpage.js: change it there, not here.
     tools/spar.html              level 19, all five, in good gear
     &party=   just Ash (or mage,duelist,... in the order they stand)   &lv=19   &gear=0 none   &hp=0.2 she starts with that much   &auto=1 the game picks your moves -->
<script>
// nothing here may reach a save: every write is dropped, and only the settings are read
Storage.prototype.setItem = function () {}; Storage.prototype.removeItem = function () {}; Storage.prototype.clear = function () {};
{ const get0 = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return k === 'hyuugame.settings' ? get0.call(this, k) : null; }; }
</script>
${game.join('\n')}
<!-- hers -->
${hers.join('\n')}
<script>
SCORE.packs = '../music/packs/';
window.addEventListener('load', () => {          // (after the game's own boot)
  const Q = new URLSearchParams(location.search), LV = +(Q.get('lv') || 19), party = (Q.has('party') ? Q.get('party') : 'mage,duelist,archer,healer').split(',').filter(Boolean);
  for (const k of party) Bank.story['met' + k.charAt(0).toUpperCase() + k.slice(1)] = true;
  Bank.story.cleared1 = true; Bank.story.cleared2 = true; Bank.story.gateTop = true; App.area = 3; Bank.pouch = { potion: 3, draught: 2, clear: 1, ash: 1 }; Bank.lv = {};
  for (const k of ['hero'].concat(party)) { const gain = {}; for (const st of LV_STATS) gain[st] = lvAvgGain(k, st, LV); if (Q.get('gear') !== '0') for (const [st, n] of Object.entries({ hp: 260, str: 26, mag: 18, def: 26, res: 20, crit: 6 })) gain[st] = (gain[st] || 0) + n; Bank.lv[k] = { lv: LV, xp: 0, gain }; }
  for (const id in COACH) Bank.story['taught.' + id] = true;
  if (typeof baseGearGive === 'function') baseGearGive(); applyArts(); if (typeof Ember !== 'undefined') Ember.start = then => then();
  App.seed = 1 + Math.floor(Math.random() * 99999); App.pickAct = 3; Run.start(App.seed); const s = Run.s; s.path = []; s.act = 9;
  s.party = s.party.filter(p => p.kind === 'hero' || party.includes(p.kind)); for (const kind of party) if (!s.party.some(p => p.kind === kind)) { const g = wornNowOf(kind), hp = fighterWith(kind, g).hp; s.party.push({ kind, hp, hpMax: hp, gear: g }); }
  if (Q.get('auto')) App.auto = true; Run.fight({ name: FIGHTS.sister1.name, kinds: ['sister1'], field: 'woundin' }, 'elite'); if (Q.get('hp')) for (const u of App.F.units) if (u.side === 'enemy') u.hp = Math.max(1, Math.round(u.hpMax * +Q.get('hp')));
});
</script>
</body>
</html>
`); console.log('spar.html: ' + game.length + ' scripts of the game, ' + hers.length + ' of hers');
