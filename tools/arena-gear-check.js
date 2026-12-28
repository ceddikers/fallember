// The Arena's prizes and its ready-made runs (docs/plan/86-arena.md, sections 3 and 7), checked.
//   node tools/arena-gear-check.js            every prize: a fight where its effect has to happen, and the number it should have (no page, a few seconds)
//   node tools/arena-gear-check.js runs       every ready-made run starts a fight in every round of its tournament (the whole game in a hidden Chrome, js/arena-ready.js)
if (typeof LAB === 'undefined') {
  const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
  if (process.argv[2] === 'runs') {
    const { spawnSync } = require('child_process'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), add = ['arena-gear', 'arena-gear2', 'arena', 'arena-ui', 'arena-ready'].map(f => 'js/' + f + '.js').filter(f => fs.existsSync(path.join(root, f)) && !html.includes(f));
    const r = spawnSync(process.execPath, [path.join(__dirname, 'arena-lab.js'), __filename, '--boot', '--timeout=170'].concat(add.length ? ['--add=' + add.join(',')] : [], process.argv.slice(3)), { cwd: root, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });
    process.stdout.write(r.stdout); process.exit(r.status || (/WRONG|PAGE ERROR/.test(r.stdout) ? 1 : 0));
  }
  const ctx = { console, Math, process, D2R: Math.PI / 180, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
  const foes = fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js') && !/^ar-/.test(n)).map(n => 'foes/' + n.slice(0, -3));          // (the Arena's own super bosses aren't needed for these)
  for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...foes, 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'area2'])
    vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx, { filename: f });
  vm.runInContext('if (typeof BOONS === "undefined") { var BOONS = {}; } if (typeof ITEMS === "undefined") { var ITEMS = {}; } if (typeof GEAR === "undefined") { var GEAR = {}; }', ctx);
  { const src = fs.readFileSync(path.join(root, 'js', 'foresee.js'), 'utf8'); vm.runInContext(src.slice(0, src.indexOf('\nMenu.predict')), ctx, { filename: 'foresee' }); }          // (the numbers in the menu, without the menu)
  for (const f of ['armory', 'arena-gear', 'arena-gear2']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), ctx, { filename: f });
  vm.runInContext('(' + prizes.toString() + ')()', ctx, { filename: 'arena-gear-check' });
} else return runs();

