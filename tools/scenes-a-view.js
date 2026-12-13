'use strict';
// (plan 41 step 6b, batch A) the driver of tools/scene-intro.html, scene-shrine.html and scene-lessons.html: plays one
// of js/scenes-a.js's scenes on its own clock (App.wall = real seconds from the start), for looking at and filming,
// like tools/scene-duelist.html. VIEW.page says which. Settings (the page's query):
//   &run=1        started the way the game starts it (the title, a run's shrine stop, the end of the first lessons),
//                 so what comes after it runs too; the end state is in <pre id="info">
//   &go=0|1       (shrine) the choice taken, &pickAfter seconds after it comes up (default 2.5)
//   &scene=after  (shrine) the talk after the fight; &how=beside|draw: which way the fight went
//   &dump=1 &from &to &every &jpg=1 &crop=x,y,w,h &scale   frames as data URLs in <pre id="frames">
//   &scan=1       every pose and place checked for NaN at 60 a second over the whole scene, into <pre id="info">
//   &cam=x,y,z    a fixed camera; &peek=FIELD a field alone at &cam
const Q = new URLSearchParams(location.search), num = (k, d) => (Q.has(k) ? +Q.get(k) : d);
window.removeEventListener('load', boot);
Store.canWrite = false;
const c = document.getElementById('game');
App.canvas = c; App.ctx = c.getContext('2d'); if (typeof view !== 'undefined') { view.s = 1; view.ox = 0; view.oy = 0; }
if (typeof applyArts === 'function') applyArts();
App.wall = 0;
const viaRun = !!Q.get('run'), go = num('go', 0), pickAfter = num('pickAfter', 2.5), page = VIEW.page;
let ended = null, SC = null;
const out = {};

function begin() {
  if (Q.get('peek')) return;
  if (page === 'intro') {
    if (viaRun) { Bank.story.intro = false; Bank.story.tutorial = false; Bank.story.heroName = { n: 'Ash' }; App.screen = 'title'; Title.start(); }
    else Cutscene.playAnim('intro', null, () => { ended = 'end'; });
  }
  if (page === 'shrine') {
    Run.start(4242); Run.s.act = 1;
    if (Q.get('scene') === 'after') {
      // after the fight at the shrine: as Run.afterFight plays s.afterCut, then the reward
      const how = Q.get('how') || 'beside';
      if (how === 'beside') Run.join('mage'); else Run.s.joinAfter = 'mage';
      ShrineScene.went = how === 'beside' ? 0 : 1;
      if (viaRun) { Run.s.afterCut = 'shrineAfter'; const id = Run.s.afterCut; Run.s.afterCut = null; Cutscene.play(id, () => { ended = 'reward'; }); }
      else Cutscene.playAnim('shrineAfter', null, () => { ended = 'end'; });
    } else if (viaRun) {
      try { Run.s.map = actMap(Run.s); } catch (e) { /* the story map */ }
      const M = Run.s.map, n = M && Object.values(M.nodes).find(q => q.row === 2) || { id: 'x', row: 2 };
      Object.assign(n, { type: 'event', road: false, event: 'shrine' });
      out.before = { party: Run.s.party.map(q => q.kind), hp: Run.s.hp };
      Run.enter(n);
    } else Cutscene.playAnim('shrineMeet', EVENTS.shrine, i => { ended = i; });
  }
  if (page === 'lessons') {
    if (viaRun) { Tutorial.first = true; Tutorial.from = 'street'; Tutorial.L = { phase: 'end' }; Tutorial.course = null; Tutorial.done(); }
    else Cutscene.playAnim('lessonsDone', null, () => { ended = 'end'; });
  }
  SC = Cutscene.anim;
  window.SCENE = SC;
  if (SC && Q.get('cam')) { const [x, y, z] = Q.get('cam').split(',').map(Number); SC.camFix = { x, y, z }; }
}
try { begin(); } catch (e) { const p = document.createElement('pre'); p.id = 'err'; p.textContent = 'ERROR ' + e.stack; document.body.appendChild(p); }

