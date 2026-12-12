'use strict';
// The concept: the Gate, choosing where to go, and setting out (2026-12-11; see kit.js).

// the acts you can set out for (from js/acts.js and js/area2.js), with their foes
const DESTS = (() => {
  const out = [];
  Object.keys(typeof ACTS !== 'undefined' ? ACTS : {}).map(Number).sort((a, b) => a - b).forEach((key, i) => {
    const A = ACTS[key];
    if (!A || !A.name) return;
    const kinds = [];
    const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o.kinds)) for (const k of o.kinds) if (!kinds.includes(k) && KITS[k] && ART[artOf(k)]) kinds.push(k); for (const v of Object.values(o)) if (v && typeof v === 'object' && v !== o.kinds) walk(v); };
    walk(A.fights || A);
    out.push({ i, area: A.area || 1, act: (((key - 1) % 3) + 1), name: A.name.toUpperCase().replace(/^THE /, 'THE '), field: A.field, kinds: kinds.slice(0, 4), lv: [3, 6, 9, 12, 15, 18][i] || 9 });
  });
  return out.slice(0, 6);
})();
// paints a field once and keeps it (Stage.use paints the stage's own)
const fieldPics = {};
function fieldPic(id) {
  if (fieldPics[id] !== undefined) return fieldPics[id];
  try { Stage.use(id); const c = document.createElement('canvas'); c.width = AW; c.height = AH; c.getContext('2d').drawImage(Stage.bg, -Stage.M, -Stage.M); fieldPics[id] = c; }
  catch (e) { fieldPics[id] = null; }
  return fieldPics[id];
}
// a field behind a screen, darkened and tinted toward the ember
function fieldBack(id, dark = 0.55) {
  const c = fieldPic(id), g = UI.g;
  if (c) g.drawImage(c, 0, 0); else { g.fillStyle = COAL[0]; g.fillRect(0, 0, W, H); }
  g.fillStyle = `rgba(11,6,7,${dark})`; g.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- the Gate

const GATE_ROWS = [
  { k: 'SET OUT', say: 'Leave town and start the run.', to: 'depart' },
  { k: 'DESTINATION', say: 'Choose where the run goes.', to: 'dest' },
  { k: 'PARTY', say: 'See who is with you, and how they are doing.', to: 'party' },
  { k: 'GEAR', say: 'Equipped gear stays as it is for the whole run.', to: 'gear' },
  { k: 'ARTS', say: 'The moves each fighter takes with them.', to: 'arts' },
  { k: 'OPTIONS', say: 'Sound, timing and how the game looks.', to: 'options' },
];
const GateScr = {
  sel: 0, selT: -9, dest: 4,
  enter() { this.selT = Proto.t; },
  key(code) {
    if (code === 'ArrowUp' || code === 'ArrowDown') { this.sel = (this.sel + (code === 'ArrowUp' ? -1 : 1) + GATE_ROWS.length) % GATE_ROWS.length; this.selT = Proto.t; snd('uiMove'); }
    else if (code === 'Enter' || code === 'Space') { const r = GATE_ROWS[this.sel]; Proto.go(r.to, null, r.to === 'depart' ? 'flash' : r.to === 'party' ? 'strips' : 'cut'); }
  },
  draw() {
    const g = UI.g, t = Proto.t, D = DESTS[this.dest], r = GATE_ROWS[this.sel];
    const sc = PicArt.get('scene.title');
    if (sc) { g.drawImage(sc, 0, 0); g.fillStyle = 'rgba(11,6,7,0.62)'; g.fillRect(0, 0, W, H); }
    backdrop(1, 'THE GATE', Proto.age, 230, { clear: true, foot: false, wordN: 7 });
    titleSlab('THE GATE', Proto.age, { n: 3 });
    const rows = GATE_ROWS.map(q => ({ k: q.k, tag: q.k === 'SET OUT' ? 'AREA ' + D.area : q.k === 'DESTINATION' ? 'ACT ' + D.act : '' }));
    cmdList(rows, { x: 24, y: 74, step: 35, stag: 9, slope: -0.07, side: 1, minW: 180, get: () => this.sel }, this.sel, this.selT, Proto.age);
    // the party, standing in a leaning line on the right, the one in front largest
    PARTY_KINDS.slice().reverse().forEach((k, j) => {
      const i = 4 - j, nm = `full.${k}.stand`, im = pic(nm, 1), inK = back(Proto.age - 0.2 - i * 0.06, 0.3);
      if (!im) return;
      const x = 330 + i * 56 - im.width / 2 + (1 - inK) * 200, y = 300 - im.height - i * 10 + Math.round(Math.sin(t * 2 + i) * 1);
      posed(g, nm, 1, x, y, { shadow: i === 0, sway: 0 });
    });
    // where the run goes
    const bx = 330, by = 40;
    slab(g, bx + 4, by + 4, 290, 38, 10, '#05040a'); blade(g, bx, by, 290, 38, 10, 0, steel);
    hit(bx, by, 290, 38, () => {}, { click: () => Proto.go('dest', null, 'cut'), id: 'gatedest' });
    if (mouseIn(bx, by, 290, 38)) { g.fillStyle = HOT[1]; g.fillRect(bx + 14, by + 36, 262, 1); }
    uiText(`AREA ${D.area}  ·  ACT ${D.act}`, bx + 20, by + 12, { color: HOT[2] });
    txt(g, D.name, bx + 20, by + 16, 1, HOT[0], { outline: INK });
    uiText('USUAL LEVEL ' + D.lv, bx + 278, by + 12, { color: HY.dim, align: 'right' });
    footBar(r.say, 'UP  DOWN  CHOOSE    ENTER  GO');
    coverOpen(Proto.age, 1);
  },
};
Proto.add('gate', GateScr);

// ---------------------------------------------------------------- Destination: each act as a big card over its own field

const DestScr = {
  sel: 4, selT: -9, prev: -1,
  enter() { this.sel = GateScr.dest; this.selT = Proto.t; this.prev = -1; },
  key(code) {
    if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown') {
      this.prev = this.sel; this.sel = (this.sel + (code === 'ArrowLeft' || code === 'ArrowUp' ? -1 : 1) + DESTS.length) % DESTS.length; this.selT = Proto.t; snd('uiMove');
    } else if (code === 'Enter' || code === 'Space') { GateScr.dest = this.sel; snd('cardIn'); Proto.go('gate', null, 'cut'); }
    else if (code === 'Escape') Proto.go('gate', null, 'wipe');
  },
  draw() {
    const g = UI.g, t = Proto.t, D = DESTS[this.sel], age = t - this.selT;
    fieldBack(D.field, 0.35);
    // the old field, cut away along a leaning line
    if (this.prev >= 0 && age < 0.25) {
      const c = fieldPic(DESTS[this.prev].field);
      if (c) { PG.clearRect(0, 0, W, H); PG.drawImage(c, 0, 0); PG.fillStyle = 'rgba(11,6,7,0.35)'; PG.fillRect(0, 0, W, H); PG.globalCompositeOperation = 'destination-out'; const k = ease(age, 0.25); for (let y = 0; y < H; y++) PG.fillRect(0, y, Math.round(-100 + k * 900 - y * 0.5), 1); PG.globalCompositeOperation = 'source-over'; g.drawImage(PC, 0, 0); }
    }
    backdrop(1, null, 0, 0, { clear: true, band: false, foot: false });
    titleSlab('DESTINATION', Proto.age, { n: 3 });
    // the acts as a row of leaning tabs along the top right
    DESTS.forEach((q, i) => {
      const on = i === this.sel, x = 330 + i * 48, y = 16 - (on ? 4 : 0);
      if (on) blade(g, x, y, 44, 30, 8, 0, steel); else slab(g, x, y, 44, 30, 8, 'rgba(20,14,15,0.9)');
      uiText(`${q.area}-${q.act}`, x + 24, y + 19, { color: on ? HOT[0] : HY.dim, align: 'center' });
      hit(x, y, 44, 30, () => steer(() => this.sel, i, 'ArrowRight'), { id: 'desttab' + i });
    });
    // the big card: area, act, name huge, level, the foes
    const k = back(age, 0.28), x = 40 - (1 - k) * 120, y = 92;
    hit(x, y, 420, 200, () => {}, { id: 'destcard' });
    slab(g, x + 8, y + 8, 420, 200, 22, HOT[4]); slab(g, x, y, 420, 200, 22, 'rgba(14,10,11,0.94)');
    uiText(`AREA ${D.area}  ·  ACT ${D.act}`, x + 34, y + 20, { color: HOT[1] });
    popWord(g, D.name, x + 30, y + 28, 3, age, CREAM, null, { outline: INK });
    uiText(`USUAL LEVEL ${D.lv}   ·   ${D.lv <= 9 ? 'FULL XP' : 'LESS XP'}`, x + 34, y + 76, { color: HY.dim });
    uiText('FOES HERE', x + 34, y + 98, { color: HOT[2] });
    D.kinds.forEach((kd, i) => {
      const cx = x + 30 + i * 92, cy = y + 104, kk = back(age - 0.1 - i * 0.05, 0.26), bust = typeof destBust === 'function' ? destBust(kd, 80, 64) : null;
      slab(g, cx + 3, cy + 3 + (1 - kk) * 40, 84, 70, 8, '#3a1410');
      slab(g, cx, cy + (1 - kk) * 40, 84, 70, 8, '#1a1213');
      if (bust) g.drawImage(bust, cx + 4, cy + 2 + (1 - kk) * 40);
      const nm = ((KITS[kd] && KITS[kd].name) || kd).toUpperCase();
      slab(g, cx - 2, cy + 56 + (1 - kk) * 40, 84, 14, 4, CREAM);
      uiText(nm.length > 13 ? nm.slice(0, 12) + '.' : nm, cx + 6, cy + 66 + (1 - kk) * 40, { color: INK });
    });
    footBar('Choose where the run goes. Your party is set at the Gate.', 'LEFT  RIGHT  CHOOSE    ENTER  PICK    ESC BACK');
    coverOpen(Proto.age, 1);
  },
};
Proto.add('dest', DestScr);

