'use strict';
// (2026-12-30) Each act is got ready before it starts, and only what is near is painted. The user: "the game feels a little.. heavy", and "is there any way
// we could make the entire game load at the start so its smooth the entire time". All 181 places used to be painted from the moment the page opened: over a
// minute of work and gigabytes of pictures for fights that may never come. Now js/fieldwork.js is told here what can come next, in the order it can come:
//   in a run     the act's places, the pair moves', what its bosses turn their places into, the next act, then the act's secret fights
//   in town      the pair moves', the act the road leads to, the other areas', and the bosses met so far, for the Yard
//   the Arena    this round's places and the next one's (or those of the tournament being looked at)
// Whatever still isn't there when it's needed is painted on the spot, as ever (Stage.use), and a place nobody named here is painted when there's nothing else to do.
// An act that opens before its places are done waits for them, at most WAIT seconds, on a screen that says so.
const Ahead = {
  WAIT: 9, SHOW: 0.25,
  // what an act needs besides its own three (ACTS[n].field, elite, bossField): places its bosses change to, and its scenes'. Then what its secret fights need
  ACT: { 3: 'vault', 4: 'duelring', 5: 'ridgenight hillsnight', 6: 'hillsnight', 7: 'bridgestorm', 9: 'woundin', 10: 'woundin seafloor pierface', 11: 'ballroom', 12: 'pierface workroom woundin', 13: 'pierface opensea whaleback',
    14: 'raftdark raftsalt raftcanal opensea', 15: 'lightrock rockfoot opensea', 16: 'fleetlate sixday', 17: 'lastbeachlate lastbeachflat', 18: 'dunenoon dunehigh dunemid duneslate dunetop lightrock pierface yard harbourtown' },
  SECRET: { 1: 'cliff', 5: 'steppe abbey mere mistpine cliff', 6: 'ridge ridgenight steppe abbey mere mistpine cliff', 7: 'uppergate gatebloom hills steppe abbey mere mistpine cliff', 8: 'hangcourt hills steppe abbey mere mistpine cliff',
    9: 'hills steppe abbey mere mistpine cliff', 10: 'cliff steppe ridge laststair tornedge', 11: 'townsquare', 12: 'workroom', 14: 'modelshop inbottle rooftops5 theater5', 15: 'cellar5 pool5 pool5b', 16: 'gnrsea gnrdry smgsea smgdark',
    17: 'lastbeachgold lastbeachnoon lastbeachmorn lastbeachnight', 18: 'flatbit' },
  YARD: 'yard cliff shrine tidecourt mistpine mere mine abbey steppe ridge nest ridgenight hills hillsnight hollow laststair bridge tornedge woundin hangcourt bridgestorm',
  NONE: 'tornsky nightsquare towerlift arflatend sixpaper',          // (nobody can get to the first four; the last one is made in js/foes/hester2-fx.js, where the painter can't go)

  words: s => (s ? s.split(' ') : []),
  own(n) { const A = typeof ACTS !== 'undefined' && ACTS[n]; return A ? [A.field, A.elite, A.bossField] : []; },
  act(n) { return this.own(n).concat(this.words(this.ACT[n])); },
  // the ten pair moves', for those who are in the party, and All of Us
  pairs() {
    if (typeof MOVES === 'undefined' || typeof rosterOpen !== 'function') return [];
    const here = k => k === 'hero' || rosterOpen(k), L = [], P = this.P || (this.P = Object.values(MOVES).filter(m => m && m.pair && m.pair.area && FIELDS[m.pair.area]).map(m => ({ who: m.who || 'hero', with: m.pair.who, area: m.pair.area })));
    for (const p of P) if (here(p.who) && here(p.with)) L.push(p.area);
    if (['mage', 'duelist', 'archer', 'healer'].every(here)) L.push('hillsnight');
    return L;
  },
  // one round of the Arena: its place, and those its boss changes it to
  round(R) { if (!R) return []; const E = Arena.enc(R), L = [E.field]; if (typeof A6_NEED !== 'undefined') for (const k of E.kinds || []) L.push(...(A6_NEED[k] || [])); return L; },
  arena() {
    if (typeof Arena === 'undefined' || typeof arRounds !== 'function') return [];
    const O = Arena.on; if (O && O.R) { const rs = arRounds(O.T); return this.round(O.R).concat(this.round(rs[rs.indexOf(O.R) + 1])); }
    if (App.screen !== 'town' || !/^arena/.test(Town.mode || '') || typeof ArenaUI === 'undefined') return [];
    if (/^arena(Foe|Part)$/.test(Town.mode)) { const q = Town.mode === 'arenaPart' ? ArenaUI.foe : (Town.rows()[Town.sel] || {}).foe; return q ? this.round(q.R) : []; }
    const G = Arena.going(), T = (Town.rows()[Town.sel] || {}).T || ArenaUI.T; if (!T) return []; const rs = arRounds(T); return this.round(rs[G && G.T === T.id ? G.round || 0 : 0]);
  },
  // the act of the run that is saved and waiting, or the one the road from town leads to
  saved() { const k = RunSave.key(); if (this.sk !== k || this.sw !== App.screen) { this.sk = k; this.sw = App.screen; const d = RunSave.read(); this.sa = d && d.s ? d.s.act || 1 : 0; } return this.sa; },

  // everything that may be needed from where the player is now, the nearest first
  want() {
    const L = typeof ArCallKit !== 'undefined' ? [...ArCallKit.asked] : [], area = n => Math.floor((n - 1) / 3), all = [];
    all.push(...this.arena(), ...L);
    const s = typeof Run !== 'undefined' && Run.s && App.screen !== 'title' && !Run.s.result ? Run.s : null, n = s && !(typeof Arena !== 'undefined' && Arena.on) ? s.act || 1 : 0;
    if (n && App.screen !== 'town') { all.push(...this.own(n), ...this.pairs(), ...this.act(n)); if (ACTS[n + 1] && area(n + 1) === area(n)) all.push(...this.act(n + 1)); all.push(...this.words(this.SECRET[n])); return all; }
    if (typeof Bank === 'undefined' || !Bank.story || !Bank.story.intro) return all.concat(['yard', 'cliff'], this.own(1), this.pairs(), this.act(2));
    const at = this.saved(), D = typeof Town !== 'undefined' && Town.reachedActs ? Town.reachedActs() : [], ds = D.length ? Town.dests() : [], to = (Town.goDest && Town.goDest.id) || (ds[ds.length - 1] || {}).id || 1;
    if (/^(yard|drill)/.test(String(Town.mode)) && App.screen === 'town') all.push('yard');
    if (at) all.push(...this.act(at));
    all.push(...this.own(to), ...this.pairs(), ...this.act(to)); for (const d of ds) if (ACTS[d.id]) all.push(ACTS[d.id].field);
    // (the Yard: every place of the acts reached, and those of the bosses on the road)
    const met = new Set(D.flatMap(d => this.act(d.id))); if (typeof YardBoss !== 'undefined' && YardBoss.ROAD) for (const q of Object.values(YardBoss.ROAD)) if (q && q.field && D.some(d => d.id >= q.act)) met.add(q.field);
    all.push('yard', ...this.words(this.YARD).filter(id => met.has(id) || id === 'cliff' || id === 'shrine' || id === 'tidecourt'));
    return all;
  },
  // a place that is in none of the lists (a new one, say)
  others() {
    if (!this.known || this.of !== Object.keys(FIELDS).length) {
      this.of = Object.keys(FIELDS).length; const K = this.known = new Set(this.words(this.YARD + ' ' + this.NONE)); for (const T of [this.ACT, this.SECRET]) for (const n in T) for (const id of this.words(T[n])) K.add(id);
      for (const n in ACTS) for (const id of this.own(n)) K.add(id); for (const id in FIELDS) if (/^ar[a-z]/.test(id)) K.add(id); if (typeof A6_NEED !== 'undefined') for (const k in A6_NEED) for (const id of A6_NEED[k]) K.add(id);
      for (const m of Object.values(MOVES)) for (const q of [m && m.pair, m && m.scene]) if (q && q.area) K.add(q.area);
    }
    return Object.keys(FIELDS).filter(id => !this.known.has(id));
  },
  list() { return [...new Set(this.want().concat(this.others()))].filter(id => id && FIELDS[id]); },

  // ---------------------------------------------------------------- an act that opens before it is ready
  hold: null, passed: '',
  need() {
    if (App.screen !== 'run' || !App.live || !FieldWork.w || typeof Run === 'undefined' || !Run.s || Run.s.result) return null;
    const O = typeof Arena !== 'undefined' && Arena.on, key = O && O.R ? 'ar.' + O.T.id + '.' + O.R.id : 'act.' + (Run.s.act || 1); if (key === this.passed) return null;
    const L = [...new Set(O && O.R ? this.round(O.R) : this.own(Run.s.act || 1))].filter(id => FIELDS[id] && !FieldWork.failed[id]), left = L.filter(id => !Stage.cache[id]);
    if (!left.length) { this.passed = key; return null; }
    return { key, n: L.length, left: left.length, name: O && O.R ? O.R.name : actOf(Run.s).name };
  },
  // true: this picture isn't drawn, the game stands still
  waits(now) {
    const q = this.need(), H = this.hold;
    if (!q || H && H.key === q.key && now - H.t0 > this.WAIT * 1000) { if (q) this.passed = q.key; if (H) { this.hold = null; if (H.snap) uiSettleStart(FADE); } return false; }
    if (!H || H.key !== q.key) this.hold = { key: q.key, t0: now, snap: null, k: 0 };
    FieldWork.next(); this.draw(this.hold, q, now); return true;
  },
  draw(H, q, now) {
    const s = (now - H.t0) / 1000 - this.SHOW; if (s < 0) return; const ctx = App.ctx, c = App.canvas;
    if (!H.snap) { H.snap = document.createElement('canvas'); H.snap.width = c.width; H.snap.height = c.height; H.snap.getContext('2d').drawImage(c, 0, 0); }
    H.k += ((q.n - q.left + 0.35) / q.n - H.k) * 0.06; const a = clamp(s / 0.3, 0, 1), W = 200, x = AW / 2 - W / 2, y = AH / 2;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(H.snap, 0, 0); ctx.globalAlpha = 0.86 * a; ctx.fillStyle = '#0b0809'; ctx.fillRect(0, 0, c.width, c.height); ctx.restore();
    const g = uiBegin(); g.globalAlpha = a; uiText('Getting ' + q.name + ' ready', AW / 2, y - 12, { font: 'M', color: HY.cream, edge: 'line', align: 'center' });
    uiBox(x - 1, y - 1, W + 2, 5, '#2a1a18'); uiBox(x, y, Math.round(W * H.k), 3, HY.hot[1]); uiBox(x + Math.max(0, Math.round(W * H.k) - 2), y, 2, 3, HY.hot[0]);
    const doors = UIA.wipeSnap, fade = UIA.setSnap; UIA.wipeSnap = UIA.setSnap = null; uiEnd(ctx); UIA.wipeSnap = doors; UIA.setSnap = fade;          // (the doors that close on the old screen stand still too, and come after)
  },
};
{
  const f0 = frameBody; frameBody = function (now) { let w = false; try { w = Ahead.waits(now) || FieldWork.holds(now); } catch (e) { console.error(e); Ahead.passed = 'act.' + ((Run.s || {}).act || 1); Ahead.hold = null; } if (w) { App.last = now; try { Music.update(); } catch (e) { console.error(e); } return; } return f0.apply(this, arguments); };
  // (a key pressed meanwhile isn't meant for a screen nobody has seen yet. The browser's own, F5 and the like, still work)
  for (const k of ['keydown', 'mousedown']) window.addEventListener(k, e => { if (Ahead.hold && Ahead.hold.snap) { e.stopImmediatePropagation(); if (!(e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.code || ''))) e.preventDefault(); } }, true);
}
