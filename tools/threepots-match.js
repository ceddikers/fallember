'use strict';
// THREE POTS, a match (2026-12-22): the table, your hand, their turn, the count at the end. The pieces are threepots-ui.js's, the rules threepots.js's.
const TPMatch = (() => {
  const U = TPUI, { SUIT, SLOTS, TALK, TALK_END, TALK_OPEN, clockWords, POTNAME, sayMove, blocked, textOf, unowned, keep, houseIs, slotsOf, houseGame, houseName, houseText, foeAt, bossOpen } = TP.parts, { DEFS, FOES, BOSS, TRICKS, RULES, save: SAVE } = TP, { newGame, trickGame, apply, advance, total, movesLeft, settle, clone } = TP.core;
  const { Stage, tap, over, btn, panel, card, num, lines, GOOD, BAD, SHADE, SLAB, STILL, CW, CH, BW, BH } = U;
  const WAIT = 2200, YOU = HOT[2], THEM = '#5aa47a', s1 = n => (n === 1 ? '' : 's'), cap = s => s[0].toUpperCase() + s.slice(1);

  // The first games point things out once each, at the moment they matter: { id, when(M), text, at(M, L) -> [x, y] it points to }
  const NOTES = [
    { id: 'hand', when: M => M.mine() && !M.sel, text: () => `This is your hand. ${U.verb()} a card.`, at: (M, L) => [L.hx + L.hw / 2, L.hy, 'down'] },
    { id: 'pot', when: M => M.mine() && M.sel, text: () => `Now ${U.verb().toLowerCase()} a pot. The numbers show what will happen in each one.`, at: (M, L) => [L.tx + L.tw / 2, L.m1 + CH * L.z - 4, 'down'] },          // (over the empty places, not over the numbers it talks about)
    { id: 'chips', when: M => M.mine() && M.turns > 0, text: () => 'Each card adds 1 chip to its pot. At the end, the bigger total wins the chips.', at: (M, L) => [L.px(M.lastPot || 0) + L.pw / 2, L.mid - 12, 'down'] },
    { id: 'leaf', when: M => M.mine() && M.leaf(), text: () => `This is a Leaf. You can move it to another pot: ${U.verb().toLowerCase()} it, then the pot.`, at: (M, L) => { const [p, i] = M.leaf(), q = L.slot(p, 0, i, M.G.pots[p].sides[0].length); return [q[0] + CW * L.z / 2, q[1], 'down']; } },
    { id: 'fold', when: M => M.mine() && M.turns > 1 && M.behind() != null, text: M => `You are behind here. FOLD gives you your cards back, but they get the chips.`, at: (M, L) => [L.px(M.behind()) + L.pw * 0.75, L.m1 - 16, 'down'] },
    { id: 'stand', when: M => M.mine() && M.turns > 2 && M.now[0] > M.now[1], text: () => 'You are winning. STAND ends your turns. The first to stand gets 1 chip.', at: (M, L) => (L.wide ? [L.side.x + 20, H - 40, 'right'] : [W * 0.2, L.btnY, 'down']) },
  ];

  const M = {
    G: null, foe: null, sel: null, foldAsk: -1, standAsk: -9, busy: false, hist: [], token: 0, born: {}, struck: {}, chipT: [-9, -9, -9], endT: -1, turnT: 0, deny: -9, pos: {}, from: {}, pops: [], reveal: {}, seen: {}, late: [], now: [0, 0], turns: 0,
    enter(a) { if (a && a.trick != null) this.startTrick(a.trick); else if (a && a.foe != null) this.start(a.foe, a.night ? 'night' : a.cup ? 'cup' : null); },
    clear() { Object.assign(this, { sel: null, foldAsk: -1, standAsk: -9, busy: false, hist: [], histPin: null, histOn: null, histT: null, born: {}, struck: {}, endT: -1, turnT: Proto.t, prize: null, raised: false, pos: {}, from: {}, pops: [], reveal: {}, seen: {}, countEnd: 0, res: null, hint: null, hintT: -9, leaveAsk: -9, theirs1: null, turns: 0, lastPot: null, noteId: null, mind: null, hintJ: null, introT: null, introWait: false, sit: null, opened: false, wonBack: false, dealT: Proto.t + 0.25 }); this.token++; },
    start(i, mode) {
      this.clear(); Object.assign(this, { mode: mode || null, trick: null, foe: foeAt(i), fi: i, talk: null, talked: {}, midN: 0, endLine: null }); const mine = this.mode === 'night' ? SAVE.night.picks : SAVE.deck;
      TP.song = this.foe === BOSS ? 'cards-allin' : 'cards';          // (his second game has the fast song, js/songs/cards.js)
      // (the rule at their table. The Dealer keeps it for later: your first game with him is by the plain rules, and so is the cup)
      const house = mode === 'cup' || this.easy() ? null : houseGame(this.foe.house);
      CardFace.fetch(mine.concat(this.foe.deck)); this.G = newGame(mine, this.foe.deck, Math.random() < 0.5 ? 0 : 1, house); this.count();
      this.say(-1, this.G.turn === 0 ? 'You play first.' : `${U.proper(this.foe.name).replace(/^the/, 'The')} plays first.`); this.sit = SAVE.won[this.foe.id] || SAVE.lost[this.foe.id] ? 'again' : 'sit'; if (house) this.openIntro(); else this.chat(this.sit, 0.5); if (this.G.turn === 1) this.theirs();
    },
    easy() { const F = this.foe; return !!F.easy && !this.mode && !SAVE.won[F.id]; },
    // the rule of the house, before the first card. The first time it waits until you have read it; after that it goes by itself (nobody plays until it has gone)
    openIntro() { const h = this.G.house; this.introT = Proto.t + 0.35; this.introWait = !SAVE.seen['h-' + h.id] || (h.choice && !SAVE.seen.choice); },
    closeIntro() { if (this.introT == null) return; SAVE.seen['h-' + this.G.house.id] = 1; if (this.G.house.choice) SAVE.seen.choice = 1; keep(); this.introT = null; this.dealT = Proto.t; this.mindT = this.turnT = Proto.t; snd('dlSquare'); this.chat(this.sit, 0.3); },
    // a table trick: they have stood, and you have so many moves
    startTrick(k) { const z = TRICKS[k]; this.clear(); Object.assign(this, { mode: 'trick', ti: k, trick: z, done: [], movesLeft: z.moves, foe: { id: 'trick', name: z.name, deck: [] }, talk: null, talked: {}, midN: 0, endLine: null }); this.G = trickGame(z); CardFace.fetch(z.hand.concat(...z.pots.map(q => q.them.concat(q.you)).flat())); this.count(); this.say(-1, z.teach); },
    // a line of table talk (TALK in threepots.js): shown a moment after what it answers; the last one on the end screen
    chat(ev, wait = 0.6, o = {}) {
      const L = TALK[this.foe && this.foe.id], line = L && L[ev], mid = !TALK_OPEN.includes(ev) && !TALK_END.includes(ev); if (!line || this.talked[ev] || (mid && (this.midN >= 2 || this.G.over))) return; if (mid && ev !== 'sig' && Math.random() < 0.4) return;
      this.talked[ev] = 1; if (mid) this.midN++; const text = line.replace('{time}', clockWords()).replace('{pot}', o.pot || ''); if (TALK_END.includes(ev)) { this.endLine = text; return; }
      const k = this.token; Proto.after(wait, () => { if (k === this.token) this.talk = { text, t: Proto.t }; });
    },
    // the hint: in a trick, the next step of a winning line (if you are still on one); at a table, what someone who thinks ahead would do in your place, without looking at their hand
    hintAct() { if (this.trick) { const L = this.trick.line, k = this.done.length; return JSON.stringify(this.done) === JSON.stringify(L.slice(0, k)) ? L[k] || null : null; } return this.hintJ.pick(); },
    showHint() { if (!this.mine() || this.hintJ) return; snd('uiMove'); this.foldAsk = -1; if (this.trick) { this.tellHint(); return; } this.hintJ = TPBrain.start(this.G, 0, { think: 400 }); this.hintW = performance.now(); this.hintT = Proto.t; this.hint = null; this.hintSel = this.sel; this.hintMsg = 'Looking for a good move.'; },
    tellHint() { const a = this.hintAct(); this.hintJ = null; this.hintT = Proto.t; this.hint = a; if (!a) { this.hintMsg = 'You can\'t win from here. Press RETRY to start again.'; return; } this.hintMsg = 'Hint: ' + sayMove(this.G, a); this.sel = a.t === 'play' ? { t: 'hand', i: a.i } : a.t === 'move' ? { t: 'leaf', p: a.p, i: a.i } : null; },
    // (in words, for a screen reader. On the screen the line down the left tells it: threepots-history.js)
    say(pl, text) { if (pl >= 0) { const W = pl ? 'They' : 'You'; text = text.replace(/^Folds/, W + ' fold').replace(/^Stands first and gets/, W + ' stand first and get').replace(/^Stands/, W + ' stand').replace(/^Nothing left to play\. Stands( first and gets)?/, (m, f) => `${W} have nothing left to play, so ${W.toLowerCase()} stand${f ? ' first and get' : ''}`); }
      const el = document.getElementById('say'); if (el) el.textContent = (pl < 0 || /^(You|They) /.test(text) ? '' : pl ? 'They: ' : 'You: ') + text; },
    mine() { return !!this.G && !this.G.over && this.G.turn === 0 && !this.busy && this.introT == null; },
    // what each side would have if the pots were counted now (what waits for the count is done first, as it will be)
    // (a face-down pot is left out: what is in it is not known until the end)
    count() { const S = clone(this.G), D = S.over ? null : S.pots.find(P => P.sealed && P.open); this.sealed = !!D; if (D) D.open = false; if (!S.over) settle(S); this.now = S.won; this.lead = S.pots.map(P => (P.folded != null ? P.winner : P.sides[0].length || P.sides[1].length ? P.winner : null)); this.maybe = {}; },
    // the same, if the chosen card went into pot p
    after(p) { const a = this.actFor(p), key = p + JSON.stringify(this.sel); if (!a) return null; if (!this.maybe[key]) { const T = clone(this.G); apply(T, 0, a); const Q = T.pots[p], r = { a: total(Q, 0), b: Q.sealed ? '?' : total(Q, 1), chips: Q.chips }, E = clone(T); settle(E); r.win = Q.sealed ? null : E.pots[p].winner; this.maybe[key] = r; } return this.maybe[key]; },
    leaf() { const G = this.G; for (let p = 0; p < 3; p++) if (G.pots[p].open && !G.pots[p].sealed && !blocked(G, 0, p)) { const i = G.pots[p].sides[0].findIndex(c => movesLeft(c, G) > 0); if (i >= 0) return [p, i]; } return null; },
    behind() { const p = this.G.pots.findIndex((P, k) => P.open && P.sides[0].length && this.lead[k] === 1 && total(P, 1) - total(P, 0) >= 4); return p < 0 ? null : p; },
    act(pl, a) {
      const G = this.G, L = this.L || U.layout(slotsOf(G)), was = G.pots.map(P => P.chips), open0 = G.pots.map(P => P.open), turn0 = G.turn, stood1 = G.stood[1]; Object.assign(this, { sel: null, foldAsk: -1, standAsk: -9, hint: null, hintT: -9, hintJ: null });
      if (this.trick && pl === 0) { if (a.t === 'fold' && !this.trick.fold) { this.deny = Proto.t; snd('deny'); return; } if (a.t !== 'stand') { this.done.push(a); this.movesLeft--; } }
      const past = TPHist.look(G), mover = a.t === 'play' ? G.hands[pl][a.i] : a.t === 'move' ? G.pots[a.p].sides[pl][a.i] : null, v0 = {}, idWas = mover && mover.id; for (const P of G.pots) for (const side of P.sides) for (const c of side) v0[c.uid] = c.v;
      if (mover && this.pos[mover.uid]) this.from[mover.uid] = this.pos[mover.uid]; const said = apply(G, pl, a); this.say(pl, said); this.keepPast(TPHist.record(past, G, pl, a, mover)); if (pl === 0) this.turns++; if (a.t !== 'stand') this.lastPot = a.t === 'move' ? a.to : a.p;
      const dark = pl === 1 && mover && G.pots[a.t === 'move' ? a.to : a.p].sealed;          // (laid face down: nothing on the screen may say which card it was)
      this.theirs1 = pl === 1 ? { c: mover && !dark ? Object.assign({}, mover) : null, said: said.replace(/^.*? (goes into|moves from)/, '$1'), t: Proto.t, full: said } : null;
      // numbers that rise off what changed: a cut, a lift, chips going in
      G.pots.forEach((P, p) => { P.sides.forEach((side, w) => side.forEach((c, i) => { const d = c.v - (v0[c.uid] == null ? c.v : v0[c.uid]); if (d && !(mover && c.uid === mover.uid)) { const q = L.slot(p, w, i, side.length); this.pops.push({ x: q[0] + CW * L.z / 2, y: q[1] + 18, s: (d > 0 ? '+' : '') + d, col: d > 0 ? GOOD : BAD, t0: Proto.t + 0.22 }); } }));
        if (P.chips > was[p] && P.open) this.pops.push({ x: L.px(p) + L.pw / 2 + 4, y: L.mid - 16, s: '+' + (P.chips - was[p]), col: HOT[0], t0: Proto.t + 0.2 }); });
      if (G.last) this.born[G.last] = this.born[G.last] && a.t === 'stand' ? this.born[G.last] : Proto.t; if (a.t === 'stand' || a.t === 'fold') G.last = 0; for (const u of G.hits) this.struck[u] = Proto.t; G.pots.forEach((P, p) => { if (P.chips !== was[p]) this.chipT[p] = Proto.t; });
      snd(a.t === 'fold' ? 'uiBack' : a.t === 'stand' ? 'dlSquare' : 'dlLay'); if (a.t === 'play' || a.t === 'move') { snd('dlChips'); const p = a.t === 'move' ? a.to : a.p; Sparks.burst(L.px(p) + L.pw / 2, L.mid, 8, pl ? -1 : 1); }
      // what they say to it: their own card landing first, then a cut either way, then a fold, then you standing and leaving them to it
      { const cutOn = w => G.pots.some(P => P.sides[w].some(c => v0[c.uid] != null && c.v < v0[c.uid])), ev = pl === 1 && mover && !dark && idWas === this.foe.prize ? 'sig' : a.t === 'play' || a.t === 'move' ? (cutOn(1 - pl) ? (pl ? 'hurt' : 'cut') : null) : a.t === 'fold' ? (pl ? 'tfold' : 'fold') : a.t === 'stand' && pl === 0 && !stood1 && G.hands[1].length ? 'stood' : null; if (ev && !this.trick) this.chat(ev, 0.6, { pot: POTNAME[a.p] }); }
      if (!this.trick) for (const w of [0, 1]) TPBrain.watch(G, w);          // (both sides remember what has lain on the table)
      for (const [who, tx] of advance(G)) { this.say(who, tx); this.keepPast(TPHist.stood(who, /first/.test(tx) ? RULES.standFirst : 0)); } if (G.turn !== turn0) this.turnT = Proto.t; this.count();
      if (G.over) { let n = 0; for (const p of [0, 1, 2].sort((x, y) => (G.pots[x].sealed ? 1 : 0) - (G.pots[y].sealed ? 1 : 0) || x - y)) if (open0[p] && G.pots[p].folded == null) { if (G.pots[p].sealed) n += 0.9; this.reveal[p] = Proto.t + 0.7 + 0.65 * n++; } this.countEnd = Proto.t + 0.7 + 0.65 * n;          // (a face-down pot is turned over last)
        this.busy = true; this.finish(); } else if (G.turn === 1) this.theirs(); else if (this.trick && this.movesLeft <= 0) this.act(0, { t: 'stand' });
    },
    keepPast(r) { r.n = this.histN = (this.histN || 0) + 1; this.hist.unshift(r); },
    // Their turn (tools/threepots-brain.js). They think a few thousandths of a second in every frame, so the table never stops for it. How long they take says something: at once when there is
    // little to think about, up to a second and a half when two moves look as good (quicker once you have stood and only watch). (WAIT: a slow phone gets no longer than this, unless they have hardly begun, and they play what looks best by then)
    theirs() { this.busy = true; this.mind = TPBrain.start(this.G, 1, this.mindOf()); this.mindT = Proto.t; this.mindW = performance.now(); },
    // The Dealer goes easy on you until you have beaten him. The rest remember the cards you brought last time (not in the long night: that deck is another one every time)
    mindOf() { const F = this.foe, easy = this.easy(); return Object.assign({}, easy ? F.easy : F.mind, { met: easy || this.mode === 'night' ? null : (SAVE.met || {})[F.id] }); },
    step(dt) {
      if (this.introT != null && !this.introWait && Proto.t > this.introT + 2.8 && !U.Peek) this.closeIntro();
      const ms = clamp(dt * 300, Stage.touch ? 6 : 8, 14);          // (a third of a long frame, on a slow machine)
      if (this.hintJ) { this.hintJ.step(ms); if (performance.now() - this.hintW > 1500) this.hintJ.stop(); if (this.sel !== this.hintSel) { this.hintJ = null; this.hintT = -9; } else if (this.hintJ.over) this.tellHint(); }          // (you picked a card meanwhile: your choice stands)
      const J = this.mind; if (!J) return; if (!J.over) { J.step(ms); const w = performance.now() - this.mindW; if (!J.over && w > WAIT && (J.n >= 60 || w > WAIT * 2)) J.stop(); if (!J.over) return; }
      if (this.introT != null || Proto.t - this.mindT < (0.65 + 0.85 * J.close()) * (this.G.stood[0] ? 0.7 : 1)) return; this.mind = null; this.busy = false; if (this.G && !this.G.over && this.G.turn === 1) this.act(1, J.pick());
    },
    finish() {
      const G = this.G, [a, b] = G.won, F = this.foe; this.res = a > b ? 'win' : a < b ? 'lose' : 'draw'; this.endT = (this.countEnd || Proto.t) + 0.9; this.prize = null; this.raised = false;
      if (this.trick) { if (this.res === 'win' && !SAVE.tricks[this.trick.name]) { SAVE.tricks[this.trick.name] = 1; if (TRICKS.every(z => SAVE.tricks[z.name]) && !SAVE.tricks.paid) { const L = unowned(); SAVE.tricks.paid = 1; if (L.length) { this.prize = L[Math.floor(Math.random() * L.length)]; SAVE.coll.push(this.prize); } } } }          // (every trick solved pays one card you do not have, once)
      else { SAVE.games++; if (this.mode !== 'night') { if (this.res === 'win') { const all = bossOpen(); if (!SAVE.won[F.id]) { if (F === BOSS) { this.wonBack = true; SAVE.back = 2; } else this.raised = true; } SAVE.won[F.id] = (SAVE.won[F.id] || 0) + 1; if (!SAVE.coll.includes(F.prize)) { SAVE.coll.push(F.prize); this.prize = F.prize; } if (!all && bossOpen()) this.opened = true; } if (this.res === 'lose') SAVE.lost[F.id] = (SAVE.lost[F.id] || 0) + 1;
        // (what they saw of your deck: kept for two games)
        const met = {}, was = (SAVE.met = SAVE.met || {})[F.id] || {}; for (const id in was) if (was[id] > 1) met[id] = was[id] - 1; for (const id of TPBrain.watch(G, 1).ids) met[id] = 2; SAVE.met[F.id] = met; } this.chat(this.wonBack ? 'first' : this.res); }
      keep(); const k = this.token; Proto.after(this.endT - Proto.t, () => { if (k === this.token) snd(this.res === 'lose' ? 'lose' : 'win'); });
    },
    // a pot counted at the end shows as open until its turn comes
    shut(p) { return !this.G.pots[p].open && !(this.reveal[p] != null && Proto.t < this.reveal[p]); },
    ended() { return !!this.G && this.G.over && this.endT >= 0 && Proto.t >= this.endT; },
    quit() { this.token++; TP.song = 'cards'; const res = this.res && this.ended() ? this.res : 'lose'; if (this.mode === 'cup') Proto.go('tpCup', { res }, 'wipe'); else if (this.mode === 'night') Proto.go('tpNight', { res }, 'wipe'); else if (this.trick) Proto.go('tpTricks', null, 'wipe'); else Proto.go('tpTown', null, 'wipe'); },          // (back to the list: the next person to play is there)
    leave() { if ((this.mode === 'cup' || this.mode === 'night') && !this.ended() && Proto.t - this.leaveAsk > 3) { this.leaveAsk = Proto.t; this.deny = Proto.t; snd('deny'); } else this.quit(); },
    retry() { if (this.trick) { this.startTrick(this.ti); snd('uiBack'); } },
    pick(s) { if (!this.mine()) return; this.foldAsk = -1; this.standAsk = -9; const S = this.sel, same = S && S.t === s.t && S.i === s.i && S.p === s.p; this.sel = same ? null : s; snd('uiMove'); },
    actFor(p) { const S = this.sel, P = this.G.pots[p]; if (!this.mine() || !S || !P.open || P.sides[0].length >= slotsOf(this.G)) return null; return S.t === 'hand' ? { t: 'play', i: S.i, p } : S.p !== p && !blocked(this.G, 0, p) ? { t: 'move', p: S.p, i: S.i, to: p } : null; },
    // why the chosen card can't go there
    whyNot(p) { const S = this.sel, P = this.G.pots[p]; return !S || !P.open || (S.t === 'leaf' && S.p === p) ? '' : P.sides[0].length >= slotsOf(this.G) ? 'FULL' : S.t === 'leaf' && blocked(this.G, 0, p) ? 'BLOCKED' : ''; },
    // carrying a card: it is chosen as it lifts, and goes where it is let go
    drag(s, c) { return { c, start: () => { this.sel = s; this.foldAsk = -1; snd('uiMove'); }, drop: (x, y) => { const L = this.L; for (let p = 0; p < 3; p++) if (x >= L.px(p) - 3 && x < L.px(p) + L.pw + 3 && y >= L.ty && y < L.ty + L.th) { const a = this.actFor(p); if (a) { this.pos[c.uid] = [x - CW / 2, y - CH / 2]; this.act(0, a); return; } if (!(s.t === 'leaf' && s.p === p)) { this.deny = Proto.t; snd('deny'); } } this.sel = null; } }; },
    stand() { if (!this.mine()) return; const ask = !this.trick && this.G.hands[0].length > 0 && (this.now[0] <= this.now[1] || SAVE.games < 3); if (ask && Proto.t - this.standAsk > 4) { this.standAsk = Proto.t; this.foldAsk = -1; this.sel = null; snd('uiMove'); return; } this.act(0, { t: 'stand' }); },
    fold(p) { if (!this.mine()) return; this.sel = null; if (this.foldAsk !== p) { this.foldAsk = p; snd('uiMove'); return; } this.act(0, { t: 'fold', p }); },
    key(code) {
      if (U.Peek) { U.Peek = null; return; }
      if (this.introT != null) { if (code === 'Enter' || code === 'Space' || code === 'Escape') this.closeIntro(); return; }
      if (this.ended()) { const go = code === 'Enter' || code === 'Space'; if (this.trick) { if (go) { if (this.res === 'win' && this.ti + 1 < TRICKS.length) this.startTrick(this.ti + 1); else this.retry(); } else if (code === 'Escape') this.quit(); else if (code === 'Backspace') this.retry(); } else if (this.mode) { if (go || code === 'Escape') this.quit(); } else if (go) this.start(this.fi); else if (code === 'Escape') this.quit(); return; }
      if (code === 'Backspace' && this.trick) { this.retry(); return; } if (code === 'KeyH') { this.showHint(); return; } if (code === 'KeyR') { this.rules(); return; } if (code === 'KeyM') { TP.music = !TP.music; return; }
      if (code === 'Escape' && this.histPin) { this.histPin = null; snd('uiBack'); return; } if (code === 'ArrowUp' || code === 'ArrowDown') { TPHist.step(this, code === 'ArrowDown' ? 1 : -1); return; }
      if (code === 'Escape') { if (this.sel || this.foldAsk >= 0) { this.sel = null; this.foldAsk = -1; snd('uiBack'); } else this.leave(); return; }
      if (!this.mine()) return; const n = this.G.hands[0].length;
      if ((code === 'ArrowLeft' || code === 'ArrowRight') && n) { const i = this.sel && this.sel.t === 'hand' ? this.sel.i : code === 'ArrowRight' ? -1 : 0; this.sel = { t: 'hand', i: (i + (code === 'ArrowRight' ? 1 : -1) + n) % n }; this.foldAsk = -1; snd('uiMove'); }
      else if (/^Digit[123]$/.test(code)) { const a = this.actFor(+code.slice(5) - 1); if (a) this.act(0, a); else { this.deny = Proto.t; snd('deny'); } } else if (code === 'KeyS') this.stand();
    },
    rules() { Proto.screens.tpRules.from = 'tpMatch'; Proto.go('tpRules', null, 'cut'); },

    // ---------------------------------------------------------------- drawing it
    drawPot(p) {
      const g = UI.g, L = this.L, G = this.G, P = G.pots[p], x = L.px(p), t = Proto.t, mine = this.mine(), a = total(P, 0), b = total(P, 1), act = this.actFor(p), shut = this.shut(p), hov = !U.Peek && mouseIn(x, L.py, L.pw, L.ph), Q = act && this.after(p), lead = this.lead[p], places = slotsOf(G), rv = this.reveal[p], turn = !P.sealed || P.open || P.folded != null || rv == null ? 0 : clamp((t - rv + 0.5) / 0.4, 0, 1), hid = P.sealed && turn < 1, yo = (1 - back(Proto.age - 0.05, 0.3)) * 60, z = L.z, cw = CW * z, chh = CH * z;
      // whoever is ahead has the light on their side of the felt
      if (P.open && lead != null && lead >= 0) { const w = Q && hov ? Q.win : lead, y0 = w ? L.py : L.m1 - 14, y1 = w ? L.m0 + 14 : L.py + L.ph; if (w >= 0) { const G2 = g.createLinearGradient(0, w ? y0 : y1, 0, w ? y1 : y0); G2.addColorStop(0, w ? 'rgba(224,90,74,0.34)' : 'rgba(255,160,60,0.4)'); G2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G2; g.fillRect(x, y0, L.pw, y1 - y0); } }
      if (act) { g.fillStyle = hov ? 'rgba(255,192,98,0.16)' : 'rgba(255,192,98,0.05)'; g.fillRect(x, L.py, L.pw, L.ph); g.strokeStyle = hov ? HOT[0] : HOT[2]; g.lineWidth = hov ? 2 : 1; g.globalAlpha = hov ? 1 : 0.6 + 0.4 * Math.sin(t * 6); g.strokeRect(x + 0.5, L.py + 0.5, L.pw - 1, L.ph - 1); g.globalAlpha = 1; tap(x, L.py, L.pw, L.ph, 'pot' + p, () => this.act(0, act), { pad: 0 }); }
      if (this.hint && t - this.hintT < 5 && (this.hint.t === 'move' ? this.hint.to : this.hint.p) === p) { g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 7); g.strokeStyle = GOOD; g.lineWidth = 2; g.strokeRect(x - 1, L.py - 1, L.pw + 2, L.ph + 2); g.globalAlpha = 1; }
      // the cards, theirs above and yours below
      const drawn = [];
      for (const pl of [1, 0]) for (let i = 0; i < places; i++) {
        const c = P.sides[pl][i]; if (!c) continue; const nHere = P.sides[pl].length, z = L.zOf(nHere), cw = CW * z, chh = CH * z; const face = hid ? { back: this.backOf(pl), turn, n: pl ? null : c.v } : null, dark = hid && pl === 1; const [cx, cy0] = L.slot(p, pl, i, nHere), age = t - (this.born[c.uid] || -9), hitA = t - (this.struck[c.uid] || -9), shake = hitA > 0.2 && hitA < 0.55 ? Math.sin(hitA * 60) * 3 * (1 - (hitA - 0.2) / 0.35) : 0, F = this.from[c.uid];
        const can = pl === 0 && mine && P.open && !P.sealed && movesLeft(c, G) > 0 && !blocked(G, 0, p) && !(F && age < 0.3), sel = can && this.sel && this.sel.t === 'leaf' && this.sel.p === p && this.sel.i === i, w0 = i < nHere - 1 ? Math.min(cw, L.stepOf(nHere)) : cw, ov = over(cx, cy0, w0, chh), cy = cy0 + (pl ? -yo : yo) - (sel ? 6 : can && ov ? 3 : 0);
        this.pos[c.uid] = [cx, cy0];
        if (U.Drag && U.Drag.c === c) continue;
        // just played: it flies in from where it was, over everything
        if (F && age < 0.3) { const u = ease(age, 0.3); this.late.push(() => card(UI.g, c, F[0] + (cx - F[0]) * u, F[1] + (cy0 - F[1]) * u - Math.sin(u * Math.PI) * 14, Object.assign({ z, lit: true }, face))); continue; }
        if (F && !this.seen['c' + c.uid + ':' + this.born[c.uid]]) { this.seen['c' + c.uid + ':' + this.born[c.uid]] = 1; Sparks.burst(cx + cw / 2, cy0 + chh - 4, 7, pl ? -1 : 1); }
        drawn.push([ov || sel, () => { card(g, c, cx + shake, cy + (F && age > 0.3 && age < 0.42 ? 1.5 : 0), Object.assign({ z, sel, dim: shut && P.folded == null && P.winner !== pl && P.winner !== -1 }, face));
          if (can && !sel) { const q = Math.sin(t * 4) > 0 ? 1 : 0, ax = cx + cw - 8 + q, ay = cy + 9; g.fillStyle = INK; g.beginPath(); g.moveTo(ax - 6, ay - 6); g.lineTo(ax + 6, ay); g.lineTo(ax - 6, ay + 6); g.fill(); g.fillStyle = GOOD; g.beginPath(); g.moveTo(ax - 4.4, ay - 3.8); g.lineTo(ax + 3.6, ay); g.lineTo(ax - 4.4, ay + 3.8); g.fill(); }          // (a small arrow: this one can move)
          if (hitA > 0.2 && hitA < 0.5) { const u = (hitA - 0.2) / 0.3; g.strokeStyle = HOT[0]; g.lineWidth = 2.4 * (1 - u) + 0.4; g.beginPath(); const q0 = clamp(u * 1.8 - 0.8, 0, 1), q1 = clamp(u * 1.8, 0, 1), X = q => cx - 5 + q * (cw + 10), Y = q => cy + chh - 6 - q * (chh - 12); g.moveTo(X(q0), Y(q0)); g.lineTo(X(q1), Y(q1)); g.stroke(); } }]);          // (cut: a white-hot slash across it)
        if (ov && dark) U.TIP = P.folded != null ? 'This card stays face down.' : 'This card stays face down until the end.'; else if (ov) { U.HOVER = c; if (can) U.TIP = `${U.verb()} this ${DEFS[c.id].suit === 'leaf' ? 'Leaf' : 'card'} to move it.`; else if (hid) U.TIP = 'They can\'t see this card. Only its number counts here.'; else if (c.pin) U.TIP = 'This card is frozen. It can\'t move, and its number can\'t go up.'; }
        tap(cx, cy0, w0, chh, 'c' + c.uid, act ? () => this.act(0, act) : can ? () => this.pick({ t: 'leaf', p, i }) : () => { if (Stage.touch && !dark) U.Peek = { c, t: Proto.t, stay: true }; }, { pad: 0, hold: dark ? null : c, drag: can ? this.drag({ t: 'leaf', p, i }, c) : null });
      }
      drawn.sort((q, r) => q[0] - r[0]).forEach(q => q[1]());
      if (!P.open && shut) { this.drawShut(p); return; }
      // the middle: their total, the chips and how it stands, your total and the way out
      const foldable = mine && P.open && P.sides[0].length && !houseIs(G, 'nofold') && !U.Drag && (!this.trick || this.trick.fold), narrow = L.pw < 118, tw = narrow ? 45 : 60, A = Q ? Q.a : a, B = hid ? '?' : Q ? Q.b : b, w = Q ? Q.win : lead, cx0 = x + L.pw / 2;
      const tot = (label, v, was, hot, yy, xx) => { slab(g, xx + 2, yy + 2, tw, 14, 4, SHADE); if (hot) blade(g, xx, yy, tw, 14, 4, 0, steel); else slab(g, xx, yy, tw, 14, 4, SLAB); uiText(label, xx + 7, yy + 10, { color: hot ? HOT[1] : HY.dim }); num(g, v, xx + tw - 4, yy + 2, 1, Q && v > was ? GOOD : Q && v < was ? BAD : hot ? HOT[0] : STILL, { align: 'right' }); };
      tot('THEM', B, b, w === 1, Math.round(L.m0 + 4), Math.round(cx0 - tw / 2 - 2)); const fw = narrow ? 39 : 46, yx = Math.round(foldable ? cx0 - (tw + 4 + fw) / 2 - 1 : cx0 - tw / 2 - 2), yy = Math.round(L.m1 - 18); tot('YOU', A, a, w === 0, yy, yx);
      if (foldable) { const ask = this.foldAsk === p; btn(yx + tw + 4, yy, fw, 14, ask ? 'SURE?' : 'FOLD', { red: ask, id: 'fold' + p, pad: 6, click: () => this.fold(p), tip: `Fold: you get your ${P.sides[0].length} card${s1(P.sides[0].length)} back${houseIs(G, 'forge') ? ' with +1 each' : ''}. They get the ${P.chips} chip${s1(P.chips)}.` }); if (ask) U.TIP = `Fold this pot? You get your ${P.sides[0].length} card${s1(P.sides[0].length)} back${houseIs(G, 'forge') ? ' with +1 each' : ''}. They get the ${P.chips} chip${s1(P.chips)}.`; }
      const pop = 1 - ease(t - this.chipT[p], 0.25), chips = Q ? Q.chips : P.chips, word = hid ? 'SEALED' : w == null ? '' : w === 0 ? 'AHEAD' : w === 1 ? 'BEHIND' : 'TIED', N = bigText(String(chips), 2, CREAM, { outline: INK }), wd = 16 + N.tw + 5 + (narrow ? 32 : 36), sx = Math.round(cx0 - wd / 2), my = Math.round(L.mid);
      const n = Math.min(chips, 6); for (let i = 0; i < n; i++) { const col = [['#f0ece0', '#a8a296'], ['#c45050', '#6e1420'], ['#e0a040', '#8a5a1c']][(i + p) % 3], yy2 = my + 7 - i * 3 - (i === n - 1 ? pop * 6 : 0); g.fillStyle = INK; g.beginPath(); g.ellipse(sx + 6, yy2 + 1, 7.4, 3.4, 0, 0, 7); g.fill(); g.fillStyle = col[1]; g.beginPath(); g.ellipse(sx + 6, yy2 + 0.8, 6.4, 2.6, 0, 0, 7); g.fill(); g.fillStyle = col[0]; g.beginPath(); g.ellipse(sx + 6, yy2 - 0.4, 6.4, 2.5, 0, 0, 7); g.fill(); g.fillStyle = col[1]; g.beginPath(); g.ellipse(sx + 6, yy2 - 0.4, 3.2, 1.2, 0, 0, 7); g.fill(); }
      num(g, chips, sx + 17, my - 10 - pop * 4, 2, Q && chips > P.chips ? GOOD : pop > 0.05 ? HOT[0] : CREAM); uiText('CHIPS', sx + 17 + N.tw + 5, my - 3 + (word ? 0 : 5), { color: '#b8d8c0' }); if (word) uiText(word, sx + 17 + N.tw + 5, my + 8, { color: w === 0 ? GOOD : w === 1 ? '#ffa898' : CREAM });
      const why = this.whyNot(p); if (why) { g.fillStyle = 'rgba(11,8,9,0.55)'; g.fillRect(x, L.py, L.pw, L.ph); slab(g, cx0 - 33, my - 10, 60, 18, 5, INK); num(g, why, cx0, my - 6, 1, BAD, { align: 'center' }); }
    },
    // a pot that is done: whose it was
    drawShut(p) {
      const g = UI.g, L = this.L, P = this.G.pots[p], t = Proto.t, x = L.px(p), cx = x + L.pw / 2, rv = this.reveal[p], ra = rv == null ? 9 : t - rv, my = Math.round(L.mid); if (rv != null && !this.seen[p]) { this.seen[p] = 1; snd(P.winner === 0 ? 'dlChips' : 'dlTable'); snd('cardIn'); Sparks.burst(cx, my, P.winner === 0 ? 22 : 8, P.winner === 1 ? -1 : 1); }
      g.fillStyle = 'rgba(11,8,9,0.42)'; g.fillRect(x, L.py, L.pw, L.ph); const w = P.winner === -1 ? 'SPLIT' : P.winner === 0 ? 'YOURS' : 'THEIRS', T = bigText(w, L.pw > 110 ? 2 : 1, P.winner === 0 ? HOT[0] : P.winner === 1 ? BAD : CREAM, { outline: INK, ow: 2, shear: -0.1 }), y = my - 19 - (1 - back(ra, 0.22, 2.2)) * 40, a = total(P, 0), b = total(P, 1);
      slab(g, x + 3, y + 3, L.pw - 10, 42, 7, SHADE); slab(g, x + 1, y, L.pw - 10, 42, 7, SLAB); g.fillStyle = P.winner === 0 ? HOT[2] : P.winner === 1 ? '#a03a30' : '#5a4640'; g.fillRect(x + 1, Math.round(y) + 40, L.pw - 10, 2); drawT(g, T, cx - T.tw / 2 - 2, y + (L.pw > 110 ? -5 : 5));
      const got = P.took == null ? P.chips : P.took; uiText(P.folded != null ? (P.folded ? 'they folded' : 'you folded') : L.pw > 110 ? `you ${a}, them ${b}: ${got} chip${s1(got)}` : `${a} v ${b}`, cx - 2, y + 34, { color: STILL, align: 'center' });
    },
    // the score: what each side would take home if it ended now
    drawScore(x, y, w, h) {
      const g = UI.g, G = this.G, over1 = G.over, n = over1 ? G.won : this.now, tall = h > 30, bw = w - 4, all = Math.max(1, n[0] + n[1]), won = G.won, big = h > 40; if (!over1 || this.countEnd == null || Proto.t > this.countEnd) this.shown = n; const [a, b] = this.shown || n;
      if (tall) { const n1 = big ? 2 : 1, ty = y + (big ? 15 : 13), ny = y + (big ? 3 : 4); panel(x, y, w, h, { hot: false }); uiText('YOU', x + 12, ty, { color: HOT[1] }); num(g, a, x + 34, ny, n1, a > b ? HOT[0] : STILL); const wd = bigText(String(b), n1, CREAM).tw; uiText('THEM', x + w - 11 - wd, ty, { color: THEM, align: 'right' }); num(g, b, x + w - 5, ny, n1, b > a ? HOT[0] : STILL, { align: 'right' }); }
      else { uiText('YOU', x + 4, y + 9, { color: HOT[1] }); num(g, a, x + 25, y, 1, a > b ? HOT[0] : STILL); uiText('THEM', x + w - 22, y + 9, { color: THEM, align: 'right' }); num(g, b, x + w - 3, y, 1, b > a ? HOT[0] : STILL, { align: 'right' }); }
      const bx = x + (tall ? 9 : 48), by = y + (tall ? h - 16 : 3), bl = tall ? w - 16 : w - 100, wa = Math.round(bl * a / all); g.fillStyle = SHADE; g.fillRect(bx - 1, by - 1, bl + 2, 6); g.fillStyle = THEM; g.fillRect(bx, by, bl, 4); g.fillStyle = YOU; g.fillRect(bx, by, wa, 4); g.fillStyle = 'rgba(255,242,204,0.5)'; g.fillRect(bx, by, bl, 1); g.fillStyle = CREAM; g.fillRect(bx + bl / 2 - 0.5, by - 2, 1, 8);
      uiText(over1 ? 'final chips' : this.sealed ? 'without the sealed pot' : 'chips, if it ended now', x + w / 2 + (tall ? 0 : 0), by + (tall ? 13 : 13), { color: HY.dim, align: 'center' }); if (over(x, y, w, h)) U.TIP = over1 ? 'The chips each of you won.' : `If the ${this.sealed ? 'open ' : ''}pots were counted now, you would have ${a} chip${s1(a)} and they would have ${b}.`;
    },
    // whose turn it is and what to do, in one place
    drawSay() {
      const g = UI.g, L = this.L, G = this.G, t = Proto.t, mine = this.mine(), S = this.sel, dk = t - this.deny < 0.4 ? uiDeny(t - this.deny) : 0, x = L.say.x, w = L.say.w, y = Math.round(L.say.y), h = L.say.h, V = U.verb(), leaf = mine && this.leaf(), T1 = this.theirs1;
      const word = G.over ? 'THE COUNT' : this.trick ? `${this.movesLeft} MOVE${s1(this.movesLeft).toUpperCase()} LEFT` : mine ? 'YOUR TURN' : G.stood[0] ? 'YOU STOOD' : 'THEIR TURN';
      let say = this.leaveAsk > t - 3 ? `If you leave now, you lose this match${this.mode === 'cup' ? ' and you are out of the cup' : ''}. Press QUIT again to leave.` : this.hint !== undefined && t - this.hintT < 5 ? this.hintMsg : U.TIP ? U.TIP : t - this.standAsk < 4 ? (this.sealed ? 'Stand? You get no more turns. The sealed pot is turned over at the end.' : this.now[0] <= this.now[1] ? 'You are not winning yet. Stand anyway? You get no more turns.' : 'Stand? You get no more turns. They can keep playing.')
        : G.over ? 'Now the pots are counted.' : !mine ? (G.stood[0] ? 'They can keep playing.' : !this.hist.length ? 'They play first.' : t - this.mindT > 0.9 ? 'They are thinking.' : 'Wait for them to play.') : S ? (S.t === 'leaf' ? `${V} a pot to move it there.` : `${V} a pot to play it there.`) : G.hands[0].length ? `${this.hist.length || this.trick ? '' : 'You play first. '}${V} a card${leaf ? (houseIs(G, 'feet') ? ', or one on the table' : ', or a Leaf on the table') : ''}.${G.stood[1] ? ' They have stood.' : ''}` : `Move a ${houseIs(G, 'feet') ? 'card' : 'Leaf'}, or stand.`;
      const Tw = bigText(word, 1, mine ? HOT[0] : STILL, { outline: mine ? HOT[4] : COAL[0] }), lw = Tw.tw + 22; slab(g, x + 3, y + 3, w - 6, h, 5, SHADE); slab(g, x, y, w - 6, h, 5, SLAB); if (mine) blade(g, x, y, lw, h, 5, 0, steel); else slab(g, x, y, lw, h, 5, '#2c2022'); drawT(g, Tw, x + 11, y + (h - 10) / 2 - (mine ? 1 : 0));
      if (!mine && !G.over && !G.stood[1]) for (let i = 0; i < 3; i++) { g.fillStyle = Math.floor(t * 5) % 4 === i ? HOT[1] : '#5a4640'; g.fillRect(x + w - 34 + i * 6, y + h / 2 - 1, 3, 3); }
      const Ls = uiWrapLines(say, w - lw - 20, {}).slice(0, h > 20 ? 2 : 1), fits = uiTextW(say) <= w - lw - 14 || (h > 20 && uiWrapLines(say, w - lw - 20, {}).length < 3); if (fits) Ls.forEach((s, i) => uiText(s, x + lw + 9 + dk, y + (Ls.length > 1 ? 10 : h / 2 + 3) + i * 10, { color: CREAM }));
      else { const L2 = uiWrapLines(say, w - 24, {}), yy = y - L2.length * 10 - 8; slab(g, x, yy, w - 6, L2.length * 10 + 7, 4, INK); L2.forEach((s, i) => uiText(s, x + 12 + dk, yy + 11 + i * 10, { color: CREAM })); }          // (a long one opens above the strip)
    },
    // beside the table (or under it, on a tall screen) when no card is being read: what they say, and what has happened
    drawIdle(x, y, w, h) {
      const g = UI.g, t = Proto.t, F = this.foe, tk = this.talk, ta = tk ? t - tk.t : 99, y1 = y + h; let yy = y;
      if (!Stage.wide) { panel(x, y, w, h, { hot: false }); x += 10; w -= 16; yy += 3; }
      if (tk && ta < 6 && !this.G.over && !Stage.wide) { uiText(F.name, x, yy + 9, { color: GOOD }); yy = uiWrap('"' + tk.text + '"', x, yy + 20, w, { color: CREAM }, 10) + 2; }
      else if (this.G.house) { const h = this.G.house; if (Stage.wide) { uiText('HOUSE RULE', x + 2, yy + 9, { color: HOT[2] }); yy += 16; g.fillStyle = HOT[1]; g.fillRect(x, yy + 2, 2, 8 + lines(houseText(h), w - 8) * 10); uiText(houseName(h), x + 6, yy + 9, { color: HOT[0] }); yy = uiWrap(houseText(h), x + 6, yy + 19, w - 8, { color: CREAM }, 10) + 3; } else { uiText(houseName(h), x, yy + 9, { color: HOT[1] }); yy = uiWrap(houseText(h), x, yy + 19, w, { color: CREAM }, 10) - 5; } }
      if (this.trick) { uiText('THE IDEA', x + 2, yy + 9, { color: HOT[2] }); yy = uiWrap(this.trick.teach, x + 2, yy + 21, w - 4, { color: CREAM }, 10) + 3; }
      // (until you have done it once)
      if (!SAVE.seen.past && this.hist.length > 1 && !(tk && ta < 6 && !Stage.wide)) uiWrap(`Every card played goes on the line at the left. ${Stage.touch ? 'Tap' : 'Point at'} one to see what it did.`, x + 2, yy + 11, w - 4, { color: HY.dim }, 10);
      const body = Stage.wide && (F.id === 'dealer' || F === BOSS) && h > 200;
      if (body) U.dealer(x + w - 74, y1 - 98 + (Math.sin(t * 2.2) > 0.3 ? 1 : 0), 2);
    },
    draw() {
      const g = UI.g, G = this.G, F = this.foe, t = Proto.t; if (!G) return; const L = this.L = U.layout(slotsOf(G)), mine = this.mine(), ended = this.ended(); U.TIP = null; U.HOVER = null; this.late = [];
      if (this.sel && !mine) this.sel = null; backdrop(-1, '', Proto.age, 60, { foot: false });
      // who you are playing, and how many cards they hold (never which)
      const T = bigText(F.name, 1, CREAM, { outline: INK }), nx = L.wide ? L.past.x - 4 : 0; blade(g, nx - 6, 4, T.tw + 26, 17, 6, 6, steel); drawT(g, T, nx + 8, 6); let hx = nx + T.tw + 28; const room = (L.wide ? 90 : W - hx - 8), st = Math.min(15, (room - 14) / Math.max(1, G.hands[1].length - 1));
      G.hands[1].forEach((c, i) => { const x = hx + i * st; this.pos[c.uid] = [x - 12, -20]; g.fillStyle = SHADE; g.fillRect(x + 1.5, 4.5, 14, 18.6); g.save(); g.translate(x, 3); g.scale(14 / 18, 14 / 18); CardFace.put(g, CardFace.back(18, 24, this.backOf(1)), 0, 0); g.restore(); }); if (over(hx, 3, G.hands[1].length * st + 6, 19)) U.TIP = `They have ${G.hands[1].length} card${s1(G.hands[1].length)} left.`; hx += Math.max(0, G.hands[1].length - 1) * st + (G.hands[1].length ? 20 : 0);
      if (G.stood[1] && !G.over) { uiText('STOOD', hx, 16, { color: HOT[2] }); hx += 40; }
      // (the rule of the house stands beside their cards, out of the way of what they say)
      if (L.wide && G.house && !(this.talk && t - this.talk.t < 6 && !G.over)) { const s = houseName(G.house), wd = uiTextW(s) + 20; slab(g, hx + 5, 7, wd, 13, 4, SHADE); slab(g, hx + 4, 5, wd, 13, 4, '#3a1c10'); g.fillStyle = HOT[2]; g.fillRect(Math.round(hx + 8), 7, 2, 9); uiText(s, hx + 15, 14, { color: HOT[1] }); if (over(hx + 4, 5, wd, 13)) U.TIP = houseText(G.house); }
      if (L.wide) { const tk = this.talk, ta = tk ? t - tk.t : 99; if (ta < 6 && !G.over) { const wd = L.tx + L.tw - hx - 6, Ls = uiWrapLines('"' + tk.text + '"', wd - 20, {}); if (Ls.length < 3) { const xo = (1 - back(ta, 0.25)) * 30, bw = Math.max(...Ls.map(s => uiTextW(s))) + 18; slab(g, hx + xo, 2, bw, 22, 5, '#1d2a22'); g.fillStyle = GOOD; g.fillRect(Math.round(hx + xo), 22, bw, 1); Ls.forEach((s, i) => uiText(s, hx + xo + 10, (Ls.length > 1 ? 11 : 16) + i * 9, { color: CREAM })); } } this.drawScore(L.side.x, L.side.y, L.side.w, H > 400 ? 44 : 33); }
      else this.drawScore(4, 25, W - 8, 18);
      // the table, the hand, the strip between them
      { const yo = (1 - back(Proto.age - 0.05, 0.3)) * 60; g.fillStyle = 'rgba(5,4,10,0.6)'; g.fillRect(L.tx + 4, L.ty + 5 + yo, L.tw, L.th); g.drawImage(U.tableArt(L), L.tx, U.snap(L.ty + yo), L.tw, L.th); }
      for (let p = 0; p < 3; p++) this.drawPot(p);
      const hand = G.hands[0], cw = CW * L.hz, step = Math.min(cw + 4, (L.hw - cw) / Math.max(1, hand.length - 1)), x0 = L.hx + (L.hw - step * (hand.length - 1) - cw) / 2;
      hand.forEach((c, i) => { const x = x0 + i * step, w = i === hand.length - 1 ? cw : Math.min(cw, step), sel = this.sel && this.sel.t === 'hand' && this.sel.i === i, ov = over(x, L.hy - 4, w, H - L.hy + 4 - (L.wide ? 0 : 32)), up = sel ? 5 : ov && mine ? 3 : 0, y = L.hy - up + (1 - back(Proto.age - 0.25 - i * 0.04, 0.3)) * 90; this.pos[c.uid] = [x, L.hy]; if (U.Drag && U.Drag.c === c) return;
        const tu = this.introT != null ? 0 : clamp((t - this.dealT - 0.12 - i * 0.07) / 0.3, 0, 1), f = () => card(g, c, x, y, Object.assign({ z: L.hz, sel, dim: !mine && !G.over && tu >= 1 }, tu < 1 ? { back: this.backOf(0), turn: tu } : null)); if (sel) this.late.push(f); else f(); if (ov) U.HOVER = c; tap(x, L.hy - 6, w, CH * L.hz + 10, 'h' + c.uid, () => (mine ? this.pick({ t: 'hand', i }) : Stage.touch && (U.Peek = { c, t, stay: true })), { pad: 0, hold: c, drag: mine ? this.drag({ t: 'hand', i }, c) : null }); });
      if (!hand.length && !G.over) uiText('You have no cards left.', L.hx + L.hw / 2, L.hy + 24, { color: HY.dim, align: 'center' });
      // the buttons
      const ask = t - this.standAsk < 4, B = [['stand', ask ? 'SURE?' : 'STAND', { off: !mine, hot: mine && (ask || (!this.sel && this.now[0] > this.now[1])), red: ask, click: () => this.stand(), tip: ask ? null : 'Stand: you get no more turns. They can keep playing.' }], ['hint', 'HINT', { off: !mine, click: () => this.showHint(), tip: this.trick ? 'Shows the next right move.' : 'Shows you a good move.' }],
        this.trick ? ['retry', 'RETRY', { click: () => this.retry(), tip: 'Start this trick again.' }] : ['rules', 'RULES', { click: () => this.rules(), tip: 'How to play.' }], ['quit', 'QUIT', { click: () => this.leave(), tip: 'Leave this table.', red: t - this.leaveAsk < 3 }]]; for (const b of B) b[2].id = b[0];
      if (L.wide) { const s = L.side, y = H - 47, w3 = s.w / 3; btn(s.x, y, s.w, 23, B[0][1], B[0][2]); B.slice(1).forEach((b, i) => btn(s.x + i * w3, y + 27, w3 - 1, 17, b[1], Object.assign(b[2], { small: true }))); } else { const w = (W - 8 - 92) / 3; btn(4, L.btnY, 88, 28, B[0][1], B[0][2]); B.slice(1).forEach((b, i) => btn(96 + i * w, L.btnY, w - 2, 28, b[1], b[2])); }
      // what has happened, down the left: the move pointed at is shown large over the table, and its card is read beside it
      const at = TPHist.line(this), past = ended || U.Peek || U.Drag || this.introT != null ? null : at; if (past) { if (past.c && !past.dark) U.HOVER = { id: past.c.id, v: past.c.v1, uid: past.c.uid }; if (!SAVE.seen.past && t - this.histAt > 0.4) { SAVE.seen.past = 1; keep(); } }
      // the card being read: the one pointed at, the one chosen, or for a moment the one they have just played
      const S = this.sel, T1 = this.theirs1, sc = S && (S.t === 'hand' ? hand[S.i] : G.pots[S.p].sides[0][S.i]), just = T1 && T1.c && t - T1.t > 0.25 && t - T1.t < 4 ? T1.c : null, c = ended || U.Peek ? null : U.HOVER || (U.Drag && U.Drag.c) || sc || just;
      if (L.wide) { const s = L.side, y0 = s.y + (H > 400 ? 47 : 36), y1 = H - 50; if (c) { const jl = c === just, h0 = jl && (!DEFS[c.id].sig || H < 330) ? 11 : 0; U.reading(c, s.x + (s.w - BW) / 2 + 3, y0 + h0, y1); if (jl) { slab(g, s.x + 2, y0 - 3, s.w - 8, 13, 4, INK); uiText('THEY PLAYED', s.x + s.w / 2, y0 + 7, { color: GOOD, align: 'center' }); }} else { U.unread(); this.drawIdle(s.x + 2, y0 + 2, s.w - 4, y1 - y0 - 2); } }
      else if (c) U.readout(c, L.rx, L.ry, L.rw, L.rh, { say: c === just ? 'THEY PLAYED THIS' : '' }); else this.drawIdle(L.rx, L.ry, L.rw, L.rh);
      this.drawSay();
      for (const f of this.late) f();
      if (U.Drag) { const z = L.hz; card(g, U.Drag.c, Mouse.x - cw / 2, Mouse.y - CH * z / 2 - (Stage.touch ? 18 : 0), { z, sel: true }); }
      this.pops = this.pops.filter(q => t - q.t0 < 0.9); for (const q of this.pops) { const u = t - q.t0; if (u < 0) continue; g.globalAlpha = clamp((0.9 - u) / 0.25, 0, 1); txt(g, q.s, q.x, q.y - Math.round(back(u, 0.18, 2.4) * 10 + u * 12), 2, q.col, { outline: INK, align: 'center' }); g.globalAlpha = 1; }
      if (past) TPHist.draw(this, past); if (this.introT != null) { this.drawIntro(); return; }
      if (!ended && !U.Peek && !Proto.trans && !past) this.drawNote();
      if (ended) this.drawEnd();
    },
    // whose back a card has: theirs, or yours
    backOf(pl) { return pl ? (this.foe === BOSS ? 2 : 1) : SAVE.back || 1; },
    // the rule of the house, before the first card
    drawIntro() {
      const g = UI.g, h = this.G.house, age = Proto.t - this.introT, wide = Stage.wide, k = back(age, 0.28), met = this.foe.mind && this.mindOf().met; g.fillStyle = `rgba(11,8,9,${0.78 * ease(age, 0.2)})`; g.fillRect(0, 0, W, H); tap(0, 0, W, H, 'veil', () => this.closeIntro(), { pad: 0 }); if (age < 0) return;
      const n = wide ? 3 : 2, name = houseName(h), T0 = bigText(name, n, CREAM, { ow: 2 }), nn = T0.tw > W - 28 ? n - 1 : n, bw = Math.min(W - 24, wide ? 420 : 400), text = houseText(h), note = met ? `${U.proper(this.foe.name).replace(/^the/, 'The')} remembers the cards you played last time.` : '', tl = lines(text, bw - 40), nl = note ? lines(note, bw - 40) : 0, hh = 34 + nn * 11 + tl * 11 + (nl ? nl * 10 + 6 : 0) + 38, y = Math.round((H - hh) / 2 - (wide ? 6 : 20)), x = Math.round((W - bw) / 2 - (1 - k) * W * 0.6);
      // a broad blade across the whole table, as when a fight begins
      slab(g, -20, y + 6, W + 40, hh, 0, 'rgba(5,4,10,0.7)'); g.fillStyle = '#171012'; g.fillRect(0, y, W, hh); g.fillStyle = HOT[3]; g.fillRect(0, y, Math.round(W * ease(age, 0.35)), 2); g.fillStyle = HOT[1]; g.fillRect(Math.round(W * (1 - ease(age - 0.05, 0.35))), y + hh - 2, W, 2);
      const m = h.suit; if (m) { const S = SUIT[m], z = wide ? 7 : 4; g.globalAlpha = wide ? 0.34 : 0.6; U.mark(m, W - 8 * z - (wide ? 60 : 12), wide ? y + (hh - 8 * z) / 2 : y + 9, z, S.col); g.globalAlpha = 1; }
      uiText(h.choice ? "DEALER'S CHOICE. THIS GAME HE PICKS:" : 'HOUSE RULE AT ' + this.foe.name + "'S TABLE", x + 20, y + 18, { color: HOT[2] }); popWord(g, name, x + 18, y + 25, nn, age - 0.08, HOT[0], null, { outline: HOT[4], ow: 2 });
      let yy = y + 36 + nn * 11; yy = uiWrap(text, x + 20, yy + 6, bw - 40, { color: CREAM }, 11); if (note) yy = uiWrap(note, x + 20, yy + 5, bw - 40, { color: HY.dim }, 10);
      uiText('The same for both of you.', x + 20, y + hh - 15, { color: HY.dim }); U.btn(x + bw - 112, y + hh - 31, 96, 22, 'DEAL', { id: 'deal', hot: true, click: () => this.closeIntro() });
    },
    // the first games' notes: one at a time, each once
    drawNote() {
      if (this.trick || SAVE.games > 3 || this.G.over) return; const g = UI.g, L = this.L, t = Proto.t; if (Proto.age < 0.8) return; let N = NOTES.find(n => n.id === this.noteId);
      if (N && !N.when(this)) { if (N.id !== 'hand' || this.sel) SAVE.seen[N.id] = 1; keep(); this.noteId = N = null; } if (!N) { N = NOTES.find(n => !SAVE.seen[n.id] && n.when(this)); if (!N) return; if (NOTES.indexOf(N) > 1 && t - (this.noteEnd || -9) < 1) return; this.noteId = N.id; this.noteT = t; }
      const [ax, ay, dir] = N.at(this, L), s = N.text(this), w = Math.min(176, W - 20), n = lines(s, w - 18), h = n * 10 + 12, k = back(t - this.noteT, 0.25), bob = Math.sin(t * 5) * 1.5; let x = dir === 'right' ? ax - w - 12 : clamp(ax - w / 2, 6, W - w - 6), y = dir === 'right' ? ay - h / 2 : ay - h - 9; y = Math.round(y + bob - (1 - k) * 10); x = Math.round(x); if (dir === 'down' && y < 2) y = 2;
      g.fillStyle = 'rgba(5,4,10,0.55)'; g.fillRect(x + 3, y + 4, w, h); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = HOT[0]; g.fillRect(x, y, w, h); g.fillStyle = HOT[2]; g.fillRect(x, y + h - 2, w, 2); g.fillStyle = HOT[2]; g.beginPath(); if (dir === 'right') { g.moveTo(x + w, y + h / 2 - 5); g.lineTo(x + w + 7, y + h / 2); g.lineTo(x + w, y + h / 2 + 5); } else { g.moveTo(ax - 6, y + h); g.lineTo(ax, y + h + 7); g.lineTo(ax + 6, y + h); } g.fill();
      uiWrapLines(s, w - 18, {}).forEach((q, i) => barDark(q, x + 9, y + 13 + i * 10)); if (!this.sel) tap(x, y, w, h, 'note', () => { SAVE.seen[N.id] = 1; keep(); this.noteId = null; this.noteEnd = Proto.t; }, { pad: 0 });          // (with a card chosen it lets the click through, to the pot under it)
    },
    drawEnd() {
      const g = UI.g, G = this.G, F = this.foe, age = Proto.t - this.endT, k = back(age, 0.3), res = this.res, wide = Stage.wide, w = Math.min(this.trick || (this.prize && wide) ? 450 : 330, W - (wide ? 40 : 10)); g.fillStyle = `rgba(11,8,9,${0.8 * ease(age, 0.2)})`; g.fillRect(0, 0, W, H); tap(0, 0, W, H, 'veil', () => {}, { pad: 0 });
      const T = this.trick, D = this.prize && DEFS[this.prize], iw = w - 40, colW = D && wide ? iw - 176 : iw, body = T ? (res === 'win' ? T.why : T.teach + ' Press HINT while you play to see the next right move.') : '', rows = T ? [] : G.pots.map((P, p) => [`${cap(POTNAME[p])} pot`, P.winner === -1 ? 'split' : P.winner === 0 ? 'yours' : 'theirs', `${P.took == null ? P.chips : P.took}${P.winner === -1 ? ' each' : ''}`, P.winner, P.folded != null ? 'folded' : `${total(P, 0)} v ${total(P, 1)}`]);
      if (!T && RULES.standFirst && G.firstStand != null) rows.push(['First to stand', G.firstStand === 0 ? 'yours' : 'theirs', RULES.standFirst, G.firstStand, '']);
      const line = this.endLine ? lines(`"${this.endLine}"`, iw) * 10 + 4 : 0, left = T ? lines(body, colW) * 10 + 30 : 48 + rows.length * 12 + (this.raised ? 14 : 0) + (this.opened ? 14 : 0), prize = D ? 78 + (this.wonBack ? 64 : 0) : 0, h = 34 + line + (D && !wide ? left + prize + 6 : Math.max(left, prize)) + 48, x = Math.round((W - w) / 2 - (1 - k) * 500), y = Math.round(Math.max(4, (H - h) / 2)); slab(g, x + 6, y + 6, w - 10, h, 10, SHADE); slab(g, x, y, w - 10, h, 10, SLAB); blade(g, x, y + h - 4, w - 10, 4, 0, 0, j => [HOT[3], HOT[2], HOT[1], HOT[0]][j]);
      const word = T ? (res === 'win' ? 'SOLVED' : 'NOT THIS TIME') : res === 'win' ? 'YOU WIN' : res === 'lose' ? 'YOU LOSE' : 'A TIE'; popWord(g, word, x + 20, y + 8, 2, age - 0.1, res === 'lose' ? BAD : HOT[0], null, { outline: HOT[4] }); let yy = y + 36; if (this.endLine) { uiWrap(`"${this.endLine}"`, x + 20, yy + 8, iw, { color: GOOD }, 10); yy += line; }
      if (T) { uiText(res === 'win' ? 'WHY IT WORKS' : 'THE IDEA', x + 20, yy + 12, { color: HOT[1] }); const e = uiWrap(body, x + 20, yy + 25, colW, { color: CREAM }, 10); if (res === 'win') uiText(`${TRICKS.filter(z => SAVE.tricks[z.name]).length} of ${TRICKS.length} tricks solved`, x + 20, e + 3, { color: HY.dim }); }
      else { uiText('YOU', x + 20, yy + 10, { color: HOT[1] }); num(g, G.won[0], x + 20, yy + 14, 3, res === 'win' ? HOT[0] : STILL, { ow: 2 }); uiText('THEM', x + 90, yy + 10, { color: THEM }); num(g, G.won[1], x + 90, yy + 14, 3, res === 'lose' ? HOT[0] : STILL, { ow: 2 });
        rows.forEach(([a, b, c, wn, d], i) => { const ry = yy + 60 + i * 12, col = wn === 0 ? CREAM : HY.dim; uiText(a, x + 20, ry, { color: col }); uiText(d, x + 98, ry, { color: HY.dim }); uiText(b, x + 142, ry, { color: wn === 0 ? HOT[1] : wn === 1 ? THEM : CREAM }); uiText(c, x + 200, ry, { color: col, align: 'right' }); }); if (this.raised) uiText(`Your deck can cost more now: up to ${TP.parts.deckMax()}.`, x + 20, yy + 63 + rows.length * 12, { color: HOT[1] }); if (this.opened) uiText('The Dealer wants to play you again, for real.', x + 20, yy + 63 + rows.length * 12 + (this.raised ? 14 : 0), { color: HOT[0] }); }
      if (D && age > 0.4) { const cx = wide ? x + 20 + colW + 14 : x + 20, cy = (wide ? yy + 8 : yy + left + 6) - (1 - back(age - 0.4, 0.3)) * 40; card(g, { id: this.prize }, cx, cy, { lit: true }); tap(cx, cy, CW, CH, 'prize', () => { U.Peek = { c: { id: this.prize }, t: Proto.t, stay: true }; }); uiText('YOU WON A CARD', cx + 54, cy + 9, { color: HOT[1] }); uiWrap(`${D.name}. ${textOf(D)}`, cx + 54, cy + 21, wide ? 112 : iw - 58, { color: CREAM }, 10); if (this.wonBack) { card(g, { id: this.prize }, cx, cy + 66, { back: 2 }); uiText('AND HIS CARD BACK', cx + 54, cy + 75, { color: HOT[1] }); uiWrap('Your cards have it from now on.', cx + 54, cy + 87, wide ? 112 : iw - 58, { color: CREAM }, 10); } }
      const by = y + h - 36, two = (a, fa, b, fb) => { const bw = Math.min(150, (w - 44) * 0.58), b2 = Math.min(110, (w - 44) * 0.4); btn(x + 16, by, bw, 26, a, { hot: !over(x + 22 + bw, by, b2, 26), click: fa, id: 'again' }); if (b) btn(x + 22 + bw, by, b2, 26, b, { click: fb, id: 'endback' }); };
      if (T) { const nx = res === 'win' && this.ti + 1 < TRICKS.length; two(nx ? 'NEXT TRICK' : res === 'win' ? 'PLAY AGAIN' : 'TRY AGAIN', () => (nx ? this.startTrick(this.ti + 1) : this.retry()), 'BACK', () => this.quit()); } else if (this.mode) two('GO ON', () => this.quit()); else two('PLAY AGAIN', () => this.start(this.fi), 'BACK', () => this.quit());
    },
  };
  const barDark = (s, x, y) => U.barText(s, x, y, '#3a120a');
  return M;
})();