// ---------------------------------------------------------------- Setting out: the party slams in, then the act's card

const DepartScr = {
  enter() { this.played = {}; },
  step() {
    const a = Proto.age;
    PARTY_KINDS.forEach((k, i) => { const at = 0.25 + i * 0.22; if (a >= at && !this.played[k]) { this.played[k] = 1; snd(i === 0 ? 'dPush' : 'whoosh'); Sparks.burst(110 + i * 105, 210, 16, 1); } });
    if (a >= 1.75 && !this.played.card) { this.played.card = 1; snd('cardIn'); }
    if (a >= 4.2 && !this.played.go) { this.played.go = 1; Proto.go('map', { fresh: true }, 'cut'); }
  },
  key(code) { if ((code === 'Enter' || code === 'Space' || code === 'Escape') && Proto.age > 0.8) Proto.go('map', { fresh: true }, 'cut'); },
  // (click anywhere to go on)
  clickAll: true,
  draw() {
    const g = UI.g, a = Proto.age, D = DESTS[GateScr.dest];
    fieldBack(D.field, a < 1.6 ? 0.85 : 0.85 - ease(a - 1.6, 0.6) * 0.45);
    backdrop(1, null, 0, 0, { clear: true, band: a < 1.6, foot: false });
    // one after another the party slams in, each on a leaning shard, with their eye strip behind
    if (a < 2.2) {
      const out = a > 1.6 ? ease(a - 1.6, 0.4) : 0;
      PARTY_KINDS.forEach((k, i) => {
        const at = 0.25 + i * 0.22, kk = back(a - at, 0.22, 2.4);
        if (a < at) return;
        const x = 40 + i * 112, y = 52 + (i % 2) * 18 - out * 300 * (i % 2 ? -1 : 1);
        slab(g, x - 10, y + 10 - (1 - kk) * 80, 116, 250, 30, i === 0 ? '#3e160e' : '#1e0d0b'); g.fillStyle = i === 0 ? HOT[1] : HOT[4]; for (let j = 0; j < 250; j += 1) g.fillRect(Math.round(x - 10 + 30 * (1 - j / 250)), Math.round(y + 10 - (1 - kk) * 80 + j), 1, 1);
        const nm = `full.${k}.action`, im = pic(nm, 1) || pic(`full.${k}.stand`, 1);
        if (im) posed(g, pic(nm, 1) ? nm : `full.${k}.stand`, 1, x + 50 - im.width / 2 + (1 - kk) * 60, y + 120 - im.height / 2 - (1 - kk) * 80, { shadow: false });
        txt(g, PARTY_DATA[k].name, x + 6, y + 214 - (1 - kk) * 80, 2, CREAM, { outline: INK, shear: -0.08 });
      });
    }
    // the act's card: AREA, the name huge, a sword line under it
    if (a > 1.7) {
      const k = back(a - 1.7, 0.3), cy = 140;
      slab(g, -20, cy - 20 + (1 - k) * 30, W + 40, 92, 24, 'rgba(10,6,7,0.9)');
      g.fillStyle = HOT[2]; g.fillRect(0, cy + 72, Math.round(W * ease(a - 1.8, 0.4)), 1);
      g.fillStyle = HOT[0]; g.fillRect(0, cy + 73, Math.round(W * ease(a - 1.9, 0.4)), 1);
      uiText(`AREA ${D.area}   ·   ACT ${D.act}`, W / 2, cy - 2, { color: HOT[1], align: 'center' });
      const T = bigText(D.name, 4, CREAM, { outline: RED, ow: 2 });
      popWord(g, D.name, W / 2 - T.tw / 2, cy + 10, 4, a - 1.85, CREAM, null, { outline: INK });
      if (a > 2.6) uiText('THE RUN BEGINS', W / 2, cy + 90, { color: HY.dim, align: 'center' });
    }
    // white-hot slash as it starts
    if (a < 0.25) { const k = ease(a, 0.2); for (let y = 0; y < H; y++) { const x = Math.round(-80 + k * 900 - y * 0.8); g.fillStyle = HOT[0]; g.fillRect(x, y, 3, 1); } }
  },
};
Proto.add('depart', DepartScr);
