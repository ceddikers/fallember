'use strict';
// THE CAMPFIRE SCENE (a first look, 2026-12-06). The user, on the scene written in docs/plan/14-writing-style.md
// section 8: "i think the campfire scenes could be animated too or have art made! can you animate that scene to
// see how it'd look?" and then, on the first cut: "i wanted the animation to include movement too like him
// bringing the soup etc if you can!" This plays that scene (the first campfire of area 2, all five round one fire)
// at the night camp of js/camp.js: the same painted clearing, fire and light, with every member drawn by their own
// art, walking, sitting and acting the lines out with their whole bodies. It is not in the game yet:
// tools/campscene.html plays and films it.
//
// What happens (the lines are the draft in plan 14; nobody is named, the names are the user's):
//   - it opens on the hero stirring a pot on coals by his log (nobody asked him to), the mage reading, the archer
//     on her heels with her bow upright, and the duelist off by the tent practising at nothing; the healer walks
//     in out of the dark with her lantern;
//   - "Sit.": the duelist salutes her, walks over, gives her his half bow and sits down on the grass; the archer
//     says she is sitting, and drops onto the ground when told to mean it; the healer kneels;
//   - the mage asks her question; they answer one by one; asked, the hero says nothing and gives the pot one
//     more slow turn;
//   - "Soup's ready.": he gets up with the pot, ladles it into the duelist's cup ("Huh."), walks round the fire
//     and ladles it into the archer's ("It's bad."); the healer holds out her hand for the spoon, and he walks all
//     the way over and gives it to her.
//
// Each pose is whole numbers of pixels moved together (hips, lean and head in the same frame; hair and cloth
// follow by the game's own cloth). The hero walks on Gravecaller's gait (each foot planted, js/gc/hunter.js); the
// others on a stride of their own (castWalk below). Lines type out with a short stop at each full stop, so a
// gesture can land on its word; a line waits for what has to happen before it.

const CS = { zoom: 2.6, at: { x: 326, y: 224 }, BAR: 22, CPS: 30, LADLE: 10, V: 22, VC: 34, STEP: 9 };          // (V, STEP: his walking pace and step, art pixels)

// where things are in the clearing (art pixels; feet)
const CSP = {
  heroSeat: [285, 247], heroUp: [287, 249],
  heroToArcher: [[287, 249], [302, 255], [330, 257], [339, 247], [334, 237]],
  heroToHealer: [[334, 237], [350, 252], [370, 264], [387, 266]],
  duelPractice: [228, 239], duelSeat: [262, 254],
  archer: [362, 215], mage: [368, 246],
  healIn: [470, 243], healer: [402, 242], healMeet: [411, 255],
  pot: [299, 252], duelCup: [273, 255], archCup: [352, 218],
};

