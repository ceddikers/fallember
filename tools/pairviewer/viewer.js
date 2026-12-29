'use strict';
// THE PAIR MOVES, ALL ON ONE PAGE (2026-12-29). The user: "can you create an html to view all?" The ten pair moves and All of Us, played by the real game:
// its engine, its screen, its sound. Nothing is recorded, so a move that is changed is changed here too, and nothing is saved.
//   Pair-Moves.html (index.html#pair-moves). ?move=allOfUs opens on that one.
// The scenes are drawn from their own clock (js/pairkit.js), so any moment can be gone to: forwards by running on without drawing, backwards from the start.
// The bar counts from the start of the scene. The row of keys comes before it.
// The small pictures are <move>.jpg beside this file. tools/pairviewer/stills.js takes them again.
(() => {
  const ALL = ['firestorm', 'crossfire', 'sunfall', 'dawnbreak', 'rimeSpiral', 'thunderline', 'tideHymn', 'arrowstep', 'greatBell', 'nightHunt', 'allOfUs'].filter(id => MOVES[id]), TEAM = 'allOfUs';
  const CREW = ['mage', 'duelist', 'archer', 'healer'], nameOf = k => (k === 'hero' ? HERO_DEFAULT : CAST_NAMES[k]), HERE = 'tools/pairviewer/', $ = id => document.getElementById(id);
  const whoIn = id => (id === TEAM ? ['hero', ...CREW] : [MOVES[id].who, MOVES[id].pair.who]);
  // (the player's own settings, for the battle speed and how much moves; read, never written)
  Store.canWrite = false; Store.load(); Object.assign(Settings, { sound: true, music: false, practice: false, windows: 'normal', keys: {} }); window.TEAM_ON = true;
  Bank.story.bonds = Object.assign({}, Bank.story.bonds, { moves: Object.keys(PAIR_MOVES) });
  FIGHTS.pairOne = Object.assign({}, FIGHTS.golem, { name: 'Pair moves' });
  FIGHTS.pairThree = { name: 'Pair moves', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [[430, 14], [500, -16], [560, 6]].map(([x, y], i) => ({ kind: 'tusker', name: 'Tusker ' + 'ABC'[i], x, y: FIGHT_Y + y })) };
  // where the parts of All of Us begin
  const PARTS = [['camp', 'Campfire'], ['ride', 'Charge'], ['both', 'Partners'], ['give', 'Into the fire'], ['climb', 'The knight'], ['swing', 'The swing'], ['road', 'Down the sword'], ['over', 'The last cut'], ['sit', 'Evening']];
  document.title = 'Fallember · Pair moves';
  // (Esc opens nothing here, so it may leave full screen at once; and the line with the fight's own keys stays away)
  lockEsc = () => {}; uiKeys = () => 0;

  // ---------------------------------------------------------------- the page
  // words in the game's own letters
  const px = (s, k = 2, o = {}) => { const T = textArt(s, FONTS[o.font || 'M'], 1, o.track || 0, o.color || '#f4e6cc', undefined, false), c = document.createElement('canvas'); c.className = 'px'; c.width = T.c.width; c.height = T.c.height; c.getContext('2d').drawImage(T.c, 0, 0); c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', s); return c; };
  const face = k => `<img src="${PORTRAIT_ART['face.' + k + '.normal.20'][2]}" alt="">`, svg = d => `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICON = { play: 'M4 2l12 7-12 7z', stop: 'M4 2h4v14H4zM10 2h4v14h-4z', prev: 'M3 2h3v14H3zM16 2v14L6 9z', next: 'M12 2h3v14h-3zM2 2v14l10-7z', full: 'M2 2h6v2H4v4H2zM10 2h6v6h-2V4h-4zM2 10h2v4h4v2H2zM14 10h2v6h-6v-2h4z' };
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = HERE + 'viewer.css'; document.head.append(css);
  const pick = (id, label, L) => `<div class="set"><b>${label}</b><div class="pick" id="${id}" role="group" aria-label="${label}">${L.map(([v, s]) => `<button data-v="${v}">${s}</button>`).join('')}</div></div>`;
  document.body.insertAdjacentHTML('beforeend', `<nav id="list" aria-label="Pair moves"><h1></h1></nav><main id="show">
    <div id="stage"><button id="big"><span><i></i></span></button><div id="wait" role="status"></div><div id="keys" hidden>${QWER.map(k => `<button data-k="${k}">${k.toUpperCase()}</button>`).join('')}</div></div>
    <div id="bar"><div class="row main"><button class="ico" id="prev" aria-label="Previous move" title="Previous move (↑)">${svg(ICON.prev)}</button><button class="ico" id="play" title="Play or pause (Space)"></button><button class="ico" id="next" aria-label="Next move" title="Next move (↓)">${svg(ICON.next)}</button>
      <div id="track" role="slider" tabindex="0" aria-label="Time" aria-valuemin="0" title="Jump 5 seconds with ← and →"><div class="done"></div><div id="ticks"></div><div class="knob"></div></div><div id="time"></div><button class="ico" id="full" aria-label="Full screen" title="Full screen (F)">${svg(ICON.full)}</button></div>
    <div class="row" id="team" hidden><div class="set"><b>Go to</b><div class="pick" id="parts" role="group" aria-label="Go to a part"></div></div>
      <div class="set end"><b>With Ash</b><div class="pick" id="crew" role="group" aria-label="Who is in the party">${CREW.map(k => `<button data-v="${k}" aria-label="${nameOf(k)}">${face(k)}<span>${nameOf(k)}</span></button>`).join('')}</div></div></div>
    <div class="row">${pick('speed', 'Speed', [['1', 'Normal'], ['0.5', 'Half'], ['0.25', 'Quarter']])}${pick('foes', 'Enemies', [['pairThree', 'Three'], ['pairOne', 'One']])}${pick('hands', 'Keys', [['bot', 'Pressed for me'], ['me', "I'll press them"]])}
      <div class="set end">${`<div class="pick"><button id="row" aria-pressed="false" title="Goes on to the next move when one is over">Play all in a row</button><button id="music" aria-pressed="false">Music</button></div>`}<label class="set"><b>Sound</b><input type="range" id="vol" min="0" max="100" value="80" aria-label="Sound"></label></div></div></div></main>`);
  $('list').querySelector('h1').append(px('Pair moves', 3, { color: '#ffc062' }));
  for (const id of ALL) {
    const b = document.createElement('button'), W = whoIn(id), T = id === TEAM ? ['#ffb04a', '#c8283a'] : W.map(k => PC_TONES[k][2]); b.className = 'mv' + (id === TEAM ? ' team' : ''); b.dataset.id = id; b.style.setProperty('--a', T[0]); b.style.setProperty('--b', T[1]);
    b.innerHTML = `<span class="shot"><img class="still" src="${HERE + id}.jpg" alt=""></span><span class="txt"><span class="name"></span><span class="who">${W.map(face).join('')}${id === TEAM ? 'Everyone' : W.map(nameOf).join(' and ')}</span></span>`;
    b.querySelector('.name').append(px(MOVES[id].name)); b.setAttribute('aria-label', MOVES[id].name + ', ' + (id === TEAM ? 'everyone' : W.map(nameOf).join(' and '))); b.onclick = () => { open(id); go(); }; $('list').append(b);
  }
  const cv = App.canvas = $('game'); $('stage').prepend(cv); App.ctx = cv.getContext('2d'); App.live = true; cv.tabIndex = -1; cv.removeAttribute('aria-label');
  const fit = () => { const r = cv.getBoundingClientRect(), k = window.devicePixelRatio || 1, w = Math.max(320, Math.round(r.width * k)), h = Math.max(180, Math.round(r.height * k)); if (cv.width === w && cv.height === h) return; cv.width = w; cv.height = h; view.s = Math.min(w / VW, h / VH); view.ox = Math.round((w - VW * view.s) / 2); view.oy = Math.round((h - VH * view.s) / 2); if (M) draw(); };

  // ---------------------------------------------------------------- the sound: its volume, and everything that is ringing cut off when the time jumps
  let out = null, scoring = false; const ringing = new Set();
  function sound() {
    if (!Sfx.ac) { Sfx.start(); const ac = Sfx.ac; if (!ac) return; out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
      for (const f of ['createBufferSource', 'createOscillator', 'createConstantSource']) { const was = ac[f]; ac[f] = function () { const n = was.apply(ac, arguments); if (!scoring) { ringing.add(n); n.addEventListener('ended', () => ringing.delete(n)); } return n; }; } }
    level();
  }
  function level() { const v = $('vol').value / 100, ac = Sfx.ac; Settings.sfxVol = v * 10; if (!ac) return; Sfx.out.gain.setTargetAtTime(0.55 * v, ac.currentTime, 0.02); if (Chimes.vol) Chimes.vol.gain.value = v; out.gain.setTargetAtTime(Settings.music ? 0.6 * v : 0, ac.currentTime, 0.05); }
  function hush() { const ac = Sfx.ac; if (!ac) return; const g = Sfx.out.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0, t); for (const n of ringing) try { n.stop(); } catch (e) { /* not begun yet */ } ringing.clear(); g.setTargetAtTime(0.55 * $('vol').value / 100, t + 0.03, 0.02); }
  const still = () => { const ac = Sfx.ac; if (ac && ac.state !== 'closed') { if (on && !busy && !holding && !document.hidden) ac.resume(); else ac.suspend(); } };          // (paused, the sounds stop where they are and go on from there)
  function score() { if (!Sfx.ac || !out) return; scoring = true; try { Score.want(Settings.music ? 'fight' : null, Sfx.ac, out); Score.update(); } catch (e) { console.warn('music', e); } finally { scoring = false; } }

  // ---------------------------------------------------------------- a move, from its first frame
  let id = null, M = null, on = false, busy = 0, holding = false, inRow = false, speed = 1, foes = 'pairThree', me = false, crew = CREW.slice(), last = 0, shown = '', aim = 0, held = null, bigAt = -1e9;
  // (the knight of All of Us takes a few seconds to put together: kept while it's for the same people)
  let knightFor = '', keep = false; const drop = Knight.drop; Knight.drop = function () { if (!keep) return drop.apply(this, arguments); };
  function begin() {
    const m = MOVES[id], team = id === TEAM; keep = team && knightFor === crew.join(); knightFor = team ? crew.join() : '';
    if (PairScene.S && PairScene.S.ported) PairScene.back(View); PairScene.S = null; GlossNote.q.length = 0; GlossNote.cur = null; Coach.on = null; hush();
    const mates = team ? crew : [...new Set([...whoIn(id), ...CREW])].filter(k => k !== 'hero').slice(0, 2), def = withParty(FIGHTS[foes], mates.slice(0, 2).map(kind => ({ kind })), mates.slice(2).map(kind => ({ kind })));
    App.fight = foes; FIGHTS[foes].name = m.name; App.screen = 'fight'; App.runKind = null; App.auto = App.blurred = false; App.wall = App.uiT = App.overAt = App.acc = 0; Stage.use(fieldFor(def, null)); const F = App.F = makeFight(def, { seed: 1, windows: 'normal' }); F.firstTry = null;
    for (const u of F.units.concat(F.bench || [])) { u.od = OD_MAX; u.focus = FOCUS_MAX; if (u.side === 'enemy') u.hp = u.hpMax = 60000; u.next = u.side === 'hero' && u.kind === m.who ? 0.01 : Math.max(1, u.next || 1); }
    if (!team && KITS[m.who].skills && !KITS[m.who].skills.includes(id)) KITS[m.who].skills.push(id);
    View.reset(F); Fx.clear(); Menu.reset(); let n = 0; while (!(F.phase === 'menu' && F.turn && F.turn.kind === m.who) && n++ < 1200) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); F.step(); }
    const q = [], press = F.press; F.press = (k, t) => { press(k, t); q.push([k, t]); };
    F.choose({ cmd: team ? 'team' : 'skill', move: id, target: F.living('enemy')[0].id }); if (!F.act || F.act.move !== MOVES[id]) throw new Error('the move did not start');
    keep = team; M = { F, a: F.act, q, bot: botMake(F, { seed: 1, skill: 1 }), acc: 0, end: 0, over: false }; View.update(F.t);
    M.len = psOf(M.a.move).len;
  }
  const at = () => M.F.t + M.acc - M.a.t0;          // seconds into the scene (under 0 while the keys are up)
  const typing = () => me && !busy && M && M.F.act === M.a && M.a.pc && !M.a.pc.done;
  // one step of the engine
  function step(quiet) {
    const F = M.F; if (F.act === M.a && !typing()) botStep(M.bot);
    for (let j = M.q.length - 1; j >= 0; j--) { const [k, t] = M.q[j]; if (t <= F.t + STEP) { if (k !== 'release' && !quiet) View.press(k, t); M.q.splice(j, 1); } }
    F.step(); if (F.act !== M.a && !M.end) { F.gapT = Infinity; M.end = F.t + 0.9; } if (M.end && F.t >= M.end) M.over = true;
  }
  const drawing = () => 'The knight is being drawn… ' + Math.round(100 * (1 - Knight.wait / Math.max(1, Knight.L.size))) + '%';
  const unready = () => id === TEAM && !Knight.ready() && at() > MOVES[TEAM].scene.C.give;
  function draw() { UI.keyHits = []; uikitFrameStart(); try { render(M.F.t + M.acc); } finally { uikitFrameEnd(); } }
  function tick(dt) {
    if (unready()) { if (!holding) { holding = true; still(); } $('wait').textContent = drawing(); return; } if (holding) { holding = false; $('wait').textContent = ''; still(); }
    App.wall += dt; App.uiT += dt; let left = dt * speed; while (left > 1e-6) { const d = Math.min(left, 0.04); left -= d; M.acc += d * View.rate(M.F.t + M.acc); while (M.acc >= STEP && !M.over) { step(); M.acc -= STEP; } }
    View.update(M.F.t + M.acc); draw(); if (M.over) done();
  }
  function done() { const i = ALL.indexOf(id) + 1; if (inRow && i < ALL.length) { open(ALL[i]); go(); return; } if (inRow) { inRow = false; $('row').setAttribute('aria-pressed', false); } on = false; still(); cover('Again'); paint(); }

  // ---------------------------------------------------------------- playing it
  function cover(word) { const s = $('big').firstElementChild; s.replaceChildren(document.createElement('i'), px(word, cv.clientWidth < 700 ? 2 : 3)); $('big').setAttribute('aria-label', word === 'Again' ? 'Play again' : 'Play ' + word); $('big').hidden = false; }
  function broke(e) { on = false; busy = 0; still(); console.error(id, e); $('wait').textContent = MOVES[id].name + ' stopped with an error: ' + e.message; paint(); }
  function open(k) {
    const T = document.querySelector(`.mv[data-id="${k}"]`); id = k; on = false; busy = 0; holding = false; $('wait').textContent = ''; for (const c of ['--a', '--b']) document.documentElement.style.setProperty(c, T.style.getPropertyValue(c));
    for (const b of document.querySelectorAll('.mv')) b.setAttribute('aria-pressed', b === T); T.scrollIntoView({ block: 'nearest' });
    try { begin(); ticks(); draw(); cover(MOVES[k].name); } catch (e) { broke(e); } still(); paint(); room();
  }
  function go() { if (!M) return; if (M.over) { try { begin(); } catch (e) { return broke(e); } } on = true; $('big').hidden = true; sound(); still(); last = performance.now(); paint(); }
  const pause = () => { on = false; if (holding) { holding = false; $('wait').textContent = ''; } still(); paint(); };
  const toggle = () => { if (held != null) { held = !held; paint(); } else if (on) pause(); else go(); };          // (held: the knob is in the hand, and this is what it goes on with)
  // to a moment: run on to it without drawing, from the start if it has gone by. A few hundredths of a second at a time, so the page still answers.
  // The picture is drawn at the start and again just before the scene opens: the enemies are measured from it for the way they fall (DuoJuggle).
  const opening = () => { const S = PairScene.S, a = M.a; return S ? (S.ported || S.returned ? 1e9 : PairScene.portAt(S) + PS_CLOSE - M.F.t) : a.pc && !a.pc.done ? 1e9 : PairScene.portAt({ P: psOf(a.move), t0: a.t0 }) + PS_CLOSE - M.F.t; };
  async function seek(T) {
    if (!M) return false; T = aim = clamp(T, 0, M.len - 0.05); if (!busy && at() >= T && T > M.len - 0.06) { last = performance.now(); still(); paint(); return true; }          // (there already: the end)
    const mine = busy = (seek.n = (seek.n || 0) + 1), t0 = performance.now(), snd = Settings.sound; let n = 0; still(); hush();
    try {
      Settings.sound = false; if (M.over || T < at()) { begin(); draw(); } $('big').hidden = true;
      while (at() < T - 1e-6 && !M.over) {
        const w = performance.now(); while (performance.now() - w < 30 && at() < T - 1e-6 && !M.over && !unready()) { M.acc = 0; step(true); const o = opening(), near = o < 0.1; if (near || T - at() < 0.5 || ++n % 4 === 0) View.update(M.F.t); if (near && o > 0 && o < STEP * 3) draw(); }
        if (performance.now() - t0 > 250) $('wait').textContent = unready() ? drawing() : 'Going to ' + clock(T) + '…'; Settings.sound = true; await new Promise(r => setTimeout(r, unready() ? 40 : 0)); if (busy !== mine) return false; Settings.sound = false; paint(T);
      }
      App.wall += 2; App.uiT += 2; View.update(M.F.t); const U = HeroFx.ult; if (U && U.a === M.a) { U.from = U.shown = U.seen = U.dmg; U.upT = M.F.t - 1; }          // (the damage counted so far, all of it)
    } catch (e) { Settings.sound = snd; if (busy === mine) broke(e); return false; }
    Settings.sound = true; busy = 0; $('wait').textContent = ''; draw(); last = performance.now(); still(); paint(); return true;
  }

  // ---------------------------------------------------------------- the bar
  const clock = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function ticks() {
    const team = id === TEAM, C = team && MOVES[TEAM].scene.C, L = team ? PARTS.filter(([s]) => C[s] != null || s === 'camp').map(([s, n]) => [C[s] || 0, n]) : []; $('team').hidden = !team;
    $('ticks').innerHTML = L.slice(1).map(([t]) => `<div class="part" style="left:${(t / M.len * 100).toFixed(2)}%"></div>`).join(''); $('parts').replaceChildren(...L.map(([t, n]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.t = t; b.onclick = () => { if (!M) return; if (me && !t) { again(); go(); return; } on = true; sound(); seek(t + 0.02); }; return b; }));
  }
  function paint(T) {
    const t = clamp(T == null ? (M ? (busy ? aim : at()) : 0) : T, 0, M ? M.len : 1), L = M ? M.len : 1, s = clock(t) + ' / ' + clock(L), k = (M && M.over ? 100 : t / L * 100).toFixed(2) + '%'; $('track').querySelector('.done').style.width = $('track').querySelector('.knob').style.left = k;
    if (shown !== s) { $('time').textContent = shown = s; const q = $('track'); q.setAttribute('aria-valuemax', Math.round(L)); q.setAttribute('aria-valuenow', Math.round(t)); q.setAttribute('aria-valuetext', s); if (id === TEAM) { let now = null; for (const b of $('parts').querySelectorAll('button')) { if (+b.dataset.t <= t + 0.03) now = b; } for (const b of $('parts').querySelectorAll('button')) b.setAttribute('aria-pressed', b === now); } }
    const p = (held == null ? on : held) ? 'stop' : 'play'; if ($('play').dataset.is !== p) { $('play').dataset.is = p; $('play').innerHTML = svg(ICON[p]); $('play').setAttribute('aria-label', p === 'stop' ? 'Pause' : 'Play'); } $('keys').hidden = !(typing() && on && M.F.t >= M.a.pc.t0);
  }
  { const q = $('track'), where = e => { const r = q.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1) * M.len; };
    q.onpointerdown = e => { if (!M || e.button) return; q.setPointerCapture(e.pointerId); held = on; pause(); paint(where(e)); q.dataset.t = where(e); };
    q.onpointermove = e => { if (held == null) return; q.dataset.t = where(e); paint(where(e)); }; q.onpointerup = () => { if (held == null) return; on = held; held = null; to(+q.dataset.t); }; q.onpointercancel = () => { if (held == null) return; on = held; held = null; still(); paint(); }; }
  // (the row of keys comes before 0:00. Whoever presses them gets them again when going back to the start)
  const to = T => { if (!M) return; if (T <= 0.05 && (me || (!busy && at() < 0))) again(); else seek(T); }, jump = d => { if (M) to((busy ? aim : Math.max(0, at())) + d); };

  // ---------------------------------------------------------------- the buttons
  const mark = (g, v) => { for (const b of $(g).querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === String(v)); }, choose = (g, f) => { $(g).onclick = e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }; };
  const again = () => { const was = on; open(id); if (was) go(); };
  choose('speed', v => { speed = +v; mark('speed', v); }); choose('foes', v => { if (foes === v) return; foes = v; mark('foes', v); again(); }); choose('hands', v => { if (me === (v === 'me')) return; me = v === 'me'; mark('hands', v); again(); });
  const crewMark = () => { for (const b of $('crew').children) { const has = crew.includes(b.dataset.v); b.setAttribute('aria-pressed', has); b.disabled = has && crew.length <= 2; b.title = b.disabled ? nameOf(b.dataset.v) + ' has to stay: it takes at least three of them' : nameOf(b.dataset.v); } };
  choose('crew', k => { crew = CREW.filter(q => (q === k ? !crew.includes(q) : crew.includes(q))); crewMark(); again(); });
  $('row').onclick = () => { inRow = !inRow; $('row').setAttribute('aria-pressed', inRow); if (!inRow || on || busy) return; if (!$('big').hidden) open(ALL[0]); go(); };          // (from the first; from here, if this one is halfway)
  $('music').onclick = async () => { Settings.music = !Settings.music; $('music').setAttribute('aria-pressed', Settings.music); sound(); still(); }; $('vol').oninput = level;
  $('prev').onclick = () => { const was = on; open(ALL[(ALL.indexOf(id) + ALL.length - 1) % ALL.length]); if (was) go(); }; $('next').onclick = () => { const was = on; open(ALL[(ALL.indexOf(id) + 1) % ALL.length]); if (was) go(); };
  $('play').onclick = toggle; $('big').onclick = () => { go(); bigAt = performance.now(); }; let onBig = false; addEventListener('click', e => { if (e.detail < 2) onBig = $('big').contains(e.target); }, true); const second = e => (onBig && e.detail > 1) || e.timeStamp - bigAt < 400;          // (the second click of a double click on the big button)
  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('stage').requestFullscreen().catch(() => {}); }; $('full').onclick = full; cv.onclick = e => { if (!typing() && !second(e)) toggle(); }; cv.ondblclick = e => { if (!second(e)) full(); };
  const type = k => { if (!on || !typing() || M.F.t < M.a.pc.t0) return false; M.F.press(k, M.F.t + M.acc); return true; }; for (const b of $('keys').children) b.onclick = () => type(b.dataset.k);
  // (somebody going through the page with Tab: Space presses the button they are on, and the bar takes all four arrows)
  let tabbed = false, loud = 80; addEventListener('pointerdown', () => { tabbed = false; }, true); addEventListener('dragstart', e => e.preventDefault()); $('vol').addEventListener('pointerup', () => $('vol').blur());
  const own = e => tabbed && e.code === 'Space' && e.target.tagName === 'BUTTON';
  addEventListener('keydown', e => {
    if (e.code === 'Tab') tabbed = true; if (e.ctrlKey || e.altKey || e.metaKey || own(e)) return; const c = e.code, range = e.target.type === 'range'; if (/^Key[QWER]$/.test(c)) { if (!e.repeat && type(c[3].toLowerCase())) e.preventDefault(); return; }
    const f = { Space: toggle, ArrowLeft: () => jump(-5), ArrowRight: () => jump(5), ArrowUp: () => (tabbed && e.target === $('track') ? jump(5) : $('prev').click()), ArrowDown: () => (tabbed && e.target === $('track') ? jump(-5) : $('next').click()), Home: () => to(0), KeyF: full, KeyM: () => { const v = +$('vol').value; if (v) loud = v; $('vol').value = v ? 0 : loud; level(); } }[c]; if (!f || (range && c.startsWith('Arrow')) || (e.repeat && c === 'Space')) return; e.preventDefault(); f();
  });
  addEventListener('keyup', e => { if (e.code === 'Space' && !own(e)) e.preventDefault(); });          // (or the button last clicked would be pressed by it as well)
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Sfx.ac) Sfx.ac.suspend(); } else { last = performance.now(); still(); } });

  mark('speed', 1); mark('foes', foes); mark('hands', 'bot'); crewMark(); if (Settings.sfxVol > 0) $('vol').value = Math.round(Settings.sfxVol * 10);
  // the rows of buttons get the height they need, and the picture what is left
  function room() { const B = $('bar'), H = document.documentElement; let h = 132; for (let i = 0; i < 5; i++) { H.style.setProperty('--bar', h + 'px'); const need = Math.ceil(B.lastElementChild.getBoundingClientRect().bottom - B.getBoundingClientRect().top) + 6; if (need <= h) break; h = need; } }
  addEventListener('resize', room); css.onload = room; new ResizeObserver(fit).observe(cv); fit(); const want = new URLSearchParams(location.search).get('move'); open(ALL.includes(want) ? want : ALL[0]);
  (function frame(now) { const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (on && !busy) { try { tick(dt); } catch (e) { broke(e); } paint(); } if (on) score(); requestAnimationFrame(frame); })(performance.now());
  window.PairViewer = { ids: ALL, open, go, seek, at, draw, get on() { return on; }, get busy() { return !!busy || holding; }, get M() { return M; }, get id() { return id; }, sounds: ringing };
})();
