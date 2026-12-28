'use strict';
// node tools/build-scene-review.js [output.html] [--story|--short|--extra] — open the resulting file in a browser.
// Load the same local scripts as the game, in order, without a web server or a saved run.
const fs = require('node:fs'), path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const out = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || 'scene-review.html');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const scripts = [...index.matchAll(/<script src="(js\/[^"]+)"[^>]*><\/script>/g)].map(([, file]) => {
  const src = path.resolve(root, file.split('?')[0]);
  if (!fs.existsSync(src)) throw Error('Missing game script ' + file);
  return '<script src="' + pathToFileURL(src).href + '"></script>';
});
let template = fs.readFileSync(path.join(__dirname, 'scene-review.html'), 'utf8');
const route = process.argv.includes('--short') ? 'short' : process.argv.includes('--extra') ? 'extra' : process.argv.includes('--story') ? 'pass' : '';
if (route) template = template.replace('<html ', '<html data-story-pass="'+route+'" ');
const player = fs.readFileSync(path.join(__dirname, 'scene-review.js'), 'utf8');
fs.writeFileSync(out, template.replace('<!-- game -->', () => scripts.join('\n')).replace('/* player */', () => player));
console.log('Built', out, 'with', scripts.length, 'game scripts');
