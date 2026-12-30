'use strict';
// All five on the stage: how it looks and how it's played (the rules are in js/fivestage.js). Nothing here runs in any other fight.
//   the plates     three for the ones in front, and under them two for the ones behind; a plate slides to its new place as they trade
//   Change Places  under More, where Swap is: who steps up, then who steps back. It costs no turn
//   on the stage   the one coming up runs, the other backs off, facing the enemy. Somebody who has fallen is pulled back
const FIVE_UI = { gap: 11, inset: 20, at: {}, w: 0, wait: 0.5 };

// ---------------------------------------------------------------- the plates
const plateSlot5 = k => (k < 3 ? { x: PLATE.x + k * 4, y: PLATE.y + k * PLATE.step, w: PLATE.w } : { x: PLATE.x + FIVE_UI.inset + (k - 3) * 4, y: PLATE.y + k * PLATE.step + FIVE_UI.gap, w: PLATE.w - FIVE_UI.inset + 4 });
{
  const p0 = plateAt; plateAt = function (i) {
    const F = App.F; if (!F || !F.five) return p0(i);
    const U = FIVE_UI; if (U.F !== F) { U.F = F; U.at = {}; U.w = plateClock(); }
    const now = plateClock(), dt = clamp(now - U.w, 0, 0.1);
    if (dt > 0) {
      U.w = now; const H = F.units.filter(u => u.side === 'hero'), L = H.filter(u => !u.back).concat(H.filter(u => u.back));
      L.forEach((u, k) => { const T = plateSlot5(H.length < 5 && k >= H.filter(q => !q.back).length ? k + 3 - H.filter(q => !q.back).length : k), P = U.at[u.id]; if (!P) U.at[u.id] = Object.assign({}, T); else for (const c of ['x', 'y', 'w']) { P[c] += (T[c] - P[c]) * Math.min(1, dt * 13); if (Math.abs(T[c] - P[c]) < 0.6) P[c] = T[c]; } });
    }
    const h = F.units.filter(u => u.side === 'hero')[i], P = h && U.at[h.id]; if (!P) return p0(i);
    return { x: Math.round(P.x), y: Math.round(P.y), w: Math.round(P.w), h: PLATE.h };
  };
}