// one step of the page's clock
function step(w, draw) {
  App.wall = w; App.uiT = w + 10;
  const A = Cutscene.anim;
  if (A && A.phase === 'choose' && w - A.chooseT >= pickAfter) { A.sel = go; A.pick(go); }
  if (draw) { App.ctx.setTransform(1, 0, 0, 1, 0, 0); App.ctx.fillStyle = '#05040a'; App.ctx.fillRect(0, 0, 1280, 720); }
  if (Q.get('peek')) { if (draw) SceneA.peek(App.ctx, Q.get('peek'), (Q.get('cam') || '320,180,1').split(',').map(Number), w); return; }
  if (!A || App.screen !== 'cutscene') return;
  if (draw) A.draw(App.ctx); else A.tick();
}

function report() {
  const s = Run.s;
  out.ended = ended; out.screen = App.screen; out.mode = typeof RunUI !== 'undefined' ? RunUI.mode : null; out.anim = !!Cutscene.anim; out.cutId = Cutscene.id;
  if (s) { out.party = (s.party || []).map(q => q.kind + ' ' + q.hp + '/' + q.hpMax); out.hp = s.hp; out.afterCut = s.afterCut; out.joinAfter = s.joinAfter; }
  out.fight = App.screen === 'fight' && App.F ? App.F.units.map(u => u.side + ':' + u.kind) : null;
  out.runKind = App.runKind || null; out.story = Object.assign({}, Bank.story);
  if (SC) Object.assign(out, { T: SC.T, S: SC.S, E: SC.E, out: SC.out, len: SC.len, tc: SC.tc, phase: SC.phase });
  const info = document.createElement('pre'); info.id = 'info'; info.textContent = JSON.stringify(out); document.body.appendChild(info);
}

try {
  if (Q.get('scan')) {
    // the whole scene at 60 a second, drawn (the sprites are where the poses are worked out), every pose checked
    const bad = [], end = num('to', 120);
    for (let w = 0; w <= end && (Cutscene.anim || w < 1); w += 1 / 60) {
      step(w, true);
      const A = Cutscene.anim; if (!A || !A.audit) continue;
      for (const b of A.audit(A.tc)) if (bad.length < 40) bad.push(w.toFixed(2) + ' ' + b);
    }
    out.bad = bad; out.wall = App.wall;
    report();
  } else if (Q.get('dump')) {
    const from = num('from', 0), to = num('to', 3), every = num('every', 1 / 30);
    const [cx, cy, cw, ch] = (Q.get('crop') || '0,0,1280,720').split(',').map(Number), S = num('scale', 1), W = Math.round(cw * S), H = Math.round(ch * S);
    const frames = [];
    // the clock run up to the stretch (drawn for its last two seconds, so the cloth and the hero's rig settle)
    for (let w = 0; w < from - 1e-9; w += 1 / 60) step(w, w > from - 2);
    for (let w = from, n = 0; w <= to + 1e-9; n++, w = from + n * every) {
      if (n > 0) for (let u = w - every + 1 / 60; u < w - 1e-9; u += 1 / 60) step(u, true);
      step(w, true);
      const f = document.createElement('canvas'); f.width = W; f.height = H; const fg = f.getContext('2d'); fg.imageSmoothingEnabled = false;
      fg.drawImage(c, cx, cy, cw, ch, 0, 0, W, H); frames.push(f.toDataURL(Q.get('jpg') ? 'image/jpeg' : 'image/png', 0.92));
    }
    const pre = document.createElement('pre'); pre.id = 'frames'; pre.textContent = frames.join(' '); document.body.appendChild(pre);
    report();
  }
} catch (e) { const p = document.createElement('pre'); p.id = 'err'; p.textContent = 'ERROR ' + e.stack; document.body.appendChild(p); }
