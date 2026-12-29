'use strict';
// THREE POTS as a game of its own, for phones (2026-12-23). Puts everything its page needs into one folder, which is the repo ceddikers/three-pots (its GitHub page is the game).
//   node tools/threepots-app/build.js [folder]          the folder is ../three-pots beside this project when none is given
// The game's files are copied as they are: the list is read from tools/threepots.html, so a script added there comes along. Left out: the music engine and the songs' notes; the
// songs are recordings here (music/, from render-music.js; make them again when js/songs/cards.js changes, and copy them into tools/threepots-app/music).
const fs = require('fs'), path = require('path'), crypto = require('crypto'), here = __dirname, root = path.join(here, '..', '..'), out = path.resolve(process.argv[2] || path.join(root, '..', 'three-pots'));
const read = f => fs.readFileSync(path.join(root, f)), text = f => read(f).toString('utf8'), sha = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8), made = {}, put = (f, b) => { made[f] = sha(b); const p = path.join(out, f); fs.mkdirSync(path.dirname(p), { recursive: true }); if (!fs.existsSync(p) || !fs.readFileSync(p).equals(Buffer.from(b))) fs.writeFileSync(p, b); }, v = f => `${f}?v=${made[f]}`;
const html = text('tools/threepots.html'), LEFT = /js\/(score|songs\/\w+)\.js/, src = [...html.matchAll(/<script src="([^"?]+)[^"]*"><\/script>/g)].map(m => path.posix.normalize('tools/' + m[1])).filter(f => !LEFT.test(f));
// the pictures: the ones the list names, and nothing older that lies beside them
const P = JSON.parse(/CARD_PICS = (\{.*\});/.exec(text('tools/cardpics/index.js'))[1]), pics = P.ids.flatMap(id => [id + '-s', id].concat(P.over.includes(id) ? [id + '-o'] : [])).map(n => n + '.webp'); for (const n of pics) put('cardpics/' + n, read('tools/cardpics/' + n)); P.v = sha(pics.map(n => made['cardpics/' + n]).join());
put('cardpics/fields-quartet.png',read('tools/cardpics/fields-quartet.png'));
const M = path.join(here, 'music'), info = Object.assign({}, ...['cards', 'cards-duel', 'cards-allin', 'turns'].map(n => JSON.parse(fs.readFileSync(path.join(M, `part-${n}.json`), 'utf8')))), S = { dir: 'music/', v: '', songs: {}, turns: {} }; for (const k in info) { put(`music/${info[k].file}.m4a`, fs.readFileSync(path.join(M, info[k].file + '.m4a'))); S[k.includes('>') ? 'turns' : 'songs'][k] = info[k]; } S.v = sha(Object.keys(made).filter(f => /^music/.test(f)).map(f => made[f]).join());
// the scripts
const js = []; for (const f of src) { const n = f === 'tools/cardpics/index.js' ? 'js/card-pics.js' : 'js/' + path.posix.basename(f); if (js.includes(n)) throw new Error('two files called ' + n); put(n, n === 'js/card-pics.js' ? `// made by the build: which cards have a picture\nconst CARD_PICS = ${JSON.stringify(P)};\n` : read(f)); js.push(n); }
put('js/songs.js', `// made by the build: how long each song is (in seconds), and where it can be left and joined\nconst SONG_FILES = ${JSON.stringify(S)};\n`); put('js/score.js', fs.readFileSync(path.join(here, 'score.js'))); put('js/app.js', fs.readFileSync(path.join(here, 'app.js')));
const list = ['js/app.js', 'js/songs.js', 'js/score.js'].concat(js);
for (const f of fs.readdirSync(path.join(here, 'icons'))) put('icons/' + f, fs.readFileSync(path.join(here, 'icons', f)));
const URL_ = 'https://ceddikers.github.io/three-pots/', SAY = /<meta name="description" content="([^"]+)"/.exec(html)[1];
put('manifest.webmanifest', JSON.stringify({ name: 'Three Pots', short_name: 'Three Pots', description: SAY, id: './', start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'landscape', background_color: '#0b0809', theme_color: '#0b0809', categories: ['games'], icons: [{ src: v('icons/192.png'), sizes: '192x192', type: 'image/png' }, { src: v('icons/512.png'), sizes: '512x512', type: 'image/png' }, { src: v('icons/mask.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1));
const style = /<style>[\s\S]*?<\/style>/.exec(html)[0], errs = /<script>if \(\/\[\?&\]debug[\s\S]*?<\/script>/.exec(html)[0];
put('index.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#0b0809">
<title>Three Pots</title>
<meta name="description" content="${SAY}">
<meta property="og:title" content="Three Pots"><meta property="og:type" content="website"><meta property="og:url" content="${URL_}"><meta property="og:description" content="${SAY}"><meta property="og:image" content="${URL_}icons/share.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="${v('manifest.webmanifest')}">
<link rel="icon" href="${v('icons/192.png')}">
<link rel="apple-touch-icon" href="${v('icons/180.png')}">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Three Pots"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<!-- made by the build (tools/threepots-app/build.js in ceddikers/fallember). Change it there, not here -->
${style}
${errs}
</head>
<body>
<canvas id="game" tabindex="0" aria-label="Three Pots, a card game"></canvas>
<div id="say" aria-live="polite"></div>
${list.map(f => `<script src="${v(f)}"></script>`).join('\n')}
</body>
</html>
`);
const core = ['./'].concat(list.map(v), [v('manifest.webmanifest'), v('icons/192.png')]), rest = ['cardpics/fields-quartet.png'].concat(P.ids.flatMap(id => ['-s', ''].concat(P.over.includes(id) ? ['-o'] : []).map(s => `cardpics/${id}${s}.webp?v=${P.v}`)).sort((a, b) => /-s\.webp/.test(b) - /-s\.webp/.test(a))).concat(Object.keys(made).filter(f => /^music/.test(f)).map(f => `${f}?v=${S.v}`)), V = sha(Object.keys(made).sort().map(f => f + made[f]).join());
put('sw.js', fs.readFileSync(path.join(here, 'sw.js'), 'utf8').replace('__V__', V).replace('__CORE__', JSON.stringify(core)).replace('__REST__', JSON.stringify(rest)));
put('README.md', fs.readFileSync(path.join(here, 'README.md'))); put('CREDITS.txt', read('music/samples/CREDITS.txt')); put('.nojekyll', '');
// files a last build made and this one does not
const walk = d => fs.readdirSync(path.join(out, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(d + e.name + '/') : [d + e.name])), old = ['js/', 'cardpics/', 'music/', 'icons/'].flatMap(walk).filter(f => !made[f]); for (const f of old) fs.unlinkSync(path.join(out, f));
console.log(`${Object.keys(made).length} files in ${out}, version ${V}${old.length ? ', took out ' + old.length : ''}`);
