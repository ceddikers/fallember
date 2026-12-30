'use strict';
// AREA 5'S STORY (docs/plan/76-area-5.md section 4; 2026-12-24). Eighteen moving scenes on area 4's stage (js/area4-story.js A4S.Base). What is said is in
// js/area5-lines.js, what they look out at in js/area5-views.js, the townspeople in js/area5-people.js.
//   setting out   a5Quay (the boat gets its name) · a5Push (one finger)
//   act 1         a5Stars (first stop) · a5Star (first fire) · a5Eye and a5Stubborn (round the Whaler)
//   act 2         a5Lamps (first stop) · a5Dance (first fire) · a5Cough and a5Trade (on the way) · a5Hats and a5Cast (round the Two Admirals)
//   act 3         a5Rocks and a5Ashore (first stop) · a5Dusting (first stop inside) · a5Hum (first fire) · a5Size and a5Turn (round the Keeper)
// What a scene can say about itself, on top of area 4's:
//   wide(t)       a whole other picture instead of the place they're in: (q, t) => draw it, with .x .y .z for the camera (nobody is drawn in it unless it does it itself)
//   sea(q, t)     what is past the rail when they're on deck (true: it drew everything)      roll(t)   how far the whole picture leans, in radians
//   HOLD          { id, before, on(q)... }: the scene waits here for one press (js time goes on, nothing freezes), `before` seconds ahead of that line; by itself after 9 s
//   deaf(t)       SPACE does nothing here (the pictures the area is for); SHIFT still skips
// Viewer: tools/area5story.html?id=a5Push

