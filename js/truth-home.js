'use strict';
// (plan 52 section 4) "Back at the Gate": home from the truth. The fire that left the wound comes down in the Yard, where the
// sparring master is standing. He counts them as they come out of it, one short. Ash asks him how long he has known.
//   area3Home   straight after area3Truth (js/stranger3-story.js), once a save. Then the end screen; he is home already, so the
//               ball of fire in the street (js/homefall.js) doesn't come down a second time.
// Viewer: tools/bridgeway.html?id=home. Lines follow DIALOGUE.md and docs/plan/14-writing-style.md: the two of them and her voice
// carry it, everybody else is sent indoors.

const HOME_COUNT = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];
// how often she has carried him home, as she'd say it
function homeFalls() {
  const n = typeof Bank !== 'undefined' ? Bank.falls() : 0;
  return n === 0 ? 'He hasn\'t needed it yet.' : n === 1 ? 'I did. Once, so far.' : n === 2 ? 'I did. Twice, so far.' : 'I did. ' + inWords(n).replace(/^./, m => m.toUpperCase()) + ' times, so far.';
}
function homeLines(has) {
  const { L, add, first, any } = s3Lines(has), E = (id, text, o) => L.push({ id, voice: 'ember', text, ...o }), kin = s3Kin.filter(has), n = kin.length + 1;
  if (any) {
    add('down', first('archer', 'mage', 'healer', 'duelist'), 'worried', 'Are we down?');
    E('let', 'You\'re down. You can let go of him now.');
  }
  if (has('duelist') && has('healer')) {
    add('burn', 'duelist', 'neutral', 'Can anyone else smell burning?', { friends: { archer: 'look' }, cueWord: "burning" });
    add('that', 'healer', 'stern', 'That\'s you. Hold still.', { friends: { duelist: 'duck' } });
  }
  add('count', 'master', 'lesson', HOME_COUNT.slice(0, n).join('. ') + '.', { hold: 0.2 });
  E('six', HOME_COUNT[n] + '.', { friends: { hero: 'look' } });
  add('how', 'hero', 'neutral', 'How long have you known she was in here?');
  add('who', 'master', 'neutral', 'Known who was in where?', { friends: { mage: 'lean' } });
  E('ears', 'There go his ears.', { friends: { hero: 'lean' }, cueWord: "ears" });
  if (any) add('red', first('mage', 'duelist', 'archer', 'healer'), 'surprised', 'They\'ve gone bright red!');
  add('cold', 'master', 'sigh', 'It\'s cold out.');
  if (has('healer')) add('in', 'healer', 'neutral', n > 2 ? "Come on. Let's give them a minute." : "I'll be inside.");
  else if (n > 2) add('in', first('archer', 'duelist'), 'neutral', 'Come on. Leave them to it.');
  else if (any) add('in', kin[0], 'neutral', has('mage') ? "I'll go in, then." : "I'll be inside.");
  if (has('mage')) {
    add('quest', 'mage', 'worried', '{hero}? Do you want me to stay?');
    add('wait', 'hero', 'worried', 'Will you wait up for me?');
    add('so', 'mage', 'neutral', 'Of course I will.');
  }
  add('gave', 'hero', 'angry', 'How many times did I ask you what happened to her? You could\'ve just pointed at my sword.');
  add('didnt', 'master', 'neutral', 'I could have.');
  add('why', 'hero', 'angry', 'Then why didn\'t you?');
  add('small', 'master', 'sigh', 'For a long time I hoped I was wrong. You were so little when the sword came back.', { friends: { hero: 'bow' }, cueWord: "little" });
  add('came', 'hero', 'neutral', 'Who brought it back?');
  add('own', 'master', 'neutral', 'Nobody. I opened the gate one morning and there it was, stuck in the dirt. Still lit.');
  add('knew', 'hero', 'worried', 'And you were sure it was hers?');
  add('best', 'master', 'sigh', 'I knew every nick in that blade. Best pupil I ever had. I stood right here and told her she was ready.', { friends: { hero: 'look' }, cueWord: "pupil" });
  E('again', 'Best pupil? Sorry, could you say that part again?', { friends: { hero: 'soft' }, cueWord: "pupil" });
  add('no', 'master', 'neutral', 'No.');
  E('pack', 'I\'d already packed, you know. If you\'d said no, I\'d have gone anyway.');
  add('bag', 'master', 'neutral', 'I know. You left your bag by the gate.');
  add('give', 'hero', 'worried', 'I had a perfectly good sword. Why give me hers?');
  add('look', 'master', 'neutral', 'You left your bag in the same spot she did. I wanted somebody up there looking after you.', { friends: { hero: 'bow' }, cueWord: "bag" });
  E('falls', homeFalls());
  add('shut', 'hero', 'worried', 'Were you going to let me close the wound? Even if it meant losing her?');
  add('thought', 'master', 'sigh', 'I came out to tell you that morning. I had it all worked out.');
  add('keep', 'hero', 'deadpan', 'You said it\'d keep.');
  add('did', 'master', 'sigh', 'I did. I thought if I told you, you\'d never pick up that sword again. I\'m sorry, lad.');
  E('ask', 'Can I have a say in this? It\'s my sword.', { friends: { hero: 'look' }, cueWord: "say" });
  add('want', 'hero', 'embarrassed', 'Sorry. What do you want?');
  E('bits', 'I don\'t know. I remember being on the mountain, and then I was on my way somewhere.');
  E('take', 'It\'s easier to remember up there. Take me back and ask me again.', { friends: { hero: 'nod' }, cueWord: "back" });
  add('okay', 'hero', 'determined', 'Okay. We\'ll go tomorrow.');
  add('stay', 'master', 'neutral', 'Leave her here with me tonight, then.');
  add('sleeps', 'hero', 'half', 'She sleeps a lot. Don\'t take it personally.');
  E('old', 'You got old.');
  add('short', 'master', 'neutral', 'You got short.');
  add('used', 'master', 'sigh', 'Did you hear any of it, all those nights I sat out here talking to you?');
  E('miss', 'I knew it was you. I couldn\'t make out the words. What did I miss?');
  add('well', 'master', 'neutral', 'Well, your brother fell off the roof that first winter.');
  E('roof', 'I told him to wait till I got back!');
  return L;
}
const homeScene = s => [{ pic: 'intro-yard', desc: 'The Yard at sunset. The old sword master stands by the rail. A flash of orange light fills the yard.', lines: homeLines(k => rv2Has(s, k)).map(l => ({ who: l.who, voice: l.voice, mood: l.mood, text: l.text })) }];

