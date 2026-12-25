'use strict';
// Run from the game root with node tools/dialogue-check.js. No real save, canvas or audio.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const noop = () => {};
const stub = new Proxy(noop, {
  get(_, k) {
    if (k === 'width') return 640;
    if (k === 'height') return 360;
    if (k === 'then') return undefined;
    if (k === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'measureText') return s => ({ width: s.length * 6 });
    return stub;
  },
  apply: () => stub,
});
const ctx = vm.createContext({
  console, assert, performance, URL, URLSearchParams, location: { search: '', href: 'http://localhost/' },
  document: { createElement: () => stub, addEventListener: noop, getElementById: () => stub,
    querySelector: () => stub, body: stub, fonts: stub },
  ImageData: class { constructor(width, height) { Object.assign(this, { width, height, data: new Uint8ClampedArray(width * height * 4) }); } },
  Image: class {}, Audio: class {}, localStorage: { getItem: () => null, setItem: noop },
  navigator: { userAgent: 'test' }, setTimeout: noop, setInterval: noop, requestAnimationFrame: noop,
  addEventListener: noop, matchMedia: () => ({ matches: false }), devicePixelRatio: 1,
});
ctx.self = ctx.window = ctx;
const page = fs.readFileSync('index.html', 'utf8').replace(/<!--[\s\S]*?-->/g, '');
for (const [, file] of page.matchAll(/<script src="(js\/[^"?]+\.js)/g)) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
}
vm.runInContext('(' + checkDialogue.toString() + ')()', ctx, { filename: 'checkDialogue' });

