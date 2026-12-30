'use strict';
// First visits only. Leave the breach, the shattering ice and the hands
// themselves to ARRIVE. The party gets to notice something first.
if (typeof A4S !== 'undefined' && A4S.Base && typeof actPool === 'function') {
  const Base = A4S.Base;
  const approach = (act, kind, id, scene) => {
    const fight = actPool({ act }, 'boss').find(e => e.kinds[0] === kind);
    if (!fight) return;
    ANIM_SCENES[id] = Object.assign(Object.create(Base), {
      ID: id, FIELD: ACTS[act].bossField, OTHERS: [], FROM: 'stand', FIRST: 2.25, TAIL: 0.35,
      // Keep facing the danger when taking a step back.
      place(k, t) { const w = this.where(k, t); w.dir = 1; return w; },
      touch(p, k, t) {
        if (k === 'duelist') { p.wa = 83; p.rHx = 4; p.rHy -= 4; }
      },
      heroAt(t) { const h = Base.heroAt.call(this, t); h.ang = 0; return h; },
    }, scene);
    fight.beforeCut = id;
  };
  const at = { hero: [212, 279], mage: [164, 292], duelist: [120, 263], archer: [82, 283], healer: [46, 262] };
  const walk = (k, dx, start, end) => [[start, ...at[k]], [end, at[k][0] + dx, at[k][1]]];
  const back = (path, t, n) => {
    const [, x, y] = path[path.length - 1];
    return path.concat([[t, x, y], [t + 0.51, x - n, y + 2]]);
  };

  approach(1, 'shellbeast', 'shellBeastApproach', {
    MEMBERS: ['mage'], AT: at, FOCUS: 350,
    script() {
      return [
        { id: 'sorry', who: 'mage', mood: 'flustered', text: 'Ow! Sorry.' },
        { id: 'twice', who: 'hero', need: 'mage', mood: 'half', text: "That's twice." },
        { id: 'book', who: 'hero', need: 'mage', mood: 'half', text: "How about I carry that book for a bit?" },
        { id: 'refuse', who: 'mage', mood: 'flustered', text: "I wasn't reading it!", friends: { hero: 'tilt' }, cueWord: 'reading' },
        { id: 'steps', who: 'mage', mood: 'neutral', text: "I was looking for the stairs. There! See them?", friends: { hero: 'look' }, cueWord: 'There' },
        { id: 'wet', who: 'hero', mood: 'neutral', text: 'Think we can wade across?', need: 'mage' },
        { id: 'sound', who: 'hero', need: 'mage', mood: 'worried', text: "I can't see the bottom.", friends: { mage: 'lean' }, cueWord: 'bottom' },
        { id: 'ice', who: 'mage', mood: 'happy', text: "Hang on, I can freeze it. We only need to get to that flat rock." },
        { id: 'which', who: 'hero', need: 'mage', mood: 'neutral', text: 'The one by the steps?' },
        { id: 'alone', who: 'hero', without: 'mage', mood: 'neutral', text: 'I could jump across from that rock.', hold: 0.8 },
        { id: 'moved', who: 'mage', mood: 'worried', text: 'It was by the steps a second ago.', react: 'notice', friends: { hero: 'lean' }, cueWord: 'was', pre: 0.55 },
        { id: 'gone', who: 'hero', without: 'mage', mood: 'surprised', text: 'Where did it go?', pre: 0.55 },
        { id: 'move', who: 'hero', need: 'mage', mood: 'worried', text: 'Sophie, get back!', friends: { mage: 'recoil' }, cueWord: 'Sophie' },
      ];
    },
    ways() {
      const t = this.sAt(this.any('move', 'gone'));
      if (!this.here('mage')) return { hero: back(walk('hero', 103, 0, 2.2), t + 0.23, 17) };
      return {
        hero: back([...walk('hero', 79, 0, 1.85), [2.1, 291, 279], [2.36, 293, 279],
          [this.sAt('wet'), 293, 279], [this.sAt('wet', 0.77), 315, 279]], t + 0.23, 17),
        mage: back([...walk('mage', 109, 0.1, 2.14), [2.55, 262, 293],
          [this.eAt('wet', -0.68), 262, 293], [this.sAt('ice', 0.48), 289, 292]], t + 0.12, 24),
      };
    },
    heroAt(t) {
      const h = Base.heroAt.call(this, t);
      h.ang = this.here('mage') ? Math.PI * this.ev(t, 2.32, this.atId('steps', 'There'), 0.32, 0.36) : 0;
      return h;
    },
    touch(p, k, t) {
      if (!this.here('mage')) return;
      const reading = 1 - this.up(t, 1.94, 0.28);
      p.tip += 14 * reading; p.by -= 5 * reading;
      const bump = this.ev(t, 2.05, 2.24, 0.1, 0.35);
      p.lean -= 5 * bump; p.tip -= 9 * bump;
    },
    hands: {
      refuse: ['mage', { lEx: 4, lEy: -17, lHx: 6, lHy: -18, tip: 5, lean: -2 }, 0.38],
      steps: ['mage', { lEx: 8, lEy: -21, lHx: 18, lHy: -28, tip: -6 }, 0.7],
      ice: ['mage', { lEx: 7, lEy: -17, lHx: 16, lHy: -15, tip: 4, lean: 3 }, 0.49],
      which: ['mage', { lEx: 9, lEy: -19, lHx: 16, lHy: -19, tip: -3 }],
    },
    shift() { return this.eAt(this.any('which', 'alone'), -0.65); },
    shots() { return [[0, 250, 212, 1.35], [2.45, 283, 252, 1.93], [this.sAt('steps'), 290, 250, 1.87],
      [this.eAt('steps'), 356, 248, 1.66], [this.shift(), 365, 250, 1.68], [this.out, 320, 249, 1.84]]; },
    cuesOf() { return [['wake', this.shift(), 'sbWave'], ['deep', this.shift() + 1.25, 'sbHeave']]; },
    under(q, t) {
      sb2DrawTide(q, { F: {}, vis: [] }, { mem: { tide: 1 } }, t);
      const age = t - this.shift(), slide = this.up(age, 0, 1.65), sink = this.up(age, 1.5, 0.56);
      const x = Math.round(455 - 64 * slide), y = Math.round(266 + 13 * slide);
      // Her first patch of ice breaks apart when the shell moves.
      if (this.here('mage')) {
        const start = this.atId('ice', 'freeze');
        for (let i = 0; i < 12; i++) {
          const growth = this.up(t, start + 0.07 * i, 0.46);
          const split = this.up(age, 0.47 + (11-i) * 0.055, 0.94);
          if (!growth || split >= 1) continue;
          const X = Math.round(348 + 5 * i + split * (i % 2 ? 5 : -8));
          const Y = Math.round(285 - i + Math.sin(i * 5) * (2 + 10 * split));
          const w = Math.round(9 * growth * (1 - split));
          q.fillStyle = '#639bc9'; q.fillRect(X,Y,w,3);
          q.fillStyle = '#b5f4ff'; q.fillRect(X,Y-1,w,2);
          q.fillStyle = '#ffffff'; q.fillRect(X+1,Y-2,Math.floor(w/2),1);
        }
      }
      // The last dry foothold submerges, leaving only a wake.
      for (let j = 0; j < 12 * (1 - sink); j++) {
        const w = Math.round(31 * Math.sqrt(1 - (j / 12) ** 2));
        q.fillStyle = j > 9 ? '#c49992' : j > 6 ? '#80647a' : '#463c60';
        q.fillRect(x - w, y - j, 2 * w, 1);
      }
      for (let i = 0; i < 4 && sink < 1; i++) {
        q.fillStyle = i % 2 ? '#ffa792' : '#ab7984';
        q.fillRect(x - 33 + i * 16 + Math.round(3 * Math.sin(t * 3 + i)), y + 1 + i % 2, 12, 1);
      }
      for (const a of [0, 0.45, 1.25, 1.74]) {
        const u = age - a;
        if (u >= 0 && u < 1.35) FX_KINDS.sb2Ripple(q, { x, y, r0: 26, sp: 36, n: 2, seed: 42 }, u / 1.35, u);
      }
    },
  });

  approach(2, 'bearer', 'frozenBearerApproach', {
    MEMBERS: ['mage', 'duelist'], OTHERS: ['bearerFB'], FOCUS: 418,
    AT: { ...at, bearerFB: [456, 282] },
    script() {
      return [
        { id: 'see', who: 'mage', mood: 'worried', text: "There's somebody in the ice!", friends: { hero: 'look', duelist: 'lean' }, cueWord: 'somebody' },
        { id: 'call', who: 'hero', mood: 'worried', text: 'Hey! Can you hear me?' },
        { id: 'out', who: 'hero', mood: 'worried', text: 'Sophie, could you get him out? Like you did with my boot?', need: 'mage', friends: { mage: 'look' }, cueWord: 'boot' },
        { id: 'crack', who: 'mage', mood: 'worried', text: "That was a little patch of ice! I'd have to start with..." },
        { id: 'start', who: 'hero', need: 'mage', mood: 'neutral', text: "His hand? I'll take the sword." },
        { id: 'fingers', who: 'mage', mood: 'worried', text: "Wait. Look how tight he's holding it.", friends: { hero: 'lean' }, cueWord: 'holding' },
        { id: 'blade', who: 'hero', mood: 'surprised', text: "That sword... He was an ember bearer.", friends: { mage: 'look' }, cueWord: 'sword' },
        { id: 'wait', who: 'duelist', mood: 'cold', text: '{hero}, step away from him.', pre: 0.55 },
        { id: 'why', who: 'hero', need: 'duelist', mood: 'worried', text: 'What is it?' },
        { id: 'grip', who: 'duelist', mood: 'worried', text: "He heard you. He just tightened his grip.", friends: { hero: 'recoil', mage: 'recoil' }, cueWord: 'heard' },
        { id: 'wake', who: 'hero', without: 'duelist', mood: 'surprised', text: 'He moved!', pre: 0.55 },
      ];
    },
    ways() {
      const t = this.sAt(this.any('grip', 'wake'));
      return { hero: back(walk('hero', 138, 0, 3.05), t + 0.34, 24),
        mage: back(walk('mage', 143, 0.14, 3.36), t + 0.43, 18),
        duelist: [...walk('duelist', 152, 0.35, 3.85), [this.eAt('blade'), 272, 263], [this.eAt('blade', 1.2), 317, 263]] };
    },
    // (close enough that the talk box stops at their feet, and no closer: the top of the ice has to fit)
    shots() { return [[0, 300, 197, 1.22], [3.8, 338, 227, 1.38], [this.eAt('blade'), 346, 229, 1.41], [this.out, 336, 223, 1.38]]; },
    pose(k, t) {
      if (k !== 'bearerFB') return Base.pose.call(this, k, t);
      const grip = this.up(t, this.eAt('blade', -0.24), 0.6);
      return { ...FB_POSES.idle, gs: FB2.gs, giant: 1, breath: 0, cold: 0,
        sep: 0.74 * (1 - grip), head: 21 - 13 * grip, sw: 69 - 17 * grip };
    },
    hands: {
      crack: ['mage', { lEx: 8, lEy: -16, lHx: 16, lHy: -19, lean: 4 }],
      fingers: ['mage', { lEx: 7, lEy: -20, lHx: 15, lHy: -24, tip: -4 }],
    },
    cuesOf() { return [['groan', this.eAt('blade', -0.22), 'fgGroan']]; },
    over(q, t) {
      const u = this.up(t, this.eAt('blade', -0.24), 0.6);
      FX_KINDS.fb2Pillar(q, { x: this.AT.bearerFB[0] - 20, y: 283, w: 67, h: 166, burst: 1.5, crack: 0.95 }, 0, 0.95 + 0.2 * u, t);
    },
  });

  approach(8, 'handR', 'giantsHandsApproach', {
    AT: at, FOCUS: 340,
    script() {
      const first = (...keys) => keys.find(k => this.here(k));
      const watch = first('archer', 'duelist', 'mage', 'healer');
      const warn = first('healer', 'mage', 'archer', 'duelist');
      return [
        { id: 'dust', who: 'hero', mood: 'worried', text: watch ? 'Stay back a bit. The whole ledge is coming loose.' : "The ground's coming up under my feet." },
        { id: 'stop', who: watch, mood: 'surprised', text: 'Even the stones are going up. How come that ember isn\'t?', others: true, friends: { hero: 'lean' }, cueWord: 'ember' },
        { id: 'fall', who: 'hero', mood: 'worried', text: watch ? "It's falling. Hang on, I can reach it." : "That ember's coming down. I think I can reach it." },
        { id: 'palm', who: watch || 'hero', mood: 'surprised', text: "The hand!", friends: watch ? { hero: 'look' } : {}, pre: 0.6 },
        { id: 'caught', who: 'hero', others: true, mood: 'surprised', text: "Where'd the ember go?", friends: { archer: 'look', mage: 'lean' }, cueWord: 'ember' },
        { id: 'closed', who: watch, others: true, mood: 'worried', text: "Between his fingers. I can't see it now.", friends: { hero: 'look' }, cueWord: 'fingers' },
        { id: 'pull', who: warn || 'hero', mood: 'worried', text: warn ? "{hero}! He's reaching for you!" : 'Whoa!', friends: { duelist: 'recoil', archer: 'recoil' }, cueWord: warn ? 'reaching' : 'Whoa' },
      ];
    },
    ways() {
      const t = this.sAt('pull');
      return Object.fromEntries(this.kinds.map((k, i) => {
        const path = walk(k, k === 'hero' ? 119 : 102, i * 0.19, 3.0 + i * 0.13);
        if (k === 'hero') path.push([this.atId('fall', 'reach') - 0.4, 331, 279], [this.eAt('fall'), 351, 279]);
        return [k, back(path, t + (i ? 0.29 : 0.13), i ? 10 : 34)];
      }));
    },
    heroDo(p, S, t) {
      const reach = this.ev(t, this.atId('fall', 'reach') - 0.15, this.sAt('palm') + 0.14, 0.46, 0.32);
      if (reach > 0) Object.assign(p, poseMix(p, this.heroFlat(S.st, { f: 33, s: 4, u: 63 }, this.SIDE_L, 0.29), reach));
    },
    shots() { return [[0, 256, 195, 1.18], [3.35, 250, 224, 1.36], [this.eAt('fall'), 254, 231, 1.42], [this.out, 250, 221, 1.38]]; },
    cuesOf() { return [['reach', this.eAt('fall', -0.45), 'hndCreak']]; },
    under(q, t) {
      const a = t - this.eAt('fall', -0.55), reach = this.up(a, 0, 1.05);
      // A hand's shadow closes over a single falling ember. The party
      // doesn't get to see what it was trying to do until the far shore.
      q.save(); q.globalAlpha = 0.59 * reach; q.fillStyle = '#130e2a';
      q.translate(605 - reach * 252, 242);
      q.rotate(-0.11);
      q.beginPath();
      // The left hand has a broken little finger. It's the stone on the beach.
      const close = this.up(a, 0.84, 0.52);
      for (const [x, y, angle] of [[78, 9, 0.26], [0, 17, 0.08], [9, 44, -0.07], [46, 61, -0.13], [62, 92, -0.4]]) {
        q.save();
        q.translate(x + (40 - x) * close * 0.54, y + (34 - y) * close * 0.65);
        q.rotate(angle * (1 - close * 0.75));
        q.moveTo(0, 0); q.arc(0, 0, 8, Math.PI / 2, 1.5 * Math.PI);
        q.lineTo(93, -12); q.lineTo(103, 10); q.lineTo(0, 8); q.restore();
      }
      q.moveTo(90, 4); q.lineTo(320, -6); q.lineTo(320, 80); q.lineTo(104, 72);
      q.closePath(); q.fill(); q.restore();
      for (let i = 0; i < 11; i++) {
        const v = (t * 0.47 + 0.17 * i) % 1;
        q.fillStyle = i % 2 ? '#7a617c' : '#af8f87';
        q.fillRect(349 + 9 * i, Math.round(282 - v * v * 103), 2 + i % 4, 3);
      }
    },
    over(q, t) {
      const a = t - this.eAt('fall', -0.55);
      const x = Math.round(395 + 13 * Math.sin(t * 1.8)), y = Math.round(205 + 6 * Math.sin(t * 3) + 65 * this.up(a, -1.45, 1.9));
      q.save(); q.globalAlpha = 1 - this.up(a, 0.97, 0.32);
      q.fillStyle = 'rgba(255,106,23,0.3)'; q.beginPath(); q.arc(x, y, 8, 0, TAU); q.fill();
      q.fillStyle = '#ef601b'; q.fillRect(x - 3, y - 2, 7, 5); q.fillRect(x - 1, y - 5, 3, 9);
      q.fillStyle = '#fff6bf'; q.fillRect(x - 1, y - 1, 3, 3);
      q.restore();
    },
  });
}