// Ash's sword in somebody else's hands: his own look (js/weapons.js), drawn from the hand (x, y) out to len at ang (down the screen is +)
function homeSword(q, x, y, ang, len) {
  const P = heroSwordPal(), st = P.steel, so = P.soul, gd = P.guard, H = (P.blade && P.blade.half) || [[0, 1.4], [0.8, 1.6], [1, 0.2]], c = Math.cos(ang), s = Math.sin(ang), core = (P.blade && P.blade.core) || [0.1, 0.8];
  const half = (u, up) => { let i = 0; while (i < H.length - 2 && u > H[i + 1][0]) i++; const a = H[i], b = H[i + 1], k = clamp((u - a[0]) / Math.max(1e-3, b[0] - a[0]), 0, 1), w = r => (up || r[2] == null ? r[1] : r[2]); return lerp(w(a), w(b), k); };
  const at = (px, py) => {
    const dx = px - x, dy = py - y, u = dx * c + dy * s, v = -dx * s + dy * c, U = (u - 2.4) / (len - 2.4);
    if (u >= -3.6 && u < 1.2 && Math.abs(v) <= 0.9) return P.grip; if (u >= -5 && u < -3.4 && Math.abs(v) <= 1.3) return gd[1];
    if (u >= 1.0 && u <= 2.7 && Math.abs(v) <= 3.2) return Math.abs(v) > 2.2 ? gd[1] : gd[2];
    if (U < 0 || U > 1) return null; const w = half(U, v < 0) + 0.35; if (Math.abs(v) > w) return null;
    return Math.abs(v) < 0.7 && U > core[0] && U < core[1] ? so[1] : v < 0 ? st[3] : st[2];
  };
  const X = [x - c * 6, x + c * len], Y = [y - s * 6, y + s * len];
  for (let py = Math.floor(Math.min(...Y) - 5); py <= Math.ceil(Math.max(...Y) + 5); py++) for (let px = Math.floor(Math.min(...X) - 5); px <= Math.ceil(Math.max(...X) + 5); px++) {
    const m = at(px, py);
    if (m) { q.fillStyle = m; q.fillRect(px, py, 1, 1); } else if (at(px + 1, py) || at(px - 1, py) || at(px, py + 1) || at(px, py - 1)) { q.fillStyle = st[0]; q.fillRect(px, py, 1, 1); }
  }
}

