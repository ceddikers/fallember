'use strict';
// Presets live in the current town save. They remember which owned pieces
// to wear, never copies of gear, levels, unlocks or materials.
const PartyPresets = {
  count: 5,
  slots: ['weapon', 'armor', 'charm', 'charm2'],
  get(i) {
    const p = Bank.story.presets?.[i];
    return p && typeof p.name === 'string' && p.name.length <= 10 && Array.isArray(p.party) &&
      p.party.length <= ROSTER.length && p.party.every(k => ROSTER.includes(k)) && p.gear && p.arts && p.odPick ? p : null;
  },
  capture(name) {
    const p = { name, party: partyOf(), gear: {}, arts: {}, odPick: {} };
    for (const k of ['hero', ...p.party]) {
      const W = Bank.wornOf(k), gear = p.gear[k] = {};
      for (const slot of this.slots) {
        const a = Bank.piece(W[slot]);
        if (a) gear[slot] = { uid: a.uid, id: a.id, lv: a.lv };
      }
      p.arts[k] = artsOf(k);
      p.odPick[k] = odModeOf(k);
    }
    return p;
  },
  store(i, p) {
    const was = Bank.story.presets, next = Object.assign({}, was);
    if (p) next[i] = p; else delete next[i];
    Bank.story.presets = next;
    if (Bank.save() !== false) return true;
    Bank.story.presets = was;
    return false;
  },
  // Check every part before changing any of it. A newly joined fighter
  // keeps their gear. A reforged replacement can stand in for a lost piece.
  plan(p) {
    const joined = partyOf(), saved = ['hero', ...p.party];
    if (new Set(saved).size !== saved.length || p.party.some(k => !joined.includes(k))) return { error: 'A fighter is unavailable.' };
    const party = p.party.concat(joined.filter(k => !p.party.includes(k)));
    const wornAll = { ...Bank.wornAll }, arts = { ...Bank.arts }, pick = { ...odSaved().pick };
    const used = new Set();
    let strapped = false;
    for (const k in wornAll) if (!saved.includes(k)) {
      for (const uid of Object.values(wornAll[k])) if (uid) used.add(uid);
      if (wornAll[k].charm2) strapped = true;
    }
    for (const k of saved) {
      const gear = p.gear[k], M = p.arts[k], A = ARTS[k];
      if (!gear || !Array.isArray(M?.skills) || !A) return { error: 'This preset is incomplete.' };
      const w = wornAll[k] = { weapon: null, armor: null, charm: null };
      for (const slot of this.slots) {
        const a = gear[slot]; if (!a) continue;
        const G = GEAR[a.id];
        if (!G || G.slot !== (slot === 'charm2' ? 'charm' : slot) || !fitsWho(G, k)) return { error: 'A saved piece of gear no longer fits.' };
        if (slot === 'charm2') {
          if (!Strap.has() || strapped || a.id === gear.charm?.id) return { error: 'Spare Strap unavailable.' };
          strapped = true;
        }
        const available = q => q && q.id === a.id && !used.has(q.uid);
        let piece = Bank.piece(a.uid);
        if (!available(piece)) piece = Bank.gear.find(q => available(q) && q.lv >= a.lv);
        if (!piece) return { error: 'Missing ' + G.name + '.' };
        used.add(piece.uid); w[slot] = piece.uid;
      }
      const skills = A.skills.filter(id => M.skills.includes(id) && artsKnown(k, id));
      if (skills.length !== M.skills.length || skills.length > A.max ||
          (M.ult && (!A.ults.includes(M.ult) || !artsKnown(k, M.ult))) || !odKnown(k, p.odPick[k]))
        return { error: KITS[k].name + ' has an unavailable move.' };
      // Leave newly acquired skills in the reserve without consuming a pending lesson.
      const left = A.skills.filter(id => artsKnown(k, id) && !skills.includes(id) && !Levels.waiting(k, id));
      arts[k] = { skills, left, ult: M.ult, v: A.v || 1 };
      pick[k] = p.odPick[k];
    }
    return { party, wornAll, arts, pick };
  },
  apply(p) {
    const next = this.plan(p); if (next.error) return next.error;
    const od = odSaved(), old = { party: Bank.party, wornAll: Bank.wornAll, arts: Bank.arts }, oldPick = od.pick;
    Bank.party = next.party; Bank.wornAll = next.wornAll; Bank.arts = next.arts; od.pick = next.pick;
    applyArts();
    if (Bank.save() !== false) return null;
    Object.assign(Bank, old); od.pick = oldPick; applyArts();
    return 'Could not save this change.';
  },
  // Town only. The camp and the Arena use temporary equipment.
  button() {
    const key = shownKey('R'), w = 80 + uiTextW(key), x = 454 - w, y = 14;
    const over = TK.live() && mouseIn(x, y, w, 24);
    slab(UI.g, x + 2, y + 2, w, 24, 7, '#05040a');
    slab(UI.g, x, y, w, 24, 7, over ? '#65321f' : '#281c1b');
    uiText(key, x + 11, y + 16, { color: HY.gold });
    uiText('PRESETS', x + w - 10, y + 16, { color: over ? '#ffffff' : HY.cream, align: 'right', track: 1 });
    if (TK.live()) G2.rect(x, y, w, 24, { k: 'presets' });
  },
  open(T) {
    if (G2.only || G2.drag || T.hold) return true;
    T.presets = { page: 'list', index: 0, sel: 0, face: 0, held: -1 };
    this.page(T, 'list', 0); Sfx.play('ui'); return true;
  },
  page(T, page, sel) {
    const P = T.presets;
    P.page = page; P.sel = sel; P.held = -1; P.face = page === 'lineup' ? sel + 1 : 0;
    P.visits = (P.visits || 0) + 1; P.current = this.capture('Current party'); P.shown = null;
    T.msg = null; uiClearTargets(); TK.rects = []; TK.prev = [];
  },
  back(T) {
    const P = T.presets;
    if (P.held >= 0) P.held = -1;
    else if (P.page !== 'list') this.page(T, 'list', P.index);
    else { T.presets = null; G2.enterTab(T); }
    Sfx.play('uiBack');
  },
  rows(P) {
    if (P.page === 'lineup') return partyOf().map((k, i) => ({
      k: KITS[k].name.toUpperCase(), tag: i === P.held ? 'MOVING' : i < PARTY_MAX ? 'START' : 'BENCH'
    }));
    if (P.page === 'actions') return ['EQUIP', 'REPLACE', 'RENAME', 'DELETE'].map(k => ({ k }));
    const rows = Array.from({ length: this.count }, (_, i) => ({ k: (this.get(i)?.name || 'Empty ' + (i + 1)).toUpperCase() }));
    if (partyOf().length > 1) rows.push({ k: 'LINEUP' });
    return rows;
  },
  save(T, p, notice) {
    const P = T.presets;
    if (!this.store(P.index, p)) return T.no('Could not save this change.');
    this.page(T, 'list', P.index); T.say(notice); Sfx.play('equip');
  },
  rename(T, p) {
    const name = p?.name || 'Preset ' + (T.presets.index + 1);
    Naming.ask(() => {}, () => {}, {
      title: 'PRESET NAME', value: name, dflt: name, max: 10,
      pic: (g, x, y) => uiPortrait('hero', 'neutral', x, y, 64, {}),
      set: n => this.save(T, p ? { ...p, name: n } : this.capture(n), p ? 'Preset renamed.' : 'Preset saved.')
    });
  },
  choose(T) {
    const P = T.presets;
    if (P.page === 'lineup') {
      if (P.held < 0) { P.held = P.sel; Sfx.play('ui'); return; }
      const old = Bank.party, order = partyOf();
      [order[P.sel], order[P.held]] = [order[P.held], order[P.sel]];
      Bank.party = order;
      if (Bank.save() === false) { Bank.party = old; return T.no('Could not save this change.'); }
      P.held = -1; P.face = P.sel + 1; P.current = this.capture('Current party');
      T.say('Starting lineup saved.'); Sfx.play('equip'); return;
    }
    if (P.page === 'list') {
      P.index = P.sel;
      if (P.index === this.count) this.page(T, 'lineup', 0);
      else if (this.get(P.index)) this.page(T, 'actions', 0);
      else return this.rename(T, null);
      Sfx.play('ui'); return;
    }
    const p = this.get(P.index);
    if (P.sel === 0) {
      const err = this.apply(p);
      if (err) return T.no(err);
      this.page(T, 'list', P.index); T.say('Preset equipped.'); Sfx.play('equip');
    } else if (P.sel === 1) Confirm.ask('Replace ' + p.name + ' with the current party? The old preset is lost.', () => this.save(T, this.capture(p.name), 'Preset replaced.'));
    else if (P.sel === 2) this.rename(T, p);
    else Confirm.ask('Delete the preset ' + p.name + '? This cannot be undone.', () => this.save(T, null, 'Preset deleted.'));
  },
  preview(P) {
    return this.get(P.page === 'list' ? P.sel : P.index) || P.current;
  },
  key(T, code) {
    const P = T.presets;
    if (DODGE_KEYS.has(code) || code === 'Backspace') this.back(T);
    else if (ACT_KEYS.has(code)) this.choose(T);
    else if (['ArrowUp', 'KeyW', 'ArrowDown', 'KeyS'].includes(code)) {
      const n = this.rows(P).length, step = code === 'ArrowUp' || code === 'KeyW' ? -1 : 1;
      P.sel = (P.sel + step + n) % n; P.face = P.page === 'lineup' ? P.sel + 1 : 0; Sfx.play('uiMove');
    } else if (['ArrowLeft', 'KeyA', 'KeyQ', 'ArrowRight', 'KeyD', 'KeyE', 'Tab'].includes(code)) {
      const n = this.preview(P).party.length + 1, step = ['ArrowLeft', 'KeyA', 'KeyQ'].includes(code) ? -1 : 1;
      P.face = (P.face + step + n) % n; Sfx.play('uiMove');
    }
    return true;
  },
  pointer(T, x, y, click) {
    const P = T.presets, i = TK.rowAt(x, y);
    if (i < 0 || !TK.live()) return;
    if (i >= 10) { P.face = i - 10; return; }
    if (i >= this.rows(P).length) return;
    if (P.sel !== i) { P.sel = i; P.face = P.page === 'lineup' ? i + 1 : 0; Sfx.play('uiMove'); }
    if (click) this.choose(T);
  },
  draw(T) {
    const P = T.presets, p = this.preview(P), rows = this.rows(P), lineup = P.page === 'lineup';
    const title = lineup ? 'LINEUP' : 'PRESETS', page = T.n + ':' + P.visits;
    const age = UIA.since('preset.screen', page), sel = TK.selT('preset.sel', page + ':' + P.sel);
    TK.back(title, age);
    TK.cmd(rows, { x: 18, y: 72, n: 2, n2: 2, step: 36, minW: 180, slope: -0.035, stag: 3 }, P.sel, sel, age);
    TK.card(282, 54, 340, 263);
    const X = 304, party = ['hero', ...p.party], k = party[P.face] || 'hero';
    TK.head(p.name.toUpperCase(), X, 73);
    party.forEach((who, i) => {
      if (!KITS[who]) return;
      const x = X + 8 + i * 60;
      uiBox(x - 2, 83, 36, 36, who === k ? HY.gold : '#372520');
      uiPortrait(who, 'neutral', x, 85, 32);
      uiText(i > PARTY_MAX ? 'BENCH' : 'START', x + 16, 132, { align: 'center', color: i > PARTY_MAX ? HY.dim : HY.cream });
      if (TK.live()) TK.rect(x - 2, 83, 36, 50, 10 + i);
    });
    const M = p.arts[k], gear = p.gear[k] || {};
    if (M && KITS[k]) {
      uiText(KITS[k].name.toUpperCase(), X, 152, { track: 1, color: HY.gold });
      uiText(OD_MODES[p.odPick[k]]?.name || '', X + 293, 152, { align: 'right', color: HY.dim });
      this.slots.forEach((slot, i) => {
        const a = gear[slot], owned = a && Bank.piece(a.uid);
        if (slot === 'charm2' && !a) return;
        uiText(['Weapon', 'Armor', 'Charm', 'Strap'][i], X, 169 + 13 * i, { color: HY.dim });
        const lv = owned?.id === a?.id ? owned?.lv : a?.lv;
        uiText(a ? (GEAR[a.id]?.name || 'Unavailable') + (lv ? ' +' + lv : '') : 'None', X + 60, 169 + 13 * i, { color: HY.cream });
      });
      uiBox(X, 217, 293, 1, '#503226');
      if (Array.isArray(M.skills)) M.skills.slice(0, 6).forEach((id, i) => uiText(MOVES[id]?.name || 'Unavailable',
        X + (i % 2) * 148, 231 + Math.floor(i / 2) * 13, { color: HY.body }));
      if (M.ult) uiText(MOVES[M.ult]?.name || 'Unavailable', X, 275, { color: HY.gold });
    }
    if (P.shown !== p) { P.shown = p; P.error = this.plan(p).error; }
    const hint = lineup ? (P.held < 0 ? 'Choose a fighter to move.' : 'Choose the other fighter to swap.') :
      P.page === 'actions' ? ['Apply gear, skills and lineup.', 'Replace this preset with the current party.', 'Choose a new name.', 'Remove this preset.'][P.sel] :
      P.sel === this.count ? 'Choose the fighters who start each run.' : this.get(P.sel) ? 'Equip, replace, rename or delete this preset.' : 'Save the current party as a preset.';
    uiText(P.error || hint, X, 300, { color: P.error ? HOT[1] : HY.dim });
    titleSlab(title, age, { n: 3 }); TK.sparks();
    TK.foot('Left and right show each fighter.', [['ARROWS', 'choose'], ['SPACE', 'select'], ['SHIFT', P.held >= 0 ? 'cancel' : 'back']], T.denyT, T.msg);
    TK.version();
  },
};
