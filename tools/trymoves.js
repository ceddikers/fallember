'use strict';
// TRY THE MOVES (2026-12-28, docs/plan/91-every-move-again-ash.md): every attack, skill and ultimate of one fighter, in the
// order they are learned, played by the player on the real engine, screen and sound. Open Try-Moves.html (index.html#try-ash).
// Space or a click is the press, as in the game. Nothing is saved. &ash=old in the address: his older moves as they looked before.
(() => {
  const WHO = { '#try-ash': 'hero', '#try-sophie': 'mage', '#try-simon': 'duelist', '#try-tess': 'archer', '#try-celestia': 'healer' }[location.hash] || 'hero', TAG = { hero: 'ash', duelist: 'simon', archer: 'tess', healer: 'celestia' }[WHO], OLD = !!TAG && new RegExp('[?&]' + TAG + '=old\\b').test(location.search), NEW = ['runawayBlade', 'ashfall', 'splitSecond', 'everyEmber', 'thinIce', 'cloudNine', 'closedBook', 'smallWorld', 'tripleAxel', 'blackIce', 'partyOfOne', 'brilliant', 'joyride', 'timber', 'longShot', 'runWild', 'holdOnTight', 'openTheDoor', 'lighthouse', 'asLoud'], KEYS = WHO === 'mage' || WHO === 'healer';
  Store.canWrite = false; Settings.sound = true; Settings.music = false; Settings.practice = false; document.title = 'Fallember · Try the moves';
  const $ = id => document.getElementById(id), NAME = WHO === 'hero' ? HERO_DEFAULT : CAST_NAMES[WHO], T = ARTS[WHO], lv = id => (LEARN[WHO][id] || {}).lv || 1;
  const by = L => [...new Set(L)].filter(id => MOVES[id]).sort((a, b) => lv(a) - lv(b));
  // (2026-12-29) what Tess learned from monsters; the attack somebody runs in with on a swap; and what they do after an ally's move. The last two need no press
  const STUDY = WHO === 'archer' ? [...new Set(Object.values(LORE).map(o => o.move))].filter(id => MOVES[id]) : [], TAG_IN = COMEIN.IDS[WHO] ? [COMEIN.IDS[WHO]] : [], FU = { hero: { fanFlames: 'Fan the Flames' }, duelist: { cutIn: 'Cut In', secondBlade: 'Second Blade' }, archer: { coverFire: 'Cover Fire', openShot: 'Open Shot' }, mage: { looseMagic: 'Loose Magic' }, healer: { answerLight: 'Answering Light' } }[WHO] || {};
  const groups = { Attack: [KITS[WHO].basic], Skills: by(T.skills), 'Study moves': STUDY, Ultimates: by(T.ults), 'Tag-out': TAG_IN, 'Follow-ups': Object.keys(FU) }, ids = Object.values(groups).flat(), of = id => (FU[id] ? { name: FU[id], blows: [], hint: ((typeof BOONS !== 'undefined' && BOONS[id]) || {}).text || { cutIn: 'When an ally breaks an enemy, Simon follows up for free.', coverFire: 'Tess follows up on Studied enemies, even from the bench.' }[id] } : MOVES[id]);
  const when = id => FU[id] ? "After an ally's move" : TAG_IN.includes(id) ? 'On a swap' : STUDY.includes(id) ? 'Learned from: ' + LORE[loreOf(id)].name : id === KITS[WHO].basic ? 'Every turn, free' : /^call[A-Z]/.test(id) ? 'From the Arena' : (T.ults.includes(id) && !(LEARN[WHO][id] || {}).lv) ? (id === KITS[WHO].ult ? 'From the start' : 'From the story') : lv(id) > 1 ? 'Level ' + lv(id) : 'From the start';
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="ability-tests/combat.css"><link rel="stylesheet" href="ability-tests/ultimates.css"><style>#game{pointer-events:auto;cursor:pointer}#moves b{float:right;font:700 10px system-ui;letter-spacing:.08em;color:#24141a;background:#ffc88e;border-radius:3px;padding:2px 5px}#say{color:#ffdcb4;min-height:1.4em;margin:0}footer label{display:flex;gap:6px;align-items:center;cursor:pointer}</style>');
  document.body.insertAdjacentHTML('beforeend', `<aside><div class="brand">Fallember</div><h1>${NAME}</h1><nav id="moves" aria-label="Moves"></nav></aside><main>
    <header><div class="title"><span id="cast"></span><strong id="now"></strong></div><button id="prev" aria-label="Previous move">◀</button><button id="again">Again (R)</button><button id="next" aria-label="Next move">▶</button><button id="play">▶ Watch them all</button></header>
    <p id="say"></p><div id="stage"></div>
    <footer><select id="foe" aria-label="Enemy"><option value="golem">One big enemy</option><option value="tuskers">Three enemies</option></select><label><input type="checkbox" id="bot"> Press for me</label><label><input type="checkbox" id="slow"> Half speed</label>${TAG ? '<label><input type="checkbox" id="old"' + (OLD ? ' checked' : '') + '> Older moves as they were</label>' : ''}<span id="note" role="status"></span></footer></main>`);
  const cv = App.canvas = $('game'); $('stage').append(cv); cv.width = 1280; cv.height = 720; App.ctx = cv.getContext('2d'); App.live = true;
  let at = 0, f = null, on = false, all = false, last = performance.now();
  for (const [g, L] of Object.entries(groups)) { if (!L.length) continue; const h = document.createElement('h2'); h.textContent = g; $('moves').append(h);
    for (const id of L) { const b = document.createElement('button'), s = document.createElement('small'); b.dataset.move = id; b.textContent = of(id).name; if (NEW.includes(id)) { const n = document.createElement('b'); n.textContent = 'NEW'; b.append(n); } s.textContent = when(id); b.append(s); b.onclick = () => { all = false; go(ids.indexOf(id)); b.blur(); }; $('moves').append(b); } }
  // what to press, for each kind of move
  const how = (id, m) => { if (FU[id] || TAG_IN.includes(id)) return 'No press. Just watch.'; const B = m.blows || [], is = k => B.some(b => b.input === k); return m.scene && m.scene.keys || m.scene && !m.scene.film ? 'Type the keys at the start. The rest plays by itself.' : WHO === 'mage' ? 'Press each key on your keyboard as the ball lands on it. The hits come by themselves.' : is('string') ? 'Type the keys as they appear.' + (is('q') ? ' Then press Q on each hit.' : '') : is('q') ? 'Press Q on each hit.' : WHO === 'healer' ? 'Press each key on its beat.' : is('hold') ? 'Hold Space, or the mouse button, and let go in the green part.' : m.ally ? '' : 'Press Space, or click the picture, on each hit.'; };
  const LETTER = a => !!a && a.blows.some(b => b.def.input !== 'auto' && !b.grade || a.pc && !a.pc.done);
  function setup(i) {
    if (typeof PairScene !== 'undefined') { if (PairScene.S && PairScene.S.ported) PairScene.back(View); PairScene.S = null; } GlossNote.q.length = 0; GlossNote.cur = null;
    at = i; const id = ids[i], m = of(id), tag = TAG_IN.includes(id), pal = WHO === 'duelist' ? 'mage' : 'duelist';
    const price = m.ult ? 'Full ring' : m.resCost ? m.resCost + ' Resonance' : m.cost ? m.cost + ' Focus' : '';
    $('cast').textContent = [when(id), price].filter(Boolean).join(' · '); $('now').textContent = m.name;
    for (const b of $('moves').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.move === id); if (innerWidth > 800) $('moves').querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest' });
    $('say').textContent = [SkillPreview.tips[id] || m.hint, how(id, m)].filter(Boolean).join(' ');
    App.fight = $('foe').value; const def = withParty(FIGHTS[App.fight], [{ kind: tag ? pal : WHO === 'hero' ? 'mage' : WHO }], tag ? [{ kind: WHO }] : []); if (tag) def.comeIn = true; App.screen = 'fight'; App.wall = App.uiT = App.overAt = 0; Stage.use(fieldFor(def, null));
    const F = App.F = makeFight(def, { seed: 5 + i, windows: 'normal' }), me = F.units.concat(F.bench || []).find(u => u.kind === WHO && u.side === 'hero'), out = tag ? F.units.find(u => u.kind === pal) : null; F.firstTry = null;
    for (const u of F.units.concat(F.bench || [])) { u.hp = u.hpMax = Math.max(99999, u.hpMax); if (u.side === 'hero') { if (id === 'mend') u.hp = Math.round(u.hpMax * 0.4); u.od = OD_MAX; u.focus = FOCUS_MAX; if (WHO === 'healer') { u.hp = Math.round(u.hpMax * 0.45); if (u.chimeMax) u.chime = u.chimeMax; if (u !== me && id === 'vigil') { u.hp = 0; u.down = true; } } } }
    if (id === 'firebreak' || id === 'splitSecond') me.heat = TWO_EMBERS;
    if (WHO === 'duelist' && (m.blows || []).some(b => b.reap)) for (const u of F.living('enemy')) { u.marks = 4; u.gold = 1; }
    if (id === 'secondBlade') for (const u of F.living('enemy')) u.marks = 3; if (id === 'looseMagic' && me.echoes) { me.echoes.length = 0; me.echoes.push('fire'); }
    F.turn = out || me; F.gapT = Infinity; View.reset(F); Fx.clear(); Menu.reset(); const q = [], press = F.press; F.press = (k, t) => { press(k, t); q.push([k, t]); };
    f = { F, me, out, id, q, bot: botMake(F, { skill: 1, seed: 5 }), acc: 0, began: false, end: 0 }; render(0);
  }
  function go(i) { Sfx.start(); setup((i + ids.length) % ids.length); on = true; last = performance.now(); $('note').textContent = ''; $('play').textContent = all ? '■ Stop' : '▶ Watch them all'; }
  function press(k) { if (on && f && f.F.phase === 'act' && !$('bot').checked && !all) f.F.press(k, f.F.t + f.acc); }
  // one of their follow-ups, by itself (what would have set it off isn't shown)
  function follow(F, u, id) {
    const E = F.living('enemy'), d = WHO === 'mage' ? { mag: 1.4, el: 'fire' } : WHO === 'healer' ? { mag: 1.8 } : { str: 1.5, el: WHO === 'hero' ? 'fire' : null }; if (id !== 'cutIn') return followHit(F, id, u, E[0], d, 0.5);
    const path = E.slice(0, 3), end = (path.length - 1) * FOLLOW.cutIn.link; path.forEach((q, k) => followHit(F, id, u, q, d, 0.5 + k * FOLLOW.cutIn.link, { more: () => ({ link: k, path, end, gold: true }) }));
  }
  function tick(dt) {
    const F = f.F, v = $('slow').checked ? 0.5 : 1; App.wall += dt; App.uiT += dt; f.acc += dt * v * View.rate(F.t + f.acc);
    while (f.acc >= STEP) {
      if (!f.began && f.out) { f.began = true; F.ciAt = null; F.ciN = 9; F.phase = 'menu'; F.swap(f.out, f.me); f.a = F.act; }
      if (!f.began && FU[f.id]) { f.began = true; follow(F, f.me, f.id); f.until = F.t + 1.9; }
      if (!f.began) { const m = MOVES[f.id]; fightStart(F, f.me, f.id, m.ally ? ((KEYS || STUDY.includes(f.id) && !m.self) && f.id !== 'vigil' ? F.units.find(u => u.kind === 'hero') : f.me) : F.living('enemy')[0]); f.began = true; }
      if (F.phase === 'act' && ($('bot').checked || all)) botStep(f.bot);
      for (let j = f.q.length - 1; j >= 0; j--) { const [k, t] = f.q[j]; if (t <= F.t + STEP) { if (k !== 'release') View.press(k, t); f.q.splice(j, 1); } }
      F.step(); if (F.act) f.a = F.act; f.acc -= STEP;
      if (!F.act && !f.end && !(F.t < f.until) && !(f.out && !f.a)) { F.gapT = Infinity; if (f.out) F.phase = 'gap'; f.end = App.wall + 1.3; const g = ((f.a || {}).blows || []).filter(b => b.def.input && b.def.input !== 'auto').map(b => b.g || b.grade || b.q), n = k => g.filter(x => x === k).length;
        if (g.length && g.some(Boolean)) $('note').textContent = n('clean') + ' of ' + g.length + ' clean' + (n('good') ? ', ' + n('good') + ' good' : ''); }
    }
    const t = F.t + f.acc; View.update(t); render(t); if (f.end && App.wall > f.end) { if (all) { if (at + 1 < ids.length) go(at + 1); else { all = on = false; go(0); } } else if (App.wall > f.end + 1) on = false; }
  }
  $('again').onclick = () => { go(at); $('again').blur(); }; $('prev').onclick = () => { all = false; go(at - 1); $('prev').blur(); }; $('next').onclick = () => { all = false; go(at + 1); $('next').blur(); };
  $('play').onclick = () => { $('play').blur(); if (all) { all = on = false; $('play').textContent = '▶ Watch them all'; } else { all = true; go(0); } }; $('foe').onchange = () => { go(at); $('foe').blur(); };
  if ($('old')) $('old').onchange = () => { location.href = 'index.html' + ($('old').checked ? '?' + TAG + '=old' : '') + '#try-' + TAG; };
  addEventListener('keydown', e => { if (e.ctrlKey || e.altKey || e.metaKey) return; if (e.code === 'Space') { e.preventDefault(); if (e.repeat) return; if (on && !(f && f.end)) { if (!KEYS) press('act'); } else go(at); } else if (/^Key[QWERASDF]$/.test(e.code) && on && f && f.F.phase === 'act' && !f.end && !all && !$('bot').checked && LETTER(f.F.act) && !(e.code === 'KeyR' && f.F.act.blows.every(b => ['q', 'press', 'act', 'hold', 'auto', undefined].includes(b.def.input)) && !f.F.act.pc)) { e.preventDefault(); if (!e.repeat) press(e.code[3].toLowerCase()); } else if (e.code === 'KeyR') go(at); });
  addEventListener('keyup', e => { if (e.code === 'Space') { e.preventDefault(); press('release'); } });
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (on && !(f && f.end)) { if (!KEYS) press('act'); } else go(at); }); cv.addEventListener('pointerup', () => press('release'));
  (function frame(now) { const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (on) { try { tick(dt); } catch (e) { on = false; console.error(ids[at], e); $('note').textContent = 'This move stopped with an error: ' + e.message; } } uikitFrameEnd(); requestAnimationFrame(frame); })(performance.now());
  setup(Math.max(0, ids.indexOf(new URLSearchParams(location.search).get('move')))); $('note').textContent = 'Pick a move on the left'; window.TryMoves = { ids, go: id => go(ids.indexOf(id)), get f() { return f; } };
})();
