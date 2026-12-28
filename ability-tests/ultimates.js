'use strict';
// Practice fights only. Reuse the real game clock, combat audio and score.
(() => {
  Store.canWrite = false;
  Settings.sound = true;
  Settings.music = false;
  document.title = 'Fallember · Ultimates';
  const $ = id => document.getElementById(id);
  const groups = {
    Solo: ['lastEmber','twinEmbers','furnace','spiralWeave','lastCurtain','fallingStar','daybreak'],
    Pairs: ['firestorm','crossfire','sunfall','dawnbreak','arrowstep','rimeSpiral','nightHunt','thunderline','greatBell','tideHymn'],
    Team: ['allOfUs'],
    Story: ['bothOfUs','step_sisLight'],
    Bosses: ["sbDeep","sbDeep2","bwPeal","vgUlt","rvUlt","shrLast","saiFull","asoAll","nobLast","hnLast","thdUlt","mrpLast","mrpHarvest","jgUlt","clUlt","pltWalk","hstFeast","hbmBring","tlrSky","ouLong","amDark","apSky","ceLong","tnStorm","hkShare","lcSky","blkSun","whlBig","admGrand","kprUlt","ffrDance","mdlShip","ldgMate","sisLight"],
  };
  const party = [...groups.Solo, ...groups.Pairs, ...groups.Team];
  const all = Object.values(groups).flat();
  const arenas = {
    sbDeep:'shell', sbDeep2:'sb2deep', hnLast:'nest2', bwPeal:'bwtall', nobLast:'nobody',
    clUlt:'climberUltAct', jgUlt:'jg5Act', admGrand:'admiralsAct', ffrDance:'fairAct',
    mrpHarvest:'mrpNightAct', blkSun:'blackSun2', ouLong:'ouGallop',
  };
  const themes = {
    shellbeast:'shell', hunter:'duskwing', blackSun:'blacksun', admiralred:'admirals',
    fair:'fairfoul', bwtall:'wardens',
  };
  function songFor(id) {
    if ($('music').value !== 'auto') return $('music').value;
    if (!groups.Bosses.includes(id)) return 'fight';
    const who = MOVES[id].who, key = themes[who] || who;
    return ['boss-'+key+'-2','boss-'+key,'elite-'+key,'elite'].find(k => SONGS[k]);
  }
  const name = k => k === 'hero' ? HERO_DEFAULT : CAST_NAMES[k] || KITS[k]?.name || k;
  function cast(id) {
    const m = MOVES[id];
    if (id === 'sbDeep2') return name(m.who) + ' · Second encounter';
    if (id === 'allOfUs') return 'The whole party';
    if (id === 'hnLast') return "The Hunter’s Nest";
    if (id === 'bothOfUs') return name('hero') + ' + ' + name('sister');
    if (id === 'step_sisLight') return name('sister') + ' · Assist';
    return name(m.who) + (groups.Pairs.includes(id) ? ' + ' + name(m.pair.who) : '');
  }
  document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="ability-tests/combat.css"><link rel="stylesheet" href="ability-tests/ultimates.css">');
  document.body.insertAdjacentHTML('beforeend', `
    <aside>
      <div class="brand">Fallember</div>
      <h1>Ultimates</h1>
      <select id="filter" aria-label="Choose a playlist">
        <option value="party">Player moves · ${party.length}</option>
        ${Object.entries(groups).map(([group, ids])=>'<option value="'+group+'">'+group+' · '+ids.length+'</option>').join('')}
        <option value="all">All moves · ${all.length}</option>
      </select>
      <nav id="moves" aria-label="Ultimate moves"></nav>
    </aside>
    <main>
      <header>
        <div class="title"><span id="cast"></span><strong id="now"></strong></div>
        <button id="prev" aria-label="Previous ultimate">◀</button>
        <button id="again">Replay</button>
        <button id="manual">Play it myself</button>
        <button id="next" aria-label="Next ultimate">▶</button>
        <button id="play"></button>
      </header>
      <div id="stage"><div id="keys" hidden>
        ${QWER.map(k=>'<button data-key="'+k+'">'+k.toUpperCase()+'</button>').join('')}
      </div></div>
      <section id="battleMix">
        <select id="music" aria-label="Battle music">
          <option value="auto">Battle music · Auto</option>
          ${['fight','fight-ash','fight-mist','boss','boss-rival','elite'].map(k=>'<option value="'+k+'">'+SONGS[k].name+'</option>').join('')}
        </select>
        <label>Music <input type="range" id="scoreVol" value="65"><output>65%</output></label>
        <label>Effects <input type="range" id="fxVol" value="100"><output>100%</output></label>
        <label>Accents <input type="range" id="accentVol" value="100" max="150"><output>100%</output></label>
      </section>
      <footer><span id="trackName"></span><span id="note" role="status"></span>
        <a href="ability-tests/Ultimate-Showcase.mp4">Player video · 7:02</a>
        <a href="Sound-Preview.html">Roar &amp; blast</a><a href="index.html">Game</a>
      </footer>
    </main>`);
  const canvas = App.canvas = $('game');
  $('stage').append(canvas);
  canvas.width = 1280;
  canvas.height = 720;
  App.ctx = canvas.getContext('2d');
  App.live = true;
  let ids = party, index = 0, fight, out, running = false, sequence = false;
  let ticket = 0, last = performance.now(), loading = false;
  function show(i) {
    index = i;
    const id = ids[i];
    $('cast').textContent = cast(id);
    $('now').textContent = MOVES[id].name;
    $('manual').hidden = !groups.Pairs.includes(id) && !groups.Team.includes(id);
    $('trackName').textContent = '♫ ' + SONGS[songFor(id)].name;
    for (const b of $('moves').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.move === id);
    if (innerWidth > 800) $('moves').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'});
  }
  function playlist() {
    stop();
    const filter = $('filter').value;
    ids = filter === 'all' ? all : groups[filter] || party;
    $('moves').replaceChildren();
    for (const [group, moves] of Object.entries(groups)) {
      if (!ids.includes(moves[0])) continue;
      const title = document.createElement('h2');
      title.textContent = group;
      $('moves').append(title);
      for (const id of moves) {
        const b = document.createElement('button');
        b.dataset.move = id;
        b.textContent = MOVES[id].name;
        const small = document.createElement('small');
        small.textContent = cast(id);
        b.append(small);
        b.onclick = () => play(ids.indexOf(id));
        $('moves').append(b);
      }
    }
    controls();
    setup(0);
    $('note').textContent = ids.includes('sisLight') || ids.includes('bothOfUs') ?
      'Includes story spoilers' : 'Pick a move or play the playlist';
  }
  function setup(i) {
    if (PairScene.S?.ported) PairScene.back(View);
    PairScene.S = null;
    GlossNote.q.length = 0;
    GlossNote.cur = null;
    show(i);
    const id = ids[i], m = MOVES[id], enemy = groups.Bosses.includes(id);
    let def;
    if (enemy) {
      const arena = arenas[id] || [m.who+'Act', m.who].find(k => FIGHTS[k]) ||
        Object.keys(FIGHTS).find(k=>FIGHTS[k].enemies.some(e=>e.kind === m.who));
      App.fight = arena;
      def = FIGHTS[arena];
    } else {
      App.fight = groups.Story.includes(id) ? 'tuskers' : 'golem';
      const members = [m.who,m.pair?.who].filter(k=>k && k!=='hero');
      if (!members.length) members.push('mage');
      const team = groups.Team.includes(id);
      if (team) members.splice(0, members.length, 'mage', 'duelist');
      def = withParty(FIGHTS[App.fight], members.map(kind=>({kind})), team ? [{kind:'archer'},{kind:'healer'}] : []);
    }
    App.screen = 'fight';
    App.wall = App.uiT = App.overAt = 0;
    Stage.use(fieldFor(def, null));
    const F = App.F = makeFight(def, {seed:5, windows:'normal'});
    const actor = F.units.find(u=>u.kind===(id === 'hnLast' ? 'hunterNest' : m.who));
    for (const u of F.units) {
      // Keep the full chain on screen even if its first few hits would end a fight.
      u.hp = u.hpMax = Math.max(9999, u.hpMax);
      if (u.side === 'hero') { u.od = OD_MAX; u.focus = FOCUS_MAX; }
    }
    F.turn = actor;
    F.gapT = Infinity;
    View.reset(F);
    Fx.clear();
    Menu.reset();
    const queue = [], press = F.press;
    F.press = (key,t) => { press(key,t); queue.push([key,t]); };
    fight = {F, actor, queue, id, enemy, bot:botMake(F,{skill:1,seed:5}), started:false, end:0, acc:0};
    render(0);
  }
  function startMove(f) {
    const {F, actor, id, enemy} = f;
    const target = F.living(enemy ? 'hero' : 'enemy')[0];
    if (id === 'bothOfUs') BO.start(F, target);
    else if (id === 'allOfUs') OFT.start(F, target);
    else if (id === 'step_sisLight') SisStep.start(F, 'sisLight', target);
    else fightStart(F, actor, id, target);
    f.started = true;
  }
  function levels() {
    for (const id of ['scoreVol','fxVol','accentVol']) $(id).nextElementSibling.value = $(id).value + '%';
    if (!out) return;
    const now = Sfx.ac.currentTime;
    out.gain.setTargetAtTime(running ? $('scoreVol').value / 100 : 0, now, .035);
    Sfx.out.gain.setTargetAtTime(.55 * $('fxVol').value / 100, now, .018);
    CombatAccents.setLevel($('accentVol').value / 100);
  }
  function controls() {
    $('play').textContent = running || loading ? '■ Stop' : '▶ Play all ' + ids.length;
  }
  function stop(keepMusic = false) {
    ++ticket;
    running = loading = sequence = false;
    $('keys').hidden = true;
    CombatAccents.stop();
    if (!keepMusic && out) { levels(); Score.want(null,Sfx.ac,out); }
    controls();
  }
  async function play(i, allMoves = false, manual = false) {
    stop(true);
    const attempt = ticket;
    loading = true;
    sequence = allMoves;
    controls();
    try {
      Sfx.start();
      if (!out) {
        out = Sfx.ac.createGain();
        out.gain.value = 0;
        out.connect(Sfx.ac.destination);
      }
      setup(i);
      fight.manual = manual;
      const song = songFor(ids[i]);
      $('note').textContent = 'Loading battle music…';
      await Promise.all([Score.need(song),CombatAccents.ready]);
      if (attempt !== ticket) return;
      Score.want(song,Sfx.ac,out);
      Score.update();
      loading = false;
      running = true;
      levels();
      last = performance.now();
      $('note').textContent = manual ? 'Type or tap the five letters in order' : 'Automatic inputs · ' + (i+1) + ' of ' + ids.length;
    } catch (err) { if (attempt === ticket) failed(err); }
  }
  function failed(err) {
    stop();
    console.error(ids[index], err);
    $('note').textContent = 'Could not play ' + MOVES[ids[index]].name;
  }
  function tick(dt) {
    const f = fight, F = f.F;
    App.wall += dt; App.uiT += dt;
    f.acc += dt * View.rate(F.t + f.acc);
    while (f.acc >= STEP) {
      if (!f.started) startMove(f);
      if (F.phase === 'act' && !f.manual) botStep(f.bot);
      for (let j=f.queue.length-1; j>=0; --j) {
        const [key,time] = f.queue[j];
        if (time <= F.t+STEP) { if (key !== 'release') View.press(key,time); f.queue.splice(j,1); }
      }
      F.step();
      if (!F.act && !f.end) {
        F.gapT = Infinity;
        f.end = App.wall + 1.35;
      }
      f.acc -= STEP;
    }
    const t = F.t + f.acc;
    if (f.manual) {
      const pc = F.act?.pc;
      $('keys').hidden = !pc || pc.done || F.t < pc.t0;
      if (pc?.done) $('note').textContent = pc.i + ' of ' + pc.keys.length + ' charged';
    }
    View.update(t);
    render(t);
    if (f.end && App.wall >= f.end) {
      if (sequence && index+1 < ids.length) play(index+1,true);
      else { stop(); $('note').textContent = 'Finished · Replay or choose another move'; }
    }
  }
  for (const id of ['scoreVol','fxVol','accentVol']) $(id).oninput = levels;
  $('filter').onchange = playlist;
  $('music').onchange = () => {
    if (running || loading) play(index,sequence);
    else show(index);
  };
  $('play').onclick = () => {
    if (running || loading) { stop(); $('note').textContent = 'Stopped'; }
    else play(0,true);
  };
  $('again').onclick = () => play(index);
  $('manual').onclick = () => play(index,false,true);
  function input(key) {
    if (!running || !fight.manual) return;
    const F = fight.F, pc = F.act?.pc;
    if (pc && !pc.done && F.t>=pc.t0) F.press(key,F.t);
  }
  for (const key of $('keys').children) key.onclick = () => input(key.dataset.key);
  addEventListener('keydown', e => {
    if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && QWER.includes(e.key.toLowerCase()))
      input(e.key.toLowerCase());
  });
  $('prev').onclick = () => play((index+ids.length-1)%ids.length,sequence);
  $('next').onclick = () => play((index+1)%ids.length,sequence);
  function frame(now) {
    const dt = Math.max(0,Math.min(.1,(now-last)/1000));
    last = now;
    if (running) { try { tick(dt); } catch (err) { failed(err); } }
    if (out && (Score.cur || Score.old.length)) Score.update();
    uikitFrameEnd();
    requestAnimationFrame(frame);
  }
  if (location.hash === '#pair-preview') $('filter').value = 'Pairs';
  playlist();
  requestAnimationFrame(frame);
})();