const CampScene = {
  seats: {}, P: {}, S: null,

  // which way each faces when still (1 right, -1 left)
  DIR: { hero: 1, duelist: 1, archer: -1, mage: -1, healer: -1 },
  // (stand-ins: the names are the user's to give)
  NAMES: castTags(),

  // the scene (docs/plan/14-writing-style.md section 8). pre: a pause before the line, for what happens
  // without words; hold: longer on screen; cps: letters a second. Some lines also wait for the acting (plan).
  LINES: [
    { who: 'healer', mood: 'stern', text: "All right, come sit by the fire. You too." },
    { who: 'archer', mood: 'neutral', friends: { healer: 'tilt' }, cueWord: "sitting", text: 'I am sitting.', pre: 0.3 },
    { who: 'healer', mood: 'teasing', friends: { archer: 'duck' }, cueWord: "bow", text: "Then put the bow down. You'll need both hands." },
    { who: 'mage', mood: 'happy', text: "Okay, question. What are you all going to do once we close it?", pre: 1.5 },
    { who: 'archer', mood: 'neutral', friends: { mage: 'tilt', duelist: 'soft' }, cueWord: "Sleep", text: 'Sleep.' },
    { who: 'mage', mood: 'neutral', text: 'After that.' },
    { who: 'archer', mood: 'sad', friends: { duelist: 'bow', healer: 'bow' }, cueWord: "home", text: "...Go home. See who's still there.", cps: 14, hold: 0.48 },
    { who: 'duelist', mood: 'neutral', friends: { archer: 'nod' }, cueWord: 'you?', text: "Could I come with you? I could put on a show for the kids while you all eat." },
    { who: 'healer', mood: 'smile', friends: { archer: 'soft' }, cueWord: "audience", text: "I'll come and cook. Three meals a day, and enough for the audience too. Nobody goes home hungry." },
    { who: 'mage', mood: 'giggle', friends: { hero: 'duck' }, cueWord: "you", text: "I'll do the posters. Once I finish my book. Obviously. What about you?" },
    { who: 'hero', mood: 'neutral', friends: { duelist: 'bow' }, text: '...', pre: 1.1, cps: 2.2, hold: 1.0 },
    { who: 'hero', mood: 'half', friends: { mage: 'look', healer: 'tilt' }, cueWord: "Soup", text: 'Soup\'s ready.', pre: 0.9 },
    { who: 'duelist', react: 'notice', mood: 'surprised', text: 'Huh.', hold: 0.4 },
    { who: 'archer', mood: 'neutral', friends: { hero: 'duck' }, text: 'It\'s bad.' },
    { who: 'duelist', mood: 'laughing', friends: { archer: 'soft' }, cueWord: "bread", text: "I think I can finish it if there's bread." },
    { who: 'healer', mood: 'tired', text: 'Give me the spoon.', pre: 0.6, hold: 2.2 },
  ],

  // ---------------------------------------------------------------- the clock
  // when each letter of each line shows, when each line starts (S) and is done with (E), and when the wordless
  // business between them happens (T)
  plan() {
    const S = this.S = [], E = this.E = [], C = this.C = [], T = this.T = {};
    const len = pts => { let d = 0; for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return d; };
    const dur = (pts, v) => len(pts) / v + 0.4;
    T.healIn = 0.5; T.healInD = dur([CSP.healIn, CSP.healer], CS.VC);
    T.duelD = dur([CSP.duelPractice, CSP.duelSeat], CS.VC);
    T.walk1D = dur(CSP.heroToArcher, CS.V); T.walk2D = dur(CSP.heroToHealer, CS.V);
    let t = 3.4;
    this.LINES.forEach((L, i) => {
      t += L.pre || 0;
      // (lines that wait for the acting)
      if (i === 1) t = Math.max(t, S[0] + 0.2 + 0.55 + T.duelD + 0.6 + 0.85 + 0.2);
      if (i === 12) t = Math.max(t, E[11] + 0.2 + 1.3 + 2.8);
      if (i === 13) t = Math.max(t, S[12] + 0.45 + T.walk1D + 2.8);
      S.push(t);
      if (i === 0) { T.dTurn = t + 0.2; T.dSal = t + 0.25; T.dWalk = T.dSal + 0.55; T.dBow = T.dWalk + T.duelD; T.dSit = T.dBow + 0.55; }
      if (i === 12) { T.arr1 = t - 2.8; T.stand = T.arr1 - 1.3; }
      if (i === 13) { T.walk1 = S[12] + 0.45; T.arr2 = t - 2.8; }
      const cps = L.cps || CS.CPS, at = []; let u = 0;
      for (let k = 0; k < L.text.length; k++) {
        at.push(u); u += 1 / cps;
        const ch = L.text[k], nx = L.text[k + 1];
        if (nx === ' ' && (ch === '.' || ch === '?' || ch === '!')) u += 0.34; else if (ch === ',') u += 0.16;
      }
      C.push(at);
      t += u + 0.85 + L.text.split(' ').length * 0.2 + (L.hold || 0);
      E.push(t); t += 0.3;
    });
    T.sitA = E[2] + 0.45;                                   // the archer drops
    T.healUp = S[14] + 0.9;                                 // the healer gets up
    T.walk2 = S[15] + 0.55; T.give = T.walk2 + T.walk2D + 0.2; T.healStep = S[15] + 0.35;   // (she steps down to meet him)
    this.out = Math.max(t + 0.6, T.give + 2.4); this.len = this.out + 1.4;
  },
  // when a word of a line is said
  at(i, word) { const k = this.LINES[i].text.indexOf(word); return this.S[i] + this.C[i][Math.max(0, k)]; },
  // A reveal changes only the subtitle. A second press runs the intervening
  // animation forward, with a short ramp at both ends. Never queue presses.
  // A new timing sheet (S) also starts a new playback session.
  readAhead(t, stop, fallback = stop) {
    const p = this.readPace;
    if (p && p.sheet === this.S && (p.to > t || App.wall - p.tap < 0.11)) return true;
    const line = this.lineAt(t);
    const state = this.readPace = { sheet: this.S, tap: App.wall, wall: App.wall, from: t, to: t, full: line ? line.i : -1 };
    if (!line || line.n >= line.L.text.length) {
      const next = this.S.find(x => x > t);
      const target = Math.min(stop, next == null ? fallback : next);
      if (!Number.isFinite(target) || target <= t) return true;
      state.to = target;
    }
    Sfx.play('ui');
    return true;
  },
  // Scenes with a handoff, a stunt or a timed input may add a nearer stop.
  limitRead(at) {
    const p = this.readPace;
    if (p && p.sheet === this.S && at > p.from) p.to = Math.min(p.to, at);
  },
  // A reaction belongs to its line, even when the player reveals all
  // the text at once. Only a few authored beats use a mark.
  reactionAt(t) {
    for (let i = 0; i < this.S.length; i++) {
      const age = t - this.S[i];
      if (age < -0.45) break;
      const line = this.LINES[i];
      if (age < 0.9 && line.react) return { line, age };
    }
    return null;
  },
  reactionLift(u, height) {
    const flight = clamp((u - 0.07) / 0.29, 0, 1);
    const bend = this.ev(u, 0, 0.07, 0.065, 0.04) + this.ev(u, 0.34, 0.39, 0.05, 0.07);
    return height * 4 * flight * (1 - flight) - bend;
  },
  // Friends hear the end of the line (or a specified word) before
  // responding. Only cast members named in the script join in.
  replies(line, age) {
    const out = [];
    for (const [who, type] of Object.entries(line.friends)) {
      // A smaller party can give the line to its intended listener.
      // Don't leave a gap before the first friend who's actually here.
      if (who === line.who || (this.kinds && who !== 'hero' && !this.kinds.includes(who))) continue;
      if (age >= 0 && age < 0.85) out.push({ who, type, age });
      age -= 0.17;
    }
    return out;
  },
  listenersAt(t) {
    if (!this.S || !this.LINES || !this.C) return [];
    const beats = [];
    for (let i = 0; i < this.S.length && this.S[i] <= t; i++) {
      const line = this.LINES[i];
      if (!line?.friends || !this.C[i] || t > this.E[i] + 1.2) continue;
      const j = line.cueWord ? line.text.indexOf(line.cueWord) : -1;
      const cue = this.C[i][j < 0 ? line.text.length - 1 : j + line.cueWord.length - 1];
      const age = t - this.S[i] - cue - 0.09;
      if (age >= 0 && age < 1.2) {
        for (const beat of this.replies(line, age)) {
          if (!beats.some(b => b.who === beat.who)) beats.push(beat);
        }
      }
    }
    return beats;
  },
  friendPose(p, beat) {
    if (!beat) return p;
    const { age, type } = beat;
    const hold = this.ev(age, 0, 0.45, 0.17, 0.4);
    // Two uneven chuckles, a chin tucked in embarrassment, or a quick
    // look up. Use the actor's rig so the feet stay where they are.
    const laugh = this.ev(age, 0, 0.12, 0.1, 0.16) + 0.7 * this.ev(age, 0.27, 0.4, 0.1, 0.2);
    // Separate pitch from weight. A nod shouldn't make the whole body
    // bounce, and looking down at a page shouldn't look like a fright.
    const nod = this.ev(age, 0.04, 0.19, 0.15, 0.26);
    const start = this.ev(age, 0, 0.19, 0.09, 0.43);
    const wave = Math.sin(age * 15) * hold;
    let lean = -hold, pitch = lean, drop = lean, turn = 0;
    switch (type) {
      case 'laugh': lean = pitch = drop = laugh; break;
      case 'sweat': case 'duck': lean = pitch = drop = hold; break;
      case 'lean': lean = 1.65 * hold; pitch = 0.55 * hold; drop = 0.45 * hold; break;
      case 'bow': lean = 0.6 * hold; pitch = 1.6 * hold; drop = 0.6 * hold; break;
      case 'soft': lean = 0.4 * hold; pitch = nod - 0.25 * hold; drop = 0.25 * nod; break;
      case 'tilt': lean = -0.4 * hold; pitch = -1.3 * hold; drop = 0; turn = hold; break;
      case 'breath': lean = 0.25 * hold; pitch = drop = hold - 1.6 * nod; break;
      case 'nod': lean = 0.45 * nod; pitch = 1.5 * nod; drop = 0.4 * nod; break;
      case 'shake': lean = 0.5 * wave; pitch = wave; turn = wave; drop = 0; break;
      case 'recoil': lean = -1.8 * start; pitch = -1.5 * start; drop = start; break;
    }
    const q = { ...p };
    if (Number.isFinite(q.tip)) q.tip += 8 * pitch;
    if (Number.isFinite(q.lean)) q.lean += 2 * lean;
    if (Number.isFinite(q.drop)) q.drop += 1.7 * drop;
    if (Number.isFinite(q.leanF)) q.leanF += 0.09 * lean;
    if (Number.isFinite(q.stt)) q.stt -= 1.4 * drop;
    if (Number.isFinite(q.twist)) q.twist += 0.14 * turn;
    if (Number.isFinite(q.headYaw)) q.headYaw += 0.23 * turn;
    if (Number.isFinite(q.br) && Number.isFinite(q.by)) {
      q.by -= 2 * Math.max(0, lean);
      q.br += 6 * pitch;
    }
    return q;
  },
  listeningHero(h, t) {
    if (h.walking) return h.p;
    return this.friendPose(h.p, this.listenersAt(t).find(b => b.who === 'hero'));
  },
  friendMarks(beats, actors) {
    const marks = [];
    for (const beat of beats) {
      const speaker = actors.find(s => s.k === beat.who);
      if (speaker && ['notice', 'laugh', 'sweat', 'alert'].includes(beat.type)) marks.push({ ...beat, speaker });
    }
    return marks;
  },
  // Only offset the drawn sprite. Feet, shadows, sorting, paths and
  // object handoffs keep their ground coordinates. Never stack jumps.
  stageReaction(t, actors) {
    const main = this.speakerReaction(t, actors);
    const marks = this.friendMarks(this.listenersAt(t), actors);
    return marks.length ? { ...main, marks } : main;
  },
  speakerReaction(t, actors) {
    const beat = this.reactionAt(t);
    if (!beat) return;
    const { line, age } = beat, alert = line.react === 'alert';
    const speaker = actors.find(s => s.k === line.who);
    if (!speaker) return;
    const hop = alert ? line.startle && actors.find(s => s.k === line.startle) : line.react === 'jump' ? speaker : null;
    const u = age - (alert ? 0.06 : -0.08);
    if (hop && !hop.at.lift && !hop.at.on && !hop.at.h?.walking && hop.yDraw == null && u >= 0 && u < 0.46) {
      hop.yDraw = hop.at.y - this.reactionLift(u, alert ? 5 : 6);
    }
    const delay = line.reactDelay ?? (alert ? -0.32 : -0.04);
    return { speaker, type: line.react, age: age - delay, side: line.markSide };
  },
  drawReaction(beat) {
    if (!beat) return;
    if (beat.marks) for (const mark of beat.marks) this.drawReaction(mark);
    const { speaker: s, type, age } = beat;
    if (!s || age < 0 || age >= 0.72) return;
    const alpha = this.ev(age, 0, 0.52, 0.05, 0.2) * (s.a ?? 1);
    const open = this.up(age, 0, 0.12), settle = this.up(age, 0.12, 0.15);
    // Keep the accent over the speaker, even during a turn or in a crowd.
    const side = beat.side ?? (s.k !== 'hero' && s.at.dir < 0 ? -1 : 1);
    const close = type === 'notice' || type === 'jump' || type === 'laugh';
    const x = s.at.x + side * ((close ? 3 : 11) + 3 * open);
    const y = (s.yDraw ?? s.at.y) - (close ? 39 : 34) - 4 * open + 2 * settle;
    Lens.chunky(q => {
      q.save();
      q.translate(Math.round(x), Math.round(y));
      const size = 0.55 + 0.65 * open - 0.2 * settle;
      q.scale(side * size, size);
      this.paintReaction(q, type, age);
      q.restore();
    }, 'source-over', alpha);
  },
  // Both stage sprites and skit panels use the same inked marks.
  paintReaction(q, type, age) {
    // Ink around each stroke keeps it legible against snow and fire.
    const shape = (points, color) => {
      q.beginPath();
      for (let i = 0; i < points.length; i += 2) q.lineTo(points[i], points[i + 1]);
      q.closePath(); q.lineJoin = 'round'; q.lineWidth = 2;
      q.strokeStyle = '#28142a'; q.stroke(); q.fillStyle = color; q.fill();
    };
    if (type === 'alert') {
      shape([-2,-3, -1,-13, 4,-14, 1,-3], '#ffb333');
      shape([-3,1, -1,-1, 1,1, -1,3], '#fff6c2');
      shape([4,-2, 9,-8, 11,-5], '#fff0a0');
      q.fillStyle = '#fffbd8'; q.fillRect(0,-12,2,4);
    } else if (type === 'laugh') {
      // A pair of curved, hand-inked laugh marks.
      q.translate(2, -2 * Math.sin(age * 22));
      shape([-3,-8, 0,-4, 4,-3, 3,-1, -1,-2, -5,-6], '#fff0ac');
      if (age > 0.12) shape([2,-11, 5,-8, 9,-7, 8,-5, 4,-6, 0,-9], '#ffbe66');
    } else if (type === 'sweat') {
      // A late, sliding bead as she tries to be polite about the soup.
      q.translate(-2, 9 * smooth((age - 0.12) / 0.55));
      shape([0,-8, 4,-2, 4,1, 2,3, -1,3, -3,1, -3,-2], '#74c8ef');
      q.fillStyle = '#ebfbff'; q.fillRect(-2,-1,2,2);
    } else if (type === 'spark') {
      for (const [dx, dy, h] of [[0,-6,6],[7,0,3]]) {
        shape([dx,dy-h, dx+1,dy-1, dx+h-1,dy, dx+1,dy+1, dx,dy+h, dx-1,dy+1, dx-h+1,dy, dx-1,dy-1], '#fff59b');
      }
    } else {
      shape([-4,-4, -7,-12, -3,-13], '#fff7ca');
      shape([0,-3, 2,-13, 6,-11], '#ffbd4a');
      shape([3,0, 9,-7, 11,-4], '#fff7ca');
    }
  },
  readStep(t, dt) {
    const p = this.readPace;
    if (!p || p.sheet !== this.S || t < p.from - 0.001 || t >= p.to || dt <= 0) return dt;
    // Read through a held pose quickly, but leave room for a pause, a walk
    // or a change of shot. Look ahead so we brake before the pan starts.
    const line = this.lineAt(t);
    const talking = line ? smooth((this.E[line.i] - t) / 0.48) : 0;
    let rate = 1.35 + 1.65 * talking;
    // Some scenes use position tracks instead of walk() for the actors.
    if (Math.abs(t - p.walkAt) < 0.16 || Object.values(this.P || {}).some(actor => actor?.on > 0 || actor?.h?.walking)) rate = 1.35;
    if (this.actingAt?.(t)) rate = Math.min(rate, 1.45);
    if (this.reactionAt(t) || this.listenersAt(t).length) rate = Math.min(rate, 1.12);
    if (this.camera) {
      const a = this.camera(t), b = this.camera(t + 0.2);
      const travel = Math.hypot(b.x - a.x, b.y - a.y) * a.z + 220 * Math.abs(Math.log(b.z / a.z));
      rate = lerp(rate, 1, smooth((travel - 5) / 24));
    }
    const ramp = smooth(Math.min(t - p.from, p.to - t) / 0.55);
    p.rate = Math.min((p.rate || 1) + dt * 5, lerp(1, rate, ramp));
    return Math.min(p.to - t, 0.085, dt * p.rate);
  },
  // Crossroads and camp scenes measure elapsed time from an origin instead
  // of ticking a local clock. Only adjust it once per displayed frame.
  readClock(owner = this) {
    const p = this.readPace, t = App.wall - owner.t0;
    if (!p || p.sheet !== this.S || p.to <= p.from || p.wall >= App.wall) return t;
    const dt = App.wall - p.wall, last = t - dt;
    p.wall = App.wall;
    if (last >= p.to || last < p.from - 0.001) return t;
    const now = last + this.readStep(last, dt);
    owner.t0 = App.wall - now;
    if (now >= p.to - 0.00001) p.to = p.from;
    return now;
  },
  // the line on screen now, and how many of its letters
  lineAt(t) {
    for (let i = this.S.length - 1; i >= 0; i--) if (t >= this.S[i]) {
      const until = Math.min(i + 1 < this.S.length ? this.S[i + 1] : this.out, this.E[i] + 0.55);
      if (t > until + 0.25) return null;
      const at = this.C[i]; let n = 0; while (n < at.length && this.S[i] + at[n] <= t) n++;
      if (this.readPace && this.readPace.sheet === this.S && this.readPace.full === i) n = at.length;
      const first = i === 0 || this.S[i] - this.E[i - 1] > 0.8;
      return { i, L: this.LINES[i], n, a: Math.min(first ? clamp((t - this.S[i]) / 0.22, 0, 1) : 1, 1 - clamp((t - until) / 0.25, 0, 1)) };
    }
    return null;
  },

  // ---------------------------------------------------------------- moving about
  up(t, a, r = 0.3) { return smooth((t - a) / r); },
  ev(t, a, b, r1 = 0.25, r2 = r1) { return smooth((t - a) / r1) * (1 - smooth((t - b) / r2)); },
  // along a path of points from t0 at about v pixels a second, easing in and out: where, how far gone, how fast
  // (a path of more than two points is first rounded into a curve, so a walk never turns on a corner; the pace
  // picks up over 0.4 s, holds, and slows over the last 0.4 s)
  walk(t, t0, pts, v) {
    if (pts.length > 2) pts = this.smoothPath(pts);
    let D = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); D += d; }
    const ta = Math.min(0.4, D / v), T = D / v + ta, vm = D / Math.max(1e-6, T - ta), tt = clamp(t - t0, 0, T);
    // Remember actual footwork rendered on the previous frame, including
    // the lead-in to the first step. A new sheet starts with a fresh pace.
    if (this.readPace && this.readPace.sheet === this.S && t >= t0 - 0.25 && t < t0 + T) this.readPace.walkAt = t;
    const gone = tt < ta ? vm * tt * tt / (2 * ta) : tt < T - ta ? vm * (ta / 2 + tt - ta) : D - vm * (T - tt) * (T - tt) / (2 * ta);
    const spd = t > t0 && tt < T ? vm * Math.min(1, tt / ta, (T - tt) / ta) : 0;
    let d = clamp(gone, 0, D), i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
    const a = pts[i], b = pts[i + 1], f = seg[i] ? clamp(d / seg[i], 0, 1) : 0;
    return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), gone: clamp(gone, 0, D), spd, on: clamp(spd / (v * 0.5), 0, 1), dx: b[0] - a[0], done: tt >= T };
  },
  // a path's corners rounded off (a Catmull-Rom curve through its points), kept once made
  smoothPath(pts) {
    if (pts._smooth) return pts._smooth;
    const out = [pts[0]], P = i => pts[clamp(i, 0, pts.length - 1)];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (let k = 1; k <= 8; k++) {
        const u = k / 8, u2 = u * u, u3 = u2 * u, c = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u2 + (-a + 3 * b - 3 * c2 + d) * u3);
        out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    return (pts._smooth = out);
  },
  // (the user: "make the walk more natural") his walk. He has only a run of his own, and a run slowed down reads
  // as slow motion, so a walk is posed here: each foot planted and carried back under him exactly as far as he goes
  // (it never slides), then lifted and swung through; his hips lowest when his feet are furthest apart. on: how
  // much he is walking (0 standing, as STAND). (2026-12-13) hips at 15.5, where his rig has them standing:
  // at 12, his fighting stance, he squatted through every scene.
  heroStride(gone, on) {
    const ph = gone / (2 * CS.STEP), A = CS.STEP / GC.ART_S / 2;
    const foot = q => { q = ((q % 1) + 1) % 1; return q < 0.5 ? [A * (1 - 4 * q), 0] : [A * (4 * (q - 0.5) - 1), 4 * Math.sin(Math.PI * (q - 0.5) * 2)]; };
    const L = foot(ph), R = foot(ph + 0.5), k = clamp(on, 0, 1);
    const h = 15.5 - 0.5 * k - 0.9 * k * (0.5 + 0.5 * Math.cos(4 * Math.PI * ph));
    return { ph, st: GC.stn(h, 0.6 * k, 1 + 2 * k, 0, [lerp(2, L[0], k), -3, L[1] * k], [lerp(-2, R[0], k), 3, R[1] * k]) };
  },
  // his walking pose, carrying the pot (far hand, swinging a little with his step) and the ladle (near hand, bobbing)
  heroWalkPose(w, flat) {
    const H = this.HERO, S = this.heroStride(w.gone, w.on), k = w.on;
    const p = flat(S.st, H.carry, H.potL, 0.06 + 0.06 * k), sw = Math.sin(TAU * S.ph);
    p.hLf += 2.5 * k * sw; p.hLu += 1 * k * Math.abs(sw); p.hRu += 1.2 * k * Math.cos(TAU * 2 * S.ph); p.hRf -= 1 * k * sw;
    return p;
  },
  // where each of them is now, and which way they face
  place(kind, t) {
    const T = this.T, P = (xy, dir, w) => Object.assign({ x: xy[0], y: xy[1], dir, gone: 0, on: 0 }, w || {});
    if (kind === 'healer') {
      if (t < T.walk2 - 0.5 || t < T.healUp + 0.5) { const w = this.walk(t, T.healIn, [CSP.healIn, CSP.healer], CS.VC); return P([w.x, w.y], -1, w); }
      const w = this.walk(t, T.healStep, [CSP.healer, CSP.healMeet], CS.VC * 0.6); return P([w.x, w.y], -1, w);
    }
    if (kind === 'duelist') {
      if (t < T.dWalk) return P(CSP.duelPractice, t < T.dTurn ? -1 : 1);
      const w = this.walk(t, T.dWalk, [CSP.duelPractice, CSP.duelSeat], CS.VC); return P([w.x, w.y], 1, w);
    }
    if (kind === 'archer') return P(CSP.archer, -1);
    if (kind === 'mage') return P(CSP.mage, -1);
    return null;
  },
  // a stride for the later members (they have none of their own): the feet pass, each lifting as it swings
  // through, the hips bobbing a pixel, leaning into it a little, the arms swinging against the legs
  castWalk(p, gone, on) {
    if (on <= 0.01) return p;
    const ph = gone / 3.3, s = Math.sin(ph), c = Math.cos(ph);
    p.ff = lerp(p.ff, 1.5 + 4.5 * s, on); p.fb = lerp(p.fb, -1.5 - 4.5 * s, on);
    p.ffy = on * Math.max(0, 2.4 * c); p.fby = on * Math.max(0, -2.4 * c);
    p.drop += on * (0.2 + 0.9 * Math.abs(c)); p.lean += on; p.tip += 3 * on;
    p.rHx -= 2 * on * s; p.lHx += 2 * on * s;
    return p;
  },
  // a hand of one of the later members taken to a place in the clearing (from their feet), the elbow where it
  // falls between: side 'r' the near hand, 'l' the far one; k how far there
  reach(p, side, k, C, wx, wy) {
    if (k <= 0.001) return;
    const L = Math.round(p.lean), D = Math.round(p.drop), lx = (wx - C.x) * C.dir, ly = wy - C.y;
    const sx = (side === 'r' ? -3 : 3) + 0.8 * L, sy = (side === 'r' ? -25 : -25.5) + D;
    const ex = (sx + lx) / 2 + 1, ey = (sy + ly) / 2 + 2.5;
    const H = side + 'H', El = side + 'E';
    p[H + 'x'] += (lx - 0.6 * L - p[H + 'x']) * k; p[H + 'y'] += (ly - D - p[H + 'y']) * k;
    p[El + 'x'] += (ex - 0.7 * L - p[El + 'x']) * k; p[El + 'y'] += (ey - D - p[El + 'y']) * k;
  },

  // ---------------------------------------------------------------- the acting
  pose(kind, t) {
    const S = this.S, E = this.E, T = this.T, up = this.up, ev = this.ev, at = (i, w) => this.at(i, w), C = this.P[kind];
    const breath = id => (Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1);

    if (kind === 'healer') {
      // she walks in with her staff and plants it; kneels while the mage asks her question; gets up after the
      // soup. Her staff hand slides up the staff as she goes down, so the staff and its lantern stay put.
      const sit = up(t, S[3] + 0.3, 1.1) - up(t, T.healUp, 0.9), mid = Math.sin(Math.PI * sit);
      const p = castPose(HEAL_POSES.idle);
      p.drop = 8 * sit + breath(4) * (sit > 0.5 ? 1 : 0); p.rHy = -16 - 8 * sit; p.rEy = -15 - 6 * sit; p.rEx = 3 + sit;
      p.lHy = -15 - 3 * sit; p.lEy = -19 - 3 * sit; p.lHx = 3 + 2 * sit;
      p.lean = 2 * mid; p.tip = 7 * mid; p.ff = 3 + sit; p.glow = 0.4;
      this.castWalk(p, C.gone, C.on);
      // "Sit.": the staff lifted and rapped on the ground, the lantern swinging after
      p.rHy -= 2.5 * ev(t, S[0] - 0.4, S[0] + 0.02, 0.3, 0.07);
      const q = t - S[0] - 0.05; if (q > 0) { p.pull = 0.9 * Math.exp(-q * 1.5) * Math.sin(q * 7); p.drop += q < 0.12 ? 1 : 0; }
      if (C.on > 0.05) p.pull = 0.35 * Math.sin(C.gone / 3.3) * C.on;                          // (the lantern swings as she walks)
      // "All of you.": her free hand swept across them; "You too.": levelled at the archer
      const all = ev(t, at(0, 'All') - 0.05, at(0, 'You too') - 0.05, 0.25, 0.2), you = ev(t, at(0, 'You too') - 0.05, E[0] - 0.1, 0.2, 0.4);
      p.lHx += 5 * all + 9 * you; p.lHy -= 3 * all + 5 * you; p.lEx += 2 * all + 4 * you; p.lEy -= 1 * you; p.lean += you; p.tip += 4 * you;
      // "Sit like you mean it.": she leans in over it, her hand on her hip; a nod when the archer drops
      const mean = ev(t, S[2] - 0.1, T.sitA + 0.5, 0.35, 0.4);
      p.lean += 2 * mean; p.tip += 8 * mean + 8 * ev(t, T.sitA + 0.55, T.sitA + 0.8, 0.14, 0.3); p.lHx -= 4 * mean; p.lEx -= 5 * mean; p.lHy += 2 * mean;
      // her plans: the lantern brighter, her free hand counting the three days off
      const cook = ev(t, S[8], E[8], 0.5, 0.6), three = ev(t, at(8, 'Three') - 0.1, at(8, 'Nobody') + 0.3, 0.2, 0.3);
      p.glow += 0.45 * cook; p.tip -= 4 * cook;
      p.lHx += 3 * three; p.lHy -= 8 * three + 1.5 * three * Math.abs(Math.sin((t - at(8, 'Three')) * 9)); p.lEy -= 2 * three;
      // "Give me the spoon.": her hand out flat, held there while he walks all the way over; she takes it and
      // tips it down at the pot (held low: raised, it sat on her lantern and was lost in its glow)
      const give = up(t, S[15] + 0.2, 0.4), took = up(t, T.give + 0.1, 0.35), look = up(t, T.give + 0.5, 0.5);
      p.lHx += 8 * give * (1 - took); p.lHy -= 3 * give * (1 - took); p.lEx += 3 * give * (1 - took); p.lean += 1.2 * give * (1 - look);
      p.tip += 3 * give - 8 * look; p.lHx += 3 * look; p.lHy += 1 * look;
      if (took > 0) this.reach(p, 'l', took, C, C.x - 8, C.y - 32 + 4 * (1 - look));
      return p;
    }

    if (kind === 'archer') {
      // on her heels, the bow upright in her far hand like a staff, her near hand on her knee
      const SQUAT = castPose({ drop: 8, ff: 3, fb: -2, lean: 1, lEx: 5, lEy: -24, lHx: 8, lHy: -23, wa: 0, pull: 0, wk: 0, rEx: -2, rEy: -22, rHx: 5, rHy: -18, glow: 0 });
      // down on the ground, knees up, the bow leant on her shoulder
      const SITG = castPose({ drop: 11, ff: 11, fb: 7, lean: -1, lEx: 3, lEy: -25, lHx: 6, lHy: -26, wa: -6, pull: 0, wk: 0, rEx: -3, rEy: -23, rHx: 5, rHy: -21, glow: 0 });
      const a = T.sitA, k = smooth((t - a) / 0.42);
      const p = poseMix(SQUAT, SITG, k);
      p.drop += breath(1) + 1.3 * ev(t, a + 0.36, a + 0.44, 0.08, 0.32);            // (she lands, and settles)
      p.lean -= 1.2 * ev(t, a - 0.45, a + 0.1, 0.3, 0.2); p.tip -= 6 * ev(t, a - 0.5, a + 0.05, 0.3, 0.2);      // (a look at the sky first)
      // "You too.": her head comes up; she holds the healer's eye through "I am sitting."
      p.tip -= 6 * ev(t, at(0, 'You too') + 0.1, E[1] + 0.1, 0.2, 0.3);
      // "Sleep.": into the fire. "...Go home.": she leans back on it
      p.tip += 5 * ev(t, S[4] - 0.1, E[4], 0.25, 0.4);
      const more = ev(t, S[6], E[6] + 0.3, 0.6, 0.5); p.lean -= 1.6 * more; p.tip -= 5 * more; p.rHx -= 2 * more; p.rHy += 1 * more;
      // she runs a thumb down the bowstring while the others talk
      const str = ev(t, S[8] + 0.4, S[8] + 2.6, 0.4, 0.4);
      p.rHx += 2 * str; p.rHy -= 4 * str + 3 * str * Math.sin((t - S[8]) * 2.6); p.rEy -= 2 * str;
      // the soup: she watches the duelist taste his; when the hero comes round she takes up her cup and holds
      // it out under the ladle, then drinks, and lowers it with her answer
      const watch = ev(t, T.arr1 + 1.6, T.arr2 - 0.3, 0.5, 0.3); p.lean += 1.6 * watch; p.tip -= 3 * watch;
      this.cupHand(p, 'r', C, CSP.archCup, T.arr2, S[13], 'archer');
      return p;
    }

    if (kind === 'duelist') {
      const STAND = castPose(DUEL_POSES.idle); STAND.wk = 0; STAND.lHx = -4; STAND.lHy = -14;
      // practising: on guard at nothing, the point turning in small circles
      const FENCE = castPose(DUEL_POSES.ready); FENCE.wk = 0; FENCE.lHx = -6; FENCE.lHy = -15; FENCE.lEx = -5; FENCE.lEy = -19;
      const SALUTE = castPose(DUEL_POSES.salute); SALUTE.wk = 0;
      const BOW = castPose(DUEL_POSES.bow); BOW.wa -= 360;          // (the blade goes over and behind him, never out at the others)
      // sitting on the grass: one leg out, one knee up with his far hand on it, the rapier laid flat on the ground
      // behind him under his near hand
      const SIT = castPose({ drop: 11, ff: 9, fb: 4, lean: -1, rEx: -5, rEy: -18, rHx: -3, rHy: -12.5, wa: -182, lEx: 2, lEy: -20, lHx: 4, lHy: -20, wk: 0 });
      // told to sit: he turns to her, the blade comes up in a salute, he walks over (the point low), gives her his
      // half bow and folds down out of it
      const fence = 1 - up(t, T.dTurn - 0.1, 0.2), sal = ev(t, T.dSal, T.dWalk, 0.25, 0.3), bow = ev(t, T.dBow, T.dSit + 0.1, 0.35, 0.4), sit = smooth((t - T.dSit) / 0.85);
      let p = poseMix(STAND, FENCE, fence);
      p.wa += 4 * fence * Math.sin(t * 3.3); p.rHy -= 1.2 * fence * Math.sin(t * 3.3 + 1.2); p.rHx += 1.2 * fence * Math.cos(t * 3.3);
      // (now and then a short step in and back, the whole body going with it)
      const stp = fence * Math.max(0, Math.sin(t * 2.1 - 0.6)) ** 6; p.ff += 3 * stp; p.lean += 2 * stp; p.rHx += 3 * stp; p.drop += 1 * stp;
      p = poseMix(p, SALUTE, sal);
      this.castWalk(p, C.gone, C.on);
      p.wa = lerp(p.wa, -128, C.on); p.rHy -= 3 * C.on; p.rEy -= 1 * C.on;          // (walking over, the blade carried up on his shoulder)
      p = poseMix(p, BOW, bow);
      p = poseMix(p, SIT, sit);
      const fold = Math.sin(Math.PI * sit);
      p.lean += 2.2 * fold; p.tip += 6 * fold;
      p.drop += 1.2 * ev(t, T.dSit + 0.78, T.dSit + 0.86, 0.08, 0.3) + (sit >= 1 ? breath(2) : 0);
      // his plan: his free hand opened out at a crowd that isn't there, looking up at it; then the hand
      // snaps shut on "eat"
      const show = ev(t, S[7] + 0.15, at(7, 'eat') - 0.05, 0.45, 0.14), eat = ev(t, at(7, 'eat') - 0.05, E[7] - 0.3, 0.1, 0.5);
      p.lHx += 7 * show + 5 * eat; p.lHy -= 4 * show - 2 * eat; p.lEx += 3 * show + 2 * eat; p.lEy -= 1 * show; p.tip -= 7 * show; p.lean += 1 * show + 1.5 * eat;
      // the soup: his cup held up under the ladle, then to his mouth; "Huh.": his head back from it; "It's very
      // bad.": the cup raised an inch to the cook
      const huh = ev(t, S[12] - 0.1, E[12], 0.2, 0.4); p.tip -= 7 * huh; p.lean -= 1 * huh;
      this.cupHand(p, 'l', C, CSP.duelCup, T.arr1, S[12], 'duelist');
      const toast = ev(t, at(14, 'I think') - 0.05, E[14] - 0.2, 0.25, 0.4);
      if (toast > 0) { this.reach(p, 'l', toast, C, C.x + 9, C.y - 25); p.tip += 4 * toast; }
      return p;
    }

    if (kind === 'mage') {
      // on her log with the grimoire open on her lap, as at every camp (js/camp.js)
      const p = Object.assign({}, MAGE_BASE, { sit: 1, rEx: -3, rEy: -13, rHx: 2, rHy: -12, lEx: 5, lEy: -15, lHx: 9, lHy: -15,
        bx: 6, by: -14, bo: 1, br: -30, bf: 0, drop: 0, lean: 1, tip: 10, look: 0, glow: 0.32 + 0.06 * Math.sin(t * 1.7), palm: 0, sb: 0 });
      p.drop += breath(3);
      if (t > 1.3 && t < 2.0) p.bf = (t - 1.3) / 0.7;                              // a page turned
      // looking up from the book (her head lifts and turns to them): asking, listening, waiting on him, then
      // watching the soup go round
      const lookUp = Math.max(ev(t, S[3] - 0.35, E[6] + 0.3, 0.3, 0.5), ev(t, S[7] + 0.5, E[8] - 0.4, 0.4, 0.5), ev(t, at(9, 'Obviously') - 0.05, this.out + 3, 0.2, 0.3));
      p.tip = 10 - 12 * lookUp; p.look = lookUp > 0.5 ? 1 : 0;
      // "Okay, so, question.": a finger up; "What does everyone do after?": her hand opened out to them
      const q1 = ev(t, at(3, 'question') - 0.15, at(3, 'What') - 0.1, 0.22, 0.25), q2 = ev(t, at(3, 'What') - 0.1, E[3] - 0.1, 0.3, 0.5);
      p.lHx += -1 * q1 + 5 * q2; p.lHy -= 11 * q1 + 6 * q2; p.lEy -= 3 * q1 + 2 * q2; p.lEx += 1 * q2; p.lean += 1 * q2; p.tip -= 3 * q1;
      // "After that.": she leans right in at the archer
      const after = ev(t, S[5] - 0.1, E[5] + 0.2, 0.2, 0.5); p.lean += 2 * after; p.tip -= 3 * after;
      // "I finish the book.": two pats on the page, looking down at it; "Obviously." chin up;
      // "What about you?": leaning to the hero across the fire, and she stays like that, waiting
      const pat = ev(t, at(9, 'book') - 0.3, at(9, 'Obviously') - 0.1, 0.15, 0.2);
      p.lHx -= 2 * pat; p.lHy += 1 * pat + 1.6 * pat * Math.abs(Math.sin((t - at(9, 'book')) * 11)); p.glow += 0.3 * pat;
      p.tip -= 5 * ev(t, at(9, 'Obviously'), at(9, 'What') - 0.1, 0.15, 0.25);
      const ask = ev(t, at(9, 'What') - 0.05, S[11] + 0.6, 0.3, 0.8); p.lean += 2 * ask;
      // the soup is bad: she laughs behind her hand
      const laugh = ev(t, S[13] + 0.35, E[14] - 0.3, 0.2, 0.5);
      p.lHx += -4 * laugh; p.lHy -= 11 * laugh; p.lEy -= 2 * laugh; p.tip += 3 * laugh;
      p.drop += laugh > 0.3 && Math.floor(t * 7) % 2 ? 1 : 0;
      return p;
    }
    return null;
  },

  // A cup in a later member's hand while the soup comes round: on the ground by them until the hero is on his way
  // to them; picked up, held up under the ladle while he pours, brought to the mouth, then held low with the
  // answer. arr: when he gets to them; said: when their line starts.
  cupHand(p, side, C, ground, arr, said, who) {
    const t = this.t, up = this.up, ev = this.ev, cup = this.cups[who];
    const pick = ev(t, arr - 0.9, arr + 0.15, 0.4, 0.35), hold = ev(t, arr + 0.15, arr + 1.65, 0.35, 0.3), sip = ev(t, arr + 1.75, said - 0.15, 0.4, 0.4), low = up(t, said - 0.2, 0.45);
    let x = ground[0], y = ground[1], held = pick > 0.5 || t > arr;
    if (pick > 0) this.reach(p, side, pick, C, ground[0], ground[1] - 1);
    const B = this.bowl;
    if (hold > 0 && B) this.reach(p, side, hold, C, B.x, B.y + 3);
    if (sip > 0) { this.reach(p, side, sip, C, C.x + C.dir * 5, C.y - 20); p.tip -= 4 * sip; }
    if (low > 0) this.reach(p, side, low, C, C.x + C.dir * 9, C.y - 12);
    cup.held = held; cup.side = side;
  },

  // ---------------------------------------------------------------- the hero
  // his hands in the rig's own measure (forward, to his side, up)
  HERO: {
    stir: { f: 40, s: 3, u: 62 }, up: { f: 40, s: 1, u: 92 }, knee: { f: 11, s: -2, u: 62 },
    // standing: the pot hanging from his far hand, the ladle in his near one at his chest
    potL: { f: 3, s: -9, u: 60 }, carry: { f: 10, s: 7, u: 86 },
    dip: { f: 9, s: -4, u: 92 }, pour: { f: 28, s: 4, u: 116 }, offer: { f: 30, s: 3, u: 104 }, side: { f: 2, s: 8, u: 70 },
  },
  // is he on his log now (his coat's tails gathered in over it; the talk mark lower). A scene built on this one
  // (js/campnight.js) has him sit down again.
  seated(t) { return t < this.T.stand + 0.4; },
  // where he is, which way he faces (radians: 0 east, PI west, through PI/2 toward the camera), his pose, and the
  // ladle's angle from his hand (degrees, 0 straight ahead of him, 90 down)
  heroAt(t) {
    const S = this.S, T = this.T, up = this.up, ev = this.ev, at = (i, w) => this.at(i, w), H = this.HERO, { pz, stn } = GC;
    const o = { walking: false, x: CSP.heroSeat[0], y: CSP.heroSeat[1], ang: Math.PI / 4, lad: 44, pot: 0, ladle: 'hero', glance: false };
    const SEAT = stn(7, -1, 0.8, 0, [7, -3], [8, 3]), STAND = stn(12, 0, 1, 0, [2, -3], [-2, 3]);
    const flat = (st, hR, hL, lean, face = 1) => gcFlat(pz({ st, crouch: st ? 0 : 2, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face, lunge: st ? 0 : 1 });
    if (t < T.stand) {
      // on his log over the pot: stirring until she asks him; for his silence one more slow turn of the pot;
      // "Soup's ready.": the ladle lifted out and held up
      const stop = at(9, 'What') + 0.5, again = ev(t, S[10] + 0.45, S[11] - 0.75, 0.5, 0.4), stir = 1 - up(t, stop, 0.5) + again;
      const w = t < stop + 0.5 ? t * TAU / 1.9 : (t - S[10] - 0.45) * TAU / 2.3, lift = up(t, S[11] - 0.6, 0.6);
      const p = poseMix(flat(SEAT, H.stir, H.knee, 0.26), flat(SEAT, H.up, H.knee, 0.2), lift);
      // (his arm is short: the hand makes a small round and the ladle's bowl a bigger one in the pot, his
      // shoulders going with it a little)
      p.hRs += 5 * stir * Math.sin(w); p.hRu += 3.5 * stir * Math.cos(w);
      p.leanF += 0.02 * stir * Math.cos(w); p.twist += 0.05 * stir * Math.sin(w);
      const br = Math.sin(t * TAU / 3.4); p.stt += br * 0.3; p.hLu += br * 0.8;
      o.p = p; o.lad = lerp(44 + 13 * stir * Math.sin(w), -48, lift);
      o.glance = t > stop + 0.25 && t < S[10] + 0.35;
      return o;
    }
    // up off the log, leaning into it, the pot coming up in his far hand; he turns to the duelist
    const k = smooth((t - T.stand) / 0.85);
    if (t < T.walk1) {
      let p = poseMix(flat(SEAT, H.up, H.knee, 0.2), flat(STAND, H.carry, H.potL, 0.06), k);
      p.leanF += 0.3 * Math.sin(Math.PI * k);
      o.x = lerp(CSP.heroSeat[0], CSP.heroUp[0], k); o.y = lerp(CSP.heroSeat[1], CSP.heroUp[1], k);
      o.pot = smooth((k - 0.45) / 0.5);
      o.ang = lerp(Math.PI / 4, Math.PI, up(t, T.stand + 0.75, 0.45));
      o.lad = lerp(-48, 70, k);
      // ladled into the duelist's cup: dipped in the pot, lifted out over the cup, tipped, back
      const a = T.arr1, dip = ev(t, a + 0.1, a + 0.6, 0.3, 0.25), pour = ev(t, a + 0.6, a + 1.55, 0.35, 0.4);
      p = poseMix(p, flat(STAND, H.dip, H.potL, 0.1), dip); p = poseMix(p, flat(STAND, H.pour, H.potL, 0.12), pour);
      o.lad += 25 * dip - 30 * pour + 45 * ev(t, a + 1.0, a + 1.45, 0.15, 0.2);
      o.pour = ev(t, a + 1.05, a + 1.45, 0.08, 0.1);
      o.p = p; return o;
    }
    o.pot = 1;
    // round the front of the fire to the archer (turning from the duelist through the camera), pour, and on to
    // the healer, who is holding her hand out for the spoon
    const w1 = this.walk(t, T.walk1, CSP.heroToArcher, CS.V), w2 = this.walk(t, T.walk2, CSP.heroToHealer, CS.V);
    const w = t < T.walk2 ? w1 : w2;
    o.x = w.x; o.y = w.y; o.walking = w.spd > 1; o.spd = w.spd;
    o.ang = lerp(Math.PI, 0, up(t, T.walk1 - 0.15, 0.35));
    let p = this.heroWalkPose(w, flat);
    o.lad = 70;
    const a = T.arr2, dip = ev(t, a + 0.1, a + 0.6, 0.3, 0.25), pour = ev(t, a + 0.6, a + 1.55, 0.35, 0.4);
    if (!o.walking) { p = poseMix(p, flat(STAND, H.dip, H.potL, 0.1), dip); p = poseMix(p, flat(STAND, H.pour, H.potL, 0.12), pour); }
    o.lad += 25 * dip - 30 * pour + 45 * ev(t, a + 1.0, a + 1.45, 0.15, 0.2);
    o.pour = ev(t, a + 1.05, a + 1.45, 0.08, 0.1);
    // the ladle held out to her, handle first; let go; his hand goes down
    const offer = ev(t, T.give - 0.45, T.give + 0.35, 0.35, 0.4);
    if (!o.walking && t > T.walk2) { p = poseMix(p, flat(STAND, H.offer, H.potL, 0.12), offer); p = poseMix(p, flat(STAND, H.side, H.potL, 0.04), up(t, T.give + 0.35, 0.4)); }
    o.lad -= 60 * offer;
    if (t > T.give) o.ladle = 'healer';
    o.p = p; return o;
  },

  // his sprite now, on a Gravecaller rig of his own stepped 60 times a second (so his feet are planted as he
  // walks), drawn again only when its frame changes
  heroSprite(t) {
    const S = this.seats.hero = this.seats.hero || { st: {}, mem: {} };
    let r = S.rig;
    const toRig = h => ({ x: h.x / GC.ART_S, y: h.y / (GC.ART_S * GC.TILT) });
    if (!r || t < S.t - 1e-6 || t - S.t > 0.5) {
      const h = this.heroAt(t), q = toRig(h);
      r = S.rig = new GC.Biped(q.x, q.y, h.ang); r.snap = true; r.t = gcPose(h.p); r.update(1 / 60); r.snap = false;
      S.t = t; S.mem = {};
    }
    const steps = Math.min(30, Math.floor((t - S.t) * 60 + 1e-6));
    for (let i = 1; i <= steps; i++) {
      const u = S.t + i / 60, h = this.heroAt(u), h0 = this.heroAt(u - 1 / 60), q = toRig(h), q0 = toRig(h0);
      r.x = q.x; r.y = q.y; r.vx = (q.x - q0.x) * 60; r.vy = (q.y - q0.y) * 60; r.thU = r.thL = h.ang; r.t = gcPose(this.listeningHero(h, u));
      r.update(1 / 60);
    }
    S.t += steps / 60;
    const h = this.heroAt(t);
    this.P.hero = { x: h.x, y: h.y, dir: Math.cos(h.ang) >= -0.01 ? 1 : -1, h };
    const tick = Math.floor(t * 30);
    if (S.tick !== tick || !S.f) {
      S.tick = tick;
      const f = gcFrameInfo(h.p, r.J, t, false, S.mem);
      f.sheathed = 'down';
      if (r.gaitOn) { f.stance = 'run'; f.gait = Math.floor(r.phase * 8) % 8; }          // (he walks on a posed stride now: heroStride)
      if (h.glance) f.dH = (f.dB + 7) % 8;
      S.f = f; S.J = r.J;
    }
    const f = S.f, held = h.ladle === 'hero', key = [S.tick, f.dB, f.dH, held ? Math.round(h.lad / 4) : 'n'].join();
    if (key !== S.key) {
      S.key = key;
      // seated, his coat's tails gathered in over the log, as at every camp
      const J = Object.assign({}, S.J);
      if (this.seated(t)) for (const nm of ['tailL', 'tailR']) if (J[nm]) { const a0 = J[nm][0]; J[nm] = J[nm].map(q => { const o = {}; for (const k in q) o[k] = typeof q[k] === 'number' ? a0[k] + (q[k] - a0[k]) * 0.4 : q[k]; return o; }); }
      const fw = this.P.hero.dir;
      GC.hunterFrame(S.st, J, CAMP_HERO_PAL(), f, { rim: '#ffd6a8', post: (st, hands) => {
        if (!hands) return;
        S.hands = hands;
        if (held) csLadlePr(hands.R, fw > 0 ? h.lad : 180 - h.lad);
      } });
    }
    // where the ladle's bowl is in the clearing (for a cup to come under it)
    const hd = S.hands;
    if (hd && held) { const a = (this.P.hero.dir > 0 ? h.lad : 180 - h.lad) * D2R, k = CS.LADLE + 1; this.bowl = { x: h.x + hd.R.x + Math.cos(a) * k, y: h.y + hd.R.y + Math.sin(a) * k }; }
    return S.st;
  },

  // Let just the person about to reply look up while the previous
  // speaker finishes. Longer silences have their own blocking.
  listening(kind, t) {
    for (let i = 1; i < this.S.length; i++) {
      const end = this.E[i - 1], start = this.S[i];
      if (t < end - 0.6) break;
      if (t > start + 0.45 || start - end > 1.6 || this.LINES[i].who !== kind) continue;
      const other = this.LINES[i - 1].who;
      if (!other || other === kind || !this.kinds?.includes(other)) continue;
      return this.ev(t, end - 0.55, start, 0.5, 0.45);
    }
    return 0;
  },
  listeningPose(kind, t, p) {
    if (!['mage', 'archer', 'duelist', 'healer'].includes(kind) || this.P[kind]?.on > 0) return p;
    p = this.friendPose(p, this.listenersAt(t).find(b => b.who === kind));
    if (!this.kinds) return p;
    const up = this.listening(kind, t);
    if (!up || !Number.isFinite(p.tip)) return p;
    // Some actors are using a shared idle pose. Never change the original.
    const pose = { ...p, tip: p.tip - (kind === 'mage' ? 5 : 3) * up };
    if (Number.isFinite(p.lean)) pose.lean += (kind === 'duelist' ? 2 : 1) * up;
    return pose;
  },

  // ---------------------------------------------------------------- the others' sprites
  sprite(kind, t) {
    if (kind === 'hero') return this.heroSprite(t);
    const S = this.seats[kind] = this.seats[kind] || { v: { x: 0, y: 0, lift: 0, art: ART[kind] }, st: {}, m: {} };
    const A = S.v.art, C = this.P[kind];
    S.v.x = C.x; S.v.y = C.y;          // (so the cloth trails behind a walk)
    const p = this.listeningPose(kind, t, this.pose(kind, t)), cloth = View.clothOf(S.v, p, t);
    S.p = p;
    const key = Object.values(p).map(n => Math.round(n * 4)).join() + (cloth ? '|' + cloth.key : '');
    if (key !== S.key) { A.draw(p, S.st, { cloth }); S.key = key; S.flip = null; }
    if (C.dir < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); return S.m; }
    return S.st;
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const S = this.S, T = this.T;
    // drifting in as it opens; toward the hero and his pot for his silence; back out as he gets up; a little to
    // the right as he takes the spoon over
    const open = smooth(t / 4.5), him = this.ev(t, this.at(9, 'What') + 0.2, T.stand + 0.4, 2.2, 1.6), end = this.up(t, T.walk2 - 0.4, 2.4);
    const z = lerp(2.28, CS.zoom, open) + 0.42 * him;
    // Frame the first sip clear of Simon's portrait, then follow the ladle.
    const sip = this.ev(t, T.arr1 - 0.7, T.walk1, 1.8, T.walk1D);
    return { x: CS.at.x + (300 - CS.at.x) * him * 0.8 - 18 * sip + 24 * end, y: CS.at.y + 6 * him + 6 * end, z };
  },
  // For a long pan with very little time between marks, borrow part of
  // the adjacent holds. Keep deliberate cuts and the scene clock intact.
  easePans(keys) {
    for (let i = 1; i < keys.length; i++) {
      const [start, a] = keys[i - 1], [end, b] = keys[i], span = end - start;
      if (span < 0.04 || span >= 2.1) continue;
      const travel = Math.hypot(b.x - a.x, b.y - a.y) * (a.z + b.z) / 2 + 220 * Math.abs(Math.log(b.z / a.z));
      const extra = Math.min(2.1, travel / 225) - span;
      if (extra <= 0) continue;
      const before = i > 1 ? Math.max(0, start - keys[i - 2][0] - 0.1) * 0.4 : 0;
      const after = i + 1 < keys.length ? Math.max(0, keys[i + 1][0] - end - 0.1) * 0.4 : 0;
      const left = Math.min(before, Math.max(extra / 2, extra - after));
      keys[i - 1] = [start - left, a];
      keys[i] = [end + Math.min(after, extra - left), b];
    }
  },
  // a place in the clearing, in the interface's own pixels (for what is drawn over the scene)
  toUI(x, y) { return { x: ((x * APX - VW / 2) * Cam.zoom + VW / 2 + Cam.ox) / APX, y: ((y * APX - VH / 2) * Cam.zoom + VH / 2 + Cam.oy) / APX }; },

  // ---------------------------------------------------------------- one frame
  draw(ctx, t) {
    if (!this.S) this.plan();
    const c = this.camera(t), f0 = Lens.focus, SX = 640, SY = 324;
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Lens.focus = 470;
    const g = Lens.begin(); this.render(g, t); Lens.end(ctx, { tilt: 0.5 });
    Lens.focus = f0;
    uiBegin(); this.drawUI(t); uiEnd(ctx);
  },

  render(g, t) {
    if (!Camp.bg) Camp.build();
    this.t = t;
    if (!this.cups || t < (this.cupT || 0)) this.cups = { duelist: { full: false }, archer: { full: false } };
    this.cupT = t;
    const F = CAMP.fire, I = Camp.flick(t), L = CAMP.lantern;
    g.drawImage(Camp.bg, -CAMP.M, -CAMP.M);
    Camp.light(g, t, I);
    // the hero first (the others reach for where his ladle is), then the rest where they are now
    const order = ['hero', 'duelist', 'archer', 'mage', 'healer'], sp = {};
    for (const k of order) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    const H = this.P.hero.h;
    // a cup is full once the ladle has been tipped over it
    if (H.pour > 0.5) { if (t < this.T.walk1) this.cups.duelist.full = true; else this.cups.archer.full = true; }
    const sit = order.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    for (const s of sit) {
      const dx = s.at.x - F.x, sway = 1 + 0.07 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
      sprShadow(g, s.st, s.at.x, s.at.y, Math.sign(dx || 1) * 0.95 * sway, 0.16, 0.5);
    }
    Lens.chunky(q => { Camp.drawStars(q, t); Camp.drawLantern(q, t); Camp.drawCandle(q, t); this.drawGround(q, t, I); });
    // whoever is behind the fire is drawn before it, so its flames stand in front of them
    const drawOne = s => {
      const hand = s.k === 'hero' ? this.seats.hero.hands : null, nearL = hand && hand.nearL;
      if (s.k === 'hero' && H.pot > 0 && !nearL) Lens.chunky(q => this.drawCarried(q, t, I));
      campSprite(g, s.st, s.at.x, s.at.y, I);
      if (s.k === 'hero' && H.pot > 0 && nearL) Lens.chunky(q => this.drawCarried(q, t, I));
      if (s.k === 'duelist' || s.k === 'archer') Lens.chunky(q => this.drawHeld(q, s.k, t));
    };
    const behind = s => s.at.y < F.y - 4 && Math.abs(s.at.x - F.x) < 14;
    sit.filter(behind).forEach(drawOne);
    Lens.chunky(q => Camp.drawFire(q, t, I));
    sit.filter(s => !behind(s)).forEach(drawOne);
    Lens.chunky(q => this.drawPour(q, t));
    Lens.chunky(q => this.drawHeld(q, 'healer', t));                 // (the spoon she holds up, in front of him)
    this.drawReaction(this.stageReaction(t, sit));
    // fireflies, as at every camp
    const flies = [];
    for (let i = 0; i < 12; i++) {
      const cx = [214, 230, 434, 420, 200, 446, 250, 400, 380, 270, 226, 440][i], cy = [200, 222, 204, 226, 230, 236, 206, 210, 196, 200, 250, 254][i];
      const x = cx + Math.sin(t * (0.21 + 0.03 * i) + i * 2.1) * 14 + Math.sin(t * 0.53 + i) * 4, y = cy + Math.sin(t * (0.17 + 0.02 * i) + i) * 7;
      const lit = Math.max(0, Math.sin(t * (0.9 + 0.13 * i) + i * 1.7));
      if (lit > 0.15) flies.push({ x: Math.round(x), y: Math.round(y), a: lit });
    }
    Lens.chunky(q => { for (const f of flies) { q.fillStyle = f.a > 0.6 ? '#f4ffb0' : '#b8d070'; q.fillRect(f.x, f.y, 1, 1); } });
    // soft glow for the lens's bloom: the fire, the tent's lantern, the healer's lantern, the mage's book
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    const blob = (x, y, r, col, a) => { g.globalAlpha = a; g.drawImage(Light.grad(col), x - r, y - r, r * 2, r * 2); };
    blob(F.x, F.y - 12, 42, [255, 140, 60], 0.32 * I); blob(F.x, F.y - 6, 14, [255, 210, 140], 0.32 * I);
    blob(L.x, L.y + 2, 12, [255, 200, 120], 0.35); blob(L.x, L.y + 2, 4, [255, 230, 180], 0.3);
    blob(CAMP.candle.x, CAMP.candle.y - 3, 6, [255, 200, 120], 0.3);
    blob(CSP.mage[0] - 6, CSP.mage[1] - 10, 8, [160, 200, 255], 0.07 + 0.03 * Math.sin(t * 1.7));
    const hs = this.seats.healer, hp = hs && hs.p, HC = this.P.healer;
    if (hp) {
      const lamp = healRig(hp).lamp, hx = HC.x - lamp.x, hy = HC.y + lamp.y;
      // (her lantern is a light of its own: a pool on the ground round her as she walks in out of the dark)
      blob(hx, hy, 16, [255, 200, 120], 0.16 + 0.3 * clamp(hp.glow, 0, 1)); blob(hx, hy, 5, [255, 236, 190], 0.3);
      blob(HC.x, HC.y, 22, [255, 190, 110], 0.1);
    }
    blob(408, 128, 20, [150, 160, 220], 0.12);
    for (const f of flies) blob(f.x, f.y, 5, [200, 255, 120], 0.22 * f.a);
    g.restore();
    // grass close to the camera, dark against the light
    Lens.chunky(q => {
      for (let k = 0; k < 110; k++) {
        const x = Math.round(150 + hash2(k, 1, 31) * 340), base = 300, h = 8 + Math.round(hash2(k, 2, 31) * 14), lean = (hash2(k, 3, 31) - 0.5) * 0.8 + 0.12 * Math.sin(t * 0.8 + k);
        q.fillStyle = hash2(k, 4, 31) < 0.5 ? '#0a0e10' : '#10161a';
        for (let j = 0; j < h; j++) q.fillRect(Math.round(x + lean * j), base - j, j < h - 3 ? 2 : 1, 1);
      }
    });
  },

  // on the ground: the coals the pot sits on (still glowing after he lifts it), the pot while it is there, and the
  // two cups until they are picked up
  drawGround(q, t, I) {
    const [x, y] = CSP.pot, fk = Math.floor(t * 4), H = this.P.hero.h;
    for (let i = -7; i <= 7; i++) for (let j = 0; j <= 1; j++) {
      if (Math.abs(i) > 7 - j * 2) continue;
      const h = hash2(i, j + fk * 3, 63);
      q.fillStyle = h < 0.14 ? '#ffb040' : h < 0.45 ? '#d8401c' : h < 0.8 ? '#8a1c16' : '#3a0c10'; q.fillRect(x + i, y + j, 1, 1);
    }
    if (H.pot <= 0) csPot(q, x, y, t, I);
    if (!this.cups.duelist.held) csCup(q, CSP.duelCup[0], CSP.duelCup[1] - 2, false);
    if (!this.cups.archer.held) csCup(q, CSP.archCup[0], CSP.archCup[1] - 2, false);
  },
  // the pot in his hand: hanging from its handle, steaming; while he lifts it, on its way up from the coals
  drawCarried(q, t, I) {
    const S = this.seats.hero, H = this.P.hero.h; if (!S.hands) return;
    const hx = H.x + S.hands.L.x, hy = H.y + S.hands.L.y, k = H.pot;
    const x = Math.round(lerp(CSP.pot[0], hx, k)), y = Math.round(lerp(CSP.pot[1], hy + 9, k));
    csPot(q, x, y, t, I, true);
    if (k > 0.3) { q.fillStyle = '#2a2428'; for (let i = 1; i < 6; i++) { q.fillRect(Math.round(lerp(x - 4, hx, i / 6)), Math.round(lerp(y - 7, hy, i / 6)), 1, 1); q.fillRect(Math.round(lerp(x + 4, hx, i / 6)), Math.round(lerp(y - 7, hy, i / 6)), 1, 1); } }
  },
  // what the others hold: a cup, or (the healer, at the end) the ladle
  drawHeld(q, kind, t) {
    const S = this.seats[kind], C = this.P[kind]; if (!S || !S.p) return;
    const put = (x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
    if (kind === 'healer') {
      if (this.P.hero.h.ladle !== 'healer') return;
      const h = healRig(S.p).handL, x = C.x + C.dir * h.x, y = C.y + h.y, look = this.up(t, this.T.give + 0.5, 0.5);
      csLadle(put, { x, y }, (25 - 45 * (1 - look)) * D2R * (C.dir < 0 ? -1 : 1) + (C.dir < 0 ? Math.PI : 0), ['#6a5040', '#c8985a', '#7a747e', '#ffe6b8'], false);
      return;
    }
    const cup = this.cups[kind]; if (!cup || !cup.held) return;
    const G = kind === 'duelist' ? duelRig(S.p) : archRig(S.p), h = cup.side === 'l' ? G.handL : G.hand;
    csCup(q, C.x + C.dir * h.x, C.y + h.y - 1, cup.full);
  },
  // soup running off the ladle's lip into the cup under it
  drawPour(q, t) {
    const H = this.P.hero.h, B = this.bowl; if (!B || !(H.pour > 0.3)) return;
    for (let k = 0; k < 3; k++) {
      const ph = (t * 5 + k / 3) % 1;
      q.fillStyle = ph < 0.5 ? '#c8904a' : '#9a6a30'; q.fillRect(Math.round(B.x), Math.round(B.y + 1 + ph * 3), 1, 1);
    }
  },

  // ---------------------------------------------------------------- over the scene: bars, the line, the fades
  drawUI(t) {
    const g = UI.g, BAR = CS.BAR;
    uiBox(0, 0, AW, BAR, '#05040a'); uiBox(0, AH - BAR, AW, BAR, '#05040a');
    uiBox(0, BAR, AW, 1, '#2a1416'); uiBox(0, AH - BAR - 1, AW, 1, '#2a1416');
    const N = this.lineAt(t);
    if (N) {
      const L = N.L, C = this.P[L.who], right = C.x > CAMP.fire.x, top = AH - BAR - 74, face = TalkFaces.has(L.who);
      g.save(); g.globalAlpha = N.a;
      if (face) uiTalkBust(L.who, L.mood, right, top, { n: N.n, text: L.text });          // (2026-12-11: the cut-out stands on the box)
      uiSlab(24, top, AW - 48, 66, { lean: 12 });
      // the face on the side of the fire they are on, looking in
      const x = 56, w = AW - 56 - 64;
      uiText(this.NAMES[L.who], x, top + 14, { color: HY.hot[2], track: 1 });
      const rows = uiWrapLines(L.text, w, { color: HY.cream });
      let left = N.n;
      rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + 30 + i * 12, { color: HY.cream, edge: 'line' }); left -= r.length + 1; });
      g.restore();
      // a small ember mark over whoever is talking
      const who = this.seats[L.who];
      if (who && N.a > 0.5) {
        const topY = L.who === 'hero' ? (this.seated(t) ? -38 : -46) : L.who === 'mage' ? -36 : -44 + ((who.p && who.p.drop) || 0);
        const m = this.toUI(C.x + (L.who === 'hero' ? 2 : 0), C.y + topY), bob = Math.floor(t * 2.5) % 2;
        const mx = Math.round(m.x), my = Math.round(m.y) - 4 - bob;
        uiBox(mx - 2, my - 3, 5, 1, '#0b0809'); uiBox(mx - 1, my - 2, 3, 1, HY.hot[2]); uiBox(mx, my - 1, 1, 1, HY.hot[1]); uiBox(mx - 2, my - 2, 1, 1, '#0b0809'); uiBox(mx + 2, my - 2, 1, 1, '#0b0809');
        uiBox(mx - 1, my - 1, 1, 1, '#0b0809'); uiBox(mx + 1, my - 1, 1, 1, '#0b0809'); uiBox(mx, my, 1, 1, '#0b0809');
      }
    }
    // up out of black at the start, down into it at the end
    const dark = Math.max(1 - smooth((t - 0.25) / 1.3), smooth((t - this.out) / 1.2));
    if (dark > 0.004) { g.save(); g.globalAlpha = dark; uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
};