const A5_SCENES = {};
if (typeof A4S !== 'undefined' && A4S.Base && typeof A5_LINES !== 'undefined' && typeof A5V !== 'undefined' && typeof document !== 'undefined') {
  const Up = A4S.Base, { px, hop, lamp } = A4S, name = () => (typeof Boat !== 'undefined' ? Boat.name() : 'Cabbage'), on01 = (t, a, d) => smooth(clamp((t - a) / Math.max(0.01, d), 0, 1));
  const A5Base = Object.assign(Object.create(Up), {
    stowRivalBlade: true,
    // (put away, his sword leaves no light behind it: the glow along its edge used to stay in the air on its own)
    afterOf(k) { return k === 'rival' && this.stowRivalBlade ? null : Up.afterOf.call(this, k); },
    // The same tight grip on shore and when she tells him what she tried.
    clasp(p,w) {
      if (!w) return;
      p.rest = 1-w; p.leanF+=0.12*w;
      p.hLf=lerp(p.hLf,20,w); p.hLs=lerp(p.hLs,-2,w); p.hLu=lerp(p.hLu,61,w);
      p.hRf=lerp(p.hRf,20,w); p.hRs=lerp(p.hRs,2,w); p.hRu=lerp(p.hRu,58,w);
    },
    sprite(k,t) {
      const st=Up.sprite.call(this,k,t);
      // In the tower he stands at the same scale as on the crossing.
      if (!st || k!=='keeper') return st;
      const scale=0.53;
      return {...st,sc:(st.sc||1)*scale,ox:st.ox*scale,oy:st.oy*scale};
    },
    NAMES: castTags(A5S.NAMES), RIGHT: { rival: true, stranger: true, porter: true, host: true, pilot: true, harbourmaster: true, whaler: true, admiralblue: true, keeper: true, cabinboy: true, oarsman: true, charcoal: true, raft1: true, raft2: true, raft3: true, raft4: true },
    start(s, E, then) { if (!this.ALL) this.ALL = this.OTHERS; this.OTHERS = this.ALL.filter(k => ART[k]); this.waited = 0; this.pressed = false; this.pressAt = null; Up.start.call(this, s, E, i => { OSEA.view = null; Lens.fx = null; then(i); }); },
    script() { const h = k => this.here(k), b = name(); return A5_LINES[this.ID](h, (...k) => k.find(h)).map(L => (L.text.includes('{boat}') ? Object.assign({}, L, { text: L.text.replace(/\{boat\}/g, b) }) : L)); },
    // ---- the one press
    holdAt() { const H = this.HOLD; return H ? this.sAt(H.id, -H.before) : Infinity; },
    waiting(t) { return !!this.HOLD && !this.pressed && t >= this.holdAt() - 0.05; },
    tick() {
      Up.tick.call(this); if (!this.HOLD || this.pressed || !this.phase) return; const h = this.holdAt(); if (!isFinite(h) || this.tc < h) return;
      this.waited += this.tc - h;
      this.plan();
      if (this.waited > 9) this.press();
    },
    press(skip = false) {
      if (this.pressed) return;
      this.pressed = true;
      this.pressAt = skip ? this.holdAt() : this.tc;
      // The sister's hand poses are timed from the actual turn of the wheel.
      this.plan();
      if (!skip && this.HOLD.go) this.HOLD.go.call(this);
    },
    key(code) {
      // Settle the prompt before jumping to the fade. Otherwise tick() treats
      // all the skipped time as waiting at the prompt and pushes the end back.
      if (DODGE_KEYS.has(code) && this.HOLD) this.press(true);
      const t = this.tc; if (DODGE_KEYS.has(code) || !ACT_KEYS.has(code)) return Up.key.call(this, code); if (this.waiting(t)) { this.press(); return true; } if (this.beat && this.beat(t)) return true; if (this.deaf && this.deaf(t)) return true;
      Up.key.call(this, code);
      if (!this.pressed && t < this.holdAt()) this.limitRead(this.holdAt());
      if (this.stops) for (const s of this.stops()) if (t < s - 0.02) this.limitRead(s);
      return true;
    },
    // ---- the picture
    deaf(t) { const w = this.wide && this.wide(t); return !!(w && w.deaf); },
    glows() { return []; },
    render(ctx, t) {
      const w = this.wide ? this.wide(t) : null, r = this.roll ? this.roll(t) : 0; if (this.fieldAt) this.FIELD = this.fieldAt(t); OSEA.view = this.sea ? (q, w0) => this.sea(q, t, w0) : null; if (r || this.rolled) { Lens.fx = { rot: r }; this.rolled = r !== 0; }
      if (!w) return Up.render.call(this, ctx, t);
      this.t = t; this.sounds(t); for (const k of this.kinds) this.P[k] = k === 'hero' ? this.P.hero || this.where(k, t) : this.place(k, t); const z = Math.max(1, w.z || 1), x = clamp(w.x == null ? 320 : w.x, AW / 2 / z, AW - AW / 2 / z), y = clamp(w.y == null ? 180 : w.y, 162 / z, AH - 198 / z);
      Cam.zoom = z; Cam.ox = 640 - VW / 2 - (x * APX - VW / 2) * z; Cam.oy = 324 - VH / 2 - (y * APX - VH / 2) * z; const f0 = Lens.focus; Lens.focus = w.focus || 330; Lens.begin(); Lens.chunky(q => w(q, t)); Lens.end(ctx, { tilt: 0 }); Lens.focus = f0; uiBegin(); this.drawUI(t); uiEnd(ctx);
    },
    drawUI(t) { Up.drawUI.call(this, t); if (this.prompt) this.prompt(t); if (this.HOLD && this.waiting(t) && !this.pressed) this.ring(t, ...(this.HOLD.at ? this.HOLD.at.call(this, t) : [320, 180])); },
    // where a place on the field is on the screen
    scr(x, y) { return [((x * APX - VW / 2) * Cam.zoom + VW / 2 + Cam.ox) / APX, ((y * APX - VH / 2) * Cam.zoom + VH / 2 + Cam.oy) / APX]; },
    ring(t, x, y) { const [X, Y] = this.scr(x, y), u = (t * 0.9) % 1; cueRing(X, Y, 30 * (1 - u) + 6, 'act', u > 0.9); cueKey(X, Y + 38, 17, { letter: 'act', now: u > 0.86, next: true, pd: 1 }); },
    // ---- small things several scenes use
    crash(t, a, k = 1) { const u = t - a; return u < 0 || u > 0.9 ? 0 : k * Math.exp(-u * 5) * Math.sin(u * 46); },
    held(q, k, f) { const C = this.P[k]; if (C && (C.a == null || C.a > 0.5)) f(C.x, C.y - (C.lift || 0), C.dir || 1); },
    paper(q, x, y, w, h, c = '#f0e4c4') { px(q, x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2, '#4a3828'); px(q, x - w / 2, y - h / 2, w, h, c); px(q, x - w / 2, y - h / 2, w, 1, '#fffbe8'); },
    cap(q, k, c = ['#1c2c5c', '#345090', '#f0d070'], tilt = 0) { this.held(q, k, (x, y, d) => { const P = this.seats && this.seats[k] && this.seats[k].p; if (P && typeof P.tip === 'number' && typeof P.lean === 'number') { x += d * Math.round(P.lean + 0.17 * P.tip); y += Math.round((P.drop || 0) + 0.04 * Math.abs(P.tip)); } const H = { duelist: 38, archer: 46, mage: 44, healer: 47, rival: 47, sister: 40, hero: 42 }[k] || 46, X = x + d * 1; px(q, X - 6, y - H - 4 + tilt, 13, 5, c[0]); px(q, X - 7, y - H - 6 + tilt, 14, 3, c[1]); px(q, X - 5, y - H - 7 + tilt, 9, 1, c[1]); px(q, X - 6 + (d > 0 ? 2 : -2), y - H + 1, 13, 2, '#0c1020'); px(q, X - 1 + d * 2, y - H - 3, 3, 2, c[2]); }); },
    crowdUp(k, i, a, b) { const L = [[a, 'up', 0.25]]; for (let t = a + 0.3 + i * 0.07, n = 0; t < b; t += 0.28, n++) L.push([t, n % 2 ? 'up' : 'up2', 0.2]); L.push([b, 'idle', 0.4]); return L; },
  });
  A5S.Base = A5Base;
  const scene = (id, o) => { A5_SCENES[id] = ANIM_SCENES[id] = Object.defineProperties(Object.create(A5Base), Object.getOwnPropertyDescriptors(Object.assign({ ID: id }, o)));
    A4S.illustrate(ANIM_SCENES[id]);
    return ANIM_SCENES[id];
  };
  // the boat from the side, right size next to people; and its hull again, over whoever is on deck
  const pic = o => Boat.pic(o || { set: 0 }), RAIL = i => 118 - 13 * Math.pow((i - 110) / 95, 2);
  const boat = (q, x, y, o) => { const P = pic(o); q.save(); q.beginPath(); q.rect(-40, -60, AW + 80, 272); q.clip(); q.drawImage(P.c, Math.round(x), Math.round(y)); q.restore(); };
  const hull = (q, x, y, o) => { const P = pic(o); q.save(); q.beginPath(); q.rect(-40, -60, AW + 80, 272); q.clip(); for (let i = 6; i < 210; i += 4) { const r = Math.round(RAIL(i)); q.drawImage(P.c, i, r, 4, P.h - r, Math.round(x) + i, Math.round(y) + r, 4, P.h - r); } q.restore(); };
  const deckY = i => RAIL(i) + 7;
  // the giant's left hand, one finger out: the harbour master's right one turned round. (tx, ty): the fingertip
  const handL = (q, st, tx, ty) => { const p0 = gntPose('gnPoint'), x = AW - tx - HND_AT.R[0] - p0.x0, y = ty - HND_AT.R[1] - p0.y0, p = Object.assign({}, p0, { ex: p0.ex - Math.min(0, x), sx0: p0.sx0 - x, sx1: p0.sx1 - x, sy0: p0.sy0 - y, sy1: p0.sy1 - y }); hndDraw(p, st, q, HND_SPEC.R); const l = Light.at(clamp(tx, 0, AW)); sprDraw(q, st, Math.round(tx + p0.x0), Math.round(HND_AT.R[1] + y), { flip: true, shade: l.shade, rimL: l.rimR, rimR: l.rimL }); };
  // their wheel on the deck of the boat, turned (it covers the one painted on it)
  const wheel = (q, a) => { const X = 58, Y = 176, C = ['#2a1810', '#6c4024', '#a86c3c', '#e0a864']; for (let i = 0; i < 8; i++) { const u = a + i * TAU / 8; for (let r = 3; r < 26; r++) px(q, X + Math.cos(u) * r - 1, Y + Math.sin(u) * r - 1, 3, 3, C[0]); } for (let i = 0; i < 8; i++) { const u = a + i * TAU / 8; for (let r = 3; r < 26; r++) px(q, X + Math.cos(u) * r, Y + Math.sin(u) * r - 0.5, 1, 1.5, r > 20 ? C[3] : C[2]); } for (let j = 0; j < 90; j++) { const u = j / 90 * TAU; px(q, X + Math.cos(u) * 18 - 1.5, Y + Math.sin(u) * 18 - 1.5, 4, 4, C[0]); } for (let j = 0; j < 90; j++) { const u = j / 90 * TAU; px(q, X + Math.cos(u) * 18 - 0.5, Y + Math.sin(u) * 18 - 0.5, 2, 2, Math.sin(u) < 0 ? C[3] : C[2]); } px(q, X - 3, Y - 3, 7, 7, C[0]); px(q, X - 2, Y - 2, 5, 5, '#d8a040'); px(q, X - 2, Y - 2, 5, 1, '#ffe8a0'); };
  const WHEELHANDS = [{ f: 15, s: 6, u: 52 }, { f: 15, s: -6, u: 60 }];
  // sat by a fire (js/area4-story.js camp), for the two camps
  const SIT = t => { const { pz, stn } = GC, p = gcFlat(pz({ st: stn(7, -1, 0.8, 0, [7, -3], [8, 3]), crouch: 0, leanF: 0.26, twist: 0, hR: { f: 11, s: 2, u: 63 }, hL: { f: 11, s: -2, u: 62 }, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 0 }); p.stt += Math.sin(t * TAU / 3.4) * 0.3; return p; };
  const crate = (q, x, y, w = 28, h = 11) => { px(q, x - w / 2 - 1, y - h - 1, w + 2, h + 2, '#1a1014'); for (let j = 0; j < h; j++) px(q, x - w / 2, y - h + j, w, 1, j < 2 ? '#c89058' : j % 4 === 3 ? '#4c3020' : '#8c5c38'); px(q, x - w / 2, y - h, 3, h, '#a87040'); px(q, x + w / 2 - 3, y - h, 3, h, '#6c4428'); };
  const hero2 = (p, n, k) => (k > 0 ? poseMix(p, SIS_POSES[n] || SIS_POSES.idle, k) : p);

  // ================================================================ the quay: everybody has brought something
  scene('a5Quay', {
    FIELD: 'pierface', stowRapier: true, noBlade: true, OTHERS: ['sister', 'rival', 'porter', 'host', 'harbourmaster', 'pilot'], FROM: 'stand', FIRST: 3.0, FOCUS: 380, Z: 1.5, TAIL: 0.8, WAIT: { soup: 0.9, chart: 0.3, why: 0.4 }, B: [308, 52],
    AT: { hero: [262, 292], sister: [314, 278], mage: [206, 308], duelist: [184, 264], archer: [158, 283], healer: [126, 299], rival: [458, 176], porter: [404, 290], host: [462, 280], harbourmaster: [540, 292], pilot: [590, 278] },
    piano(t) { const a = this.eAt('pier2', -0.2); return { a, u: clamp((t - a) / 0.75, 0, 1) }; },
    dip(t) { const u = t - this.piano(t).a - 0.75; return u < 0 ? 0 : 7 * Math.exp(-u * 1.5) * Math.cos(u * 5.2) + 1.5; },
    bob(t) { return this.dip(t) + 1.2 * Math.sin(t * 1.1); },
    face(k, t) { return k === 'sister' ? (t > this.sAt('wed', -0.2) && t < this.sAt('chart') ? 1 : t > this.sAt('love', -0.4) ? 1 : 1) : null; },
    ways() { const w = this.sAt('wed', -1.2), c = this.sAt('chart', -1.3), n = this.sAt('name', -1.2); return { sister: [[w, 314, 278], [w + 1.1, 434, 286], [this.sAt('chart'), 434, 286], [this.sAt('chart', 1.4), 330, 280]], harbourmaster: [[c, 540, 292], [c + 1.5, 372, 296], [this.sAt('left', -0.2), 372, 296], [this.sAt('left', 1.4), 500, 294], [n, 500, 294], [n + 1.4, 390, 292]], pilot: [[this.sAt('left', -0.9), 590, 278], [this.sAt('left', 0.7), 424, 284]], porter: [[this.eAt('pier2', 0.9), 404, 290], [this.eAt('pier2', 2.8), 560, 284]], host: [[c, 462, 280], [c + 1.3, 536, 276]] }; },
    place(k, t) { const C = this.where(k, t); if (k === 'rival') { const step = on01(t, this.eAt('room', -0.7), 0.72), x = 150 + 24 * step; C.lift = 4 * Math.sin(step * Math.PI); C.x = this.B[0] + x; C.y = this.B[1] + deckY(x) + this.bob(t); C.dir = -1; } if (k === 'sister') C.lift = hop(t - this.sAt('hasnt'), 10, 2); return C; },
    acts() { const p = this.piano(0).a; return { porter: [[0, 'idle', 0], [p - 0.5, 'arR', 0.35], [p + 0.05, 'idle', 0.18]], host: [[0, 'idle', 0], [this.sAt('soup'), 'bow', 0.4], [this.sAt('soup', 1.6), 'bowB', 0.3], [this.eAt('soup'), 'idle', 0.4]], harbourmaster: [[0, 'idle', 0], [this.sAt('chart', 0.4), 'ltA', 0.35], [this.eAt('chart'), 'flTell', 0.3], [this.sAt('drew'), 'idle', 0.4], [this.sAt('out'), 'flTell', 0.2], [this.eAt('out'), 'idle', 0.4], [this.sAt('name'), 'wsB', 0.15], [this.sAt('name', 1.2), 'ltA', 0.3]], pilot: [[0, 'idle', 0], [this.sAt('left'), 'arU', 0.35], [this.sAt('oh', -0.3), 'arU', 0], [this.sAt('oh', 0.8), 'idle', 1.0], [this.eAt('best', -1.0), 'arH', 0.3], [this.eAt('best', 0.2), 'idle', 0.4]], rival: [[0, 'idle', 0], [this.sAt('love', -0.1), 'poseA', 0.3], [this.sAt('now'), 'poseD', 0.3], [this.eAt('now', 0.4), 'idle', 0.4]], sister: [[0, 'idle', 0], [this.sAt('wed'), 'bounce', 0.2], [this.eAt('wed'), 'idle', 0.3], [this.sAt('hasnt'), 'hopA', 0.12], [this.sAt('hasnt', 0.9), 'up', 0.2]] }; },
    shots() { const w = this.sAt('why', -0.5); return [[0, 340, 190, 1.05], [2.6, 350, 226, 1.35], [this.sAt('pier2'), 366, 220, 1.42], [this.sAt('soup', -0.6), 410, 228, 1.6], [this.sAt('chart', -0.4), 330, 236, 1.65], [this.sAt('out'), 330, 234, 1.75], [this.sAt('left', -0.4), 390, 226, 1.6], [this.sAt('oh'), 400, 224, 1.8], [w, 340, 200, 1.35], [this.sAt('love', -0.3), 430, 160, 1.95], [this.sAt('name', -0.6), 380, 218, 1.5], [this.sAt('hasnt'), 360, 226, 1.7]]; },
    under(q, t) { A4_SCENES.a4Sea.sea(q, t, { sea: -60 }); const b = this.bob(t); boat(q, this.B[0], this.B[1] + b, { set: 0, parts: [] }); const { u } = this.piano(t); if (u >= 1) this.upright(q, this.B[0] + 74, this.B[1] + deckY(74) + b - 2); void t; },
    extras(t) { return [{ at: { x: 400, y: 205 }, st: null, a: 1, after: q => hull(q, this.B[0], this.B[1] + this.bob(t), { set: 0, parts: [] }) }]; },
    upright(q, x, y) { const f = (a, b, w, h, c) => px(q, x + a, y + b, w, h, c); f(-19, -34, 38, 35, '#180c10'); f(-18, -33, 36, 33, '#5c2c20'); f(-18, -33, 36, 2, '#b06840'); f(-15, -29, 13, 9, '#7c4028'); f(2, -29, 13, 9, '#7c4028'); f(-15, -29, 13, 1, '#a86040'); f(2, -29, 13, 1, '#a86040'); f(-21, -17, 42, 6, '#180c10'); f(-20, -16, 40, 3, '#f8f0dc'); for (let i = 0; i < 13; i++) { f(-18 + i * 3, -16, 1, 3, '#9c948c'); if (i % 7 !== 2 && i % 7 !== 6) f(-17 + i * 3, -16, 2, 2, '#1c1420'); } f(-20, -13, 40, 2, '#8c4c30'); f(-17, -11, 3, 11, '#7c4028'); f(14, -11, 3, 11, '#7c4028'); f(-4, -4, 8, 1, '#e8b850'); f(-10, -35, 5, 1, '#f0d890'); f(6, -36, 3, 3, '#ffd070'); },
    over(q, t) {
      const { a, u } = this.piano(t), C = this.P.porter; if (u <= 0 && C) this.upright(q, C.x - 26, C.y + 2 - 1.2 * Math.abs(Math.sin(t * 1.4))); else if (u < 1 && C) this.upright(q, lerp(378, this.B[0] + 74, u), lerp(290, this.B[1] + deckY(74), u) - 70 * Math.sin(Math.PI * u));
      if (t > a + 0.75 && t < a + 2.2) for (let i = 0; i < 5; i++) { const v = t - a - 0.75 - i * 0.12; if (v < 0 || v > 1.1) continue; q.globalAlpha = 1 - v / 1.1; const x = this.B[0] + 60 + i * 9 + 6 * Math.sin(v * 6 + i), y = this.B[1] + 78 - 34 * v; px(q, x, y, 3, 2, '#ffe8b0'); px(q, x + 2, y - 6, 1, 7, '#ffe8b0'); } q.globalAlpha = 1;
      // the chart: a clean sheet of paper, the size of a table. He rolls it up and throws it over, and it's caught and opened
      const h = this.sAt('chart', 0.6), g = this.sAt('blank', -0.5), k = this.LINES[this.li('blank')].who, own = clamp((t - g + 0.42) / 0.55, 0, 1), H = this.P.harbourmaster, T = this.P[k]; if (t > h && H && T && t < this.sAt('love')) { const x = lerp(H.x - 14, T.x + 15, own), y = lerp(H.y - 30, T.y - 28, own) - 34 * Math.sin(Math.PI * own); q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(-TAU * own); this.paper(q, 0, 0, 22 - 17 * on01(t, g - 0.64, 0.2) * (1 - on01(t, g + 0.17, 0.25)), 16); q.restore(); }
    },
    cuesOf() { const a = this.piano(0).a; return [['g', 1.0, 'pltStep'], ['p', a, 'hvCreak'], ['p1', a + 0.75, 'edgHeavy'], ['p2', a + 0.77, 'a5Piano'], ['bell', this.sAt('left'), 'pltBell'], ['wr', this.sAt('chart', 0.5), 'hbmTick']]; },
  });

  // ================================================================ one finger, very carefully
  scene('a5Push', {
    cutaways(t) {
      const T = this.TM();
      this.blendShot(t, T.cut, 0.15);
      this.blendShot(t, T.back, 0.2);
      this.blendShot(t, T.end, 0.36);
    },
    FIELD: 'pierface', OTHERS: ['sister', 'rival', 'pilot', 'harbourmaster', 'host', 'porter'], FROM: 'stand', FIRST: 1.8, FOCUS: 300, Z: 1.4, TAIL: 3.6, B: [300, 52], WAIT: { did: 0.5 },
    AT: { pilot: [436, 288], harbourmaster: [482, 292], host: [534, 282], porter: [582, 290], hero: [0, 0], sister: [0, 0], mage: [0, 0], duelist: [0, 0], archer: [0, 0], healer: [0, 0], rival: [0, 0] },
    ON: { hero: 46, mage: 72, archer: 96, healer: 122, duelist: 146, rival: 168, sister: 190 },
    TM() { const g = this.eAt('gent', -0.1); return { come: this.sAt('look', -1.4), near: this.sAt('gent', -0.2), touch: g + 0.55, go: g + 0.72, cut: g + 1.35, back: this.sAt('wave', -0.9), end: this.sAt('big', 0.9) }; },
    away(t) { const T = this.TM(), u = t - T.go; return u < 0 ? 0 : 40 * u + 1500 * u * u; },
    bob(t) { const T = this.TM(), u = t - T.go; return 1.2 * Math.sin(t * 1.1) + (u > 0 ? -26 * Math.min(1, u * 2) : 2.5 * on01(t, T.touch - 0.2, 0.2)); },
    place(k, t) { const C = this.where(k, t); if (this.ON[k]) { const i = this.ON[k], u = t - this.TM().go; C.x = this.B[0] + i + this.away(t); C.y = this.B[1] + deckY(i) + this.bob(t); C.dir = k === 'sister' ? (t > this.sAt('look', -0.3) ? -1 : 1) : t > this.sAt('look', -0.3) && k !== 'hero' ? -1 : k === 'hero' && t > this.sAt('look') ? -1 : 1; if (u > 0) C.a = u < 1.2 ? 1 : 0; } else C.dir = t > this.TM().go + 0.3 ? 1 : -1; return C; },
    heroAt(t) { const h = Up.heroAt.call(this, t), C = this.place('hero', t); h.x = C.x; h.y = C.y; h.ang = C.dir < 0 ? Math.PI : 0; return h; },          // (his place on the deck, like everybody's: he used to be left off the boat)
    touch(p, k, t) { const u = t - this.TM().go; if (this.ON[k] && u > -0.05 && 'lean' in p) { const w = clamp((u + 0.05) / 0.12, 0, 1); p.lean -= 9 * w; p.tip -= 12 * w; } },
    heroDo(p, S, t) { const w = this.ev(t, this.sAt('gent', -0.3), this.TM().go + 2, 0.3, 0.4), f = on01(t, this.TM().go, 0.12); if (w > 0) p = poseMix(p, this.heroFlat(S.st, { f: 16, s: 6, u: 54 }, { f: 15, s: -6, u: 50 }, 0.06), w); return f > 0 ? poseMix(p, this.heroFlat(S.st, { f: 12, s: 9, u: 88 }, { f: 10, s: -10, u: 84 }, -0.3), f) : p; },
    acts() { const T = this.TM(); return { pilot: [[0, 'idle', 0], [this.sAt('look', -0.1), 'arU', 0.3], [this.eAt('look', 0.3), 'idle', 0.4], [this.sAt('back', 0.1), 'fWave', 0.3]], harbourmaster: [[0, 'idle', 0], [this.sAt('wave', 0.2), 'flTell', 0.4], [this.sAt('back', 0.8), 'flTell', 0], [this.sAt('back', 1.2), 'wsB', 0.4]], host: [[0, 'idle', 0], [this.sAt('back'), 'bow', 0.4]], porter: [[0, 'idle', 0], [T.back, 'arR', 0.4]], sister: [[0, 'up', 0], [this.sAt('look'), 'idle', 0.3], [T.go, 'hopA', 0.1]], rival: [[0, 'idle', 0], [T.go, 'hurt', 0.12]] }; },
    shots() { const T = this.TM(); return [[0, 390, 190, 1.25], [this.sAt('did', -0.4), 390, 186, 1.6], [this.eAt('did'), 390, 186, 1.6], [this.sAt('look', -0.2), 340, 190, 1.05], [this.sAt('fing', 0.2), 300, 178, 1.2], [T.near, 280, 180, 1.3], [T.touch, 292, 184, 1.75], [T.go + 0.2, 330, 180, 1.2], [T.back, 470, 220, 1.35], [T.end, 480, 230, 1.6]]; },
    wide(t) { const T = this.TM(); if (t < T.cut || (t >= T.back && t < T.end)) return null; const s = t - T.cut, e = t >= T.end, f = (q, w) => { A5V.waving = e ? on01(t, T.end + 0.2, 2.4) : 0; A5V.dusk(q, w); A5V.skips(q, w, s + 0.12); }; f.deaf = t < T.cut + 2.6; f.z = e ? 1.0 + 0.9 * on01(t, T.end, 5) : 1.0; f.x = e ? lerp(320, 170, on01(t, T.end, 5)) : 320; f.y = e ? 150 : 180; return f; },
    under(q, t) { A4_SCENES.a4Sea.sea(q, t, { sea: -60 }); const T = this.TM(), b = this.bob(t), x = this.B[0] + this.away(t); if (x < 760) boat(q, x, this.B[1] + b, { set: 1 }); if (t < T.come + 0 || t > T.back) { if (t > T.back) A5V.mini(q, 404, 183, 7, t, { bob: 0 }); return; }
      // the hand: out of the left, a town's length of arm behind it, and one finger
      const R = this.gp = this.gp || {}, c = on01(t, T.come, 1.9), n = on01(t, T.near, T.touch - 0.35 - T.near), draw = this.ev(t, T.touch - 0.35, T.touch - 0.02, 0.2, 0.06), hit = on01(t, T.go - 0.06, 0.1), gone = on01(t, T.go + 0.35, 1.4), wob = 2.2 * Math.sin(t * 2.1) * (1 - hit), tx = lerp(-150, 236, c) + 58 * n - 16 * draw + 34 * hit - 330 * gone, ty = 172 + wob - 26 * (1 - n) * c;
      handL(q, R, tx, ty); },
    extras(t) { const x = this.B[0] + this.away(t); return x > 760 ? [] : [{ at: { x: 400, y: 206 }, st: null, a: 1, after: q => { hull(q, x, this.B[1] + this.bob(t), { set: 1 }); this.kick(q, t); } }]; },
    kick(q, t) { const u = t - this.TM().go; if (u < 0 || u > 0.8) return; for (let i = 0; i < 90; i++) { const H = j => hash2(i, j, 6901), v = u * (0.8 + H(1)); q.globalAlpha = 1 - u / 0.8; px(q, 306 + this.away(t) * H(2) - 120 * v * H(3), 206 - 240 * v * (0.5 + 0.5 * H(4)) + 420 * v * v, 2 + 2 * H(5), 2 + 2 * H(5), i % 3 ? '#e8fbf6' : '#8cd0cc'); } q.globalAlpha = 1; },
    cuesOf() { const T = this.TM(); return [['rope', this.sAt('did', -0.5), 'hvCreak'], ['come', T.come, 'hbmRumble'], ['c2', T.come + 1.0, 'hvCreak'], ['tap', T.touch, 'edgHeavy'], ['go', T.go, 'a5Skim'], ['s1', T.cut + 0.45, 'pltIn'], ['s2', T.cut + 1.0, 'pltIn'], ['s3', T.cut + 1.5, 'pltIn'], ['horn', T.end + 0.6, 'hbmHorn'], ['bell', this.sAt('back'), 'pltBell']]; },
  });

  // ================================================================ act 1: stars all the way down
  scene('a5Stars', {
    stowRapier:true,
    cutaways(t) { this.blendShot(t, this.sAt('hear', -2), 0.42); this.blendShot(t,this.sAt('miss',-0.4),0.38); },
    FIELD: 'opensea', OTHERS: ['sister', 'rival'], FROM: 'stand', FIRST: 3.4, FOCUS: 300, Z: 1.7, TAIL: 3.0, AT: { hero: [312, 262], sister: [176, 232], mage: [236, 238], duelist: [470, 264], archer: [352, 250], healer: [428, 252], rival: [394, 238] }, WAIT: { hat: 0.7 },
    sea(q, t) { return A5V.sky(q, t, { calm: true, pan: t * 0.6 + 900 }); },
    face(k, t) { if(t >= this.sAt('shh',0.1) && k!=='sister') return k==='hero' && t>=this.sAt('again') ? 1 : -1; return k === 'healer' && t>=this.sAt('port') ? -1 : k === 'rival' ? 1 : k === 'sister' ? (t > this.sAt('shh', -0.2) ? 1 : -1) : k === 'mage' ? (t > this.sAt('sky') && t < this.sAt('got') ? 1 : -1) : k === 'archer' || k === 'healer' ? 1 : k === 'duelist' ? -1 : t > this.sAt('fine', -1.5) ? 1 : -1; },
    ways() {
      if (!this.here('duelist')) return {};
      const a=this.sAt('port',-0.6), b=this.sAt('side',-0.7);
      return { duelist:[[a,470,264],[a+1.25,422,252]], healer:[[a,428,252],[a+0.9,453,260]],
        rival:[[b,394,238],[b+0.7,396,245]] };
    },
    hands:{coat:['duelist',{tip:-6,lEx:12,lEy:-24,lHx:14,lHy:-35}]},
    place(k, t) { const C = this.where(k, t); if (k === 'sister') C.lift = hop(t - this.sAt('got'), 6, 1); return C; },
    acts() { return { sister: [[0, 'kneel', 0], [this.sAt('got'), 'up', 0.2], [this.sAt('leaf'), 'idle', 0.4], [this.eAt('leaf', 0.6), 'kneel', 0.4], [this.sAt('shh', -0.2), 'idle', 0.3]], rival: [[0, 'settle', 0]] }; },
    touch(p, k, t) { if(k==='duelist') p.wa=lerp(p.wa??70,83,this.up(t,this.sAt('port',-0.6),0.7)); if (k === 'rival') { p.tip += 7; p.lean += 1; p.drop = 1; } if (k === 'mage' && t < this.sAt('got')) { p.tip += 9; p.lean += 2; } },
    shots() { return [[0, 330, 150, 1.0], [3.2, 270, 186, 1.35], [this.sAt('sky', -0.2), 226, 194, 1.7], [this.sAt('got'), 200, 196, 1.95], [this.eAt('leaf'), 206, 196, 1.95], [this.sAt(this.any('hat', 'moved'), -0.3), 408, 214, 1.8], [this.sAt('moved'), 392, 204, 1.9], [this.sAt('stop'), 392, 194, 2.15], [this.sAt('port'),406,207,1.85], [this.sAt('side'),405,207,1.94], [this.sAt('shh', -0.2), 270, 196, 1.45], [this.sAt('miss'),245,198,1.8], [this.sAt('name'),297,203,1.4]]; },
    wide(t) { const a = this.sAt('hear', -2.0); if (t < a || t >= this.sAt('miss',-0.4)) return null; const s = t - a, f = (q, w) => { A5V.calm(q, w, { sway: 0.5 }); A5V.mini(q, 320, 170, 46, w); }; f.z = 2.2 - 1.2 * on01(t, a, this.sAt('miss') - a - 0.4); f.y = 168; void s; return f; },
    over(q, t) {
      this.held(q, 'rival', (x, y) => { for (let i = 0; i < 30; i++) px(q, lerp(x + 9, 371, i / 29), lerp(y - 26, 150, i / 29), 2, 1, i % 3 ? '#c8a070' : '#8c6844'); });
      if (this.li('hat') >= 0 && t > this.sAt('hat', -1.2)) this.cap(q, 'duelist');
      this.held(q, 'sister', (x, y) => { const a = this.sAt('got', 0.1), b = this.sAt('leaf'); if (t < this.sAt('got', -0.6)) { for (let i = 0; i < 4; i++) px(q, x - 16 - i, y - 14 + i * 2, 2, 2, '#ffd8c0'); return; } if (t > a && t < this.eAt('leaf')) { const X = x - 8, Y = y - 44; if (t < b) { lamp(q, X, Y, 14 + 2 * Math.sin(t * 11), t); px(q, X - 1, Y - 1, 3, 3, '#ffffff'); px(q, X - 4, Y, 9, 1, '#e8f0ff'); px(q, X, Y - 4, 1, 9, '#e8f0ff'); } else { px(q, X - 3, Y - 1, 7, 3, '#4c7c3c'); px(q, X - 2, Y - 2, 5, 1, '#8cc05c'); px(q, X - 5, Y, 12, 1, '#2c4c28'); } for (let i = 0; i < 6; i++) { const u = (t * 1.6 + i * 0.17) % 1; q.globalAlpha = 1 - u; px(q, X + (i % 3) - 1, Y + 4 + 26 * u * u, 1, 2, '#a8d0f0'); } q.globalAlpha = 1; } });
    },
    glows() { return [{ x: 372, y: 66, r: 200, soft: 40, col: [255, 196, 120], a: 0.3 }]; },
    cuesOf() { return [['w', 0.6, 'a5Lap'], ['w2', 5, 'a5Lap'], ['in', this.sAt('got', -0.3), 'pltStep'], ['w3', this.sAt('hear', -1.6), 'a5Lap'], ['w4', this.sAt('loud', 1), 'a5Lap']]; },
  });

  // ================================================================ act 1's first fire: the same star
  scene('a5Star', {
    FIELD: 'opensea', OTHERS: ['sister'], FROM: 'stand', FIRST: 4.0, FOCUS: 270, Z: 2.0, TAIL: 4.0, AT: { hero: [92, 254], sister: [310, 236], mage: [478, 252], duelist: [548, 262], archer: [444, 266], healer: [516, 242] }, NIGHT: 'a',
    who() { return this.LINES[0].who; },
    TM() { const s = this.sAt('budge', -1.5); return { drop: s, turn: this.eAt('ages', 1.0) }; },
    ways() { const k = this.who(), T = this.TM(), W = { sister: [[T.drop + 0.55, 310, 236], [T.drop + 1.9, 122, 250]], hero: [[this.sAt('budge', 0.1), 92, 254], [this.sAt('budge', 0.45), 68, 258]] }; if (k !== 'sister') { const l = this.eAt('late', 0.6); W[k] = [[-1, 158, 262], [l, 158, 262], [this.eAt('thx', 0.1), 158, 262], [this.eAt('thx', 1.95), 270, 270]]; } return W; },
    place(k, t) { const C = this.where(k, t), T = this.TM(); if (k === 'sister') { const u = clamp((t - T.drop) / 0.5, 0, 1); C.lift = 128 * (1 - u * u) + (u >= 1 ? hop(t - T.drop - 0.5, 4, 1, 0.24) : 0); C.a = 1; } return C; },
    face(k, t) {
      if (k === 'hero') {
        const thanks = this.who() !== 'sister' && t > this.sAt('dots', -0.2) && t < this.eAt('thx');
        return thanks || t > this.sAt('budge',0.5) ? 1 : -1;
      }
      return k !== 'sister' && k === this.who() && t > this.eAt('thx') ? 1 : -1;
    },
    acts() { const T = this.TM(); return { sister: [[0, 'kneel', 0], [T.drop, 'hopA', 0.1], [T.drop + 0.5, 'land', 0.06], [T.drop + 0.8, 'idle', 0.25], [this.sAt('budge', 0.05), 'bounce', 0.12], [this.sAt('budge', 0.7), 'idle', 0.3], [T.turn, 'ready', 0.3], [T.turn + 1.9, 'idle', 0.5]] }; },
    sits(k,t) { return k === this.who() ? 1 - on01(t,this.eAt('thx',-0.58),0.6) : 1; },
    touch(p, k, t) { if (this.MEMBERS.includes(k) && k !== this.who() && 'tip' in p) { p.tip += 17; p.drop += 0.6 * Math.sin(t * 1.3 + k.length); } void t; },
    heroDo(p, S, t) { const T = this.TM(), off = on01(t, this.sAt('budge', 0.1), 0.4); return poseMix(p, this.heroFlat(S.st, WHEELHANDS[0], WHEELHANDS[1], 0.1), 1 - off * 0.9); void T; },
    // the wheel is hard over, and the sky goes round; till somebody straightens it
    turned(t) { const T = this.TM(), v = 13; if (t < T.turn) return v * t; const u = Math.min(t - T.turn, 2.2); return v * T.turn + v * (u - u * u / 4.4); },
    sea(q, t) { return A5V.sky(q, t, { calm: true, pan: this.turned(t) + 360 - 40 - 200 - this.turned(this.sAt('dog', 0.4)) }); },
    roll(t) { return 0.022 * (1 - on01(t, this.TM().turn, 2.4)) + 0.004 * Math.sin(t * 0.8); },
    under(q, t) { const T = this.TM(), a = 1.1 - 3.6 * on01(t, T.turn, 1.7) + 0.02 * Math.sin(t * 2); wheel(q, a); },
    shots() { const T = this.TM(); return [[0, 330, 120, 1.0], [3.6, 160, 196, 1.6], [this.sAt('dog', -0.2), 180, 176, 1.3], [this.sAt('dots', -0.2), 150, 206, 1.85], [this.eAt(this.any('thx', 'dots')), 150, 206, 1.85], [T.drop, 200, 170, 1.45], [this.sAt('budge'), 128, 208, 1.95], [this.eAt('ages'), 128, 208, 1.95], [T.turn + 2, 150, 160, 1.2], [this.sAt('bed', -0.4), 130, 200, 1.75], [this.eAt('four'), 130, 200, 1.75], [this.len, 150, 130, 1.15]]; },
    over(q, t) { const k = this.who(); if (k !== 'sister') this.held(q, k, (x, y, d) => { const f = on01(t, this.sAt('late', -1.2), 0.6); if (f < 1) this.paper(q, x + d * 13, y - 17, 22 - 12 * f, 13 - 7 * f); else if (t < this.sAt('late', 0.3)) this.paper(q, x + d * 10, y - 18, 8, 5); }); this.held(q, 'sister', (x, y) => { if (t < this.TM().drop) for (let i = 0; i < 9; i++) px(q, x - 20 + i * 5, y - 2 - i, 5, 1, '#8c6844'); }); },
    glows() { return [{ x: 372, y: 66, r: 210, soft: 40, col: [255, 196, 120], a: 0.3 }]; },
    cuesOf() { const T = this.TM(); return [['w', 1, 'a5Lap'], ['w2', 7, 'a5Lap'], ['cr', 3, 'hvCreak'], ['dr', T.drop + 0.48, 'pltStep'], ['bump', this.sAt('budge', 0.12), 'edgHeavy'], ['wh', T.turn, 'a5Wheel'], ['wh2', T.turn + 0.8, 'a5Wheel'], ['w3', T.turn + 3, 'a5Lap']]; },
  });

  // ================================================================ before the Whaler: something under them
  scene('a5Eye', {
    cutaways(t) {
      const T = this.TM();
      this.blendShot(t, T.up, 0.18);
      this.blendShot(t, T.back, 0.16);
      this.blendShot(t, T.wide, 0.22);
      this.blendShot(t, T.nose, 0.23);
    },
    OTHERS: ['sister', 'rival', 'whaler'], FROM: 'stand', FIRST: 2.6, FOCUS: 300, Z: 1.6, TAIL: 0.8, AT: { hero: [300, 264], sister: [214, 236], mage: [250, 248], duelist: [390, 260], archer: [344, 250], healer: [434, 250], rival: [396, 236], whaler: [452, 288] }, WAIT: { door: 0.2 },
    TM() { return { up: this.sAt('under', -0.4), open: this.sAt('eye', -1.4), back: this.eAt('eye', 0.5), rise: this.eAt('likes', -0.5), wide: this.sAt('that', -3.2), nose: this.sAt('put', -0.35) }; },
    fieldAt(t) { return t > this.TM().nose ? 'whaleback' : 'opensea'; },
    sea(q, t) { const T = this.TM(), r = clamp((t - T.rise) / 1.1, 0, 1), g = this.ev(t, this.sAt('green', -1.6), T.nose, 2.4, 0.2); A5V.sky(q, t, { calm: t < T.rise, pan: 200, low: Math.round(74 * r * r) }); if (g > 0) { const HZ = OSEA.hz + 74 * r * r, x1 = -60 + 760 * on01(t, this.sAt('green', -1.6), 5.5); for (let y = Math.round(HZ); y < 214; y++) { const d = (y - HZ) / 90; for (let i = 0; i < 9; i++) { const X = (hash2(i, y, 6911) * 700 + t * 9 * (y % 2 ? 1 : -1)) % 700; if (X > x1) continue; q.globalAlpha = g * (0.24 + 0.3 * d); px(q, X, y, 30 + 60 * d, 1, i % 3 ? '#1c7c68' : '#4cc8a0'); } } q.globalAlpha = 1; } return true; },
    ways() { const T = this.TM(), n = T.nose; return { hero: [[n, 300, 264], [n, 250, 290]], sister: [[n, 214, 236], [n, 292, 276]], mage: [[n, 250, 248], [n, 204, 306]], duelist: [[n, 390, 260], [n, 176, 266]], archer: [[n, 344, 250], [n, 226, 272]], healer: [[n, 434, 250], [n, 142, 300]], rival: [[n, 396, 236], [n, 120, 278]], whaler: [[-1, 700, 286], [n + 0.2, 640, 284], [this.sAt('nine', -0.2), 416, 288]] }; },
    place(k, t) { const C = this.where(k, t), T = this.TM(), u = t - T.rise; if (u > 0 && t < T.nose) C.lift = 26 * Math.max(0, Math.sin(clamp((u - 0.55) / 0.5, 0, 1) * Math.PI)); if (k === 'whaler' && t < T.nose) C.a = 0; return C; },
    face(k, t) { return k === 'whaler' ? -1 : k === 'rival' ? 1 : t > this.TM().nose ? 1 : k === 'duelist' || k === 'healer' || k === 'archer' ? -1 : null; },
    acts() { const T = this.TM(); return { sister: [[0, 'kneel', 0], [T.back, 'idle', 0.3], [this.sAt('likes'), 'hopA', 0.14], [this.sAt('likes', 0.6), 'up', 0.2], [T.rise + 0.1, 'braced', 0.2], [T.nose, 'idle', 0], [this.sAt('nice'), 'bounce', 0.2], [this.eAt('nice'), 'idle', 0.3], [this.sAt('line'), 'braced', 0.24]], rival: [[0, 'settle', 0], [T.rise, 'hurt', 0.2], [T.nose, 'settle', 0]], whaler: [[0, 'shout', 0], [this.sAt('nine'), 'talk', 0.3], [this.sAt('nots'), 'shout', 0.2], [this.sAt('line'), 'idle', 0.23], [this.sAt('dare'), 'shout', 0.18]] }; },
    touch(p, k, t) { const T = this.TM(), w = this.ev(t, T.rise + 0.05, T.nose, 0.3, 0.01); if (w > 0 && this.MEMBERS.includes(k) && 'lean' in p) { p.lean += 4 * w; p.tip += 6 * w; if ('drop' in p) p.drop += 5 * w; } },
    heroDo(p, S, t) { const T = this.TM(), h = this.ev(t, this.sAt('sword', -0.4), T.rise, 0.4, 0.2), w = this.ev(t, T.rise, T.nose, 0.25, 0.01); if (h > 0) p = poseMix(p, this.heroFlat(S.st, { f: 9, s: -3, u: 78 }, this.SIDE_L, 0.02), h); return w > 0 ? poseMix(p, this.heroFlat(S.st, { f: 15, s: 9, u: 34 }, { f: 13, s: -9, u: 32 }, 0.3), w) : p; },
    roll(t) { const T = this.TM(), u = t - T.rise; return u > 0 && t < T.wide ? -0.07 * Math.sin(clamp(u / 1.2, 0, 1) * Math.PI * 0.9) : 0.006 * Math.sin(t); },
    shots() { const T = this.TM(), e = 0.004; return [[0, 320, 160, 1.1], [2.4, 280, 192, 1.55], [T.up - e, 270, 196, 1.6], [T.back, 320, 196, 1.75], [this.sAt('likes', -0.2), 260, 196, 1.7], [T.rise, 290, 190, 1.4], [T.rise + 1.2, 320, 176, 1.05], [T.nose - e, 320, 176, 1.05], [T.nose, 280, 224, 1.35], [this.sAt('nine'), 340, 236, 1.6], [this.sAt('line'), 328, 222, 1.4], [this.len, 328, 228, 1.48]]; },
    wide(t) {
      const T = this.TM(); if (t >= T.up && t < T.back) { const s = t < T.open ? Math.min(2.7, t - T.up) : 2.7 + (t - T.open), f = (q, w) => A5V.eye(q, w, s); f.z = 1.05 + 0.25 * on01(t, T.open - 1, 3); f.deaf = t > T.open - 0.4 && t < T.open + 1.6; return f; }
      if (t >= T.wide && t < T.nose) { const s = t - T.wide, k = on01(t, T.wide - 0.4, 2.6), top = 172 - 66 * k, f = (q, w) => { A5V.calm(q, w, { sway: 2 }); A5V.nose(q, 280, top, 168, w, { shut: s > 2.7 && s < 2.86 }); A5V.mini(q, 280, top + 12, 74, w, { water: 0, tilt: -5 + 4 * Math.sin(s * 2.1) * Math.exp(-s * 0.4), bob: 0 }); const d = clamp((t - this.sAt('that', -1.4)) / 7, 0, 1); if (d > 0) A5V.door(q, 690 - 230 * d, 196, w, { row: 1 }); }; f.z = 1.25; f.x = 340; f.y = 140; f.deaf = s < 2.4; return f; } return null;
    },
    glows(t) { const T = this.TM(); if (t < T.back || t > T.nose) return []; const g = 0.5 * on01(t, T.back, 0.6); return [{ x: 230, y: 214, r: 260, soft: 90, col: [90, 230, 180], a: g }]; },
    over(q, t) {
      const H = this.heroHand(), T = this.TM(), k = this.ev(t, this.sAt('sword', -0.2), T.rise, 0.4, 0.2);
      if (H && k > 0) lamp(q, H.x, H.y - 8, 22 * k, t);
      const age = t - this.sAt('line', -0.6);
      if (age < 0) return;
      const pull = on01(age, 0, 1.25);
      for (let x = 0; x < AW; x++) {
        const y = 304 - 0.04*x + 29*(1-pull)*Math.sin(Math.PI*x/AW) + 3*Math.sin(age*16+x/24)*Math.exp(-age);
        px(q,x,y,1,3,'#402637'); px(q,x,y+1,1,1,x%5 ? '#deb16b' : '#926040');
      }
    },
    cuesOf() { const T = this.TM(); return [['lo', this.sAt('green', -1.2), 'a5Under'], ['lo2', T.up + 0.6, 'a5Under'], ['eye', T.open, 'a5Under'], ['blink', T.open + 3.6, 'pltStep'], ['rise', T.rise, 'hbmRumble'], ['rise2', T.rise + 0.3, 'pltIn'], ['cr', T.rise + 0.7, 'hvCreak'], ['nose', T.wide + 0.1, 'pltIn'], ['nose2', T.wide + 1.2, 'a5Whale']]; },
  });

  // ================================================================ after him: it never keeps it
  scene('a5Stubborn', {
    cutaways(t) {
      const T = this.TM();
      if (!this.deck) this.blendShot(t, T.sea, 0.2);
      this.blendShot(t, T.wide, 0.34);
    },
    OTHERS: ['sister', 'rival', 'whaler'], FROM: 'stand', FIRST: 3.0, FOCUS: 320, Z: 1.6, TAIL: 4.4, AT: { hero: [268, 290], sister: [322, 276], mage: [214, 306], duelist: [196, 266], archer: [238, 270], healer: [160, 298], rival: [130, 276], whaler: [414, 290] }, WAIT: { you: 0.3 },
    // (it starts wherever the fight stopped: on the whale's back, or on deck with the whale going along beside the boat)
    before() { const F = typeof View !== 'undefined' && View.F; this.deck = !(F && F.whlUp); }, cut() { return this.sAt('rope', -0.9); },
    TM() { return { sea: this.deck ? -1 : this.cut(), wide: this.sAt('lot', -0.7) }; },
    fieldAt(t) { return t > this.TM().sea ? 'opensea' : 'whaleback'; },
    gave(t) { return clamp((t - 1.2) / 0.9, 0, 1); },
    far(t) { return 0.02 + 0.05 * on01(t, this.sAt('look', -2.6), this.len - this.sAt('look')); },
    sea(q, t) { const r = A5V.sky(q, t, { calm: true, pan: 300, city: this.far(t) * on01(t, this.sAt('look', -2.4), 2.0) + 0.0001 }); if (this.deck) this.back(q, 548, 172, t); return r; },
    ways() { const n = this.TM().sea, l = this.sAt('look', -0.6); return { hero: [[n, 268, 290], [n, 346, 258]], sister: [[n, 322, 276], [n, 420, 256], [l, 420, 256], [l + 0.8, 524, 232]], mage: [[n, 214, 306], [n, 296, 264]], duelist: [[n, 196, 266], [n, 262, 246]], archer: [[n, 238, 270], [n, 386, 244]], healer: [[n, 160, 298], [n, 226, 262]], rival: [[n, 130, 276], [n, 396, 238]], whaler: [[n, 414, 290], [n, 470, 262]] }; },
    face(k, t) { return k === 'whaler' ? (t > this.sAt('look', 0.4) ? 1 : -1) : k === 'rival' ? 1 : null; },
    place(k, t) { const C = this.where(k, t), l = this.sAt('look', 0.2); if (k === 'sister') C.lift = 15 * on01(t, l, 0.25) + hop(t - this.sAt('look', 0.6), 7, 3); return C; },
    acts() { const s = this.sAt('look', 0.3); return { whaler: [[0, 'sit', 0], [this.sAt('every'), 'talk', 0.3], [this.eAt('every'), 'sit', 0.5], [this.sAt('rope'), 'talk', 0]], sister: [[0, 'idle', 0], [s, 'hopA', 0.12], [s + 1.4, 'up', 0.2]], rival: [[0, 'settle', 0]] }; },
    shots() { const T = this.TM(), e = 0.004, S = this.sAt.bind(this); if (this.deck) return [[0, 420, 176, 1.05], [2.6, 430, 204, 1.4], [S('fetch'), 410, 210, 1.6], [S('dots', -0.2), 462, 212, 1.95], [this.eAt('stub'), 462, 212, 1.95], [S('busy'), 452, 210, 1.75], [S('rope', -0.4), 452, 210, 1.75], [S('rope', 0.8), 410, 192, 1.35], [S('show'), 410, 206, 1.6], [S('look', -2), 440, 170, 1.15], [S('look', 0.5), 470, 176, 1.5]]; return [[0, 360, 176, 1.05], [2.6, 370, 226, 1.45], [this.sAt('fetch'), 340, 236, 1.65], [this.sAt('dots', -0.2), 400, 240, 2.0], [this.eAt('stub'), 400, 240, 2.0], [this.sAt('busy'), 390, 238, 1.8], [T.sea - e, 390, 238, 1.8], [T.sea, 400, 186, 1.2], [this.sAt('show'), 410, 206, 1.6], [this.sAt('look', -2), 440, 170, 1.15], [this.sAt('look', 0.5), 470, 176, 1.5]]; },
    wide(t) { const T = this.TM(); if (t < T.wide) return null; const s = t - T.wide, f = (q, w) => { A5V.calm(q, w); A5V.city(q, w, 0.03 + 0.05 * on01(t, T.wide, 6)); A5V.mini(q, 280, 226, 62, w); for (let i = 0; i < 80; i++) { const u = i / 79; px(q, 316 + 62 * u, 212 - 14 * u + 9 * Math.sin(Math.PI * u), 1, 1, i % 3 ? '#8c98a8' : '#dce4ec'); } this.back(q, 430, 206, w); }; f.z = 1.9 - 0.9 * on01(t, T.wide, 6); f.x = 340; f.y = 186; void s; return f; },
    // the top of the whale, going along in front, and its tail
    back(q, x, y, t) { for (let i = -56; i < 60; i++) { const h = 13 * Math.pow(Math.cos(i / 61 * 1.5), 0.8) + 0.8 * Math.sin(t * 1.4); for (let j = 0; j < h; j++) px(q, x + i, y - j, 1, 1, j > h - 1.6 ? '#a4dcd0' : j > h * 0.5 ? '#205c70' : '#0e283c'); } const up = 9 + 4 * Math.sin(t * 1.4); for (const d of [-1, 1]) for (let j = 0; j < 15; j++) px(q, x - 66 + d * j, y - up - 6 * Math.sin(j / 15 * 1.9), 1, 4 * Math.sin(Math.PI * Math.min(1, j / 15 + 0.12)) + 1, '#34808c'); for (let j = 0; j < up + 2; j++) px(q, x - 68, y - j, 5, 1, '#205c70'); for (let i = -70; i < 76; i += 3) { const n = Math.sin(i * 0.4 + t * 5); if (n > -0.3) px(q, x + i, y + n, 3, 1, '#c8ecf4'); } },
    over(q, t) {
      if (t > this.cut()) return; const g = this.gave(t), W = this.P.whaler; if (!W) return; const hx = W.x - 34, hy = W.y + 4, x = lerp(556, hx, g), y = lerp(150, hy, g) - 90 * Math.sin(Math.PI * g), a = g >= 1 ? 0.06 : 6.5 * g; if (g > 0) { for (let j = -26; j <= 26; j++) px(q, x + Math.cos(a) * j, y + Math.sin(a) * j, 2, 2, j > 18 ? '#dce8f0' : j > 14 ? '#c84838' : '#b88850'); if (g < 1) for (let j = 0; j < 8; j++) { q.globalAlpha = 0.6 * (1 - j / 8); px(q, x + 9 * j, y - 5 * j + 20, 3, 1, '#c8ecf4'); } q.globalAlpha = 1; }
    },
    cuesOf() { const T = this.TM(); return [['fl', 1.2, 'pltIn'], ['cl', 2.1, 'edgHeavy'], ['wh', this.sAt('gave', 1.2), 'a5Whale'], ['ch', this.cut() + 0.1, 'hvTight'], ['ch2', this.cut() + 0.5, 'hvCreak'], ['w', this.sAt('show'), 'a5Lap'], ['end', T.wide + 1.4, 'a5Whale']]; },
  });

  // ================================================================ act 2: that's not it
  scene('a5Lamps', {
    stowRapier:true,
    cutaways(t) { this.blendShot(t, this.TM().land, 0.32); },
    FIELD: 'raftmarket', OTHERS: ['sister', 'rival', 'raft1', 'raft2', 'raft3', 'raft4'], FROM: 'stand', FIRST: 3.6, FOCUS: 330, Z: 1.5, TAIL: 2.0, AT: { hero: [232, 290], sister: [270, 276], mage: [178, 306], duelist: [204, 268], archer: [150, 280], healer: [120, 298], rival: [86, 272], raft1: [392, 288], raft2: [452, 276], raft3: [440, 302], raft4: [512, 290] }, WAIT: { us: 0.3 },
    TM() { return { land: this.sAt('lit', -1.5), hush: this.sAt('its', 0.6) }; }, d() { return this.LINES[this.li('ill')].who; },
    ways() { const d = this.d(), a = this.sAt('ill', -0.4), P = this.AT[d] || [232, 290], W = { raft3: [[this.sAt('eat', -1.4), 440, 302], [this.sAt('eat', -0.2), 372, 300]] }; W[d] = [[a, P[0], P[1]], [a + 1.6, 330, 292]];
      if (this.li('here') >= 0) {
        const k = this.LINES[this.li('here')].who, u = this.sAt('with',0.25);
        W[k] = [[u,...this.AT[k]],[u+1.55,295,304]];
      }
      for (const [k, i] of [['raft1', 0], ['raft2', 1], ['raft3', 2], ['raft4', 3]]) { const x = this.AT[k][0], y = this.AT[k][1], L = this.TM().land; W[k] = [[-1, x + 160 + i * 20, y], [L + 0.2 + i * 0.25, x + 160 + i * 20, y], [L + 1.7 + i * 0.25, x, y]].concat(k === 'raft3' ? W.raft3 : []); } return W; },
    acts() { const T = this.TM(), K = {}; ['raft1', 'raft2', 'raft3', 'raft4'].forEach((k, i) => { K[k] = [[0, 'idle', 0]].concat(this.crowdUp(k, i, T.land + 1.5 + i * 0.2, T.hush)).concat([[T.hush + 1.6 + i * 0.25, 'down', 1.1], [this.sAt('many', -0.2), k === 'raft1' ? 'idle' : 'down', 0.5], [this.sAt('eat', -0.3), 'idle', 0.5]]); }); K.rival = [[0, 'idle', 0]]; K.sister = [[0, 'idle', 0]]; return K; },
    hands: { its: [['duelist', { rEx: 4, rEy: -26, rHx: 8, rHy: -30, tip: 8 }], ['healer', { lEx: 5, lEy: -22, lHx: 8, lHy: -28 }]] },
    touch(p, k, t) { if (k === this.d() && 'tip' in p) p.tip += 6 * on01(t, this.sAt('its', -0.6), 0.6); },
    face(k,t) {
      if (k==='duelist' && t>=this.sAt('wait',-0.3) && t<this.eAt('here')) return -1;
      return /^raft/.test(k) ? -1 : 1;
    },
    shots() { const T = this.TM(); return [[T.land, 400, 190, 1.1], [T.land + 2.4, 380, 222, 1.4], [this.sAt('us', -0.3), 170, 226, 1.7], [this.eAt('tell'), 170, 228, 1.75], [this.sAt('ill', 0.6), 300, 234, 1.6], [this.sAt('its'), 350, 238, 1.75], [this.eAt('its'), 390, 236, 1.75], [this.sAt('dots'), 410, 240, 2.0], [this.sAt('seven'), 366, 238, 1.8], [this.len, 360, 236, 1.6]]; },
    wide(t) { const T = this.TM(); if (t >= T.land) return null; const b = this.sAt('boats', -0.4), k = t < b ? 0.1 + 0.62 * Math.pow(clamp(t / b, 0, 1), 1.5) : 0.72 + 0.28 * on01(t, b, 3.2), f = (q, w) => { A5V.calm(q, w); A5V.city(q, w, k); A5V.mini(q, 306, 306, 96, w); }; f.deaf = t > b && t < b + 1.4; f.z = 1; return f; },
    over(q, t) { const T = this.TM(); if (this.d() === 'duelist' && t < this.sAt('its', -0.5)) this.cap(q, 'duelist'); else if (this.d() === 'duelist') this.held(q, 'duelist', (x, y) => { px(q, x + 6, y - 28, 13, 4, '#1c2c5c'); px(q, x + 6, y - 30, 12, 3, '#345090'); px(q, x + 11, y - 29, 3, 2, '#f0d070'); }); if (t < T.hush) for (let i = 0; i < 26; i++) { const u = (t * (0.5 + 0.4 * hash2(i, 1, 6921)) + hash2(i, 2, 6921)) % 1, a = on01(t, T.land + 1.4, 0.8) * (1 - on01(t, T.hush - 0.4, 0.5)); q.globalAlpha = a * (1 - u); px(q, 350 + 230 * hash2(i, 3, 6921), 240 - 70 * u, 2, 2, ['#ffd070', '#ff9c60', '#fff0c0'][i % 3]); } q.globalAlpha = 1; },
    cuesOf() { const T = this.TM(); return [['bell', this.sAt('up'), 'btBell'], ['bell2', this.sAt('boats', 0.2), 'btBell'], ['ch', T.land + 0.4, 'a5Cheer'], ['ch2', T.land + 2.2, 'a5Cheer'], ['ch3', this.sAt('mum', 0.8), 'a5Cheer'], ['bell3', T.land + 1, 'btBell']]; },
  });

  // ================================================================ act 2: the last boat over
  scene('a5Cough', {
    FIELD: 'opensea', OTHERS: ['oarsman'], FROM: 'stand', FIRST: 3.6, FOCUS: 300, Z: 1.9, TAIL: 4.2, AT: { oarsman: [330, 262], hero: [286, 266], sister: [0, 0], mage: [0, 0], duelist: [0, 0], archer: [0, 0], healer: [0, 0] }, c() { return this.LINES[0].who; },
    before() { FIELD_ANIM.opensea.noBoat = true; }, after() { FIELD_ANIM.opensea.noBoat = false; },
    start(s, E, then) { A5Base.start.call(this, s, E, i => { FIELD_ANIM.opensea.noBoat = false; then(i); }); },
    ways() { const c = this.c(), g = this.eAt('sure', -0.6); return { [c]: [[-1, 190, 270], [0.4, 190, 270], [3.2, 268, 266], [g, 268, 266], [g + 0.9, 288, 264]] }; },
    place(k, t) { const C = this.where(k, t); if (k !== 'oarsman' && k !== this.c()) C.a = 0; if (k === 'hero' && this.c() !== 'hero') { C.a = 0; } return C; },
    heroAt(t) { const h = Up.heroAt.call(this, t); if (this.c() !== 'hero') h.x = -200; return h; },
    sits(k, t) { return k === this.c() ? on01(t, this.eAt('sure', 0.4), 0.9) : 0; }, face(k) { return k === 'oarsman' ? 1 : 1; },
    heroDo(p, S, t) { const w = on01(t, this.eAt('sure', 0.4), 0.9); return this.c() === 'hero' && w > 0 ? poseMix(p, SIT(t), w) : p; },
    acts() { const L = [[0, 'far', 0]]; for (const id of ['sure', 'last', 'walk', 'foll', 'think', 'ok']) L.push([this.sAt(id, -0.1), 'talk', 0.4], [this.eAt(id, -0.4), id === 'foll' ? 'idle' : 'far', 0.5]); L.push([this.sAt('long'), 'nod', 0.4], [this.eAt('long', -0.6), 'far', 0.8]); return { oarsman: L }; },
    touch(p, k, t) { if (k === this.c() && 'tip' in p) { const w = on01(t, this.sAt('dots', -0.3), 0.9); p.tip += 10 * w; p.lean += 2 * w; } },
    sea(q, t) { return A5V.sky(q, t, { calm: true, pan: 1040 }); },
    under(q) { crate(q, 282, 266, 30, 10); },
    // the light on the water in front of them, and the dark after it
    shots() { return [[0, 330, 130, 1.0], [3.4, 304, 204, 1.7], [this.sAt('last'), 312, 210, 1.95], [this.sAt('foll'), 312, 212, 2.05], [this.sAt('dots', -0.2), 296, 222, 2.5], [this.eAt('dots'), 296, 222, 2.55], [this.sAt('like'), 306, 214, 2.2], [this.sAt('no'), 298, 222, 2.6], [this.eAt('min'), 300, 220, 2.5], [this.eAt('long'), 310, 196, 1.7], [this.len, 330, 130, 1.0]]; },
    glows() { return [{ x: 372, y: 66, r: 220, soft: 40, col: [255, 196, 120], a: 0.3 }]; },
    cuesOf() { return [['w', 0.8, 'a5Lap'], ['w1', 8, 'a5Lap'], ['w2', this.sAt('dots'), 'a5Lap'], ['w3', this.eAt('long', 0.2), 'a5Lap']]; },
  });

  // ================================================================ act 2: trading, and the drawing
  scene('a5Trade', {
    cutaways(t) { this.blendShot(t, this.TM().show, 0.28); },
    FIELD: 'raftmarket', OTHERS: ['sister', 'rival', 'charcoal'], FROM: 'stand', FIRST: 2.6, FOCUS: 330, Z: 1.7, TAIL: 2.4, AT: { hero: [204, 286], sister: [174, 298], mage: [262, 292], duelist: [306, 276], archer: [344, 292], healer: [384, 278], rival: [96, 270], charcoal: [500, 294] },
    ORDER: ['rival', 'duelist', 'mage', 'hero', 'sister', 'archer', 'healer'],
    TM() { return { group: this.sAt('all', -0.6), show: this.sAt('smile', -4.0) }; },
    ways() { const g = this.TM().group, W = {}, L = this.ORDER.filter(k => this.here(k)); L.forEach((k, i) => { const P = this.AT[k], x = 320 + (i - (L.length - 1) / 2) * 29, y = { rival: 272, duelist: 272, mage: 294, hero: 288, sister: 296, archer: 274, healer: 272 }[k], a = k === 'rival' ? this.eAt('noti', -0.4) : g + 0.2 * (i % 3); W[k] = [[a, P[0], P[1]], [a + 1.5, x, y]]; }); return W; },
    face(k, t) { const g = this.TM().group + 1.6; if (k === 'charcoal') return -1; if (t > g) return ['sister', 'archer', 'healer'].includes(k) ? -1 : 1; if (k === 'mage') return t > this.sAt('this', -0.2) ? 1 : 1; return k === 'duelist' ? (t < this.sAt('string') ? -1 : 1) : k === 'archer' ? (t < this.sAt('thread') ? -1 : 1) : k === 'healer' ? -1 : null; },
    acts() { return { charcoal: [[0, 'idle', 0], [this.sAt('draw'), 'talk', 0.3], [this.eAt('draw'), 'look', 0.4], [this.sAt('still'), 'talk', 0.3], [this.eAt('still'), 'work', 0.3], [this.TM().show - 0.5, 'show', 0.3]], sister: [[0, 'idle', 0], [this.sAt('all'), 'bounce', 0.2], [this.eAt('all'), 'idle', 0.3], [this.sAt('noti'), 'hopA', 0.12], [this.sAt('noti', 0.7), 'idle', 0.3]], rival: [[0, 'idle', 0], [this.sAt('here'), 'settle', 0.3], [this.sAt('still', -0.4), 'poseA', 0.4]] }; },
    hands: { eyes: ['mage', { lEx: 7, lEy: -24, lHx: 14, lHy: -26 }], thread: ['archer', { rEx: 7, rEy: -24, rHx: 14, rHy: -24 }], this: ['healer', { lEx: 7, lEy: -22, lHx: 14, lHy: -24 }], pin: ['mage', { lEx: 7, lEy: -28, lHx: 11, lHy: -38, tip: -5 }] },
    heroDo(p, S, t) { void t; void S; return p; },
    shots() { const T = this.TM(), full = this.li('thread') >= 0; return [[0, 320, 180, 1.05], [2.4, full ? 300 : 200, 230, 1.6]].concat(full ? [[this.sAt('sweet', -0.2), 290, 236, 1.9], [this.sAt('string', -0.2), 330, 236, 1.9], [this.sAt('oh', -0.2), 360, 236, 1.95], [this.sAt('this', 0.4), 324, 236, 1.8], [this.sAt('pin', -0.3), 290, 238, 2.0], [this.eAt('mine'), 280, 236, 2.3]] : []).concat([[this.sAt('draw', -0.2), 400, 228, 1.5], [this.sAt('here', -0.2), 170, 226, 1.6], [this.sAt('still', -0.2), 350, 226, 1.7], [T.show - 0.2, 470, 240, 2.1]]); },
    wide(t) { const T = this.TM(); if (t < T.show || t > this.len) return null; const L = this.ORDER.filter(k => this.here(k)), D = A5V.drawing(L), i = L.indexOf('hero'), s = t - T.show, hx = 320 + (i - (L.length - 1) / 2) * 23 * 3, k = on01(t, this.sAt('smile', -0.7), 1.1), f = q => { px(q, -20, -20, AW + 40, AH + 40, '#1c1420'); for (let y = 0; y < AH; y += 22) px(q, -20, y, AW + 40, 1, '#0c0810'); const W = D.width * 3, H = D.height * 3, sm = q.imageSmoothingEnabled; q.imageSmoothingEnabled = false; px(q, 324 - W / 2, 176 - H / 2, W, H, '#08050c'); q.drawImage(D, Math.round(320 - W / 2), Math.round(168 - H / 2), Math.round(W), Math.round(H)); q.imageSmoothingEnabled = sm; }; const w = on01(t, this.eAt('you', -1.6), 2.2); f.x = lerp(lerp(lerp(180, 440, clamp(s / 3.2, 0, 1)), hx, k), 320, w); f.y = 190 + 8 * k; f.z = 1.35 + 0.65 * k - 1.0 * w; f.deaf = s < 2.4; return f; },
    over(q, t) {
      const it = (k, a, b, f) => { if (t > a && t < b && this.li('thread') >= 0) this.held(q, k, (x, y, d) => f(x + d * 13, y - 25)); };
      it('mage', this.sAt('eyes', 0.3), this.sAt('for'), (x, y) => { px(q, x - 1, y - 9, 3, 12, '#c89050'); px(q, x - 5, y + 2, 11, 2, '#8c5c30'); px(q, x - 5, y - 10, 11, 1, '#e8b870'); }); it('duelist', this.sAt('wax', -0.4), this.sAt('string'), (x, y) => { px(q, x - 4, y - 3, 8, 6, '#f0d890'); px(q, x - 4, y - 3, 8, 1, '#fffbe0'); }); it('archer', this.sAt('thread', -0.4), this.sAt('glov'), (x, y) => { px(q, x - 3, y - 4, 6, 8, '#6c8ce0'); px(q, x - 4, y - 5, 8, 1, '#c89050'); px(q, x - 4, y + 4, 8, 1, '#c89050'); }); it('healer', this.sAt('this', -0.2), this.sAt('pin', 0.2), (x, y) => { px(q, x - 5, y, 10, 1, '#ffd070'); px(q, x + 4, y - 2, 4, 4, '#ff90b0'); px(q, x + 5, y - 1, 1, 1, '#ffffff'); }); it('mage', this.sAt('pin', 0.2), this.TM().group, (x, y) => { px(q, x - 5, y - 10, 10, 1, '#ffd070'); px(q, x + 4, y - 12, 4, 4, '#ff90b0'); px(q, x + 5, y - 11, 1, 1, '#ffffff'); });
    },
    after(s) { if (Bank.story) { Bank.story.a5Draw = ['hero', 'sister', 'rival'].concat(['mage', 'duelist', 'archer', 'healer'].filter(k => this.here(k))); if (s) s.draw5 = true; Bank.save(); } },
    cuesOf() { const T = this.TM(), L = [['m', 1, 'btBell'], ['pp', T.show - 0.3, 'uiBack']]; for (let i = 0; i < 7; i++) L.push(['s' + i, this.eAt('still', 0.4 + i * 0.32), 'a5Scratch']); return L; },
  });

  // both swords swapped for broom handles, and back
  if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.broom = { blade: { half: [[0, 1.1, 1.1], [0.5, 1.2, 1.2], [0.97, 1.1, 1.1], [1, 0.6, 0.6]], core: [2, 3] }, steel: ['#4c2c1c', '#8c5830', '#c89050', '#f8d898'], guard: ['#4c2c1c', '#8c5830', '#c89050'], grip: '#8c5830', soul: ['#8c5830', '#c89050', '#f8d898'] };
  const broom = on => { const W = WEAPON_LOOKS.broom, P = SIS_PAL; if (on && !broom.was) { broom.was = { blade: P.blade, steel: P.steel, guard: P.guard, grip: P.grip }; Object.assign(P, { blade: W.blade, steel: W.steel, guard: W.guard, grip: W.grip }); Looks.over.hero = 'broom'; } else if (!on && broom.was) { Object.assign(P, broom.was); broom.was = null; delete Looks.over.hero; } else return; delete P.chars; delete P.R; };
  A5S.broom = broom;
  // ================================================================ act 2's first fire: both of them
  scene('a5Dance', {
    stowRapier:true,
    FIELD: 'raftmarket', OTHERS: ['sister', 'rival', 'raft1', 'raft2', 'raft3', 'raft4'], FROM: 'stand', FIRST: 3.0, FOCUS: 320, Z: 1.8, TAIL: 1.6, AT: { hero: [286, 288], sister: [338, 284], mage: [150, 304], duelist: [118, 268], archer: [178, 262], healer: [96, 290], rival: [206, 254], raft1: [476, 276], raft2: [522, 296], raft3: [500, 262], raft4: [560, 278] }, WAIT: { sorry: 0.4 },
    // when each of the six is, from the start of it, and whose it is
    BEATS: [[1.5, 0], [3.0, 1], [4.4, 0], [5.7, 1], [6.9, 0], [8.0, 1]],
    D() { return this.eAt('hear', 0.5); },
    before() { this.hit = {}; this.hitAt = {}; broom(true); }, start(s, E, then) { A5Base.start.call(this, s, E, i => { broom(false); then(i); }); },
    beat(t) { const s = t - this.D(); if (s < 0 || s > 12.4) return false; const i = this.BEATS.findIndex(([b], n) => this.hit[n] == null && Math.abs(s - b) < 0.42); if (i >= 0) { const d = Math.abs(s - this.BEATS[i][0]); this.hit[i] = d < 0.17 ? 2 : 1; this.hitAt = this.hitAt || {}; this.hitAt[i] = t; Sfx.play(d < 0.17 ? 'a5Clack' : 'edgHeavy'); } return true; },
    // Distance from the shared pivot, depth on the boards, speed through the crossing.
    // Carry momentum through the six clicks. They only stop at the outside of a turn.
    STEPS: [
      [0,-26,2,0], [0.88,-35,4,0], [1.5,-14,5,58], [2.34,36,10,0],
      [3,15,2,-68], [3.75,-38,-12,0], [4.4,-15,-3,74], [5.04,41,9,0],
      [5.7,14,4,-91], [6.27,-44,-9,0], [6.9,-14,-4,98], [7.42,42,10,0],
      [8,14,2,-100], [8.65,-29,6,0], [9.35,-22,4,0],
    ],
    pair(s) {
      const K = this.STEPS;
      let i = 0;
      while (i < K.length - 2 && s >= K[i + 1][0]) i++;
      const A = K[i], B = K[i + 1], d = B[0] - A[0], u = clamp((s - A[0]) / d, 0, 1);
      const x = lerp(A[1], B[1], smooth(u)) + d * u * (1 - u) * ((1 - u) * A[3] - u * B[3]);
      // Clear a lane behind the grounded sibling during each crossing.
      const lane = A[1] * B[1] < 0 ? Math.sign(B[1]) * 13 * Math.sin(Math.PI * u) ** 2 : 0;
      const y = lerp(A[2], B[2], smooth(u)) - lane;
      return [x, y];
    },
    // The passing dancer clears the other one at the crossing, then comes down
    // in time to take the next beat. Ash takes the low steps, she takes the high.
    JUMPS: [[[1.48,.79,34], [4.37,.75,36], [6.88,.68,39]],
            [[2.98,.78,37], [5.68,.7,44], [7.96,.76,49]]],
    up2(s, w) {
      for (const [a, d, h] of this.JUMPS[w]) if (s > a && s < a + d) {
        const u = (s - a) / d;
        return [4 * h * u * (1 - u), u];
      }
      return [0, 0];
    },
    at2(k, t) {
      const s = t - this.D();
      if (s < 0) return null;
      const [x, y] = this.pair(s), w = k === 'sister' ? -1 : 1, e = on01(s, 0, 1.1);
      const [lift] = this.up2(s, w < 0 ? 1 : 0);
      return { x: 312 + 6 * e + w * x, y: 286 + 2 * e + w * y, dir: w * x > 0 ? -1 : 1, lift, on: 0, gone: 0 };
    },
    ways() { const D = this.D(), n = this.sAt('count', -0.4), W = { sister: [[this.sAt('left', 0.4), 338, 284], [this.sAt('left', 1.2), 316, 292], [this.sAt('left', 2.0), 338, 284]], hero: [[this.sAt('sorry', -1.4), 286, 288], [this.sAt('sorry', -0.6), 258, 296], [n, 258, 296], [n + 0.8, 286, 288]] }, away = [['raft1', 26], ['raft2', 14], ['raft3', 34], ['raft4', 10], ['mage', -22], ['duelist', -8], ['archer', -26], ['healer', -4], ['rival', -30]]; for (const [k, d] of away) if (this.AT[k]) W[k] = [[D + 1.2, this.AT[k][0], this.AT[k][1]], [D + 3.4, this.AT[k][0] + d, this.AT[k][1]]];
      if (this.li('really') >= 0) {
        const u = this.sAt('yes');
        W.archer.push([u,152,262],[u+0.85,160,280]);
        W.duelist.push([u+0.45,110,268],[u+1.25,134,280]);
      }
      return W;
    },
    place(k, t) { const p = k === 'sister' ? this.at2(k, t) : null; if (p) return p; const C = this.where(k, t); return C; },
    heroAt(t) { const p = this.at2('hero', t), h = Up.heroAt.call(this, t); if (p) { h.x = p.x; h.y = p.y - p.lift; h.ang = p.dir < 0 ? Math.PI : 0; h.walking = false; } return h; },
    face(k,t) {
      if (k==='archer' && t>=this.sAt('could',0.35)) return -1;
      if (k==='hero' && t>=this.sAt('could')) return -1;
      return /^raft/.test(k) || k==='sister' ? -1 : 1;
    },
    touch(p,k,t) {
      if (k!=='archer' && k!=='duelist') return;
      const w=on01(t,this.sAt('yes',k==='archer'?0.35:0.95),0.5);
      p.lHx=lerp(p.lHx,13,w); p.lHy=lerp(p.lHy,-18,w);
      p.lEx=lerp(p.lEx,6,w); p.lEy=lerp(p.lEy,-16,w);
    },
    // Third number is the time to move into the pose. Long windups,
    // short contact, follow-through in the air, weight back onto the feet.
    MOVESH: [[0,'ready'],[.93,'n1p',.78],[1.36,'n1d',.43],[1.5,'n1c',.14],[1.68,'n1f',.18],[1.97,'hopA',.29],[2.27,'land',.3],[2.84,'n2g',.57],[3,'n2f',.16],[3.75,'skid',.75],[4.27,'n3g',.52],[4.4,'n3c',.13],[4.62,'n3f',.22],[4.86,'hopA',.24],[5.12,'land',.26],[5.56,'n2g',.44],[5.7,'n2c',.14],[5.92,'n2t',.22],[6.27,'skid',.35],[6.77,'n4g',.5],[6.9,'n4c',.13],[7.1,'n4f',.2],[7.31,'hopA',.21],[7.56,'land',.25],[7.88,'up',.32],[8,'n5p',.12],[8.28,'n5b',.28],[8.66,'skid',.38],[9.4,'home',.74],[10.6,'idle',.86]],
    MOVESS: [[0,'ready'],[1.34,'n2g',1.1],[1.5,'n2c',.16],[1.7,'n2f',.2],[2.34,'skid',.64],[2.87,'n3g',.53],[3,'n3c',.13],[3.2,'n3f',.2],[3.48,'hopA',.28],[3.76,'land',.28],[4.23,'n1d',.47],[4.4,'n1c',.17],[4.58,'n1f',.18],[5.04,'skid',.46],[5.57,'n4g',.53],[5.7,'n4c',.13],[5.9,'n4f',.2],[6.12,'hopA',.22],[6.38,'land',.26],[6.76,'n1d',.38],[6.9,'n1c',.14],[7.12,'n1f',.22],[7.42,'skid',.3],[7.86,'n5l',.44],[8,'n5c',.14],[8.18,'n5b',.18],[8.47,'hopA',.29],[8.72,'land',.25],[9.46,'ready',.7],[10.4,'home',.7],[11.6,'idle',.8]],
    acts() { const D = this.D(), A = []; for (const [t, n, d] of this.MOVESS) A.push([D + t, n, d || 0.16]); const K = { sister: [[0, 'idle', 0], [this.sAt('two'), 'bounce', 0.2], [this.eAt('two'), 'ready', 0.4], [this.sAt('left', 0.3), 'runA', 0.2], [this.sAt('left', 2.0), 'ready', 0.3], [this.sAt('hear'), 'bounce', 0.2], [this.eAt('hear', -0.4), 'ready', 0.3]].concat(A) }; ['raft1', 'raft2', 'raft3', 'raft4'].forEach((k, i) => { const L = [[0, 'idle', 0]]; for (let t = D + 3 + i * 0.1, n = 0; t < D + 9; t += 0.27, n++) L.push([t, n % 2 ? 'clap' : 'clap2', 0.16]); for (let t = D + 9.4 + i * 0.1, n = 0; t < D + 12.6; t += 0.26, n++) L.push([t, n % 2 ? 'up' : 'up2', 0.18]); L.push([D + 12.8, 'idle', 0.4]); K[k] = L; }); K.rival = [[0, 'idle', 0], [D + 10, 'poseA', 0.4]]; return K; },
    heroDo(p, S, t) { const s = t - this.D(); if (s < 0) { const w = this.ev(t, this.eAt('broom', -1.4), this.D() + 1, 0.4, 0.1); p = hero2(p, 'ready', 0.8 * w); const b = this.ev(t, this.sAt('sorry', -0.8), this.eAt('sorry', -0.2), 0.12, 0.4); return hero2(p, 'skid', b); } const L = this.MOVESH.map(([a, n, d]) => [a, Object.assign({}, p, SIS_POSES[n] || SIS_POSES.idle), d || 0.15]), e = clamp(s / 0.3, 0, 1); p = poseMix(p, this.keys([[-1, p, 0]].concat(L), s), e * (1 - on01(s, 11, 0.6))); return p; },
    // broom handles, not swords: the blade is drawn over with a stick (js/hero-gc.js edge)
    over(q, t) {
      const s = t - this.D(), C = this.P, st = this.sAt('hold', 0.5), tick = this.BEATS; if (s > 0 && s < 9.6) { // where they've been: his low and red, hers high and white, two ribbons that cross
        for (const [k, c] of [['hero', ['#ffb060', '#e84c28', '#8c1c1c']], ['sister', ['#ffffff', '#ffd8a0', '#c890e0']]]) for (let i = 1; i < 16; i++) { const a = this.at2(k, t - i * 0.03), b = this.at2(k, t - (i - 1) * 0.03); if (!a || !b) continue; const y0 = k === 'hero' ? 14 : 32, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y + a.lift - b.lift) / 2)); q.globalAlpha = 0.75 * (1 - i / 16); for (let j = 0; j < n; j++) { const u = j / n; px(q, lerp(a.x, b.x, u), lerp(a.y - a.lift, b.y - b.lift, u) - y0 + 3 * Math.sin(i * 0.7), 3, Math.max(1, 5 - i * 0.3), c[i < 4 ? 0 : i < 9 ? 1 : 2]); } } q.globalAlpha = 1; }
      tick.forEach(([b, w], i) => { const u = s - b; if (u < -0.02 || u > 0.5) return; const A = this.at2('hero', this.D() + b), B = this.at2('sister', this.D() + b), x = (A.x + B.x) / 2, y = (A.y + B.y) / 2 - 30 - (A.lift + B.lift) / 2, g = this.hit && this.hit[i] === 2 ? 1.4 : 1; q.globalAlpha = 1 - u / 0.5; for (let j = 0; j < 14; j++) { const a = j / 14 * TAU + i, r = (6 + 46 * Math.sqrt(clamp(u / 0.5, 0, 1))) * g * (0.6 + 0.5 * hash2(i, j, 6931)); px(q, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 2, 2, j % 2 ? (w ? '#ffffff' : '#ffb060') : '#ffe8b0'); } q.globalAlpha = 1; });
      // paper lamps let go of, at the end
      if (s > 8.4) for (let i = 0; i < 40; i++) { const u = s - 8.4 - hash2(i, 1, 6933) * 1.4; if (u < 0 || u > 5) continue; q.globalAlpha = Math.min(1, (5 - u) / 1.5); const x = 30 + 580 * hash2(i, 2, 6933) + 8 * Math.sin(u * 1.6 + i), y = 250 - 34 * u - 60 * hash2(i, 3, 6933); px(q, x - 2, y - 3, 5, 6, ['#ff9c50', '#ffd070', '#ffb8a0'][i % 3]); px(q, x - 1, y - 1, 3, 3, '#fff4cc'); } q.globalAlpha = 1; void C; void st;
    },
    prompt(t) { const s = t - this.D(); if (s < 0 || s > 9) return; this.BEATS.forEach(([b, w], i) => { const d = b - s, h = this.hit[i]; if (h == null && (d > 1.0 || d < -0.3)) return; const P = this.at2(w ? 'sister' : 'hero', t); if (h != null) { const a = t - this.hitAt[i]; if (a < 0.24) { const [X, Y] = this.scr(P.x, P.y - P.lift - 58); cueRingHit(X, Y, a, h === 2 ? 'clean' : 'good', null, 0); } return; } const first = this.BEATS.findIndex((q, n) => this.hit[n] == null && q[0] - s > -0.3); if (first !== i) return; const [X, Y] = this.scr(P.x, P.y - P.lift - 58); cueRing(X, Y, Math.max(0, d) * 44, 'act', Math.abs(d) < 0.12); cueKey(X, Y - 24, 15, { letter: 'act', now: Math.abs(d) < 0.12, next: true, pd: 1 }); }); },
    deaf(t) { const s = t - this.D(); return s > 0 && s < 12.4; },
    shots() { const D = this.D(); return [[0, 330, 186, 1.05], [2.8, 312, 232, 1.75], [this.sAt('left'), 312, 236, 1.95], [this.sAt('sorry', -0.2), 300, 236, 1.8], [this.sAt('hear'), 312, 234, 2.0], [D, 318, 232, 1.8], [D + 3, 318, 228, 2.05], [D + 5.7, 318, 222, 1.82], [D + 7.92, 318, 224, 2.06], [D + 8.72, 318, 216, 1.68], [D + 9.6, 318, 204, 1.2], [D + 12, 318, 224, 1.6], [this.sAt('late', -0.2), 318, 234, 2.0], [this.eAt('know'), 318, 234, 2.05]].concat(this.li('could') >= 0 ? [[this.sAt('could', -0.3), 180, 240, 1.82], [this.sAt('yes'), 152, 242, 2.1]] : []); },
    glows(t) { const D = this.D(), k = this.ev(t, D + 0.6, D + 11, 1.4, 1.4); return k > 0 ? [{ x: 318, y: 250, r: 230, soft: 60, col: [255, 206, 140], a: 0.34 * k }] : []; },
    after() { if (!Bank.story.bothOfUs) { Bank.story.bothOfUs = true; Bank.save(); } },
    cuesOf() { const D = this.D(), L = [['dr', this.sAt('sorry', -0.7), 'edgHeavy'], ['ch', D + 8.9, 'a5Cheer'], ['ch2', D + 10.4, 'a5Cheer'], ['sh', D + 9.6, 'edgHeavy'], ['sh2', D + 10.5, 'edgHeavy'], ['bl', 0.8, 'btBell']]; for (let i = 0; i < 20; i++) L.push(['c' + i, D + 3 + i * 0.3, 'a5Clap']); this.BEATS.forEach(([b], i) => L.push(['k' + i, D + b, 'a5Clack'])); return L; },
  });

  // ================================================================ round the Two Admirals
  scene('a5Hats', {
    stowRapier: true, noBlade: true,
    FIELD: 'raftcanal', OTHERS: ['sister', 'rival', 'admiralred', 'admiralblue', 'cabinboy'], FROM: 'walk', FIRST: 3.8, FOCUS: 320, Z: 1.4, TAIL: 0.6, AT: { hero: [270, 292], sister: [238, 276], mage: [206, 306], duelist: [184, 268], archer: [226, 262], healer: [160, 298], rival: [148, 272], admiralred: [70, 266], admiralblue: [566, 270], cabinboy: [352, 290] },
    face(k, t) { return k === 'admiralred' ? 1 : k === 'admiralblue' ? -1 : k === 'cabinboy' ? (t > this.sAt('see', -0.2) && t < this.sAt('b2') ? 1 : -1) : null; },
    acts() { const sh = (k, L) => [[0, 'idle', 0]].concat(L.flatMap(id => [[this.sAt(id, -0.05), 'shout', 0.2], [this.eAt(id, -0.3), 'idle', 0.4]])); return { admiralred: sh('r', ['boat', 'flag', 'never']), admiralblue: sh('b', ['see', 'flag2', 'never2']), cabinboy: [[0, 'idle', 0]].concat(['b1', 'b2', 'b3', 'b4', 'b5', 'b6'].flatMap(id => [[this.sAt(id), 'talk', 0.25], [this.eAt(id), 'idle', 0.4]])) }; },
    shots() { const R = [120, 214, 1.7], B = [520, 214, 1.7], M = [320, 236, 1.8], at = (id, P) => [this.sAt(id, -0.15), ...P]; return [[0, 320, 160, 1.0], [3.4, 320, 180, 1.1], at('boat', R), at('b1', M), at('see', B), at('b2', M), at('flag', R), at('flag2', B), at('b3', [310, 238, 1.95]), at('about', [280, 232, 1.7]), at('b5', [330, 240, 2.1]), at('leave', [280, 234, 1.8]), at('never', R), at('never2', B), at('b6', [330, 238, 2.0])]; },
    camera(t) {
      const K = this.CAM;
      let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
      if (i < 2) {
        const u = smooth(t / K[1][0]);
        return { x: 320, y: lerp(150, K[1][2], u), z: lerp(1, K[1][3], u) };
      }
      // The admirals still whip the camera back and forth on their cue.
      // Give the full crossing more time than the hop to the cabin boy.
      const a = K[i - 1], b = K[i], gap = i + 1 < K.length ? K[i + 1][0] - b[0] : Infinity;
      const u = on01(t, b[0], Math.min(gap, 0.38 + Math.abs(a[1] - b[1]) * 0.0032));
      const z = lerp(a[3], b[3], u);
      return { x: lerp(a[1], b[1], u), y: Math.min(lerp(a[2], b[2], u), 360 - 181 / z), z };
    },
    cuesOf() { return [['b', 1, 'btBell'], ['b2', 1.8, 'btBell']].concat(['boat', 'see', 'flag', 'flag2', 'never', 'never2'].map(id => [id, this.sAt(id, -0.15), 'a5Whip'])); },
  });
  scene('a5Cast', {
    cutaways(t) {
      this.blendShot(t, this.cutAt(), 0.2);
      this.blendShot(t, this.eAt('look', 0.5), 0.27);
    },
    stowRapier: true, noBlade: true,
    FIELD: 'raftcanal', OTHERS: ['sister', 'rival', 'admiralred', 'admiralblue', 'cabinboy', 'raft1', 'raft2'], FROM: 'stand', FIRST: 2.4, FOCUS: 320, Z: 1.6, TAIL: 4.6, AT: { hero: [236, 290], sister: [206, 276], mage: [176, 306], duelist: [152, 266], archer: [264, 272], healer: [128, 296], rival: [102, 272], admiralred: [320, 286], admiralblue: [470, 288], cabinboy: [404, 302], raft1: [540, 280], raft2: [580, 300] },
    HOLD: { id: 'look', before: 6.6, at() { const C = this.P[this.o()] || { x: 264, y: 272 }; return [C.x + 26, C.y - 26]; }, go() { Sfx.play('a5Snap'); } },
    o() { return this.LINES[this.li('one')].who; }, cutAt() { return this.pressAt == null ? Infinity : this.pressAt + 0.7; },
    ways() { const e = this.sAt('end', 0.6), k = this.o(), g = this.sAt('one', -1.2), P = this.AT[k] || [264, 272]; return { admiralblue: [[e, 470, 288], [e + 1.5, 372, 290]], admiralred: [[this.sAt('boy', 0.6), 320, 286], [this.sAt('boy', 1.6), 298, 286]], [k]: [[g, P[0], P[1]], [g + 1.2, 266, 298]] }; },
    face(k, t) { return k === 'admiralblue' || /^raft/.test(k) || k === 'cabinboy' ? -1 : k === 'admiralred' ? (t < this.sAt('boy', 1.6) ? -1 : 1) : null; },
    acts() { const g = this.sAt('got', 0.4), f = this.sAt('bed', -0.5); return { admiralred: [[0, 'idle', 0], [this.sAt('where'), 'talk', 0.3], [this.eAt('where'), 'idle', 0.3], [this.sAt('end', -0.3), 'haul', 0.4], [f, 'idle', 0.4]], admiralblue: [[0, 'idle', 0], [g - 0.2, 'haul', 0.4], [f, 'idle', 0.4]], cabinboy: [[0, 'idle', 0], [this.sAt('bed'), 'talk', 0.3], [this.eAt('yes2', -0.2), 'sleep', 0.7]], raft1: [[0, 'idle', 0], [f, 'haul', 0.4], [f + 1.4, 'up', 0.3]], raft2: [[0, 'idle', 0], [f + 0.4, 'haul', 0.4], [f + 1.8, 'up', 0.3]] }; },
    shots() { return [[0, 330, 180, 1.1], [2.2, 300, 230, 1.6], [this.sAt('boy', -0.2), 330, 234, 1.8], [this.sAt('got'), 340, 236, 1.8], [this.eAt('got', 0.4), 340, 230, 1.6], [this.sAt('bed', -0.1), 390, 246, 2.1], [this.eAt('yes2'), 390, 246, 2.1], [this.sAt('one', -0.4), 270, 238, 1.8], [this.sAt('look', -7), 280, 240, 2.1]]; },
    wide(t) { const c = this.cutAt(); if (t < c) return null; const s = t - c, e = this.eAt('look', 0.5); if (t > e) { const g = (q, w) => A5V.leaving(q, w, w - e); g.z = 1.5 - 0.5 * on01(t, e, this.len - e); g.y = 190; return g; } const f = (q, w) => A5V.undone(q, w, s - 1.0); f.z = 1.9 - 0.9 * on01(s, 0, 2.6); f.y = 172; f.deaf = s < 4.4; return f; },
    over(q, t) {
      // the big rope between the two ships, and what's left of it
      const f = this.sAt('bed', -0.6), u = t - f, R = (x0, y0, x1, y1, sag, w = 4) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + sag * Math.sin(Math.PI * k); px(q, x, y - 1, 2, w + 2, '#1c1010'); px(q, x, y, 2, w, i % 5 < 2 ? '#8c6840' : '#c8a068'); px(q, x, y, 2, 1, i % 5 < 2 ? '#c09058' : '#ffe0a0'); } };
      const A = this.P.admiralred || { x: 320, y: 286 }, B = this.P.admiralblue || { x: 470, y: 288 }, g = on01(t, this.sAt('got', 0.2), 0.4); if (u < 0) R(A.x + 14, A.y - 22, lerp(420, B.x - 14, g), lerp(286, B.y - 22, g), lerp(4, 6, g)); else if (u < 0.9) { R(A.x + 14, A.y - 22 + 60 * u * u, 340 - 60 * u, 286 + 20 * u, 8); R(B.x - 14, B.y - 22 + 60 * u * u, 356 + 60 * u, 286 + 20 * u, 8); }
      const O = this.P[this.o()], c = this.cutAt(); if (O && t > this.sAt('one', -0.2)) { const v = t - (c - 0.7); if (v < 0 || v !== v) R(O.x + 12, O.y - 24, 352, 312, 14 + Math.sin(t * 3), 3); else if (v < 0.7) { R(O.x + 12, O.y - 24 - 10 * v, O.x + 30 - 30 * v, O.y - 10 + 40 * v, 4, 3); R(352, 312, 340 + 60 * v, 306 - 40 * v, 6, 3); } }
    },
    cuesOf() { const f = this.sAt('bed', -0.6), c = this.cutAt(), L = [['cr', this.sAt('got', 0.4), 'hvCreak'], ['fall', f, 'a5Snap'], ['f2', f + 0.7, 'pltIn']]; if (isFinite(c)) { for (let i = 0; i < 14; i++) L.push(['r' + i, c + 1.2 + i * 0.16 + (i % 3) * 0.04, 'a5Snap']); L.push(['ch', c + 2.0, 'a5Cheer'], ['h', c + 3.4, 'hbmHorn'], ['b', c + 4.6, 'btBell'], ['ch2', c + 6, 'a5Cheer']); } return L; },
  });

  // ================================================================ act 3: rocks
  scene('a5Rocks', {
    FIELD: 'opensea', OTHERS: ['sister', 'rival'], FROM: 'stand', FIRST: 3.4, FOCUS: 300, Z: 1.5, TAIL: 0.9, AT: { hero: [92, 256], sister: [330, 252], mage: [300, 282], duelist: [250, 266], archer: [470, 244], healer: [370, 288], rival: [396, 238] },
    crashAt() { return this.sAt('oh') + this.C[this.li('oh')][this.LINES[this.li('oh')].text.length - 1] + 0.12; }, a5k: 0,
    sea(q, t) { return A5V.sky(q, t, { storm: 1, gap: clamp((t - this.sAt('gap', -2)) / Math.max(1, this.crashAt() - this.sAt('gap', -2)), 0, 1) * 0.9 + 0.04, pan: 0, low: Math.round(10 * Math.sin(t * 1.3)) }); },
    roll(t) { const c = t - this.crashAt(); return c > 0 ? 0.05 + 0.05 * Math.exp(-c * 5) * Math.sin(c * 50) : 0.05 * Math.sin(t * 1.3 + 0.7) + 0.014 * Math.sin(t * 2.9); },
    face(k, t) { return k === 'hero' ? 1 : k === 'archer' ? 1 : k === 'rival' ? 1 : 1; void t; },
    place(k, t) { const C = this.where(k, t), c = t - this.crashAt(); C.x += 7 * Math.sin(t * 1.3 + 0.4) + (c > 0 ? Math.min(60, 260 * c) : 0); if (c > 0) C.lift = 20 * Math.sin(Math.min(1, c * 2.4) * Math.PI); return C; },
    heroDo(p, S, t) { const c = t - this.crashAt(); return poseMix(p, c > 0 ? this.heroFlat(S.st, { f: 16, s: 9, u: 88 }, { f: 13, s: -9, u: 92 }, 0.35) : this.heroFlat(S.st, WHEELHANDS[0], WHEELHANDS[1], 0.14 + 0.05 * Math.sin(t * 1.3)), 1); },
    acts() { return { sister: [[0, 'braced', 0]], rival: [[0, 'settle', 0], [this.crashAt(), 'hurt', 0.08]] }; }, hands: { gap: ['archer', { rEx: 8, rEy: -28, rHx: 18, rHy: -31 }] },
    touch(p, k, t) { if (this.MEMBERS.includes(k) && 'lean' in p) { p.lean += 3 * Math.sin(t * 1.3 + 0.5) + 2; if ('drop' in p) p.drop += 2; } },
    shots() { const c = this.crashAt(); return [[0, 320, 150, 1.0], [3.2, 330, 186, 1.35], [this.sAt('for', -0.2), 150, 200, 1.6], [this.sAt('light', -0.2), 400, 190, 1.45], [this.sAt('gap', -0.6), 480, 150, 1.4], [this.sAt('way', 0.4), 484, 122, 1.6], [this.sAt('oh', -0.2), 420, 150, 1.15], [c - 0.1, 440, 140, 1.3], [c + 0.1, 420, 170, 1.05]]; },
    darkAt(t) { const c = t - this.crashAt(); return c < 0.24 ? 0 : clamp((c - 0.24) / 0.1, 0, 1); },
    under(q, t) { wheel(q, 0.7 * Math.sin(t * 2.2)); },
    // Let the spray and flying planks carry the impact. Keep the deck
    // visible through the flash until the scene goes dark.
    over(q, t) { A5V.rain(q, t, 1.4); const c = t - this.crashAt(); if (c > 0) { q.globalAlpha = uiMotion() ? 0.32 * smooth(c / 0.085) * (1 - smooth((c - 0.085) / 0.18)) : 0; px(q, -20, -20, AW + 40, AH + 40, '#d5e7ff'); q.globalAlpha = 1; for (let i = 0; i < 70; i++) { const H = j => hash2(i, j, 6941); px(q, 560 - 900 * c * H(1), 250 - 700 * c * H(2) + 900 * c * c, 3 + 6 * H(3), 2 + 3 * H(4), i % 2 ? '#b08050' : '#e8fbff'); } } const w = (t * 0.21) % 1, X = 700 - 900 * w; if (w > 0.4 && w < 0.95) for (let i = 0; i < 60; i++) { const u = (w - 0.4) / 0.55; q.globalAlpha = 0.7 * (1 - u); px(q, X + 160 * hash2(i, 1, 6943), 220 + 130 * u * hash2(i, 2, 6943), 8 + 20 * hash2(i, 3, 6943), 1, '#cfe8f4'); } q.globalAlpha = 1; },
    glows(t) { const f = A5V.flash(t); return f > 0.05 ? [{ x: 420, y: 90, r: 460, soft: 0.01, col: [190, 214, 255], a: 0.5 * f }] : []; },
    cuesOf() { const c = this.crashAt(), L = [['st', 0.2, 'a5Storm'], ['st2', 5.0, 'a5Storm'], ['st3', 10, 'a5Storm'], ['cr', 1.6, 'hvCreak'], ['cr2', 6, 'hvCreak']]; for (let n = 1; n < 14; n++) { const a = n * 1.7 + 0.9 * hash2(n, 1, 6201); if (n % 3 === 0 && a < c) L.push(['th' + n, a + 0.3, 'a5Thunder']); } L.push(['bang', c, 'a5Wreck'], ['bang2', c + 0.03, 'edgHeavy']); return L; },
  });
  // a plank with her name on it
  const board = (q, x, y, a = 0, k = 1) => { const n = name(), key = 'board' + n; let c = A5V.C[key]; if (!c) { const L = textArt(typeof nameIn === 'function' ? nameIn(n) : n, FONTS.S, 1, 0, '#3a2018', null, false), w = L.w + 14; c = document.createElement('canvas'); c.width = w; c.height = 13; const g = c.getContext('2d'); for (let i = 0; i < w; i++) { const cut = i < 5 ? Math.round(5 - i + 2 * hash2(i, 1, 7)) : 0; g.fillStyle = '#140c10'; g.fillRect(i, cut ? cut : 0, 1, 13 - cut * 1.4); g.fillStyle = i % 9 === 0 ? '#c8a468' : '#e8d09c'; g.fillRect(i, 1 + cut, 1, Math.max(0, 11 - cut * 2)); g.fillStyle = '#a8844c'; g.fillRect(i, 11 - cut, 1, 1); } g.drawImage(L.c || L, 9, 3); A5V.C[key] = c; } q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(a); q.scale(k, 1); q.drawImage(c, -Math.round(c.width / 2), -6); q.restore(); };
  A5S.board = board; A5S.wheel = wheel; A5S.crate = crate; A5S.SIT = SIT;
  scene('a5Ashore', {
    stowRapier:true,
    FIELD: 'lightrock', OTHERS: ['sister', 'rival'], FROM: 'stand', FIRST: 2.6, FOCUS: 320, Z: 1.6, TAIL: 1.6, AT: { hero: [262, 280], sister: [306, 270], mage: [336, 292], archer: [366, 272], healer: [398, 290], duelist: [150, 338], rival: [176, 334] },
    TM() { const s = this.sAt(this.any('ship', 'knee'), -3.4); return { out: s, up: s + 2.6, drop: s + 2.8 }; },
    ways() { const T = this.TM(), d = this.here('duelist'); return Object.assign({ rival: [[-1, 40, 344], [T.out, 40, 344], [T.up, 196, 296]] }, d ? { duelist: [[-1, 14, 348], [T.out, 14, 348], [T.up, 164, 300]] } : {}); },
    place(k, t) { const C = this.where(k, t), T = this.TM(); if (k === 'rival' || k === 'duelist') { if (t < T.out + 0.05) C.a = 0; else C.a = clamp((t - T.out) / 0.4, 0, 1); } if (k === 'duelist') C.on = 0; return C; },
    face(k, t) { return k === 'duelist' ? 1 : k === 'rival' ? (t>=this.sAt('scared') && t<this.sAt('sick',-0.15) ? -1 : 1) : k === 'hero' ? (t < this.sAt('who') ? 1 : t < this.sAt(this.any('sick', 'land')) ? -1 : 1) : ['mage', 'archer', 'healer', 'sister'].includes(k) ? (t > this.sAt('tall', -0.4) ? 1 : -1) : null; },
    sits(k,t) { return k==='duelist' ? 1-on01(t,this.eAt('sorry',-0.6),0.85) : 0; },
    touch(p, k, t) {
      const T = this.TM();
      if (k === 'duelist' && t < T.up) { p.lean -= 6; p.tip -= 8; }
      if (k === 'rival' && t < T.up) { p.lean -= 4; p.tip += 8; }
      if (this.here('duelist')) {
        const see = this.ev(t,this.sAt('sleeve',-0.4),this.sAt('seat'),0.45,0.5);
        if (k === 'duelist') {
          p.lHx=lerp(p.lHx,14,see); p.lHy=lerp(p.lHy,-26,see);
          p.lEx=lerp(p.lEx,6,see); p.lEy=lerp(p.lEy,-20,see);
          p.tip+=13*see;
        }
        if (k === 'rival') {
          p.tip+=14*see; p.lean+=3*see;
          const arm = this.P.duelist;
          if (arm) this.rvReach(p,this.P.rival,arm.x+13,arm.y-26,this.ev(t,this.sAt('sew',-0.4),this.eAt('sew'),0.4,0.55));
        }
      }
      if (k === 'sister') this.clasp(p,this.ev(t,this.eAt('board',-0.6),this.eAt('cut'),0.7,0.55));
    },
    acts() { const T = this.TM(); return { rival: [[0, 'idle', 0], [this.sAt('knee'), 'settle', 0.3], [this.sAt('land', -0.1), 'poseA', 0.3], [this.sAt('land', 1.4), 'poseD', 0.3], [this.eAt('land', 0.4), 'idle', 0.4]], sister: [[0, 'idle', 0]] }; void T; },
    heroDo(p, S, t) { const c = this.ev(t, this.sAt('one', -0.2), this.sAt('who', -0.2), 0.3, 0.3), n = Math.floor((t - this.sAt('one')) * 2.6) % 2; if (c > 0) p = poseMix(p, this.heroFlat(S.st, { f: 20, s: 4, u: 60 + 7 * n }, this.SIDE_L, 0.08), c);
      const ask = this.ev(t,this.sAt('hands',-0.25),this.sAt('cut',0.1),0.5,0.75);
      return ask ? poseMix(p,this.heroFlat(S.st,{f:35,s:4,u:53},this.SIDE_L,0.15),ask) : p; },
    shots() { const T = this.TM(), L = [[0, 320, 150, 1.0], [2.4, 300, 224, 1.5], [this.sAt('who', 0.4), 240, 224, 1.45], [T.out + 0.4, 130, 236, 1.5], [T.up, 205, 259, 1.75], ...(this.here('duelist') ? [[this.sAt('sleeve',-0.2),180,257,2.4],[this.eAt('seat'),178,255,2.35]] : []), [this.sAt('land', -0.2), 218, 255, 1.8], [this.eAt('land'), 230, 232, 1.7], [this.sAt('name', -0.3), 272, 250, 2.1], [this.eAt('board'), 272, 250, 2.15], [this.sAt('hands'), 283, 242, 2.1], [this.sAt('cut'), 285, 243, 2.12], [this.sAt('tall', -0.3), 400, 180, 1.2], [this.sAt('dark', -1.4), 440, 80, 1.25], [this.sAt('dark', 0.4), 440, 96, 1.35], [this.sAt('knock'), 420, 214, 1.7], [this.len, 446, 206, 2.2]]; return L; },
    over(q, t) {
      A5V.rain(q, t, 0.8); const T = this.TM(), H = this.P.hero;
      if (H) {
        // Set the name board down before reaching for his sister's hands.
        const lay=this.up(t,this.eAt('board',-0.38),0.8), dir=H.dir||1;
        board(q, H.x - 9*dir - 16*lay, H.y - 14 + 17*lay, -0.12*dir*(1-lay),1-0.15*lay);
      }
      // what comes in with the two of them
      const u = t - T.out; if (u > 0 && u < 3) for (let i = 0; i < 60; i++) { const v = (u * 1.4 + hash2(i, 1, 6951)) % 1, R = this.P.rival || { x: 100, y: 320 }; q.globalAlpha = (1 - v) * (1 - u / 3); px(q, R.x - 40 + 66 * hash2(i, 2, 6951), R.y - 4 - 34 * v + 40 * v * v, 2, 2, i % 3 ? '#cfe8f4' : '#ffffff'); } q.globalAlpha = 1;
      if (this.here('duelist') && t > T.out) this.cap(q, 'duelist'); const f = this.ev(t, this.sAt('dark', -1.2), this.sAt('dark', -0.7), 0.16, 0.4); if (f > 0) { q.globalAlpha = (uiMotion() ? 0.26 : 0.08) * f; px(q, -20, -20, AW + 40, AH + 40, '#c8d8f8'); q.globalAlpha = 1; }
    },
    cuesOf() { const T = this.TM(); return [['w', 0.4, 'a5Storm'], ['w2', 6, 'a5Storm'], ['in', T.out, 'pltIn'], ['s1', T.out + 0.7, 'pltStep'], ['s2', T.out + 1.3, 'pltStep'], ['s3', T.out + 1.9, 'pltStep'], ['dr', T.drop, 'edgHeavy'], ['th', this.sAt('dark', -1.1), 'a5Thunder'], ['kn', this.eAt('knock', -0.5), 'edgHeavy'], ['kn2', this.eAt('knock', -0.2), 'edgHeavy']]; },
  });

  // ================================================================ act 3: nine years of dusting
  const table = (q, x, y, t, o = {}) => { const f = (a, b, w, h, c) => px(q, x + a, y + b, w, h, c); f(-24, -24, 48, 4, '#180c10'); f(-23, -23, 46, 3, '#a86c3c'); f(-23, -23, 46, 1, '#f0b870'); for (const a of [-20, 17]) { f(a, -20, 3, 20, '#6c4024'); f(a, -20, 1, 20, '#a86c3c'); } for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) f(-10 + i * 3, -28 + j * 0.8, 3, 1, (i + j) % 2 ? '#2c4c3c' : '#e8e0c8'); for (const [i, h, c] of [[-9, 5, '#f4ecd8'], [-5, 4, '#f4ecd8'], [0, 6, '#2c3c34'], [4, 4, '#2c3c34'], [7, 5, '#f4ecd8']]) f(i, -28 - h, 2, h, c); f(13, -28, 6, 5, '#f0f0f4'); f(13, -28, 6, 1, '#ffffff'); f(19, -27, 1, 3, '#c8c8d4'); if (!o.dry) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; q.globalAlpha = 0.7 * (1 - u); f(15 + Math.sin(u * 6 + i) * 2, -30 - 14 * u, 1, 2, '#ffffff'); q.globalAlpha = 1; } f(-22, -26, 9, 3, '#7c2c34'); f(-22, -27, 9, 1, '#f4e8c8'); };
  A5S.table = table;
  scene('a5Dusting', {
    FIELD: 'towerstair', OTHERS: ['sister', 'rival', 'keeper'], FROM: 'walk', FIRST: 3.4, FOCUS: 320, Z: 1.7, TAIL: 1.6, AT: { hero: [264, 290], sister: [226, 274], mage: [204, 306], duelist: [296, 278], archer: [172, 280], healer: [150, 300], rival: [118, 272], keeper: [410, 288] }, f() { return this.LINES[this.li('foot')].who; }, m() { return this.LINES[this.li('chess')].who; }, TB: [470, 292],
    ways() { const F = this.AT[this.f()] || [264, 290], w = this.sAt('foot', -1.0), b = this.sAt('day', -0.4), m = this.m(), c = this.sAt('chess', -1.6), W = { keeper: [[-1, 640, 280], [1.4, 640, 280], [3.0, 410, 288], [w - 0.9, 410, 288], [w, F[0] + 20, F[1] + 2], [b, F[0] + 20, F[1] + 2], [b + 1.6, 430, 290], [this.sAt(this.any('exc', 'ket'), 0.8), 430, 290], [this.sAt(this.any('exc', 'ket'), 3.2), 700, 270]], sister: [[this.sAt('clean', -0.8), 226, 274], [this.sAt('clean', 0.4), 340, 262]] }; W[m] = (W[m] || []).concat([[c, ...(m==='sister' ? [340,262] : this.AT[m] || [204, 306])], [c + 1.5, 400, 300]]); const k = this.LINES[this.li('book')].who; if (k !== m && this.AT[k]) W[k] = [[this.sAt('book', -1.6), ...this.AT[k]], [this.sAt('book', -0.2), 372, 276]]; return W; },
    face(k, t) { return k === 'keeper' ? (t > this.sAt('her', -0.2) && t < this.sAt('her', 1.2) ? 1 : t > this.sAt('nine', 0.9) && t < this.eAt('nine') ? 1 : -1) : null; },
    acts() { const w = this.sAt('foot', -0.1), b = this.sAt('day', -0.4), r = this.li('read') >= 0 ? this.eAt('read', -0.9) : this.sAt('has'); return { keeper: [[0, 'idle', 0], [this.sAt('vis', -0.1), 'talk', 0.3], [this.eAt('vis', -0.5), 'idle', 0.3], [w, 'wipe', 0.3], [b, 'wipe', 0], [b + 0.3, 'idle', 0.3], [this.sAt('day'), 'talk', 0.3], [this.eAt('day'), 'idle', 0.3], [this.sAt('some'), 'talk', 0.3], [this.eAt('some'), 'idle', 0.3], [r, 'read', 0.4], [this.eAt(this.any('reply', 'has')), 'idle', 0.6]], sister: [[0, 'idle', 0], [this.sAt('clean'), 'bounce', 0.2], [this.eAt('clean'), 'idle', 0.3]] }; },
    hands: { um: ['mage', { lEx: 7, lEy: -24, lHx: 14, lHy: -25 }], book: ['all', {}] },
    under(q, t) { table(q, this.TB[0], this.TB[1], t); },
    over(q, t) { const a = this.sAt('um', 0.4), r = this.eAt('read', -0.7); if (this.li('um') < 0) return; const M = this.P[this.m()], K = this.P.keeper; if (t > a && t < r && M) { px(q, M.x + 12, M.y - 32, 5, 9, '#2c6c5c'); px(q, M.x + 13, M.y - 35, 3, 3, '#c8a068'); px(q, M.x + 12, M.y - 31, 1, 7, '#8ce0c0'); } else if (t >= r && t < this.sAt('exc') && K) this.paper(q, K.x - 13, K.y - 32, 10, 8); },
    shots() { const L = [[0, 330, 150, 1.0], [3.0, 340, 220, 1.45], [this.sAt('vis', 0.6), 370, 232, 1.7], [this.sAt('foot', 0.2), 300, 244, 2.1], [this.eAt('oth'), 300, 244, 2.1], [this.sAt('clean', 0.2), 340, 190, 1.35], [this.sAt('day', 0.4), 420, 234, 1.75], [this.sAt('book', -0.2), 420, 238, 1.95], [this.sAt('chess', -0.2), 426, 258, 2.0], [this.sAt('nine', -0.2), 426, 258, 2.1]]; if (this.li('um') >= 0) L.push([this.sAt('um', -0.2), 420, 258, 2.0], [this.sAt('read', -0.2), 422, 263, 2.35], [this.eAt('reply'), 422, 263, 2.35], [this.sAt('is', -0.6), 340, 226, 1.6]); else L.push([this.sAt('sis', -0.2), 390, 232, 1.8], [this.sAt('has', -0.2), 430, 258, 2.3], [this.eAt('has'), 430, 258, 2.3], [this.sAt('ket', 0.6), 400, 230, 1.7]); return L; },
    cuesOf() { const L = [['do', 0.6, 'hvCreak'], ['bl', 3.0, 'a5Bell'], ['tk', 1.2, 'a5Tick'], ['tk1', 3.2, 'a5Tick'], ['tk2', 5.2, 'a5Tick']]; for (let i = 0; i < 5; i++) L.push(['wp' + i, this.sAt('foot', 0.2 + i * 0.5), 'a5Wipe']); L.push(['ket', this.eAt(this.any('exc', 'ket'), 1.6), 'a5Kettle']); return L; },
  });
  // ---------------------------------------------------------------- what it was like: on the stairs, round his little stove
  scene('a5Hum', {
    FIELD: 'towerstair', OTHERS: ['sister', 'rival', 'keeper'], FROM: 'stand', FIRST: 3.0, FOCUS: 320, Z: 1.9, TAIL: 3.2, AT: { hero: [258, 290], sister: [292, 276], mage: [214, 304], duelist: [198, 272], archer: [386, 277], healer: [420, 286], rival: [154, 262], keeper: [346, 292] }, fire: [304, 300],
    sits(k, t) { return 1; void t; }, face(k,t) { if (k==='archer' && t>=this.sAt('tess',0.25)) return 1; return ['archer', 'healer', 'keeper'].includes(k) ? -1 : k === 'sister' ? 1 : null; }, acts() { return { sister: [[0, 'kneel', 0]], keeper: [[0, 'sit', 0], [this.sAt('big', 0.2), 'show', 0.4], [this.eAt('big'), 'sit', 0.5], [this.sAt('how', -0.2), 'talk', 0.5], [this.eAt('how', 0.4), 'sit', 0.6], [this.eAt('good', -0.4), 'read', 0.7]], rival: [[0, 'settle', 0]] }; },
    heroDo(p, S, t) { return SIT(t); },
    under(q) { const h = this.P.hero || { x: 258, y: 290 }; crate(q, h.x - 3, h.y); },
    over(q, t) { const [x, y] = this.fire, f = (a, b, w, h, c) => px(q, x + a, y + b, w, h, c); f(-8, -14, 17, 15, '#100c14'); f(-7, -13, 15, 13, '#c89038'); f(-7, -13, 3, 13, '#ffe08c'); f(5, -13, 3, 13, '#7c5018'); f(-4, -10, 9, 7, '#3c1410'); f(-3, -9, 7, 5, '#ff8c34'); f(-2, -7 - (Math.floor(t * 8) % 2), 5, 4, '#ffe08c'); f(-9, -16, 19, 3, '#8c6020'); f(-9, -16, 19, 1, '#ffe08c'); f(-6, -27, 12, 11, '#8c98ac'); f(-6, -27, 3, 11, '#dce4ec'); f(6, -25, 5, 2, '#8c98ac'); f(-4, -29, 8, 2, '#dce4ec'); for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; q.globalAlpha = 0.6 * (1 - u); f(11 + 4 * u + Math.sin(u * 5 + i), -27 - 16 * u, 2, 2, '#ffffff'); } q.globalAlpha = 1;
      // the two notes, as somebody hums them
      const a = this.sAt('down', 1.9), H = this.P[this.LINES[this.li('down')].who] || { x: 404, y: 302 }; for (const [d, w] of [[0, 0], [0.9, 1]]) { const u = (t - a - d) / 2.2; if (u > 0 && u < 1) { q.globalAlpha = 1 - u; const X = H.x - 12 - 16 * u + 3 * Math.sin(u * 7), Y = H.y - 44 - 18 * u + (w ? -8 : 0); px(q, X, Y, 4, 3, '#ffe8b0'); px(q, X + 3, Y - 7, 1, 8, '#ffe8b0'); } } q.globalAlpha = 1; },
    glows(t) { return [{ x: 304, y: 288, r: 150, soft: 70, col: [255, 176, 96], a: 0.5 + 0.04 * Math.sin((t || 0) * 8) }]; },
    shots() {
      const who = this.LINES[this.li('down')].who;
      const x = (this.AT[who][0] + this.AT.keeper[0]) / 2;
      return [[0,320,160,1.05], [2.8,304,246,1.75], [this.sAt('big',-0.2),330,250,1.95],
        [this.sAt('two',-0.4),x,250,2.1], [this.sAt('down',-0.2),x,252,2.25],
        [this.eAt('down'),x,252,2.3], [this.sAt('how'),x,250,2.12],
        [this.sAt('oh',-0.3),290,246,1.9], [this.sAt('did'),314,245,1.9],
        [this.eAt('safe'),337,247,2.16], [this.sAt('dry'),x,250,2.1], [this.eAt('good'),x,250,2.12],
        [this.sAt('tess'),402,256,2.15], [this.eAt('with'),402,256,2.2], [this.len,330,210,1.5]];
    },
    cuesOf() { const a = this.sAt('down', 1.9); return [['tk', 1, 'a5Tick'], ['tk1', 3, 'a5Tick'], ['hum', a, 'a5HumA'], ['hum2', a + 0.9, 'a5HumB'], ['tk2', this.eAt('good', 0.3), 'a5Tick'], ['tk3', this.eAt('good', 1.3), 'a5Tick']]; },
  });

  // ================================================================ before the Keeper: it's her size
  // the light that runs round all the glass when she's in it: k how bright, t when
  const glass = (q, t, k, pose = 0) => { if (k <= 0) return; const s0 = q.globalAlpha; for (let i = 0; i < 26; i++) { const y = 20 + i * 6.4, w = 70 * Math.sqrt(Math.max(0.12, 1 - Math.pow((y - 100) / 104, 2))) + 4, u = ((t * (0.35 + 0.2 * k) + i * 0.031 + pose * 0.3) % 1), x = 320 - w + 2 * w * u; q.globalAlpha = s0 * k * 0.85; px(q, x - 9, y, 18, 1, '#ffe8b8'); px(q, x - 4, y, 8, 2, '#ffffff'); q.globalAlpha = s0 * k * 0.4; px(q, 640 - x - 7, y + 2, 14, 1, '#ffb878'); } for (let r = 0; r < 4; r++) { q.globalAlpha = s0 * k * 0.1; const R = 26 + r * 15; for (let y = -R; y < R; y += 1) { const w = Math.sqrt(R * R - y * y) * 0.8; px(q, 320 - w, 104 + y, w * 2, 1, '#ffe0a0'); } } q.globalAlpha = s0; };
  A5S.glass = glass;
  const PLATE = [320, 189];
  scene('a5Size', {
    noBlade:true, stowRapier:true,
    FIELD: 'lamproom', OTHERS: ['sister', 'rival', 'keeper'], FROM: 'walk', FIRST: 3.6, FOCUS: 280, Z: 1.5, TAIL: 0.9, AT: { hero: [250, 262], sister: [282, 246], mage: [200, 270], duelist: [214, 244], archer: [172, 256], healer: [142, 268], rival: [114, 248], keeper: [440, 260] },
    TM() { return { on: this.sAt('fits', -0.9), rise: this.sAt('wind', -1.2) }; },
    ways() {
      const T = this.TM();
      // She walks over while asking about the empty spot. Keep the later
      // hop onto the plate separate, even at the fastest text setting.
      const step = Math.max(3, this.sAt('goes', -0.45));
      return {
        sister: [[step, 282, 246], [step + 1.45, 356, 240], [T.on, 356, 240], [T.on + 0.6, PLATE[0], PLATE[1] + 6]],
        hero: [[this.sAt('no', 0.1), 250, 262], [this.sAt('no', 1.2), 296, 248]],
        keeper: [[this.sAt('eleven', -0.6), 440, 260], [this.sAt('eleven', 0.8), 402, 252], [this.sAt('sorry', 0.8), 402, 252], [this.sAt('sorry', 2.0), 470, 244]]
      };
    },
    place(k, t) {
      const C = this.where(k, t), T = this.TM();
      if (k === 'sister') {
        // The path already crosses to the plate. Keep that depth during the hop.
        const u = t - T.on;
        C.lift = 14 * on01(u, 0.2, 0.25) + hop(u - 0.2, 12, 1, 0.45);
        if (u >= 0 && u < 0.6) { C.on = 0; C.dir = 1; }
      }
      return C;
    },
    face(k, t) { return k === 'keeper' ? (t > this.sAt('sorry', 1.9) ? 1 : -1) : k === 'sister' ? (t < this.TM().on ? 1 : t > this.sAt('again') && t < this.sAt('bright') ? -1 : 1) : null; },
    acts() { const T = this.TM(); return { sister: [[0, 'idle', 0], [T.on + 0.2, 'hopA', 0.12], [T.on + 0.75, 'idle', 0.2], [this.sAt('like', 0.2), 'up', 0.25], [this.sAt('again', 0.8), 'up', 0], [this.sAt('again', 1.1), 'n5p', 0.25], [this.sAt('eleven', 0.6), 'idle', 0.6]], keeper: [[0, 'idle', 0], [this.sAt('eleven', -0.4), 'capOff', 0.5], [this.eAt('hurt'), 'capOff', 0], [this.sAt('sorry', 1.9), 'wind', 0.4]], rival: [[0, 'idle', 0]] }; },
    lit(t) { const T = this.TM(); return 0.35 * on01(t, T.on + 0.4, 0.6) + 0.5 * this.ev(t, this.sAt('like', 0.4), this.sAt('eleven'), 0.4, 1.2) + 0.35 * this.ev(t, this.sAt('again', 1.0), this.eAt('bright'), 0.4, 1.6); },
    under(q, t) { glass(q, t, this.lit(t), t > this.sAt('again', 1) ? 1 : 0); },
    heroDo(p, S, t) { const w = this.ev(t, this.sAt('no', -0.1), this.len, 0.25, 0.4); return w > 0 ? poseMix(p, this.heroFlat(S.st, { f: 20, s: 3, u: 66 }, this.SIDE_L, 0.14), w * this.ev(t, this.sAt('no', -0.1), this.eAt('come'), 0.2, 0.4)) : p; },
    crashK(t) { const r = t - this.TM().rise - 0.8; return r > 0 ? Math.min(1, r) : 0; },
    shots() { const T = this.TM(); return [[0, 320, 120, 1.0], [3.4, 300, 200, 1.4], [T.on, 320, 170, 1.7], [this.sAt('pose', -0.2), 270, 210, 1.55], [this.sAt('like'), 320, 164, 1.75], [this.sAt('again', 0.8), 320, 160, 1.6], [this.sAt('again', 2.4), 320, 130, 1.15], [this.eAt('bright'), 310, 170, 1.3], [this.sAt('eleven', -0.6), 390, 214, 1.8], [this.sAt('ok', -0.2), 320, 176, 2.1], [this.sAt('no', -0.05), 296, 210, 2.1], [this.sAt('stand', -0.1), 316, 180, 1.9], [this.sAt('hurt', -0.1), 390, 214, 1.8], [this.sAt('come', -0.05), 300, 210, 2.2], [this.sAt('sorry', -0.2), 392, 214, 1.9], [T.rise + 0.4, 440, 206, 1.6], [this.len, 320, 180, 1.1]]; },
    camera(t) { const c = Up.camera.call(this, t), k = this.crashK(t); c.y += 1.6 * k * Math.sin(t * 34); c.x += k * Math.sin(t * 27); return c; },
    glows(t) { const k = this.lit(t || 0); return k > 0 ? [{ x: 320, y: 130, r: 360, soft: 110, col: [255, 226, 170], a: 0.8 * k }] : []; },
    cuesOf() { const T = this.TM(); return [['tk', 1, 'a5Tick'], ['tk1', 2.6, 'a5Tick'], ['on', T.on + 0.6, 'a5Glass'], ['g2', this.sAt('like', 0.4), 'a5Glass'], ['g3', this.sAt('again', 1.0), 'a5Glass'], ['w1', T.rise, 'a5Crank'], ['w2', T.rise + 0.7, 'a5Crank'], ['w3', T.rise + 1.4, 'a5Crank'], ['r', T.rise + 0.8, 'hbmRumble'], ['r2', T.rise + 2.2, 'hbmRumble'], ['tk5', this.eAt('eleven'), 'a5Tick']]; },
  });

  // ================================================================ the end of the area: one turn
  scene('a5Turn', {
    harbourReply() { return this.LINES[this.li('did')].who==='sister'; },
    release() { return this.harbourReply() ? this.sAt('go',-0.5) : this.sAt('not',0.25); },
    noBlade:true, stowRapier:true,
    cutaways(t) {
      const T = this.TM();
      this.blendShot(t, T.sweep, 0.26);
      this.blendShot(t, T.stop, 0.2);
      this.blendShot(t, T.sea, 0.36);
      this.blendShot(t, T.out, 0.38);
    },
    OTHERS: ['sister', 'rival', 'keeper'], FROM: 'stand', FIRST: 2.8, FOCUS: 280, Z: 1.6, TAIL: 7.0, AT: { hero: [276, 252], sister: PLATE, mage: [208, 266], duelist: [214, 242], archer: [246, 258], healer: [170, 264], rival: [136, 246], keeper: [410, 254] },
    HOLD: { id: 'beach', before: 13.4, at() { return [320, 150]; }, go() { Sfx.play('a5Crank'); } },
    TM() { const h = this.sAt('huh', -4.0); return { sweep: this.pressAt == null ? Infinity : this.pressAt + 1.0, stop: h, down: h + 1.5, sea: this.sAt('way', -2.0), out: this.sAt('str', 1.2) }; },
    fieldAt(t) { return t > this.TM().sea ? 'opensea' : 'lamproom'; },
    sea(q, t) { return A5V.sky(q, t, { pan: 1160, calm: true }); },
    ways() { const T = this.TM(), n = T.sea, w = this.sAt('not', -1.4); return { sister: [[T.down + 0.7, PLATE[0], PLATE[1] + 8], [T.down + 1.3, 304, 246], [n, 304, 246], [n, 140, 250]], hero: [[this.eAt('no',-0.4),276,252],[this.sAt('feel',0.1),283,248],[n, 283, 248], [n, 92, 254]], mage: [[n, 208, 266], [n, 330, 262]], duelist: [[n, 214, 242], [n, 396, 252]], archer: [[n, 246, 258], [n, 190, 264]], healer: [[n, 170, 264], [n, 450, 262]], rival: [[n, 136, 246], [n, 500, 248]], keeper: [[w, 410, 254], [w + 1.4, 352, 234], [this.sAt('go', -0.4), 352, 234], [this.sAt('go', 0.8), 368, 262], [n,368,262], [n,248,248]] }; },
    place(k, t) { const C = this.where(k, t), T = this.TM(); if (k === 'sister' && t < T.down + 1.3) { C.lift = t < T.down ? 14 : 14 + 20 * Math.sin(Math.PI * clamp((t - T.down) / 1.2, 0, 1)) - 14 * clamp((t - T.down) / 1.2, 0, 1); if (t < T.down) C.y = PLATE[1] + 8; } return C; },
    face(k, t) { const T = this.TM(); return k === 'keeper' ? -1 : k === 'sister' ? (t > T.sea ? -1 : -1) : k === 'hero' ? (t > T.sea ? -1 : 1) : t > T.sea ? -1 : null; },
    acts() { const T = this.TM(), p = this.holdAt(); return { sister: [[0, 'idle', 0], [this.sAt('watch', 0.3), 'up', 0.3], [p, 'ready', 0.4], [this.pressAt == null ? Infinity : this.pressAt, 'n1c', 0.1], [this.pressAt == null ? Infinity : this.pressAt + 0.3, 'n1f', 0.2], [T.stop, 'idle', 0], [T.down, 'hopA', 0.15], [T.down + 1.2, 'land', 0.08], [T.down + 1.5, 'idle', 0.4]], keeper: [[0, 'sit', 0], [this.sAt('not', -1.4), 'idle', 0.4], [this.sAt('not', -0.1), 'wipe', 0.3], [this.eAt('not', 0.2), 'idle', 0.4], [this.sAt(this.harbourReply()?'cold':'did'), 'talk', 0.4], [this.eAt('cold'), 'idle', 0.4], [this.sAt('go'), 'talk', 0.4], [this.eAt('go'), 'idle', 0.4]], rival: [[0, 'idle', 0], [T.sea, 'settle', 0]] }; },
    solid(t) { const T = this.TM(); return t > T.down && t < T.sea ? 3 : 0; },
    heroDo(p,S,t) {
      if (t > this.TM().sea) return poseMix(p,this.heroFlat(S.st,WHEELHANDS[0],WHEELHANDS[1],0.1),1);
      const w = this.ev(t,this.eAt('no',-0.1),this.release(),0.6,0.75);
      return w ? poseMix(p,this.heroFlat(S.st,{f:34,s:5,u:54},{f:30,s:-4,u:55},0.12),w) : p;
    },
    touch(p,k,t) {
      if (k!=='sister') return;
      const w=this.ev(t,this.sAt('huh',-1.45),this.release(),0.6,0.7);
      if (w>0.1) p.stOn=1;
      p.rest=1-w;
      p.hLf=lerp(p.hLf,36,w); p.hLs=lerp(p.hLs,-8,w);
      p.hLu=lerp(p.hLu,112-46*on01(t,this.eAt('no',-0.1),0.6),w);
    },
    lit(t) { const T = this.TM(); return t > T.sea ? 0 : 0.6 + 0.4 * this.ev(t, this.holdAt() - 1, this.holdAt() + 6, 0.6, 1) - 0.75 * on01(t, T.stop, 1.6); },
    under(q, t) { const T = this.TM(); if (t > T.sea) wheel(q, 0.05 - 2.4 * (1 - on01(t, this.sAt('str', -0.5), 0.9))); else glass(q, t < T.stop ? t : T.stop + 1.6 * (1 - Math.exp(-(t - T.stop))), this.lit(t), 1); },
    shots() { const T = this.TM(), e = 0.004, h = this.holdAt(); return [[0, 320, 130, 1.05], [2.6, 310, 190, 1.5], [h, 320, 168, 1.8], [T.stop, 320, 140, 1.15], [T.down + 1.2, 310, 196, 1.8], [this.sAt('huh', -0.3), 300, 214, 2.6], [this.eAt('no'), 300, 214, 2.7], [this.eAt('hold'), 293, 212, 2.65], [this.sAt('not', -0.6), 340, 190, 1.9], [this.sAt('find', -0.1), 311, 210, this.harbourReply()?2.23:1.9], [this.eAt('cold'), this.harbourReply()?313:350, 206, 2.1], [this.eAt('go'), 350, 206, 1.9], [T.sea - e, 350, 206, 1.9], [T.sea, 300, 150, 1.1], [this.sAt('str', -0.4), 130, 190, 1.8], [T.out, 130, 188, 1.85]]; },
    wide(t) {
      const T = this.TM(); if (t >= T.sweep && t < T.stop) { const s = t - T.sweep, f = (q, w) => A5V.sweep(q, w, s); f.deaf = s < 12.5; f.y = 150; f.z = 1 + 0.0 * s + 0.75 * on01(t, this.sAt('there', -0.6), 5); f.x = lerp(320, 288, on01(t, this.sAt('there', -0.6), 5)); return f; }
      if (t >= T.out) { const s = t - T.out, f = (q, w) => { A5V.calm(q, w, { sway: 0.7 }); const x = 250 + 6 * s, h = 58 - 2.4 * s; A5V.mini(q, x, 184 - 0.8 * s, Math.max(20, h), w); for (let i = 0; i < 40; i++) { const u = i / 40; q.globalAlpha = 0.6 * (1 - u); px(q, x - 30 - 260 * u, 186 + 6 * u + Math.sin(i * 0.7 + w * 2) * (1 + 3 * u), 5, 1, '#a8c8e0'); px(q, x - 30 - 260 * u, 190 + 26 * u + Math.sin(i * 0.7 + w * 2) * (1 + 3 * u), 5, 1, '#a8c8e0'); } q.globalAlpha = 1; }; f.z = 1.7 - 0.7 * on01(t, T.out, 8); f.x = 330; f.y = 172; return f; } return null;
    },
    over(q,t) {
      // The light belongs to her raised palm, even as she lowers it into his.
      const C=this.P.sister, hand=this.seats.sister?.st.hand;
      if (!C || !hand) return;
      const w=this.ev(t,this.sAt('huh',-0.95),this.release(),0.45,0.6);
      if (!w) return;
      const x=C.x+C.dir*hand.x, y=C.y-(C.lift||0)+hand.y;
      q.save();
      q.globalAlpha*=w*0.64;
      px(q,x-2,y-2,4,4,'#f6d7c8');
      px(q,x-1,y-2,1,1,'#ffffff');
      px(q,x+1,y+1,1,1,'#a8c0f0');
      q.restore();
    },
    glows(t) { const k = this.lit(t || 0); return k > 0.02 ? [{ x: 320, y: 130, r: 360, soft: 110, col: [255, 226, 170], a: 0.8 * k }] : []; },
    after(s) { void s; Bank.story.a5Done = true; Bank.save(); },
    cuesOf() { const T = this.TM(), L = [['tk', 1, 'a5Tick']]; if (isFinite(T.sweep)) L.push(['hum', T.sweep, 'a5HumLong'], ['b1', T.sweep + 3.4, 'btBell'], ['ch', T.sweep + 4.6, 'a5Cheer'], ['h', T.sweep + 6.0, 'hbmHorn'], ['wh', T.sweep + 7.4, 'a5Whale']); if (this.harbourReply()) L.push(['answer',this.eAt('did',0.35),'hbmHorn'],['reply',this.eAt('find',0.12),'a5Buoy']); L.push(['bell', this.sAt('him', 0.1), 'a5Buoy'], ['bell2', this.sAt('him', 1.3), 'a5Buoy'], ['st', T.stop, 'a5Glass'], ['wp', this.sAt('not', 0.2), 'a5Wipe'], ['wp2', this.sAt('not', 0.7), 'a5Wipe'], ['sea', T.sea, 'a5Lap'], ['whl', this.sAt('str', -0.4), 'a5Wheel'], ['sea2', T.out + 1, 'a5Lap']); return L; },
  });
}

