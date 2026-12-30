'use strict';
// (2026-12-13) The fields are painted off to the side. The user: "the cutscenes like often freeze every few frames".
// A field takes 0.3 to 1.9 s to paint, all in one go. Since v0.57.1 the game painted the ones not seen yet whenever no
// key had been pressed for a second, one every 1.5 s, so that fights wouldn't stall on them. A cutscene is exactly that:
// nobody presses anything, and the picture stopped dead at every field.
//
// Now a worker (its own thread) runs the same painting code and hands the finished pictures over, so the game never waits.
// This file is both halves: the page's, and the worker's (no document there).
// Opened by a double-click (file://) a browser won't let a worker load the scripts. There the fields are painted one at a
// time in the instant the doors of a screen change have met: the dark lasts a little longer, and no moving picture stops.
//
// A field whose painting fills a list outside FIELDS[id] (js/fields-hollow.js) names it in FIELDS[id].keep = [list], so
// that comes over too. Pictures of its own that a field paints (moving parts, kept on FIELDS[id]) come over as well (2026-12-24, FieldPics below).
// A field made in a file not matched by SRC below is simply painted the old way, when first used.

// every value of kind K inside v (lists and plain things, a few deep), put through f
const FieldPics = (v, K, f, n = 0) => {
  if (typeof K !== 'undefined' && v instanceof K) return f(v);
  if (!v || typeof v !== 'object' || n > 5 || ArrayBuffer.isView(v)) return v;
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) if (v[i] && typeof v[i] === 'object') v[i] = FieldPics(v[i], K, f, n + 1); return v; }
  if (Object.getPrototypeOf(v) === Object.prototype) for (const k in v) if (v[k] && typeof v[k] === 'object') v[k] = FieldPics(v[k], K, f, n + 1);
  return v;
};
// A field can reuse its background as an animation frame. Transferring a canvas
// empties it, so the stage and all its moving parts must share one conversion.
const fieldLayers = (stage, props, K, convert) => {
  const seen = new Map();
  const pic = src => { if (!seen.has(src)) seen.set(src, convert(src)); return seen.get(src); };
  const bg = pic(stage.bg), front = pic(stage.front);
  FieldPics(props, K, pic);
  return { bg, front, seen };
};
if (typeof document === 'undefined') {
  // ---------------------------------------------------------------- the worker
  self.window = self;
  self.D2R = Math.PI / 180;          // js/puppet.js has it, and that isn't here (2026-12-25: the chess cellar couldn't be painted without it)
  self.document = { createElement: () => new OffscreenCanvas(1, 1), addEventListener() {} };
  // the rest of the game isn't here: what the pair scenes' files touch as they load (their moves, the view) is a thing that
  // takes anything and does nothing
  const none = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : none), set: () => true, apply: () => none, construct: () => none, has: () => true });
  for (const k of ['MOVES', 'View', 'KITS', 'Fx', 'HeroFx', 'SOUNDS', 'Sfx', 'App', 'Lens']) self[k] = none;
  const errs = [];
  self.onmessage = e => {
    const m = e.data;
    if (m.src) { for (const s of m.src) try { importScripts(s); } catch (err) { errs.push(s.split('/').pop() + ': ' + err.message); } return; }
    const id = m.id;
    try {
      const F = typeof FIELDS !== 'undefined' && FIELDS[id];
      if (!F) throw new Error('no such field here' + (errs.length ? ' (' + errs.join('; ') + ')' : ''));
      const text = v => { try { return JSON.stringify(v); } catch (err) { return null; } };
      const was = {}; for (const k in F) if (typeof F[k] !== 'function') was[k] = text(F[k]);
      Stage.field = null; Stage.use(id);
      const C = Stage.cache[id], props = {};
      for (const k in F) if (k !== 'keep' && typeof F[k] !== 'function' && text(F[k]) !== was[k]) props[k] = F[k];          // what painting wrote on the field: its lanterns, its lights, a sky mask
      const { bg, front, seen } = fieldLayers(C, props, OffscreenCanvas, c => { c.getContext('2d'); return c.transferToImageBitmap(); });
      delete Stage.cache[id];
      self.postMessage({ id, bg, front, wounds: C.wounds, props, keep: F.keep || null }, [...seen.values()]);
    } catch (err) { self.postMessage({ id, fail: err.message }); }
  };
} else {
  // ---------------------------------------------------------------- the page
  globalThis.FieldWork = {
    SRC: /\/(core|pix|stage|street-lit|fields[^/]*|fieldlight|pair[^/]*)\.js/,          // what the painting needs (a script that fails there is passed over)
    w: null, state: 'off', busy: null, failed: {}, me: document.currentScript ? document.currentScript.src : '',

    // once the player has pressed something (the pages that only test the game never do)
    start() {
      if (this.state !== 'off') return;
      this.state = 'doors';
      if (!/^https?:/.test(this.me) || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return;
      try {
        const own = [...document.scripts], near = s => (s.text ? URL.createObjectURL(new Blob([s.text], { type: 'text/javascript' })) : s.src);          // (2026-12-30: online the files come in packs, tools/pack.js, and what the worker needs is here already)
        this.w = new Worker(near(own.find(s => s.src === this.me) || { src: this.me }));
        this.w.onmessage = e => this.take(e.data);
        this.w.onerror = () => { this.w = null; this.busy = null; this.state = 'doors'; };
        this.w.postMessage({ src: own.filter(s => this.SRC.test(s.src)).map(near) });
        this.state = 'worker'; this.next();
      } catch (e) { this.w = null; this.state = 'doors'; }
    },
    // the fields not painted yet, this act's first
    // (2026-12-30) only those that can come up from where the player is now (js/ahead.js), not all 181
    left() {
      if (typeof Ahead !== 'undefined') try { return Ahead.list().filter(id => !Stage.cache[id]); } catch (e) { if (!this.sad) { this.sad = true; console.error(e); } }          // (then all of them, as before)
      const A = typeof actOf === 'function' && typeof Run !== 'undefined' && Run.s ? actOf(Run.s) : null, L = A ? [A.field, A.elite, A.bossField] : [];
      return [...new Set(L.concat(Object.keys(FIELDS)))].filter(id => FIELDS[id] && !Stage.cache[id]);
    },
    next() {
      if (!this.w || this.busy) return;
      const id = this.left().find(k => !this.failed[k]);
      if (id) { this.busy = id; this.w.postMessage({ id }); }
      else if (typeof Ahead === 'undefined') { this.w.terminate(); this.w = null; this.state = 'doors'; }          // all done: anything it couldn't paint waits for a door. (With js/ahead.js it stays for what comes next: frame() asks)
    },
    take(m) {
      this.busy = null;
      if (m.fail) { this.failed[m.id] = m.fail; console.warn('field ' + m.id + ' not painted aside: ' + m.fail); }
      else {
        const cached = Stage.cache[m.id];          // the game may have painted it first
        const { bg, front, seen } = fieldLayers(m, m.props, ImageBitmap, b => {
          if (cached) return null;
          const c = document.createElement('canvas'); c.width = b.width; c.height = b.height;
          c.getContext('2d').drawImage(b, 0, 0);
          return c;
        });
        for (const b of seen.keys()) b.close();
        if (!cached) {
          const F = FIELDS[m.id];
          Object.assign(F, m.props);
          if (Array.isArray(m.keep) && F.keep) m.keep.forEach((v, i) => { F.keep[i].length = 0; for (const q of v) F.keep[i].push(q); });
          Stage.cache[m.id] = { bg, front, wounds: m.wounds };
        }
      }
      this.next();
    },
    // (2026-12-24) a boss's own pictures, small ones, painted one every third frame while the talk before the fight is on: all together at its first frame they were half a second of black
    idle: 0, small: [], smallN: 0, ahead(L) { this.small.push(...L); },
    // after each frame: without a worker, one field in the frame the doors have just met (nothing is moving to be stopped)
    doorWas: false,
    frame() {
      if (this.state === 'off' && Sfx.ac) this.start();
      if (this.w && !this.busy && ++this.idle % 20 === 0) this.next();
      if (this.small.length && ++this.smallN % 3 === 0) this.small.shift()();
      const shut = !!UIA.wipeSnap, met = this.doorWas && !shut; this.doorWas = shut;
      if (met && this.state === 'doors' && this.left().length) Stage.warmOne(this.left()[0]);
      else if (met && typeof SisStep !== 'undefined') SisStep.atDoor();
    },
  };
}
