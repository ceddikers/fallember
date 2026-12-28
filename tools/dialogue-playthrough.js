'use strict';
// node tools/dialogue-check.js --playthrough
// Drive clocks and input to completion. This checks sequencing and camera
// continuity numerically. The VM has no screen and cannot judge the acting.
(() => {
  for (const k of ['Mage', 'Duelist', 'Archer', 'Healer', 'Rival']) Bank.story['met' + k] = true;
  Run.start(4242);
  Cards.start = () => true; // Simulate a return to the dealer, without opening a separate card game.
  const s = Run.s, C = CampTalk, E = RoadEv;
  s.party = ['mage', 'duelist', 'archer', 'healer'].map(kind => ({ kind, hp: 90, hpMax: 100 }));
  App.wall = 100;
  Settings.autoText = false;
  const errors = [];
  const initialStory = JSON.stringify(Bank.story);
  for (const fast of [false, true]) {
    Bank.story = JSON.parse(initialStory);
    const count = {};
    function run(kind, id, start) {
      App.screen = 'run';
      RunUI.mode = 'rest';
      App.wall += 2;
      s.act = 4;
      C.on = false;
      Cutscene.P = Cutscene.anim = null;
      E.phase = null;
      try {
        const step = start();
        for (let j = 1; j <= 24 * 360; j++) {
          App.wall += 1 / 24;
          App.uiT = App.wall;
          if (step(fast && j % 3 === 0)) {
            count[kind] = (count[kind] || 0) + 1;
            return;
          }
        }
        throw Error('timeout');
      } catch (e) {
        errors.push([fast, kind, id, e.stack.split('\n').slice(0, 3).join(' ')]);
        if (errors.length < 10) console.error(errors.at(-1));
      }
    }
    function ready(panel, line) {
      return !fast && App.wall - panel.lt0 > (line?.text?.length || 0) / panel.CPS + 1.15;
    }
    function picture(press) {
      const line = Cutscene.line();
      const page = Cutscene.P[Cutscene.pi];
      if (Cutscene.skitPage !== page) {
        Cutscene.skitPage = page;
        Cutscene.skit = Cutscene.id.startsWith('bond:') ? null : Skit.make(page.lines || []);
      }
      if (Cutscene.skit && line?.who) Skit.update(Cutscene.skit, Cutscene, line, Cutscene.typed(), line.text, App.wall);
      if (press || ready(Cutscene, line)) Cutscene.key('Space');
      return !Cutscene.P;
    }
    for (const id of Object.keys(CUTSCENES)) {
      if (id.startsWith('bond:')) continue;
      run('pictures', id, () => {
        Cutscene.pictures = true;
        Cutscene.play(id, () => {});
        return picture;
      });
    }
    function camp(press) {
      if (Cutscene.P) return picture(press);
      if (!C.on) return true;
      const l = C.lines[C.i];
      C.play?.hear(App.wall, (App.wall - C.lt0) * C.CPS);
      C.play?.frame(App.wall);
      C.listenerBeats();
      talkTick();
      if (C.on && l === C.lines[C.i] && (press || ready(C, l))) C.key('Space');
    }
    for (const [pair, talks] of Object.entries(BOND_TALKS)) {
      const options = talks[1].find(l => l.ask).ask;
      for (let i = 0; i < options.length; i++) {
        Bank.story.bonds = { lv: {}, moves: [] };
        for (let n = 0; n < talks.length; n++) {
          run('bonds', pair + '/' + n + '/' + i, () => {
            bondTalk(s, { pair, n });
            C.askSel = i;
            return camp;
          });
        }
      }
    }
    for (const [pair,talks] of Object.entries(BOND_TALKS)) {
      talks.forEach((lines,n)=>{
        if(lines.some(l=>l.afterTruth)) run('bonds',pair+'/late/'+n,()=>{
          s.act=10;
          bondTalk(s,{pair,n});
          return camp;
        });
      });
    }
    const lateTalks = Object.entries(CAMP4_TALKS).flatMap(([act,ts])=>ts.map(t=>({...t,act:+act||10})));
    const talks = CAMP_CONVERSATIONS.concat(lateTalks, { id: 'actPair', lines: PAIR_NIGHT }, { id: 'actNight', lines: NIGHT_BEFORE, act:6 });
    for (const [act, scene] of Object.entries(CAMP_SCENES)) if (scene) talks.push({ id: 'act' + act, lines: scene.lines });
    talks.push({ id: 'actPair', lines: PAIR_NIGHT.filter(l => !l.when) });
    const beforeCamp = Bank.story;
    try {
      for (const emberSaid of [{}, { 'f-up': true }]) {
        Bank.story = { ...beforeCamp, rival2Bowl: true, emberSaid };
        talks.push({ id: 'act4', lines: CAMP_SCENES[4].lines.map(l => ({ ...l })) });
      }
      for (const campAct4 of [false, true]) for (const emberSaid of [{}, { 'f-elbow': true }, { 'f-up': true }]) {
        Bank.story = { ...beforeCamp, campAct4, rival2Bowl: campAct4, emberSaid };
        talks.push({ id: 'act5', lines: CAMP_SCENES[5].lines });
      }
    } finally {
      Bank.story = beforeCamp;
    }
    for (const { id, lines, act } of talks) run('camp', id, () => {
      s.act=act||4;
      C.say(lines.map(l => Array.isArray(l) ? { who: l[0], mood: l[1], text: l[2], friends: l[3], ...l[4] } : { ...l }), null, id);
      return camp;
    });
    for (const p of [CampNight, CampScene]) run('fireside', p.flag, () => {
      p.setup();
      Object.assign(C, { sc: p, kind: 'scene', on: true, t0: App.wall });
      return press => {
        if (press) C.key('Space');
        if (C.clock() >= p.len) { C.end(); return true; }
      };
    });
    for (const [id, e] of Object.entries(ROAD_EVENTS)) {
      function road(lines, part) {
        if (!lines?.length) return;
        run('roadTalk', id + '/' + part, () => {
          E.id = id;
          E.E = e;
          E.out = null;
          E.log = [];
          E.play(lines, 'done');
          return press => {
            E.reactionTick();
            if (E.phase !== 'talk') return true;
            const l = E.lines[E.i], text = E.text(l);
            if (E.inSkit()) {
              Skit.update(E.skit, E, l, (App.wall - E.lt0) * E.CPS, text, App.wall);
              if (l.name && !['THE NOTE', "SOPHIE'S NOTEBOOK"].includes(l.name)) assert(E.skit.speaker, l.name);
              for (const a of E.skit.seats) {
                const p = Skit.pose(a, App.wall, true);
                assert(Number.isFinite(p.x + p.y + p.angle + p.ray + a.focus));
              }
            }
            if (press || ready(E, { text })) E.key('Space');
            if (E.phase !== 'talk') { assert.equal(E.log.length, E.lines.length); return true; }
          };
        });
      }
      if (!e.scene) road(e.talk, 'entry');
      for (const [i, choice] of e.choices.entries()) {
        for (const q of [choice, choice.win, choice.lose, choice.won, choice.lost]) road(q?.after, i);
      }
    }
    // The story scenes own their clocks. Road scenes also advance their
    // menus and mini-games in draw(), so run their update up to camera setup.
    const variants={
      crossroads:{sableBeat:1},area3Truth:{campAct8:true},
      a5Dusting:{a4Chess:true},a5Hum:{'cut.a5Cough':true,picks:{notLit:1}},
      hrSize:{'cut.a5Ashore':true},hrTurn:{a5Watch:{lostLamp:true}},a5Turn:{a5Watch:{lostLamp:true}},
      a6Fleet:{a5Yellow:true,'cut.a5Hum':true,'cut.a5Cough':true,a5Watch:{listener:'healer',pair:true}},
      a6Camp:{picks:{appleTin:1},c4Heard:['nightSignal'],campConversations:{2:'badportrait'}},
      a6Apple:{c4Heard:['crookedKnot']},a6Path:{'cut.a6Camp':true},
      a6Jump:{c4Heard:['practiceGrip']},a6Home:{campAct8:true,a5AshoreSimon:true},a6Bench:{a6Sketch:true}
    };
    for (const road of [false, true]) {
      for (const [id, entry] of Object.entries(road ? ROAD_SCENES : ANIM_SCENES)) {
        let p = road ? entry() : entry;
        const act = Object.values(ROAD_EVENTS).find(e => e.scene === id)?.act ||
          (/^a6/.test(id)?18:/^a5|^hr/.test(id)?14:/^a4/.test(id)?10:4);
        const saved=Bank.story;
        for (const flags of variants[id] ? [null, variants[id]] : [null]) {
          if (flags) Bank.story = { ...saved, ...flags };
          let choices = 1;
          for (let i = 0; i < choices; i++) run(road ? 'roadScenes' : 'story', id + '/' + i + (flags ? '/history' : ''), () => {
            s.act = act;
            let ended = false, picks = 0, frames = 0;
            const finish = () => { ended = true; };
            if (road) {
              p.start(s, finish);
              if (!i) choices = (p.ROWS || p.CHOICES).length;
            } else {
              Cutscene.anim = entry;
              entry.start(s, Object.values(EVENTS).find(e => e.scene === id) || null, finish);
              p = Cutscene.anim;
            }

            const local = !road || id in A5_ROAD;
            if (!local) {
              // A few scenes compute sprites before their camera. The VM only
              // needs the clock and their world positions, not pixel buffers.
              p.sprite = (k, t) => {
                if (k === 'hero' && id === 'thread') p.P.hero = p.place(k, t);
                return {};
              };
              Stage.field = 'hillsnight'; // Night scenes restore ambient light on exit.
              if (id === 'square') p.v.jgR = { x: p.v.x - 14, y: p.v.y - 34 };
            }
            const camera = p.camera;
            const stop = {};
            function step(press) {
              // A tap can arrive before the draw updates the read-ahead clock.
              // During the lesson handoff the camera must work without a score.
              if (press && id === 'square' && p.go === 'lesson' && !p.G) {
                p.key('Space');
                press = false;
              }
              if (local) p.tick();
              else {
                // Don't rasterize the field in the mock canvas.
                p.camera = () => { throw stop; };
                try { p.draw(App.ctx); } catch (e) { if (e !== stop) throw e; }
                finally { p.camera = camera; }
              }
              if (ended || !p.phase) return true;
              const t = p.clock();
              assert(Number.isFinite(t), id);
              if (camera) {
                const c = camera.call(p, t);
                assert(Number.isFinite(c.x + c.y + c.z) && c.z > 0, id);
              }
              if (p.phase === 'away' && id === 'table') {
                p.cardsOver({ first: true });
              } else if (p.phase === 'pick') {
                p.sel = p.got.length;
                if (p.got.length === 3) p.key('ArrowDown');
                p.key('Space');
              } else if (p.phase === 'choose') {
                if (!road && !picks && !i) choices = p.CHOICES?.length || 1;
                if (App.wall - p.chooseT > 0.55) p.pick(picks++ ? 0 : i);
              } else if (press || (++frames % 18 === 0 && ['bet', 'cups', 'pick', 'book'].includes(p.phase))) p.key('Space');
              if (p.phase === 'book' && p.shutT && App.wall - p.shutT > 0.4) p.drawUI(t);
              if (frames > 7900 || picks > 6) throw Error('stuck ' + p.phase + ' ' + p.go);
            }
            return step;
          });
        }
        Bank.story=saved;
      }
    }
    console.log(fast ? 'Rapid' : 'Normal', count);
  }
  assert.equal(errors.length, 0, 'Failed paths: ' + errors.length);
})();
