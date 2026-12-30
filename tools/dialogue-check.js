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
    if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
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
if (process.argv.includes('--playthrough')) {
  vm.runInContext(fs.readFileSync('tools/dialogue-playthrough.js', 'utf8'), ctx, { filename: 'dialogue-playthrough' });
} else vm.runInContext('(' + checkDialogue.toString() + ')()', ctx, { filename: 'checkDialogue' });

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
    const callbacks = talks[2].filter(l => l.recall);
    assert(callbacks.length, pair);
    for (const callback of callbacks) assert.equal(callback.recall.length, options.length, pair);
    for (let reply = 0; reply < options.length; reply++) {
      Bank.story.bonds = { lv: {}, moves: [] };
      for (let n = 0; n < talks.length; n++) {
        App.screen = 'run';
        RunUI.mode = 'rest';
        bondTalk(s, { pair, n });
        if (n === 2) {
          const all = C.lines.concat(C.bondTail || []);
          for (const callback of callbacks) assert(all.some(l => nameIn(l.text) === nameIn(callback.recall[reply])), pair);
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
  // Every cue must still have a speaker on stage and a reachable line.
  // Check the actual pose channels at each step, including both return
  // trips across the fire and the asymmetric choice branches.
  let plays = 0;
  const staged = (id, lines) => {
    const play = CAMP_PLAYS[id];
    assert(play, 'Missing camp directions for ' + id);
    const cast = new Set(lines.map(l => l.who || l[0]));
    if (id === 'coatSketch') cast.add('hero'); // asleep with a hand on his sister's coat
    assert.deepEqual(new Set(play.cast), cast, id);
    const fork = lines.findIndex(l => l.ask);
    const reachable = new Set([0, ...lines.map((_, i) => i + 1)]);
    for (const [branch, opt] of (lines[fork]?.ask || [{ lines: [] }]).entries()) {
      for (let j = 0; j < opt.lines.length; j++) reachable.add('abc'[branch] + (j + 1));
      const scene = new CampPlay(id, 0, lines.concat(opt.lines));
      let time = 0;
      for (let i = 0; i < lines.length + opt.lines.length; i++) {
        if (fork >= 0 && i > fork) scene.choice = { at: fork, branch: 'abc'[branch] };
        if (i) scene.startLine(i, time);
        const line = scene.current, speech = line.text || line[2];
        const speaker = line.who || line[0];
        for (const cue of scene.pending) {
          if (cue.verb === 'pass') assert.notEqual(cue.arg, cue.who, id + ' passing to self');
          else assert.notEqual(cue.who, speaker, id + ' listening to self ' + speech);
          scene.hear(time, cue.letters - 1);
          assert(!cue.fired, id + ' listened too early');
        }
        scene.hear(time, speech.length);
        const events = scene.events.length;
        scene.hear(time + 0.1, speech.length);
        assert.equal(scene.events.length, events);
        assert(scene.pending.every(c => c.fired), id);
        const end = scene.until;
        for (; time < end + 0.04; time += 1 / 12) {
          scene.frame(time);
          assert(Object.values(scene.camera).every(Number.isFinite), id);
          if (scene.prop) assert(Number.isFinite(scene.prop.x + scene.prop.y), id);
          for (const k of scene.cast) {
            const at = scene.seats[k];
            assert(Number.isFinite(at.x + at.y) && Math.abs(at.dir) === 1, id);
            const pose = k === 'sister' ? { ...ART.sister.poses.c4Sit } :
              k === 'rival' ? { ...ART.rival.poses.idle } : Camp.pose(k, time);
            scene.pose(k, pose);
            for (const key in pose) if (typeof pose[key] === 'number') assert(Number.isFinite(pose[key]), id + ' ' + k + ' ' + key);
          }
        }
      }
      plays++;
    }
    for (const [n, who, action, arg, word] of play.actions) {
      assert(reachable.has(n) && cast.has(who), id + ' ' + n + ' ' + who);
      if (word) {
        const line = typeof n === 'number' ? lines[n - 1] : lines[fork].ask['abc'.indexOf(n[0])].lines[+n[1] - 1];
        assert((line.text || line[2]).includes(word), id + ' ' + n + ' missing ' + word);
      }
      if (['touch', 'wrap', 'face', 'pass'].includes(action)) assert(cast.has(arg), id + ' ' + arg);
    }
  };
  for (const talk of allTalks) if (talk.id !== 'chin') staged(talk.id, talk.lines);
  for (const [pair, talks] of Object.entries(BOND_TALKS)) talks.forEach((lines, i) => {
    if (!lines[0].lesson && !lines[0].supper) staged(pair + (i + 1), lines);
  });
  for (const [act, talk] of Object.entries(CAMP_SCENES)) if (talk) staged('act' + act, talk.lines);
  staged('actPair', PAIR_NIGHT);
  staged('actNight', NIGHT_BEFORE);
  for(const [pair,talks] of Object.entries(BOND_TALKS)) talks.forEach((lines,index)=>{
    if(lines.some(l=>l.afterTruth)) staged(pair+(index+1),lines.map(l=>({...l,text:l.afterTruth||l.text})));
  });
  const savedStory = Bank.story;
  Bank.story = { ...savedStory, rival2Bowl: false };
  assert(!CAMP_SCENES[4]);
  for (const heard of [false, true]) {
    Bank.story = { ...savedStory, rival2Bowl: true, emberSaid: heard ? { 'f-up': true } : {} };
    const lines = CAMP_SCENES[4].lines.map(l => ({ ...l }));
    assert.equal(lines.some(l => l.text.includes("I've heard things")), heard);
    staged('act4', lines);
  }
  // The notebook scene can follow either history of the talking sword.
  for (const campAct4 of [false, true]) for (const emberSaid of [{}, { 'f-elbow': true }, { 'f-up': true }, { other: true }]) {
    Bank.story = { ...savedStory, campAct4, emberSaid };
    const lines = CAMP_SCENES[5].lines;
    const scene = new CampPlay('act5', 0, lines);
    const page = lines.findIndex(l => l.notebook);
    assert.equal(page >= 0, campAct4);
    assert.equal(scene.actions.find(a => a[2] === 'beckon')[0], lines.length);
    for (const [i, line] of lines.entries()) {
      if (line.cueWord) assert(line.text.includes(line.cueWord));
      if (i) scene.startLine(i, i * 3);
      scene.hear(i * 3 + 0.5, line.text.length);
      scene.frame(i * 3 + 2);
      if (campAct4 && (i === page || i === page + 4)) assert.equal(scene.prop?.owner, 'mage');
    }
    assert.equal(scene.seats.hero.dir, 1);
  }
  Bank.story = savedStory;
  for (const lines of [PAIR_NIGHT, PAIR_NIGHT.filter(l => !l.when)]) {
    const actions = new CampPlay('actPair', 0, lines).actions;
    for (const [n, who, verb, , cue] of actions) {
      if (cue) assert(lines[n - 1].text.includes(cue), 'first watch ' + cue);
      if (verb === 'jump' && who === 'duelist') assert.equal(lines[n - 1].text, 'I can?');
    }
  }
  // A fast reveal can arm the handoff, but must never finish it.
  for (const [id, n, from, to] of [['onions',2,'hero','mage'], ['tea',6,'mage','hero'],
    ['breakfast',5,'hero','duelist']]) {
    const talk = CAMP_CONVERSATIONS.find(c => c.id === id);
    const p = new CampPlay(id,0,talk.lines);
    for (let i = 1; i < n; i++) p.startLine(i,i*3);
    const t = (n-1)*3;
    p.frame(t);
    assert.equal(p.prop.owner,from,id);
    p.hear(t,talk.lines[n-1][2].length);
    p.frame(t+0.6);
    assert.equal(p.prop.dest,to,id);
    assert(p.prop.fraction > 0 && p.prop.fraction < 1 && p.until > t+1,id);
    p.frame(p.until + 0.01);
    assert.equal(p.prop.owner,to,id);
  }
  {
    const p = new CampPlay('lateanswer',0,CAMP_CONVERSATIONS.find(c=>c.id==='lateanswer').lines);
    for (let i=1; i<=8; i++) p.startLine(i,i*3);
    p.frame(24.5);
    const x = p.seats.archer.x;
    assert(!p.prop);
    p.frame(25.3);
    assert(p.seats.archer.up > 0.9 && p.seats.archer.x > x);
    p.frame(26.2);
    assert.equal(p.seats.archer.up,0);
    assert.equal(p.seats.healer.x-p.seats.archer.x,24);
  }
  {
    const p = new CampPlay('d-low',0,CAMP_CONVERSATIONS.find(c=>c.id==='d-low').lines);
    for (let i=1; i<4; i++) p.startLine(i,i*3);
    p.frame(9.9);
    const {healer,duelist} = p.seats;
    assert.equal(healer.x-duelist.x,21);
    assert(healer.reach > 0.9 && duelist.reach > 0.8 && p.until > 10.6);
    assert(!p.fx.some(f=>f.name==='stitch'));
  }
  // Follow the moving hands at frame rate. A prop can make it to the
  // right destination while jumping across someone's lap on the way.
  for (const [id, play] of Object.entries(CAMP_PLAYS)) {
    // A spoken handoff changes who has the object for the next action.
    const lines = CAMP_CONVERSATIONS.find(c => c.id === id)?.lines || [];
    const p = new CampPlay(id, 0, lines);
    let time = 0, prev;
    for (let i = 0; i < Math.max(...play.actions.map(([line]) => +line || 0)); i++) {
      if (i) p.startLine(i, time);
      p.hear(time, Infinity);
      for (; time < p.until + 0.05; time += 1 / 60) {
        p.frame(time);
        const item = p.prop;
        if (p.otherProp) {
          assert(Number.isFinite(p.otherProp.x + p.otherProp.y) && p.otherProp.owner !== item.owner, id);
        }
        if (item && item.item === prev?.item) {
          assert(Math.hypot(item.x - prev.x, item.y - prev.y) < 2.5, id + ' jumps with ' + item.item);
        }
        if (item?.dest) {
          for (const k of [item.owner, item.dest]) {
            const s = p.seats[k];
            assert(Math.abs(item.x - s.x) * s.grip.w < 18, id + ' out of reach for ' + k);
          }
        }
        if (id === 'hero+duelist2') assert.equal(p.seats.duelist.up, 1, 'Simon sits mid-lesson');
        if (id === 'l-sing') assert.equal(p.tent.x, 360, 'tent follows Celestia');
        prev = item;
      }
    }
    if (['hero+mage1', 'hero+archer3', 'ribbon'].includes(id)) {
      assert(p.otherProp && p.prop && p.otherProp.owner !== p.prop.owner, id + ' lost the first prop');
    }
  }
  // Read these gestures on either side of the line change. The player can
  // reveal the next sentence immediately after the previous movement.
  for (const id of ['sidegate','badportrait','backrow','halfprice']) {
    const talk = CAMP_CONVERSATIONS.find(c => c.id === id);
    const p = new CampPlay(id, 0, talk.lines);
    for (let i = 0; i < talk.lines.length; i++) {
      const t = i * 2;
      if (i) p.startLine(i,t);
      p.frame(t + 0.72);
      if (id === 'sidegate' && i === 5) {
        assert(p.seats.archer.reach > 0.95 && p.seats.healer.lean > 3, 'Celestia missed the scar');
      }
      if (id === 'badportrait' && i === 6) {
        assert(p.doodle === 1 && p.rotation > 0.5 && p.rotation < 1, 'drawing should be turning');
      }
      if (id === 'backrow' && i < 5) assert(!p.prop, 'portrait revealed early');
      if (id === 'backrow' && i === 10) assert.equal(p.prop.owner, 'mage');
      if (id === 'halfprice' && i === 11) {
        const pose = Camp.pose('duelist', t);
        p.pose('duelist',pose);
        assert(p.seats.duelist.up === 1 && pose.rHx < -10 && pose.lHx > 10, 'Simon dropped his pose');
      }
    }
  }
  const standing = new CampPlay('hero+mage3', 0, []);
  // Place a prop against the actual grip, including mirrored poses.
  for (const [kind, rig] of [['archer', archRig], ['duelist', duelRig], ['mage', mageRig], ['healer', healRig]]) {
    const play = new CampPlay('act5', 0, []);
    for (const dir of [-1,1]) {
      const a = play.seats[kind], pose = Camp.pose(kind, 0);
      a.dir = dir;
      play.prop = { owner: kind, item: 'cup' };
      play.hold(a, {x:a.x+dir*10,y:a.y-12}, 1);
      play.pose(kind, pose);
      play.attachProps();
      const h = rig(pose).hand;
      assert.equal(play.prop.x, a.x + dir * h.x);
      assert.equal(play.prop.y, a.y + h.y);
    }
  }
  let hip;
  for (let i = 0; i <= 60; i++) {
    standing.frame(i / 60);
    const p = Camp.pose('mage', 0);
    standing.pose('mage', p);
    const height = mageRig(p).body;
    if (i) assert(Math.abs(height - hip) <= 1, 'Sophie pops up from her seat');
    hip = height;
  }
  for (const act of [13, 14, 15]) {
    const talk = Camp4.next({ ...s, act, rivalAway: true });
    assert(!talk.lines.some(([who]) => who === 'rival'));
  }
  const gestures = new Set(['tilt', 'sweat', 'laugh', 'duck', 'look', 'bow', 'lean', 'shake', 'breath', 'notice', 'soft', 'nod', 'recoil', 'alert']);
  let reactions = 0;
  const checkActing = (id, lines) => {
    for (const { who, text, say, mood, friends, cueWord } of lines) {
      if (mood && PORTRAIT_LAYOUT[who]) assert(TalkFaces.hasMood(who, mood), id + ' ' + who + ' ' + mood);
      if (cueWord) assert((text || say).includes(cueWord), id + ' ' + cueWord);
      for (const [listener, gesture] of Object.entries(friends || {})) {
        assert(kinds.includes(listener) || listener === 'hero' ||
          (ROAD_EVENTS[id] && ['sister', 'rival', 'THE KEEPER'].includes(listener) &&
           lines.some(l => Skit.keyOf(l) === listener)), id + ' ' + listener);
        assert.notEqual(listener, who === 'duelistBare' ? 'duelist' : who, id);
        assert(gestures.has(gesture) || (ROAD_EVENTS[id] && gesture === 'splash'), id + ' ' + gesture);
        reactions++;
      }
    }
  };
  for (const [pair, talks] of Object.entries(BOND_TALKS)) {
    for (const talk of talks) checkActing(pair, talk.flatMap(l => [l, ...(l.ask || []).flatMap(o => o.lines)]));
  }
  for (const [id, e] of Object.entries(ROAD_EVENTS)) {
    if (e.scene) continue;
    const lines = [...(e.talk || []), ...e.choices.flatMap(c => [c, c.win, c.lose, c.won, c.lost].flatMap(b => b?.after || []))];
    checkActing(id, lines);
  }
  for (const [id, e] of Object.entries(CAMP_SCENES)) if (e) checkActing(id, e.lines);
  checkActing('first night together', PAIR_NIGHT);
  checkActing('before the flight', NIGHT_BEFORE);
  for (const id of ['shrine', 'duelistJoin', 'strangerAbbey', 'strangerThanks', 'area1End', 'hollow', 'hand']) {
    checkActing(id, CUTSCENES[id].flatMap(page => page.lines || []));
  }
  for (const type of gestures) {
    const p = Object.freeze({ tip: 0, lean: 0, drop: 0, leanF: 0, twist: 0, headYaw: 0, stt: 0 });
    for (let i = 0; i <= 51; i++) {
      const q = CampScene.friendPose(p, { age: i / 60, type });
      assert(Object.values(q).every(Number.isFinite), type);
      if (i === 0 || i === 51) assert(Object.values(q).every(v => Math.abs(v) < 1e-5), type);
    }
  }
  assert.equal(new Set(allTalks.map(t => t.id)).size, allTalks.length);
  for (const t of allTalks) {
    checkActing(t.id, t.lines.map(([who, mood, text, friends]) => ({ who, mood, text, friends })));
    for (const [, , text] of t.lines) assert(text, t.id);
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
  Bank.story.a5Watch = {listener:'healer',pair:false};
  ROAD_EVENTS.longStone.choices[2].fx({ map: { nodes: {} } });
  const saved = JSON.stringify(Bank.data()), key = Bank.key;
  localStorage.getItem = k => k === key ? saved : null;
  Bank.story = {};
  Bank.load();
  assert.deepEqual(Bank.story.bonds.answers, JSON.parse(saved).story.bonds.answers);
  assert.deepEqual(Object.values(Bank.story.campConversations), ['hands']);
  assert.equal(Bank.story.a4Stone.choice, 'climb');
  assert.deepEqual(Bank.story.a5Watch,{listener:'healer',pair:false});
  delete Bank.story.a5Watch;
  delete Bank.story.a4Stone;
  for (let m = 1; m < 16; m++) {
    s.party = party(m);
    for (let act = 1; act <= 18; act++) {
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
  Cutscene.pt0 = App.wall - 0.65;
  App.wall += 0.15;
  Cutscene.key('Space');
  assert.equal(Cutscene.li, 0);
  App.wall += 0.16;
  Cutscene.key('Space');
  assert.equal(Cutscene.li, 1);
  Cutscene.P = null;
  App.screen = 'run';
  // The word is counted in displayed characters, including a renamed hero.
  // Keep the second face long enough to read it even on repeated advance.
  const quip = { who: 'duelist', text: '{hero}, you owe me a coat.', cueWord: 'owe',
    friends: { archer: 'tilt', mage: 'laugh' } };
  const spoken = nameIn(quip.text), heard = spoken.indexOf('owe') + 3;
  // Skits hold the cast steady across speaker changes, including a named
  // guest introducing herself. Early taps can only bank one advance.
  for (const id of ['bellTower','cottage']) {
    const lines = ROAD_EVENTS[id].talk, arrival = lines.find(l=>l.enterOnCall);
    const cast = Skit.make(lines,true), seat = cast.seats.find(a=>a.key === Skit.keyOf(arrival));
    const places = cast.seats.map(a=>a.x);
    Skit.update(cast, {}, lines[0], 0, lines[0].text, 1);
    assert(seat.waiting,id);
    Skit.update(cast, {}, arrival, 0, arrival.text, 2);
    assert(!seat.waiting && seat.arrival === 2,id);
    assert.deepEqual(cast.seats.map(a=>a.x),places);
  }
  assert.equal(ROAD_EVENTS.kite.act, 5);
  assert.equal(ROAD_EVENTS.kiteBackSoon.act, 18);
  for (const id of ['stones','chick','soup','cart','candles','bridge','bellTower','lantern','frozenPond','cottage','goats','sap','coldCamp','soupLine','sleepingWhale','shoePairs','lastScoop','appleTin','rollDown','haroldHat','whoseMap','oneOar','holdThis','castle','theQueue','bandstand','oneTooMany','pathNest','onePlank','kite','kiteBackSoon']) {
    const e = ROAD_EVENTS[id];
    checkActing(id,e.talk);
    for (const c of e.choices) for (const r of [c,c.win,c.lose,c.won,c.lost]) if (r?.after) checkActing(id,r.after);
  }
  const guest = Skit.make([{ name: 'THE GIRL' }, { name: 'SELKA' }, ...two], true);
  assert.deepEqual(guest.seats.map(a => a.key), ['reaper', 'hero', 'mage']);
  assert.equal(Skit.make([two[0]]), null);
  const reunion = [{ who: 'hero', text: 'Ready?', friends: { sister: 'soft' } },
    { who: 'mage', text: 'Wait!' }, { name: 'HIS SISTER', text: 'Ready.' }];
  const group = Skit.make(reunion, true);
  const sis = group.seats.find(a => a.key === 'sister');
  assert.equal(sis.facing, -1);
  Skit.update(group, {}, reunion[0], 6, 'Ready?', 1);
  Skit.update(group, {}, reunion[0], 6, 'Ready?', 1.3);
  assert.equal(sis.mood, 'happy');
  assert(!Skit.make([reunion[0]], true).seats.some(a => a.key === 'sister'));
  assert(Skit.make([reunion[0]], true, group).seats.some(a => a.key === 'sister'));
  {
    const swim = ROAD_EVENTS.nightSwim.talk;
    const shove = swim.find(l => l.friends?.rival === 'splash');
    const cast = Skit.make(swim, true), rival = cast.seats.find(a => a.key === 'rival');
    const cue = shove.say.indexOf('shove') + 5;
    Skit.update(cast, {}, shove, cue - 1, shove.say, 1);
    assert(!rival.beat);
    Skit.update(cast, {}, shove, cue, shove.say, 1.1);
    Skit.update(cast, {}, shove, cue, shove.say, 1.4);
    assert.equal(rival.mood, 'surprised');
    assert(Skit.pose(rival, 1.32, true).y < 0);
    assert(Skit.pose(rival, 1.54, true).splash);
    assert(!Skit.pose(rival, 1.54, false).splash);
    assert.equal(Skit.pose(rival, 2.1, true).y, 0);
    const offer = ROAD_EVENTS.twoCups.choices[0].after;
    const tea = Skit.make(offer, true);
    for (const t of [1, 1.2]) Skit.update(tea, {}, offer[0], 100, offer[0].text, t);
    assert.equal(tea.seats.find(a => a.key === 'THE KEEPER').mood, 'surprised');
  }
  RoadEv.play(two, 'done');
  for (let i = 0; i < 4; i++) {
    App.wall += 0.13;
    RoadEv.key('Space');
    RoadEv.reactionTick();
    assert.equal(RoadEv.i, 0);
  }
  App.wall += 0.14;
  RoadEv.reactionTick();
  RoadEv.reactionTick();
  assert.equal(RoadEv.i, 1);
  const skit = Skit.make([quip, two[1]], true);
  const skitSeats = skit.seats.map(a => a.x);
  Skit.update(skit, RoadEv, quip, heard - 1, spoken, App.wall);
  assert.equal(skit.beat.at, undefined);
  Skit.update(skit, RoadEv, quip, heard, spoken, App.wall);
  const laughing = skit.seats.find(a => a.key === 'mage');
  assert(laughing.beat.at > skit.seats.find(a => a.key === 'archer').beat.at);
  App.wall = laughing.beat.at + 0.18;
  Skit.update(skit, RoadEv, quip, spoken.length, spoken, App.wall);
  assert.equal(laughing.mood, 'giggle');
  assert(Skit.pose(laughing, App.wall, true).y < 0);
  assert.equal(Skit.pose(laughing, App.wall, false).y, 0);
  assert.equal(Skit.pose(laughing, App.wall, true).mark, 'laugh');
  assert.equal(Skit.pose(laughing, App.wall, false).mark, null);
  const warn = { who: 'archer', mood: 'worried', react: 'alert', text: "Stop!", friends: { mage: 'sweat' }, cueWord: "Stop" };
  // The mask stays with the child across the fight. A new seat in the
  // victory skit must start bare, then change back when he returns it.
  const door = ROAD_EVENTS.shelter.choices[0];
  for (const lines of [door.after, door.won.after]) {
    const atDoor = Skit.make(lines, true);
    const simon = atDoor.seats.find(a => a.key === 'duelist');
    for (const [i, line] of lines.entries()) {
      const words = line.text || line.say;
      Skit.update(atDoor, {}, line, words.length, words, 1 + i);
      assert.equal(simon.unmasked, lines === door.after || i < lines.length - 1);
    }
  }

  const alarm = Skit.make([warn, { who: 'mage', text: 'Sorry.' }], true);
  Skit.update(alarm, {}, warn, 2, warn.text, 1);
  const tess = alarm.speaker, sophie = alarm.seats.find(a => a.key === 'mage');
  assert.equal(Skit.pose(tess, 1.25, true).mark, 'alert');
  assert(Skit.pose(tess, 1.25, true).y < 0);
  assert(!sophie.beat);
  Skit.update(alarm, {}, warn, 5, warn.text, 1.3);
  assert.equal(Skit.pose(sophie, 1.55, true).mark, 'sweat');
  assert(Skit.holding(alarm, warn, true, 1.7));
  assert(!Skit.holding(alarm, warn, true, 2.3));
  assert(Skit.holding(skit, quip, true, laughing.beat.at + 0.6));
  assert(!Skit.holding(skit, quip, true, laughing.beat.at + 0.9));
  Skit.update(skit, RoadEv, two[1], 0, two[1].text, App.wall);
  assert.deepEqual(skit.seats.map(a => a.x), skitSeats);
  assert.equal(skit.speaker, laughing);
  RoadEv.play([quip, two[1]], 'done');
  App.wall += 1.2;
  const showQuip = n => uiListener(RoadEv, quip, n, spoken.length, false, 248, 190, 624);
  showQuip(heard - 1);
  assert.equal(RoadEv.listener.at, undefined);
  showQuip(heard);
  assert.equal(RoadEv.listener.at, App.wall);
  assert.deepEqual(RoadEv.listener.cast, ['archer', 'mage']);
  RoadEv.key('Space');
  App.wall += 0.5;
  RoadEv.reactionTick();
  assert.equal(RoadEv.i, 0);
  App.wall += 0.16;
  RoadEv.reactionTick();
  assert.equal(RoadEv.i, 1);
  s.party = party(1);
  RoadEv.listener = null;
  showQuip(heard);
  assert.deepEqual(RoadEv.listener.cast, ['mage']);
  assert.equal(RoadEv.listener.span, 0.48);
  s.party = party(15);
  // An advance during the listener's entrance carries exactly one line.
  RoadEv.play(two, 'done');
  App.wall += 1.2;
  RoadEv.listener = { line: two[0], at: App.wall };
  RoadEv.key('Space');
  App.wall += 0.22;
  RoadEv.key('Space');
  assert.equal(RoadEv.i, 0);
  assert(RoadEv.listener.queued);
  App.wall += 0.3;
  RoadEv.reactionTick();
  assert.equal(RoadEv.i, 1);
  RoadEv.key('Space');
  assert.equal(RoadEv.i, 1);
  RoadEv.phase = null;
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
  C.say([{ who: 'archer', text: 'Hey!', friends: { hero: 'laugh', mage: 'notice' } },
    { who: 'hero', text: 'What?', friends: { archer: 'tilt' } }]);
  App.wall += 0.16;
  C.listenerBeats();
  C.nextLine();
  App.wall += 0.24;
  assert.deepEqual(C.listenerBeats().map(b => b.who), ['hero', 'mage', 'archer']);
  App.wall += 0.72;
  assert.deepEqual(C.listenerBeats().map(b => b.who), ['mage', 'archer']);
  C.end();
  // The two teaching each other happens in real time, even when a tap
  // backdates the typewriter. Sample the same rigs the camp actually draws.
  for (const spam of [false, true]) {
    App.screen = 'run';
    RunUI.mode = 'rest';
    bondTalk(s, { pair: 'mage+healer', n: 0 });
    const times = C.lesson;
    let flakes = 0, frozen = 0, angle = 0, last = 0, harmony = 0;
    for (let frame = 0; C.on && frame < 3600; frame++) {
      App.wall += 1 / 30;
      talkTick();
      if (!C.on) break;
      const act = new FrostLesson(times, App.wall);
      for (const k of ['mage', 'healer']) act.pose(k, Camp.pose(k, App.wall));
      assert([act.hand.x, act.hand.y, act.cuff.x, act.cuff.y, act.knee.x, act.knee.y].every(Number.isFinite));
      assert(Math.abs(last - act.focus) < 0.05);
      last = act.focus;
      if (act.flake > 0.8) { assert(act.turned); flakes++; }
      if (act.frost > 0.8) { assert(act.turned && times.copy != null); frozen++; }
      if (act.push > 0.5) angle++;
      if (act.voice > 0.3 && act.harmony > 0.3) harmony++;
      if (spam || App.wall - C.lt0 > C.lines[C.i].text.length / C.CPS + 1.1) C.key('Space');
    }
    assert(!C.on && !C.lesson && last < 0.01);
    assert(flakes > 25 && frozen > 60 && angle > 3 && harmony > 5);
    assert(times.laugh < times.swap && times.swap < times.duet && times.duet < times.palm && times.palm < times.show);
    for (const l of C.lines) assert(Number.isFinite(times[l.lesson]));
  }
  C.say(BOND_TALKS['mage+healer'][0]);
  App.wall += 0.15; C.key('Space');
  App.wall += 0.15; C.key('Space');
  assert(C.lesson.advance && C.i === 0);
  C.key('ShiftLeft');
  assert(!C.lesson && !C.on);
  // Both people have to reach the same bowl, even with a buffered tap
  // on every frame. The voice test walks back in on either answer.
  const seats = JSON.stringify(Camp.SEATS);
  for (const spam of [false, true]) for (const answer of [null, 0, 1]) {
    const pair = 'duelist+healer';
    Bank.story.bonds = { lv: {}, moves: [] };
    bondTalk(s, { pair, n: answer == null ? 0 : 1 });
    C.askSel = answer || 0;
    const times = C.supper;
    let held = 0, sip = 0, spill = 0, wipe = 0, back = 0, prev;
    for (let i = 0; C.on && i < 2700; i++) {
      App.wall += 1 / 30;
      talkTick();
      if (!C.on) break;
      const a = new CampSupper(times, App.wall);
      if (prev) {
        assert(Math.abs(a.camera.x - prev.camera.x) < 1);
        assert(Math.abs(a.camera.zoom - prev.camera.zoom) < 0.04);
        assert(Math.hypot(a.bowl.x - prev.bowl.x, a.bowl.y - prev.bowl.y) < 2);
      }
      for (const k of ['duelist', 'healer']) {
        const p = Camp.pose(k, App.wall);
        a.pose(k, p);
        assert(Object.values(p).every(Number.isFinite));
        if (a.offer === 1 && !a.take) {
          assert(a.maskDown);
          const rig = k === 'duelist' ? duelRig(p) : healRig(p), at = a.seats[k];
          assert(Math.abs(at.x + at.dir * rig.hand.x - a.bowl.x) <= 4);
          assert(Math.abs(at.y + rig.hand.y - a.bowl.y) <= 3);
          held++;
        }
      }
      if (a.sip > 0.9) sip++;
      if (a.spill) spill++;
      if (a.wipe > 0.8 && !a.spill) wipe++;
      if (a.back > 0.95) back++;
      prev = a;
      if (spam || App.wall - C.lt0 > C.lines[C.i].text.length / C.CPS + 1.1) C.key('Space');
    }
    assert(!C.on && !C.supper && !C.beats);
    if (answer == null) assert(held && sip && spill && wipe);
    else {
      assert(back && prev.back === 0 && prev.collect === answer);
      assert.equal(Bank.story.bonds.answers[pair], answer);
    }
    assert.equal(JSON.stringify(Camp.SEATS), seats);
  }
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
    // Allow the whole exchange before the choice, even at normal reading speed.
    assert(Number.isFinite(T.choice));
    const frameLimit = Math.ceil((T.choice - t + 1) * fps);
    for (let frame = 0; t < T.choice - 1e-6 && frame < frameLimit; frame++) {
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
      if (t >= T.catch - 0.4 && t < T.catch + 0.38) {
        p.P.duelist = actors[1].at;
        const pose = p.pose('duelist', t);
        const [guard, point] = duelBlade(duelRig(pose), pose);
        assert(point.y > guard.y && Math.abs(point.x - guard.x) < 5, 'Simon swept the chain on approach');
      }
      if (t >= T.catch + 0.18 && t < T.release) {
        const [a, d] = actors.map(actor => actor.at);
        p.P.archer = a; p.P.duelist = d;
        const hand = archRig(p.pose('archer',t)).hand;
        const sleeve = duelRig(p.pose('duelist',t)).handL;
        assert(Math.hypot(a.x + a.dir * hand.x - d.x - d.dir * sleeve.x,
          a.y + hand.y - d.y - sleeve.y) < 0.01, 'Tess lost Simon during the pull');
      }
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
    assert(T.listen > T.release + 2.3 && T.ask > T.listen);
    assert.equal(p.place('archer', T.ask).dir, -1);
    assert.equal(p.place('mage', T.ask).dir, 1);
    assert.equal(p.place('archer', T.choice).dir, 1);
    assert(T.hide < T.cut && T.cut < T.release && p.low('duelist', T.cut) > 0.95);
    const impact = p.S[p.LINES.findIndex(l => l.id === 'impact')];
    assert(impact > T.cut && impact - T.cut < 0.7);
    assert.deepEqual(p.listenersAt(T.cut + 0.06).map(b => b.who), ['duelist']);
    assert.deepEqual(p.listenersAt(T.cut + 0.23).map(b => b.who), ['duelist', 'mage']);
    assert(p.S[p.LINES.findIndex(l => l.id === 'check')] < T.release);
    assert(T.cut < T.glance && T.glance < T.show);
    assert(p.place('duelist', T.cut).x > 260);
    assert.equal(p.place('archer', T.show).dir, -1);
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
  C.looks = {}; // Start a fresh gaze test after the lesson's seated poses.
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
  // First-visit scenes must reach the battle even with just Ash and
  // when skipped. Check the actual boss pool rather than a preview id.
  for (const [act, kind, id] of [[1, 'shellbeast', 'shellBeastApproach'], [2, 'bearer', 'frozenBearerApproach'], [8, 'handR', 'giantsHandsApproach']]) {
    const enc = actPool({ act }, 'boss').find(e => e.kinds[0] === kind);
    assert.equal(enc.beforeCut, id);
    const p = ANIM_SCENES[id];
    for (let mask = 0; mask < 16; mask++) {
      let ended = 0;
      p.start({ ...s, act, party: party(mask) }, null, () => ended++);
      assert(p.LINES.length && p.LINES.every(l => p.kinds.includes(l.who)), id);
      assert(Number.isFinite(p.len) && p.len > 2);
      for (let t = 0; t < p.len; t += 0.05) {
        const cam = p.camera(t);
        assert(Number.isFinite(cam.x + cam.y + cam.z), id);
        for (const k of p.kinds) {
          const a = p.place(k, t);
          assert(Number.isFinite(a.x + a.y + a.gone), id + ' ' + k);
        }
      }
      if (id === 'frozenBearerApproach') {
        assert(p.pose('bearerFB', 0).sep > 0.5);
        assert.equal(p.pose('bearerFB', p.out).sep, 0);
      }
      p.key('ShiftLeft');
      for (let i = 0; i < 90 && !ended; i++) { App.wall += 1 / 30; p.tick(); }
      assert.equal(ended, 1, id);
    }
  }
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
  assert(rest.sAt('chain', 0) - rest.T.boom < 0.4);
  assert(rest.LINES.every(l => !l.react || typeof l.react === 'string'));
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
    const times = stairs ? [p.T.floor, p.T.leave + p.T.homeD] : [p.sAt('goes', 0.3), p.TM().on + 0.3];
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
  // At the apex of the rescue the tallest passenger still needs room
  // under the letterbox. Check pickup motion too, before the dive.
  {
    const p = ANIM_SCENES.a4Carry;
    for (let say = 0; say < A4_CARRY.length; say++) {
      p.say = say;
      p.start(s, null, () => {});
      const T = p.times2(), pile = p.pile();
      assert.equal(pile.length, 5);
      for (const k of pile) {
        let prev, velocity;
        for (let frame = 0; frame <= (T.J + 0.48) * 60; frame++) {
          const t = frame / 60, a = p.place(k, t), y = a.y - (a.lift || 0);
          if (prev) {
            const dx = a.x - prev.x, dy = y - prev.y;
            assert(Math.hypot(dx, dy) < 10, k + ' moved too far at ' + t);
            if (velocity) assert(Math.hypot(dx - velocity.dx, dy - velocity.dy) < 4.5, k + ' snapped at ' + t);
            velocity = { dx, dy };
          }
          prev = { x: a.x, y };
          if (t < T.J - 0.5 || k !== 'hero') continue;
          const c = p.camera(t);
          assert(AH / 2 + (y - 46 - c.y) * c.z > SCB.BAR, 'Ash clipped during the jump');
        }
      }
    }
    delete p.say;
    const prevStory = Bank.story;
    for (const [choice, match] of [['rest', /sat/], ['dig', /crab/], ['climb', /boats/], [undefined, /warm/], [null, null]]) {
      Bank.story = { a4Stone: choice ? { choice } : choice !== null };
      const lines = a4Lines('a4Back', s), ew = lines.find(l => l.id === 'ew');
      if (match) {
        assert(match.test(ew.text), choice);
        assert.notEqual(ew.who, lines.find(l => l.id === 'fing').who);
      } else assert(!ew);
      assert.equal(a4Lines('a4Sea', s).find(l => l.id === 'stone').text.includes('thought'), !match);
    }
    Bank.story = prevStory;
  // The pictures must use the same companions as the staged conversation
  // even if a different party opened this scene on a previous run.
  const priorRun = Run.s;
  try {
    for (let mask = 0; mask < 16; ++mask) {
      const crew = party(mask), has = k => crew.some(p => p.kind === k);
      Run.s = { ...s, party:crew, bench:[] };
      for (const id of ['a4Up','a4Early','a4Doors','a5Star','a5Lamps','a5Ashore','hrDark','a5Hum']) {
        const scene = ANIM_SCENES[id];
        scene.start(Run.s, null, () => {});
        const picture = CUTSCENES[id][0].lines;
        assert.deepEqual(picture.map(l=>[l.id,l.who]),scene.LINES.map(l=>[l.id,l.who]),id+' party '+mask);
        const line = key => picture.find(l=>l.id===key);
        if (id==='a4Early') assert.equal(!!line('coming'), !!mask);
        if (id==='a5Lamps') {
          assert.notEqual(line('tell').who, line('ill').who);
          if (has('duelist')) {
            const k = line('here').who, t = scene.sAt('its');
            assert.notEqual(k,'duelist');
            assert(Math.abs(scene.place(k,t).x-scene.place('duelist',t).x)<44);
          }
        }
        if (id==='a5Ashore') {
          assert.equal(!!line('back'),has('duelist'));
          const count=crew.length-(has('duelist')?1:0);
          assert.equal((line('one').text.match(/one|two|three|four/ig)||[]).length,count ? count+1 : 0);
        }
        if (id==='hrDark') {
          assert.equal(line('stay').who,['mage','archer','healer','duelist'].find(has)||'raft3');
          assert.equal(line('hidden').who,mask?'raft3':'raft1');
        }
        if (id==='a5Hum') {
          for (const sat of [true,false]) {
            Bank.story = { 'cut.a5Cough':sat };
            assert.equal(CUTSCENES[id][0].lines.some(l=>l.id==='company'), sat && has('healer') && has('archer'));
          }
          Bank.story = prevStory;
        }
      }
    }
  } finally {
    Run.s = priorRun;
    Bank.story = prevStory;
  }
    for (const id of ['a4Doors', 'a4Chairs']) {
      const scene = ANIM_SCENES[id];
      scene.start(s, null, () => {});
      assert(scene.noBlade);
      for (let i = 0; i < scene.len * 60; i++) {
        const t = i / 60, mage = scene.place('mage', t), simon = scene.place('duelist', t);
        scene.P.duelist = simon;
        const edge = ART.duelist.edge(scene.pose('duelist', t));
        for (const pt of edge) {
          const dx = simon.x + pt.x * simon.dir - mage.x, dy = simon.y + pt.y - mage.y;
          assert(Math.abs(dx) > 16 || dy < -42 || dy > 2, id + ' rapier near Sophie at ' + t);
        }
      }
      if (id === 'a4Doors') {
        const t = scene.sAt('inside');
        assert(scene.place('hero', t).x < 356 && scene.place('mage', t).x > 382);
        assert.equal(scene.place('hero', t).dir, 1);
        assert.equal(scene.place('mage', t).dir, -1);
        assert.equal(scene.place('hero', scene.sAt('nolook')).dir, -1);
      } else {
        assert.equal(scene.place('sister', scene.sAt('ate')).dir, -1);
        assert.equal(scene.place('sister', scene.sAt('really')).dir, 1);
        assert.equal(scene.writing(scene.sAt('wrote')), 1);
        assert.equal(scene.place('mage', scene.sAt('wrote')).on, 0);
      }
    }
    const pier = ANIM_SCENES.a4Sea;
    pier.start(s, null, () => {});
    assert.equal(pier.heroSprite(pier.sAt('swords')), null);
    assert.equal(pier.P.hero.a, 0);
    assert.equal(pier.place('sister', pier.sAt('sail')).dir, -1);
    for (let t = pier.sAt('swords'); t < pier.eAt('got'); t += 1 / 60) {
      const a = pier.place('stranger', t), c = pier.camera(t);
      assert(a.a !== 0 && AH / 2 + (a.y - 35 - c.y) * c.z < AH - SCB.BAR - 76,
        'The Stranger disappeared behind the dialogue at ' + t);
    }
  }
  // Shorter greetings on return visits can put the last two shots in
  // reverse order. Follow the pan all the way to the choice.
  {
    const p = ROAD_SCENES.twonight();
    for (const how of [null, 'won', 'lost', 'walked']) {
      p.pastFix = how && { how };
      p.start(s, () => {});
      const start = p.St('ans') - 0.5;
      assert(Number.isFinite(start));
      let c = p.camera(start);
      for (let t = start + 1 / 60; t <= p.T.choice + 0.4; t += 1 / 60) {
        const a = p.camera(t);
        const shift = Math.hypot(a.x - c.x, a.y - c.y) * a.z + 220 * Math.abs(Math.log(a.z / c.z));
        assert(shift < 8, 'Night road camera jumped after ' + how + ' at ' + t);
        c = a;
      }
      assert.equal(c.z, 1.3);
      if (!how) assert(p.camera(p.St('ans') + 1.1).z >= 1.8);
    }
    delete p.pastFix;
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
      checkActing(id, p.LINES);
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
  // Party substitutions can change both the speaker and the text. Exercise
  // every story clock against the resolved line, including solo runs.
  for (const [act, before, after] of [[16,'a6Sandbar','a6Still'],[17,'a6Gate','a6Pass'],[18,'a6Knock','a6Cuff']]) {
    const enc = actPool({act},'boss')[0];
    assert.equal(enc.beforeCut,before);
    assert.equal(enc.afterCut,after);
  }
  let storyCues = 0;
  // Reuse the same scenes, as the viewer does when switching save histories.
  const priorStory = Bank.story;
  try {
    // A late start, an absent witness and a replay must not all get the same
    // dialogue. Resolve the history again on each entry, including the pictures.
    const initialAct=s.act;
    for(let mask=0;mask<16;mask++){
      s.party=party(mask);
      const here=k=>k==='hero'||s.party.some(p=>p.kind===k);
      for(const listener of ['healer','archer','mage','duelist','hero']){
        Bank.story={'cut.a5Cough':true, 'cut.a5Hum':true, a5Watch:{listener,pair:listener==='healer'}};
        const a=ANIM_SCENES.a6Fleet;
        a.start(s,null,()=>{});
        assert.equal(a.li('coat')<0,here(listener));
        assert.equal(a.li('along')>=0,listener==='healer'&&(mask&12)===12);
        assert.equal(a.LINES[a.li('why')].who,here(listener)?listener:here('healer')?'healer':here('mage')?'mage':'hero');
        assert.deepEqual(CUTSCENES.a6Fleet[0].lines.map(l=>l.id),a.LINES.map(l=>l.id));
      }
      for(const act of [16,17,18]){
        s.act=act;
        Bank.story={};
        assert.equal(Camp4.act(),act);
        const talk=Camp4.next(s);
        assert(talk&&talk.need.every(here),'no matching camp '+act+' '+mask);
        assert(CAMP4_TALKS[act].includes(talk),'generic first camp '+act);
        for(const [id,e] of Object.entries(ROAD_EVENTS)){
          if(e.act!==act||!roadFits(s,id))continue;
          for(const l of [...e.talk,...e.choices.flatMap(c=>c.after||[])]){
            // The opponent can speak before the player accepts the fight.
            const opponent = l.name && e.choices.some(c => c.fight?.kinds?.includes(l.who));
            if(l.who && l.who!=='rival' && !opponent) assert(here(l.who),id+' missing '+l.who);
          }
        }
      }
      Bank.story={a5AshoreSimon:true,campAct8:true};
      const home=ANIM_SCENES.a6Home;
      home.start(s,null,()=>{});
      assert.equal(home.li('needle')>=0,!!(mask&2));
      assert.equal(home.li('home')>=0,(mask&12)===12);
      assert.equal(home.LINES.some(l=>l.text.includes('chair')),(mask&12)===12);
    }
    s.act=initialAct;
    s.party = party(15);
    for (const prior of [false,true,false]) {
      Bank.story = prior ? {'cut.a5Hum':true,'cut.a5Cough':true,'cut.a6Gate':true,
        'cut.a6Camp':true,a5AshoreSimon:true,c4Heard:['nightSignal','practiceGrip','crookedKnot'],campConversations:{2:'badportrait'}} : {};
      for (const [id,has,skips] of [
        ['a6Fleet',[],['coat','dry']],['a6Camp',['boots'],[]],
        ['a6Knock',[],['post']],['a6Path',['found'],[]],['a6Home',['needle'],[]],['a6Jump',[],[]],['a6Apple',[],[]]
      ]) {
        const a = ANIM_SCENES[id];
        a.start(s,null,()=>{});
        for (const key of has.concat(skips)) assert.equal(a.li(key)>=0,has.includes(key)===prior,id+' '+key);
        const memory = {a6Jump:['hand','wrist'],a6Camp:['signal','hurry home'],a6Apple:['scarf','promised']}[id];
        if(memory)assert.equal(a.LINES[a.li(memory[0])].text.includes(memory[1]),id==='a6Camp'?!prior:prior,id+' recalls camp');
        const illustrated = CUTSCENES[id][0].lines.map(nameLine);
        assert.deepEqual(illustrated.map(l=>l.text),a.LINES.map(l=>l.text),id+' save history');
      }
    }
  } finally { Bank.story = priorStory; }
  for (let mask = 0; mask < 16; mask++) {
    s.party = party(mask);
    for (const [id, scene] of Object.entries(ANIM_SCENES)) {
      scene.start(s, id === 'duelistMeet' ? EVENTS.duelistMeet : null, () => {});
      if (id === 'rivalLost') {
        const reply = scene.LINES.at(-1);
        assert.equal(reply.id, 'go');
        assert.equal(reply.text.includes('Simon'), !!(mask & 2));
        assert.equal(scene.LINES.find(l => l.id === 'helps')?.who, mask & 2 ? 'duelist' : mask & 1 ? 'mage' : undefined);
      }
      if (id === 'fiveBack') {
        const count = scene.LINES.find(l => l.id === 'five').text;
        const n = s.party.length;
        assert.equal(count, ["I was starting to worry.", 'Two.', 'Three.', 'Four.', 'Five.'][n]);
      }
      if (id === 'nestGround') {
        for (const start of ['swords','where','up','here']) assert(Number.isFinite(scene.S_(start)), start + ' ' + mask);
        for (const t of [scene.T.f1, scene.T.f2, scene.T.f3]) {
          const camera = scene.camera(t);
          assert(Number.isFinite(t + camera.x + camera.y + camera.z), 'nest flight ' + mask);
        }
      }
      if (id === 'area3Home') {
        const mine = scene.LINES.filter(l => ['quest', 'wait', 'so'].includes(l.id)).map(l => l.who);
        assert.deepEqual(mine, mask & 1 ? ['mage', 'hero', 'mage'] : []);
        if (mine.length) assert(Math.cos(scene.heroAt(scene.S_('wait')).ang) > 0, 'Ash turns to Sophie');
      }
      if (id === 'area3Truth') {
        const lines = scene.LINES, index = lines.findIndex(l => l.id === 'sorry');
        assert.deepEqual(lines.slice(index, index + 4).map(l => l.voice || l.who), ['hero', 'ember', 'hero', 'ember']);
        assert(Number.isFinite(scene.heroAt(scene.S_('hi')).ang));
      }
      if (id.startsWith('a6')) {
        const seen = new Set();
        const rows = lines => lines.map(({id,who,mood,text}) => [id,who,mood,text]);
        assert.deepEqual(rows(CUTSCENES[id][0].lines.map(nameLine)),rows(scene.LINES),id+' illustrated cast '+mask);
        if (id === 'a6Camp') {
          assert.equal(scene.LINES[scene.li('question')].who,'hero');
          assert.equal(scene.li('closer')>=0,!!(mask&1));
          assert.equal(scene.li('company')>=0,(mask&6)===6);
          if (mask & 1) {
            const give=scene.sAt('finish'), sit=scene.sAt('sit');
            assert(scene.whereX('sister',give).x-scene.whereX('mage',give).x<=36,'bring the book within reach');
            assert(scene.whereX('mage',sit).x<scene.whereX('hero',sit).x,'Sophie is back beside Ash');
          }
        }
        if (id === 'a6Knock' || id === 'a6Fleet') {
          assert.equal(scene.li(id==='a6Knock'?'beside':'course')>=0,(mask&12)===12);
        }
        if (id === 'a6Path') assert.equal(scene.li('wait')>=0,!!mask);
        if (id === 'a6Apple') {
          assert.deepEqual(scene.kinds,['hero','sister']);
          assert.equal(scene.place('sister',scene.sAt('thanks',2.4)).dir,1);
          assert.equal(scene.place('sister',scene.sAt('good')).dir,-1);
        }
        for (const [k,path] of Object.entries(scene.W)) {
          for (let j=1;j<path.length;j++) assert(path[j][0]>=path[j-1][0],id+' '+k+' walk order');
        }
        for (const l of scene.LINES) {
          const label = id + ' ' + l.id + ' party ' + mask;
          assert(l.text && !seen.has(l.id),label);
          seen.add(l.id);
          // Gunnar and the wave are drawn together in a6Still.under().
          const wave = id==='a6Still' && l.who==='gunnar' && typeof scene.under==='function';
          assert(wave || scene.kinds.includes(l.who),label+' missing actor '+l.who);
          if(l.who==='sister') assert(['neutral','happy','teasing','laugh','determined','surprised','worried','quiet'].includes(l.mood),label);
          if(l.who==='strangerlast') assert(TalkFaces.hasMood('stranger',l.mood),label);
          if (l.who in PORTRAIT_LAYOUT) assert(TalkFaces.hasMood(l.who,l.mood),label + ' ' + l.mood);
        }
        for (const t of scene.S) {
          const cam = scene.camera(t);
          assert(Number.isFinite(cam.x + cam.y + cam.z),id);
          for (const k of scene.kinds) {
            const p = scene.place(k,t);
            assert(Number.isFinite(p.x + p.y + p.dir),id + ' ' + k);
          }
        }
      }
      for (const [i, line] of (scene.LINES || []).entries()) {
        if (!line.friends || !scene.listenersAt || !scene.C?.[i]) continue;
        const label = id + ' ' + (line.id || i) + ' party ' + mask;
        if (line.cueWord) assert(line.text.includes(line.cueWord), label + ' missing ' + line.cueWord);
        const j = line.cueWord ? line.text.indexOf(line.cueWord) + line.cueWord.length : line.text.length;
        const heard = scene.S[i] + scene.C[i][j - 1];
        assert(Number.isFinite(heard), label);
        const responses = scene.replies(line, 0.4);
        assert(!responses.some(b => b.who === line.who), label);
        for (const b of responses) assert(gestures.has(b.type), label);
        for (const t of [heard + 0.11, heard + 0.28]) {
          const active = scene.listenersAt(t);
          assert.equal(active.length, new Set(active.map(b => b.who)).size, label);
        }
        storyCues++;
      }
    }
  }
  // Walk real route hooks to the point that the node would open. Camp actions
  // still come from the menu, so talking, resting and training can be reordered.
  {
    const original={s:Run.s,story:Bank.story,play:Cutscene.play,reveal:Run.reveal,
      screen:App.screen,mode:RunUI.mode,open:RunUI.open,msg:RunUI.msg,rest:RestScene.start,
      offer:Run.offer,keep:Boat.keep,live:App.live,say:CampTalk.say};
    const stop={}, seen=[];
    try {
      Run.reveal=()=>{throw stop;};
      Cutscene.play=(id,done)=>{seen.push(id);done();};
      Boat.keep=done=>{Boat.S().sunk=true;done();};
      const enter=(type,row)=>{
        seen.length=0;
        assert.throws(()=>Run.enter({id:'test',type,row}),e=>e===stop);
        return seen.slice();
      };
      for (const mask of [0,15]) {
        const state=Run.s={...original.s,party:party(mask),act:15,duel:false,actCamp:true,boat:null,map:{rows:12,nodes:{}}};
        Bank.story={};
        assert.equal(Camp4.act(),13,'still at sea between acts');
        assert(!CAMP4_TALKS[15].includes(Camp4.next(state)));
        state.actCamp=false;
        Boat.S().sunk=false;
        assert.deepEqual(enter('fight',0),['a5Rocks','a5Ashore']);
        assert.deepEqual(enter('event',1),['a5Dusting']);
        assert.deepEqual(enter('rest',2),['a5Hum']);
        assert.equal(Bank.story.a5Watch.lostLamp,true);
        assert.deepEqual(enter('rest',10),[]);
        assert.deepEqual(enter('boss',11),[]);
        Bank.story={'cut.a5Ashore':true};
        assert.deepEqual(enter('rest',2),['a5Dusting']);
        assert.deepEqual(enter('rest',10),['a5Hum']);
        Bank.story={'cut.a5Ashore':true,'cut.a5Dusting':true};
        assert.deepEqual(enter('boss',11),['a5Hum']);
        for(const log of [false,true]){
          Bank.story={picks:{notLit:log?1:0,appleTin:log?2:0},'cut.a5Cough':log,a4Chess:log};
          const stove=ANIM_SCENES.a5Hum;stove.start(state,null,()=>{});
          assert.equal(stove.LINES[stove.li('whole')].text.includes('minute'),log);
          const singer=stove.LINES[stove.li('down')].who;
          const shot=stove.camera(stove.sAt('down',0.4));
          for(const k of [singer,'keeper'])assert(Math.abs(shot.x-stove.AT[k][0])*shot.z<280,'off screen '+k);
          for(const told of [false,true]) for(const key of ['hrTurn','a5Turn']){
            Bank.story.a5Watch={lostLamp:told};
            const a=ANIM_SCENES[key];a.start(state,null,()=>{});
            assert.equal(a.harbourReply(),told);
            assert.equal(a.cuesOf().some(([id])=>id==='answer'),told);
            assert.equal(a.LINES[a.li('did')].who,told?'sister':'keeper');
            assert(a.release()>a.eAt('hold')+1.5);
            assert.deepEqual(a.LINES.map(l=>l.text),CUTSCENES[key][0].lines.map(l=>nameLine(l).text));
          }
          const last=ANIM_SCENES.a6Camp;last.start(state,null,()=>{});
          assert.equal(last.LINES[last.li('packed')].text.includes('red one'),log);
          assert(last.sAt('home',-0.3)-last.eAt('sword')>=0.9,'let Ash finish before the window');
          assert(last.sAt('yes')-last.eAt('over')>=1.3,'Ash has time to answer');
        }
      }
      Run.offer=()=>[];
      RestScene.start=kind=>seen.push(kind);
      RunUI.open=mode=>seen.push(mode);
      CampTalk.say=(lines,then,id)=>seen.push(id);
      for (const choice of ['rest','train','boss']) for (const mask of [0,15]) for (const talk of [false,true]){
        const state=Run.s={...original.s,party:party(mask),act:18,duel:false,actCamp:false,at:'early',
          map:{rows:12,nodes:{early:{type:'rest',row:2},last:{type:'rest',row:10}}}};
        Bank.story={};
        RunUI.mode='rest';
        assert.deepEqual(enter('rest',2),['a6Fleet']);
        const leave=()=>{
          seen.length=0;
          RunUI.rawRows()[choice==='train'?1:0].act();
          return seen.slice();
        };
        const next=choice==='train'?'map':'rest';
        assert.deepEqual(leave(),[next],'only a rest in the lower dunes');
        if(choice==='boss') assert.deepEqual(enter('boss',11),['a6Camp']);
        else {
          state.at='last';
          assert.deepEqual(enter('rest',10),[]);
          const button=RunUI.rawRows().find(r=>r.label==='Talk');
          assert(button);
          if (talk) {
            Bank.story.c4Heard=['nightSignal','mapHome','practiceGrip'];
            button.act();
            assert.deepEqual(seen,['crookedKnot'],'optional conversation before the last fire');
            assert(!RunUI.rawRows().some(r=>r.label==='Talk'));
            assert(Object.values(Bank.story.c4Heard).includes('crookedKnot'));
          }
          assert(!Bank.story['cut.a6Camp']);
          assert.deepEqual(leave(),['a6Camp',next]);
        }
        assert.equal(Bank.story.a6Sketch,!!mask);
        assert.deepEqual(enter('boss',11),[]);
        Bank.story['cut.a6Cuff']=true;
        assert.deepEqual(enter('rest',2),['a6Bench']);
        assert.equal(CUTSCENES.a6Bench[0].lines.find(l=>l.id==='page').text.includes('apple tree'),!mask);
        assert.deepEqual(enter('boss',11),[]);
      }
    } finally {
      Run.s=original.s;Bank.story=original.story;Cutscene.play=original.play;Run.reveal=original.reveal;
      RunUI.mode=original.mode;RunUI.open=original.open;RunUI.msg=original.msg;
      RestScene.start=original.rest;Run.offer=original.offer;Boat.keep=original.keep;CampTalk.say=original.say;
      App.screen=original.screen;App.live=original.live;
    }
  }
  // Simulate wins with the real reward route, intercepting only the display.
  // An act transition used to swallow the post-fight scene until the next boss.
  {
    const play = Cutscene.playAnim, open = RunUI.open, seq = [];
    Cutscene.pictures = false;
    Cutscene.playAnim = (id,e,then) => { seq.push(id); then(); };
    RunUI.open = mode => seq.push(mode);
    try {
      Run.start(4242);
      for (const act of [10,11,13,14,16,17,18]) {
        const enc = actPool({ act }, 'boss')[0], id = enc.afterCut;
        App.area = Math.ceil(act/3);
        Object.assign(Run.s,{act,bossAfterCut:id,at:null,duel:false,party:party(15)});
        delete Bank.story['cut.' + id];
        seq.length = 0;
        Run.afterFight({over:'won',units:[{side:'hero',kind:'hero',hp:50,hpMax:100},
          ...enc.kinds.map(kind=>({kind,hp:0,hpMax:100,side:'enemy'}))],bench:[],stats:null},'boss');
        assert.deepEqual(seq,act === 18 ? ['a6Cuff','a6Apple','a6Path','a6Light','a6Jump','a6Home','a6Check','over'] : [id,'reward']);
        assert(!Run.s.bossAfterCut && Bank.story['cut.' + id]);
      }
    } finally {
      Cutscene.playAnim = play;
      RunUI.open = open;
    }
  }
  console.log('Passed', { answers, campTalks: allTalks.length, campPaths: plays, roadScenes: Object.keys(ROAD_SCENES).length, branches, reactions, storyCues });
}