function checkDialogue() {
  for (const k of ['Mage', 'Duelist', 'Archer', 'Healer', 'Rival']) Bank.story['met' + k] = true;
  Run.start(4242);
  App.wall = 100;
  const s = Run.s, C = CampTalk, kinds = ['mage', 'duelist', 'archer', 'healer'];
  const party = mask => kinds.filter((_, i) => mask & (1 << i)).map(kind => ({ kind, hp: 90, hpMax: 100 }));
  s.party = party(15);
  s.act = 4;
  let answers = 0;
  for (const [pair, talks] of Object.entries(BOND_TALKS)) {
    const options = talks[1].find(l => l.ask).ask;
    const callback = talks[2].find(l => l.recall);
    assert.equal(callback.recall.length, options.length, pair);
    for (let reply = 0; reply < options.length; reply++) {
      Bank.story.bonds = { lv: {}, moves: [] };
      for (let n = 0; n < talks.length; n++) {
        App.screen = 'run';
        RunUI.mode = 'rest';
        bondTalk(s, { pair, n });
        if (n === 2) {
          const all = C.lines.concat(C.bondTail || []);
          assert(all.some(l => nameIn(l.text) === nameIn(callback.recall[reply])), pair);
        }
        let left = 60;
        while (C.on) {
          assert(--left > 0, pair);
          if (C.lines[C.i].ask) {
            App.wall += 0.16;
            C.key('Space');
            C.key('Space');
            App.wall += 10;
            App.actHeld = true;
            talkTick();
            App.actHeld = false;
            assert(C.lines[C.i].ask, 'advance selected an answer in ' + pair);
            for (let i = 0; i < reply; i++) C.key('ArrowDown');
            C.key('Space');
            assert.equal(Bank.story.bonds.answers[pair], reply);
            answers++;
          } else {
            App.wall += 10;
            C.key('Space');
          }
        }
        if (Cutscene.P) {
          assert.equal(Cutscene.P[0].lines.length, 3);
          // Even the shortest line must survive the wipe to the bond art.
          for (let n = 0; n < 5; n++) {
            App.wall += 0.1;
            Cutscene.key('Space');
            assert.equal(Cutscene.li, 0);
          }
          assert.equal(Cutscene.typed(), Cutscene.line().text.length);
          for (let i = 0; i < 3; i++) {
            App.wall += 10;
            Cutscene.key('Space');
          }
        }
        assert.equal(bondSeen(pair), n + 1, pair);
      }
      assert(Bank.story.bonds.moves.includes(pair), pair);
    }
  }

  const allTalks = CAMP_CONVERSATIONS.concat(Object.values(CAMP4_TALKS).flat());
  assert.equal(new Set(allTalks.map(t => t.id)).size, allTalks.length);
  for (const t of allTalks) {
    for (const [who, mood, text] of t.lines) {
      assert(text && (!mood || !PORTRAIT_LAYOUT[who] || PORTRAIT_LAYOUT[who].moods.includes(mood)), t.id);
    }
    if (!t.road) continue;
    const [id, index] = t.road;
    assert(ROAD_EVENTS[id].choices[index]);
    s.act = ROAD_EVENTS[id].act;
    s.roadMet = [id];
    Bank.story.picks = { [id]: 1 << index };
    Bank.story.campConversations = Bank.story.c4Heard = [];
    const first = s.act >= 10 ? Camp4.next(s).lines[0][2] : C.conversation(s)[0].text;
    assert.equal(first, t.lines[0][2], id);
    Bank.story.picks[id] = 0;
    assert(!campRoadMatch(s, t));
    Bank.story.picks[id] = 1 << index;
    s.roadMet = [];
    assert(!campRoadMatch(s, t));
  }
  // The loader returns top-level arrays as records with numeric keys.
  Bank.story.campConversations = ['hands'];
  Bank.story.c4Heard = ['prints'];
  const saved = JSON.stringify(Bank.data()), key = Bank.key;
  localStorage.getItem = k => k === key ? saved : null;
  Bank.story = {};
  Bank.load();
  assert.deepEqual(Bank.story.bonds.answers, JSON.parse(saved).story.bonds.answers);
  assert.deepEqual(Object.values(Bank.story.campConversations), ['hands']);
  for (let m = 1; m < 16; m++) {
    s.party = party(m);
    for (let act = 1; act <= 15; act++) {
      s.act = act;
      const lines = act >= 10 ? Camp4.next(s).lines.map(([who]) => ({ who })) : C.conversation(s);
      assert(lines.length > 1);
      for (const { who } of lines) assert(C.here(s, who) || ['sister', 'rival'].includes(who), who);
    }
  }

  s.party = party(15);
  // Ordinary dialogue advances have a short grace period, separate from the typewriter.
  const two = [{ who: 'hero', text: 'Have you got a minute?' }, { who: 'mage', text: 'Sure.' }];
  C.say(two);
  App.wall += 0.16;
  C.key('Space');
  C.key('Space');
  assert.equal(C.i, 0);
  App.wall += 0.15;
  C.key('Space');
  assert.equal(C.i, 1);
  C.end();
  Cutscene.P = [{ lines: two }];
  Cutscene.li = Cutscene.pi = 0;
  Cutscene.lt0 = App.wall;
  Cutscene.revealed = false;
  App.wall += 0.16;
  Cutscene.key('Space');
  Cutscene.key('Space');
  assert.equal(Cutscene.li, 0);
  assert.equal(Cutscene.typed(), two[0].text.length);
  Cutscene.P = null;
  App.screen = 'run';
  RoadEv.begin('soup');
  App.wall += 0.55;
  RunUI.key('Space');
  RunUI.key('Space');
  assert.equal(RoadEv.i, 0);
  while (RoadEv.phase === 'talk') {
    App.wall += 10;
    RunUI.key('Space');
  }
  RunUI.key('Space');
  assert.equal(RoadEv.phase, 'choose');
  s.gold = 100;
  App.wall += 0.35;
  RunUI.sel = 2;
  RunUI.key('Space');
  assert(picked('soup', 2));
  assert.equal(s.gold, 90);
  s.party = party(14);
  for (const id of ['armWrestle', 'cart', 'canary', 'mushrooms', 'lampOil', 'echo']) {
    const e = ROAD_EVENTS[id];
    for (const lines of [e.talk, ...e.choices.flatMap(c => [c.after, c.win?.after, c.lose?.after, c.won?.after])]) {
      if (!lines?.length) continue;
      RoadEv.play(lines, 'done');
      assert(!RoadEv.lines.some(l => l.who === 'mage'), id);
    }
  }
  RoadEv.phase = null;
  s.party = party(15);

  // Press every frame. The first press only reveals text and subsequent presses
  // during the move cannot change its destination or skip the next line.
  const pace = (p, now, press, tick, dt) => {
    const t = now(), line = p.lineAt(t);
    assert(line && line.n < line.L.text.length);
    press();
    assert.equal(now(), t);
    assert.equal(p.lineAt(now()).n, line.L.text.length);
    App.wall += 0.13;
    tick();
    press();
    const to = p.readPace.to;
    assert(to > now() && to <= p.S[line.i + 1] + 1e-6);
    for (let i = 0; i < 800 && now() < to - 1e-6; i++) {
      const prev = now();
      App.wall += dt;
      tick();
      const moved = now() - prev;
      assert(moved > 0 && moved <= Math.min(0.085, 3 * dt) + 1e-6);
      if (now() < to - 1e-6) {
        press();
        assert.equal(p.readPace.to, to);
      }
    }
    assert(Math.abs(now() - to) < 1e-6);
  };
  for (const p of [CampNight, CampScene]) {
    p.setup();
    C.sc = p;
    C.kind = 'scene';
    C.on = true;
    C.t0 = App.wall - p.S[0] - 0.05;
    pace(p, () => C.clock(), () => C.key('Space'), () => {}, 1 / 30);
    p.setup();
    assert(p.lineAt(p.S[0]).n < p.LINES[0].text.length);
  }
  C.sc = null;
  C.on = false;
  // A tap can reveal the joke. Two friends pick it up at different times,
  // even when the next speaker has already started.
  C.say([{ who: 'archer', text: 'I thought we were playing.', friends: { hero: 'laugh', mage: 'notice' } },
    { who: 'hero', text: 'We are.' }]);
  App.wall += 0.14;
  assert.equal(C.listenerBeats().length, 0);
  C.key('Space');
  assert.equal(C.listenerBeats()[0].who, 'hero');
  App.wall += 0.18;
  C.key('Space');
  assert.equal(C.listenerBeats()[1].who, 'mage');
  App.wall += 1.1;
  assert.equal(C.listenerBeats().length, 0);
  C.end();
  assert.equal(C.reply, null);
  const intro = ANIM_SCENES.intro;
  intro.start(s, null, () => {});
  intro.tc = intro.S[0] + 0.05;
  pace(intro, () => intro.tc, () => intro.key('Space'), () => intro.tick(), 1 / 60);
  intro.key('ShiftLeft');
  assert(intro.tc >= intro.out);
  // Check the two moves that used to snap, into the crouch and back
  // from Sable. Include both the natural clock and a press every frame.
  for (const fps of [30, 60]) for (const spam of [false, true]) {
    const p = ROAD_SCENES.crossroads();
    p.start(s, () => {});
    const end = p.S[p.LINES.findIndex(l => l.id === 'who')];
    assert(Number.isFinite(end) && end >= p.T.pan + 7);
    let t = p.clock(), prev = p.camera(t);
    let highest = 0, airborne = false, launches = 0, signalFrames = 0;
    for (let i = 0; t < end && i < fps * 40; i++) {
      if (spam) p.key('Space');
      App.wall += 1 / fps;
      t = p.clock();
      const c = p.camera(t);
      const movement = Math.hypot(c.x - prev.x, c.y - prev.y) * c.z + 220 * Math.abs(Math.log(c.z / prev.z));
      assert(movement * fps < 600, 'Crossroads camera jumped at ' + t);
      const actors = ['archer', 'mage'].map(k => ({ k, at: p.place(k, t) }));
      const mage = actors[1], ground = mage.at.y;
      const beat = p.stageReaction(t, actors);
      if (beat && beat.age >= 0 && beat.age < 0.72) {
        assert.equal(beat.type, 'alert');
        assert.equal(beat.speaker, actors[0]);
        signalFrames++;
      }
      assert.equal(mage.at.y, ground);
      const height = ground - (mage.yDraw ?? ground);
      if (height > 0 && !airborne) launches++;
      airborne = height > 0;
      if (airborne) assert.equal(p.low('mage', t), 0);
      highest = Math.max(height, highest);
      prev = c;
    }
    assert(signalFrames >= fps * 0.55 && signalFrames <= fps * 0.76);
    assert.equal(launches, 1);
    assert(highest > 4.7 && highest <= 5);
    assert(t >= end && Math.abs(prev.x - 236) < 2);
    const T = p.T;
    let grabFrames = 0;
    for (let frame = 0; t < T.choice - 1e-6 && frame < fps * 60; frame++) {
      if (spam) p.key('Space');
      App.wall += 1 / fps;
      const last = t;
      t = p.clock();
      assert(t >= last - 1e-6, 'Cart clock went backwards at ' + last);
      const c = p.camera(t);
      const delta = Math.hypot(c.x - prev.x, c.y - prev.y) * c.z + 220 * Math.abs(Math.log(c.z / prev.z));
      assert(delta * fps < 600, 'Cart camera jumped at ' + t);
      prev = c;
      const actors = ['archer', 'duelist'].map(k => ({ k, at: p.place(k, t) }));
      const beat = p.stageReaction(t, actors);
      if (beat?.age >= 0 && beat.age < 0.72) {
        assert.equal(beat.type, 'alert');
        assert.equal(beat.speaker, actors[0]);
        assert.equal(beat.side, -1);
        assert(t >= T.catch && actors[1].at.x > 269);
        grabFrames++;
      }
    }
    assert(t >= T.choice - 1e-6);
    assert(grabFrames >= fps * 0.5 && grabFrames <= fps * 0.76);
    assert(p.low('duelist', T.tug + 0.6) > 0.95);
    assert(p.low('duelist', T.hide - 0.1) < 0.5);
    assert(p.low('duelist', T.hide + 0.4) > 0.95);
    assert.equal(p.place('duelist', t).x, p.place('duelist', T.sneak - 1).x);
  }
  // An active walk should never run at the maximum subtitle speed.
  const track = Object.assign(Object.create(CampScene), {
    S: [0], E: [8], C: [[0]], LINES: [{ text: 'a' }], out: 10,
    P: { hero: { on: 1 } }, readPace: { from: 0, to: 8, rate: 3 },
    camera: () => ({ x: 0, y: 0, z: 1 }),
  });
  track.readPace.sheet = track.S;
  assert(track.readStep(2, 1 / 60) <= 1.35 / 60 + 1e-6);
  track.P.hero.on = 0;
  assert(track.readStep(3, 1 / 60) > 1.35 / 60);
  // The mage keeps looking up through a short reply, then eases back down.
  C.say([{ who: 'mage', text: 'a' }, { who: 'hero', text: 'b' }]);
  const gaze = () => C.attention('mage');
  const stepGaze = () => { App.wall += 0.1; return gaze(); };
  assert.equal(gaze(), 0);
  assert(stepGaze() > 0);
  assert(stepGaze() > 0.99);
  C.i++;
  assert(stepGaze() > 0.99);
  assert(stepGaze() > 0.99);
  stepGaze();
  assert(stepGaze() < 1 && gaze() > 0);
  for (let i = 0; i < 5; i++) stepGaze();
  assert.equal(gaze(), 0);
  C.end();
  // A prompt can be left on screen. The extra wait is local to that
  // viewing, even when the same scene object is used again in this run.
  for (const id of ['a5Cast', 'a5Turn', 'hrCast', 'hrTurn']) {
    const scene = ANIM_SCENES[id];
    scene.start(s, null, () => {});
    const mark = scene.holdAt();
    assert(Number.isFinite(mark), id);
    scene.tc = mark;
    for (let i = 0; i < 30; i++) { App.wall += 1 / 30; scene.tick(); }
    assert(Math.abs(scene.holdAt() - mark - 1) < 1e-5, id);
    scene.key('Space');
    assert(scene.pressed, id);
    scene.start(s, null, () => {});
    assert.equal(scene.holdAt(), mark, id);
  }
  // His sister turns to hear the question, holds through the answer,
  // then settles back beside him. The seated pose is shared by other scenes.
  const pier = ANIM_SCENES.a4Edge;
  pier.start(s, null, () => {});
  const turn = t => {
    pier.P.sister = pier.place('sister', t);
    return pier.pose('sister', t).hd;
  };
  assert.equal(turn(pier.sAt('not')), 0);
  assert(turn(pier.sAt('stay')) > 1.5);
  assert(turn(pier.sAt('yeah')) > 1.5);
  assert.equal(turn(pier.eAt('ex')), 0);
  const cast = ANIM_SCENES.a5Cast;
  cast.start(s, null, () => {});
  const facing = [];
  for (let i = -30; i <= 90; i++) {
    const d = cast.place('admiralred', cast.sAt('boy') + i / 30).dir;
    if (d !== facing.at(-1)) facing.push(d);
  }
  assert.deepEqual(facing, [-1, 1]);
  // Ash turns once to check the fire and once back. His sword and scarf
  // use his actual lift, so the generic reaction must not add a second hop.
  const rest = ANIM_SCENES.rivalRest;
  rest.start(s, null, () => {});
  const directions = [];
  let peak = 0;
  for (let i = -12; i <= 100; i++) {
    const t = rest.sAt('where', i / 60), h = rest.heroAt(t);
    const d = Math.sign(Math.cos(h.ang));
    if (directions.at(-1) !== d) directions.push(d);
    peak = Math.max(peak, h.lift);
    const actor = { k: 'hero', at: h, yDraw: h.y - h.lift };
    rest.stageReaction(t, [actor]);
    assert.equal(actor.yDraw, h.y - h.lift);
  }
  assert.deepEqual(directions, [1, -1, 1]);
  assert(peak > 5.9 && peak <= 6);
  // Check both sides of the path joins, including the visible lift.
  for (const id of ['stranger', 'a5Size', 'hrSize']) {
    const p = ANIM_SCENES[id];
    p.start(s, null, () => {});
    const stairs = id === 'stranger';
    const times = stairs ? [p.T.floor, p.T.leave + p.T.homeD] : [p.TM().on + 0.3];
    for (const t of times) {
      assert(Number.isFinite(t), id);
      let prev;
      for (let i = -60; i <= 60; i++) {
        const a = p.place(stairs ? 'stranger' : 'sister', t + i / 60);
        const y = a.y - (a.lift || 0);
        if (prev) assert(Math.hypot(a.x - prev.x, y - prev.y) < 6, id + ' jumped at ' + (t + i / 60));
        prev = { x: a.x, y };
      }
    }
  }
  let branches = 0;
  for (const [id, make] of Object.entries(ROAD_SCENES)) {
    const p = make(), local = id in A5_ROAD;
    s.act = Object.values(ROAD_EVENTS).find(e => e.scene === id)?.act || 4;
    const at = t => { if (local) p.tc = t; else p.t0 = App.wall - t; };
    p.start(s, () => {});
    at(p.S[p.LINES.findIndex(l => l.text.length > 6)] + 0.04);
    pace(p, () => p.clock(), () => p.key('Space'), () => { if (local) p.tick(); }, 1 / 60);
    const rows = p.ROWS || p.CHOICES;
    for (let i = 0; i < rows.length; i++) {
      p.start(s, () => {});
      at(p.T.choice);
      p.phase = 'choose';
      p.chooseT = App.wall - 0.6;
      // Gate.draw keeps the original menu time for the second question.
      if (id === 'gate') p.T.choice0 = p.T.choice;
      // An early choice must inherit the exact framing on the menu.
      const early = p.T.choice + 0.36;
      at(early);
      const menu = p.camera(early);
      p.pick(i);
      const c = p.camera(early);
      const jump = Math.hypot(c.x - menu.x, c.y - menu.y) * menu.z + 220 * Math.abs(Math.log(c.z / menu.z));
      assert(jump < 1, id + ' camera snapped on choice ' + i + ' by ' + jump);
      if (id === 'gate' && p.phase === 'talk2') {
        const opening = p.camera(p.T.choice);
        p.phase = 'choose';
        p.phase2 = 1;
        assert.deepEqual(p.camera(p.T.choice), opening);
        p.chooseT = App.wall - 0.6;
        at(p.T.choice + 0.36);
        const view = p.camera(p.clock());
        p.pick(0);
        assert.equal(p.phase2, 2);
        assert.deepEqual(p.camera(p.clock()), view);
      }
      for (const [j, line] of p.LINES.entries()) {
        assert(line.text && Number.isFinite(p.S[j]) && Number.isFinite(p.E[j]), id);
        assert.equal(p.C[j].length, line.text.length, id);
        if (line.react) {
          const actor = { k: line.who, at: { x: 20, y: 40, on: 1 } };
          const beat = p.stageReaction(p.S[j] + 0.14, [actor]);
          assert.equal(beat.speaker, actor, id);
          assert.equal(beat.type, line.react, id);
          assert.equal(actor.yDraw, undefined, 'Reaction interrupted a walk in ' + id);
        }
      }
      branches++;
    }
  }
  console.log('Passed', { answers, campTalks: allTalks.length, roadScenes: Object.keys(ROAD_SCENES).length, branches });
}