if (typeof ANIM_SCENES !== 'undefined' && ANIM_SCENES.area3Truth) {
  const Base = Object.getPrototypeOf(ANIM_SCENES.area3Truth);
  const HM = {
    master: [196, 240], fall: [318, 262],          // (where the fire strikes)
    hero0: [300, 258], hero: [260, 252], heroG: [229, 247],
    in: { archer: [313, 256], mage: [324, 271], duelist: [334, 251], healer: [352, 261] },
    row: { archer: [292, 250], mage: [304, 266], duelist: [332, 250], healer: [354, 262] },
    drop: [210, 248],
  };
  // his ears, which go red (two steps of it)
  const EARS = { E: [[9, 8], [9, 9], [10, 7], [10, 8], [11, 7], [11, 8]], SE: [[9, 6], [9, 7], [10, 6], [10, 7], [11, 6], [11, 7]] };
  const homeHeads = () => {
    const H = Object.assign({}, KEEPER_MASTER.head);
    for (const L in EARS) for (const [n, a, b] of [['1', 'k', 'k'], ['2', 'K', 'k']]) {
      const R = KEEPER_MASTER.head[L].map(r => r.split('')); for (const [j, i] of EARS[L]) R[j][i] = (i + j) % 2 ? a : b;
      H[L + n] = R.map(r => (L === 'E' ? '.' + r.join('').slice(0, -1) : r.join('')));          // (masterSprite draws the side view one to the right)
    }
    return H;
  };
  const BARE = { ang: 0, len: 0 };
  ANIM_SCENES.area3Home = Object.assign(Object.create(Base), {
    ID: 'area3Home', FIELD: 'yard', OTHERS: ['master'], FOCUS: 500, NAMES: castTags({ master: 'THE SPARRING MASTER' }), RIGHT: { master: true },
    script() { return homeLines(k => this.here(k)); },
    masterPose: SceneA.masterPose, masterSprite: SceneA.masterSprite,
    MASTER: Object.assign({}, SceneA.MASTER, {
      // his hand still out where it was counting, with nothing in it; and what he does with his hands after that
      empty: Object.assign({}, SceneA.MASTER.point, { prop: BARE }),
      slack: { R: [[1.2, 6.0, 13.6], [3.0, 5.6, 9.6]], L: [[-0.6, -6.2, 13.6], [1.4, -5.8, 9.6]], look: 'E', dip: 0, prop: BARE },
      arms: { R: [[2.8, 5.8, 14.8], [5.6, -0.4, 17.2]], L: [[2.6, -5.4, 15.2], [5.8, 1.2, 15.6]], look: 'E', dip: 0, prop: BARE },
      neck: { R: [[1.2, 6.0, 13.6], [3.0, 5.6, 9.6]], L: [[1.2, -7.0, 20.4], [-1.6, -3.2, 25.0]], look: 'E', dip: 1, prop: BARE },
      ground: { R: [[3.6, 5.8, 15.0], [8.4, 5.0, 13.6]], L: [[-0.6, -6.2, 13.6], [1.4, -5.8, 9.6]], look: 'E', dip: 0, prop: BARE },
      hand: { R: [[1.2, 6.0, 13.6], [3.0, 5.6, 9.6]], L: [[2.8, -5.8, 15.4], [7.2, -5.6, 16.8]], look: 'E', dip: 0, prop: BARE },
      take: { R: [[4.4, 5.2, 16.6], [10.0, 2.6, 19.4]], L: [[1.6, -5.8, 14.6], [5.0, -3.8, 14.8]], look: 'E', dip: 0, prop: BARE },
      hold: { R: [[3.8, 5.4, 14.6], [9.6, 2.4, 15.4]], L: [[2.8, -5.0, 14.6], [8.6, 0.8, 13.6]], look: 'E', dip: 0, prop: BARE },
      plant: { R: [[2.8, 5.4, 13.4], [6.6, 1.6, 15.4]], L: [[2.6, -4.8, 14.0], [6.8, 0.6, 16.4]], look: 'SE', dip: 0, prop: BARE },
    }),
    plan() {
      this.S = []; this.E = []; this.C = []; const T = this.T = { kin: 1.5, fall: 2.1, land: 3.35 }, any = this.anyHere();
      this.mem = { master: Object.assign({}, KEEPER_MASTER, { st: null, face: 1, chars: null, pal: Object.assign({}, KEEPER_MASTER.pal, { k: '#e0402c', K: '#ff6a48' }), head: homeHeads(),
        draw: { front(K, P, Q) { if (P.prop.len > 2) return KEEPER_MASTER.draw.front(K, P, Q); prPart(); prEll(Q(P.R[1]), 1.35, 1.25, K.R.hand); } } }) };
      T.form = T.land + 0.3; T.rise = T.land + 1.25; T.spread = T.land + 2.2; T.off = Infinity; T.mage = Infinity;
      this.wait = (i, t) => {
        const id = this.LINES[i].id;
        if (id === 'down') return T.land + 2.3;
        if (id === 'that') { T.pat = t + 0.75; return t; }
        if (id === 'count') { T.spread = i ? t + 0.1 : T.land + 2.3; return T.spread + 1.6; }
        if (id === 'six') { T.drop = t + 0.75; return t + 0.3; }
        if (id === 'how') return T.drop + 1.9;
        if (id === 'ears') { T.ears = t + 0.15; return t + 0.7; }
        if (id === 'in') return t + 0.3;
        if (id === 'gave') { T.off = any ? this.S[this.li('in')] + 0.9 : t; T.mage = this.li('so') >= 0 ? this.S[this.li('so')] + 0.7 : T.off + 0.5; return t + (any ? 2.3 : 0.8); }
        if (id === 'small') return t + 0.9;
        if (id === 'knew') return t + 0.5;
        if (id === 'best') return t + 1.0;
        if (id === 'no') return t + 0.35;
        if (id === 'bag') return t + 0.3;
        if (id === 'falls') return t + 0.4;
        if (id === 'shut') return t + 0.9;
        if (id === 'thought') return t + 0.8;
        if (id === 'did') return t + 0.4;
        if (id === 'ask') return t + 0.9;
        if (id === 'bits') return t + 0.5;
        if (id === 'stay') return t + 0.5;
        if (id === 'sleeps') { T.offer = t + 0.05; T.step = t + 0.4; return t + 0.9; }
        if (id === 'old') { T.give = Math.max(t + 0.35, T.step + 1.6); T.up = T.give + 0.7; return T.give + 1.5; }
        if (id === 'short') return t + 0.7;
        if (id === 'used') { T.leave = t + 0.45; T.plant = T.leave + 1.7; return T.leave + 4.4; }
        if (id === 'miss') return t + 0.4;
        if (id === 'well') return t + 0.6;
        if (id === 'roof') return t + 0.45;
        return t + 0.1;
      };
      this.times(0, 0);
      this.out = this.E[this.LINES.length - 1] + 0.7; this.len = this.out + 1.7;
    },

    // ---------------------------------------------------------------- the light on her sword
    fire(t) {
      const T = this.T; let k = this.num([[0, 0], [T.land + 0.2, 1.6], [T.land + 2.2, 0.32, 1.6], [T.give, 0.32], [T.give + 0.12, 1.1, 0.12, 'out'], [T.give + 1.2, 0.3, 1.0]], t);
      const N = this.lineAt(t); if (N && N.L.voice === 'ember') k += (N.L.id === 'roof' ? 1.0 : 0.45) * N.a * (0.6 + 0.4 * Math.sin(t * 17) * Math.sin(t * 6.1));          // (it burns up as she talks)
      return k;
    },
    // where her sword is: in Ash's hand, passing between them, or in the master's: { a: the guard, z: the point }
    sword(t) {
      const T = this.T, C = this.P.hero, S = this.seats.hero, E = S && S.st && S.st.edge;
      if (t < T.give) { if (C && E && E.length && !C.h.sheathed) { this.was = { a: [C.x + E[0].x, C.y + E[0].y], z: [C.x + E[E.length - 1].x, C.y + E[E.length - 1].y] }; return this.was; } return null; }
      const h = this.masterHand(t), ang = this.num([[0, -1.35], [T.give + 0.1, -1.35], [T.up, -0.95, 0.5], [T.plant, -0.95], [T.plant + 0.35, 0.2, 0.35, 'in'], [T.plant + 0.7, 1.4, 0.35, 'out']], t), len = lerp(27, 21, this.up(t, T.plant + 0.35, 0.35));          // (planted, it leans toward us)
      const m = { a: h, z: [h[0] + Math.cos(ang) * len, h[1] + Math.sin(ang) * len] }, k = this.up(t, T.give, 0.28); if (!this.was || k >= 1) return m;
      const mix = (p, q) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; return { a: mix(this.was.a, m.a), z: mix(this.was.z, m.z) };
    },
    masterHand(t) { const P = this.masterPose(this.track(), t), [f, s, u] = P.R[1], C = KEEP.SC, br = Math.floor(t * 10) % 32 < 16 ? 0 : 1; return [HM.master[0] + C * f - C * s, HM.master[1] + (C * f + C * s) * KEEP.TILT - u + Math.round(P.dip) + br]; },
    flame(q, t, B, f, floor) {
      if (!B || f <= 0.03) return; const [ax, ay] = B.a, [zx, zy] = B.z, L2 = (zx - ax) ** 2 + (zy - ay) ** 2 || 1, r = 1.3 + 1.7 * f, x0 = Math.min(ax, zx) - 24, y0 = Math.min(ay, zy) - 26 - 34 * f, x1 = Math.max(ax, zx) + 24, y1 = Math.min(floor + 6, Math.max(ay, zy) + 8);
      skBlaze(q, Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0), Math.ceil(y1 - y0), (px, py) => { const s = clamp(((px - ax) * (zx - ax) + (py - ay) * (zy - ay)) / L2, 0.06, 1), d = Math.hypot(px - lerp(ax, zx, s), py - lerp(ay, zy, s)) / r; return d > 1 ? 0 : (1.1 - 0.6 * d * d) * Math.min(1, 0.35 + f); }, { len: 3 + 10 * f, wisp: 0.85, seed: 21, t, c01: FIRE_C01, minCool: 0.7 });
    },

    // ---------------------------------------------------------------- where they are
    shown(t) { return this.up(t, this.T.form, 0.35); },          // (they take shape inside the fire)
    legs(t, L) { let W = null; for (const [t0, pts, v] of L) if (!W || t >= t0) W = this.walk(t, t0, pts, v); return W; },
    place(k, t) {
      const T = this.T, a = HM.in[k], b = HM.row[k]; if (k === 'master') return { x: HM.master[0], y: HM.master[1], dir: 1, on: 0, gone: 0, a: 0 };
      const g = { archer: 0, mage: 0.25, duelist: 0.1, healer: 0.3 }[k], go = k === 'mage' ? T.mage : k === 'healer' ? Math.max(T.mage + 0.45, T.off + 0.9) : T.off + (k === 'archer' ? 0.35 : 0);
      const w = this.legs(t, [[T.spread + g, [a, b], 34], [go, [b, [b[0] - 44, b[1] + 13], [196, 275], [70, 277], [-60, 277]], 52]]);
      return { x: w.x, y: w.y, dir: -1, on: w.on, gone: w.gone, a: this.shown(t) };
    },
    sprite(k, t) { return k === 'master' ? null : Base.sprite.call(this, k, t); },
    pose(k, t) {
      if (k === 'master') return {};          // (he is a keeper: master(), below)
      const T = this.T, ev = this.ev, up = this.up, grip = this.LINES[0].id === 'down' ? this.LINES[0].who : null;
      return this.member(k, t, 0, p => {
        this.talk(p, k, t);
        const d = 1 - up(t, T.land + 1.2 + { archer: 0.7, mage: 0.4, duelist: 0.1, healer: 0 }[k], 0.7); p.drop += 6 * d; p.lean += 4 * d; p.tip += 12 * d;          // (all of them ducked down, and up one after another)
        if (k === grip) { const h = 1 - up(t, this.E_('let') - 0.1, 0.45); this.toward(p, { rEx: 5, rEy: -24, rHx: 11, rHy: -24, lEx: 5, lEy: -21, lHx: 12, lHy: -20, tip: 13, lean: 3 }, h); }
        if (k === 'duelist') { const b = ev(t, this.sAt('burn', 0.1), this.sAt('that', 0.2), 0.3, 0.3); p.tip -= 9 * b * (1 + 0.3 * Math.sin(t * 9)); const j = ev(t, T.pat || Infinity, (T.pat || Infinity) + 0.12, 0.08, 0.4); p.lean += 3 * j; p.drop -= 1.5 * j; }
        if (k === 'healer' && T.pat) { const s = ev(t, T.pat - 0.3, T.pat, 0.3, 0.4); this.toward(p, { lEx: 8, lEy: -30, lHx: 14, lHy: -40, lean: 4, tip: -8 }, s); }
        p.tip -= 7 * ev(t, T.drop + 0.1, T.drop + 1.3, 0.15, 0.6);          // (everyone looks round at the clatter)
        if (k === 'mage' && this.li('quest') >= 0) {
          const s = ev(t, this.S_('quest') - 0.1, this.E_('wait'), 0.35, 0.4);
          this.toward(p, { lEx: 4, lEy: -22, lHx: 10, lHy: -25, lean: 3, tip: -4 }, s);
          p.tip += 8 * ev(t, this.S_('so'), this.S_('so') + 0.22, 0.16, 0.35);
        }
      });
    },
    heroAt(t) {
      const T = this.T, ev = this.ev, up = this.up, H = n => Object.assign({}, ART[artOf('hero')].poses[n], { air: 0, adv: 0 }), [gx, gy] = HM.heroG;
      const w = this.legs(t, [[T.spread, [HM.hero0, HM.hero], 34], [T.step, [HM.hero, HM.heroG], 30], [T.leave, [HM.heroG, [gx - 8, gy + 14], [184, 272], [70, 277], [-60, 277]], 40]]), { p: walk, S } = this.heroStand(t, w);
      const st = (hR, hL, lean, crouch, bPitch) => gcFlat(GC.pz({ st: S.st, crouch, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch }), { face: 1, lunge: 1 });
      const LOW = st({ f: 15, s: 8, u: 68 }, this.SIDE_L, 0.04, 0, -0.35), LOOK = st({ f: 17, s: 5, u: 82 }, this.SIDE_L, 0.04, 0, 1.15), GIVE = st({ f: 24, s: 3, u: 80 }, this.SIDE_L, 0.1, 0, 1.45);
      let p = Object.assign({}, this.keys([[0, H('kneel')], [T.rise, H('kneel')], [T.rise + 0.75, LOW, 0.75]], t)), L = (a, b, q) => { p = poseMix(p, q, ev(t, a, b, 0.4, 0.5)); };
      L(this.S_('how') - 0.1, this.E_('who') - 0.2, LOOK); L(this.S_('gave') - 0.1, this.E_('didnt'), LOOK); L(this.S_('shut') + 0.1, this.E_('thought') - 0.8, LOOK); L(this.S_('ask') + 0.4, this.E_('take') + 0.2, LOOK);
      p = poseMix(p, GIVE, up(t, T.offer, 0.5)); p = Object.assign({}, poseMix(p, walk, up(t, T.give + 0.15, 0.5)));
      p.leanF = (p.leanF || 0) + 0.05 * ev(t, this.S_('own') + 1.2, this.E_('own') - 0.6, 0.4, 0.5);          // (down at where he's standing)
      // Keep the blade upright through both turns, clear of Sophie as she walks past.
      if (this.li('quest') >= 0) L(this.S_('quest') - 0.45, T.mage + 1.0, LOOK);
      const turn = this.li('quest') < 0 ? 0 : up(t, this.S_('quest') + 0.15, 0.5) * (1 - up(t, T.mage, 0.55));
      return { x: w.x, y: w.y, lift: 0, ang: Math.PI * (0.98 - 0.94 * turn), p, sheathed: t < T.give ? false : 'down', walking: w.on > 0.01, ladle: null, glance: false };
    },
    heroSprite(t) { const s = SceneA.heroSprite.call(this, t); this.P.hero.lift = 0; this.P.hero.a = this.shown(t); return s; },
    afterOf(k) { return k !== 'hero' ? null : q => { const t = this.t; if (t < this.T.give) this.flame(q, t, this.sword(t), this.fire(t) * this.shown(t), this.P.hero.y); }; },

    // ---------------------------------------------------------------- the master
    count(i) { const L = this.li('count'), w = HOME_COUNT[i]; return this.S[L] + (this.C[L][this.LINES[L].text.indexOf(w)] || 0); },
    track() {
      if (this.TR && this.TR.T === this.T) return this.TR;
      const T = this.T, S = id => this.S_(id), E = id => this.E_(id);
      const K = [[0, 'lean'], [S('count') - 0.7, 'lean'], [S('count') - 0.1, 'point', 0.6], [T.drop, 'point'], [T.drop, 'empty', 0], [T.drop + 0.7, 'empty'], [T.drop + 1.5, 'slack', 0.8],
        [S('cold') - 0.1, 'slack'], [S('cold') + 0.4, 'arms', 0.5], [S('small') - 0.7, 'arms'], [S('small') - 0.1, 'neck', 0.6], [E('small') - 0.3, 'neck'], [E('small') + 0.3, 'slack', 0.6], [S('own') + 0.7, 'slack'], [S('own') + 1.3, 'ground', 0.5], [E('own') - 0.5, 'ground'], [E('own') + 0.2, 'slack', 0.6],
        [S('no') - 0.2, 'slack'], [S('no') + 0.2, 'arms', 0.4], [S('look') - 0.1, 'arms'], [S('look') + 0.4, 'hand', 0.5], [E('look') - 0.2, 'hand'], [E('look') + 0.4, 'slack', 0.6], [S('thought') + 0.8, 'slack'], [S('thought') + 1.4, 'neck', 0.6], [E('did') - 0.2, 'neck'], [E('did') + 0.5, 'slack', 0.7],
        [S('stay') - 0.1, 'slack'], [S('stay') + 0.5, 'hand', 0.5], [T.give - 0.7, 'hand'], [T.give - 0.1, 'take', 0.55], [T.give + 0.3, 'take'], [T.up + 0.2, 'hold', 0.6], [T.plant, 'hold'], [T.plant + 0.7, 'plant', 0.7]];
      const R = this.TR = K.sort((a, b) => a[0] - b[0]); R.T = T; return R;
    },
    // which way his head is: up the sky at the light; at them; down the row; at the sword; away when he has to say it
    look(t) {
      const T = this.T, S = id => this.S_(id), E = id => this.E_(id), red = t < T.ears || t > S('gave') + 3 ? '' : t < T.ears + 0.5 || t > S('gave') ? '1' : '2';
      const away = t < T.kin + 0.3 || (t > S('cold') - 0.2 && t < E('cold') + 0.2) || (t > S('small') - 0.6 && t < S('small') + 1.6) || (t > S('best') + 0.2 && t < E('best') - 0.3) || t > T.plant + 0.5;
      return (away ? 'SE' : 'E') + red;
    },
    master(t) {
      const T = this.T, P = Object.assign({}, this.masterPose(this.track(), t)); let d = P.dip;
      d += 2 * this.ev(t, T.land, T.land + 0.5, 0.06, 0.5);          // (he ducks when it strikes)
      if (t > this.S_('count') - 0.05 && t < this.E_('count')) for (let i = 0; i < this.kinds.length - 1; i++) { const at = this.count(i), n = this.ev(t, at - 0.02, at + 0.1, 0.06, 0.18); d += 0.9 * n; P.prop = { ang: P.prop.ang - 0.12 * n, len: P.prop.len }; }
      if (t > T.plant + 1) d += 0.6 * this.ev(t, this.S_('roof'), this.E_('roof'), 0.1, 0.4);
      P.dip = d; return { k: 'master', at: { x: HM.master[0], y: HM.master[1] }, st: this.masterSprite(P, t, this.look(t)), a: 1 };
    },
    // his practice sword, out of his hand and down on the stones: it turns over, bounces once and lies there
    stick(q, t) {
      const T = this.T, u = t - T.drop; if (u < 0) return; const P = this.masterPose([[0, 'point']], 0), [f, s, h] = P.R[1], x0 = HM.master[0] + KEEP.SC * (f - s), y0 = HM.master[1] + KEEP.SC * (f + s) * KEEP.TILT - h;
      const f1 = 0.34, k = clamp(u / f1, 0, 1), b = clamp((u - f1) / 0.26, 0, 1), x = lerp(x0, HM.drop[0] - 5, k) + 5 * easeOut(b), y = lerp(y0, HM.drop[1], k * k) - 7 * 4 * b * (1 - b) * (b < 1 ? 1 : 0), a = lerp(0.12, 0.9, k) - 0.74 * smooth(b), W = KEEPER_MASTER.ramps.wood;
      const dot = (i, w, c) => { for (let j = -w; j <= w; j++) { q.fillStyle = c[j + 1] || c[1]; q.fillRect(Math.round(x + Math.cos(a) * i - Math.sin(a) * j), Math.round(y + Math.sin(a) * i * 0.8 + Math.cos(a) * j), 1, 1); } };
      if (u > 0.3) { q.fillStyle = 'rgba(20,10,24,0.45)'; for (let i = -10; i < 11; i++) q.fillRect(Math.round(x + Math.cos(a) * i), Math.round(HM.drop[1] + Math.sin(a) * i * 0.8 + 2), 1, 1); }
      for (let i = -11; i <= 10; i += 0.5) dot(i, 1, i < -6 ? ['#7a6e70', '#5a5054', '#3a3236'] : [W[3], W[2], W[0]]);
    },
    extras(t) {
      const T = this.T, X = [this.master(t)], put = (x, y, f) => X.push({ k: 'thing', at: { x, y }, a: 1, st: null, after: f });
      if (t >= T.drop) put(HM.drop[0], HM.drop[1] - 4, q => this.stick(q, t));
      if (t >= T.give) put(HM.master[0], HM.master[1] + 0.5, q => {
        const B = this.sword(t), an = Math.atan2(B.z[1] - B.a[1], B.z[0] - B.a[0]); homeSword(q, B.a[0], B.a[1], an, Math.hypot(B.z[0] - B.a[0], B.z[1] - B.a[1]));
        if (t > T.give + 0.2) for (const [i, j, c] of [[-1, 0, '#c48a68'], [0, 0, '#9a6248'], [-1, 1, '#9a6248'], [0, 1, '#5e3628']]) faPx(q, B.a[0] + i, B.a[1] + j, c);          // (his fingers over the grip)
        this.flame(q, t, B, this.fire(t), HM.master[1]);
      });
      // the top of the duelist's hat, still alight; the healer puts it out
      const D = this.P.duelist; if (D && this.here('healer')) {
        const on = t > T.land + 1.7 && t < T.pat ? 1 : 0, x = D.x + 1, y = D.y - 42;
        put(D.x, D.y + 0.5, q => { if (on > 0.5) skBlaze(q, Math.round(x - 9), Math.round(y - 20), 18, 23, (px, py) => { const d = Math.hypot(px - x, py - y) / 2.6; return d < 1 ? 1.1 - d * 0.5 : 0; }, { len: 7, wisp: 0.8, seed: 41, t, c01: FIRE_C01 });
          const u = t - T.pat; if (u > 0 && u < 1.6) for (let i = 0; i < 9; i++) { const v = u - i * 0.05; if (v < 0) continue; q.globalAlpha = Math.max(0, 0.55 * (1 - v / 1.5)); faPx(q, x + 5 * Math.sin(i * 2.1 + v * 2), y - 18 * v - (i % 3), i % 2 ? '#8a8292' : '#b8b0bc'); q.globalAlpha = 1; } });
      }
      return X;
    },

    // ---------------------------------------------------------------- the fire coming down
    path(u) { const e = u * u, a = [470, 46], c = [452, 150], b = [HM.fall[0], HM.fall[1] - 8]; return [(1 - e) ** 2 * a[0] + 2 * e * (1 - e) * c[0] + e * e * b[0], (1 - e) ** 2 * a[1] + 2 * e * (1 - e) * c[1] + e * e * b[1]]; },
    under(q, t) {
      // the burn it leaves on his stones, still glowing at the edge for a while
      const T = this.T, u = t - T.land; if (u < 0) return; const [X, Y] = HM.fall, k = Math.min(1, u / 0.25), hot = Math.max(0, 1 - u / 9);
      for (let j = -9; j <= 9; j++) for (let i = -50; i <= 50; i++) {
        const d = Math.hypot(i / 48, j / 8.5) + 0.22 * (hash2(i >> 1, j, 71) - 0.5); if (d > k || (d > 0.72 && hash2(i, j, 73) < (d - 0.72) * 3)) continue;
        const e = d > 0.7 && hash2(i, j + Math.floor(t * 5), 75) < 0.5 * hot; q.globalAlpha = e ? 0.9 * hot : 0.5 * (1 - d * 0.55); q.fillStyle = e ? (hash2(i, j, 77) < 0.4 ? '#ffb050' : '#d8401e') : '#140a14'; q.fillRect(X + i, Y + j, 1, 1);
      }
      q.globalAlpha = 1;
    },
    over(q, t) {
      const T = this.T, [X, Y] = HM.fall;
      if (t < T.land) {
        if (t > T.kin && t < T.fall) { const k = (t - T.kin) / (T.fall - T.kin), [x, y] = this.path(0); q.globalAlpha = 0.35 * k; hfDisc(q, x, y, 3 + 8 * k, '#ff9a3a'); q.globalAlpha = 1; hfDisc(q, x, y, 0.8 + 2.2 * k, k > 0.5 ? '#fff6dc' : '#ffe08c'); }
        const u = (t - T.fall) / (T.land - T.fall);
        if (u >= 0) {
          const [x, y] = this.path(u), r = lerp(3, 9, u * u);
          for (let i = 70; i >= 0; i--) { const v = u - i / 70 * 0.42; if (v < 0) continue; const [a, b] = this.path(v), k = 1 - i / 70, w = Math.max(1, Math.round(r * 1.5 * k)); q.fillStyle = HF_TONE[Math.min(5, Math.floor((1 - k) * 6.2))]; q.fillRect(Math.round(a - w / 2), Math.round(b - w / 2), w, w); }
          const R = Math.ceil(r * 3 + 12); skBlaze(q, Math.round(x - R), Math.round(y - R * 1.6), R * 2, Math.round(R * 2.6), (px, py) => { const s = Math.hypot(px - x, py - y) / (r * 1.25); return s < 1 ? 1.1 - s * 0.7 : 0; }, { len: 8 + 16 * u, wisp: 0.7, seed: 35, t, c01: FIRE_C01 }); hfDisc(q, x, y, r * 0.65, '#fff6dc');
        }
        return;
      }
      // the column: all of them inside it; it burns down off their heads to their boots
      const u = t - T.land, tall = 1 - smooth((u - 0.35) / 1.35), W = 52 * Math.min(1, 0.45 + u / 0.3) * (0.75 + 0.25 * tall) * (1 - 0.6 * smooth((u - 1.3) / 0.5));
      if (u < 1.85) {
        const lo = 1 - smooth((u - 1.3) / 0.55);
        // (it stands on a round of the floor, not a line; its sides wander; hottest low in the middle)
        skBlaze(q, X - 68, Y - 214, 136, 232, (px, py) => {
          const dy = Y - py, wob = 5 * Math.sin(py * 0.11 + t * 7) + 3 * Math.sin(py * 0.23 - t * 11), in0 = W * (1 - 0.42 * clamp(dy / 100, 0, 1)), dx = (px - X - wob * clamp(dy / 30, 0, 1)) / in0; if (Math.abs(dx) >= 1) return 0;
          const r = Math.sqrt(1 - dx * dx), foot = -11 * r; if (dy < foot) return 0;
          if (dy < foot + 8 && dy < 9 * r) return (0.35 + 0.5 * r) * lo * (0.7 + 0.5 * hash2((px + Math.floor(t * 9) * 7) >> 2, 5, 83)); return dy < 92 * tall * r ? 0.4 + 0.46 * r * (1 - 0.45 * clamp(dy / 92, 0, 1)) : 0;
        }, { len: 12 + 84 * tall, wisp: 0.75, seed: 33, t, c01: FIRE_C01, minCool: 0.75 });
      }
      if (u < 0.12) { q.globalAlpha = 0.5 * (1 - u / 0.12); q.fillStyle = '#fff4d8'; q.fillRect(-20, -20, AW + 40, AH + 40); q.globalAlpha = 1; }
      // embers going up off the place, fewer and fewer
      for (let i = 0; i < 46; i++) { const b = hash2(i, 1, 81) * 5.5, v = (u - b) / (1.3 + hash2(i, 2, 81)); if (v < 0 || v > 1) continue; const x = X + (hash2(i, 3, 81) - 0.5) * 90 + 6 * Math.sin(v * 6 + i), y = Y - 4 - v * (50 + 70 * hash2(i, 4, 81)); if (v > 0.6 && hash2(i, Math.floor(t * 10), 82) < 0.4) continue; faPx(q, x, y, v < 0.4 ? '#ffe08c' : v < 0.7 ? '#ff9a3c' : '#c8401e'); }
    },
    glows(t) {
      const T = this.T, O = [], u = t - T.land, [X, Y] = HM.fall, B = this.sword(t), f = this.fire(t) * this.shown(t);
      if (t > T.fall && u < 0) { const [x, y] = this.path((t - T.fall) / (T.land - T.fall)); O.push({ x, y, r: 130, soft: 34, col: [255, 160, 80], a: 0.6 }); }
      if (u >= 0 && u < 2.6) { const k = (u < 0.2 ? 1.5 : 1) * (1 - smooth((u - 0.6) / 2)); O.push({ x: X, y: Y - 26, r: 230, soft: 56, col: [255, 150, 70], a: 0.62 * k }); }
      if (B && f > 0.05) O.push({ x: (B.a[0] + B.z[0]) / 2, y: (B.a[1] + B.z[1]) / 2, r: 36 + 44 * Math.min(1.6, f), soft: 14 + 9 * f, col: [255, 166, 92], a: Math.min(0.55, 0.4 * f) });
      return O;
    },
    camera(t) {
      const T = this.T, S = id => this.S_(id), E = id => this.E_(id), two = { x: 226, y: 219, z: 2.45 }, him = { x: 206, y: 218, z: 2.9 }, sky = { x: 420, y: 110, z: 1.45 };
      const c = this.camTrack([
        [0, { x: 330, y: 150, z: 1.16 }], [T.fall + 0.1, { x: 330, y: 150, z: 1.16 }], [T.land + 0.1, { x: 300, y: 200, z: 1.4 }], [T.land + 1.9, { x: 312, y: 226, z: 1.95 }],
        [T.spread + 0.1, { x: 314, y: 226, z: 2.0 }], [S('count') - 0.1, { x: 262, y: 222, z: 1.95 }], [E('count'), { x: 270, y: 222, z: 1.95 }], [S('six') + 0.05, { x: 236, y: 220, z: 2.2 }], [T.drop + 0.35, { x: 212, y: 226, z: 2.8 }], [T.drop + 1.3, { x: 210, y: 220, z: 2.8 }],
        [S('how') + 0.2, two], [E('who'), two], [T.ears + 0.6, { x: 202, y: 205, z: 3.5 }], [E('ears') + 0.1, { x: 202, y: 205, z: 3.5 }], [S('red') + 0.5, { x: 252, y: 221, z: 2.05 }], [S('cold') + 0.4, { x: 250, y: 221, z: 2.05 }], [S('in') + 0.4, { x: 276, y: 222, z: 1.9 }], [T.off + 0.9, { x: 262, y: 222, z: 1.9 }],
        [S('gave') - 0.1, two], [S('own') + 1.0, two], [S('own') + 2.2, { x: 232, y: 224, z: 2.6 }], [S('best') + 0.3, him], [S('no') + 0.2, him], [S('pack') + 0.4, two], [S('shut') + 0.1, two], [S('shut') + 1.6, sky], [S('thought') - 0.2, sky], [S('thought') + 0.9, two],
        [S('ask') + 0.6, { x: 236, y: 219, z: 2.75 }], [E('take'), { x: 236, y: 219, z: 2.8 }], [S('stay') + 0.4, two], [T.step + 0.3, two], [T.give - 0.2, { x: 212, y: 218, z: 3.0 }], [E('short') + 0.2, { x: 212, y: 218, z: 3.0 }], [T.leave + 1.6, { x: 202, y: 217, z: 2.5 }],
        [S('used') - 0.2, { x: 206, y: 217, z: 2.7 }], [E('roof') + 0.2, { x: 206, y: 216, z: 2.9 }], [this.len, { x: 300, y: 160, z: 1.35 }],
      ], t);
      for (const [at, a, d] of [[T.land, 7, 3.4], [T.drop + 0.34, 0.8, 9]]) { const q = t - at; if (q > 0 && q < 1.6) { const k = a * Math.exp(-q * d); c.x += k * Math.sin(q * 57); c.y += k * Math.cos(q * 43) * 0.8; } }
      return c;
    },
    cueList() {
      const T = this.T;
      return [['kin', T.kin, 'hfKindle'], ['fall', T.fall, 'hfFall'], ['land', T.land, 'hfLand'], ['pat', T.pat || Infinity, 'awStep'], ['clat', T.drop + 0.34, 'hmClatter'], ['step', T.spread + 0.2, 'step'], ['off', T.off + 0.2, 'step'], ['off2', T.off + 1.0, 'step'], ['give', T.give, 'cwLift'], ['flare', T.give + 0.1, 'wdTouch'], ['go', T.leave + 0.2, 'step'], ['plant', T.plant + 0.68, 'cwLaySoft']];
    },
    sounds(t) {
      Base.sounds.call(this, t); const T = this.T, [X, Y] = HM.fall;
      this.cue('xland', T.land, null, () => { for (const d of [-1, 1]) Fx.dust({ x: X + d * 26, y: Y + 4, dir: d, n: 9, t0: T.land }); });
    },
    // the space bar goes on to the next line, but it can't skip the fire coming down or his sword hitting the stones
    key(code) {
      const T = this.T, t0 = this.tc, r = Base.key.call(this, code);
      if (ACT_KEYS.has(code)) for (const at of [T.land, T.drop, T.give]) if (t0 < at) this.limitRead(at);
      return r;
    },
    // nothing playing while they land and he counts; her theme from when she says it
    song() { return this.tc < this.S_('six') + 1.2 ? null : 'truth'; },
  });
  Object.assign(SOUNDS, {
    // a wooden sword on flagstones: the first knock, a bounce, and it settles
    hmClatter(S, t) { for (const [d, f, g] of [[0, 720, 0.3], [0.03, 1130, 0.16], [0.26, 860, 0.2], [0.3, 1290, 0.1], [0.4, 760, 0.1], [0.47, 980, 0.06]]) { S.burst(t + d, { dur: 0.035, f, q: 3.5, gain: g }); S.tone(t + d, 0.05, { type: 'triangle', f0: f * 1.1, f1: f * 0.8, gain: g * 0.3, attack: 0.001 }); } },
  });
}