// ---------------------------------------------------------------- Change Places in the menu
{
  const hpOf = u => (u.down ? 'DOWN' : u.hp + ' / ' + u.hpMax), on = M => App.F && App.F.five && !M.sis;
  const behind = F => F.units.filter(u => u.side === 'hero' && u.back), front = F => F.units.filter(u => u.side === 'hero' && !u.back), Back = { id: 'back', label: 'Back' };
  const ro0 = Menu.rows; Menu.rows = function () {
    if (!on(this)) return ro0.apply(this, arguments); const F = App.F;
    if (this.mode === 'swap') return behind(F).map(u => ({ id: 'in', u, label: u.name, note: hpOf(u) })).concat([Back]);
    if (this.mode === 'swapOut') return front(F).map(u => ({ id: 'out', u, label: u.kind === 'hero' ? KITS.hero.name : u.name, note: hpOf(u) })).concat([Back]);
    const L = ro0.apply(this, arguments); return this.mode === 'more' ? [{ id: 'swap', label: 'Change Places' }].concat(L) : L;
  };
  const can0 = Menu.can; Menu.can = function (c) {
    if (!c || !on(this)) return can0.apply(this, arguments); const F = App.F;
    if (c.id === 'swap') return F.canSwap() && behind(F).some(u => !u.down && !u.off);
    if (c.id === 'in') return !c.u.down && !c.u.off;
    return c.id === 'out' ? !c.u.off : can0.apply(this, arguments);
  };
  const why0 = Menu.whyNot; Menu.whyNot = function (c) {
    if (c && on(this) && c.id === 'swap' && !this.can(c)) return App.F.canSwap() ? 'Change Places: nobody behind can step up' : 'Change Places: once a turn. You already did';
    return why0.apply(this, arguments);
  };
  const cf0 = Menu.confirm; Menu.confirm = function () {
    const F = App.F, c = on(this) && (this.mode === 'swap' || this.mode === 'swapOut') ? this.cur() : null; if (!c || c.id === 'back') return cf0.apply(this, arguments);
    if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; }
    this.flashR = this.selRect ? { r: this.selRect.slice(), t: UIA.now() } : null;
    if (c.id === 'in') { this.swapIn = c.u; this.mode = 'swapOut'; const L = front(F), k = L.findIndex(u => u.down); this.subRow = k >= 0 ? k : Math.max(0, L.indexOf(F.turn)); Sfx.play('ui'); return; }          // (starts on whoever has fallen, or whose turn it is)
    if (!F.places(c.u, this.swapIn)) { Sfx.play('deny'); this.denyT = UIA.now(); return; }
    Sfx.play('ui'); this.swapIn = null; this.mode = null;
  };
  // they get to their places before the menu is back
  const up0 = Menu.update; Menu.update = function () { const F = App.F; if (F && F.five && F.placeT != null && F.phase === 'menu' && F.t < F.placeT + FIVE_UI.wait && F.t >= F.placeT) { this.mode = null; App.autoAt = null; return; } return up0.apply(this, arguments); };
  const pr0 = Menu.prompt; Menu.prompt = function () {
    if (!on(this) || !['more', 'swap', 'swapOut', 'main'].includes(this.mode)) return pr0.apply(this, arguments);
    const c = this.cur(); if (!c) return pr0.apply(this, arguments);
    if (c.id === 'in') return c.u.down ? 'Down: cannot fight right now' : 'Change Places: ' + c.u.name + ' steps up. Next: who steps back';
    if (c.id === 'out') return (c.u.kind === 'hero' ? KITS.hero.name : c.u.name) + ' steps back, ' + this.swapIn.name + ' steps up. Costs no turn';
    if (c.id === 'swap') return this.whyNot(c) || 'Change Places: an active fighter trades places with one on the bench. Costs no turn, once per turn';
    if (c.id === 'more') return pr0.apply(this, arguments).replace('More: ', 'More: Change Places, ');
    return pr0.apply(this, arguments);
  };
  // a pair move's partner can be one of the two behind: all five are there (the words said they had to be in front)
  if (typeof pairWhyNot === 'function') { const w0 = pairWhyNot; pairWhyNot = function (F) { const w = w0.apply(this, arguments); return w && F.five ? w.replace('must be in the front three, standing', 'is down') : w; }; }
  const cd0 = Menu.card; if (cd0) Menu.card = function () { const c = cd0.apply(this, arguments); if (c && c.note && App.F && App.F.five) c.note = c.note.replace(' Both must be in the front three.', ''); return c; };
  // whoever the list is on is marked where they stand, and the one already picked to step up has two chevrons beside them
  const stepUp = u => {
    const v = View.of(u); if (!v) return; const P = View.toUI(v.x + 15, v.y - 22), k = UIA.now() * 1.6 % 1, g = UI.g;
    for (let i = 0; i < 2; i++) for (let j = -4; j <= 4; j++) { const x = P.x + i * 6 + Math.round(k * 3) - Math.abs(j), y = P.y + j; g.fillStyle = '#05040a'; g.fillRect(x - 1, y, 5, 1); g.fillStyle = (k * 2 | 0) === i ? HOT[0] : HOT[2]; g.fillRect(x, y, 3, 1); }
  };
  const dr0 = Menu.draw; Menu.draw = function (t) {
    const r = dr0.apply(this, arguments); if (on(this) && (this.mode === 'swap' || this.mode === 'swapOut')) { const c = this.cur(); if (c && c.u) MENU2.corners(c.u, UIA.now()); if (this.mode === 'swapOut' && this.swapIn) stepUp(this.swapIn); } return r;
  };
}

// ---------------------------------------------------------------- trading places on the stage
{
  const on0 = View.on; View.on = function (e) {
    if (e.type !== 'places') return on0.apply(this, arguments);
    const F = this.F, go = (u, o, lane) => { const v = this.of(u); if (!v) return; const fx = o.x - u.x, fy = o.y - u.y; v.run = { t0: e.t, dur: FIVE.run, from: fx || 1, to: 0, fy, lane, back: u.back }; };
    F.placeT = e.t; go(e.a, e.b, -7); go(e.b, e.a, 7); Sfx.play('dash'); if (!e.a.down) Sfx.play('dash', 0.12);          // (they pass either side of each other)
  };
  const rp0 = View.runPose; View.runPose = function (v, t) {
    const R = v.run; if (R.lane == null) return rp0.apply(this, arguments);
    if (v.u.down) { if (t - (R.dustT || -9) > 0.09) { R.dustT = t; Fx.dust({ x: v.x + 8, y: v.y + 1, dir: 1, n: 2, t0: t }); } return null; }
    const p = rp0.apply(this, arguments), b = v.art.poses[v.art.rest]; if (p && b && R.back) for (const k of ['lean', 'tip', 'leanF']) if (k in p) p[k] = (b[k] || 0) - (p[k] - (b[k] || 0)) * 0.5;          // (backing off: weight on the heels, eyes on the enemy)
    return p;
  };
}