// ---------------------------------------------------------------- the prizes, in the engine alone
function prizes() {
  const LV = 20, KEEP = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  const at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp; for (const k of ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } return { kind, hp, hpMax: hp, stats: st }; };
  // a fight with one piece on whoever wears it (o.on), at +5 with o.up. The same seed without the piece is its twin
  const mk = (id, o = {}) => {
    const up = o.party || ['archer', 'duelist'], F = makeFight(withParty({ name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: (o.foes || ['golem']).map((k, i) => ({ kind: k, x: 440 + i * 50, y: FIGHT_Y })) }, up.map(at), (o.bench || []).map(at)), { seed: o.seed || 5, windows: 'normal', mods: o.mods || {} });
    for (const u of F.units.concat(F.bench || [])) { u.hp = u.hpMax = u.side === 'hero' ? 9e5 : 9e7; if (u.stagMax) u.stagMax = 1e6; }
    const w = F.units.concat(F.bench || []).find(u => u.kind === (o.on || (GEAR[id] && GEAR[id].who) || 'hero')); F.W = w; if (id) w.mods = Object.assign({}, F.mods, w.mods, o.up ? GEAR[id].fx5 : GEAR[id].fx);
    F.seen = []; return F;
  };
  let bad = 0; const ok = (q, m) => { if (!q) bad++; console.log((q ? '  ok     ' : '  WRONG  ') + m); }, near = (x, y, e = 0.012) => Math.abs(x - y) <= Math.abs(y) * e + 1.01, pc = v => Math.round(v * 100) + '%', cm = n => Math.round(n).toLocaleString('en-US');
  const step = F => { F.step(); for (const e of F.events) F.seen.push(e); F.events.length = 0; };
  // g: 'clean', 'good', 'miss', or a function (blow) that says which
  const press = (F, g) => { const a = F.act; if (!a) return; const q = typeof g === 'function' ? null : g; if (a.bi !== undefined && a.blows[a.bi] && typeof g === 'function') { const b = a.blows[a.bi]; if (b.agAsked) return; b.agAsked = true; const w = g(b); if (w === 'miss') return; if (w === 'good') { F.press(fightWants(b), b.L - (F.win.clean + F.win.good) / 2); return; } F.tb = F.tb || botMake(F, { seed: 3, skill: 1, auto: true }); botStep(F.tb); return; } if (q === 'miss') return; F.tb = F.tb || botMake(F, { seed: 3, skill: 1, auto: true }); if (F.phase !== 'menu') botStep(F.tb); };
  const run = (F, until, g = 'clean') => { const T = F.t + 60; while (F.t < T && !F.over && !until()) { if (F.phase !== 'menu') press(F, g); step(F); } return until(); };
  const menu = (F, g) => run(F, () => F.phase === 'menu', g), end = (F, g) => run(F, () => !F.act, g);
  const foe = F => F.living('enemy')[0], unit = (F, k) => F.units.find(u => u.kind === k), ev = (F, t) => F.seen.filter(e => e.type === t);
  // their turn, right now
  const turnTo = (F, u) => { if (F.phase !== 'menu') menu(F); if (F.turn === u) return true; u.next = F.now - 1; F.phase = 'gap'; F.gapT = F.t; F.turn = null; return run(F, () => F.phase === 'menu' && F.turn === u); };
  const go = (F, u, id, g = 'clean', t) => { turnTo(F, u); u.focus = FOCUS_MAX; if (MOVES[id] && MOVES[id].ult) u.od = OD_MAX; const T = t || foe(F), r = F.choose(id === 'attack' ? { cmd: 'attack', target: T.id } : id === 'brace' ? { cmd: 'brace' } : { cmd: MOVES[id].ult ? 'ult' : 'skill', move: id, target: T.id }); if (!r) throw new Error('could not use ' + id); const a = F.act; end(F, g); return a; };
  // an enemy's move at one of them, right now
  const hit = (F, t, id, g = 'clean', e = foe(F)) => { menu(F); F.turn = e; F.now = Math.max(F.now, e.next || 0); e.next = F.now; for (const u of F.units) u.next = Math.max(u.next, F.now); F.phase = 'act'; fightStart(F, e, id, t); const a = F.act; end(F, g); return a; };
  const took = a => a.blows.reduce((n, b) => n + (b.dmg || 0), 0), did = a => a.blows.reduce((n, b) => n + (b.dmg || 0), 0), SK = { hero: 'quickSlash', mage: 'frostLance', duelist: 'remise', archer: 'pinShot', healer: 'benediction' };
  const part = (name, f) => { console.log(name); try { f(); } catch (e) { bad++; console.log('  WRONG  ' + e.message + '\n' + String(e.stack).split('\n').slice(1, 4).join('\n')); } };

  part('The rows', () => {
    const all = Object.values(ArenaGifts.LIST).flat(), miss = [];
    for (const id of all) { const G = GEAR[id]; if (!G) { miss.push(id + ' is missing'); continue; } if (!G.relic || G.own !== 'THE ARENA' || !G.text || !G.text5 || !G.fx5 || !G.embers) miss.push(id); for (const k of Object.keys(G.fx).concat(Object.keys(G.fx5))) if (!(k in FIGHT_MODS)) miss.push(id + ': ' + k); if (!ITEMS['relic_' + id]) miss.push(id + ' has no item'); if (JSON.stringify(G.fx) === JSON.stringify(G.fx5)) miss.push(id + ': +5 does nothing'); if (/[\u2013\u2014;]/.test(G.text + G.text5)) miss.push(id + ': punctuation'); }
    ok(all.length === 27 && !miss.length, all.length + ' prizes, all with stats, a +5 and an item' + (miss.length ? ': ' + miss.join(', ') : ''));
    const got = new Set(); for (let i = 0; i < 400; i++) got.add(relicPick(i / 400, {})); ok(!all.some(id => got.has(id)) && got.size > 5, 'none of them drops on the road (' + got.size + ' others do)');
  });

  part('Roadbreaker', () => {
    const F = mk('roadbreaker'), w = F.W, e = foe(F); hit(F, w, 'barrage'); ok(w.agSt === 3, 'three clean blocks, ' + w.agSt + ' stones'); hit(F, w, 'barrage'); ok(w.agSt === 5, 'and it stops at five');
    go(F, w, 'attack'); ok(w.agSt === 5, 'his basic attack leaves them on'); const s0 = e.stag; go(F, w, SK.hero); const s1 = e.stag, T = mk(null, { on: 'hero' }), t = foe(T); hit(T, T.W, 'barrage'); hit(T, T.W, 'barrage'); go(T, T.W, 'attack'); const q0 = t.stag; go(T, T.W, SK.hero);
    const more = ((s1 - s0) - (t.stag - q0)) / e.stagMax; ok(near(more * 1000, 250, 0.02) && !w.agSt, 'a Focus skill throws all five: ' + pc(more) + ' of the bar on top of the skill'); ok(ev(F, 'agThrow').length === 1 && ev(F, 'agThrow')[0].hits.length === 5, 'and it shows');
    const G = mk('roadbreaker', { up: true }), g = foe(G); hit(G, G.W, 'barrage', b => (b.i < 2 ? 'clean' : 'miss')); ok(G.W.agSt === 2, 'a missed block sticks nothing'); g.stagMax = 100; g.stag = 0; g.stagMax = 1e6; const a0 = g.stag; go(G, G.W, SK.hero); const X = mk(null), x = foe(X); hit(X, X.W, 'barrage', b => (b.i < 2 ? 'clean' : 'miss')); x.stag = a0; go(X, X.W, SK.hero); ok(near((g.stag - x.stag) / 1000, 160, 0.03), '+5: ' + pc((g.stag - x.stag) / 1e6 / 2) + ' a stone');
    const H = mk('roadbreaker', { foes: ['golem', 'golem'] }), [h1, h2] = H.living('enemy'); hit(H, H.W, 'barrage'); H.W.agSt = 5; h1.stag = h1.stagMax * 0.93; go(H, H.W, SK.hero, 'clean', h1); const th = ev(H, 'agThrow')[0]; ok(th.hits.filter(q => q.unit === h1).length === 2 && th.hits.some(q => q.broke) && h1.skip && near(h2.stag / 1000, 150, 0.02), 'two fill the last 7% and break it, the other three go to the next one');
  });
  part('Dragon Tooth', () => {
    const F = mk('dragonTooth'), T = mk(null, { on: 'hero' }), w = F.W; for (let i = 0; i < 4; i++) go(F, w, 'attack'); for (let i = 0; i < 4; i++) go(T, T.W, 'attack'); ok(w.agAir === 3 && ev(F, 'agIn').length === 3, 'four basic attacks, three breaths'); const a = did(go(F, w, SK.hero)), b = did(go(T, T.W, SK.hero));
    ok(near(a / b * 1000, 1420, 0.02) && !w.agAir && ev(F, 'agFlame').length === 1, 'the next skill breathes them out: ' + pc(a / b) + ' of what it does'); const c = did(go(F, w, SK.hero)), d = did(go(T, T.W, SK.hero)); ok(near(c / d * 1000, 1000, 0.02), 'and the one after that does what it always does');
    const G = mk('dragonTooth', { up: true }), H = mk(null, { on: 'hero' }); go(G, G.W, 'attack'); go(H, H.W, 'attack'); ok(near(did(go(G, G.W, SK.hero)) / did(go(H, H.W, SK.hero)) * 1000, 1190, 0.02), '+5: 19% a breath');
  });
  part('Engine Plate', () => {
    const F = mk('enginePlate'), w = F.W, D = []; for (let i = 0; i < 3; i++) for (const b of hit(F, w, 'barrage', 'miss').blows) D.push(b.dmg); ok(D.length === 9 && D.every((d, i) => (i % 4 === 3 ? d === 0 : d > 0)), 'nine hits get through and the 4th and the 8th do nothing: ' + D.join(' ')); ok(ev(F, 'agPlate').length === 2, 'and it shows');
    const G = mk('enginePlate', { up: true }), v = G.W; hit(G, v, 'barrage'); ok(!v.agBeat, 'clean blocks don\'t count'); const E = hit(G, v, 'barrage', 'miss').blows.map(b => b.dmg); ok(E[2] === 0 && E[1] > 0, '+5: every third one: ' + E.join(' '));
  });
  part('The Last Key', () => {
    const F = mk('lastKey'), w = F.W, L = []; for (let i = 0; i < 6; i++) { turnTo(F, w); w.focus = 0; F.choose({ cmd: 'brace' }); end(F, 'clean'); menu(F); } const D = ev(F, 'agDoor'); ok(D.length === 2 && D.every(e => e.unit === w && e.n > 0), 'six turns of his, ' + D.length + ' doors, ' + D.map(e => e.n).join(' and ') + ' Focus'); ok(D[0].n === 2, 'two at a time');
  });
  part('The Middle Pane', () => {
    const F = mk('middlePane'), T = mk(null, { on: 'duelist' }), w = F.W, A = [], B = []; for (let i = 0; i < 8; i++) { A.push(...go(F, w, 'attack').blows.filter(b => b.def.str && !b.def.beat && !(b.def.partner))); B.push(...go(T, T.W, 'attack').blows.filter(b => b.def.str && !b.def.beat && !(b.def.partner))); }
    const two = A.map((b, i) => (b.dmg / B[i].dmg > 1.8 ? i + 1 : 0)).filter(Boolean); ok(two.length >= 1 && two.every((n, i) => n === 6 * (i + 1)), A.length + ' clean hits, and these do double: ' + two.join(' ')); ok(ev(F, 'agMid').length === two.length && ev(F, 'agPaneUp').length === A.length - two.length, 'and it shows, each pane too');
    const G = mk('middlePane', { up: true }), v = G.W; go(G, v, 'attack', 'miss'); ok(!v.agPn, 'a missed press lights nothing'); let n = 0; while (!ev(G, 'agMid').length && n++ < 9) go(G, v, 'attack'); ok(ev(G, 'agPaneUp').length % 4 === 0 || v.agPn > 0, '+5: after four of them (' + ev(G, 'agPaneUp').length + ')');
  });
  part('Held Water', () => {
    const F = mk('heldWater'), T = mk(null), w = F.W, a = took(hit(F, w, 'barrage', 'miss')), b = took(hit(T, T.W, 'barrage', 'miss')); ok(near(a / b * 1000, 650, 0.02) && near(w.agWet, b * 0.35, 0.02), 'three hits get through: ' + cm(a) + ' of ' + cm(b) + ', and ' + cm(w.agWet) + ' waits'); const h0 = w.hp, n = w.agWet; turnTo(F, w); ok(ev(F, 'agSpill').length === 1 && !w.agWet && near(h0 - w.hp, n, 0.05), 'it comes down on his next turn: ' + cm(h0 - w.hp));
    const G = mk('heldWater'), g = G.W; hit(G, g, 'barrage', b => (b.i === 2 ? 'clean' : 'miss')); ok(!g.agWet && ev(G, 'agWash').length === 1, 'a clean block after two misses washes it away'); const U = mk('heldWater', { up: true }), V = mk(null); ok(near(took(hit(U, U.W, 'barrage', 'miss')) / took(hit(V, V.W, 'barrage', 'miss')) * 1000, 500, 0.02), '+5: half of it');
    const L = mk('heldWater'), l = L.W; hit(L, l, 'pound', 'miss'); l.agWet = 5000; l.hp = 900; turnTo(L, l); ok(!l.down && l.hp === 1, 'it never takes the last of him');
  });
  part('Slow Light', () => {
    const ULT = Object.keys(MOVES).find(k => MOVES[k].ult && MOVES[k].who === 'hero' && !MOVES[k].pair && (MOVES[k].blows || []).filter(b => b.str && !b.beat).length > 1) || KITS.hero.ult, F = mk('slowLight'), w = F.W, a = go(F, w, ULT), n = a.agAll || did(a); ok(w.agStar && w.agStar.n === 2 && ev(F, 'agStarUp').length === 1, MOVES[ULT].name + ' does ' + cm(n) + ', and its light is on the way');
    turnTo(F, w); F.choose({ cmd: 'brace' }); end(F, 'clean'); ok(!ev(F, 'agStarIn').length, 'nothing on the first turn after it'); turnTo(F, w); const L = ev(F, 'agStarIn'); ok(L.length === 1 && near(L[0].hits.reduce((q, h) => q + h.dmg, 0), n * 0.25, 0.03), 'on the second one it gets here: ' + cm(L.length ? L[0].hits.reduce((q, h) => q + h.dmg, 0) : 0)); go(F, w, SK.hero); ok(!w.agStar, 'a skill sends nothing');
  });
  part('Quarry Mail', () => {
    const F = mk('quarryMail'), T = mk(null); const a = took(hit(F, F.W, 'barrage', 'miss')), b = took(hit(T, T.W, 'barrage', 'miss')); ok(near(a / b, 0.7, 0.02) || Math.abs(a / b - 0.7) < 0.01, 'the first Barrage: ' + cm(a) + ' for ' + cm(b) + ', ' + pc(a / b)); const c = took(hit(F, F.W, 'barrage', 'miss')), d = took(hit(T, T.W, 'barrage', 'miss')); ok(c === d, 'the second one does all of it');
    const e = took(hit(F, F.W, 'pound', 'miss')), f = took(hit(T, T.W, 'pound', 'miss')); ok(Math.abs(e / f - 0.7) < 0.01, 'another attack of the same enemy: ' + pc(e / f)); const U = mk('quarryMail', { up: true }), V = mk(null); ok(Math.abs(took(hit(U, U.W, 'barrage', 'miss')) / took(hit(V, V.W, 'barrage', 'miss')) - 0.55) < 0.01, '+5: 45% less');
  });
  part('Twelve Strokes', () => {
    const F = mk('twelveStrokes'), w = F.W; for (let i = 0; i < 3; i++) hit(F, w, 'barrage'); ok(w.agStroke === 9, 'three Barrages blocked clean: ' + w.agStroke); hit(F, w, 'barrage', b => (b.i === 1 ? 'miss' : 'clean')); ok(w.agStroke === 1, 'a miss starts it over, and the next one counts: ' + w.agStroke);
    for (let i = 0; i < 3; i++) hit(F, w, 'barrage'); hit(F, w, 'barrage', b => (b.i ? 'good' : 'good')); ok(w.agStroke === 10, 'ten in a row, and good ones neither count nor break it'); w.next = F.now + 500; const n0 = ev(F, 'agBell').length; hit(F, w, 'barrage'); menu(F); ok(ev(F, 'agBell').length === n0 + 1 && F.turn === w, 'the twelfth rings the bell, and he goes next'); ok(w.agStroke === 1 || w.agStroke === 0, 'and the count is at ' + w.agStroke);
    const G = mk('twelveStrokes', { up: true, on: 'archer' }), v = G.W; v.agStroke = 11; go(G, v, 'attack'); ok(ev(G, 'agBell').length === 1, 'a clean press of theirs counts too'); menu(G); ok(G.turn === v, 'their next turn comes at once'); v.focus = FOCUS_MAX; G.choose({ cmd: 'skill', move: SK.archer, target: foe(G).id }); const b = G.act.blows.find(q => q.def.str), k = twBoost(G, G.act, b); G.act.agMore = 0; ok(Math.abs(k / twBoost(G, G.act, b) - 1.25) < 1e-6, '+5: 25% more that turn');
  });
  part('Braided Bow', () => {
    const F = mk('braidedBow'), w = F.W, h = unit(F, 'hero'), e = foe(F); const a = go(F, h, SK.hero), n = a.agAll, hp = e.hp; const b = go(F, w, 'attack'); const x = ev(F, 'agBraid'); ok(x.length === 1 && near(x[0].dmg, n * 0.2), 'Ash did ' + cm(n) + ', her first shot does ' + cm(x[0] && x[0].dmg) + ' more'); ok(hp - e.hp >= did(b) + x[0].dmg - 2, 'and it comes off the enemy');
    go(F, w, 'attack'); ok(ev(F, 'agBraid').length === 1, 'nothing after a turn of her own'); const G = mk('braidedBow', { up: true }), m = go(G, unit(G, 'duelist'), SK.duelist).agAll; go(G, G.W, SK.archer); ok(near(ev(G, 'agBraid')[0].dmg, m * 0.28), '+5: 28%');
  });
  part('Notched Plate', () => {
    const F = mk('notchedPlate'), T = mk(null), w = F.W, id = foe(F).id; for (const Z of [F, T]) hit(Z, Z.W, 'barrage'); ok(w.agNo[id] === 3, 'three notches'); const a = took(hit(F, w, 'barrage', 'miss')), b = took(hit(T, T.W, 'barrage', 'miss')); ok(Math.abs(a / b - 0.88) < 0.01, 'the next Barrage does ' + pc(1 - a / b) + ' less');
    for (let i = 0; i < 3; i++) for (const Z of [F, T]) hit(Z, Z.W, 'barrage'); const c = took(hit(F, w, 'barrage', 'miss')), d = took(hit(T, T.W, 'barrage', 'miss')); ok(Math.abs(c / d - 0.7) < 0.01, 'after twelve it stops at ' + pc(1 - c / d) + ' less');
  });
  part('Shot Coin', () => {
    const F = mk('shotCoin', { on: 'archer' }), w = F.W; for (let i = 0; i < 9 && (w.agCoins || 0) < 5; i++) { const o = w.st.crit; w.st.crit = 100; go(F, w, 'attack'); w.st.crit = o; } ok(w.agCoins === 5, 'critical hits throw up ' + w.agCoins); const s0 = w.st.str; let s1 = 0; turnTo(F, w); w.od = OD_MAX; F.choose({ cmd: 'ult', move: KITS.archer.ult, target: foe(F).id }); s1 = w.st.str; ok(F.act.move.ult && Math.abs(s1 / s0 - 1.4) < 0.01, 'her ultimate is ' + pc(s1 / s0 - 1) + ' stronger'); ok(ev(F, 'agShoot').length + F.events.filter(e => e.type === 'agShoot').length === 1, 'and shoots them down'); end(F); ok(w.st.str === s0 && !w.agCoins, 'after it they are gone, and so is what they added');
    const G = mk('shotCoin'); hit(G, G.W, 'barrage'); ok(G.W.agCoins === 1, 'a counter is a critical hit too');
  });
  part('Iron Thread', () => {
    const F = mk('ironThread'), w = F.W, h = unit(F, 'hero'); w.st.crit = 0; go(F, h, SK.hero); const a = go(F, w, SK.duelist), P = a.blows.filter(b => b.def.str && !b.def.beat); ok(P[0].crit, 'after a clean turn of Ash\'s his first hit is a critical'); go(F, h, SK.hero, b => (b.i === 0 ? 'good' : 'clean')); w.luck = -3; const b = go(F, w, SK.duelist); ok(!b.blows.filter(q => q.def.str)[0].crit, 'after one that was not all clean it is not');
    const G = mk('ironThread', { up: true }); G.W.st.crit = 0; G.W.luck = -9; go(G, unit(G, 'hero'), SK.hero); const c = go(G, G.W, 'attack').blows.filter(q => q.def.str && !q.def.beat); ok(c.filter(q => q.crit).length === 2, '+5: two of them (' + c.filter(q => q.crit).length + ' of ' + c.length + ')');
  });
  part('White Line Coat', () => {
    const F = mk('whiteLineCoat', { foes: ['hunter'] }), T = mk(null, { foes: ['hunter'] }); hit(F, F.W, 'huStorm', 'miss'); hit(T, T.W, 'huStorm', 'miss'); ok(T.W.slow > 0 && !F.W.slow, 'a Slow that gets the others does nothing to them'); menu(F); const n = F.W.next; fightPush(F, F.W, 0.4); ok(F.W.next === n, 'nor does a push'); menu(T); const m = T.W.next; fightPush(T, T.W, 0.4); ok(T.W.next > m, '(it does without the coat)');
    const G = mk('whiteLineCoat'), g = G.W; menu(G); g.next = G.now + 400; const x = g.next; hit(G, g, 'barrage'); ok(near((x - g.next) * 1000, (100 / g.spd) * 200, 0.01), 'a whole attack blocked clean: the next turn comes ' + pc((x - g.next) / (100 / g.spd)) + ' of a turn sooner'); const y = g.next; hit(G, g, 'barrage', b => (b.i ? 'clean' : 'good')); ok(g.next === y, 'not with one that was only good');
  });
  part('Late Thunder', () => {
    const F = mk('lateThunder'), w = F.W, e = foe(F); hit(F, w, 'barrage'); ok(!e.agBolt && w.agTh === 3, 'three clean blocks, nothing yet'); hit(F, w, 'barrage'); ok(e.agBolt && e.agBolt.length === 1 && w.agTh === 2, 'the fourth calls it'); const c = ev(F, 'land').filter(q => q.counter > 0).pop(); e.next = F.now - 1; F.phase = 'gap'; F.gapT = F.t; run(F, () => ev(F, 'agThunder').length); const x = ev(F, 'agThunder')[0];
    const one = c.counter / (1.9 + COUNTER_PER_BLOW * 2) * 1.9; ok(x && x.unit === e && Math.abs(x.dmg / one - 1) < 0.16, 'as its next turn starts, lightning: ' + cm(x && x.dmg) + ' (a counter after one hit does about ' + cm(one) + ')'); ok(!e.agBolt, 'once');
    const G = mk('lateThunder', { foes: ['golem', 'golem'] }), [g1, g2] = G.living('enemy'); G.W.agTh = 3; hit(G, G.W, 'barrage', b => (b.i ? 'miss' : 'clean'), g1); fightHurt(G, g1, 1e9); menu(G); g2.next = G.now - 1; G.phase = 'gap'; G.gapT = G.t; run(G, () => ev(G, 'agThunder').length); ok(ev(G, 'agThunder')[0] && ev(G, 'agThunder')[0].unit === g2, 'one that fell first leaves it to the next');
  });
  part('One Light at a Time', () => {
    const F = mk('oneLight', { party: ['archer', 'healer'], bench: ['duelist'] }), w = F.W, m0 = w.st.mag; for (let i = 0; i < 7; i++) { turnTo(F, w); if (i === 0) ok(w.agLit === 1 && near(w.st.mag, m0 * 1.06), 'her first turn: one light, ' + pc(w.st.mag / m0 - 1) + ' stronger'); go(F, w, 'attack'); } ok(w.agLit === 5 && Math.abs(w.st.mag / m0 - 1.3) < 0.01, 'five at most: ' + pc(w.st.mag / m0 - 1));
    turnTo(F, w); fightSwap(F, w, F.bench[0]); ok(!w.agLit && w.st.mag === m0, 'swapped out, they are all out');
  });
  part('The Empty Suit', () => {
    const fall = Z => { menu(Z); Z.W.hp = 10; fightHurt(Z, Z.W, 1e9); }, F = mk('emptySuit'), w = F.W, t = unit(F, 'archer'); fall(F); ok(w.down && F.agSuit && F.agSuit.n === 3, 'the wearer falls, the suit stands'); const hp = t.hp; const a = hit(F, t, 'barrage', 'miss'); ok(took(a) === 0 && t.hp === hp && F.agSuit.n === 0, 'it takes all three hits of a Barrage at Tess'); ok(took(hit(F, t, 'barrage', 'miss')) > 0, 'the next one gets through');
    const G = mk('emptySuit', { foes: ['hunter'] }); fall(G); hit(G, unit(G, 'archer'), 'huStorm', 'miss'); ok(!unit(G, 'archer').slow, 'and no Slow with it'); const H = mk('emptySuit'); fall(H); hit(H, unit(H, 'archer'), 'barrage'); ok(H.agSuit.n === 3, 'a hit they block clean does not cost it one');
  });
  part('Quiet Feet', () => {
    const F = mk('quietFeet'), w = F.W; go(F, w, SK.hero); ok(w.agHush, 'after an all clean turn'); const a = hit(F, w, 'barrage'); ok(a.target !== w && a.target.side === 'hero' && ev(F, 'agPast').length === 1, 'an attack aimed at him goes for ' + KITS[a.target.kind].name); turnTo(F, w); ok(!w.agHush, 'until his next turn'); go(F, w, SK.hero, b => (b.i ? 'clean' : 'good')); ok(!w.agHush && hit(F, w, 'barrage').target === w, 'not after a turn that was not all clean');
    const G = mk('quietFeet', { up: true }); go(G, G.W, SK.hero, b => (b.i ? 'clean' : 'good')); ok(G.W.agHush, '+5: without a miss is enough (' + ev(G, 'land').slice(-1).map(e => e.grade) + ')');
  });
  part('The Book of Eyes', () => {
    const F = mk('bookOfEyes', { party: ['mage', 'archer'] }), w = F.W; let n = 0; for (let i = 0; i < 3; i++) n += did(go(F, w, 'frostLance')); go(F, w, 'attack'); ok(w.agBook.length === 3 && !ev(F, 'agEyes').length, 'three spells kept, and her basic attack is none'); go(F, w, 'stormLattice'); const x = ev(F, 'agEyes')[0], d = x ? x.hits.reduce((q, h) => q + h.dmg, 0) : 0; ok(x && x.hits.length === 3 && near(d, n * 0.25, 0.02), 'the fourth plays them again: ' + cm(d) + ' for ' + cm(n)); ok(!w.agBook.length, 'and it starts over');
    const G = mk('bookOfEyes', { party: ['mage', 'archer'], up: true }), h = unit(G, 'archer'); for (const u of G.living('hero')) u.hp = u.hpMax / 2; for (let i = 0; i < 3; i++) go(G, G.W, 'mend', 'clean', h); const heal = ev(G, 'land').filter(q => q.heal > 0).reduce((q, e) => q + e.heal, 0); go(G, G.W, 'frostLance'); const y = ev(G, 'agEyes')[0]; ok(y && near(y.heals.reduce((q, e) => q + e.heal, 0), heal * 0.35, 0.02), 'heals too, +5: 35%');
  });
  part('Hand-Me-Down', () => {
    const F = mk('handMeDown'), w = F.W; hit(F, w, 'barrage'); ok(F.agHandK === 0.2, 'a whole attack blocked clean'); const s1 = new Map(F.units.map(u => [u, u.st.str])); menu(F); const t = F.turn, s0 = s1.get(t); ok(near(t.st.str, s0 * 1.2) || t.agLent, 'whoever goes next is ' + pc(t.st.str / s0 - 1) + ' stronger'); go(F, t, 'attack'); ok(t.st.str === s0 && !F.agHandK, 'for that turn'); hit(F, w, 'barrage', b => (b.i ? 'clean' : 'good')); ok(!F.agHandK, 'not with one that was only good');
  });
  part('The Second Shadow', () => {
    const F = mk('secondShadow'), w = F.W; go(F, w, SK.hero); ok(!ev(F, 'agShadow').length, 'at full health there is none'); w.hp = w.hpMax * 0.4; const a = go(F, w, SK.hero), x = ev(F, 'agShadow')[0]; ok(x && near(x.hits[0].dmg, a.agAll * 0.2), 'under half: ' + cm(x && x.hits[0].dmg) + ' for ' + cm(a.agAll));
    const G = mk('secondShadow', { foes: ['golem', 'golem'] }); G.W.hp = G.W.hpMax * 0.3; go(G, G.W, 'cinderWheel'); ok(ev(G, 'agShadow')[0].hits.length === 2, 'on every enemy it hit'); const H = mk('secondShadow'); H.W.hp = H.W.hpMax * 0.3; foe(H).hp = Math.round(did(a) * 1.08); go(H, H.W, SK.hero); ok(H.over === 'won', 'and it can win the fight');
  });
  part('The Front Half', () => {
    const many = 'blazingRush', few = 'quickSlash'; if (!KITS.hero.skills.includes(many)) KITS.hero.skills.push(many); const F = mk('frontHalf'), w = F.W, k = id => { turnTo(F, w); w.focus = FOCUS_MAX; F.choose({ cmd: 'skill', move: id, target: foe(F).id }); const a = F.act, b = a.blows.find(q => q.def.str), x = twBoost(F, a, b), h = a.agHalfOn; a.agHalfOn = 0; const y = twBoost(F, a, b); a.agHalfOn = h; end(F); return x / y; };
    ok(Math.abs(k(many) - 1) < 1e-6, MOVES[many].name + ' first: nothing'); ok(Math.abs(k(few) - 1.4) < 1e-6, 'then ' + MOVES[few].name + ': 40% more'); ok(Math.abs(k(few) - 1) < 1e-6, 'and again: nothing'); go(F, w, 'attack'); ok(Math.abs(k(many) - 1.4) < 1e-6, 'a basic attack between does not break it, and it works the other way round');
  });
  part('The Black Page', () => {
    const F = mk('blackPage', { party: ['mage', 'archer'] }), w = F.W; const n = did(go(F, w, 'frostLance')); ok(w.agPg && w.agPg.id === 'frostLance', 'her first spell is written down'); for (let i = 0; i < 6 && !ev(F, 'agPage').length; i++) { turnTo(F, w); if (!ev(F, 'agPage').length) go(F, w, 'attack'); } const x = ev(F, 'agPage')[0]; ok(x && w.turnN === 3 && near(x.hits[0].dmg, n * 0.5, 0.02), 'on her third turn it goes again: ' + cm(x && x.hits[0].dmg) + ' for ' + cm(n) + ' (turn ' + w.turnN + ')');
    go(F, w, 'stormLattice'); ok(w.agPg.id === 'frostLance', 'another spell does not change it'); go(F, w, 'brace'); go(F, w, 'stormLattice'); ok(w.agPg.id === 'stormLattice', 'after a Brace it does');
  });
  part('Even Count', () => {
    const F = mk('evenCount'), T = mk(null, { on: 'duelist' }), w = F.W; hit(F, w, 'barrage'); hit(T, T.W, 'barrage'); const x = ev(F, 'agCuts')[0], c = ev(T, 'land').find(q => q.counter > 0); ok(x && x.n === 3 && foe(F).marks === 3, 'a Barrage blocked clean: ' + (x && x.n) + ' cuts, ' + foe(F).marks + ' Marks'); ok(x && c && x.dmg === c.counter, 'and together what one counter does: ' + cm(x && x.dmg) + ' and ' + cm(c && c.counter)); const G = mk('evenCount', { up: true }); hit(G, G.W, 'barrage'); ok(near(ev(G, 'agCuts')[0].dmg, c.counter * 1.25), '+5: 25% more');
  });
  part('Far Light', () => {
    const F = mk('farLight'), w = F.W; w.st.crit = 0; hit(F, unit(F, 'hero'), 'barrage'); const x = ev(F, 'follow').filter(e => e.id === 'farLight'); const loose = fightDamage(w, foe(F), { str: LOOSE_STR, arrow: true }, null, 1, F.K); ok(x.length === 1 && Math.abs(x[0].dmg / (x[0].crit ? critMul(w) : 1) / loose - 0.8) < 0.12, 'nobody missed anything: she shoots for ' + cm(x[0] && x[0].dmg) + ' (Loose does about ' + cm(loose) + ')'); hit(F, unit(F, 'hero'), 'barrage', b => (b.i ? 'clean' : 'good')); ok(ev(F, 'follow').length === 1, 'not after one that was only good');
    const G = mk('farLight', { party: ['duelist', 'healer'], bench: ['archer'] }); hit(G, unit(G, 'hero'), 'barrage'); ok(ev(G, 'follow').some(e => e.id === 'farLight' && e.bench), 'from the bench too');
  });
  part('Standing Light', () => {
    const F = mk('standingLight', { party: ['archer', 'healer'] }), T = mk(null, { party: ['archer', 'healer'], on: 'healer' }), h = unit(F, 'hero'), t = unit(T, 'hero'); for (const Z of [F, T]) { menu(Z); unit(Z, 'hero').hp = unit(Z, 'hero').hpMax * 0.3; } for (const Z of [F, T]) go(Z, Z.W, 'blessing', 'clean', unit(Z, 'archer')); ok(h.agPil === 1, 'a song leaves a pillar on the one with the least health'); const a = hit(F, h, 'barrage', 'miss'), b = hit(T, t, 'barrage', 'miss'); ok(Math.abs(a.blows[0].dmg / b.blows[0].dmg - 0.5) < 0.02 && a.blows[1].dmg === b.blows[1].dmg, 'the next hit does half: ' + cm(a.blows[0].dmg) + ' for ' + cm(b.blows[0].dmg) + ', the one after it all');
    const G = mk('standingLight', { party: ['archer', 'healer'], up: true }); go(G, G.W, 'blessing', 'clean', unit(G, 'archer')); ok(G.units.some(u => u.agPil === 2), '+5: two hits');
  });
  part('One Favor', () => {
    const call = Z => Z.choose({ cmd: 'favor' }), T = 'last', own = ArenaGifts.LIST.last.filter(id => id !== 'oneFavor'), has0 = ArenaGifts.has; let got = [];
    ArenaGifts.has = id => got.includes(id); const a0 = ArenaGifts.offer(T), g3 = own.slice(0, 3); got = g3; const a1 = ArenaGifts.offer(T); got = own; const a2 = ArenaGifts.offer(T); got = own.concat('oneFavor'); const a3 = ArenaGifts.offer(T); ArenaGifts.has = has0;
    ok(!a0.includes('oneFavor') && a0.length === 3 && !a1.includes('oneFavor') && a1.length === 2 && a2.join() === 'oneFavor' && !a3.length, 'it is offered once the other five are theirs, on its own');
    const F = mk('oneFavor', { foes: ['golem', 'duskwing', 'moth'] }), w = F.W, E = F.living('enemy'); E.forEach((e, i) => { if (i === 1) e.lockGuard = 9; }); if (F.phase !== 'menu') menu(F); if (F.turn === w) go(F, w, 'attack'); if (F.phase !== 'menu') menu(F); if (F.turn !== w) ok(!call(F), "not on somebody else's turn"); turnTo(F, w);
    const want = E.map(e => Math.round(Math.max(...F.units.concat(F.bench).filter(h => h.side === 'hero').map(h => foreseeDamage(F, h, e, MOVES[KITS[h.kind].ult]))))), hp = E.map(e => e.hp), n0 = E.map(e => ev(F, 'lost').filter(q => q.unit === e).length), acted = F.seen.length;
    ok(call(F), 'on the turn of whoever wears it'); const t0 = F.t; end(F); const x = ev(F, 'agFavorHit'); ok(x.length === 1 && x[0].hits.length === 3 && E.length === 3 && E.every((e, i) => near(hp[i] - e.hp, want[i], 0.001)), 'every enemy is cut once, as hard as the best ultimate there is: ' + want.map(cm).join(', ')); ok(E.every(e => fxHas(e, 'agFavor') && fightLostAhead(e) === 1), 'and the turn order knows about the lost turns');
    ok(!call(F), 'not twice in a fight'); const order = []; run(F, () => { if (F.phase === 'menu') { order.push(F.turn.side); go(F, F.turn, 'attack'); } return E.every((e, i) => ev(F, 'lost').filter(q => q.unit === e).length > n0[i]) || F.t > t0 + 90; });
    const firsts = E.map(e => F.seen.slice(acted).find(q => (q.type === 'turn' || q.type === 'lost') && q.unit === e)); ok(firsts.every(q => q && q.type === 'lost' && q.why === 'agFavor'), 'each loses its next turn, the one that can not be Stunned too'); const later = e => run(F, () => { if (F.phase === 'menu') go(F, F.turn, 'attack'); return F.seen.slice(acted).some(q => q.type === 'turn' && q.unit === e); }); ok(later(E[0]) && !fxHas(E[0], 'agFavor') && !E[0].agLose, 'and only that one');
    const U = mk('oneFavor', { up: true }), u = foe(U); turnTo(U, U.W); const uw = ArenaFavor.best(U, u), uh = u.hp; call(U); end(U); ok(near(uh - u.hp, uw * 1.4, 0.001), '+5: ' + pc((uh - u.hp) / uw) + ' of it');
    const K = mk('oneFavor', { foes: ['golem', 'golem'] }); turnTo(K, K.W); for (const e of K.living('enemy')) e.hp = 5; call(K); run(K, () => K.over); ok(K.over === 'won', 'and it can win the fight'); const none = Object.keys(KITS).find(k => KITS[k].art === 'nobody'); if (none) { const N = mk('oneFavor', { foes: [none] }); turnTo(N, N.W); ok(!call(N) && !ArenaFavor.can(N), 'not against ??? himself'); }
    const B = mk('oneFavor', { foes: ['shellbeast'].filter(k => KITS[k]).concat(KITS.shellbeast ? [] : ['golem']) }); turnTo(B, B.W); const O = autoOptions(B), fav = O.find(q => q.cmd === 'favor'); ok(!KITS[foe(B).kind].boss || fav && fav.v > 0, 'auto-battle knows it against a boss' + (fav ? ', worth ' + cm(fav.v) + ' next to ' + cm((O.find(q => q.cmd !== 'favor') || {}).v || 0) : ''));
    const g = mk('oneFavor'); turnTo(g, g.W); ok(!autoOptions(g).some(q => q.cmd === 'favor'), 'and does not spend it on anything less');
  });
  part('What the menu and auto-battle know', () => {
    const F = mk('oneLight', { party: ['archer', 'healer'] }); turnTo(F, F.W); const v = autoValue(F, F.W, 'lanternToll', 'attack', foe(F), { foe: foe(F) }); ok(isFinite(v) && v > 0, 'auto-battle has a number for it'); for (const id in GEAR) if (GEAR[id].own === 'THE ARENA') { const who = GEAR[id].who || 'hero', Z = mk(id, { party: who === 'mage' ? ['mage', 'archer'] : who === 'healer' ? ['healer', 'archer'] : undefined, seed: 9 }); for (const u of Z.units) u.hp = u.hpMax = u.side === 'hero' ? 4000 : 60000; for (const u of Z.units) if (u.stagMax === 1e6) u.stagMax = 90; const B = botMake(Z, { seed: 4, skill: 0.8, auto: true }), T = 400; let err = ''; try { while (!Z.over && Z.t < T) { botStep(B); Z.step(); Z.events.length = 0; } } catch (e) { err = e.message + ' ' + String(e.stack).split('\n')[1]; } if (err || !Z.over) ok(false, id + ': ' + (err || 'the fight did not end')); } ok(true, 'auto-battle plays a whole fight with each of them');
  });
  console.log(bad ? '\n' + bad + ' WRONG' : '\nall right'); process.exitCode = bad ? 1 : 0;
}
// ---------------------------------------------------------------- the ready-made runs, in the whole game
// --arg=stone+fire for some of them, without it all six. For each: is it a run somebody could have at that point, and does every round start with it,
// with its line-up, health, skills, gear and boons, and go on for a while (auto-battle, pressing in time nine times in ten) without an error
async function runs() {
  Store.canWrite = false; const ALL = ['hero', 'mage', 'duelist', 'archer', 'healer'], NAME = k => KITS[k].name;
  let bad = 0; const ok = (q, m) => { if (!q) bad++; LAB.log((q ? '  ok     ' : '  WRONG  ') + m); }, none = (L, m) => ok(!L.length, m + (L.length ? ': ' + L.join(', ') : ''));
  // boons that do nothing in here (docs/plan/86, section 9)
  const DEAD = 'tithe purse kHatSimon kFinders spareChange kMistLantern openHand blueprint emptyBowl climbRule tlrSeams kDeck kRedBall goodCompany kReceipt dressing openPouch kHatSister sisTwo sisGuard goldTooth bothHalf mercyKnife kRoadStar seaLegs hardBargain followLight grounded groundStake kEelSkin nightVision'.split(' ');
  // what a boon or a piece changes in a fight has to be on whoever holds it
  const has = (M, m) => Object.keys(m || {}).filter(k => { const v = (M || {})[k]; return !(typeof v === 'number' ? v !== FIGHT_MODS[k] : v); });
  // a save that has just finished this area: Ash at the level the tournament is meant for, the others one under
  const save = (T, up = 0) => {
    const S = Bank.story; Object.assign(S, { intro: true, metMage: true, metDuelist: true, metArcher: true, metHealer: T.area > 1, kindle: true, beatShell: true, nestWon: T.area > 1, bearerSword: true, metStranger: true, lessons86: true, metFx: { all: true } });
    for (let i = 1; i <= 6; i++) { S['cleared' + i] = i <= T.area; S['reach' + i] = i <= T.area ? 3 : 0; } for (const id in COACH) S['taught.' + id] = true;
    for (const k of ALL) { const R = Levels.own(k); R.lv = T.lv + up - (k === 'hero' ? 0 : 1); R.xp = 0; for (const s of ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit']) R.gain[s] = lvAvgGain(k, s, R.lv) || 0; } applyArts();
  };
  for (const T of ARENA.filter(q => !LAB.arg || LAB.arg.split('+').includes(q.id))) {
    save(T); const R = ArenaReady[T.id].make(), kinds = ['hero'].concat(R.party.map(p => p.kind)), of = k => (k === 'hero' ? R : R.party.find(p => p.kind === k)), D = AR_READY[T.id];
    LAB.log(T.name + ', "' + R.name + '": ' + kinds.map(k => NAME(k) + ' ' + of(k).hpMax).join(', ') + '. ' + R.boons.length + ' boons');
    ok(R.ready === true && R.id === T.id && R.area === T.area && Arena.name(R) === D.name, 'its id, name and area'); ok(uiWrapLines(R.plays, 282).length <= 2 && !/[\u2013\u2014;]/.test(R.plays + R.name), 'how to play it fits on two lines');
    none(Object.keys(D.who).filter(k => !kinds.includes(k)).concat(T.area < 2 && kinds.includes('healer') ? ['healer'] : []), 'everybody in the line-up has joined by then');
    none(D.boons.filter(e => { const B = BOONS[boonId(e)], w = boonWho(e); return !B || B.gone || B.sable || B.own || B.from === 'secret' || DEAD.includes(boonId(e)) || (B.party ? !!w : !w || !kinds.includes(w) || !B.any && !boonFor(boonId(e), w)) || D.boons.filter(q => q === e).length > boonMax(boonId(e)); }), 'its boons are all real, normal ones and belong to the right fighter');
    none(kinds.flatMap(k => { const W = D.who[k], lv = T.lv - (k === 'hero' ? 0 : 1), late = id => { const L = (LEARN[k] || {})[id]; return L && L.lv && L.lv > lv; }, S = W.arts.split(' '); return S.filter(id => !MOVES[id] || !ARTS[k].skills.includes(id) || late(id)).concat(S.length > ARTS[k].max ? ['too many for ' + NAME(k)] : [], !ARTS[k].ults.includes(W.ult) || late(W.ult) ? [W.ult] : []); }), 'they know all those skills and ultimates at level ' + T.lv);
    none(kinds.flatMap(k => { const L = of(k).gear, W = D.who[k].gear.split(' '); return L.filter(p => { const G = GEAR[p.id]; return G.relic || G.own || G.gone || (G.slot === 'weapon' && (G.who || 'hero') !== k) || p.slot !== G.slot || p.lv > 5; }).map(p => p.id).concat(L.length === 3 && W.length === 3 && new Set(L.map(p => p.slot)).size === 3 ? [] : [NAME(k) + "'s three pieces"]); }), 'a weapon, armor and a charm each, none of them a prize');
    none(kinds.filter(k => of(k).hpMax !== fighterWith(k, of(k).gear).hp), 'their health is what they have in that gear at that level');
    { const m = MOVES[(R.by || {}).id], g = m ? m.blows.filter(b => b.input === 'guard').length : 0; ok(m && R.by.n >= 1 && R.by.n <= g && KITS[R.by.kind] && (KITS[R.by.kind].moves || []).includes(R.by.id), 'it ended on hit ' + (R.by || {}).n + ' of ' + g + ' of ' + (m && m.name) + ', by ' + (KITS[(R.by || {}).kind] || {}).name); }
    const mine = JSON.stringify(Bank.arts); Arena.start(T, R); const G = Arena.on.G, L = arRounds(T);
    for (let i = 0; i < L.length; i++) {
      const e0 = LABERR.length; G.round = i; for (const m of [G.s].concat(G.s.party)) m.hp = m.hpMax; Arena.on = { kind: 'row', T, G, i, R: L[i] }; Arena.fight(); render(App.F.t); const F = App.F, U = F.units.filter(u => u.side === 'hero').concat(F.bench || []), u = k => U.find(q => q.kind === k), miss = [];
      if (!F.units.some(q => q.side === 'enemy' && q.hp > 0)) miss.push('no enemy'); if (F.units.filter(q => q.side === 'hero').length !== 3 || U.length !== kinds.length) miss.push('line-up');
      for (const k of kinds) { const q = u(k), M = Object.assign({}, F.mods, q.mods); if (q.hpMax !== of(k).hpMax) miss.push(k + ' health'); if (KITS[k].skills.slice().sort().join() !== R.arts[k].skills.slice().sort().join() || KITS[k].ult !== R.arts[k].ult) miss.push(k + ' skills'); for (const p of of(k).gear) miss.push(...has(M, Object.assign({}, GEAR[p.id].fx, p.lv >= 5 ? GEAR[p.id].fx5 : null)).map(x => k + ' ' + p.id + '.' + x)); }
      for (const e of R.boons) { const B = boonOf(e), w = boonWho(e); miss.push(...has(w ? u(w).mods : F.mods, B.mod).map(x => e + '.' + x)); }
      LAB.B = botMake(F, { seed: 3 + i, skill: 0.9, auto: true }); const t0 = F.t; try { LAB.run(F.t + (LAB.arg.includes('long') ? 60 : 16), { every: 3, scale: 0.1 }); } catch (e) { miss.push('stopped: ' + e.message); } LAB.film.length = 0; if (F.t - t0 < 10 && !F.over) miss.push('it stood still'); if (LABERR.length > e0) miss.push(LABERR.length - e0 + ' errors');
      none(miss, 'round ' + (i + 1) + ', ' + L[i].name + ' (' + Math.round(F.t - t0) + ' s, ' + F.units.filter(q => q.side === 'enemy').map(q => Math.round(100 * q.hp / q.hpMax) + '%').join(' and ') + ' left of the enemy)');
    }
    Arena.quit(); ok(!Arena.own && JSON.stringify(Bank.arts) === mine, 'afterwards the player has their own skills again');
    // somebody far below it, and somebody far above
    for (const up of [-T.lv + 1, 40 - T.lv]) { save(T, up); const Q = ArenaReady[T.id].make(); Arena.start(T, Q); Arena.fight(); ok(App.F && KITS.hero.skills.length > 0 && Q.hpMax > 0 && ['hero'].concat(Q.party.map(p => p.kind)).every(k => KITS[k].ult), 'it works at level ' + (T.lv + up) + ' too (Ash ' + Q.hpMax + ' health, ' + KITS.hero.skills.length + ' skills)'); Arena.quit(); }
  }
  LAB.log(bad ? '\n' + bad + ' WRONG' : '\nall right');
}
