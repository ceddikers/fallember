// Talk portraits (2026-12-05). The user generated sheets of faces from docs/look/portrait-prompts.md
// and said to put them in the game; tools/mkportraits.py cuts them into two atlases (64 and 32 art
// pixels a face, one palette per character) kept in js/portraits-data.js as data URLs, so the game still
// runs from disk with no image files and a filmed canvas is never tainted.
//
// uiPortrait(who, mood, x, y, size, o) draws one face in a frame of the game's own (a coal square, its
// bottom edge a sword-cut ember line, no window frame): who is a row of PORTRAIT_LAYOUT (hero, mage,
// duelist, duelistBare, archer, healer, smith, gate, master, scholar, charm, armourer), mood one of
// its expressions (an unknown mood falls back to the first), size 64 or 32. o.flip mirrors it.
// Until the atlas has loaded (a frame or two) it draws only the frame.

const TalkFaces = {
  img: {},
  hasMood(who, mood) {
    return PORTRAIT_LAYOUT[who]?.moods.includes(mood) || (who === 'duelist' && mood === 'worried');
  },
  get(size) {
    if (!this.img[size]) { const im = new Image(); im.src = PORTRAIT_PNG[size]; this.img[size] = im; }
    const im = this.img[size];
    return im.complete && im.naturalWidth ? im : null;
  },
  has(who) { return !!PORTRAIT_LAYOUT[who]; },
  // which way the face looks: 1 right, -1 left
  face(who) { return PORTRAIT_LAYOUT[who] ? PORTRAIT_LAYOUT[who].face : 1; },
};
TalkFaces.get(64); TalkFaces.get(32);

// The eyes, mouth and bead of sweat from duelist-shaken, fitted to
// Simon's neutral cells and mapped to his own palette at each size.
// Keeping the small strip separate preserves the generated sheets.
const SimonWorry = new Image();
SimonWorry.src = 'data:image/png;base64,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';
function drawConcern(g, size, x, y) {
  if (!SimonWorry.complete || !SimonWorry.naturalWidth) return;
  if (size === 32) g.drawImage(SimonWorry, 56, 0, 12, 11, x + 16, y + 12, 12, 11);
  else if (size === 64) g.drawImage(SimonWorry, 33, 0, 23, 19, x + 32, y + 25, 23, 19);
  else g.drawImage(SimonWorry, 0, 0, 33, 28, x + 70, y + 42, 33, 28);
}

// Illustrated pages and road cards. Keep the speaker's name and portrait
// clear while one or two friends turn up on the opposite edge.
function uiListener(owner, line, typed, length, right, top, leftEdge, rightEdge) {
  if (owner.listener?.line !== line) owner.listener = { line };
  const beat = owner.listener;
  if (!line.friends || !Run.s) return;
  if (!beat.cast) {
    const word = line.cueWord, str = word && nameIn(line.text || line.say || '');
    const j = word ? str.indexOf(word) : -1;
    beat.start = j < 0 ? length : j + word.length;
    const speaker = line.who === 'duelistBare' ? 'duelist' : line.who;
    beat.cast = Object.keys(line.friends).filter(k => k !== speaker && TalkFaces.has(k)
      && (k === 'hero' || Run.s.party?.some(p => p.kind === k))).slice(0, 2);
    beat.span = beat.cast.length === 2 ? 0.65 : 0.48;
  }
  if (!beat.cast.length || typed < beat.start) return;
  beat.at ??= App.wall;
  const motion = uiMotion();
  for (const [i, who] of beat.cast.entries()) {
    const t = App.wall - beat.at - (motion ? 0.14 + i * 0.17 : 0);
    if (t < 0 || t >= 1.7) continue;
    const type = line.friends[who];
    const mood = listenerMood(who, type);
    const enter = smooth(t / 0.16);
    const leave = beat.queued ? smooth((t - 0.22) / 0.12) : smooth((t - 1.22) / 0.48);
    const kick = motion ? Math.sin(Math.PI * clamp(t / 0.32, 0, 1)) : 0;
    const lift = type === 'recoil' ? 5 * kick : type === 'nod' || type === 'bow' ? -3 * kick
      : type === 'laugh' && motion ? 2 * Math.abs(Math.sin(Math.PI * clamp(t / 0.48, 0, 1) * 2)) : 0;
    // A listener directly over the nameplate looks like the speaker.
    // Leave the left end free for the whole tag, including long NPC names.
    const lean = type === 'lean' ? 3 * kick : type === 'recoil' ? -2 * kick : 0;
    const x = right ? rightEdge - 54 - 38 * i - lean : leftEdge + 148 + 38 * i + lean;
    UI.g.save();
    UI.g.globalAlpha *= enter * (1 - leave);
    uiPortrait(who, mood, x, top - 45 + (motion ? 5 * (1 - enter) : 0) - lift, 32,
      { flip: TalkFaces.face(who) !== (right ? -1 : 1) });
    UI.g.restore();
  }
}

