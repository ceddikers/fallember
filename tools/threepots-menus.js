'use strict';
// THREE POTS, everything round the match (2026-12-22): the title, the town, the tricks, the cup, the long night, your deck, the rules, and starting it all.
(() => {
  const U = TPUI, { SUIT, DECK_N, SLOTS, NIGHT_LOSS, NIGHT_PAY, nightOffer, textOf, worthOf, shuffle, keep, deckOk, duel, unowned, prizeFrom, suitsOf, knackOf, baseOf, priceOf, MANA, DRAW, houseIs, slotsOf, houseName, houseText, foeAt, bossOpen, stage, foeDeck, stakeSeen, faceOf, tricksNow, seated } = TP.parts, { PLANS, goes, build } = TPPlans, { DEFS, FOES, BOSS, TRICKS, save: SAVE, host: HOST } = TP;
  const { Stage, tap, over, btn, panel, head, foot, menu, upDown, card, bigCard, note, noteH, reading, readout, num, mark, lines, nameOf, verb, list, GOOD, BAD, SHADE, SLAB, STILL, CW, CH, BW, BH } = U, G0 = () => UI.g;
  const s1 = n => (n === 1 ? '' : 's'), KEY = code => () => Proto.key(code), FULL = Object.keys(DEFS).filter(id => !DEFS[id].from);
  const start = () => { U.TIP = null; U.HOVER = null; };

  // ---------------------------------------------------------------- the title
  const Title = {
    sel: 0, selT: -9, deny: -9, fan: null,
    // (inside the game: at the road table and at a campfire there is only the Dealer to play. In town, whoever has come to town by now; the cup and the night wait until they can be played)
    ROWS() {
      const D = { id: 'tpDeck', k: 'YOUR DECK', say: `Choose ${DECK_N} cards, or let the game build a deck.`, art: 'b1', tag: newN() ? `${newN()} NEW` : HOST ? `${SAVE.coll.length} CARD${SAVE.coll.length === 1 ? '' : 'S'}` : `${SAVE.coll.length}/${FULL.length}`, hot: newN() > 0 }, R = { id: 'tpRules', k: 'HOW TO PLAY', say: 'The rules on one page.', art: 'b4' }, P = HOST && HOST.pay;
      if (HOST && HOST.at === 'road') return [{ id: 'sit', k: 'PLAY THE DEALER', say: SAVE.won.dealer ? 'One more game. Losing costs you nothing.' : 'Losing costs you nothing. Beat him for his card.', art: 'xDealer', hot: true }, { id: 'fields', k: 'THREE FIELDS', say: 'Take two pots in a battle for territory. No stakes or prizes.', art: 'xFigure', tag: 'NEW' }, D, R];
      if (HOST && HOST.at === 'fire') return (HOST.sat ? [] : [{ id: 'one', k: 'QUICK GAME', say: `One game. Win it for ${P.one} gold.`, art: 'xDealer', hot: true }, { id: 'three', k: 'BEST OF 3', say: `Win 2 games for ${P.three} gold. Losing costs you nothing.`, art: 'c2' }]).concat({ id: 'fields', k: 'THREE FIELDS', say: 'Take two pots in a battle for territory. No stakes or prizes.', art: 'xFigure', tag: 'NEW' }, D, R);
      const F = FOES.filter(seated), all = F.length === FOES.length, L = this.rows0(F, D, R); return HOST ? L.filter(r => !(r.id === 'tpNight' && !all) && !((r.id === 'tpCup' || r.id === 'tpNight') && !SAVE.won.dealer)) : L; },
    rows0(F, D, R) { const won = F.filter(f => SAVE.won[f.id]).length, first = !SAVE.games, open = !!SAVE.won.dealer, L = 'Beat the Dealer first.', nx = F.find(f => !SAVE.won[f.id]); return [
      { id: 'tpTown', k: 'PLAY', say: first ? 'Start here. The Dealer will show you how.' : bossOpen() && !SAVE.won.boss ? 'The Dealer wants to play you again, for real.' : 'Play the people in town and win their cards.', tag: first || (bossOpen() && !SAVE.won.boss) ? 'NEW' : SAVE.won.boss ? `${won + 1}/${FOES.length + 1}` : `${won}/${F.length}`, hot: first || (bossOpen() && !SAVE.won.boss), art: faceOf(bossOpen() ? BOSS : nx || F[0]) },
      { id: 'fields', k: 'THREE FIELDS', say: 'Take two pots in a battle for territory. No stakes or prizes.', art: 'xFigure', tag: 'NEW' },
      { id: 'tpCup', k: 'THE EMBER CUP', say: open ? `Win ${F.length < 7 ? 'two' : 'three'} games in a row. No house rules.` : L, dim: !open, art: 'c3', tag: SAVE.cups ? 'WON ' + SAVE.cups : '' },
      { id: 'tpNight', k: 'THE LONG NIGHT', say: open ? 'Build a new deck, then play at every table.' : L, dim: !open, art: 'cLamp', tag: SAVE.night && !SAVE.night.done ? 'GOING' : SAVE.best ? 'BEST ' + SAVE.best : '' },
      { id: 'tpTricks', k: 'TABLE TRICKS', say: 'Short puzzles that teach the game.', art: 'c1', tag: `${tricksNow().filter(z => SAVE.tricks[z.name]).length}/${tricksNow().length}` },
      D].concat(HOST ? (open && HOST.shop ? [{ id: 'tpShop', k: "THE DEALER'S SHOP", say: 'Cards, cloths and chips, for embers.', art: 'xLamp', tag: TP.shop.news() ? `${TP.shop.news()} NEW` : `${HOST.embers} EMBERS`, hot: !SAVE.seen.shop || TP.shop.news() > 0 }] : []) : [], R, HOST ? [] : { id: 'tpShop', k: 'CLOTHS AND CHIPS', say: 'Choose how your table looks.', art: 'l2' }); },
    enter() { this.selT = Proto.t; playable(); if (!this.fan) { const own = SAVE.coll.filter(id => DEFS[id].sig); this.fan = shuffle(own.length > 2 ? own : ['b1', 's4', 'l4', 'c3', 'b2', 'c4']).slice(0, 3); } CardFace.fetch(this.fan.concat(this.ROWS().map(r => r.art))); CardFace.fetch(SAVE.deck); },
    go(i) { const r = this.ROWS()[i]; if (r.id === 'fields') { TPFieldsUI.show(); return; } if (r.dim) { this.deny = Proto.t; snd('deny'); return; } if (r.id === 'tpRules') Proto.screens.tpRules.from = 'tpTitle'; snd('ok'); if (HOST && /^(sit|one|three)$/.test(r.id)) { if (!playable()) Proto.go('tpDeck', { from: 'tpTitle', need: 1 }, 'cut'); else Proto.go('tpMatch', { foe: 0, fire: { one: 1, three: 3 }[r.id] || 0 }, 'flash'); return; } Proto.go(r.id, r.id === 'tpDeck' ? { from: 'tpTitle' } : null, 'cut'); },
    key(code) { if (code === 'Escape' && HOST) TPMatch.out(); else if (code === 'KeyM') TP.flipMusic(); else if (code === 'KeyO') options('tpTitle'); else if (!upDown(this, this.ROWS().length, code) && (code === 'Enter' || code === 'Space')) this.go(this.sel); },
    draw() {
      start(); const g = G0(), wide = Stage.wide, t = Proto.t; backdrop(1, wide ? '' : 'THREE POTS', Proto.age, 190, { wordN: 7 });
      // three of your cards, fanned out, breathing a little
      const lw = wide ? Math.min(330, Math.round(W * 0.52)) : W - 14, k = back(Proto.age - 0.1, 0.45), room = W - lw - 30, under = 40 + 6 * 58, tall = !wide && H - 34 - under > 90;
      if ((wide && room > 150) || tall) { TPLook.glow(wide ? lw + 14 + room / 2 : W / 2, wide ? H / 2 : under + (H - 34 - under) / 2, wide ? 190 : 150); const cx = wide ? lw + 14 + room / 2 - BW / 2 : (W - BW) / 2, cy = wide ? Math.max(26, H / 2 - BH / 2 - 4) : under + Math.max(16, (H - 34 - under - BH) / 2), dx = wide ? Math.min(56, (room - BW - 74) / 2) : Math.min(90, (W - BW) / 2 - 2);
        this.fan.forEach((id, i) => { const a = (i - 1) * 0.17 * k + Math.sin(t * 0.6 + i) * 0.008; bigCard({ id }, cx + (i - 1) * dx * k, cy + Math.abs(i - 1) * 12 + (1 - k) * 200 + Math.sin(t * 0.9 + i * 2) * 2, { still: true, rot: a }); }); }
      const y0 = head('THREE POTS'), y1 = foot(wide ? 'Three pots of chips. Win more than your opponent.' : '', [{ k: 'OPTIONS', id: 'options', click: () => options('tpTitle') }].concat(HOST ? [{ k: HOST.BACK, id: 'out', click: KEY('Escape') }] : []));
      this.sel = Math.min(this.sel, this.ROWS().length - 1); menu(this.ROWS(), 8, y0 + 4, lw, y1 - y0 - 10, this, i => this.go(i));
    },
  };

  // ---------------------------------------------------------------- the town: who to play
  const Town = {
    sel: 0, selT: -9, town: 1,
    // (the Dealer's second game is not on the list until it is open)
    // (in the game, neither is anyone who has not come to town, nor anyone you would have to beat them to reach)
    all() { const by = f => seated(f) && (!f.need || by(FOES.find(q => q.id === f.need))), L = HOST ? FOES.filter(by) : FOES; return bossOpen() ? L.concat(BOSS) : L; }, at(i) { const F = this.all()[i] || this.all()[0]; return F === BOSS ? FOES.length : FOES.indexOf(F); },
    enter() { this.selT = Proto.t; const L = this.all(), i = L.findIndex(f => !SAVE.won[f.id] && !(f.need && !SAVE.won[f.need])); if (i >= 0) this.sel = i; this.sel = Math.min(this.sel, L.length - 1); CardFace.fetch(L.map(faceOf).filter(Boolean)); },
    go(i) { const F = this.all()[i]; if (!F) return; i = this.at(i); if (F.need && !SAVE.won[F.need]) { snd('deny'); return; } if (!playable()) { Proto.go('tpDeck', { from: 'tpTown', need: 1 }, 'cut'); return; } Proto.go('tpMatch', { foe: i }, 'flash'); },
    key(code) { if (code === 'KeyB' && !bossOpen() && !window.TP_APP && !HOST) { for (const f of FOES) SAVE.won[f.id] = SAVE.won[f.id] || 1; keep(); snd('ok'); this.enter(); return; }          // (for trying the Dealer's second game: everyone in town beaten at once)
      if (code === 'Escape') Proto.go('tpTitle', null, 'wipe'); else if (!upDown(this, this.all().length, code) && (code === 'Enter' || code === 'Space')) this.go(this.sel); },
    draw() {
      start(); const wide = Stage.wide; backdrop(1, 'THE TOWN', Proto.age, 230, { wordN: 7 }); const y0 = head('PLAY'), F = foeAt(this.at(this.sel)), locked = f => !!(f.need && !SAVE.won[f.need]), side = wide ? BW + 34 : 0;
      const rule = f => (f.house && !(f.easy && !SAVE.won[f.id]) ? { id: f.house } : null), hr = !locked(F) && rule(F);
      const y1 = foot(hr && wide ? `House rule: ${houseText(hr)}` : wide ? 'The first time you beat someone, you win their card.' : (F === BOSS ? 'First win: you get his card, and the back of his cards.' : 'First win: you get their card.'), [{ k: `DECK ${(SAVE.slot || 0) + 1}`, id: 'todeck', click: () => { snd('ok'); Proto.go('tpDeck', { from: 'tpTown' }, 'cut'); } }, { k: 'BACK', click: KEY('Escape') }]);
      if (wide) { const x = W - BW - 16, own = SAVE.coll.includes(F.prize); if (stakeSeen(F)) reading({ id: F.prize }, x, H < 330 ? 14 : 20, y1, true); else this.faceDown(x, H < 330 ? 16 : 22); uiText(own ? 'YOU HAVE THIS CARD' : 'WIN THIS CARD', x + BW / 2, 12, { color: own ? HY.dim : HOT[1], align: 'center' }); }
      menu(this.all().map(f => ({ back: !stakeSeen(f), k: f.row || f.name, say: locked(f) ? `Beat ${U.proper(FOES.find(q => q.id === f.need).name)} first.` : f.trait, dim: locked(f), card: stakeSeen(f) ? f.prize : 'b1', art: faceOf(f), rule: rule(f) ? houseName(rule(f)) : '', tag: SAVE.won[f.id] ? 'WON ' + SAVE.won[f.id] : f.hard ? (f.hard > 1 ? 'VERY HARD' : 'HARD') : '', hot: f === BOSS })), 8, y0 + 4, W - side - 14, y1 - y0 - 10, this, i => this.go(i));
    },
    // (their prize is a card you should not have seen yet: it lies face down until you win it)
    faceDown(x, y) { const g = G0(), t = Proto.t, k = back(t - this.selT, 0.3), on = over(x, y, BW, BH), turn = TPFeel.calm ? 0 : Math.sin(t * 1.1) * 0.012; g.save(); g.translate(x + BW / 2, y + BH / 2 + (1 - k) * 14); g.rotate(turn); g.fillStyle = 'rgba(4,2,6,0.5)'; g.beginPath(); g.roundRect(-BW / 2 + 4, -BH / 2 + 6, BW, BH, 8); g.fill(); g.imageSmoothingEnabled = true; CardFace.put(g, CardFace.back(BW, BH, 1), -BW / 2, -BH / 2); g.imageSmoothingEnabled = false; g.restore();
      const s = 'You will see it when you win it.', w = uiTextW(s) + 22, sx = x + (BW - w) / 2, sy = y + BH - 24; slab(g, sx + 2, sy + 2, w, 15, 5, U.SHADE); slab(g, sx, sy, w, 15, 5, SLAB); uiText(s, sx + w / 2 + 2.5, sy + 10.5, { color: on ? HOT[0] : CREAM, align: 'center' }); },
  };

  // ---------------------------------------------------------------- the tricks
  const Tricks = {
    sel: 0, selT: -9, enter() { this.selT = Proto.t; const L = this.L = tricksNow(), i = L.findIndex(z => !SAVE.tricks[z.name]); this.sel = i >= 0 ? i : Math.min(this.sel, L.length - 1); }, go(i) { Proto.go('tpMatch', { trick: TRICKS.indexOf(this.L[i]) }, 'flash'); },
    key(code) { if (code === 'Escape') Proto.go('tpTitle', null, 'wipe'); else if (!upDown(this, this.L.length, code) && (code === 'Enter' || code === 'Space')) this.go(this.sel); },
    draw() {
      start(); const g = G0(), wide = Stage.wide; backdrop(1, 'TRICKS', Proto.age, 220, { wordN: 7 }); const y0 = head('TABLE TRICKS'), T = this.L, n = T.filter(q => SAVE.tricks[q.name]).length, side = wide ? 178 : 0, z = T[this.sel];
      const y1 = foot(n === T.length ? 'You solved them all.' : `${n} of ${T.length} solved.${SAVE.tricks.paid ? '' : ' Solve them all to win a card.'}`, [{ k: 'BACK', click: KEY('Escape') }]);
      if (wide) { const x = W - side - 2, h = 128; panel(x, y0 + 6, side - 10, h); uiText('YOUR CARDS', x + 14, y0 + 22, { color: HOT[2] }); z.hand.forEach((id, i) => card(g, { id }, x + 12 + i * 50, y0 + 32)); uiText(`${z.moves} move${s1(z.moves)} to win.`, x + 14, y0 + 104, { color: CREAM }); if (z.fold) uiText('You can fold in this one.', x + 14, y0 + 116, { color: HY.dim }); }
      menu(T.map((q, i) => ({ k: `${i + 1}  ${q.name}`, say: q.teach, tag: SAVE.tricks[q.name] ? 'SOLVED' : `${q.moves} MOVE${q.moves > 1 ? 'S' : ''}` })), 8, y0 + 4, W - side - (wide ? 28 : 16), y1 - y0 - 10, this, i => this.go(i));
    },
  };

  // ---------------------------------------------------------------- the long night: the draft, then the seven tables
  const Night = {
    pick: 1, flip: -9, gotT: -9, seen: false,
    fresh() { SAVE.night = { picks: [], offer: nightOffer(), wins: 0, losses: 0, done: false, paid: [] }; this.pick = 1; keep(); },
    enter(a) { const known = L => L.every(id => DEFS[id]); if (!SAVE.night || (SAVE.night.done && !(a && a.res)) || !known(SAVE.night.picks) || !known(SAVE.night.offer)) this.fresh(); else if (a && a.res) this.report(a.res); CardFace.fetch(SAVE.night.offer); },
    drafting() { return SAVE.night.picks.length < DECK_N; },
    take(i) { const N = SAVE.night; if (!this.drafting() || !N.offer[i]) return; N.picks.push(N.offer[i]);
      this.flip = Proto.t; snd('dlLay'); N.offer = this.drafting() ? nightOffer(N.picks) : []; this.pick = Math.max(0, Math.min(this.pick, N.offer.length - 1)); CardFace.fetch(N.offer); keep(); },
    report(res) { const N = SAVE.night; if (res === 'win') N.wins++; else if (res === 'lose') N.losses++;          // (a tied table is played again)
      if (N.wins >= FOES.length || N.losses >= NIGHT_LOSS) { N.done = true; SAVE.nights = (SAVE.nights || 0) + 1; SAVE.best = Math.max(SAVE.best || 0, N.wins); const L = unowned(); for (let k = 0; k < NIGHT_PAY[N.wins] && L.length; k++) { const id = prizeFrom(L); L.splice(L.indexOf(id), 1); SAVE.coll.push(id); gained(id); N.paid.push(id); } this.gotT = Proto.t; } keep(); },
    next() { const N = SAVE.night; if (N.done) { this.fresh(); snd('ok'); } else Proto.go('tpMatch', { foe: N.wins, night: true }, 'flash'); },
    key(code) { if (code === 'Escape') { Proto.go('tpTitle', null, 'wipe'); return; } const go = code === 'Enter' || code === 'Space'; if (this.drafting()) { if (/^Arrow/.test(code)) { const n = Math.max(1, SAVE.night.offer.length); this.pick = (this.pick + (code === 'ArrowLeft' || code === 'ArrowUp' ? n - 1 : 1)) % n; snd('uiMove'); } else if (go) this.take(this.pick); } else if (go) this.next(); },
    // the deck so far, in one row
    deck(y) { const g = G0(), N = SAVE.night, t = Proto.t, st = Math.min(48, (W - 20 - CW) / (DECK_N - 1)), x0 = (W - st * (DECK_N - 1) - CW) / 2, P = N.picks.slice().sort((a, b) => priceOf(a) - priceOf(b) || baseOf(a) - baseOf(b)), last = N.picks[N.picks.length - 1]; for (let j = 0; j < DECK_N; j++) { const i = (j + P.length) % DECK_N, id = P[i], x = x0 + i * st; if (!id) { g.fillStyle = 'rgba(32,24,25,0.9)'; g.fillRect(x, y, st - 3, CH); g.fillStyle = '#0f0b0c'; g.fillRect(x + 1, y + 1, st - 5, CH - 2); continue; } const k = id === last ? back(t - this.flip, 0.25) : 1; card(g, { id }, x, y - (1 - k) * 40); if (over(x, y, st, CH)) U.HOVER = { id }; tap(x, y, i < P.length - 1 ? st : CW, CH, 'nd' + i, () => { U.Peek = { c: { id }, t, stay: true }; }, { pad: 0, hold: { id } }); } },
    draw() {
      start(); const g = G0(), N = SAVE.night, t = Proto.t, wide = Stage.wide; backdrop(1, 'THE NIGHT', Proto.age, 280, { wordN: 7 }); const y0 = head('THE LONG NIGHT', { n: 2 });
      if (this.drafting()) {
        const y1 = foot(`${verb()} the card you want. You need ${DECK_N}.`, [{ k: 'LATER', id: 'later', click: KEY('Escape') }]), dy = y1 - CH - 8, say = `PICK ${N.picks.length + 1} OF ${DECK_N}`;
        this.deck(dy);
        if (wide && dy - y0 < BH + 38) { uiText(say, W - 14, 13, { color: HOT[1], align: 'right' }); const w = (W - 24) / 3, xs = (3 - N.offer.length) * (w + 4) / 2; N.offer.forEach((id, i) => { const k = back(t - this.flip - i * 0.06, 0.3), x = 8 + xs + i * (w + 4), y = y0 + 2 + (1 - k) * 50, on = this.pick === i; panel(x, y, w - 8, dy - y0 - 14, { hot: on }); U.stacked({ id }, x + 6, y - 1, w - 18, dy - y0 - 14); tap(x, y, w - 8, dy - y0 - 14, 'of' + i, () => this.take(i), { pad: 0, to: () => { this.pick = i; }, hold: { id } }); }); }
        else if (wide) { uiText(say, W - 14, 16, { color: HOT[1], align: 'right' }); const gap = Math.min(28, (W - BW * 3 - 30) / 3), x0 = (W - BW * N.offer.length - gap * (N.offer.length - 1)) / 2, y = Math.max(y0, y0 + (dy - y0 - BH - 8) - Math.max(0, (dy - y0 - BH - 50) / 2));
          N.offer.forEach((id, i) => { const x = x0 + i * (BW + gap), k = back(t - this.flip - i * 0.06, 0.3), on = this.pick === i; tap(x, y, BW, BH, 'of' + i, () => this.take(i), { to: () => { this.pick = i; }, hold: { id } }); bigCard({ id }, x, y + (1 - k) * 60 - (on ? 5 : 0), { still: true }); if (on) { g.strokeStyle = HOT[0]; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 24, y + BH + 3); g.lineTo(x + BW - 24, y + BH + 3); g.stroke(); } }); if (U.HOVER) reading(U.HOVER, W - BW - 12, 10, dy); }
        else { uiText(say, W - 8, y0 + 11, { color: HOT[1], align: 'right' }); const top = y0 + 17, rh = Math.min(128, (dy - top - 6) / 3); N.offer.forEach((id, i) => { const y = top + i * rh, k = back(t - this.flip - i * 0.06, 0.3), D = DEFS[id], S = SUIT[D.suit], z = U.zsnap(Math.min(1.75, (rh - 12) / CH)), x = 5 + (1 - k) * 80, on = Press1('of' + i), tx = x + 16 + CW * z, wd = W - tx - 16;
          panel(x, y, W - 16, rh - 8, { hot: on }); card(g, { id }, x + 8, y + (rh - 8 - CH * z) / 2, { z }); uiText(nameOf(id).toUpperCase(), tx, y + 14, { color: HOT[0] }); let yy = y + 27; const K = knackOf(id); if (K && K.text) yy = uiWrap(K.text, tx, yy, wd, { color: CREAM }, 10) + 2; for (const s of suitsOf(id)) if (yy + 8 + lines(SUIT[s].text, wd - 11) * 10 - 10 < y + rh - 8) { mark(s, tx, yy - 7, 1, SUIT[s].col); yy = uiWrap(SUIT[s].text, tx + 11, yy, wd - 11, { color: HY.dim }, 10) + 1; } tap(x, y, W - 16, rh - 8, 'of' + i, () => this.take(i), { pad: 0, hold: { id } }); }); }
        return;
      }
      // the seven tables, and how it is going
      const y1 = foot(N.done ? `Your best night: ${SAVE.best} win${s1(SAVE.best)}.` : 'If you leave a match, you lose it.', [{ k: 'BACK', click: KEY('Escape') }, { k: N.done ? 'NEW NIGHT' : 'PLAY', id: 'go', hot: true, click: () => this.next() }]), dy = y1 - CH - 8, lw = wide ? Math.min(240, W * 0.4) : W - 12, avail = (wide ? dy : dy - 100) - y0 - 8, rh = Math.min(28, avail / FOES.length); this.deck(dy);
      FOES.forEach((F, i) => { const done = i < N.wins, now = i === N.wins && !N.done, k = back(Proto.age - 0.1 - i * 0.04, 0.3), x = 6 - (1 - k) * 200, y = y0 + 6 + i * rh; slab(g, x, y, lw, rh - 4, 6, now ? HOT[3] : done ? '#2c2022' : SLAB); uiText(F.name, x + 14, y + rh / 2 + 1, { color: now ? HOT[0] : done ? HOT[2] : HY.dim }); if (done || now) uiText(done ? 'BEATEN' : 'NEXT', x + lw - 6, y + rh / 2 + 1, { color: now ? HOT[0] : HOT[2], align: 'right' }); });
      const x = wide ? lw + 26 : 6, y = wide ? y0 + 6 : y0 + 10 + rh * FOES.length, w = W - x - 14, h = (wide ? dy : dy) - y - 8; panel(x, y, w, h); uiText('WINS', x + 14, y + 17, { color: HY.dim }); num(g, N.wins, x + 42, y + 8, 1, HOT[0]); uiText('LOSSES', x + 74, y + 17, { color: HY.dim }); for (let i = 0; i < NIGHT_LOSS; i++) { g.fillStyle = i < N.losses ? '#e05a4a' : '#3a2a26'; g.fillRect(x + 114 + i * 13, y + 9, 9, 9); }
      if (N.done) { uiText(N.wins >= FOES.length ? 'YOU BEAT EVERYONE!' : 'THE NIGHT IS OVER', x + 14, y + 34, { color: HOT[1] }); if (!N.paid.length) uiText(NIGHT_PAY[N.wins] ? (HOST || stage() < 5 ? 'You have every card there is to win here for now.' : 'You already have every card.') : 'No cards this time.', x + 14, y + 46, { color: CREAM }); N.paid.forEach((id, i) => { const cx = x + 14 + i * 50, cy = y + 42 + (1 - back(t - this.gotT, 0.35)) * 30; if (cy + CH > y + h + 6) return; U.live(g, { id }, cx, cy, { lit: true }, !U.Peek, 'pd' + id); if (over(cx, cy, CW, CH)) U.HOVER = { id }; tap(cx, cy, CW, CH, 'pd' + i, () => { U.Peek = { c: { id }, t, stay: true }; }, { hold: { id } }); }); }
      else { let yy = uiWrap(`Next: ${U.proper(FOES[N.wins].name)}. ${FOES[N.wins].trait}`, x + 14, y + 34, w - 26, { color: CREAM }, 10); { const h = { id: FOES[N.wins].house }; uiText(houseName(h), x + 14, yy + 3, { color: HOT[1] }); yy = uiWrap(houseText(h), x + 14, yy + 14, w - 26, { color: CREAM }, 10); } if (yy + 20 < y + h) uiWrap(`Lose ${NIGHT_LOSS} times and the night is over. You win new cards at the end: 1 for 2 wins, 2 for 4 wins, 3 for 6 wins, 4 for all seven.`, x + 14, yy + 4, w - 26, { color: HY.dim }, 10); }
      if (wide && U.HOVER) reading(U.HOVER, W - BW - 12, 10, dy);
    },
  };
  const Press1 = id => !!(U.Press && U.Press.h && U.Press.h.id === id && !U.Press.moved);

  // ---------------------------------------------------------------- the cup: eight at the table, three rounds, lose once and you are out
  const PI2 = Math.PI / 2, Cup = {
    deny: -9, got: [], gotT: -9,
    fresh() { SAVE.cup = { rounds: [shuffle(['you'].concat(this.field()))], out: false, done: false, won: [] }; keep(); },
    // (everyone in town, eight with you. In the game, until all of them are there, a smaller one: four)
    field() { const L = FOES.filter(seated).map(f => f.id); return L.length === FOES.length ? L : shuffle(L).slice(0, 3); },
    name(id) { return id === 'you' ? 'YOU' : FOES.find(f => f.id === id).name.replace(/^THE /, ''); }, foe(id) { const F = FOES.find(f => f.id === id); return Object.assign({}, F, { deck: foeDeck(F, true) }); },
    mine() { const C = SAVE.cup, R = C.rounds[C.rounds.length - 1], i = R.indexOf('you'); return i < 0 ? null : R[i ^ 1]; },
    pay(n) { const got = []; for (let k = 0; k < n; k++) { const L = unowned(); if (!L.length) break; const id = prizeFrom(L); SAVE.coll.push(id); gained(id); SAVE.cup.won.push(id); got.push(id); } this.got = got; this.gotT = Proto.t; },
    // your match is over: play the rest of the round off the table, and set the next
    report(res) {
      const C = SAVE.cup, R = C.rounds[C.rounds.length - 1], next = [], other = (a, b) => [a, b][duel(this.foe(a), this.foe(b))]; for (let i = 0; i < R.length; i += 2) { const a = R[i], b = R[i + 1]; next.push(a === 'you' || b === 'you' ? (res === 'win' ? 'you' : a === 'you' ? b : a) : other(a, b)); }
      if (res !== 'win') C.out = true; C.rounds.push(next); if (res === 'win') this.pay(next.length === 1 ? 3 : 1); else this.got = []; if (res === 'win' && next.length === 1 && !SAVE.coll.includes('xRival')) { SAVE.coll.push('xRival'); gained('xRival'); this.reveal(); }
      while (C.out && C.rounds[C.rounds.length - 1].length > 1) { const L = C.rounds[C.rounds.length - 1], nx = []; for (let i = 0; i < L.length; i += 2) nx.push(other(L[i], L[i + 1])); C.rounds.push(nx); } if (C.rounds[C.rounds.length - 1].length === 1) { C.done = true; if (res === 'win') SAVE.cups = (SAVE.cups || 0) + 1; } keep();
    },
    enter(a) { this.nameT = null; TP.parts.hush(false); if (!SAVE.cup || (SAVE.cup.done && !(a && a.res))) this.fresh(); if (a && a.res) this.report(a.res); },
    // The first cup you win pays the rival's card, and his card is the one place his name is written (2026-12-23, the user: "id love to have his name reveal be on his card, which is Steven lol",
    // "but the rival should never have his name on anything he says except that card"). It lands as THE RIVAL; a moment later the plate says STEVEN. hush: his name is kept back until then
    nameT: null, told: 0, reveal() { this.nameT = Proto.t; this.told = 0; TP.parts.hush(true); CardFace.fetch(['xRival']); },
    unveil() { const g = G0(), s = Proto.t - this.nameT - 0.5, LAND = 0.36, SAY = 2.5, calm = TPFeel.calm, on = s >= SAY, k = calm ? 1 : Math.min(1, Math.max(0, s / LAND)), z = Math.min(1.5, Math.floor((H - 74) / BH * 4) / 4, (W - 20) / BW), cx = W / 2, cy = (H - 26) / 2 + 8, hit = calm ? 0 : Math.max(0, 1 - (s - LAND) / 0.3) * (s > LAND ? 1 : 0), jolt = calm ? 0 : on ? Math.max(0, 1 - (s - SAY) / 0.35) : hit;
      g.fillStyle = '#0b0708'; g.fillRect(0, 0, W, H); const gl = g.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * 0.6); gl.addColorStop(0, on ? '#7a3210' : '#3a1410'); gl.addColorStop(1, 'rgba(11,7,8,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      const fx = (t, L) => { if (calm || t < 0) return; g.save(); g.translate(cx, cy); g.scale(2.6, 2.6); g.translate(-cx, -cy); TPLegend.scene('xRival', cx, cy, t, L); g.restore(); };
      if (s >= LAND && this.told < 1) { this.told = 1; snd('dlTable'); TPLegend.show('xRival'); TPFeel.buzz(40); } if (on && this.told < 2) { this.told = 2; TP.parts.hush(false); snd('win'); TPLegend.show('xRival'); TPFeel.buzz(60); this.nameOn = Proto.t; }
      fx(s - LAND, 0); if (on) fx(s - SAY, 0);
      if (s > 0) { g.save(); g.globalAlpha = k; const e = k * k, zz = z * (1 + (1 - e) * 1.1 + jolt * 0.06); g.translate(cx + Math.sin(s * 70) * jolt * 4, cy - (1 - e) * 150); g.rotate((1 - e) * -0.35); g.scale(zz, zz); bigCard({ id: 'xRival' }, -BW / 2, -BH / 2, { still: true }); if (on && !calm && s < SAY + 0.5) { const u = (s - SAY) / 0.5; TPLegend._.use(g); TPLegend._.spear(-BW * 0.62, 36, BW * 0.62, 30, 15, u, TPLegend._.C.fire); TPLegend._.star(BW * 0.3 * (u * 2 - 0.4), 33, 34, u, TPLegend._.C.gold, 0); } g.restore(); }
      const y = H - 12; if (s > LAND) uiText(on ? 'HIS NAME IS STEVEN.' : 'YOU WON THE CUP, AND THIS CARD WITH IT.', cx, y - 11, { color: on ? HOT[0] : HY.dim, align: 'center' }); if (s > SAY + 0.9) uiText(`${verb()} anywhere to go on.`, cx, y, { color: HY.dim, align: 'center' }); tap(0, 0, W, H, 'steven', () => this.known(), { pad: 0 }); },
    // (a click before his name is out brings it out; the next one goes on)
    known() { const s = Proto.t - this.nameT - 0.5; if (s < 2.5) { this.nameT = Proto.t - 3; return; } if (s < 3) return; this.nameT = null; TP.parts.hush(false); this.gotT = Proto.t; snd('ok'); },
    next() { if (SAVE.cup.done) { this.fresh(); this.got = []; snd('ok'); return; } if (!playable()) { Proto.go('tpDeck', { from: 'tpCup', need: 1 }, 'cut'); return; } Proto.go('tpMatch', { foe: FOES.findIndex(f => f.id === this.mine()), cup: true }, 'flash'); },
    key(code) { if (this.nameT != null) { this.known(); return; } if (code === 'Escape') Proto.go('tpTitle', null, 'wipe'); else if (code === 'Enter' || code === 'Space') this.next(); },
    seat(id, r, x, y, w, h) { const g = G0(), C = SAVE.cup, you = id === 'you', nx = C.rounds[r + 1], lost = id && nx && !nx.includes(id), foe = id && !C.done && r === C.rounds.length - 1 && id === this.mine(); slab(g, x + 3, y + 3, w, h, 5, SHADE); slab(g, x, y, w, h, 5, !id ? SLAB : you ? (lost ? '#3a1c10' : HOT[3]) : lost ? SLAB : foe ? '#5a2014' : '#2c2022'); if (foe) uiText('NEXT', x + w - 5, y + h / 2 + 3, { color: HOT[1], align: 'right' }); if (id) uiText(this.name(id), x + 11, y + h / 2 + 3, { color: lost ? '#7a6a62' : you ? HOT[0] : CREAM }); return !lost && !!nx; },
    // the cup itself, over the place where the winner's name goes: grey until someone has won it, burning if it was you
    trophy(x, y, z, lit) {
      const B = TPLegend._, K = lit ? B.C.gold : ['#120d0e', '#2a2022', '#3c3032', '#564648', '#7a686a'], t = Proto.t, P = Q => Q.map(([a, b]) => [x + a * z, y + b * z]), g = G0(); B.use(g); if (lit) { const r = g.createRadialGradient(x, y - 8 * z, 2, x, y - 8 * z, 46 * z); r.addColorStop(0, 'rgba(224,110,30,0.55)'); r.addColorStop(1, 'rgba(224,110,30,0)'); g.fillStyle = r; g.fillRect(x - 50 * z, y - 56 * z, 100 * z, 100 * z); B.flames([[x - 7 * z, y - 13 * z, 20 * z, 11 * z, 1], [x + 7 * z, y - 13 * z, 19 * z, 11 * z, 2], [x, y - 13 * z, 29 * z, 14 * z, 3]], t, B.C.fire); }
      for (const m of [-1, 1]) { const H = []; for (let i = 0; i <= 10; i++) { const a = -PI2 + i / 10 * Math.PI * 1.05; H.push([m * (12 + Math.cos(a) * 9), -7 + Math.sin(a) * 8]); } B.path(P(H), K[0], 4.4 * z); B.path(P(H), K[2], 2.6 * z); B.path(P(H), K[3], 0.9 * z); }
      B.lined(P([[-9, 20], [9, 20], [11, 25], [-11, 25]]), K[1], K[0]); B.lined(P([[-2.4, 9], [2.4, 9], [3, 15], [7, 20], [-7, 20], [-3, 15]]), K[2], K[0]); B.lined(P([[-15, -15], [15, -15], [14, -3], [10, 5], [4, 10], [-4, 10], [-10, 5], [-14, -3]]), K[2], K[0]); B.poly(P([[-12, -13], [-5, -13], [-6, 4], [-9, 2], [-12, -4]]), K[3]); B.poly(P([[-10.6, -12.4], [-8.4, -12.4], [-8.8, -1], [-10.4, -4]]), K[4]);
      for (const [a, b] of [[0, -8.5], [-3.6, -2.4], [3.6, -2.4]]) B.disc(x + a * z, y + b * z, 2.3 * z, lit ? B.C.fire[1] : K[1]);          // (three pots)
      B.lined(P([[-16.5, -17], [16.5, -17], [16.5, -14], [-16.5, -14]]), K[3], K[0]);
    },
    draw() {
      start(); if (this.nameT != null) { this.unveil(); return; } const g = G0(), C = SAVE.cup, age = Proto.age, t = Proto.t, wide = Stage.wide, N0 = C.rounds[0].length, RN = Math.log2(N0), ROUND = N0 < 8 ? ['ROUND 1', 'THE FINAL'] : ['ROUND 1', 'ROUND 2', 'THE FINAL']; backdrop(1, 'THE CUP', age, 250, { wordN: 7 }); const y0 = head('THE EMBER CUP', { n: 2 });
      const say = C.done ? (C.out ? 'You are out. You can start a new cup.' : `You won the cup!${SAVE.cups > 1 ? ` That is ${SAVE.cups} so far.` : ''}`) : !deckOk() ? 'Your deck is not ready yet.' : `You play ${U.proper(this.foe(this.mine()).name)} next. No house rules. Lose once and you are out.`, y1 = foot(say, [{ k: 'BACK', click: KEY('Escape') }, { k: C.done ? 'NEW CUP' : deckOk() ? 'PLAY' : 'FIX DECK', id: 'go', hot: true, click: () => this.next() }]);
      if (wide) { const gap = 26, cw = Math.min(150, (W - 24 - gap * 3) / 4), top = y0 + 16, hh = (y1 - top - 6) * (N0 < 8 ? 0.7 : 1), h0 = Math.min(22, hh / 8 - 5), X = r => 10 + r * (cw + gap), Y = (r, i) => top + (i + 0.5) * (hh / (N0 >> r)) - h0 / 2;
        for (let r = 0; r <= RN; r++) { if (ROUND[r]) uiText(ROUND[r], X(r) + 6, top - 4, { color: r === C.rounds.length - 1 ? HOT[1] : HY.dim }); for (let i = 0; i < N0 >> r; i++) { const id = C.rounds[r] && C.rounds[r][i], k = back(age - 0.1 - r * 0.1 - i * 0.02, 0.3), x = X(r) + (1 - k) * 60, y = Y(r, i); if (r < RN) { const my = Y(r + 1, i >> 1) + h0 / 2, cy = y + h0 / 2, on = id && C.rounds[r + 1] && C.rounds[r + 1].includes(id); g.fillStyle = on ? HOT[2] : '#3a2a2a'; g.fillRect(x + cw, cy, 12, 1); g.fillRect(x + cw + 12, Math.min(cy, my), 1, Math.abs(my - cy) + 1); g.fillRect(x + cw + 12, my, gap - 12, 1); } this.seat(id, r, x, y, cw, h0); if (r === RN && id) uiText(id === 'you' ? 'YOU WIN THE CUP' : 'WINS THE CUP', x + 6, y - 5, { color: id === 'you' ? HOT[1] : HY.dim }); } } }
      else { const w = (W - 26) / 2, hr = Math.min(38, (y1 - y0 - 70) / 7.6); let y = y0 + 12; for (let r = 0; r < RN; r++) { uiText(ROUND[r], 8, y + 6, { color: r === C.rounds.length - 1 ? HOT[1] : HY.dim }); y += 10; for (let i = 0; i < N0 / 2 >> r; i++) { const R = C.rounds[r] || []; this.seat(R[i * 2], r, 5, y, w, hr - 5); uiText('v', W / 2, y + hr / 2, { color: HY.dim, align: 'center' }); this.seat(R[i * 2 + 1], r, W - w - 9, y, w, hr - 5); y += hr; } y += 6; } }
      if (wide) { const cw = Math.min(150, (W - 24 - 78) / 4), mid = y0 + 16 + (y1 - y0 - 22) / 2, won = C.done && !C.out, k = back(age - 0.45, 0.4); this.trophy(W - 14 - cw / 2, mid - 62 + (1 - k) * 30, 1.25, won); }
      if (this.got.length) { const n = this.got.length, sp = wide ? 45 : 50, w = wide ? Math.max(118, n * sp + 14) : Math.max(150, n * 50 + 24), x = W - w - (wide ? 6 : 10), y = y1 - CH - 34; panel(x, y, w, CH + 26); uiText(n > 1 ? `YOU WON ${n} CARDS` : 'YOU WON A CARD', x + 14, y + 12, { color: HOT[1] }); this.got.forEach((id, i) => { const cx = x + (wide ? 9 : 14) + i * sp, cy = y + 18; U.live(g, { id }, cx, cy, { lit: true }, !U.Peek, 'gt' + id); if (over(cx, cy, CW, CH)) U.HOVER = { id }; tap(cx, cy, CW, CH, 'gt' + i, () => { U.Peek = { c: { id }, t, stay: true }; }, { hold: { id } }); }); }
      if (wide && U.HOVER) reading(U.HOVER, W / 2 - BW, 8, y1);
    },
  };

  // ---------------------------------------------------------------- your deck: the twelve on top, every card you have below
  // (2026-12-23, the user: "make it more easy to understand/sort") You can put the cards in order; beside them stands how many you have of each suit and at each price; what you have just won is marked NEW until
  // you have read it; there are three decks to switch between; and if your deck is full, the card you want asks which one comes out for it, so a swap is two clicks and no counting
  const SORT = [['suit', 'SUIT'], ['mana', 'MANA'], ['num', 'NUMBER'], ['sig', 'SPECIAL'], ['new', 'NEW']], SUITS = ['blade', 'cup', 'leaf', 'stone'], TIERS = ['two', 'legend', 'rare'], DECKS = 3, isNew = id => !!(SAVE.fresh && SAVE.fresh[id]), gained = id => { (SAVE.fresh = SAVE.fresh || {})[id] = 1; }, newN = () => SAVE.coll.filter(isNew).length;
  // deckAt: the cards of one of your three decks. deckTo: that one is in front of you from now on. playable: is there a deck to play with? If yours is not finished, the first that is comes out
  const deckAt = k => (k === (SAVE.slot || 0) ? SAVE.deck : (SAVE.decks || [])[k]) || [], other = () => [0, 1, 2].find(k => deckAt(k).length === DECK_N);
  const deckTo = k => { const L = SAVE.decks = SAVE.decks || []; L[SAVE.slot || 0] = SAVE.deck.slice(); SAVE.slot = k; SAVE.deck = (L[k] || []).slice(); keep(); }, playable = () => { if (deckOk()) return true; const k = other(); if (k == null) return false; deckTo(k); return true; };
  // (low: the cheapest first, as a deck lies in its row)
  const low = (a, b) => priceOf(a) - priceOf(b) || baseOf(a) - baseOf(b) || SUITS.indexOf(DEFS[a].suit) - SUITS.indexOf(DEFS[b].suit);
  const short = () => `You need ${DECK_N} cards to play. Put in ${DECK_N - SAVE.deck.length} more, or let the game build a deck.`;
  const Deck = {
    deny: -9, flip: {}, suit: null, at: null, atT: -9, swap: null, swapT: -9, from: 'tpTitle',
    // (a: { put: a card you have just won, from: the screen to go back to })
    enter(a) { CardFace.fetch(SAVE.coll.slice(0, 24)); if (!SORT.some(q => q[0] === SAVE.sort)) SAVE.sort = 'suit'; if (a) this.from = a.from || 'tpTitle'; this.swap = null; this.undo = null; if (a && a.need) { this.deny = Proto.t; this.why = short(); } if (a && a.put) { this.suit = null; if (!SAVE.deck.includes(a.put)) this.toggle(a.put); } },
    mine() {
      const by = SAVE.sort || 'suit', suit = id => SUITS.indexOf(DEFS[id].suit), tier = id => (DEFS[id].sig ? TIERS.indexOf(DEFS[id].tier) : 9), got = id => SAVE.coll.indexOf(id), plain = (a, b) => suit(a) - suit(b) || baseOf(a) - baseOf(b) || (DEFS[a].sig ? 1 : 0) - (DEFS[b].sig ? 1 : 0);
      const F = { suit: plain, mana: (a, b) => priceOf(a) - priceOf(b) || plain(a, b), num: (a, b) => baseOf(a) - baseOf(b) || plain(a, b), sig: (a, b) => tier(a) - tier(b) || plain(a, b), new: (a, b) => isNew(b) - isNew(a) || got(b) - got(a) }[by] || plain; return SAVE.coll.filter(id => !this.suit || suitsOf(id).includes(this.suit)).slice().sort(F);
    },
    sortBy(k) { SAVE.sort = k; keep(); if (list.deck) list.deck.y = 0; this.sortT = Proto.t; snd('uiMove'); },
    // three decks, and the last two start empty. The one you are looking at is the one you play with, once it is finished
    use(k) { if (k === (SAVE.slot || 0)) return; deckTo(k); const n = SAVE.deck.length; this.swap = null; this.at = null; this.made = deckOk() ? `This is deck ${k + 1}. You play with this one now.` : ''; this.madeT = n ? Proto.t : -9; this.deny = -9; SAVE.deck.forEach((id, i) => { this.flip[id] = Proto.t + i * 0.02; }); snd('dlLay'); },
    // every card out at once, to start again. The same button puts them back, until you put another card in
    canUndo() { const u = this.undo; return !SAVE.deck.length && !!u && u.slot === (SAVE.slot || 0); },
    clear() {
      const D = SAVE.deck, n = D.length; if (n) { this.undo = { slot: SAVE.slot || 0, deck: D.slice() }; if (n === DECK_N) SAVE.last = D.slice(); SAVE.deck = []; this.made = `${n === 1 ? 'Your card is' : `All ${n} cards are`} out. Press UNDO to put ${n === 1 ? 'it' : 'them'} back.`; snd('dlSquare'); }
      else if (this.canUndo()) { SAVE.deck = this.undo.deck; this.undo = null; this.made = 'Your cards are back.'; SAVE.deck.forEach((id, i) => { this.flip[id] = Proto.t + i * 0.02; }); snd('dlLay'); } else { snd('deny'); return; }
      this.at = null; this.deny = -9; this.madeT = Proto.t; keep();
    },
    toggle(id) {
      const D = SAVE.deck, i = D.indexOf(id); if (this.swap) { if (id === this.swap) this.cancel(); else if (i >= 0) this.trade(id); else this.ask(id); return; }
      if (i >= 0) D.splice(i, 1); else if (D.length >= DECK_N) { this.ask(id); return; } else D.push(id); this.undo = null; this.flip[id] = Proto.t; this.at = id; snd('dlSquare'); keep();
    },
    // your deck is full: which card comes out for this one?
    ask(id) { this.swap = this.at = id; this.swapT = this.atT = Proto.t; this.madeT = this.deny = -9; snd('uiMove'); }, cancel() { this.swap = null; snd('uiBack'); },
    trade(out) {
      const id = this.swap; SAVE.deck.splice(SAVE.deck.indexOf(out), 1, id); this.swap = null; this.flip[id] = this.flip[out] = Proto.t; this.at = id; this.made = `${nameOf(id)} is in your deck now. ${nameOf(out)} is out.`; this.madeT = Proto.t; snd('dlLay'); keep();
    },
    // (a finger reads first and puts it in on the second tap, or with the button; a mouse has already read it by pointing)
    press(id) { if (Stage.touch && this.at !== id) { this.at = id; snd('uiMove'); return; } this.toggle(id); },
    plans() { snd('ok'); Proto.go('tpPlans', null, 'cut'); },
    // (you can leave with a deck half made: it is kept, and you play with one that is finished. With none, the town and the cup send you back here)
    done() { if (this.swap) { this.cancel(); return; } playable(); keep(); Proto.go(this.from, null, 'wipe'); },
    key(code) { if (code === 'KeyA' && !HOST) { for (const id of FULL) if (!SAVE.coll.includes(id)) SAVE.coll.push(id); keep(); snd('ok'); return; }          // (for trying cards: every card at once)
      if (code === 'KeyB') { this.plans(); return; } if (/^Digit[123]$/.test(code)) { this.use(+code.slice(5) - 1); return; }
      if (code === 'Escape') { this.done(); return; } const L = this.swap ? SAVE.deck.slice().sort(low) : this.mine(), i = L.indexOf(this.at), n = this.swap ? 1 : this.cols || 8; if (/^Arrow/.test(code)) { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[code]; this.at = L[clamp(i < 0 ? 0 : i + d, 0, L.length - 1)]; this.atT = Proto.t; snd('uiMove'); } else if ((code === 'Enter' || code === 'Space') && this.at) this.toggle(this.at); },
    // a small tab: on, or not. Returns its width
    tab(word, x, y, w, on, id, f) { const g = G0(), ov = over(x, y, w, 14); slab(g, x, y, w - 4, 14, 3, on ? HOT[3] : ov ? '#2c2022' : SLAB); if (on) { g.fillStyle = HOT[1]; g.fillRect(x, y + 13, w - 4, 1); } uiText(word, x + (w - 4) / 2 + 1, y + 10, { color: on ? HOT[0] : ov ? CREAM : HY.dim, align: 'center' }); tap(x, y, w - 1, 14, id, f, { pad: 2 }); return w; },
    // what your deck is made of: how many of each suit (a card of two suits is counted in both), and how many cards at each price
    parts() { const D = SAVE.deck, n = {}; for (const id of D) n[priceOf(id)] = (n[priceOf(id)] || 0) + 1; return { n, top: Math.max(6, ...D.map(priceOf)), most: Math.max(4, ...Object.values(n)), of: SUITS.map(s => D.filter(id => suitsOf(id).includes(s)).length) }; },
    mix(x, y, w, h) {
      const g = G0(), { n, top, most, of } = this.parts(), U1 = U.HOVER && SAVE.deck.includes(U.HOVER.id) ? U.HOVER.id : null, look = U1 ? priceOf(U1) : 0;
      uiText('YOUR SUITS', x, y + 8, { color: HY.dim }); SUITS.forEach((s, i) => { const q = w / 4, bx = Math.round(x + i * q), k = of[i]; slab(g, bx, y + 13, q - 3, 14, 3, k ? SUIT[s].col : '#241a1a'); mark(s, bx + 4, y + 15, 1, k ? SUIT[s].ink : '#6a5a54'); uiText(String(k), bx + q - 9, y + 23, { color: k ? SUIT[s].ink : '#7a6a62', align: 'center' }); });
      uiText('WHAT THEY COST', x, y + 41, { color: HY.dim }); const y1 = y + h - 13, room = y1 - (y + 58), cw = w / top; for (let c = 1; c <= top; c++) { const k = n[c] || 0, bw = Math.min(14, Math.floor(cw - 3)), bx = Math.round(x + (c - 1) * cw + (cw - bw) / 2), B = this.bars = this.bars || {}, to = room * k / most; B[c] = B[c] == null ? to : B[c] + (to - B[c]) * 0.22; const bh = Math.round(B[c]); if (bh > 0) { g.fillStyle = INK; g.fillRect(bx - 1, y1 - bh - 1, bw + 2, bh + 1); TPGems.bar(g, bx, y1 - bh, bw, bh, look === c); } else { g.fillStyle = '#3a2a40'; g.fillRect(bx, y1 - 1, bw, 1); }
        uiText(String(k), bx + bw / 2 + 0.5, y1 - bh - 4, { color: k ? CREAM : '#6a5a54', align: 'center' }); TPGems.label(g, c, bx + bw / 2, y1 + 1, k); }
    },
    draw() {
      start(); const g = G0(), D = SAVE.deck, wide = Stage.wide, t = Proto.t, V = verb(); backdrop(1, 'DECK', Proto.age, 260, { wordN: 8 }); let y0 = head('YOUR DECK', { n: 2 }); const bad = t - this.deny < 3, okN = D.length === DECK_N, side = wide ? BW + 22 : 0, gw = W - side - 10, Q = this.swap;
      const alt = okN ? null : other(), till = alt == null ? '' : ` Until then you play with deck ${alt + 1}.`;
      const say = bad ? this.why : Q ? `${V} the card to take out for ${nameOf(Q)}.` : t - (this.madeT || -9) < 6 ? this.made : this.with ? `A star means it works well with ${nameOf(this.with)}.` : !D.length ? `Deck ${(SAVE.slot || 0) + 1} is empty. Put in ${DECK_N} cards, or let the game build a deck.${till}` : !okN ? `You need ${DECK_N} cards. Put in ${DECK_N - D.length} more.${till}` : Stage.touch ? 'Tap a card to read it. Tap it again to put it in your deck or take it out.' : 'Click a card to put it in your deck or take it out.';
      const y1 = foot(say, Q ? [{ k: 'CANCEL', id: 'done', click: () => this.cancel() }] : [{ k: this.canUndo() ? 'UNDO' : 'REMOVE ALL', id: 'clear', off: !D.length && !this.canUndo(), click: () => this.clear() }, { k: 'BUILD FOR ME', id: 'plans', click: () => this.plans() }, { k: 'DONE', id: 'done', hot: deckOk(), click: () => this.done() }], { deny: this.deny }), rx = gw + 2;
      uiText('CARDS', rx - 2, 12, { color: HY.dim, align: 'right' }); num(g, `${D.length}/${DECK_N}`, rx - 2, 15, 1, okN ? HOT[0] : BAD, { align: 'right' });
      // the three decks: beside the name of the screen, or under it on a tall one
      { const w = wide ? Math.min(52, (gw - 270) / 3) : (W - 8) / DECKS, x0 = wide ? 168 : 5, y = wide ? 12 : y0; for (let k = 0; k < DECKS; k++) this.tab(w < 44 ? String(k + 1) : `DECK ${k + 1}`, x0 + k * w, y, w, (SAVE.slot || 0) === k, 'slot' + k, () => this.use(k)); if (!wide) y0 += 16; }
      const read = Q ? null : this.with;          // (the card being read, from the last picture)
      const tag = (x, y) => { slab(g, x + 1, y + 1, 26, 10, 2, INK); slab(g, x, y, 26, 10, 2, HOT[1]); U.barText('NEW', x + 5, y + 8, '#3a120a'); };
      // the twelve (lifted while one of them has to go)
      const own = D.slice().sort(low), st = Math.min(CW + 3, (gw - 8 - CW) / (DECK_N - 1)), dy = y0 + 4; if (Q) { g.fillStyle = 'rgba(224,160,64,0.13)'; g.fillRect(2, dy - 4, gw + 2, CH + 8); }
      for (let i = 0; i < DECK_N; i++) { const id = own[i], x = 6 + i * st, w = i === own.length - 1 ? CW : st; if (!id) { g.fillStyle = 'rgba(42,30,28,0.9)'; g.fillRect(x, dy, st - 3, CH); g.fillStyle = '#0f0b0c'; g.fillRect(x + 1, dy + 1, st - 5, CH - 2); continue; } const ov = over(x, dy, w, CH), sel = this.at === id && (Stage.touch || t - this.atT < 9), rise = Q ? 2 + Math.round(1.4 * Math.sin(t * 5 - i * 0.6)) : 0; U.live(g, { id }, x, dy - (ov ? 3 : 0) - rise - (1 - ease(t - (this.flip[id] || -9), 0.2)) * 14, { sel }, ov && !U.Peek, 'in' + id); if (read && goes(read, id)) star(x + (st < 30 ? 6 : 15), dy + (st < 30 ? 21 : 3)); if (ov) U.HOVER = { id }; tap(x, dy, w, CH, 'in' + id, () => this.press(id), { pad: 0, hold: { id } }); }
      // which suit to look at, and in what order. While a card waits to go in: the question
      const ty = dy + CH + 7, one = gw > 430; let gy = ty + 20;
      if (Q) { const k = back(t - this.swapT, 0.22), s = `WHICH CARD COMES OUT FOR ${nameOf(Q).toUpperCase()}?`; blade(g, Math.round(2 - (1 - k) * 60), ty, gw - 2, 17, 5, 0, j => (j > 14 ? HOT[1] : HOT[3])); uiText(s, gw / 2, ty + 11, { color: HOT[0], align: 'center' }); for (const m of [-1, 1]) { const ax = Math.round(gw / 2 + m * (uiTextW(s) / 2 + 12)), ay = ty + 4 - (Math.sin(t * 6) > 0 ? 1 : 0); g.fillStyle = HOT[0]; for (let r = 0; r < 4; r++) g.fillRect(ax - r, ay + r, r * 2 + 1, 1); g.fillRect(ax - 1, ay + 4, 3, 4); } }
      else {
        const tw0 = one ? Math.floor(gw * 0.52) : gw - 2, tabs = [null].concat(SUITS), t0 = 32, t1 = (tw0 - 4 - t0) / 4; tabs.forEach((s, i) => { const on = this.suit === s, tw = i ? t1 : t0, x = 4 + (i ? t0 + (i - 1) * t1 : 0), S = s && SUIT[s], ov = over(x, ty, tw - 3, 16); slab(g, x, ty, tw - 5, 16, 4, on ? (S ? S.col : HOT[3]) : ov ? '#2c2022' : SLAB); if (S && !on) { g.fillStyle = S.col; g.fillRect(x, ty + 15, tw - 5, 1); } const n = s ? D.filter(id => suitsOf(id).includes(s)).length : 0, full = s ? S.name.toUpperCase() + (n ? ' ' + n : '') : 'ALL', word = s && n && uiTextW(full) + 13 >= tw - 5 ? String(n) : full, ink = on ? (S ? S.ink : HOT[0]) : HY.dim, wd = uiTextW(word), fit1 = !s || wd + 13 < tw - 5; if (s) mark(s, fit1 ? x + (tw - wd - 12) / 2 : x + tw / 2 - 5, ty + 4, 1, on ? S.ink : U.SUITCOL[s]); if (fit1) uiText(word, x + (tw - wd) / 2 + (s ? 5 : 0), ty + 11, { color: ink }); tap(x, ty, tw - 3, 16, 'tab' + i, () => { this.suit = s; if (list.deck) list.deck.y = 0; snd('uiMove'); }, { pad: 2 }); });
        const lab = 'SORT BY', lw = uiTextW(lab) + 6, sx = one ? tw0 + 8 : 6, sy = one ? ty + 1 : ty + 20, room = gw - sx - lw, wd = SORT.map(q => uiTextW(q[1]) + 13), all = wd.reduce((a, b) => a + b, 0), k = Math.max(1, Math.min(1.35, room / all)); uiText(lab, sx, sy + 10, { color: HY.dim }); let x = sx + lw; SORT.forEach(([id, word], i) => { const w = wd[i] * k; this.tab(word, x, sy, w, (SAVE.sort || 'suit') === id, 'sort' + id, () => this.sortBy(id)); if (id === 'new' && newN()) { g.fillStyle = HOT[1]; g.fillRect(x + w - 9, sy + 2, 3, 3); } x += w; }); if (!one) gy += 17;
      }
      // all of them
      const L = this.mine(), rh1 = wide ? 0 : 66, gh = y1 - gy - rh1 - 2, n = this.cols = Math.max(4, Math.floor((gw - 6) / (CW + 5))), cs = (gw - 8) / n, rows = Math.ceil(L.length / n), S = list('deck', 0, gy, gw + 4, gh, rows * 66 + 8), sa = t - (this.sortT || -9);
      const top = []; L.forEach((id, i) => { const x = 5 + (i % n) * cs, y = gy + 6 + Math.floor(i / n) * 66 - S.y; if (y > gy + gh || y + 66 < gy) return; const inD = D.includes(id), ov = over(x, y, CW, CH), k = back(Math.min(Proto.age - 0.05 - i * 0.008, sa - i * 0.006), 0.3), yy = y + (1 - k) * 60, sel = this.at === id && (Stage.touch || t - this.atT < 9), f = () => { U.live(g, { id }, x, yy, { dim: inD || Q && Q !== id, sel }, (ov || sel) && !U.Peek, 'dk' + id); if (inD) { slab(g, x + 2, yy + 22, CW - 8, 12, 3, INK); uiText('IN', x + CW / 2 + 1, yy + 31, { color: HOT[1], align: 'center' }); } if (isNew(id)) tag(x + CW - 25, yy + CH - 12 - (Math.sin(t * 5) > 0 ? 1 : 0)); if (read && goes(read, id)) star(x + CW - 11, yy + 3); }; if (ov || sel) top.push(f); else f(); if (ov) U.HOVER = { id }; tap(x, y, CW, CH, 'dk' + id, () => this.press(id), { pad: 0, hold: { id } }); }); for (const f of top) f(); S.done();
      if (this.at && !Q && Proto.t - this.atT < 0.1) { const r = Math.floor(L.indexOf(this.at) / n) * 66; if (r < S.y) S.y = r; else if (r + 66 > S.y + gh) S.y = Math.min(S.max, r + 72 - gh); }
      const c = U.HOVER || (this.at && (Stage.touch || Q || t - this.atT < 9) ? { id: this.at } : null) || (Q ? { id: Q } : null); this.with = c && !U.Peek ? c.id : null;
      // (once you have read it, it is not new any more)
      if (c && c.id !== this.readId) { this.readId = c.id; this.readT = t; } if (c && isNew(c.id) && !Q && t - this.readT > 1.2) { delete SAVE.fresh[c.id]; keep(); }
      const word = c && (Q ? (c.id === Q ? 'CANCEL' : D.includes(c.id) ? 'TAKE OUT' : 'THIS ONE') : D.includes(c.id) ? 'TAKE OUT' : 'PUT IN'), put = (x, y, w, h) => btn(x, y, w, h, word, { id: 'put', hot: word !== 'CANCEL', click: () => this.toggle(c.id) });
      if (wide) { const x = W - BW - 10; if (c) { reading(c, x, 4, y1 - (Stage.touch ? 28 : 0), Stage.touch || !U.HOVER); if (Stage.touch && word !== 'CANCEL') put(x, y1 - 26, BW, 22); } else { const h = Math.min(150, y1 - 120); panel(x - 4, 8, BW + 6, h + 20, { hot: false }); this.mix(x + 7, 16, BW - 16, h); const yy = uiWrap(Stage.touch ? 'Tap a card to read it.' : 'Point at a card to read it. Right-click it to see its whole picture.', x + 2, h + 48, BW - 8, { color: CREAM }, 10); uiWrap('A star shows which cards work well with it.', x + 2, yy + 4, BW - 8, { color: HY.dim }, 10); } }
      else { const ry = y1 - rh1 + 1, bw = 62; if (c) { const b = word !== 'CANCEL'; readout(c, 3, ry, W - (b ? bw : 0) - 12, rh1 - 6); if (b) put(W - bw - 4, ry, bw, rh1 - 7); } else { panel(3, ry, W - 12, rh1 - 6, { hot: false }); this.mixLow(12, ry + 3, W - 32, rh1 - 12); } }
    },
    // the same in the narrow strip of a tall screen: the bars at the left, how to do it at the right
    mixLow(x, y, w, h) { const g = G0(), { n, top, most, of } = this.parts(), bw = 11, st = 15, y1 = y + h - 12, room = y1 - y - 9; for (let c = 1; c <= top; c++) { const k = n[c] || 0, bx = Math.round(x + (c - 1) * st), bh = Math.round(room * k / most); if (bh) { g.fillStyle = INK; g.fillRect(bx - 1, y1 - bh - 1, bw + 2, bh + 1); TPGems.bar(g, bx, y1 - bh, bw, bh); } else { g.fillStyle = '#3a2a40'; g.fillRect(bx, y1 - 1, bw, 1); } if (k) uiText(String(k), bx + bw / 2 + 0.5, y1 - bh - 3, { color: CREAM, align: 'center' }); TPGems.label(g, c, bx + bw / 2, y1 + 1, k); }
      const tx = x + top * st + 8, tw = w - (tx - x); uiWrap('What your cards cost.', tx, y + 8, tw, { color: CREAM }, 10); SUITS.forEach((s, i) => { const q = Math.min(30, tw / 4), bx = Math.round(tx + i * q), k = of[i]; slab(g, bx, y1 - 5, q - 3, 14, 3, k ? SUIT[s].col : '#241a1a'); mark(s, bx + 3, y1 - 3, 1, k ? SUIT[s].ink : '#6a5a54'); uiText(String(k), bx + q - 8, y1 + 5, { color: k ? SUIT[s].ink : '#7a6a62', align: 'center' }); }); },
  };

  // the mark on a card that works with the one you are reading
  const STAR = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'], star = (x, y) => { const g = G0(), up = Math.max(0, Math.sin(Proto.t * 5)) * 1; x = Math.round(x); y = Math.round(y - up); g.fillStyle = INK; g.beginPath(); g.arc(x + 3.5, y + 3.7, 6.2, 0, 7); g.fill(); STAR.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') { g.fillStyle = j < 3 ? HOT[0] : HOT[1]; g.fillRect(x + i, y + j, 1, 1); } })); };

  // ---------------------------------------------------------------- a deck made for you: five plans, and the one you had before
  // (2026-12-23, the user: "it should be, click and see, and then press bottom right confirm button instead of clicking and automatically choosing")
  const Plans = {
    sel: 0, selT: -9, picks: true,
    ROWS() { return PLANS.map(P => ({ id: P.id, k: P.name, say: P.say, card: this.D[P.id] ? TP.plans.keyOf(P.id, this.D[P.id]) : P.card, ids: this.D[P.id] })).concat(SAVE.last ? [{ id: 'last', k: 'MY LAST DECK', say: 'Put back the deck you had before.', card: SAVE.last.slice().sort((a, b) => worthOf(b) - worthOf(a))[0], ids: SAVE.last }] : []); },
    enter() { this.selT = Proto.t; this.D = {}; for (const P of PLANS) this.D[P.id] = build(P.id); this.sel = Math.min(this.sel, PLANS.length - 1); for (const r of this.ROWS()) CardFace.fetch(r.ids || []); },
    go(i) { const r = this.ROWS()[i]; if (!r || !r.ids) { snd('deny'); return; } const was = SAVE.deck.slice(), same = was.length === r.ids.length && was.every(id => r.ids.includes(id)); if (!same) { SAVE.last = was.length === DECK_N ? was : SAVE.last; SAVE.deck = r.ids.slice(); keep(); } const Q = Proto.screens.tpDeck; Q.undo = null; Q.made = r.id === 'last' ? 'You have your last deck back.' : 'Your new deck is ready. Change any card you like.'; Q.madeT = Proto.t + 0.3; Q.at = null; snd('dlLay'); Proto.go('tpDeck', null, 'cut'); },
    key(code) { if (code === 'Escape') Proto.go('tpDeck', null, 'cut'); else if (!upDown(this, this.ROWS().length, code) && (code === 'Enter' || code === 'Space')) this.go(this.sel); },
    draw() {
      start(); const g = G0(), wide = Stage.wide, t = Proto.t; backdrop(1, 'PLANS', Proto.age, 280, { wordN: 8 }); const y0 = head('BUILD FOR ME', { n: 2 }), R = this.ROWS(), r = R[Math.min(this.sel, R.length - 1)], ids = (r.ids || []).slice().sort(low), y1 = foot(`${verb()} a plan to see its deck. ${SAVE.deck.length ? 'Confirm to replace the cards in' : 'Confirm to put it in'} deck ${(SAVE.slot || 0) + 1}.`, [{ k: 'BACK', click: KEY('Escape') }, { k: 'CONFIRM', id: 'confirm', hot: true, off: !r.ids, click: () => this.go(this.sel) }]);
      const sh = CH + 18, sy = y1 - sh - 2, st = Math.min(CW + 3, (W - 16 - CW) / (DECK_N - 1)), x0 = (W - st * (DECK_N - 1) - CW) / 2; menu(R, 8, y0 + (wide ? 8 : 4), W - 14 - (wide ? BW + 34 : 0), sy - y0 - (wide ? 14 : 8), this, i => this.go(i)); if (wide && r.card) { reading({ id: r.card }, W - BW - 16, 16, sy - 6, true); slab(g, W - BW / 2 - 60, 3, 88, 13, 4, INK); uiText('ITS KEY CARD', W - BW / 2 - 16, 12, { color: HOT[1], align: 'center' }); }
      g.fillStyle = 'rgba(11,8,9,0.85)'; g.fillRect(0, sy - 3, W, sh + 4); uiText('THIS DECK', x0, sy + 7, { color: HOT[1] });
      const early = ids.filter(c => priceOf(c) <= 2).length;
      if (ids.length) uiText(early + (early === 1 ? ' CARD COSTS' : ' CARDS COST') + ' 1-2 MANA', W - x0, sy + 7, { color: HY.dim, align: 'right' });
      ids.forEach((id, i) => { const w = i === ids.length - 1 ? CW : st, x = x0 + i * st, y = sy + 13 + (1 - ease(t - this.selT - i * 0.015, 0.18)) * 12; card(g, { id }, x, y); tap(x, sy + 13, w, CH, 'pl' + i, () => { U.Peek = { c: { id }, t: Proto.t, stay: true }; }, { pad: 0, hold: { id } }); });
    },
  };

  // ---------------------------------------------------------------- the rules: a pot with its parts named, five steps, four suits
  const Rules = {
    from: 'tpTitle', key(code) { if (code === 'KeyO') options('tpRules'); else if (code === 'Escape' || code === 'Enter' || code === 'Space') Proto.go(this.from, null, 'wipe'); else if (/^Arrow(Up|Down)/.test(code) && list.rules) list.rules.y = clamp(list.rules.y + (code === 'ArrowUp' ? -40 : 40), 0, list.rules.max); },
    STEPS: [
      `Win the most chips. Higher power takes each pot when it closes. Ties split the chips. Both players start with ${TP.RULES.life} life. At 0 life you lose immediately, even if you have more chips.`,
      `Keep your ${DRAW.hand} cards or redraw up to 2. Draw 1 each turn. Start at ${MANA.start} mana and gain ${MANA.up} per turn up to ${MANA.max}. Going second? Use +1 MANA once, up to the cap.`,
      'Drag a card from your hand to a pot. Each pot holds 3 of your cards. Plays usually add 1 chip. Green shows a bonus, gold shows details and red warns of risk.',
      'Tap a card marked ATK to pick an enemy in that pot. Attacks are free, once per card each turn. New cards defend right away but must wait until your next turn to attack.',
      'Both cards deal their current power at once. A 5 attacking a 3 survives with 2. Any card at 0 leaves the table. Blades still cut on play. Stone resists cuts but takes combat damage. Moving a Leaf never refreshes its attack.',
      'Full row? Once per pot, each player can drag in a new card and discard a 1 or 2 mana card from that row. Pay the new cost. Its effects still trigger but placing it adds no chip.',
      'Losing a pot? FOLD gives your cards back and awards its chips to your opponent.',
      'Once per game, drag x2 to a pot where both sides have cards and at least one slot is free. Your opponent folds, or stays to double the chips and stop further folds.',
      'LAST REPLY. The raiser finishes their turn. The other player gets one turn to respond. When that turn ends, pay this pot and close it. End effects trigger at that pot\'s count. A raise clears Magistrate locks on the responding player. Other pots stay in play.',
      `END TURN loses unspent mana. A round ends after both turns. From round ${TP.RULES.damageRound}, lead 2 open pots to deal 1 life damage, or all 3 to deal 2. Check this before paying a raised pot.`,
      'LAST POT. From round 2, if the only open pot is unsealed, its leader deals 1 damage at the start of their own turn, before drawing. A tie deals none. At 1 life, tie or take the lead before ending your turn or you lose.',
      'No turn limit. Count remaining pots when nobody can play, move or attack. At full mana, two passes in a row also finish if both decks are empty or neither side can place or move a card.'
    ],
    // a pot, with what each part is
    pot(x, y, w) { const g = G0(), pw = 62, h = 176, tx = x + pw + 14, row = (yy, a, b, col) => { g.fillStyle = col; g.fillRect(x + pw + 1, yy, 9, 1); uiText(a, tx, yy + 1, { color: col }); if (b) uiWrap(b, tx, yy + 11, w - pw - 18, { color: HY.dim }, 9); };
      slab(g, x + 3, y + 3, pw, h, 0, SHADE); TPLook.board(x, y, pw, h); card(g, { id: 's4' }, x + 9, y + 7); card(g, { id: 'l4', v: 5 }, x + 9, y + h - CH - 7); const my = y + h / 2; g.fillStyle = SLAB; g.fillRect(x + 8, my - 24, 46, 12); g.fillRect(x + 8, my + 11, 46, 12); uiText('OPP.', x + 11, my - 15, { color: HY.dim }); num(g, 4, x + 51, my - 23, 1, STILL, { align: 'right' }); uiText('YOU', x + 11, my + 20, { color: HOT[1] }); num(g, 5, x + 51, my + 12, 1, HOT[0], { align: 'right' }); num(g, 4, x + 18, my - 10, 2, CREAM, { align: 'center' }); uiText('chips', x + 29, my + 3, { color: '#e8dcc4' });
      row(y + 30, "OPPONENT'S CARDS", 'The number is how strong it is.', THEMC); row(my - 18, "OPPONENT'S TOTAL", '', THEMC); row(my, 'THE CHIPS', '', CREAM); row(my + 17, 'YOUR TOTAL', 'If it is bigger, you are ahead.', HOT[1]); row(y + h - 26, 'YOUR CARDS', 'The violet gem is what it costs.', HOT[1]); return h; },
    // (from a match: the rule of that table comes first, and the steps say what is true there)
    house() { return this.from === 'tpMatch' && TPMatch.G && TPMatch.G.house || null; },
    top(x, y, w) { const h = this.house(); if (!h) return y; const g = G0(), hh = 20 + lines(houseText(h), w - 30) * 10; slab(g, x + 3, y + 3, w - 8, hh, 5, SHADE); slab(g, x, y, w - 8, hh, 5, '#3a1c10'); g.fillStyle = HOT[1]; g.fillRect(x + 8, y + 5, 2, hh - 10); uiText('HOUSE RULE: ' + houseName(h), x + 16, y + 12, { color: HOT[0] }); uiWrap(houseText(h), x + 16, y + 23, w - 30, { color: CREAM }, 10); return y + hh + 10; },
    steps(x, y, w) { const G = this.house() ? TPMatch.G : null; this.STEPS.map(s => (G && houseIs(G, 'four') ? s.replace('holds 3 of', 'holds 4 of') : G && houseIs(G, 'nofold') ? s.replace(/ Your opponent folds, or.*/, ' Its chips double.') : s)).filter(s => !(G && houseIs(G, 'nofold') && /FOLD/.test(s))).forEach((s, i) => { const k = back(Proto.age - 0.1 - i * 0.05, 0.3); num(G0(), i + 1, x - (1 - k) * 60, y, 1, HOT[1]); y = uiWrap(s, x + 21, y + 9, w - 21, { color: CREAM }, 10) + 2; }); return y; },
    suits(x, y, w, n) { const g = G0(), cw = w / n; let yy = y; ['blade', 'cup', 'leaf', 'stone'].forEach((s, i) => { const S = SUIT[s], h = 21 + lines(S.text, cw - 46) * 10, hh = Math.max(h, 38), xx = x + (i % n) * cw; slab(g, xx + 3, yy + 3, cw - 10, hh, 5, SHADE); slab(g, xx, yy, cw - 10, hh, 5, SLAB); slab(g, xx, yy, 26, hh, 5, S.col); mark(s, xx + 8, yy + hh / 2 - 8, 2, S.ink); uiText(S.name.toUpperCase(), xx + 36, yy + 12, { color: HOT[0] }); uiWrap(S.text, xx + 36, yy + 23, cw - 48, { color: CREAM }, 10); if (i % n === n - 1) yy += hh + 6; }); return yy; },
    // the marks on top of the special cards
    special(x, y, w) { const g = G0(); [['stone', 'rare', null, 'RARE', 'A special card with its own rule.'], ['cup', 'legend', null, 'LEGENDARY', 'One of the big bosses. Harder to win.'], ['blade', 'two', 'leaf', 'TWO SUITS', 'Does what both its suits do. The hardest to win.']].forEach(([a, tier, b, name, text]) => { const h = Math.max(27, 17 + lines(text, w - 48) * 10); slab(g, x, y, w - 10, h, 5, SLAB); CardFace.crown(g, x + 19, y + h / 2 - 4, a, false, tier, b); uiText(name, x + 36, y + 11, { color: HOT[0] }); uiWrap(text, x + 36, y + 21, w - 50, { color: CREAM }, 10); y += h + 4; }); return y; },
    draw() {
      start(); backdrop(-1, 'RULES', Proto.age, 300, { wordN: 8 }); const y0 = head('HOW TO PLAY'), y1 = foot(Stage.wide ? `Each card also has its own rule. ${Stage.touch ? 'Hold' : 'Point at'} any card to read it.` : '', [{ k: 'OPTIONS', id: 'options', click: () => options('tpRules') }, { k: 'BACK', hot: true, click: KEY('Escape') }]), h = y1 - y0;
      if (Stage.wide) { const S = list('rules', 0, y0, W, h, Math.max(200, this.tall || 0)), y = y0 + 8 - S.y, pw = Math.min(180, W * 0.29), sw = Math.min(210, W * 0.33), mw = W - pw - sw - 36; this.pot(10, y, pw); const a = this.special(pw + 16, this.steps(pw + 20, this.top(pw + 16, y - 2, mw), mw) + 6, Math.min(mw + 10, 250)), b = this.suits(W - sw - 6, y - 2, sw, 1); S.done(); this.tall = Math.max(a, b, y + 180) + S.y - y0 + 6; }
      else { const S = list('rules', 0, y0, W, h, this.tall || h), y = y0 + 6 - S.y, a = this.steps(10, this.top(6, y, W - 12), W - 24), b = a + 10 + this.pot(10, a + 10, W - 20); this.tall = this.special(6, this.suits(6, b + 12, W - 8, W > 400 ? 2 : 1) + 2, W - 8) + S.y - y0 + 16; uiText('Hold any card to read it.', 10, y0 + this.tall - S.y - 6, { color: HY.dim }); S.done(); }
    },
  };
  const THEMC = '#6cc08c';

  // ---------------------------------------------------------------- the options: how loud, how fast they play, and which keys there are
  const options = from => { Options.from = from; snd('ok'); Proto.go('tpOptions', null, 'cut'); };
  const Options = {
    from: 'tpTitle', sel: 0, selT: -9,
    ROWS: [{ id: 'sound', k: 'SOUND', say: 'Cards, chips and hits.' }, { id: 'music', k: 'MUSIC', say: 'The song at the table.' }, { id: 'speed', k: 'SPEED', say: 'How fast the others play.', of: ['SLOW', 'NORMAL', 'FAST'] }],
    KEYS: [['POINT', 'Point to read. Click ATK to choose a target.'], ['DRAG', 'Drag a card to a pot to play it.'], ['RIGHT CLICK', 'See a card\'s whole picture.'], ['E', 'End your turn.'], ['S', 'After a raise: stay in.'], ['F', 'After a raise: fold.'], ['H', 'Get a hint.'], ['UP  DOWN', 'Look back at each move.'], ['R', 'Read the rules.'], ['M', 'Music on or off.'], ['ESC', 'Go back.']],
    HANDS: [['DRAG', 'Drag a card to a pot to play it.'], ['HOLD', 'Hold any card to read it.'], ['TAP', 'Tap a card on the line of past moves to see what it did.']],
    // (on its own page, for phones: tools/threepots-app)
    hands() { return window.TP_APP && TP_APP.canInstall() ? this.HANDS.concat([['HOME SCREEN', TP_APP.how()]]) : this.HANDS; },
    enter() { this.selT = Proto.t; },
    val(r) { const O = TP.opt(); return r.id === 'music' && !O.on ? 0 : O[r.id]; },
    set(r, v) { const O = TP.opt(), max = r.of ? r.of.length - 1 : 10; v = clamp(v, 0, max); if (v === this.val(r)) { if (r.of) return; snd('deny'); return; } O[r.id] = v; if (r.id === 'music') O.on = v > 0; keep(); if (r.id === 'sound') { level(); TPFeel.say('tpLand', 0.6); TPFeel.say('tpChip', 2); } else snd('uiMove'); },
    key(code) { if (code === 'Escape' || code === 'Enter' || code === 'Space' || code === 'KeyO') Proto.go(this.from, null, 'wipe'); else if (code === 'KeyM') TP.flipMusic(); else if (!upDown(this, 3, code) && (code === 'ArrowLeft' || code === 'ArrowRight')) { const r = this.ROWS[this.sel]; this.set(r, this.val(r) + (code === 'ArrowLeft' ? -1 : 1)); } },
    draw() {
      start(); const g = G0(), wide = Stage.wide, t = Proto.t; backdrop(1, 'OPTIONS', Proto.age, 260, { wordN: 7 }); const y0 = head('OPTIONS'), y1 = foot(wide ? 'These are kept for next time.' : '', [{ k: 'BACK', hot: true, click: KEY('Escape') }]), rw = wide ? Math.min(330, W * 0.55) : W - 14, rh = wide ? Math.min(62, (y1 - y0 - 16) / 3) : 66;
      this.ROWS.forEach((r, i) => {
        const k = back(Proto.age - 0.06 - i * 0.04, 0.3), on = i === this.sel, x = Math.round(8 + (wide ? i * 3 : 0) - (1 - k) * 240), y = Math.round(y0 + 6 + i * rh), h = rh - 7, v = this.val(r); tap(x, y, rw, h, 'opt' + i, () => { this.sel = i; this.selT = t; }, { pad: 0, to: () => { if (this.sel !== i) { this.sel = i; this.selT = Proto.t; snd('uiMove'); } } });
        slab(g, x + 4, y + 4, rw, h, 8, SHADE); if (on) blade(g, x, y, rw, h, 8, 0, steel); else { slab(g, x, y, rw, h, 8, SLAB); g.fillStyle = HOT[3]; g.fillRect(x + 8, y + 5, 2, h - 10); }
        const T = bigText(r.k, 2, on ? HOT[0] : STILL, { outline: on ? HOT[4] : COAL[0] }); drawT(g, T, x + 18, y + 4); uiText(r.say, x + 18, y + h - 8, { color: on ? CREAM : HY.dim });
        // the sound of it: ten steps, with less and more at the ends. The speed: three words
        if (r.of) { const word = r.of.map(s => uiTextW(s) + 16), all = word.reduce((a, b) => a + b, 0); let bx = x + rw - all - 6; const by = wide || T.tw + all < rw - 40 ? y + 8 : y + 24; r.of.forEach((s, j) => { const w = word[j], O = v === j, ov = over(bx, by, w, 16); slab(g, bx, by, w - 4, 16, 4, O ? HOT[3] : ov ? '#3a2a26' : INK); if (O) { g.fillStyle = HOT[1]; g.fillRect(bx, by + 15, w - 4, 1); } uiText(s, bx + (w - 4) / 2 + 1, by + 11, { color: O ? HOT[0] : STILL, align: 'center' }); tap(bx, by, w - 2, 16, 'speed' + j, () => { this.sel = i; this.set(r, j); }, { pad: 3 }); bx += w; }); }
        else { const st = 11, pw = st * 10, px = x + rw - pw - 32, py = y + 8; for (const m of [-1, 1]) { const ex = m < 0 ? px - 22 : px + pw + 3, ov = over(ex, py - 2, 18, 20); slab(g, ex, py, 15, 16, 4, ov ? HOT[3] : INK); g.fillStyle = ov ? HOT[0] : STILL; g.fillRect(ex + 7, py + 7, 7, 2); if (m > 0) g.fillRect(ex + 9.5, py + 4.5, 2, 7); tap(ex, py, 18, 16, 'v' + i + m, () => { this.sel = i; this.set(r, this.val(r) + m); }, { pad: 4 }); }
          for (let j = 0; j < 10; j++) { const h2 = 6 + j, lit = j < v; g.fillStyle = INK; g.fillRect(px + j * st - 1, py + 16 - h2 - 1, 9, h2 + 2); g.fillStyle = lit ? (j > 7 ? HOT[1] : HOT[2]) : '#3a2a26'; g.fillRect(px + j * st, py + 16 - h2, 7, h2); if (lit) { g.fillStyle = HOT[0]; g.fillRect(px + j * st, py + 16 - h2, 7, 1); } tap(px + j * st - 2, py - 2, st, 20, 'v' + i + 'p' + j, () => { this.sel = i; this.set(r, j + 1); }, { pad: 0 }); } uiText(v ? String(v) : 'OFF', x + rw - 8, y + h - 8, { color: v ? HOT[1] : HY.dim, align: 'right' }); }
      });
      const L = Stage.touch ? this.hands() : this.KEYS, x = wide ? rw + 36 : 8, y = wide ? y0 + 6 : y0 + 14 + rh * 3, w = W - x - 14, capW = Math.max(...L.map(q => uiTextW(q[0]))) + 14; let yy = y + 26; const hh = 26 + L.reduce((n, q) => n + Math.max(1, lines(q[1], w - capW - 34)) * 10 + 7, 0) + 6; panel(x, y, w, hh, { hot: false }); uiText(Stage.touch ? 'WITH YOUR FINGER' : 'MOUSE AND KEYS', x + 14, y + 15, { color: HOT[1] });
      for (const [key, does] of L) { slab(g, x + 12, yy, capW - 2, 12, 3, INK); g.fillStyle = HOT[3]; g.fillRect(x + 12, yy + 12, capW - 2, 1); uiText(key, x + 11 + capW / 2 + 0.5, yy + 9, { color: CREAM, align: 'center' }); const e = uiWrap(does, x + 20 + capW, yy + 9, w - capW - 34, { color: STILL }, 10); yy = e - 9 + 7; }
    },
  };
  // the sound's own level (the song's is set where it is played, below)
  const level = () => { if (Sfx.out) Sfx.out.gain.value = TP.loud(TP.opt().sound); };

  // ---------------------------------------------------------------- inside the game: a card from a fight you won, given to you
  // One comes down the way the rival's does after the cup. A lot of them (you beat half the road before you ever sat down with the Dealer) are dealt out in rows, and any can be read there.
  // (one card, coming down. S.landed: whether it has yet. why: what it is for. say: how to go on)
  const landing = (S, id, s, why, say) => {
    const g = G0(), cx = W / 2, calm = TPFeel.calm, LAND = 0.36, z = Math.min(1.5, Math.floor((H - 80) / BH * 4) / 4, (W - 20) / BW), cy = (H - 34) / 2 + 8, k = calm ? 1 : clamp(s / LAND, 0, 1), jolt = calm ? 0 : s > LAND ? Math.max(0, 1 - (s - LAND) / 0.3) : 0, fx = L => { if (calm || s < LAND) return; g.save(); g.translate(cx, cy); g.scale(2.6, 2.6); g.translate(-cx, -cy); TPLegend.scene(id, cx, cy, s - LAND, L); g.restore(); };
    if (s >= LAND && !S.landed) { S.landed = 1; snd('dlTable'); TPLegend.show(id); TPFeel.buzz(40); } fx(0);
    if (s > 0) { g.save(); g.globalAlpha = Math.min(1, k * 2); const e = k * k, zz = z * (1 + (1 - e) * 1.1 + jolt * 0.06); g.translate(cx + Math.sin(s * 70) * jolt * 4, cy - (1 - e) * 150); g.rotate((1 - e) * -0.35); g.scale(zz, zz); bigCard({ id }, -BW / 2, -BH / 2, { still: true }); g.restore(); } fx(1);
    if (s > LAND + 0.1) { const what = { rare: 'A RARE CARD', legend: 'A LEGENDARY CARD', two: 'A TWO-SUIT CARD' }[DEFS[id].tier] || 'A NEW CARD'; uiText(why ? `${what}, ${why}` : what, cx, H - 23, { color: HOT[0], align: 'center' }); } if (s > 0.9) uiText(say, cx, H - 11, { color: HY.dim, align: 'center' });
  };
  const Found = {
    L: [], one: false, landed: 0, then: 'out',
    enter(a) { this.L = HOST.owed.splice(0).filter(([id]) => DEFS[id] && !SAVE.coll.includes(id)); for (const [id] of this.L) { SAVE.coll.push(id); gained(id); } this.one = this.L.length === 1; this.landed = 0; this.then = (a && a.then) || 'out'; CardFace.fetch(this.L.map(q => q[0])); if (this.L.length) keep(); else this.on(); },
    on() { if (this.then === 'out') HOST.leave(); else Proto.go(this.then, null, 'wipe'); },
    // (a press before it has all landed lands it; the next one goes on)
    key(code) { if (!/^(Enter|Space|Escape)$/.test(code)) return; const end = this.one ? 0.9 : 0.5 + this.L.length * this.gap(); if (Proto.age < end) { Proto.openT = Proto.t - end; return; } snd('ok'); this.on(); },
    gap() { return Math.min(0.09, 1.6 / this.L.length); },
    draw() {
      start(); const g = G0(), s = Proto.age - 0.15, cx = W / 2, calm = TPFeel.calm; g.fillStyle = '#0b0708'; g.fillRect(0, 0, W, H); const gl = g.createRadialGradient(cx, H * 0.46, 10, cx, H * 0.46, Math.max(W, H) * 0.6); gl.addColorStop(0, '#5a2410'); gl.addColorStop(1, 'rgba(11,7,8,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); if (!this.L.length) return;
      const say = `${verb()} anywhere to go on.`; tap(0, 0, W, H, 'found', KEY('Enter'), { pad: 0 });
      if (this.one) {
        const [id, who] = this.L[0]; landing(this, id, s, `FOR BEATING ${who.toUpperCase()}`, say); return;
      }
      const T = bigText('CARDS YOU HAVE EARNED', Stage.wide ? 2 : 1, CREAM, { outline: INK, ow: 2, shear: -0.06 }), ty = Math.round(8 + T.th + T.tw * 0.06 + 12), room = H - ty - 32, n = this.L.length, per = Math.min(n, Math.max(4, Math.min(10, Math.floor((W - 24) / (CW + 12))))), rows = Math.ceil(n / per), z = Math.min(1.5, room / (rows * (CH + 10)), (W - 24) / (per * (CW + 12))), sx = (CW + 12) * z, sy = (CH + 10) * z, y0 = Math.round(ty + 10 + (room - rows * sy) / 2); drawT(g, T, Math.round(cx - T.tw / 2), 8); uiText('One for each big fight you have already won.', cx, ty, { color: HOT[1], align: 'center' });
      this.L.forEach(([id], i) => { const t0 = 0.2 + i * this.gap(), u = calm ? 1 : back(s - t0, 0.26), r = Math.floor(i / per), m = r === rows - 1 ? n - r * per : per; if (s < t0) return; if (i >= this.landed) { this.landed = i + 1; snd('dlLay'); } const x = cx - m * sx / 2 + (i - r * per) * sx + 6 * z, y = y0 + r * sy + (1 - u) * 60; card(g, { id }, x, y, { z }); if (over(x, y, CW * z, CH * z)) U.HOVER = { id }; });
      uiText(say, cx, H - 11, { color: HY.dim, align: 'center' }); if (U.HOVER && Stage.wide) reading(U.HOVER, Mouse.x > cx ? 14 : W - BW - 16, 14, H - 20);
    },
  };

  Object.entries({ tpTitle: Title, tpFound: Found, tpTown: Town, tpTricks: Tricks, tpNight: Night, tpCup: Cup, tpDeck: Deck, tpPlans: Plans, tpRules: Rules, tpOptions: Options, tpMatch: TPMatch }).forEach(([k, s]) => Proto.add(k, s)); Object.assign(TP, { match: TPMatch, cup: Cup, ui: U, landing, gained });

  // ================================================================ start
  if (typeof Store !== 'undefined') Store.canWrite = false;
  window.addEventListener('load', () => {
    const c = App.canvas = document.getElementById('game'); App.ctx = c.getContext('2d'); view.s = 1; view.ox = 0; view.oy = 0; App.noHud = true; App.live = true; Proto.canvas = c; U.fit(); U.prime();
    let again = 0; const refit = () => { cancelAnimationFrame(again); again = requestAnimationFrame(U.fit); }; addEventListener('resize', refit); addEventListener('orientationchange', refit);
    addEventListener('keydown', e => { try { Sfx.start(); } catch (x) {} if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (/^(Arrow|Space|Enter|Escape|Tab|Key|Digit|Backspace)/.test(e.code)) e.preventDefault(); if (U.Peek) { U.Peek = null; return; } Proto.key(e.code); });
    const P = U.Pointer; c.addEventListener('pointerdown', e => P.down(e)); c.addEventListener('pointermove', e => P.move(e)); c.addEventListener('pointerup', e => P.up(e)); c.addEventListener('pointercancel', () => P.off()); c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !U.Press) P.off(); });
    c.addEventListener('wheel', e => { P.wheel(e); e.preventDefault(); }, { passive: false }); c.addEventListener('contextmenu', e => { e.preventDefault(); if (e.pointerType === 'touch' || Stage.touch || U.Drag || Proto.trans) return; if (U.HOVER && !U.Peek) { U.Peek = { c: Object.assign({}, U.HOVER), t: Proto.t, stay: true, bare: true }; snd('uiMove'); } else Proto.key('Escape'); });          // (on a card: its picture alone. Anywhere else: back)
    // the card held up, over any screen
    const draw = Proto.draw; const present0 = uiEnd; uiEnd = () => { present0(); U.aside(); if (U.Peek) U.peek(); };
    // inside the game: straight to the table for your first game on the road, to the cards you just won, or to the first screen
    if (HOST && HOST.at === 'cards') Proto.swap('tpFound'); else if (HOST && HOST.at === 'road' && !SAVE.games && deckOk()) Proto.swap('tpMatch', { foe: 0 }); else if (HOST && SAVE.won.dealer && HOST.owed.length) Proto.swap('tpFound', { then: 'tpTitle' }); else Proto.swap('tpTitle');
    // (keys pressed on a gamepad reach the game's page, which passes them on)
    if (HOST) { try { Sfx.start(); } catch (x) {} addEventListener('message', e => { if (e.source !== window.parent || !e.data || !e.data.key) return; const k = e.data.key; if (U.Peek) U.Peek = null; else Proto.key(k); }); }
    let last = performance.now(); SCORE.packs = '../music/packs/'; SCORE.level = 0.4;          // (about the game's own level, js/music.js: at full level the song was squashed flat and the cards couldn't be heard over it)
    const tune = () => { const ac = Sfx.ac; if (!ac) return; if (tune.ac !== ac) { tune.ac = ac; tune.out = ac.createGain(); tune.out.connect(ac.destination); level(); } tune.out.gain.value = 0.9 * TP.loud(TP.opt().music) * (HOST && HOST.gone ? Math.max(0, 1 - (performance.now() - HOST.gone) / 280) : 1); Score.want(TP.music && !Score.failed && SONGS[TP.song] ? TP.song : null, ac, tune.out); Score.update(); };
    // the song waits while the page is hidden, and goes on from the same note (no frames run then, so its notes would all come at once on the way back)
    document.addEventListener('visibilitychange', () => { const ac = Sfx.ac; if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
    // (in the game the page behind it waits until this has drawn, and so do the clocks here: nothing is dealt before you can see it)
    let early = 0, warm = 0; const waits = now => { if (!HOST || warm < 0) return false; warm = warm || now; const L = Proto.name === 'tpMatch' ? SAVE.deck : HOST.at === 'cards' ? Found.L.map(q => q[0]) : [], ok = L.every(id => CardFace.lit(id)); if (now - warm < 120 || (!ok && now - warm < 2500)) return true; warm = -1; HOST.ready(); return false; };
    const loop = now => { const dt = waits(now) ? 0 : Math.min(0.05, (now - last) / 1000); last = now; P.step(dt); U.lists.length = 0; Proto.step(dt * (Proto.name === 'tpMatch' ? TPMatch.pace() : 1)); draw.call(Proto); if (early >= 0) early = typeof TPLegend !== 'undefined' && TPLegend.warm(UI.g, early) ? early + 1 : -1; { const h = U.Drag ? null : hitAt(Mouse.x, Mouse.y); if (U.Drag) c.style.cursor = 'grabbing'; else if (h && h.drag) c.style.cursor = 'grab'; } try { tune(); } catch (e) { console.warn('music', e); TP.opt().on = false; } requestAnimationFrame(loop); };
    requestAnimationFrame(loop); c.focus();
  });
})();