// The pot: copper (it has to read against the hero's black coat), lit hot on the side toward the fire, the soup's surface catching the light, steam going up.
// (x, y): the middle of its foot. carried: no coals under it, and the fire's side is whichever side the fire is.
function csPot(q, x, y, t, I, carried) {
  const hot = I > 0.95, toward = x < CAMP.fire.x;
  const P = ['..aaaaaaa..', '.aSsssssSa.', 'haBbbbbccah', 'habbbbbccdh', '.abbbbbcca.', '.abbbbbcca.', '..abbbbca..'];
  const pal = { a: '#2a140c', b: '#7a4228', B: '#a86038', c: hot ? '#f0a060' : '#d88a4c', d: '#9a5430', s: '#c0883e', S: '#6a4220', h: '#4a2a1a' };
  P.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) { q.fillStyle = pal[r[i]]; q.fillRect(x + (toward ? i - 5 : 5 - i), y + j - 7, 1, 1); } });
  q.fillStyle = '#d8a85a'; q.fillRect(x + 1, y - 6, 1, 1); q.fillStyle = '#c89a4c'; q.fillRect(x + 2, y - 6, 1, 1);
  for (let k = 0; k < (carried ? 4 : 7); k++) {
    const ph = (t * 0.4 + k / 7) % 1, sx = x + Math.sin(ph * 5 + k * 1.7) * 2.4 + ph * 3, sy = y - 8 - ph * (carried ? 10 : 16);
    if (bayer(Math.round(sx), Math.round(sy)) < (1 - ph) * 0.75) { q.fillStyle = ph < 0.4 ? '#cfc8d0' : '#84808e'; q.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
  }
}
// A tin cup, lit by the fire: (x, y) its middle near the top. full: soup in it, steaming a little.
function csCup(q, x, y, full) {
  x = Math.round(x); y = Math.round(y);
  const R = ['abba', 'abbac', 'abba', '.aa.'], pal = { a: '#4a4048', b: '#9a8e88', c: '#4a4048' };
  R.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) { q.fillStyle = pal[r[i]]; q.fillRect(x - 2 + i, y - 1 + j, 1, 1); } });
  q.fillStyle = full ? '#b8803a' : '#2a2228'; q.fillRect(x - 1, y - 1, 2, 1);
}

// The ladle: a wooden handle from the hand h along a (radians), an iron bowl at its end. put(x, y, colour).
// byBowl: h is the bowl, and the handle runs from it along a.
function csLadle(put, h, a, C, byBowl) {
  const ux = Math.cos(a), uy = Math.sin(a), L = CS.LADLE;
  for (let i = byBowl ? 1 : -1; i <= L; i++) put(h.x + ux * i, h.y + uy * i, i < 1 ? C[0] : C[1]);
  const bx = Math.round(byBowl ? h.x : h.x + ux * (L + 1)), by = Math.round(byBowl ? h.y : h.y + uy * (L + 1));
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [-1, 1]]) put(bx + dx, by + dy, C[2]);
  put(bx, by, C[3]);
}
// the same in a sprite being drawn (the hero's), so it is outlined and lit with him
function csLadlePr(h, deg) {
  const C = csLadlePr.C || (csLadlePr.C = ['#4a3422', '#9a7448', '#4a4654', '#c8ccdc'].map(PK));
  prPart();
  csLadle((x, y, c) => prDot({ x: Math.round(x), y: Math.round(y) }, c), h, deg * D2R, C);
}