function listenerMood(who, type) {
  if (type === 'laugh') return { hero: 'smirk', mage: 'giggle', healer: 'amused' }[who] || 'laughing';
  const faces = {
    hero: ['half', 'surprised', 'worried', 'embarrassed', 'deadpan'],
    mage: ['happy', 'surprised', 'worried', 'flustered', 'neutral'],
    archer: ['grin', 'surprised', 'worried', 'neutral', 'neutral'],
    healer: ['smile', 'surprised', 'worried', 'tired', 'teasing'],
    duelist: ['smirk', 'surprised', 'worried', 'flustered', 'sly'],
  };
  return faces[who]?.[{ soft: 0, look: 1, recoil: 1, bow: 2, duck: 3, tilt: 4 }[type]] || 'neutral';
}

// (polish, 2026-12-23) Not every face was drawn for everyone: some forty lines asked for one the speaker doesn't have ("tired" for the
// hero, "worried" for the duelist), and a blank look came up. The nearest one they do have now.
const MOOD_NEAR = {
  tired: ['deadpan', 'sulking', 'bored'], happy: ['grin', 'smirk', 'smile', 'half', 'laugh'], shout: ['angry', 'determined'], worried: ['concerned', 'sad'],
  determined: ['stern', 'cold', 'firm', 'serious'], embarrassed: ['flustered', 'worried'], flustered: ['embarrassed', 'worried'], smile: ['happy', 'grin', 'half', 'smirk'],
  laughing: ['laugh', 'giggle', 'amused', 'half'], angry: ['stern', 'pout', 'annoyed', 'firm'], serious: ['determined', 'stern', 'cold', 'firm'], sad: ['worried', 'quiet'], hurt: ['sad', 'worried'],
};
function moodCol(L, mood) {
  let c = L.moods.indexOf(mood);
  if (c < 0) for (const m of MOOD_NEAR[mood] || []) if ((c = L.moods.indexOf(m)) >= 0) break;
  return Math.max(0, c);
}

function uiPortrait(who, mood, x, y, size, o = {}) {
  const L = PORTRAIT_LAYOUT[who];
  if (!L) return;
  const worried = who === 'duelist' && mood === 'worried';
  const g = UI.g, s = size === 32 ? 32 : 64, col = moodCol(L, worried ? 'neutral' : mood);
  x = Math.round(x); y = Math.round(y);
  // the frame: a dark square, lighter toward the top, and an ember line along the bottom
  uiBox(x - 1, y - 1, s + 2, s + 2, HY.coal[0]);
  uiBox(x, y, s, s, HY.coal[2]);
  uiBox(x, y, s, Math.round(s * 0.45), HY.coal[3]);
  const im = TalkFaces.get(s);
  if (im) {
    g.save();
    if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
    if (o.flip) { g.translate(x + s, y); g.scale(-1, 1); g.drawImage(im, col * s, L.row * s, s, s, 0, 0, s, s); }
    else g.drawImage(im, col * s, L.row * s, s, s, x, y, s, s);
    if (worried) drawConcern(g, s, o.flip ? 0 : x, o.flip ? 0 : y);
    g.restore();
  }
  uiBox(x - 1, y + s, s + 2, 1, HY.hot[3]);
  uiBox(x + 2, y + s, s - 4, 1, HY.hot[1]);
  if (s >= 64) for (let k = 0; k < 3; k++) uiPx(x + 6 + Math.floor(hash2(k, x, 7) * (s - 12)), y + s - 1 - k, k % 2 ? HY.hot[1] : HY.hot[2]);
}

