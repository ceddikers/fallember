'use strict';
// The concept: the fight HUD (2026-12-11; see kit.js). A real fight on the real stage (the game's engine, view and
// effects, its own HUD turned off); you choose commands and targets here, and the game's press bot makes the presses.

const FightScr = {
  ownsSheet: true,
  enter(o = { type: 'fight', node: [1, 0] }) {
    const kinds = fightKinds(o.type, o.node[0]);
    const def = { name: o.type, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: placeEnemies(kinds) };
    const F = App.F = makeFight(withParty(def, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]), { seed: 7 + o.node[0], windows: 'normal' });
    Stage.use(DESTS[GateScr.dest].field || fieldFor(def, null));
    if (Proto.easy) for (const u of F.units) if (u.side === 'enemy') u.hp = Math.max(1, Math.round(u.hpMax * Proto.easy));
    View.reset(F); Fx.clear();
    App.screen = 'fight'; App.noHud = true; App.wall = 0;
    F.gapT = 1.6;
    this.type = o.type; this.F = F; this.acc = 0; this.menu = null; this.pops = []; this.tellId = null; this.tellT = -9; this.overT = null; this.res = null; this.turnU = null; this.turnT = -9;
    this.B = botMake(F, { seed: 3, skill: 0.88 });
    const press0 = F.press, pend = this.pend = [];
    F.press = (k, t) => { press0(k, t); pend.push([k, t]); };
    if (!View.on0) View.on0 = View.on.bind(View);
    View.on = e => { if (e.type === 'land') this.judge(e); View.on0(e); };
    // the new press cues: the game's own key squares are taken over and drawn in the concept's look
    this.you = Proto.you; this.cueFx = {};
    if (!window.qteDraw0) { window.qteDraw0 = qteDraw; window.drawString0 = PartyFx.drawString; }
    qteDraw = (t, a, P, o) => { FightScr.cueHit = true; FightScr.cues(UI.g, t, a, P, o.at); };
    PartyFx.drawString = (t, a) => FightScr.keyString(UI.g, t, a);
  },
  judge(e) {
    const hero = e.act.actor.side === 'hero', ok = e.grade === 'clean' || e.grade === 'good';
    const w = hero ? { clean: 'CLEAN!', good: 'GOOD', miss: 'MISS', wrong: 'WRONG KEY' }[e.grade] : !ok ? 'HIT' : e.blow.key === 'dodge' ? 'DODGE!' : e.grade === 'clean' ? 'PERFECT BLOCK!' : 'BLOCK';
    if (!w) return;
    for (const p of this.pops) p.t0 = Math.min(p.t0, Proto.t - 0.5);          // (an older word clears out as a new one lands)
    this.pops.push({ w, t0: Proto.t, good: ok, hero, i: (this.popN = (this.popN || 0) + 1) });
    if (ok) Sparks.burst(W / 2 + (this.pops.length % 2 ? 60 : -60), 170, 10, this.pops.length % 2 ? 1 : -1);
  },
  step(dt) {
    const F = this.F;
    if (!F) return;
    if (F.phase === 'menu' && F.turn && F.turn.side === 'hero' && !F.over) {
      this.B.readyAt = 1e9;
      if (!this.menu || this.menu.u !== F.turn) this.openMenu(F.turn);
    }
    if (F.turn !== this.turnU) { this.turnU = F.turn; this.turnT = Proto.t; }
    const a = F.act;
    if (a && a.actor.side === 'enemy' && a.id !== this.tellId) { this.tellId = a.id; this.tellT = Proto.t; }
    if (!a || a.actor.side !== 'enemy') this.tellId = a ? this.tellId : null;
    this.acc += dt * View.rate(F.t + this.acc);
    let n = 0;
    while (this.acc >= STEP && n++ < 12) {
      if (!this.menu && !this.you) botStep(this.B);
      for (let j = this.pend.length - 1; j >= 0; j--) if (this.pend[j][1] <= F.t + STEP) { View.press(this.pend[j][0], this.pend[j][1]); this.pend.splice(j, 1); }
      F.step(); App.wall = F.t;
      View.update(F.t);
      this.acc -= STEP;
    }
    if (n) this.frame(dt);
    if (F.over && this.overT === null) { this.overT = Proto.t + 1.2; this.res = F.over; }
    if (this.overT !== null && Proto.t >= this.overT && !this.overSnd) { this.overSnd = 1; snd(this.res === 'won' ? 'win' : 'lose'); }
  },

  // While a fighter chooses, the camera pulls back to frame the whole fight with room round it (the game's own camera
  // closes in on whoever is choosing, which felt squeezed here); when a move plays the game's camera has it again.
  // Blended, so it eases between them. View.camNow is set to match, so everything placed by View.toUI follows.
  frame(dt) {
    const F = this.F, want = F.phase === 'menu' && !F.over ? 1 : 0;
    this.fw = (this.fw || 0) + (want - (this.fw || 0)) * Math.min(1, dt * 5);
    const w = this.fw < 0.002 ? 0 : this.fw;
    if (!w) return;
    const g = View.camNow || { x: AW / 2, y: AH / 2, z: 1 }, us = F.units.filter(u => !u.bench && F.bench.indexOf(u) < 0 && (u.side === 'hero' || u.hp > 0)).map(u => View.of(u)).filter(Boolean);
    if (!us.length) return;
    const z = 1.18, M = (Stage.M || 16) - 2, hw = AW / 2 / z, hh = AH / 2 / z;
    const x0 = Math.min(...us.map(v => v.x)), x1 = Math.max(...us.map(v => v.x)), y1 = Math.max(...us.map(v => v.y));
    const cx = clamp((x0 + x1) / 2 + 8, hw - M, AW - hw + M), cy = clamp(y1 - 118, hh - M, AH - hh + M);
    const Z = g.z + (z - g.z) * w, X = g.x + (cx - g.x) * w, Y = g.y + (cy - g.y) * w;
    // keep the shake and the opening's zoom the game put in, swap the framing
    const r = Cam.zoom / g.z, sx = Cam.ox + (g.x - AW / 2) * APX * Cam.zoom, sy = Cam.oy + (g.y - AH / 2) * APX * Cam.zoom;
    Cam.zoom = r * Z; Cam.ox = sx - (X - AW / 2) * APX * Cam.zoom; Cam.oy = sy - (Y - AH / 2) * APX * Cam.zoom;
    View.camNow = { x: X, y: Y, z: Z };
  },

  // ------------------------------------------------ the command menu

  openMenu(u) { this.menu = { u, mode: 'main', sel: 0, selT: Proto.t, t0: Proto.t, back: [] }; snd('turnUp'); },
  rows() {
    const M = this.menu, u = M.u, K = KITS[u.kind], F = this.F;
    if (M.mode === 'main') {
      const ult = MOVES[K.ult];
      return [
        { k: 'ATTACK', id: 'attack', say: (MOVES[kitBasic(u)] || {}).hint },
        { k: 'SKILLS', id: 'skills', say: 'The moves that cost Focus.' },
        { k: 'ITEMS', id: 'items', say: 'Use something from the pouch.' },
        { k: 'BRACE', id: 'brace', say: 'Take less damage until your next turn.' },
        { k: 'ULTIMATE', id: 'ult', tag: ult ? ult.name.toUpperCase() : '', dim: !fightUltReady(F, u), say: ult ? ult.hint : '' },
      ];
    }
    if (M.mode === 'skills') return (K.skills || []).filter(id => MOVES[id]).map(id => { const m = MOVES[id], c = F.costOf ? F.costOf(m, u) : m.cost; return { k: m.name.toUpperCase(), id, tag: c + ' FOCUS', dim: u.focus < c, say: m.hint }; });
    if (M.mode === 'items') { const P = (typeof fightPouch === 'function' ? fightPouch(F) : F.pouch) || {}; return POUCH_ORDER.filter(id => P[id] > 0).map(id => ({ k: POUCH[id].name.toUpperCase(), id, tag: 'x' + P[id], say: POUCH[id].hint })); }
    if (M.mode === 'target') return M.targets.map(t => ({ k: (t.side === 'hero' ? PARTY_DATA[t.kind].name : (t.name || KITS[t.kind].name)).toUpperCase(), id: t.id }));
    return [];
  },
  key(code) {
    const M = this.menu;
    if (this.overT !== null && Proto.t > this.overT + 1.2 && (code === 'Enter' || code === 'Space')) { Proto.go('map', this.res === 'won' ? { won: true, gold: 46 } : { fresh: true }, 'cut'); return; }
    if (code === 'Tab') { this.you = Proto.you = !this.you; this.youT = Proto.t; snd('uiMove'); return; }
    if (!M) {
      // your presses: Space or Enter strikes and blocks, Shift dodges, Q W E R A S D F are a move's keys
      const k = (code === 'Space' || code === 'Enter') ? 'act' : /^Shift/.test(code) ? 'dodge' : /^Key[QWERASDF]$/.test(code) ? code[3].toLowerCase() : null;
      if (k && this.you && !this.F.over) this.F.press(k, this.F.t);
      return;
    }
    const R = this.rows(), tgt = M.mode === 'target';
    if (!R.length) { if (M.back.length) Object.assign(M, M.back.pop(), { selT: Proto.t }); return; }
    const prev = tgt ? ['ArrowLeft', 'ArrowUp'] : ['ArrowUp'], nxt = tgt ? ['ArrowRight', 'ArrowDown'] : ['ArrowDown'];
    if (prev.includes(code) || nxt.includes(code)) { M.sel = (M.sel + (prev.includes(code) ? -1 : 1) + R.length) % R.length; M.selT = Proto.t; snd('uiMove'); return; }
    if (code === 'Escape' || code === 'Backspace') { if (M.back.length) { Object.assign(M, M.back.pop(), { selT: Proto.t }); snd('uiBack'); } return; }
    if (code !== 'Enter' && code !== 'Space') return;
    const r = R[M.sel];
    if (!r) return;
    if (r.dim) { M.denyT = Proto.t; snd('deny'); return; }
    const save = () => M.back.push({ mode: M.mode, sel: M.sel, targets: M.targets, pick: M.pick });
    if (M.mode === 'main') {
      if (r.id === 'skills' || r.id === 'items') { save(); M.mode = r.id; M.sel = 0; M.selT = Proto.t; snd('uiMove'); return; }
      if (r.id === 'brace') return this.choose({ cmd: 'brace' });
      const id = r.id === 'attack' ? kitBasic(M.u) : KITS[M.u.kind].ult;
      return this.aim({ cmd: r.id === 'attack' ? 'attack' : 'ult', move: id }, save);
    }
    if (M.mode === 'skills') return this.aim({ cmd: 'skill', move: r.id }, save);
    if (M.mode === 'items') { const tg = this.F.units.filter(q => q.side === 'hero' && !q.bench && this.F.bench.indexOf(q) < 0 && (typeof pouchFits !== 'function' || pouchFits(r.id, q))); if (!tg.length) { M.denyT = Proto.t; snd('deny'); return; } save(); M.pick = { cmd: 'item', item: r.id }; M.targets = tg; M.mode = 'target'; M.sel = 0; M.selT = Proto.t; snd('uiMove'); return; }
    if (M.mode === 'target') return this.choose(Object.assign({}, M.pick, { target: r.id }));
  },
  aim(c, save) {
    const M = this.menu, m = MOVES[c.move], F = this.F;
    if (m && (m.party || m.self || m.all)) return this.choose(Object.assign(c, { target: m.all ? F.living('enemy')[0].id : M.u.id }));
    const tg = m && m.ally ? F.living('hero') : F.living('enemy'); if (!tg.length) { M.denyT = Proto.t; snd('deny'); return; } save(); M.pick = c; M.targets = tg; M.mode = 'target'; M.sel = 0; M.selT = Proto.t; snd('uiMove');
  },
  choose(c) {
    const ok = this.F.choose(c);
    if (!ok) { this.menu.denyT = Proto.t; snd('deny'); return; }
    snd('dPush'); this.menu = null; this.B.readyAt = -1;
  },

  // ------------------------------------------------ drawing

  draw() {
    const F = this.F, t = F.t + this.acc;
    render(t);
    uiBegin();
    const g = UI.g;
    if (!F) return;
    const res = this.overT !== null && Proto.t >= this.overT;
    if (!res) { this.strip(g); this.enemyPlates(g); this.partyPlates(g); this.tell(g); this.pressLayer(g, t); }
    // the mouse: a click while a move plays is a press (strike or block); on the results it goes on
    if (res || (!this.menu && !this.F.over)) hit(0, 0, W, H, () => {}, { id: 'fightall', click: () => this.key(res ? 'Enter' : 'Space') });
    if (this.menu && !res) this.drawMenu(g);
    this.drawPops(g);
    this.intro(g);
    if (this.overT !== null && Proto.t >= this.overT) this.results(g);
  },
  // ------------------------------------------------ the new press cues
  // The game's own key layers run (the mage's casts, the duelist's sweeps, the healer's song); where they would draw
  // a row of key squares (qteDraw) or the duelist's key string, the concept draws its own instead. A plain move's
  // keys (the hero's cuts) come from here.
  pressLayer(g, t) {
    const F = this.F, a = F.act || F.lastAct;
    this.cueHit = false;
    MageFx.drawUI(t); PartyFx.drawUI(t);
    if (a && a.actor.side === 'hero' && !this.cueHit && !a.str && !a.call && !a.move.sweep && !(a.done && t > (a.lastL || 0) + 0.5)) {
      const P = a.blows.filter(b => b.input && b.input !== 'auto');
      if (P.length) this.cues(g, t, a, P, View.cueSpot());
    }
    // who presses, and the keys for an enemy's blows
    if (!this.menu && !F.over) {
      const foe = F.act && F.act.actor.side === 'enemy';
      const say = !this.you ? 'AUTO PRESSES' : foe ? 'SPACE BLOCK   SHIFT DODGE' : 'SPACE STRIKE';
      slab(g, W - 236, H - 17, 250, 15, 5, 'rgba(10,6,7,0.85)');
      g.fillStyle = RED; g.fillRect(W - 231, H - 3, 240, 1);
      small(g, say, W - 226, H - 7, { color: this.you ? CREAM : HY.dim });
      small(g, 'TAB ' + (this.you ? 'AUTO' : 'YOU PRESS'), W - 8, H - 7, { color: HY.faint, align: 'right' });
    }
  },
  keyName: k => (k === 'dodge' ? 'SHIFT' : SPELL_KEYS.includes(k) ? (typeof keyLabel === 'function' ? keyLabel(k) : k.toUpperCase()) : 'SPACE'),
  // a row of keys: each a tilted coal slab with its key in big letters, two red blades closing in from the sides that
  // meet on it at its moment; it flashes cream in the clean window. Pressed: gold (clean), cream (good), grey and
  // shaking (miss), then it rises and goes.
  cues(g, t, a, P, at) {
    const lead = (a.move.qte && a.move.qte.lead) || 0.6, F = this.F, win = (F.win && F.win.clean) || 0.05;
    const live = P.filter(b => { const d = qteDone(b); return d === null ? b.L - t < lead + 0.12 && !a.done : t - d < 0.4; });
    const n = live.length, gap = 54;
    live.forEach((b, j) => {
      const x = Math.round(at.x + (j - (n - 1) / 2) * gap), d = qteDone(b), graded = d !== null && b.grade;
      const name = this.keyName(graded && b.key ? b.key : b.input), wide = name.length > 1, w = wide ? 44 : 24, h = 22;
      const k = clamp((b.L - t) / lead, 0, 1), inK = ease(lead + 0.12 - (b.L - t), 0.12);
      const after = graded ? t - d : 0, ok = b.grade === 'clean' || b.grade === 'good';
      const y = Math.round(at.y - 10 - (graded ? after * 30 : (1 - inK) * 12)), shk = graded && !ok && after < 0.2 ? (Math.floor(after * 40) % 2 ? 2 : -2) : 0;
      if (graded && after > 0.2 && Math.floor(after * 30) % 2) return;
      const now = !graded && Math.abs(b.L - t) <= win, x0 = x - w / 2 + shk;
      const face = graded ? (b.grade === 'clean' ? HOT[1] : ok ? CREAM : '#3a3440') : now ? CREAM : COAL[0];
      g.save(); g.globalAlpha = graded ? 1 - clamp((after - 0.15) / 0.25, 0, 1) : inK;
      slab(g, x0 + 3, y + 3, w, h, 6, HOT[4]);
      slab(g, x0 - 1, y - 1, w + 2, h + 2, 6, graded || now ? INK : CREAM);
      slab(g, x0, y, w, h, 6, face);
      txt(g, wide ? name : name, x + 3 + shk, y + (wide ? 7 : 2), wide ? 1 : 2, graded || now ? INK : CREAM, { align: 'center', outline: graded || now ? null : INK });
      if (!graded) {
        // the blades: they close over the time left and meet on the key's edges at its moment
        const off = Math.round(5 + (n > 1 ? 18 : 60) * k * k);
        slab(g, x0 - off - 6, y - 3, 5, h + 6, 8, now ? HOT[0] : RED);
        slab(g, x0 + w + off + 1, y - 3, 5, h + 6, 8, now ? HOT[0] : RED);
        // under it, the time left as a hot line shrinking to the middle
        const lw = Math.round((w + 10) * k);
        g.fillStyle = HOT[1]; g.fillRect(x - (lw >> 1), y + h + 4, lw, 2);
      } else if (b.grade === 'clean' && !this.cueFx[b.L]) { this.cueFx[b.L] = 1; Sparks.burst(x, y + h / 2, 12, 1); Sparks.burst(x, y + h / 2, 12, -1); }
      if (graded && after < 0.2 && b.grade !== 'miss' && b.grade !== 'wrong') {
        // the cut: a white slash across the key when it lands
        const e = after / 0.2; g.fillStyle = '#ffffff';
        for (let i = -20; i < w + 20; i++) { if (i / (w + 40) > e * 1.6) break; g.fillRect(x0 + i, Math.round(y + h - (i + 20) * (h / (w + 40)) * 1.4 + 4), 2, 1); }
      }
      g.restore();
    });
  },
  // the duelist's key string (Coup): the keys in a leaning row; the next one lifted and cream, the pressed ones gold,
  // the rest coal; a red time line drains under them
  keyString(g, t, a) {
    const S = a.str, b0 = a.blows[0], n = S.keys.length, over = !!b0.grade, endT = over ? (b0.pressT !== null ? b0.pressT : b0.L) : null;
    if (t < S.t0 - 0.15 || (over && t > endT + 0.6)) return;
    const at = View.cueSpot(), gap = 30, x0 = at.x - (n - 1) * gap / 2, y0 = at.y - 14, inK = ease(t - (S.t0 - 0.15), 0.15);
    g.save(); g.globalAlpha = over ? 1 - clamp((t - endT - 0.3) / 0.3, 0, 1) : inK;
    slab(g, x0 - 34, y0 - 8, (n - 1) * gap + 68, 44, 10, 'rgba(10,6,7,0.85)');
    txt(g, 'KEY STRING', x0 - 26, y0 - 18, 1, HOT[1], { outline: INK });
    for (let i = 0; i < n; i++) {
      const x = Math.round(x0 + i * gap), cur = i === S.i && !over, done = i < S.i, lift = cur ? 4 + Math.round(Math.sin(t * 18)) : 0;
      const bad = cur && S.bad !== null && S.bad !== undefined && t - S.bad < 0.2, shk = bad ? (Math.floor(t * 40) % 2 ? 2 : -2) : 0;
      const y = y0 - lift + i % 2 * 2;
      slab(g, x - 11 + shk + 2, y + 2, 22, 22, 5, HOT[4]);
      slab(g, x - 11 + shk, y, 22, 22, 5, done ? HOT[1] : cur ? (bad ? '#e0504a' : CREAM) : over ? '#2a2430' : COAL[0]);
      txt(g, this.keyName(S.keys[i]), x + 2 + shk, y + 3, 2, done || cur ? INK : '#8a7e78', { align: 'center' });
    }
    if (!over) { const left = clamp(1 - (t - S.t0) / S.T, 0, 1), lw = Math.round(((n - 1) * gap + 40) * left); g.fillStyle = RED; g.fillRect(Math.round(at.x - lw / 2), y0 + 30, lw, 3); g.fillStyle = HOT[0]; g.fillRect(Math.round(at.x - lw / 2), y0 + 30, lw, 1); }
    g.restore();
  },
  // the next turns: leaning cards cascading from the top left, the one acting now largest
  strip(g) {
    const F = this.F, L = F.forecast ? F.forecast(8) : [];
    L.forEach((u, i) => {
      const big = i === 0, s = big ? 20 : 16, x = big ? 380 : 408 + (i - 1) * 22, y = big ? 8 : 10 + (i - 1) * 2, hero = u.side === 'hero';
      const k = big ? back(Proto.t - this.turnT, 0.24) : 1;
      slab(g, x - 2, y - 2 + (1 - k) * -20, s + 9, s + 5, 5, hero ? (big ? HOT[1] : '#6a5a52') : RED);
      slab(g, x, y + (1 - k) * -20, s + 5, s + 1, 5, '#120d0e');
      const save = UI.g; UI.g = g; try { Portraits.draw(u, x + 4, y + 1 + Math.round((1 - k) * -20), s); } catch (e) {} UI.g = save;
    });
    if (L.length) uiText('NEXT', 408, 38, { color: HY.faint });
  },
  // each foe's name and health in a small slab under its feet
  enemyPlates(g) {
    for (const u of this.F.units) {
      if (u.side !== 'enemy' || u.hp <= 0) continue;
      const v = View.of(u); if (!v) continue;
      const p = View.toUI(v.x, v.y), x = Math.round(p.x - 36), y = Math.round(p.y + 10), nm = (u.name || KITS[u.kind].name || '').toUpperCase(), aimed = this.menu && this.menu.mode === 'target' && this.rows()[this.menu.sel] && this.rows()[this.menu.sel].id === u.id;
      if (aimed) blade(g, x, y, 76, 18, 5, 0, steel); else slab(g, x, y, 76, 18, 5, 'rgba(14,10,11,0.88)');
      uiText(nm.length > 14 ? nm.slice(0, 13) + '.' : nm, x + 8, y + 8, { color: aimed ? HOT[0] : CREAM });
      bar(g, x + 7, y + 11, 64, 3, u.hp / u.hpMax, aimed ? RED : '#d84a3a');
    }
  },
  // the party: leaning plates at the bottom right, the one choosing lifted and lit
  partyPlates(g) {
    const F = this.F, hs = F.units.filter(u => u.side === 'hero' && !u.bench && F.bench.indexOf(u) < 0).slice(0, 3);
    hs.forEach((u, i) => {
      const on = this.menu && this.menu.u === u, k = on ? back(Proto.t - this.menu.t0, 0.24) : 0;
      const x = W - 146 + i * 5 - k * 10, y = 44 + i * 28 - k * 2, P = PARTY_DATA[u.kind] || { name: u.kind.toUpperCase() };
      // a plate is a small blade; the one choosing is heated steel
      slab(g, x + 3, y + 3, 132, 24, 8, '#05040a');
      if (on) blade(g, x, y, 132, 24, 8, 0, steel); else slab(g, x, y, 132, 24, 8, 'rgba(14,10,11,0.9)');
      // the face, with the ultimate ring round it
      const fx = x + 10, fy = y + 2, ring = F.odOn ? (u.od || 0) / OD_MAX : Math.min(1, u.focus / FOCUS_MAX), full = ring >= 1;
      for (let a = 0; a < 32; a++) { const q = a / 32, ang = -Math.PI / 2 + q * Math.PI * 2, rx = Math.round(fx + 10 + Math.cos(ang) * 11), ry = Math.round(fy + 10 + Math.sin(ang) * 11); g.fillStyle = q <= ring ? (full ? (Math.floor(Proto.t * 8) % 2 ? HOT[0] : HOT[1]) : HOT[2]) : '#2a1e20'; g.fillRect(rx, ry, 1, 1); }
      g.fillStyle = '#05040a'; g.fillRect(fx, fy, 20, 20);
      const fc = pic(`face.${u.kind}.${faceState(u)}.20`, 1); if (fc) g.drawImage(fc, fx, fy);
      small(g, P.name, x + 36, y + 9, { color: CREAM });
      const hp = Math.max(0, Math.round(u.hp)), low = u.hp / u.hpMax < 0.3;
      txt(g, String(hp), x + 120, y + 1, 1, u.down ? '#6a5a54' : low ? '#ff8a7a' : HOT[0], { align: 'right', outline: INK });
      bar(g, x + 36, y + 13, 86, 2, u.hp / u.hpMax, low ? '#ff6a5a' : '#e8c070');
      for (let f = 0; f < FOCUS_MAX; f++) { g.fillStyle = f < u.focus ? HOT[2] : '#3a2a26'; g.fillRect(x + 36 + f * 5, y + 17, 4, 2); }
      if (full) small(g, 'ULT', x + 124, y + 20, { color: HOT[1], align: 'right' });
    });
  },
  // an enemy's move: its name struck across the top, the line under it
  tell(g) {
    const F = this.F, a = F.act;
    if (!a || a.actor.side !== 'enemy' || a.done) return;
    const age = Proto.t - this.tellT, k = back(age, 0.22), m = MOVES[a.id] || {}, nm = (m.name || a.id).toUpperCase(), line = typeof foeTell === 'function' ? foeTell(a) : null;
    const T = bigText(nm, 2, CREAM, { outline: INK }), w = Math.max(T.tw + 60, line ? uiTextW(line) + 40 : 0), x = W / 2 - w / 2 + (1 - k) * 200;
    slab(g, x + 5, 52, w, 30, 10, HOT[4]); slab(g, x, 48, w, 30, 10, '#120d0e');
    popWord(g, nm, x + 30, 55, 2, age, CREAM, null, { outline: INK });
    if (line) { slab(g, x + 10, 80, w - 20, 14, 5, 'rgba(14,10,11,0.85)'); uiText(line, W / 2 + (1 - k) * 200, 90, { color: HY.body, align: 'center' }); }
  },
  drawMenu(g) {
    const M = this.menu, R = this.rows(), age = Proto.t - M.t0, r = R[M.sel];
    // the fighter's eye strip sweeps across the top as their turn begins
    const im = PicArt.get('cutin.' + M.u.kind);
    if (im && age < 0.9) {
      const kin = ease(age, 0.16), kout = age > 0.55 ? ease(age - 0.55, 0.22) : 0, x = Math.round((1 - kin) * -W + kout * W), y = 118;
      g.fillStyle = COAL[0]; g.fillRect(x, y - 4, W, im.naturalHeight + 8); g.drawImage(im, x, y);
      g.fillStyle = HOT[1]; g.fillRect(x, y - 4, W, 1); g.fillStyle = RED; g.fillRect(x, y + im.naturalHeight + 3, W, 2);
    }
    if (M.mode === 'target' && r) {
      // the target: four hot corners closing in round it from wider, a small blade pointing down over its head, and a
      // line of embers running from the one choosing to it. All placed through the camera (View.toUI).
      // every target can be pointed at: its body, head to feet
      M.targets.forEach((q, i) => { const vq = View.of(q); if (!vq) return; const pq = View.toUI(vq.x, vq.y), tq = View.tagOf(vq, this.F.t), hq = View.toUI(tq.x, tq.y), top = Math.min(pq.y - 24, hq.y), hw = Math.round(clamp((pq.y - top) * 0.45, 16, 56)); hit(pq.x - hw, top, hw * 2, pq.y - top + 22, () => steer(() => M.sel, i, 'ArrowRight'), { id: 'tgt' + q.id }); });
      const u = this.F.units[r.id], v = u && View.of(u), va = View.of(M.u);
      if (v) {
        const p = View.toUI(v.x, v.y), tg = View.tagOf(v, this.F.t), hd = View.toUI(tg.x, tg.y), kk = back(Proto.t - M.selT, 0.24);
        const top = Math.min(p.y - 24, hd.y + 4), bot = p.y + 5, half = Math.round(clamp((bot - top) * 0.42, 16, 56)), off = Math.round((1 - kk) * 26 + Math.sin(Proto.t * 6) * 1);
        const L = p.x - half - off, Rr = p.x + half + off, T = top - off, B = bot + off;
        // the ember line from the chooser
        if (va && u !== M.u) {
          const a = View.toUI(va.x, va.y - 20), b = { x: p.x, y: Math.round((top + bot) / 2) }, d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.floor(d / 7);
          for (let i = 2; i < n - 2; i++) { const q = i / n, ph = (i - Proto.t * 14) % 4; if (ph < 0 ? ph + 4 > 2 : ph > 2) continue; g.fillStyle = q > 0.7 ? HOT[1] : HOT[3]; g.fillRect(Math.round(a.x + (b.x - a.x) * q), Math.round(a.y + (b.y - a.y) * q), 2, 1); }
        }
        const corner = (x, y, dx, dy) => {
          for (const [c, w] of [[INK, 4], [HOT[1], 2]]) { const o = (w - 2) / 2; g.fillStyle = c; g.fillRect(Math.min(x, x + dx * 11) - o, y - o - (dy < 0 ? 1 : 0), 12 + o * 2, w); g.fillRect(x - o - (dx < 0 ? 1 : 0), Math.min(y, y + dy * 11) - o, w, 12 + o * 2); }
          g.fillStyle = HOT[0]; g.fillRect(x - (dx < 0 ? 1 : 0), y - (dy < 0 ? 1 : 0), 2, 2);
        };
        corner(L, T, 1, 1); corner(Rr, T, -1, 1); corner(L, B, 1, -1); corner(Rr, B, -1, -1);
        // the blade over its head, bobbing
        const px = p.x, py = Math.round(T - 16 + Math.sin(Proto.t * 5) * 2);
        for (let j = 0; j < 11; j++) { const w = Math.max(1, 6 - Math.floor(j / 2)); g.fillStyle = INK; g.fillRect(px - w - 1, py + j, w * 2 + 2, 1); g.fillStyle = j < 2 ? '#7e6a66' : j > 7 ? HOT[1] : '#2b2124'; g.fillRect(px - w, py + j, w * 2, 1); }
        g.fillStyle = HOT[2]; g.fillRect(px - 1, py + 2, 2, 7);
      }
      // what is being aimed: the move, on a small blade top left
      { const pk = M.pick || {}, mv = pk.move ? MOVES[pk.move] : null, word = (mv ? mv.name : pk.item ? POUCH[pk.item].name : '').toUpperCase();
        if (word) { txt(g, PARTY_DATA[M.u.kind].name, 14, 12, 1, HOT[1], { outline: INK, shear: -0.08 }); const T2 = bigText(word, 2, HOT[0], { outline: HOT[4] }); slab(g, 16, 38, T2.tw + 46, 30, 10, '#05040a'); blade(g, 12, 34, T2.tw + 46, 30, 10, 10, steel); drawT(g, T2, 34, 39); small(g, 'AIM', T2.tw + 50, 62, { color: HOT[2] }); } }
      footBarFight('Choose the target. ' + (r ? r.k : ''), 'LEFT  RIGHT  AIM    ENTER  GO    ESC  BACK', M.denyT);
      return;
    }
    const at = M.mode === 'main' ? { x: 12, y: 34, step: 19, stag: 6, slope: -0.08, side: 1, n: 1, n2: 2, minW: 104, get: () => M.sel } : { x: 12, y: 34, step: 18, stag: 4, slope: -0.06, side: 1, n: 1, n2: 2, minW: 170, get: () => M.sel };
    cmdList(R, at, M.sel, M.selT, Proto.t - (M.mode === 'main' ? M.t0 : M.selT0 || M.t0));
    txt(g, PARTY_DATA[M.u.kind].name, 14, 12, 1, HOT[1], { outline: INK, shear: -0.08 });
    footBarFight(r && r.say ? r.say : '', M.mode === 'main' ? 'UP  DOWN    ENTER  CHOOSE' : 'UP  DOWN    ENTER  CHOOSE    ESC  BACK', M.denyT);
  },
  // how a press went: a word struck big, tilted, with a slab behind it
  drawPops(g) {
    this.pops = this.pops.filter(p => Proto.t - p.t0 < 0.75);
    for (const p of this.pops) {
      const a = Proto.t - p.t0, k = back(a, 0.14, 3), out = a > 0.5 ? ease(a - 0.5, 0.25) : 0, side = p.i % 2 ? 1 : -1;
      const T = bigText(p.w, p.good ? 2 : 1, p.good ? (p.hero ? HOT[0] : '#a8f4ee') : '#9a98ae', { outline: p.good ? HOT[4] : INK, ow: 2, shear: -0.1 });
      const x = W / 2 - T.tw / 2 + side * 60 + out * 120 * side, y = 160 - (1 - k) * 20;
      g.save(); g.globalAlpha = 1 - out;
      if (p.good) { const L = Math.round((T.tw + 40) * ease(a, 0.08)); for (let i = 0; i < L; i++) { g.fillStyle = i < L - 6 ? (p.hero ? HOT[2] : '#3a8a92') : HOT[0]; g.fillRect(Math.round(x - 20 + i), Math.round(y + T.th + 2 - i * 0.18), 1, 2); } }
      drawT(g, T, x, y);
      g.restore();
    }
  },
  intro(g) {
    const a = Proto.age;
    if (a > 1.7) return;
    const word = this.type === 'boss' ? 'BOSS' : this.type === 'elite' ? 'ELITE' : 'FIGHT', k = back(a - 0.2, 0.24), out = a > 1.35 ? ease(a - 1.35, 0.3) : 0;
    if (a < 0.2) return;
    slab(g, -30 - out * 800, 138, W + 60, 64, 20, 'rgba(10,6,7,0.9)');
    g.fillStyle = HOT[1]; g.fillRect(0, 202, Math.round(W * k * (1 - out)), 1);
    const T = bigText(word, 5, CREAM, { outline: INK });
    popWord(g, word, W / 2 - T.tw / 2 + out * 800, 146, 5, a - 0.2, CREAM, null, { outline: INK });
    const names = [...new Set(this.F.units.filter(u => u.side === 'enemy').map(u => (KITS[u.kind].name || u.kind).toUpperCase()))].join('  ·  ');
    uiText(names, W / 2 + out * 800, 214, { color: HY.body, align: 'center' });
  },
  // after the last blow: VICTORY, the hero's pose, XP filling
  results(g) {
    const a = Proto.t - this.overT, won = this.res === 'won';
    g.fillStyle = `rgba(8,5,6,${Math.min(0.78, a * 2)})`; g.fillRect(0, 0, W, H);
    backdrop(1, null, 0, 0, { clear: true, foot: false, band: true });
    const nm = won ? 'full.hero.victory' : 'full.hero.fallen', im = pic(nm, 2);
    if (im) posed(g, nm, 2, W - im.width - 30 + (1 - ease(a - 0.15, 0.3)) * 120, H - im.height - 10, { sway: Math.sin(Proto.t * 1.4) * 2 });
    const word = won ? 'VICTORY' : 'DEFEATED';
    popWord(g, word, 28, 40, 6, a, won ? CREAM : '#9a98ae', null, { outline: INK });
    if (won) {
      const hs = this.F.units.filter(u => u.side === 'hero').slice(0, 3);
      hs.forEach((u, i) => {
        const y = 140 + i * 40, kk = back(a - 0.3 - i * 0.08, 0.26), x = 30 + i * 8 - (1 - kk) * 300, f = pic(`face.${u.kind}.normal.26`, 1);
        slab(g, x, y, 300, 32, 10, '#140e0f'); if (f) g.drawImage(f, x + 14, y + 3);
        txt(g, PARTY_DATA[u.kind].name, x + 48, y + 4, 1, CREAM);
        uiText('+' + (120 + i * 15) + ' XP', x + 280, y + 12, { color: HOT[1], align: 'right' });
        bar(g, x + 48, y + 20, 230, 4, 0.3 + 0.5 * ease(a - 0.6 - i * 0.1, 0.8), HOT[1]);
      });
      txt(g, '+46', 36, 266, 3, HY.gold, { outline: INK }); uiText('GOLD', 36 + bigText('+46', 3, HY.gold, { outline: INK }).tw + 8, 290, { color: HY.dim });
    }
    if (a > 1.2) footBarFight(won ? 'The fight is won.' : 'The party has fallen.', 'ENTER  CONTINUE');
  },
};
function footBarFight(say, keys, deny) {
  const g = UI.g, dk = deny ? uiDeny(Proto.t - deny) : 0;
  slab(g, -10, 338, W + 20, 18, 8, 'rgba(10,6,7,0.92)');
  g.fillStyle = RED; g.fillRect(0, 337, W, 1);
  if (say) uiText(say.length > 80 ? say.slice(0, 79) + '.' : say, 18 + dk, 350, { color: CREAM });
  keyButtons(keys, W - 14, 350);
}
Proto.add('fight', FightScr);
