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

function uiPortrait(who, mood, x, y, size, o = {}) {
  const L = PORTRAIT_LAYOUT[who];
  if (!L) return;
  const g = UI.g, s = size === 32 ? 32 : 64, col = Math.max(0, L.moods.indexOf(mood));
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
    g.restore();
  }
  uiBox(x - 1, y + s, s + 2, 1, HY.hot[3]);
  uiBox(x + 2, y + s, s - 4, 1, HY.hot[1]);
  if (s >= 64) for (let k = 0; k < 3; k++) uiPx(x + 6 + Math.floor(hash2(k, x, 7) * (s - 12)), y + s - 1 - k, k % 2 ? HY.hot[1] : HY.hot[2]);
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
PicArt.warm('face.'); PicArt.warm('scene.'); PicArt.warm('cutin.'); PicArt.warm('full.');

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