// (2026-12-11) The talk boxes' cut-outs. The user drew a talk box with the speaker's picture cut out and standing
// on the box's top edge above the words, no square behind it. PORTRAIT_BUST (js/portraits-bust.js, from
// tools/mkportraits.py --bust) holds each face as the whole cell, background clear, 120 art pixels; each is
// kept once with a dark outline so it reads against any scene. uiTalkBust(who, mood, right, slabTop) stands it
// on the box at the left (or the right), looking in toward the middle of the screen.
const TalkBust = {
  im: null, bm: null, cache: {}, W: 138, H: 184,
  // (round two) PORTRAIT_BUST_LAYOUT names everyone with a cut-out, the new people (Sable, the sibling, ...) too
  layout() { return typeof PORTRAIT_BUST_LAYOUT !== 'undefined' ? PORTRAIT_BUST_LAYOUT : PORTRAIT_LAYOUT; },
  has(who) { return !!this.layout()[who]; },
  sheet() {
    if (typeof PORTRAIT_BUST === 'undefined') return null;
    // (2026-12-13) The sheet is one huge picture, and the browser unpacked it (about 90 ms) in the frame someone first
    // spoke, and could do it again for each new face. It is unpacked off to the side now, and kept.
    if (!this.im) {
      this.im = new Image();
      const plain = () => { this.im.src = PORTRAIT_BUST; };
      if (typeof createImageBitmap === 'undefined') plain();
      else fetch(PORTRAIT_BUST).then(r => r.blob()).then(b => createImageBitmap(b)).then(b => { this.bm = b; }, plain);
    }
    return this.bm || (this.im.complete && this.im.naturalWidth ? this.im : null);
  },
  get(who, mood) {
    const key = who + '.' + mood;
    if (this.cache[key]) return this.cache[key];
    const L = this.layout()[who], im = this.sheet();
    if (!L || !im) return null;
    const worried = who === 'duelist' && mood === 'worried';
    const W = this.W, H = this.H, col = moodCol(L, worried ? 'neutral' : mood), c = document.createElement('canvas');
    c.width = W + 2; c.height = H + 1;
    const q = c.getContext('2d', { willReadFrequently: true });          // (2026-12-13: made in plain memory, so the huge sheet never goes to the graphics card)
    // the outline: the cut-out in near-black, one pixel out each way, then the picture over it
    const sil = document.createElement('canvas'); sil.width = W; sil.height = H;
    const sq = sil.getContext('2d', { willReadFrequently: true });
    sq.drawImage(im, col * W, L.row * H, W, H, 0, 0, W, H);
    sq.globalCompositeOperation = 'source-in'; sq.fillStyle = '#0b0809'; sq.fillRect(0, 0, W, H);
    for (const [dx, dy] of [[0, 1], [2, 1], [1, 0]]) q.drawImage(sil, dx, dy);
    q.drawImage(im, col * W, L.row * H, W, H, 1, 1, W, H);
    if (worried) {
      if (!SimonWorry.complete || !SimonWorry.naturalWidth) return c;
      drawConcern(q, W, 1, 1);
    }
    return (this.cache[key] = c);
  },
};
TalkBust.sheet();

// (plan 104) The one who talks is alive on their box: they lean in as their turn comes, breathe, and their head goes with their
// words (loud and quick when they laugh or shout, hardly at all when they're sad). Whole pixels only, so the art stays sharp.
// n: how many letters are out so far, text: the line. Without them they only breathe. { x, y, breath }
const TALK_VOICE = { shout: 2, laugh: 2, laughing: 2, giggle: 2, surprised: 1.6, happy: 1.3, grin: 1.2, angry: 1.4, pout: 1.2, sad: 0.35, quiet: 0.3, hurt: 0.4, tired: 0.4, deadpan: 0.4, sulking: 0.4, cold: 0.5, worried: 0.8 };
TalkBust.life = function (who, mood, right, n, text) {
  const t = App.wall, still = { x: 0, y: 0, breath: 0 };
  if (typeof uiMotion === 'function' && !uiMotion()) return still;
  const v = TALK_VOICE[mood] ?? 1, breath = Math.sin(t * Math.PI * 2 / (v < 0.6 ? 4.8 : 3.8) + who.length) > 0.15 ? 1 : 0;
  if (n === undefined) return { x: 0, y: 0, breath };
  let A = this.on;
  if (!A || A.who !== who || A.right !== right || t - A.last > 0.5 || t < A.last) A = this.on = { who, right, mood, at: t, turn: -9, last: t };
  if (A.mood !== mood) { A.mood = mood; A.turn = t; }
  if (A.text !== text) { A.text = text; A.line = t; }
  A.last = t;
  // coming in: from the side, and up behind the box
  const k = Math.pow(1 - clamp((t - A.at) / 0.24, 0, 1), 3);
  let x = -9 * k, y = 5 * k;
  // the face changes in the middle of what they say: a small dip, or a start
  const m = (t - A.turn) / 0.26;
  if (m >= 0 && m < 1) y += (v >= 1.4 ? -3 : 2) * Math.sin(Math.PI * m);
  // their voice, while the words are coming; it rests at a comma and at the end of a sentence
  if (n > 0 && text && n < text.length && !/[,.!?…:;]/.test(text[n - 1] || '')) {
    const u = t - A.line, w = Math.abs(Math.sin(u * 7.1 + 0.6 * Math.sin(u * 2.3)));
    y -= w * v > 0.62 ? (w * v > 1.55 ? 2 : 1) : 0;
  }
  return { x: Math.round(right ? -x : x), y: Math.round(y), breath };
};

