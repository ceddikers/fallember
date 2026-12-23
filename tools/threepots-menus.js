'use strict';
// THREE POTS, everything round the match (2026-12-22): the title, the town, the tricks, the cup, the long night, your deck, the rules, and starting it all.
(() => {
  const U = TPUI, { SUIT, DECK_N, DECK_PTS, SLOTS, NIGHT_LOSS, NIGHT_PAY, nightOffer, textOf, costOf, shuffle, keep, deckPts, deckMax, PTS_STEP, deckOk, duel, unowned, prizeFrom, suitsOf, knackOf, houseIs, slotsOf, houseName, houseText, foeAt, bossOpen } = TP.parts, { PLANS, goes, build } = TPPlans, { DEFS, FOES, BOSS, TRICKS, save: SAVE } = TP;
  const { Stage, tap, over, btn, panel, head, foot, menu, upDown, card, bigCard, note, noteH, reading, readout, num, mark, lines, nameOf, verb, list, GOOD, BAD, SHADE, SLAB, STILL, CW, CH, BW, BH } = U, G0 = () => UI.g;
  const s1 = n => (n === 1 ? '' : 's'), KEY = code => () => Proto.key(code), FULL = Object.keys(DEFS).filter(id => !DEFS[id].from);
  const start = () => { U.TIP = null; U.HOVER = null; };

  // ---------------------------------------------------------------- the title
  const Title = {
    sel: 0, selT: -9, deny: -9, fan: null,
    ROWS() { const won = FOES.filter(f => SAVE.won[f.id]).length, first = !SAVE.games, open = !!SAVE.won.dealer, L = 'Beat the Dealer first.'; return [
      { id: 'tpTown', k: 'PLAY', say: first ? 'Start here. The Dealer will show you how.' : bossOpen() && !SAVE.won.boss ? 'The Dealer wants to play you again, for real.' : 'Play the people in town and win their cards.', tag: first || (bossOpen() && !SAVE.won.boss) ? 'NEW' : SAVE.won.boss ? `${won + 1}/${FOES.length + 1}` : `${won}/${FOES.length}`, hot: first || (bossOpen() && !SAVE.won.boss) },
      { id: 'tpCup', k: 'THE EMBER CUP', say: open ? 'Win three games in a row. No house rules.' : L, dim: !open, tag: SAVE.cups ? 'WON ' + SAVE.cups : '' },
      { id: 'tpNight', k: 'THE LONG NIGHT', say: open ? 'Build a new deck, then play at every table.' : L, dim: !open, tag: SAVE.night && !SAVE.night.done ? 'GOING' : SAVE.best ? 'BEST ' + SAVE.best : '' },
      { id: 'tpTricks', k: 'TABLE TRICKS', say: 'Short puzzles that teach the game.', tag: `${TRICKS.filter(z => SAVE.tricks[z.name]).length}/${TRICKS.length}` },
      { id: 'tpDeck', k: 'YOUR DECK', say: `Choose ${DECK_N} cards, or let the game build a deck.`, tag: `${SAVE.coll.length}/${FULL.length}` },
      { id: 'tpRules', k: 'HOW TO PLAY', say: 'The rules on one page.' }]; },
    enter() { this.selT = Proto.t; if (!this.fan) { const own = SAVE.coll.filter(id => DEFS[id].sig); this.fan = shuffle(own.length > 2 ? own : ['b1', 's4', 'l4', 'c3', 'b2', 'c4']).slice(0, 3); } CardFace.fetch(this.fan); CardFace.fetch(SAVE.deck); },
    go(i) { const r = this.ROWS()[i]; if (r.dim) { this.deny = Proto.t; snd('deny'); return; } if (r.id === 'tpRules') Proto.screens.tpRules.from = 'tpTitle'; snd('ok'); Proto.go(r.id, null, 'cut'); },
    key(code) { if (code === 'KeyM') TP.music = !TP.music; else if (!upDown(this, 6, code) && (code === 'Enter' || code === 'Space')) this.go(this.sel); },
    draw() {
      start(); const g = G0(), wide = Stage.wide, t = Proto.t; backdrop(1, 'THREE POTS', Proto.age, 190, { wordN: 7 });
      // three of your cards, fanned out, breathing a little
      const lw = wide ? Math.min(330, Math.round(W * 0.52)) : W - 14, k = back(Proto.age - 0.1, 0.45), room = W - lw - 30, under = 40 + 6 * 58, tall = !wide && H - 34 - under > 90;
      if ((wide && room > 150) || tall) { const cx = wide ? lw + 26 + room / 2 - BW / 2 : (W - BW) / 2, cy = wide ? Math.max(26, H / 2 - BH / 2 - 4) : under + Math.max(16, (H - 34 - under - BH) / 2), dx = wide ? Math.min(56, (room - BW - 56) / 2) : Math.min(90, (W - BW) / 2 - 2);
        this.fan.forEach((id, i) => { const a = (i - 1) * 0.17 * k + Math.sin(t * 0.6 + i) * 0.008; bigCard({ id }, cx + (i - 1) * dx * k, cy + Math.abs(i - 1) * 12 + (1 - k) * 200 + Math.sin(t * 0.9 + i * 2) * 2, { still: true, rot: a }); }); }
      const y0 = head('THREE POTS'), y1 = foot(wide ? 'Three pots of chips. Win more than they do.' : '', [{ k: TP.music ? 'MUSIC: ON' : 'MUSIC: OFF', id: 'music', click: KEY('KeyM') }]);
      menu(this.ROWS(), 8, y0 + 4, lw, y1 - y0 - 10, this, i => this.go(i));
    },
  };

  // ---------------------------------------------------------------- the town: who to play
  const Town = {
    sel: 0, selT: -9, town: 1,
    // (the Dealer's second game is not on the list until it is open)
    all() { return bossOpen() ? FOES.concat(BOSS) : FOES; },
    enter() { this.selT = Proto.t; const L = this.all(), i = L.findIndex(f => !SAVE.won[f.id] && !(f.need && !SAVE.won[f.need])); if (i >= 0) this.sel = i; this.sel = Math.min(this.sel, L.length - 1); CardFace.fetch(L.map(f => f.prize)); },
    go(i) { const F = foeAt(i); if (F.need && !SAVE.won[F.need]) { snd('deny'); return; } if (!deckOk()) { Proto.go('tpDeck', null, 'cut'); return; } Proto.go('tpMatch', { foe: i }, 'flash'); },
    key(code) { if (code === 'KeyB' && !bossOpen()) { for (const f of FOES) SAVE.won[f.id] = SAVE.won[f.id] || 1; keep(); snd('ok'); this.enter(); return; }          // (for trying the Dealer's second game: everyone in town beaten at once)
      if (code === 'Escape') Proto.go('tpTitle', null, 'wipe'); else if (!upDown(this, this.all().length, code) && (code === 'Enter' || code === 'Space')) this.go(this.sel); },
    draw() {
      start(); const wide = Stage.wide; backdrop(1, 'THE TOWN', Proto.age, 230, { wordN: 7 }); const y0 = head('PLAY'), F = foeAt(this.sel), locked = f => !!(f.need && !SAVE.won[f.need]), side = wide ? BW + 34 : 0;
      const rule = f => (f.house && !(f.easy && !SAVE.won[f.id]) ? { id: f.house } : null), hr = !locked(F) && rule(F);
      const y1 = foot(hr && wide ? `House rule: ${houseText(hr)}` : wide ? `The first time you beat someone, you win their card, and your deck can cost ${PTS_STEP} more.` : (F === BOSS ? 'First win: you get his card, and the back of his cards.' : `First win: you get their card, and your deck can cost ${PTS_STEP} more.`), [{ k: 'BACK', click: KEY('Escape') }]);
      if (wide) { const x = W - BW - 16, own = SAVE.coll.includes(F.prize); reading({ id: F.prize }, x, H < 330 ? 14 : 20, y1); uiText(own ? 'YOU HAVE THIS CARD' : 'WIN THIS CARD', x + BW / 2, 12, { color: own ? HY.dim : HOT[1], align: 'center' }); }
      menu(this.all().map(f => ({ k: f.row || f.name, say: locked(f) ? `Beat ${U.proper(FOES.find(q => q.id === f.need).name)} first.` : f.trait, dim: locked(f), card: f.prize, rule: rule(f) ? houseName(rule(f)) : '', tag: SAVE.won[f.id] ? 'WON ' + SAVE.won[f.id] : f === BOSS ? 'NEW' : '', hot: f === BOSS })), 8, y0 + 4, W - side - 14, y1 - y0 - 10, this, i => this.go(i));
    },
  };

  // ---------------------------------------------------------------- the tricks
  const Tricks = {
    sel: 0, selT: -9, enter() { this.selT = Proto.t; const i = TRICKS.findIndex(z => !SAVE.tricks[z.name]); if (i >= 0) this.sel = i; }, go(i) { Proto.go('tpMatch', { trick: i }, 'flash'); },
    key(code) { if (code === 'Escape') Proto.go('tpTitle', null, 'wipe'); else if (!upDown(this, TRICKS.length, code) && (code === 'Enter' || code === 'Space')) this.go(this.sel); },
    draw() {
      start(); const g = G0(), wide = Stage.wide; backdrop(1, 'TRICKS', Proto.age, 220, { wordN: 7 }); const y0 = head('TABLE TRICKS'), n = TRICKS.filter(q => SAVE.tricks[q.name]).length, side = wide ? 178 : 0, z = TRICKS[this.sel];
      const y1 = foot(n === TRICKS.length ? 'You solved them all.' : `${n} of ${TRICKS.length} solved. Solve them all to win a card.`, [{ k: 'BACK', click: KEY('Escape') }]);
      if (wide) { const x = W - side - 2, h = 128; panel(x, y0 + 6, side - 10, h); uiText('YOUR CARDS', x + 14, y0 + 22, { color: HOT[2] }); z.hand.forEach((id, i) => card(g, { id }, x + 12 + i * 50, y0 + 32)); uiText(`${z.moves} move${s1(z.moves)} to win.`, x + 14, y0 + 104, { color: CREAM }); if (z.fold) uiText('You can fold in this one.', x + 14, y0 + 116, { color: HY.dim }); }
      menu(TRICKS.map((q, i) => ({ k: `${i + 1}  ${q.name}`, say: q.teach, tag: SAVE.tricks[q.name] ? 'SOLVED' : `${q.moves} MOVE${q.moves > 1 ? 'S' : ''}` })), 8, y0 + 4, W - side - 16, y1 - y0 - 10, this, i => this.go(i));
    },
  };

  // ---------------------------------------------------------------- the long night: the draft, then the seven tables
  const Night = {
    pick: 1, flip: -9, gotT: -9, seen: false,
    fresh() { SAVE.night = { picks: [], offer: nightOffer(), wins: 0, losses: 0, done: false, paid: [] }; this.pick = 1; keep(); },
    enter(a) { const known = L => L.every(id => DEFS[id]); if (!SAVE.night || (SAVE.night.done && !(a && a.res)) || !known(SAVE.night.picks) || !known(SAVE.night.offer)) this.fresh(); else if (a && a.res) this.report(a.res); CardFace.fetch(SAVE.night.offer); },
    drafting() { return SAVE.night.picks.length < DECK_N; },
    take(i) { const N = SAVE.night; if (!this.drafting() || !N.offer[i]) return; N.picks.push(N.offer[i]);          // (late on, when points are short, an offer can be two cards)
      this.flip = Proto.t; snd('dlLay'); N.offer = this.drafting() ? nightOffer(N.picks) : []; this.pick = Math.max(0, Math.min(this.pick, N.offer.length - 1)); CardFace.fetch(N.offer); keep(); },
    report(res) { const N = SAVE.night; if (res === 'win') N.wins++; else if (res === 'lose') N.losses++;          // (a tied table is played again)
      if (N.wins >= FOES.length || N.losses >= NIGHT_LOSS) { N.done = true; SAVE.nights = (SAVE.nights || 0) + 1; SAVE.best = Math.max(SAVE.best || 0, N.wins); const L = unowned(); for (let k = 0; k < NIGHT_PAY[N.wins] && L.length; k++) { const id = prizeFrom(L); L.splice(L.indexOf(id), 1); SAVE.coll.push(id); N.paid.push(id); } this.gotT = Proto.t; } keep(); },
    next() { const N = SAVE.night; if (N.done) { this.fresh(); snd('ok'); } else Proto.go('tpMatch', { foe: N.wins, night: true }, 'flash'); },
    key(code) { if (code === 'Escape') { Proto.go('tpTitle', null, 'wipe'); return; } const go = code === 'Enter' || code === 'Space'; if (this.drafting()) { if (/^Arrow/.test(code)) { const n = Math.max(1, SAVE.night.offer.length); this.pick = (this.pick + (code === 'ArrowLeft' || code === 'ArrowUp' ? n - 1 : 1)) % n; snd('uiMove'); } else if (go) this.take(this.pick); } else if (go) this.next(); },
    // the deck so far, in one row
    deck(y) { const g = G0(), N = SAVE.night, t = Proto.t, st = Math.min(48, (W - 20 - CW) / (DECK_N - 1)), x0 = (W - st * (DECK_N - 1) - CW) / 2; for (let j = 0; j < DECK_N; j++) { const i = (j + N.picks.length) % DECK_N, id = N.picks[i], x = x0 + i * st; if (!id) { g.fillStyle = 'rgba(32,24,25,0.9)'; g.fillRect(x, y, st - 3, CH); g.fillStyle = '#0f0b0c'; g.fillRect(x + 1, y + 1, st - 5, CH - 2); continue; } const k = i === N.picks.length - 1 ? back(t - this.flip, 0.25) : 1; card(g, { id }, x, y - (1 - k) * 40, { cost: 1 }); if (over(x, y, st, CH)) U.HOVER = { id }; tap(x, y, i < N.picks.length - 1 ? st : CW, CH, 'nd' + i, () => { U.Peek = { c: { id }, t, stay: true }; }, { pad: 0, hold: { id } }); } },
    draw() {
      start(); const g = G0(), N = SAVE.night, t = Proto.t, wide = Stage.wide; backdrop(1, 'THE NIGHT', Proto.age, 280, { wordN: 7 }); const y0 = head('THE LONG NIGHT', { n: 2 });
      if (this.drafting()) {
        const y1 = foot(N.offer.length < 3 ? `Only ${N.offer.length} card${s1(N.offer.length)} still fit${N.offer.length > 1 ? '' : 's'} your points. ${verb()} the one you want.` : `${verb()} the card you want. You need ${DECK_N}.`, [{ k: 'LATER', id: 'later', click: KEY('Escape') }]), dy = y1 - CH - 8, left = DECK_PTS - N.picks.reduce((n, id) => n + costOf(id), 0), say = `PICK ${N.picks.length + 1} OF ${DECK_N}`;
        const cost = `${left} points left for ${DECK_N - N.picks.length} card${s1(DECK_N - N.picks.length)}`; this.deck(dy);
        if (wide && dy - y0 < BH + 38) { uiText(say, W - 14, 13, { color: HOT[1], align: 'right' }); uiText(cost, W - 14, 25, { color: CREAM, align: 'right' }); const w = (W - 24) / 3, xs = (3 - N.offer.length) * (w + 4) / 2; N.offer.forEach((id, i) => { const k = back(t - this.flip - i * 0.06, 0.3), x = 8 + xs + i * (w + 4), y = y0 + 2 + (1 - k) * 50, on = this.pick === i; panel(x, y, w - 8, dy - y0 - 14, { hot: on }); U.stacked({ id }, x + 6, y - 1, w - 18, dy - y0 - 14); tap(x, y, w - 8, dy - y0 - 14, 'of' + i, () => this.take(i), { pad: 0, to: () => { this.pick = i; }, hold: { id } }); }); }
        else if (wide) { uiText(say, W - 14, 16, { color: HOT[1], align: 'right' }); uiText(cost, W - 14, 28, { color: CREAM, align: 'right' }); const gap = Math.min(28, (W - BW * 3 - 30) / 3), x0 = (W - BW * N.offer.length - gap * (N.offer.length - 1)) / 2, y = Math.max(y0, y0 + (dy - y0 - BH - 8) - Math.max(0, (dy - y0 - BH - 50) / 2));
          N.offer.forEach((id, i) => { const x = x0 + i * (BW + gap), k = back(t - this.flip - i * 0.06, 0.3), on = this.pick === i; tap(x, y, BW, BH, 'of' + i, () => this.take(i), { to: () => { this.pick = i; }, hold: { id } }); bigCard({ id }, x, y + (1 - k) * 60 - (on ? 5 : 0), { still: true }); if (on) { g.strokeStyle = HOT[0]; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 24, y + BH + 3); g.lineTo(x + BW - 24, y + BH + 3); g.stroke(); } }); if (U.HOVER) reading(U.HOVER, W - BW - 12, 10, dy); }
        else { uiText(say, W - 8, 13, { color: HOT[1], align: 'right' }); uiText(cost, 8, y0 + 8, { color: CREAM }); const top = y0 + 14, rh = Math.min(128, (dy - top - 6) / 3); N.offer.forEach((id, i) => { const y = top + i * rh, k = back(t - this.flip - i * 0.06, 0.3), D = DEFS[id], S = SUIT[D.suit], z = U.zsnap(Math.min(1.75, (rh - 12) / CH)), x = 5 + (1 - k) * 80, on = Press1('of' + i), tx = x + 16 + CW * z, wd = W - tx - 16;
          panel(x, y, W - 16, rh - 8, { hot: on }); card(g, { id }, x + 8, y + (rh - 8 - CH * z) / 2, { z, cost: 1 }); uiText(nameOf(id).toUpperCase(), tx, y + 14, { color: HOT[0] }); uiText(`COST ${costOf(id)}`, W - 16, y + 14, { color: HY.dim, align: 'right' }); let yy = y + 27; const K = knackOf(id); if (K && K.text) yy = uiWrap(K.text, tx, yy, wd, { color: CREAM }, 10) + 2; for (const s of suitsOf(id)) if (yy + 8 + lines(SUIT[s].text, wd - 11) * 10 - 10 < y + rh - 8) { mark(s, tx, yy - 7, 1, SUIT[s].col); yy = uiWrap(SUIT[s].text, tx + 11, yy, wd - 11, { color: HY.dim }, 10) + 1; } tap(x, y, W - 16, rh - 8, 'of' + i, () => this.take(i), { pad: 0, hold: { id } }); }); }
        return;
      }
      // the seven tables, and how it is going
      const y1 = foot(N.done ? `Your best night: ${SAVE.best} win${s1(SAVE.best)}.` : 'If you leave a match, you lose it.', [{ k: 'BACK', click: KEY('Escape') }, { k: N.done ? 'NEW NIGHT' : 'PLAY', id: 'go', hot: true, click: () => this.next() }]), dy = y1 - CH - 8, lw = wide ? Math.min(240, W * 0.4) : W - 12, avail = (wide ? dy : dy - 100) - y0 - 8, rh = Math.min(28, avail / FOES.length); this.deck(dy);
      FOES.forEach((F, i) => { const done = i < N.wins, now = i === N.wins && !N.done, k = back(Proto.age - 0.1 - i * 0.04, 0.3), x = 6 - (1 - k) * 200, y = y0 + 6 + i * rh; slab(g, x, y, lw, rh - 4, 6, now ? HOT[3] : done ? '#2c2022' : SLAB); uiText(F.name, x + 14, y + rh / 2 + 1, { color: now ? HOT[0] : done ? HOT[2] : HY.dim }); if (done || now) uiText(done ? 'BEATEN' : 'NEXT', x + lw - 6, y + rh / 2 + 1, { color: now ? HOT[0] : HOT[2], align: 'right' }); });
      const x = wide ? lw + 26 : 6, y = wide ? y0 + 6 : y0 + 10 + rh * FOES.length, w = W - x - 14, h = (wide ? dy : dy) - y - 8; panel(x, y, w, h); uiText('WINS', x + 14, y + 17, { color: HY.dim }); num(g, N.wins, x + 42, y + 8, 1, HOT[0]); uiText('LOSSES', x + 74, y + 17, { color: HY.dim }); for (let i = 0; i < NIGHT_LOSS; i++) { g.fillStyle = i < N.losses ? '#e05a4a' : '#3a2a26'; g.fillRect(x + 114 + i * 13, y + 9, 9, 9); }
      if (N.done) { uiText(N.wins >= FOES.length ? 'YOU BEAT EVERYONE!' : 'THE NIGHT IS OVER', x + 14, y + 34, { color: HOT[1] }); if (!N.paid.length) uiText(NIGHT_PAY[N.wins] ? 'You already have every card.' : 'No cards this time.', x + 14, y + 46, { color: CREAM }); N.paid.forEach((id, i) => { const cx = x + 14 + i * 50, cy = y + 42 + (1 - back(t - this.gotT, 0.35)) * 30; if (cy + CH > y + h + 6) return; U.live(g, { id }, cx, cy, { lit: true }, !U.Peek, 'pd' + id); if (over(cx, cy, CW, CH)) U.HOVER = { id }; tap(cx, cy, CW, CH, 'pd' + i, () => { U.Peek = { c: { id }, t, stay: true }; }, { hold: { id } }); }); }
      else { let yy = uiWrap(`Next: ${U.proper(FOES[N.wins].name)}. ${FOES[N.wins].trait}`, x + 14, y + 34, w - 26, { color: CREAM }, 10); { const h = { id: FOES[N.wins].house }; uiText(houseName(h), x + 14, yy + 3, { color: HOT[1] }); yy = uiWrap(houseText(h), x + 14, yy + 14, w - 26, { color: CREAM }, 10); } if (yy + 20 < y + h) uiWrap(`Lose ${NIGHT_LOSS} times and the night is over. You win new cards at the end: 1 for 2 wins, 2 for 4 wins, 3 for 6 wins, 4 for all seven.`, x + 14, yy + 4, w - 26, { color: HY.dim }, 10); }
      if (wide && U.HOVER) reading(U.HOVER, W - BW - 12, 10, dy);
    },
  };
  const Press1 = id => !!(U.Press && U.Press.h && U.Press.h.id === id && !U.Press.moved);

  // ---------------------------------------------------------------- the cup: eight at the table, three rounds, lose once and you are out
  const Cup = {
    deny: -9, got: [], gotT: -9,
    fresh() { SAVE.cup = { rounds: [shuffle(['you'].concat(FOES.map(f => f.id)))], out: false, done: false, won: [] }; keep(); },
    name(id) { return id === 'you' ? 'YOU' : FOES.find(f => f.id === id).name.replace(/^THE /, ''); }, foe(id) { return FOES.find(f => f.id === id); },
    mine() { const C = SAVE.cup, R = C.rounds[C.rounds.length - 1], i = R.indexOf('you'); return i < 0 ? null : R[i ^ 1]; },
    pay(n) { const got = []; for (let k = 0; k < n; k++) { const L = unowned(); if (!L.length) break; const id = prizeFrom(L); SAVE.coll.push(id); SAVE.cup.won.push(id); got.push(id); } this.got = got; this.gotT = Proto.t; },
    // your match is over: play the rest of the round off the table, and set the next
    report(res) {
      const C = SAVE.cup, R = C.rounds[C.rounds.length - 1], next = [], other = (a, b) => [a, b][duel(this.foe(a), this.foe(b))]; for (let i = 0; i < R.length; i += 2) { const a = R[i], b = R[i + 1]; next.push(a === 'you' || b === 'you' ? (res === 'win' ? 'you' : a === 'you' ? b : a) : other(a, b)); }
      if (res !== 'win') C.out = true; C.rounds.push(next); if (res === 'win') this.pay(next.length === 1 ? 3 : 1); else this.got = [];
      while (C.out && C.rounds[C.rounds.length - 1].length > 1) { const L = C.rounds[C.rounds.length - 1], nx = []; for (let i = 0; i < L.length; i += 2) nx.push(other(L[i], L[i + 1])); C.rounds.push(nx); } if (C.rounds[C.rounds.length - 1].length === 1) { C.done = true; if (res === 'win') SAVE.cups = (SAVE.cups || 0) + 1; } keep();
    },
    enter(a) { if (!SAVE.cup || (SAVE.cup.done && !(a && a.res))) this.fresh(); if (a && a.res) this.report(a.res); },
    next() { if (SAVE.cup.done) { this.fresh(); this.got = []; snd('ok'); return; } if (!deckOk()) { Proto.go('tpDeck', null, 'cut'); return; } Proto.go('tpMatch', { foe: FOES.findIndex(f => f.id === this.mine()), cup: true }, 'flash'); },
    key(code) { if (code === 'Escape') Proto.go('tpTitle', null, 'wipe'); else if (code === 'Enter' || code === 'Space') this.next(); },
    seat(id, r, x, y, w, h) { const g = G0(), C = SAVE.cup, you = id === 'you', nx = C.rounds[r + 1], lost = id && nx && !nx.includes(id), foe = id && !C.done && r === C.rounds.length - 1 && id === this.mine(); slab(g, x + 3, y + 3, w, h, 5, SHADE); slab(g, x, y, w, h, 5, !id ? SLAB : you ? (lost ? '#3a1c10' : HOT[3]) : lost ? SLAB : foe ? '#5a2014' : '#2c2022'); if (foe) uiText('NEXT', x + w - 5, y + h / 2 + 3, { color: HOT[1], align: 'right' }); if (id) uiText(this.name(id), x + 11, y + h / 2 + 3, { color: lost ? '#7a6a62' : you ? HOT[0] : CREAM }); return !lost && !!nx; },
    draw() {
      start(); const g = G0(), C = SAVE.cup, age = Proto.age, t = Proto.t, wide = Stage.wide, ROUND = ['ROUND 1', 'ROUND 2', 'THE FINAL']; backdrop(1, 'THE CUP', age, 250, { wordN: 7 }); const y0 = head('THE EMBER CUP', { n: 2 });
      const say = C.done ? (C.out ? 'You are out. You can start a new cup.' : `You won the cup! That makes ${SAVE.cups}.`) : !deckOk() ? 'Your deck is not ready yet.' : `You play ${U.proper(this.foe(this.mine()).name)} next. No house rules. Lose once and you are out.`, y1 = foot(say, [{ k: 'BACK', click: KEY('Escape') }, { k: C.done ? 'NEW CUP' : deckOk() ? 'PLAY' : 'FIX DECK', id: 'go', hot: true, click: () => this.next() }]);
      if (wide) { const gap = 26, cw = Math.min(150, (W - 24 - gap * 3) / 4), top = y0 + 16, hh = y1 - top - 6, h0 = Math.min(22, hh / 8 - 5), X = r => 10 + r * (cw + gap), Y = (r, i) => top + (i + 0.5) * (hh / (8 >> r)) - h0 / 2;
        for (let r = 0; r < 4; r++) { if (ROUND[r]) uiText(ROUND[r], X(r) + 6, top - 4, { color: r === C.rounds.length - 1 ? HOT[1] : HY.dim }); for (let i = 0; i < 8 >> r; i++) { const id = C.rounds[r] && C.rounds[r][i], k = back(age - 0.1 - r * 0.1 - i * 0.02, 0.3), x = X(r) + (1 - k) * 60, y = Y(r, i); if (r < 3) { const my = Y(r + 1, i >> 1) + h0 / 2, cy = y + h0 / 2, on = id && C.rounds[r + 1] && C.rounds[r + 1].includes(id); g.fillStyle = on ? HOT[2] : '#3a2a2a'; g.fillRect(x + cw, cy, 12, 1); g.fillRect(x + cw + 12, Math.min(cy, my), 1, Math.abs(my - cy) + 1); g.fillRect(x + cw + 12, my, gap - 12, 1); } this.seat(id, r, x, y, cw, h0); if (r === 3 && id) uiText(id === 'you' ? 'YOU WIN THE CUP' : 'WINS THE CUP', x + 6, y - 5, { color: id === 'you' ? HOT[1] : HY.dim }); } } }
      else { const w = (W - 26) / 2, hr = Math.min(38, (y1 - y0 - 70) / 7.6); let y = y0 + 12; for (let r = 0; r < 3; r++) { uiText(ROUND[r], 8, y + 6, { color: r === C.rounds.length - 1 ? HOT[1] : HY.dim }); y += 10; for (let i = 0; i < 4 >> r; i++) { const R = C.rounds[r] || []; this.seat(R[i * 2], r, 5, y, w, hr - 5); uiText('v', W / 2, y + hr / 2, { color: HY.dim, align: 'center' }); this.seat(R[i * 2 + 1], r, W - w - 9, y, w, hr - 5); y += hr; } y += 6; } }
      if (this.got.length) { const n = this.got.length, w = Math.max(150, n * 50 + 24), x = W - w - 10, y = y1 - CH - 34; panel(x, y, w, CH + 26); uiText(n > 1 ? `YOU WON ${n} CARDS` : 'YOU WON A CARD', x + 14, y + 12, { color: HOT[1] }); this.got.forEach((id, i) => { const cx = x + 14 + i * 50, cy = y + 18; U.live(g, { id }, cx, cy, { lit: true }, !U.Peek, 'gt' + id); if (over(cx, cy, CW, CH)) U.HOVER = { id }; tap(cx, cy, CW, CH, 'gt' + i, () => { U.Peek = { c: { id }, t, stay: true }; }, { hold: { id } }); }); }
      if (wide && U.HOVER) reading(U.HOVER, W / 2 - BW, 8, y1);
    },
  };

  // ---------------------------------------------------------------- your deck: the twelve on top, every card you have below
  const Deck = {
    deny: -9, flip: {}, suit: null, at: null, atT: -9,
    enter() { CardFace.fetch(SAVE.coll.slice(0, 24)); },
    mine() { const O = ['blade', 'cup', 'leaf', 'stone']; return SAVE.coll.filter(id => !this.suit || suitsOf(id).includes(this.suit)).slice().sort((a, b) => O.indexOf(DEFS[a].suit) - O.indexOf(DEFS[b].suit) || costOf(a) - costOf(b) || (DEFS[a].sig ? 1 : 0) - (DEFS[b].sig ? 1 : 0)); },
    toggle(id) { const D = SAVE.deck, i = D.indexOf(id); if (i >= 0) D.splice(i, 1); else if (D.length >= DECK_N) { this.deny = Proto.t; this.why = `Your deck is full. Take a card out first.`; snd('deny'); return; } else D.push(id); this.flip[id] = Proto.t; this.at = id; snd('dlSquare'); keep(); },
    // (a finger reads first and puts it in on the second tap, or with the button; a mouse has already read it by pointing)
    press(id) { if (Stage.touch && this.at !== id) { this.at = id; snd('uiMove'); return; } this.toggle(id); },
    plans() { snd('ok'); Proto.go('tpPlans', null, 'cut'); },
    done() { if (!deckOk()) { this.deny = Proto.t; this.why = SAVE.deck.length < DECK_N ? `You need ${DECK_N} cards. Put in ${DECK_N - SAVE.deck.length} more.` : `Your cards cost ${deckPts(SAVE.deck)}. The most they can cost is ${deckMax()}.${deckMax() < DECK_PTS + PTS_STEP * FOES.length ? ' Beat someone new to raise it.' : ''}`; snd('deny'); return; } keep(); Proto.go('tpTitle', null, 'wipe'); },
    key(code) { if (code === 'KeyA') { for (const id of FULL) if (!SAVE.coll.includes(id)) SAVE.coll.push(id); keep(); snd('ok'); return; }          // (for trying cards: every card at once)
      if (code === 'KeyB') { this.plans(); return; }
      if (code === 'Escape') { this.done(); return; } const L = this.mine(), i = L.indexOf(this.at), n = this.cols || 8; if (/^Arrow/.test(code)) { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[code]; this.at = L[clamp(i < 0 ? 0 : i + d, 0, L.length - 1)]; this.atT = Proto.t; snd('uiMove'); } else if ((code === 'Enter' || code === 'Space') && this.at) this.toggle(this.at); },
    draw() {
      start(); const g = G0(), D = SAVE.deck, pts = deckPts(D), wide = Stage.wide, t = Proto.t; backdrop(1, 'DECK', Proto.age, 260, { wordN: 8 }); const y0 = head('YOUR DECK', { n: 2 }), bad = t - this.deny < 3, okN = D.length === DECK_N, max = deckMax(), okP = pts <= max, side = wide ? BW + 22 : 0, gw = W - side - 10;
      const y1 = foot(bad ? this.why : t - (this.madeT || -9) < 6 ? this.made : this.with ? `A star means it works well with ${nameOf(this.with)}.` : okN && !okP ? `Your cards cost ${pts}. The most they can cost is ${max}. Swap some, or let the game build a deck.` : wide ? (deckOk() ? 'Click a card to put it in your deck or take it out.' : `You need ${DECK_N} cards. Their cost can add up to ${max}.`) : 'A star shows which cards work well together.', [{ k: 'BUILD FOR ME', id: 'plans', click: () => this.plans() }, { k: 'DONE', id: 'done', hot: deckOk(), click: () => this.done() }], { deny: this.deny }), rx = gw + 2;
      const stat = (a, b, ok, x, word) => { const s = `${a}/${b}`; if (word === 'COST') { const w = uiTextW(word) + 13; slab(g, x - w + 3, 4, w, 11, 3, INK); slab(g, x - w + 2, 3, w, 11, 3, HOT[4]); slab(g, x - w + 2, 3, w, 1, 0, HOT[2]); uiText(word, x - w / 2 + 2.5, 11, { color: '#fff2cc', align: 'center' }); } else uiText(word, x, 12, { color: HY.dim, align: 'right' }); num(g, s, x, 15, 1, ok ? HOT[0] : BAD, { align: 'right' }); }; stat(pts, max, okP, rx - 2, 'COST'); stat(D.length, DECK_N, okN, rx - 50, 'CARDS');
      const read = this.with; let look = null;          // (read: the card being read, from the last picture; look: the one this time)
      // the twelve
      const own = D.slice().sort((a, b) => costOf(a) - costOf(b)), st = Math.min(CW + 3, (gw - 8 - CW) / (DECK_N - 1)), dy = y0 + 4; for (let i = 0; i < DECK_N; i++) { const id = own[i], x = 6 + i * st, w = i === own.length - 1 ? CW : st; if (!id) { g.fillStyle = 'rgba(42,30,28,0.9)'; g.fillRect(x, dy, st - 3, CH); g.fillStyle = '#0f0b0c'; g.fillRect(x + 1, dy + 1, st - 5, CH - 2); continue; } const ov = over(x, dy, w, CH); U.live(g, { id }, x, dy - (ov ? 3 : 0) - (1 - ease(t - (this.flip[id] || -9), 0.2)) * 14, { sel: this.at === id && Stage.touch, cost: 1 }, ov && !U.Peek, 'in' + id); if (read && goes(read, id)) star(x + (st < 30 ? 6 : 15), dy + (st < 30 ? 21 : 3)); if (ov) U.HOVER = { id }; tap(x, dy, w, CH, 'in' + id, () => this.press(id), { pad: 0, hold: { id } }); }
      // which suit to look at
      const ty = dy + CH + 7, tabs = [null, 'blade', 'cup', 'leaf', 'stone'], t0 = Math.min(34, (gw - 6) / 5), t1 = (gw - 6 - t0) / 4; tabs.forEach((s, i) => { const on = this.suit === s, tw = i ? t1 : t0, x = 4 + (i ? t0 + (i - 1) * t1 : 0), S = s && SUIT[s], ov = over(x, ty, tw - 3, 16); slab(g, x, ty, tw - 5, 16, 4, on ? (S ? S.col : HOT[3]) : ov ? '#2c2022' : SLAB); if (S && !on) { g.fillStyle = S.col; g.fillRect(x, ty + 15, tw - 5, 1); } const n = s ? D.filter(id => suitsOf(id).includes(s)).length : 0, word = s ? S.name.toUpperCase() + (n ? ' ' + n : '') : 'ALL', ink = on ? (S ? S.ink : HOT[0]) : HY.dim, wd = uiTextW(word), fit1 = !s || wd + 13 < tw - 5; if (s) mark(s, fit1 ? x + (tw - wd - 12) / 2 : x + tw / 2 - 5, ty + 4, 1, on ? S.ink : U.SUITCOL[s]); if (fit1) uiText(word, x + (tw - wd) / 2 + (s ? 5 : 0), ty + 11, { color: ink }); tap(x, ty, tw - 3, 16, 'tab' + i, () => { this.suit = s; if (list.deck) list.deck.y = 0; snd('uiMove'); }, { pad: 2 }); });
      // all of them
      const L = this.mine(), gy = ty + 21, rh1 = wide ? 0 : 62, gh = y1 - gy - rh1 - 2, n = this.cols = Math.max(4, Math.floor((gw - 6) / (CW + 5))), cs = (gw - 8) / n, rows = Math.ceil(L.length / n), S = list('deck', 0, gy, gw + 4, gh, rows * 66 + 8);
      const top = []; L.forEach((id, i) => { const x = 5 + (i % n) * cs, y = gy + 6 + Math.floor(i / n) * 66 - S.y; if (y > gy + gh || y + 66 < gy) return; const inD = D.includes(id), ov = over(x, y, CW, CH), k = back(Proto.age - 0.05 - i * 0.008, 0.3), yy = y + (1 - k) * 60; const sel = this.at === id && (Stage.touch || t - this.atT < 9), f = () => { U.live(g, { id }, x, yy, { cost: 1, dim: inD, sel }, (ov || sel) && !U.Peek, 'dk' + id); if (inD) { slab(g, x + 2, yy + 22, CW - 8, 12, 3, INK); uiText('IN', x + CW / 2 + 1, yy + 31, { color: HOT[1], align: 'center' }); } if (read && goes(read, id)) star(x + CW - 11, yy + 3); }; if (ov || sel) top.push(f); else f(); if (ov) U.HOVER = { id }; tap(x, y, CW, CH, 'dk' + id, () => this.press(id), { pad: 0, hold: { id } }); }); for (const f of top) f(); S.done();
      if (this.at && Proto.t - this.atT < 0.1) { const r = Math.floor(L.indexOf(this.at) / n) * 66; if (r < S.y) S.y = r; else if (r + 66 > S.y + gh) S.y = Math.min(S.max, r + 72 - gh); }
      const c = U.HOVER || (this.at && (Stage.touch || t - this.atT < 9) ? { id: this.at } : null); this.with = c && !U.Peek ? c.id : null;
      if (wide) { if (c) { reading(c, W - BW - 10, 4, y1 - (Stage.touch ? 28 : 0)); if (Stage.touch) btn(W - BW - 10, y1 - 26, BW, 22, D.includes(c.id) ? 'TAKE OUT' : 'PUT IN', { id: 'put', hot: true, click: () => this.toggle(c.id) }); } else { const yy = uiWrap('Point at a card to read it.', W - BW, H / 2 - 22, BW - 20, { color: HY.dim }, 10); uiWrap(COSTS, W - BW, yy + 6, BW - 20, { color: HY.dim }, 10); } }
      else if (c) { const ry = y1 - rh1 + 1, bw = 58; readout(c, 3, ry, W - bw - 12, rh1 - 6, { cost: 1 }); btn(W - bw - 4, ry, bw, rh1 - 7, D.includes(c.id) ? 'TAKE OUT' : 'PUT IN', { id: 'put', hot: true, click: () => this.toggle(c.id) }); } else { const yy = uiWrap('Tap a card to read it. Tap it again to put it in your deck or take it out.', 12, y1 - rh1 + 16, W - 24, { color: HY.dim }, 10); uiWrap(COSTS, 12, yy + 4, W - 24, { color: HY.dim }, 10); }
    },
  };

  // (a card's number is not its cost: the lab found out how good each one is by playing, threepots-lab.js)
  const COSTS = 'The red tag is the cost. The better a card is in play, the more it costs.';

  // the mark on a card that works with the one you are reading
  const STAR = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'], star = (x, y) => { const g = G0(), up = Math.max(0, Math.sin(Proto.t * 5)) * 1; x = Math.round(x); y = Math.round(y - up); g.fillStyle = INK; g.beginPath(); g.arc(x + 3.5, y + 3.7, 6.2, 0, 7); g.fill(); STAR.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') { g.fillStyle = j < 3 ? HOT[0] : HOT[1]; g.fillRect(x + i, y + j, 1, 1); } })); };

  // ---------------------------------------------------------------- a deck made for you: five plans, and the one you had before
  const Plans = {
    sel: 0, selT: -9,
    ROWS() { return PLANS.map(P => ({ id: P.id, k: P.name, say: P.say, card: P.card, ids: this.D[P.id] })).concat(SAVE.last ? [{ id: 'last', k: 'MY LAST DECK', say: 'Put back the deck you had before.', card: SAVE.last.slice().sort((a, b) => costOf(b) - costOf(a))[0], ids: SAVE.last }] : []); },
    enter() { this.selT = Proto.t; this.D = {}; for (const P of PLANS) this.D[P.id] = build(P.id); this.sel = Math.min(this.sel, PLANS.length - 1); for (const r of this.ROWS()) CardFace.fetch(r.ids || []); },
    go(i) { const r = this.ROWS()[i]; if (!r || !r.ids) { snd('deny'); return; } const was = SAVE.deck.slice(), same = was.length === r.ids.length && was.every(id => r.ids.includes(id)); if (!same) { SAVE.last = was.length === DECK_N ? was : SAVE.last; SAVE.deck = r.ids.slice(); keep(); } const Q = Proto.screens.tpDeck; Q.made = r.id === 'last' ? 'You have your last deck back.' : 'Your new deck is ready. Change any card you like.'; Q.madeT = Proto.t + 0.3; Q.at = null; snd('dlLay'); Proto.go('tpDeck', null, 'cut'); },
    key(code) { if (code === 'Escape') Proto.go('tpDeck', null, 'cut'); else if (!upDown(this, this.ROWS().length, code) && (code === 'Enter' || code === 'Space')) this.go(this.sel); },
    draw() {
      start(); const g = G0(), wide = Stage.wide, t = Proto.t; backdrop(1, 'PLANS', Proto.age, 280, { wordN: 8 }); const y0 = head('BUILD FOR ME', { n: 2 }), R = this.ROWS(), r = R[Math.min(this.sel, R.length - 1)], ids = (r.ids || []).slice().sort((a, b) => costOf(a) - costOf(b)), y1 = foot(wide ? 'Pick a plan. It uses the best cards you have. You can change the deck after.' : 'Pick a plan. You can change the deck after.', [{ k: 'BACK', click: KEY('Escape') }]);
      const sh = CH + 18, sy = y1 - sh - 2, st = Math.min(CW + 3, (W - 16 - CW) / (DECK_N - 1)), x0 = (W - st * (DECK_N - 1) - CW) / 2; menu(R, 8, y0 + (wide ? 8 : 4), W - 14 - (wide ? BW + 28 : 0), sy - y0 - (wide ? 14 : 8), this, i => this.go(i)); if (wide && r.card) { reading({ id: r.card }, W - BW - 16, 16, sy - 6); slab(g, W - BW / 2 - 60, 3, 88, 13, 4, INK); uiText('ITS KEY CARD', W - BW / 2 - 16, 12, { color: HOT[1], align: 'center' }); }
      g.fillStyle = 'rgba(11,8,9,0.85)'; g.fillRect(0, sy - 3, W, sh + 4); uiText('THIS DECK', x0, sy + 7, { color: HOT[1] }); uiText(`COST ${deckPts(ids)}/${deckMax()}`, x0 + st * (DECK_N - 1) + CW, sy + 7, { color: HY.dim, align: 'right' });
      ids.forEach((id, i) => { const w = i === ids.length - 1 ? CW : st, x = x0 + i * st, y = sy + 13 + (1 - ease(t - this.selT - i * 0.015, 0.18)) * 12; card(g, { id }, x, y, { cost: 1 }); tap(x, sy + 13, w, CH, 'pl' + i, () => { U.Peek = { c: { id }, t: Proto.t, stay: true }; }, { pad: 0, hold: { id } }); });
    },
  };

  // ---------------------------------------------------------------- the rules: a pot with its parts named, five steps, four suits
  const Rules = {
    from: 'tpTitle', key(code) { if (code === 'Escape' || code === 'Enter' || code === 'Space') Proto.go(this.from, null, 'wipe'); else if (/^Arrow(Up|Down)/.test(code) && list.rules) list.rules.y = clamp(list.rules.y + (code === 'ArrowUp' ? -40 : 40), 0, list.rules.max); },
    STEPS: ['Drag 1 card into any pot. Each pot holds 3 of your cards.', 'Each card you play adds 1 chip to its pot.', 'Losing a pot? You can FOLD it. You get your cards back. They get the chips.', 'Finished? STAND. You get no more turns. The first to stand gets 1 chip.', 'When you have both stood, the bigger total wins each pot. Most chips wins the game!'],
    // a pot, with what each part is
    pot(x, y, w) { const g = G0(), pw = 62, h = 176, tx = x + pw + 14, row = (yy, a, b, col) => { g.fillStyle = col; g.fillRect(x + pw + 1, yy, 9, 1); uiText(a, tx, yy + 1, { color: col }); if (b) uiWrap(b, tx, yy + 11, w - pw - 18, { color: HY.dim }, 9); };
      slab(g, x + 3, y + 3, pw, h, 0, SHADE); g.fillStyle = '#4a3222'; g.fillRect(x, y, pw, h); g.fillStyle = '#123c26'; g.fillRect(x + 3, y + 3, pw - 6, h - 6); card(g, { id: 's4' }, x + 9, y + 7); card(g, { id: 'l4', v: 5 }, x + 9, y + h - CH - 7); const my = y + h / 2; g.fillStyle = SLAB; g.fillRect(x + 8, my - 24, 46, 12); g.fillRect(x + 8, my + 11, 46, 12); uiText('THEM', x + 11, my - 15, { color: HY.dim }); num(g, 4, x + 51, my - 23, 1, STILL, { align: 'right' }); uiText('YOU', x + 11, my + 20, { color: HOT[1] }); num(g, 5, x + 51, my + 12, 1, HOT[0], { align: 'right' }); num(g, 4, x + 18, my - 10, 2, CREAM, { align: 'center' }); uiText('chips', x + 29, my + 3, { color: '#b8d8c0' });
      row(y + 30, 'THEIR CARDS', 'The number is how strong it is.', THEMC); row(my - 18, 'THEIR TOTAL', '', THEMC); row(my, 'THE CHIPS', '', CREAM); row(my + 17, 'YOUR TOTAL', 'Bigger than theirs: you are ahead.', HOT[1]); row(y + h - 26, 'YOUR CARDS', '', HOT[1]); return h; },
    // (from a match: the rule of that table comes first, and the steps say what is true there)
    house() { return this.from === 'tpMatch' && TPMatch.G && TPMatch.G.house || null; },
    top(x, y, w) { const h = this.house(); if (!h) return y; const g = G0(), hh = 20 + lines(houseText(h), w - 30) * 10; slab(g, x + 3, y + 3, w - 8, hh, 5, SHADE); slab(g, x, y, w - 8, hh, 5, '#3a1c10'); g.fillStyle = HOT[1]; g.fillRect(x + 8, y + 5, 2, hh - 10); uiText('HOUSE RULE: ' + houseName(h), x + 16, y + 12, { color: HOT[0] }); uiWrap(houseText(h), x + 16, y + 23, w - 30, { color: CREAM }, 10); return y + hh + 10; },
    steps(x, y, w) { const G = this.house() ? TPMatch.G : null; this.STEPS.map(s => (G && houseIs(G, 'four') ? s.replace('holds 3 of', 'holds 4 of') : s)).filter(s => !(G && houseIs(G, 'nofold') && /FOLD/.test(s))).forEach((s, i) => { const k = back(Proto.age - 0.1 - i * 0.05, 0.3); num(G0(), i + 1, x - (1 - k) * 60, y, 1, HOT[1]); y = uiWrap(s, x + 15, y + 9, w - 15, { color: CREAM }, 10) - 2; }); return y; },
    suits(x, y, w, n) { const g = G0(), cw = w / n; let yy = y; ['blade', 'cup', 'leaf', 'stone'].forEach((s, i) => { const S = SUIT[s], h = 21 + lines(S.text, cw - 46) * 10, hh = Math.max(h, 38), xx = x + (i % n) * cw; slab(g, xx + 3, yy + 3, cw - 10, hh, 5, SHADE); slab(g, xx, yy, cw - 10, hh, 5, SLAB); slab(g, xx, yy, 26, hh, 5, S.col); mark(s, xx + 8, yy + hh / 2 - 8, 2, S.ink); uiText(S.name.toUpperCase(), xx + 36, yy + 12, { color: HOT[0] }); uiWrap(S.text, xx + 36, yy + 23, cw - 48, { color: CREAM }, 10); if (i % n === n - 1) yy += hh + 6; }); return yy; },
    // the marks on top of the special cards
    special(x, y, w) { const g = G0(); [['stone', 'rare', null, 'RARE', 'A special card with its own rule.'], ['cup', 'legend', null, 'LEGENDARY', 'One of the big bosses. Harder to win.'], ['blade', 'two', 'leaf', 'TWO SUITS', 'Does what both its suits do. The hardest to win.']].forEach(([a, tier, b, name, text]) => { const h = Math.max(27, 17 + lines(text, w - 48) * 10); slab(g, x, y, w - 10, h, 5, SLAB); CardFace.crown(g, x + 19, y + h / 2 - 4, a, false, tier, b); uiText(name, x + 36, y + 11, { color: HOT[0] }); uiWrap(text, x + 36, y + 21, w - 50, { color: CREAM }, 10); y += h + 4; }); return y; },
    draw() {
      start(); backdrop(-1, 'RULES', Proto.age, 300, { wordN: 8 }); const y0 = head('HOW TO PLAY'), y1 = foot(Stage.wide ? 'Each card also has its own rule. Point at any card to read it.' : '', [{ k: 'BACK', hot: true, click: KEY('Escape') }]), h = y1 - y0;
      if (Stage.wide) { const S = list('rules', 0, y0, W, h, Math.max(200, this.tall || 0)), y = y0 + 8 - S.y, pw = Math.min(180, W * 0.29), sw = Math.min(210, W * 0.33), mw = W - pw - sw - 36; this.pot(10, y, pw); const a = this.special(pw + 16, this.steps(pw + 20, this.top(pw + 16, y - 2, mw), mw) + 6, Math.min(mw + 10, 250)), b = this.suits(W - sw - 6, y - 2, sw, 1); S.done(); this.tall = Math.max(a, b, y + 180) + S.y - y0 + 6; }
      else { const S = list('rules', 0, y0, W, h, this.tall || h), y = y0 + 6 - S.y, a = this.steps(10, this.top(6, y, W - 12), W - 24), b = a + 10 + this.pot(10, a + 10, W - 20); this.tall = this.special(6, this.suits(6, b + 12, W - 8, W > 400 ? 2 : 1) + 2, W - 8) + S.y - y0 + 16; uiText('Hold any card to read it.', 10, y0 + this.tall - S.y - 6, { color: HY.dim }); S.done(); }
    },
  };
  const THEMC = '#6cc08c';

  Object.entries({ tpTitle: Title, tpTown: Town, tpTricks: Tricks, tpNight: Night, tpCup: Cup, tpDeck: Deck, tpPlans: Plans, tpRules: Rules, tpMatch: TPMatch }).forEach(([k, s]) => Proto.add(k, s)); Object.assign(TP, { match: TPMatch, cup: Cup, ui: U });

  // ================================================================ start
  if (typeof Store !== 'undefined') Store.canWrite = false;
  window.addEventListener('load', () => {
    const c = App.canvas = document.getElementById('game'); App.ctx = c.getContext('2d'); view.s = 1; view.ox = 0; view.oy = 0; App.noHud = true; App.live = true; Proto.canvas = c; U.fit(); U.prime();
    let again = 0; const refit = () => { cancelAnimationFrame(again); again = requestAnimationFrame(U.fit); }; addEventListener('resize', refit); addEventListener('orientationchange', refit);
    addEventListener('keydown', e => { try { Sfx.start(); } catch (x) {} if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (/^(Arrow|Space|Enter|Escape|Tab|Key|Digit|Backspace)/.test(e.code)) e.preventDefault(); if (U.Peek) { U.Peek = null; return; } Proto.key(e.code); });
    const P = U.Pointer; c.addEventListener('pointerdown', e => P.down(e)); c.addEventListener('pointermove', e => P.move(e)); c.addEventListener('pointerup', e => P.up(e)); c.addEventListener('pointercancel', () => P.off()); c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !U.Press) P.off(); });
    c.addEventListener('wheel', e => { P.wheel(e); e.preventDefault(); }, { passive: false }); c.addEventListener('contextmenu', e => { e.preventDefault(); if (e.pointerType !== 'touch' && !Stage.touch) Proto.key('Escape'); });
    // the card held up, over any screen
    const draw = Proto.draw; const present0 = uiEnd; uiEnd = () => { present0(); if (U.Peek) U.peek(); }; Proto.swap('tpTitle');
    let last = performance.now(); SCORE.packs = '../music/packs/'; SCORE.level = 0.4;          // (about the game's own level, js/music.js: at full level the song was squashed flat and the cards couldn't be heard over it)
    const tune = () => { const ac = Sfx.ac; if (!ac) return; if (tune.ac !== ac) { tune.ac = ac; tune.out = ac.createGain(); tune.out.gain.value = 0.9; tune.out.connect(ac.destination); if (Sfx.out) Sfx.out.gain.value = 1; } Score.want(TP.music && !Score.failed && SONGS[TP.song] ? TP.song : null, ac, tune.out); Score.update(); };
    // the song waits while the page is hidden, and goes on from the same note (no frames run then, so its notes would all come at once on the way back)
    document.addEventListener('visibilitychange', () => { const ac = Sfx.ac; if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
    const loop = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; P.step(dt); U.lists.length = 0; Proto.step(dt); draw.call(Proto); { const h = U.Drag ? null : hitAt(Mouse.x, Mouse.y); if (U.Drag) c.style.cursor = 'grabbing'; else if (h && h.drag) c.style.cursor = 'grab'; else if (h && h.id === 'away') c.style.cursor = 'default'; } try { tune(); } catch (e) { console.warn('music', e); TP.music = false; } requestAnimationFrame(loop); };
    requestAnimationFrame(loop); c.focus();
  });
})();