// ================================================================ when they play (each once a save, 'cut.' + id in Bank.story), and when the boat is asked about (each run)
if (typeof Run !== 'undefined' && typeof ACTS !== 'undefined' && ACTS[13] && !Run.start.area5 && Object.keys(A5_SCENES).length) {
  // round the bosses (js/run.js plays these)
  for (const [n, a, b, k] of [[13, 'a5Eye', 'a5Stubborn', /^whaler/], [14, 'a5Hats', 'a5Cast', /^admiral/], [15, 'a5Size', 'a5Turn', /^keeper/]]) for (const E of ACTS[n].enc.boss) if (k.test(E.kinds[0])) { E.beforeCut = a; E.afterCut = b; }
  const seen = id => !!Bank.story['cut.' + id], mark = id => {
    // A later act can start at the Gate with a different party. Remember
    // who heard the story, and whether Tess actually offered to come.
    const B = Bank.story, here = k => (Run.s?.party || []).some(p => p.kind === k);
    if (id === 'a5Ashore') B.a5AshoreSimon = here('duelist');
    // Bank.load treats a bare string as a seen flag and drops false flags.
    // Keep the witness and the answer together as a saved record.
    if (id === 'a5Cough') (B.a5Watch ||= {}).listener = a5OarsListener(here);
    if (id === 'a5Hum') {
      const watch = B.a5Watch ||= {};
      watch.pair = a5WatchPair(here);
      watch.lostLamp = true;
    }
    B['cut.' + id] = true;
    Bank.save();
  };
  // one thing after another: a scene's id, or a step (done => ...)
  const chain = (L, then) => { const go = i => { if (i >= L.length) return then(); const x = L[i], next = () => go(i + 1); if (typeof x === 'function') return x(next); mark(x); Cutscene.play(x, next); }; go(0); };
  // setting out: the quay, her name, the first part, and one finger. Straight to a later act from the Gate: the part or two she would have had by then
  const st0 = Run.start;
  Run.start = function (...a) {
    if (typeof Ember === 'undefined' || typeof App === 'undefined' || App.area !== 5) return st0.apply(this, a);
    const es0 = Ember.start;
    Ember.start = function (then) {
      Ember.start = es0; const s = Run.s; if (!s || s.act < 13 || s.act > 15) return es0.call(this, then); const L = [], first = s.act === 13 && !seen('a5Quay');
      if (first) L.push('a5Quay'); if (!Boat.named()) L.push(n => Boat.ask(n)); L.push(n => Boat.pick('first', n)); if (s.act === 14) L.push(n => Boat.pick('mid', n)); if (s.act === 15) { s.fromGate15 = true; if (seen('a5Rocks')) L.push(n => { Boat.S().sunk = true; n(); }); } if (first) L.push('a5Push');
      chain(L, () => (first ? then() : es0.call(this, then)));
    };
    try { return st0.apply(this, a); } finally { Ember.start = es0; }
  };
  Run.start.area5 = true;
  // on the way: what each act has waiting, and at which stop
  const FIRE = { 13: ['a5Star'], 14: ['a5Dance'], 15: ['a5Hum'] }, en0 = Run.enter;
  Run.enter = function (n) {
    const s = this.s; if (!s || !n || s.act < 13 || s.act > 15) return en0.apply(this, arguments);
    const L = [], fire = n.type === 'rest' && !s.actCamp, half = n.row >= Math.floor((mapRows(s.map) - 1) / 2), add = id => { if (!seen(id) && !L.includes(id)) { L.push(id); return true; } return false; }, one = () => !L.some(x => typeof x === 'string');
    if (s.act === 13) { add('a5Stars'); if (half && !Boat.S().asked.mid && !fire) L.push(d => Boat.pick('mid', d)); }
    if (s.act === 14) { add('a5Lamps'); if (n.type !== 'boss' && !fire) { if (n.row >= 1 && one() && A5_SCENES.hrDark) add('hrDark'); if (seen('a5Dance') && one() && A5_SCENES.hrMeet) add('hrMeet'); if (n.row >= 3 && one()) add('a5Cough'); if (half && one()) add('a5Trade'); if (half && !Boat.S().asked.raft) L.push(d => Boat.pick('raft', d)); } }
    if (s.act === 14 && n.type === 'boss' && A5_SCENES.hrMeet && !seen('hrMeet')) add('hrMeet');
    if (s.act === 15) {
      if (!Boat.S().sunk) { add('a5Rocks'); L.push(d => Boat.keep(d)); }
      add('a5Ashore');
      // Row zero is the wreck and the first fight. Meet the Keeper on the
      // next stop, before any tower event. Save the stove for a later fire.
      if (one() || n.type==='boss') add('a5Dusting');
      if (n.type==='boss') add('a5Hum');
    }
    if (fire && (s.act!==15 || one() || n.row===mapRows(s.map)-2)) for (const id of FIRE[s.act]) add(id);
    if (!L.length) return en0.apply(this, arguments);
    const quiet = fire && L.some(x => typeof x === 'string') && typeof CampTalk !== 'undefined' ? CampTalk : null;
    chain(L, () => { App.screen = 'run'; const ar = quiet && quiet.arrive; if (quiet) quiet.arrive = () => {}; try { en0.call(this, n); } finally { if (quiet) quiet.arrive = ar; } });
  };
}