function uiTalkBust(who, mood, right, slabTop, o = {}) {
  const L = TalkBust.layout()[who];
  if (!L) return false;
  const c = TalkBust.get(who, mood);
  if (!c) return true;
  const g = UI.g, W = TalkBust.W, H = TalkBust.H, flip = right ? L.face === 1 : L.face === -1;
  // (the user: "behind it slightly, a bit bigger", then "raise them a bit so it shows some body": drawn before the box,
  // the waist sunk behind it; clipped at its top edge, since the box is a little see-through)
  const life = TalkBust.life(who, mood, right, o.n, o.text);
  const x = Math.round(right ? AW - 28 - W : 28) + life.x, y = Math.round(slabTop - H + 30 + (o.dy || 0)) + life.y;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.beginPath(); g.rect(0, 0, AW, Math.round(slabTop) + 2); g.clip();
  if (flip) { g.translate(x + W + 2, y); g.scale(-1, 1); } else g.translate(x - 1, y);
  uiBreathing(g, c, 0, 0, c.width, c.height, life.breath);
  g.restore();
  return true;
}

// a picture of somebody from the waist up, drawn at x, y in w by h, with everything above the waist `up` pixels higher
function uiBreathing(g, im, x, y, w, h, up) {
  if (!up) { g.drawImage(im, x, y, w, h); return; }
  const cut = Math.round(h * 0.7), low = cut - up, s = (im.naturalHeight || im.height) / h, iw = im.naturalWidth || im.width;
  g.drawImage(im, 0, low * s, iw, (h - low) * s, x, y + low, w, h - low);
  g.drawImage(im, 0, 0, iw, cut * s, x, y - up, w, cut);
}

// ---------------------------------------------------------------- the rest of the generated art (2026-12-05)
// The user, after the talk faces: "can we start working on getting them all in, with natural integration?"
// PORTRAIT_ART (js/portraits-data.js, from tools/mkportraits.py) holds, by name: face.WHO.STATE.SIZE (the
// turn strip's faces, STATE normal|hurt|low|down|ready, SIZE 20|26|32), cutin.WHO (the ultimate's strip,
// 640 wide), scene.title and scene.hearth (640 x 360), full.WHO.stand|action|victory|fallen (120 tall)
// and half.WHO.0-3 (110 tall). WHO: hero, mage, duelist, archer, healer.
const PicArt = {
  im: {},
  has(name) { return !!PORTRAIT_ART[name]; },
  size(name) { const A = PORTRAIT_ART[name]; return A ? { w: A[0], h: A[1] } : { w: 0, h: 0 }; },
  get(name) {
    const A = PORTRAIT_ART[name];
    if (!A) return null;
    if (!this.im[name]) { const im = new Image(); im.src = A[2]; this.im[name] = im; }
    const im = this.im[name];
    return im.complete && im.naturalWidth ? im : null;
  },
  // load what a screen will need before it is shown (so it is never one frame late)
  warm(prefix) { for (const n in PORTRAIT_ART) if (n.startsWith(prefix)) this.get(n); },
};
PicArt.warm('face.'); PicArt.warm('scene.'); PicArt.warm('cutin.'); PicArt.warm('full.'); PicArt.warm('pair.'); PicArt.warm('area.'); PicArt.warm('fullbig.'); PicArt.warm('bond.');          // (plan 42, js/art2-data.js)

// Draw a named picture with its top left at x, y (whole pixels). o.alpha, o.flip (mirrored), o.clip
// ([x, y, w, h] of the picture to draw, for a slide or a wipe).
function uiPic(name, x, y, o = {}) {
  const im = PicArt.get(name);
  if (!im) return false;
  const g = UI.g, [cx, cy, cw, ch] = o.clip || [0, 0, im.naturalWidth, im.naturalHeight];
  if (cw <= 0 || ch <= 0) return true;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  x = Math.round(x); y = Math.round(y);
  if (o.flip) { g.translate(x + cw, y); g.scale(-1, 1); g.drawImage(im, cx, cy, cw, ch, 0, 0, cw, ch); }
  else g.drawImage(im, cx, cy, cw, ch, x, y, cw, ch);
  g.restore();
  return true;
}

// Which face a party member shows in the turn strip: down, just hit (for 0.45 s), low on health, ready
// (their ultimate paid for), or as they are.
function faceState(u) {
  if (u.down || u.hp <= 0) return 'down';
  const v = typeof View !== 'undefined' && View.of ? View.of(u) : null, F = App.F;
  if (v && F && v.flashT > 0 && F.t - v.flashT >= 0 && F.t - v.flashT < 0.45) return 'hurt';
  if (u.hp / u.hpMax < 0.3) return 'low';
  const K = KITS[u.kind], ult = K && K.ult && MOVES[K.ult];
  if (ult && u.focus >= ult.cost) return 'ready';
  return 'normal';
}
