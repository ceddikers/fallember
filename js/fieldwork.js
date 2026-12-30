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
    if (m.pack) { try { importScripts(m.pack); m.src = self.PAINTER.map(q => URL.createObjectURL(new Blob([q[1] + '\n//# sourceURL=' + q[0]], { type: 'text/javascript' }))); self.PAINTER = null; } catch (err) { errs.push(err.message); return; } }          // (online, tools/pack.js --joined: all its files in one)
    if (m.src) { for (const s of m.src) try { importScripts(s); } catch (err) { errs.push(s.split('/').pop() + ': ' + err.message); } return; }
    if (m.street) {          // (2026-12-30) the town's street (js/street-lit.js), its doors open or shut as the page says
      try {
        const S = Street, q = m.street; self.townOpen = id => !!q.open[id]; S.doors = () => q.state;
        STREET_PLACES.length = 0; for (const id in q.open) STREET_PLACES.push({ id });
        const z0 = flsZone; let n = 0; self.flsZone = function () { if (++n === 42) self.postMessage({ half: true }); return z0.apply(this, arguments); };          // (its lights are chosen anew some 90 times, evenly: at the 42nd, half of the work is done or more. holds() below goes by it)
        self.postMessage({ begun: true }); try { S.build(); } finally { self.flsZone = z0; }
        const L = [S.far, S.mid, S.front].map(c => { c.getContext('2d'); return c.transferToImageBitmap(); }); S.far = S.mid = S.front = null;
        self.postMessage({ street: { state: S.state, lamps: S.lamps, smokes: S.smokes, well: S.well, coals: S.coals, buildMs: S.buildMs }, L }, L);
      } catch (err) { self.postMessage({ street: { fail: err.message + (errs.length ? ' (' + errs.join('; ') + ')' : '') } }); }
      return;
    }
    if (m.camp) {          // (2026-12-30) the clearing by the campfire (js/camp-lit.js): the game's own, or the title's with only the things of those who are there
      try {
        const q = m.camp, C = Object.assign(Object.create(Camp), q.party ? { titleParty: q.party, moonX: q.moonX, moonY: q.moonY, seatOf(k) { return this.titleParty.includes(k); } } : null); C.build();
        const L = [C.bg, C.things].map(c => { c.getContext('2d'); return c.transferToImageBitmap(); }); self.postMessage({ camp: { party: q.party, stones: C.stones }, L }, L);
      } catch (err) { self.postMessage({ camp: { party: m.camp.party, fail: err.message + (errs.length ? ' (' + errs.join('; ') + ')' : '') } }); }
      return;
    }
    const id = m.id;
    try {
      const F = typeof FIELDS !== 'undefined' && FIELDS[id];
      if (!F) throw new Error('no such field here' + (errs.length ? ' (' + errs.join('; ') + ')' : ''));
      const text = v => { try { return JSON.stringify(v); } catch (err) { return null; } };
      const was = {}; for (const k in F) if (typeof F[k] !== 'function') was[k] = text(F[k]);
      Stage.field = null; Stage.use(id);
      const C = Stage.cache[id], props = {};
      for (const k in F) if (k !== 'keep' && typeof F[k] !== 'function' && text(F[k]) !== was[k]) props[k] = F[k];          // what painting wrote on the field: its lanterns, its lights, a sky mask
      // (a copy goes over, not the picture itself: some places share their moving parts, and handing one over empties it for the next, or for the same place asked for again)
      const { bg, front, seen } = fieldLayers(C, props, OffscreenCanvas, c => { c.getContext('2d'); const k = new OffscreenCanvas(c.width, c.height); k.getContext('2d').drawImage(c, 0, 0); return k.transferToImageBitmap(); });
      delete Stage.cache[id];
      self.postMessage({ id, bg, front, wounds: C.wounds, props, keep: F.keep || null }, [...seen.values()]);
      const own = new Map([...seen].map(q => [q[1], q[0]])); FieldPics(props, ImageBitmap, b => own.get(b) || b);          // (the place keeps its own pictures: it may be asked for again)
    } catch (err) { self.postMessage({ id, fail: err.message }); }
  };
} else {
  // ---------------------------------------------------------------- the page
  globalThis.FieldWork = {
    SRC: /\/(core|pix|stage|js\/street|street-lit|js\/camp|camp-lit|fields[^/]*|fieldlight|pair[^/]*)\.js/,          // what the painting needs (a script that fails there is passed over)
    w: null, state: 'off', busy: null, failed: {}, me: document.currentScript ? document.currentScript.src : '',

    can() { return /^https?:/.test(this.me) && typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined'; },
    // once the player has pressed something (the pages that only test the game never do)
    start() {
      if (this.state !== 'off') return;
      this.state = 'doors';
      if (!this.can()) return;
      try {
        if (!this.early) this.early = this.hire('busy', () => { this.early = this.w = null; this.state = 'doors'; }); else this.read(this.early);
        this.w = this.early; this.early = null;
        this.state = 'worker'; this.next();
      } catch (e) { this.w = null; this.state = 'doors'; }
    },
    // (online the files come in packs, tools/pack.js, and what a painter needs is here already: it reads it from the page. All painters share one address per file)
    near(s) { return s.text ? s.near || (s.near = URL.createObjectURL(new Blob([s.text], { type: 'text/javascript' }))) : s.src; },
    hire(slot, gone) {
      const w = new Worker(this.near([...document.scripts].find(s => s.src === this.me) || { src: this.me }));
      w.onmessage = e => { const m = e.data; if (m.begun) { this.begunAt = performance.now(); this.halfAt = 0; } else if (m.half) this.halfAt = performance.now(); else this.take(m, slot); };
      w.onerror = () => { this[slot] = null; gone(); }; this.read(w);
      if (slot === 'busy2' && globalThis.AR_NOLINES) w.postMessage({ src: [URL.createObjectURL(new Blob(['self.AR_NOLINES = true;'], { type: 'text/javascript' }))] });          // (js/arena.js tells the first one itself)
      return w;
    },
    // the files it needs that it hasn't been told of yet, in the page's order
    read(w) { if (globalThis.PACKED) { if (!w.told) { w.told = true; w.postMessage({ pack: new URL(PACKED, document.baseURI).href }); } return; } const told = w.told || (w.told = new Set()), L = [...document.scripts].filter(s => s.src && this.SRC.test(s.src) && !told.has(s.src)); for (const s of L) told.add(s.src); if (L.length) w.postMessage({ src: L.map(s => this.near(s)) }); },
    // (2026-12-30) The first one comes in while the page still loads its other files, so it can paint from the moment the title is up
    early: null, soon() { if (this.state === 'off' && !this.early && this.can() && !/\/tools\//.test(location.pathname)) try { this.early = this.hire('busy', () => { this.early = this.w = null; this.state = 'doors'; }); } catch (e) { this.early = null; } },
    // Into town before the street is quite done: the picture stands still a moment, as it always did there, but the music plays on and it isn't painted twice.
    // Only if the one painted is the one wanted, and half of it is done: what is left is shorter than painting it here, and how long the first half took says how long
    begunAt: 0, halfAt: 0, heldAt: 0, holdMs: 0, asked: '',
    holds(now) {
      if (App.screen !== 'town' || Town.mode !== 'street' || this.busy !== 'street' && this.busy2 !== 'street' || this.asked !== Street.doors() || !this.street()) { this.heldAt = 0; return false; }
      if (!this.heldAt) { if (!this.halfAt) return false; this.heldAt = now; this.holdMs = 300 + 1.5 * Math.max(0, 2 * (this.halfAt - this.begunAt) - (now - this.begunAt)); }
      return now - this.heldAt < this.holdMs;
    },
    // (2026-12-30) A second painter while there is much to do and the computer has threads to spare (an act's three places are ready in little more than half
    // the time), sent home a while after the last place is done
    w2: null, busy2: null, spare: (navigator.hardwareConcurrency || 0) >= 8, freeAt: 0,
    second(n) {
      const now = performance.now();
      if (!this.w2) { if (this.spare && this.w && n > 2) try { this.w2 = this.hire('busy2', () => { this.w2 = null; this.spare = false; }); } catch (e) { this.spare = false; } this.freeAt = now; }
      else if (n || this.busy2) this.freeAt = now; else if (now - this.freeAt > 8000) { this.w2.terminate(); this.w2 = null; }
    },
    // the fields not painted yet, this act's first
    // (2026-12-30) only those that can come up from where the player is now (js/ahead.js), not all 181
    left() {
      if (typeof Ahead !== 'undefined') try { return Ahead.list().filter(id => !Stage.cache[id]); } catch (e) { if (!this.sad) { this.sad = true; console.error(e); } }          // (then all of them, as before)
      const A = typeof actOf === 'function' && typeof Run !== 'undefined' && Run.s ? actOf(Run.s) : null, L = A ? [A.field, A.elite, A.bossField] : [];
      return [...new Set(L.concat(Object.keys(FIELDS)))].filter(id => FIELDS[id] && !Stage.cache[id]);
    },
    // (2026-12-30) The street is painted aside too: a second or two of standing still on the way into town. From the title it comes first, unless a
    // run is waiting; otherwise after the places. true: it isn't there as the town is now (another door has opened since, say)
    street() {
      if (this.failed.street || typeof Street === 'undefined' || !Bank.story || !Bank.story.intro) return false;
      const at = Street.doors(), R = Street.ready; return !(Street.mid && Street.state === at) && !(R && R.state === at);
    },
    // The clearing by the campfire. title: those of the saves that aren't the one shown (js/title-camp.js)
    title: [], camp() { return !this.failed.camp && typeof Camp !== 'undefined' && !Camp.bg && !!Bank.story && !!Bank.story.intro; },
    next() {
      if (!this.w) return;
      const L = this.busy && this.busy2 ? [] : this.left().filter(k => !this.failed[k] && k !== this.busy && k !== this.busy2);
      if (!this.busy) this.give('busy', this.w, L);
      // (only where nobody minds: on a computer with its hands full, two of them made four times as many pictures of a fight late as none)
      const quiet = /^(title|town|run)$/.test(App.screen); if (!this.busy2) { this.second(quiet ? L.length : 0); if (this.w2 && quiet) this.give('busy2', this.w2, L); }
    },
    // the next piece of work for one of them
    give(slot, w, L) {
      const street = this.busy !== 'street' && this.busy2 !== 'street' && this.street(), camp = this.busy !== 'camp' && this.busy2 !== 'camp' && !this.failed.camp;
      const first = street && App.screen === 'title' && typeof Ahead !== 'undefined' && !Ahead.saved(), id = L[0];
      if (!first && camp && (App.screen === 'title' && this.title.length || !id && this.camp())) { this[slot] = 'camp'; w.postMessage({ camp: App.screen === 'title' && this.title.length ? this.title.shift() : { party: null } }); }
      else if (first || (!id && street)) { this[slot] = 'street'; this.begunAt = this.halfAt = 0; this.asked = Street.doors(); const open = {}; for (const P of STREET_PLACES) open[P.id] = townOpen(P.id); w.postMessage({ street: { state: this.asked, open } }); }
      else if (id) { this[slot] = L.shift(); w.postMessage({ id }); }
      else if (typeof Ahead === 'undefined' && slot === 'busy') { w.terminate(); this.w = null; this.state = 'doors'; }          // all done: anything it couldn't paint waits for a door. (With js/ahead.js it stays for what comes next: frame() asks)
    },
    take(m, slot = 'busy') {
      this[slot] = null;
      if (m.street) {
        if (m.street.fail) { this.failed.street = m.street.fail; console.warn('the street not painted aside: ' + m.street.fail); }
        else if (!(Street.mid && Street.state === m.street.state)) { const [far, mid, front] = m.L.map(b => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); b.close(); return c; }); Street.ready = Object.assign(m.street, { far, mid, front }); }
      } else if (m.camp) {
        const Q = m.camp;
        if (Q.fail) { this.failed.camp = Q.fail; console.warn('the camp not painted aside: ' + Q.fail); }
        else { const [bg, things] = m.L.map(b => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); b.close(); return c; }); if (Q.party) TitleCamp.take(Q.party, { bg, stones: Q.stones }); else if (!Camp.bg) Object.assign(Camp, { bg, things, stones: Q.stones }); }
      } else if (m.fail) { this.failed[m.id] = m.fail; console.warn('field ' + m.id + ' not painted aside: ' + m.fail); }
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
      if (this.w && (!this.busy || this.w2 && !this.busy2) && ++this.idle % 20 === 0) this.next();
      if (this.small.length && ++this.smallN % 3 === 0) this.small.shift()();
      const shut = !!UIA.wipeSnap, met = this.doorWas && !shut; this.doorWas = shut;
      if (met && this.state === 'doors' && this.left().length) Stage.warmOne(this.left()[0]);
      else if (met && typeof SisStep !== 'undefined') SisStep.atDoor();
    },
  };
  FieldWork.soon();
}