// ---------------------------------------------------------------- the way in, and home once
let homeLanded = false;          // (the scene has already brought him down: the street's own fire is not needed)
if (typeof CUTSCENES !== 'undefined') CUTSCENES.area3Home = homeScene(null);
if (typeof CUTSCENE_NAMES !== 'undefined') Object.assign(CUTSCENE_NAMES, { area3Home: 'WHOSE SWORD IT WAS' });
if (typeof Cutscene !== 'undefined' && !Cutscene.play.home3) {
  const pl0 = Cutscene.play;
  Cutscene.play = function (id, then) {
    const s = typeof Run !== 'undefined' ? Run.s : null, B = Bank.story;
    if (id === 'area3Home') { CUTSCENES.area3Home = homeScene(s); B.area3Home = true; Bank.save(); homeLanded = true; return pl0.call(this, id, then); }
    if (id !== 'area3Truth' || B.area3Home) return pl0.call(this, id, then);
    return pl0.call(this, id, () => { this.play('area3Home', then); });
  };
  Object.assign(Cutscene.play, pl0, { home3: true });
}
if (typeof Run !== 'undefined' && !Run.afterFight.home3) {
  // (the truth was seen but the game was closed before they got home: the next time he is beaten)
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s; if (s && kind === 'boss' && !s.bossAfterCut && Bank.story['cut.area3Truth'] && !Bank.story.area3Home && F && (F.units || []).some(u => u.kind === 'strangerII')) s.bossAfterCut = 'area3Home';
    return af0.call(this, F, kind);
  };
  Object.assign(Run.afterFight, af0, { home3: true });
}
if (typeof Town !== 'undefined' && typeof HomeFall !== 'undefined' && !Town.home.home3) {
  const h0 = Town.home;
  Town.home = function () { const r = h0.apply(this, arguments); if (homeLanded) { HomeFall.on = null; homeLanded = false; } return r; };
  Object.assign(Town.home, h0, { home3: true });
}
