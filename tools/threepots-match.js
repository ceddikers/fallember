'use strict';
// THREE POTS, a match (2026-12-22): the table, your hand, their turn, the count at the end. The pieces are threepots-ui.js's, the rules threepots.js's.
const TPMatch = (() => {
  const U = TPUI, { SUIT, SLOTS, TALK, TALK_END, TALK_OPEN, clockWords, POTNAME, sayMove, blocked, textOf, suitsOf, unowned, prizeFrom, keep, houseIs, slotsOf, houseGame, houseName, houseText, foeAt, bossOpen, foeDeck, tricksNow, duels, seated, moored, roomFor, capOf, hushed, MANA, manaAt, priceOf } = TP.parts, { DEFS, FOES, BOSS, TRICKS, RULES, save: SAVE, host: HOST } = TP, { newGame, trickGame, apply, advance, total, movesLeft, settle, clone, canRaise, brim, legal, countsOnPass, canBoost, boost } = TP.core;
  const { Stage, tap, over, btn, panel, card, bigCard, num, lines, GOOD, BAD, SHADE, SLAB, STILL, CW, CH, BW, BH } = U;
  const b0 = c => { const b = Feel.of(c.uid); return b ? clamp(b.vx * 0.0005, -0.2, 0.2) : 0; };          // (a card on its way leans the way it goes)
  const LG = TPLegend, Deed = TPDeed, Small = TPSmall, Feel = TPFeel, lift = () => (Stage.touch ? 26 : 0), WAIT = 2200, STRIKE = 0.19, PRIZE_T = Feel.calm ? 0 : 0.26, has = (c, k) => { const K = TP.FX[c.id]; return !!K && K.k === k; }, out3 = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3), YOU = HOT[2], THEM = '#5aa47a', s1 = n => (n === 1 ? '' : 's'), cap = s => s[0].toUpperCase() + s.slice(1);

  // The first games point things out once each, at the moment they matter: { id, when(M), text, at(M, L) -> [x, y] it points to }
  const NOTES = [
    { id: 'lastPotStart', any: true, when: M => M.mine() && !M.sel && !M.G.ask && !!TP.core.lastPot(M.G),
      text: () => 'Last pot! From round 2, start your turn ahead to deal 1 damage. Tie or take the lead before you pass to stop their hit.',
      at: (M, L) => [L.px(M.G.pots.findIndex(P => P.open)) + L.pw / 2, L.mid, 'down'] },
    { id: 'hand', when: M => M.mine() && !M.sel && M.options().play, text: () => 'This is your hand. Drag a card to a pot.', at: (M, L) => [L.hx + L.hw / 2, L.hy, 'down'] },
    // (any: told once however many games you have played, because it came later)
    { id: 'mana', any: true, when: M => M.mine() && !!M.G.mana && !M.sel && TPGems.on, text: () => `Gems show card costs. Start at ${MANA.start} mana and gain ${MANA.up} each turn up to ${MANA.max}.`, at: (M, L) => (L.wide ? [L.say.x + L.say.w - (M.G.extra === 0 ? 98 : 29), L.say.y, 'down'] : [L.mana.x + 22, L.mana.y, 'down']) },
    { id: 'atk', any: true, when: M => M.mine() && !M.sel && M.options().attack, text: () => 'Tap an ATK card to choose a target. Both lose power at once. Attacks are free, once per turn. New cards wait one turn.', at: (M,L) => {
      const a = M.options().attack, n = M.G.pots[a.p].sides[0].length, [x,y] = L.slot(a.p,0,a.i,n);
      return [x + CW*L.zOf(n)/2,y,'down'];
    } },
    { id: 'replace', any: true, when: M => M.mine() && !M.sel && !M.G.ask && legal(M.G,0).some(a => a.swap != null && !a.extra), text: () => 'Full row? Drag in a card to replace one costing 1 or 2 mana. You can do this once per pot.', at: (M,L) => [L.px(legal(M.G,0).find(a => a.swap != null && !a.extra).p)+L.pw/2,L.m1,'down'] },
    { id: 'life5', any: true, when: M => M.mine() && !M.sel && !M.G.ask && !TP.core.lastPot(M.G) && M.G.tn[0]>=RULES.damageRound, text: () => `Each side has ${RULES.life} life. From round ${RULES.damageRound}, finish a round leading 2 open pots to deal 1 damage, or all 3 to deal 2. Zero life loses immediately.`, at: (M,L) => [L.px(1)+L.pw/2,L.mid,'down'] },
    { id: 'deck', any: true, when: M => M.mine() && TPDeck.on() && !M.sel && !TPDeck.busy && M.did1 > 0, text: () => 'This is your deck. You draw a card at the start of every turn.', at: (M, L) => [L.deck.x + L.deck.w / 2, L.deck.y - 8, 'down'] },
    { id: 'chips', when: M => M.mine() && M.turns > 0, text: () => 'Most chips wins. Higher power takes a pot when it closes. A tie splits the chips.', at: (M, L) => [L.px(M.lastPot || 0) + L.pw / 2, L.mid - 12, 'down'] },
    { id: 'end', any: true, when: M => M.mine() && !!M.G.mana && M.did1 > 0 && !M.sel, text: () => 'Press END TURN when done. Unspent mana is lost. Play continues while cards can be played, moved or attacked.', at: (M, L) => (L.wide ? [L.side.x + 20, H - 40, 'right'] : [W * 0.2, L.btnY, 'down']) },
    { id: 'leaf', when: M => M.mine() && M.leaf(), text: () => 'This is a Leaf. You can drag it to another pot.', at: (M, L) => { const [p, i] = M.leaf(), q = L.slot(p, 0, i, M.G.pots[p].sides[0].length); return [q[0] + CW * L.z / 2, q[1], 'down']; } },
    { id: 'fold', when: M => M.mine() && M.turns > 1 && M.behind() != null, text: () => 'You are behind here. FOLD gives you your cards back, but your opponent gets the chips.', at: (M, L) => [L.px(M.behind()) + L.pw * 0.75, L.m1 - 16, 'down'] },
    { id: 'raise2', any: true, when: M => M.mine() && !M.G.ask && !M.sel && M.canRaise(), text: () => 'Drag x2 to a pot you both occupy. If they stay, the chips double. You finish your turn, then they get one turn before it pays.', at: (M, L) => { const [x, y] = M.tokenHome(); return [x, y - 15, 'down']; } },
    { id: 'asked2', any: true, when: M => M.asked() && !!M.tok && Proto.t > M.tok.hit + 0.5, text: () => 'Fold to give up this pot and take your cards back. Stay to double it. They finish their turn, then you get one last turn here.', at: (M, L) => [L.px(M.G.ask.p) + L.pw / 2, L.mid - 25, 'down'] },
  ];

  const M = {
    G: null, foe: null, sel: null, foldAsk: -1, endAsk: -9, busy: false, hist: [], token: 0, struck: {}, chipT: [-9, -9, -9], endT: -1, turnT: 0, deny: -9, pops: [], reveal: {}, seen: {}, late: [], now: [0, 0], turns: 0,
    enter(a) { if (a && a.trick != null) this.startTrick(a.trick); else if (a && a.foe != null) { if (a.fire) HOST.sit(); this.set = a.fire ? { of: a.fire, me: 0, them: 0, over: false } : null; this.start(a.foe, a.night ? 'night' : a.cup ? 'cup' : a.fire ? 'fire' : null); } },
    clear() { Object.assign(this, { pick: null, attackFX: null, hpFlash: null, sel: null, foldAsk: -1, endAsk: -9, busy: false, aim: -1, aimT: -9, view: null, grab: null, hide: {}, gap: {}, held: [null, null, null], sc: null, scT: [-9, -9], totT: [[-9, -9], [-9, -9], [-9, -9]], shutT: {}, lockT: {}, chipT: [-9, -9, -9], tally: null, tok: null, rush: false, theirEnd: -9, tense: null, gleanT: {}, calmT: -9, bar: null, hist: [], histPin: null, histOn: null, histT: null, struck: {}, due: {}, endT: -1, turnT: Proto.t, nth: 0, did1: 0, over1: null, prize: null, raised: false, news: [], fresh1: false, pops: [], reveal: {}, seen: {}, countEnd: 0, res: null, hint: null, hintT: -9, leaveAsk: -9, theirs1: null, turns: 0, lastPot: null, noteId: null, mind: null, hintJ: null, introT: null, introWait: false, sit: null, opened: false, wonBack: false, dealT: Proto.t + 0.25 }); this.token++; Feel.clear(); TPGems.clear(); TPDeck.clear(); LG.clear(); Deed.clear(); Small.clear(); },
    start(i, mode) {
      this.clear(); Object.assign(this, { mode: mode || null, trick: null, foe: foeAt(i), fi: i, talk: null, talked: {}, midN: 0, endLine: null }); const mine = this.mode === 'night' ? SAVE.night.picks : SAVE.deck;
      TP.song = this.foe === BOSS ? 'cards-allin' : 'cards-duel';          // the table's song turns into its fight (js/songs/cards.js); his second game has a song of its own
      // (the rule at their table. The Dealer keeps it for later: your first game with him is by the plain rules, and so is the cup)
      const house = mode === 'cup' || this.easy() ? null : houseGame(this.foe.house);
      const theirs = foeDeck(this.foe, this.mode === 'cup' || this.mode === 'night'); CardFace.fetch(mine.concat(theirs)); this.G = newGame(mine, theirs, Math.random() < 0.5 ? 0 : 1, house, true); this.G.seen = true; this.count();
     
      this.replace = []; this.focus = 0;
    },
    // Until the player locks the hand, neither side has drawn or started thinking.
    toggleOpening(i) {
      const a = this.replace, j = a.indexOf(i);
      this.focus = i;
      if (j >= 0) a.splice(j, 1);
      else if (a.length < 2) a.push(i);
      else { snd('deny'); return; }
      snd('uiMove');
    },
    dealOpening(keepAll) {
      const G = this.G;
      if (!TP.core.redraw(G, keepAll ? [] : this.replace)) return;
      snd('dlSquare');
      this.dealT = Proto.t;
      this.count();
      const house = G.house;
      TPDeck.deal(house ? null : 0.3);
      if (!house) this.newTurn(1.15);
      this.say(-1, G.first ? 'Your opponent goes first. You can use +1 mana once this game.' : 'You go first. Your opponent can use +1 mana once this game.');
      this.sit = SAVE.won[this.foe.id] || SAVE.lost[this.foe.id] ? 'again' : 'sit';
      if (house) this.openIntro();
      else this.chat(this.sit, 0.5);
      if (G.first === 1) this.theirs();
    },
    drawOpening() {
      const g = UI.g, G = this.G, hand = G.hands[0], wide = Stage.wide, count = this.replace.length;
      const cx = Math.floor(W / 2), cy = Math.floor(H / 2), w = Math.min(W - 12, wide ? 570 : 366);
      const x = cx - (wide ? 82 : 0), top = cy - (wide ? 126 : 218), y = top + (wide ? 75 : 274);
      const z = Math.min(wide ? 1.65 : 1.35, ((wide ? w - 178 : w) - 22) / hand.length / 52);
      backdrop(-1, '', Proto.age, 60, { foot: false });
      panel(cx - w / 2, top - 4, w - 4, wide ? 260 : 444, { hot: false });
      const line = (s, yy, color = CREAM) => uiText(s, x, yy, { color, align: 'center' });
      const title = bigText('OPENING HAND', 2, HOT[0], { outline: INK });
      drawT(g, title, x - title.tw / 2, top + 9);
      line(G.first ? 'You go second. 1 mana. Tap +1 MANA once.' : 'You go first. Start with 1 mana.', top + 43, HOT[1]);
      line(wide ? 'Choose up to 2 cards. 1-5 to select, Enter to deal.' : 'Choose up to 2 cards to replace.', top + 57);
      hand.forEach((c, i) => {
        const xx = Math.round(x + (i - (hand.length - 1) / 2) * 52 * z - CW * z / 2);
        const sel = this.replace.includes(i), f = this.focus === i;
        const yy = y - (sel ? 5 : 0);
        card(g, c, xx, yy, { z, sel });
        const mid = xx + CW * z / 2;
        if (sel) slab(g, mid - 22, yy + CH * z + 3, 42, 13, 3, '#9c321d');
        uiText(sel ? 'REDRAW' : String(i + 1), mid, yy + CH * z + 12, { color: sel || f ? HOT[0] : HY.dim, align: 'center' });
        tap(xx - 2, y - 7, CW * z + 4, CH * z + 20, 'open' + i, () => this.toggleOpening(i), { pad: 0, to: () => { this.focus = i; } });
      });
      bigCard(hand[this.focus], wide ? cx + w / 2 - BW - 18 : cx - BW / 2, top + (wide ? 34 : 69), { still: true });
      const by = top + (wide ? 213 : 398);
      const needCheap = !hand.some((c, i) => !this.replace.includes(i) && priceOf(c.id) <= MANA.start);
      line(needCheap ? 'Look for a 1-mana card to play first.' : 'Replacements come before your turn draw.', by - 12, needCheap ? HOT[1] : HY.dim);
      btn(x - 114, by, 110, 28, 'KEEP ALL', { id: 'keepAll', hot: !count, click: () => this.dealOpening(true) });
      btn(x + 4, by, 110, 28, 'REDRAW ' + count, { id: 'redraw', hot: !!count, off: !count, click: () => this.dealOpening(false) });
    },
    // count() clears this cache whenever cards, mana or the turn change.
    effects(a) {
      const key = 'fx:' + a.t + ':' + a.i + ':' + a.p + ':' + a.to + ':' + a.swap;
      return this.maybe[key] ||= TP.parts.effectsAt(this.G, a);
    },
    handEffect(i) {
      const key = 'hand:' + i;
      if (key in this.maybe) return this.maybe[key];
      const sets = [0, 1, 2].map(p => this.effects({ t: 'play', i, p }));
      // A hand badge describes a possible bonus, never the first pot's value
      // if destinations differ. Dragging shows each pot's exact effect.
      const choices = sets.filter(L => !L.some(q => q.tone === 'risk'))
        .map(L => L.find(q => q.tone === 'bonus' && q.direct)).filter(Boolean);
      let mark = choices[0];
      if (choices.some(q => q.label !== mark.label)) {
        const values = choices.map(q => /^\+\d+$/.test(q.label) ? Number(q.label) : NaN);
        mark = { label: values.every(Number.isFinite) ? '+' + Math.min(...values) + '-' + Math.max(...values) : 'BONUS', tone: 'bonus' };
      }
      const c = this.G.hands[0][i];
      if (!mark && has(c, 'drop') && TP.parts.fresh1(this.G, 0, c)) mark = { label: 'FRESH', tone: 'note' };
      if (!mark && has(c, 'season') && c.age) mark = { label: '+' + c.age + '/4', tone: 'note' };
      return (this.maybe[key] = mark || null);
    },
    bonusMark(mark, x, y, w, limit = w) {
      const g = UI.g, width = Math.max(22, uiTextW(mark.label) + 8);
      const [bg, color] = mark.tone === 'risk' ? ['#531923', '#ffad99'] :
        mark.tone === 'note' ? ['#432915', '#ffda84'] : ['#113a2a', GOOD];
      g.save();
      g.translate(Math.round(x + w / 2), Math.round(y));
      g.scale(Math.min(1, limit / width), 1);
      slab(g, -width / 2 - 1, -6, width, 12, 2, bg);
      uiText(mark.label, 0, 3, { color, align: 'center', edge: INK });
      g.restore();
    },
    potEffects(a, x, y, w) {
      const list = this.effects(a).filter(q => !q.linked);
      if (!list.length) return;
      const main = list[0], extra = list.slice(1).find(q => q.tone === 'risk') || list.find(q => q.label !== main.label);
      const pair = extra && main.label !== extra.label;
      if (pair && uiTextW(main.label) + uiTextW(extra.label) + 22 > w) {
        this.bonusMark(main, x, y - 13, w);
        this.bonusMark(extra, x, y, w);
      } else if (pair) {
        const size = uiTextW(main.label) + 11, size2 = uiTextW(extra.label) + 11;
        const left = x + (w - size - size2) / 2;
        this.bonusMark(main, left, y, size);
        this.bonusMark(extra, left + size, y, size2);
      } else this.bonusMark(main, x, y, w);
    },
    easy() { const F = this.foe; return !!F.easy && (!this.mode || this.mode === 'fire') && !SAVE.won[F.id]; },
    // the rule of the house, before the first card. The first time it waits until you have read it; after that it goes by itself (nobody plays until it has gone)
    openIntro() { const h = this.G.house; this.introT = Proto.t + 0.35; this.introWait = !SAVE.seen['h-' + h.id] || (h.choice && !SAVE.seen.choice); },
    closeIntro() { if (this.introT == null) return; SAVE.seen['h-' + this.G.house.id] = 1; if (this.G.house.choice) SAVE.seen.choice = 1; keep(); this.introT = null; this.dealT = this.mindT = Proto.t; TPGems.clear(); TPDeck.deal(0.12); this.newTurn(0.95); snd('dlSquare'); this.chat(this.sit, 0.3); },
    // a table trick: they have stood, and you have so many moves
    startTrick(k) { const z = TRICKS[k]; this.clear(); Object.assign(this, { mode: 'trick', ti: k, trick: z, done: [], movesLeft: z.moves, foe: { id: 'trick', name: z.name, deck: [] }, talk: null, talked: {}, midN: 0, endLine: null }); this.G = trickGame(z); CardFace.fetch(z.hand.concat(...z.pots.map(q => q.them.concat(q.you)).flat())); this.count(); this.say(-1, z.teach); },
    // a line of table talk (TALK in threepots.js): shown a moment after what it answers; the last one on the end screen
    chat(ev, wait = 0.6, o = {}) {
      const L = TALK[this.foe && this.foe.id], line = L && L[ev], mid = !TALK_OPEN.includes(ev) && !TALK_END.includes(ev), big = ev === 'raise' || ev === 'stay'; if (!line || this.talked[ev] || (mid && ((this.midN >= 2 && !big) || this.G.over))) return; if (mid && !big && ev !== 'sig' && Math.random() < 0.4) return;
      this.talked[ev] = 1; if (mid && !big) this.midN++; const text = line.replace('{time}', clockWords()).replace('{pot}', o.pot || ''); if (TALK_END.includes(ev)) { this.endLine = text; return; }
      const k = this.token; Proto.after(wait, () => { if (k === this.token) this.talk = { text, t: Proto.t }; });
    },
    // the hint: in a trick, the next step of a winning line (if you are still on one); at a table, what someone who thinks ahead would do in your place, without looking at their hand
    hintAct() { if (this.trick) { const L = this.trick.line, k = this.done.length; return JSON.stringify(this.done) === JSON.stringify(L.slice(0, k)) ? L[k] || null : null; } return this.hintJ.pick(); },
    showHint() { if (!this.mine() || this.hintJ) return; snd('uiMove'); this.foldAsk = -1; if (this.trick) { this.tellHint(); return; } this.hintJ = TPBrain.start(this.G, 0, { think: 400 }); this.hintW = performance.now(); this.hintT = Proto.t; this.hint = null; this.hintSel = this.sel; this.hintMsg = 'Looking for a good move.'; },
    tellHint() { const a = this.hintAct(); this.hintJ = null; this.hintT = Proto.t; this.hint = a; if (!a) { this.hintMsg = 'You can\'t win from here. Press RETRY to start again.'; return; } this.hintMsg = (a.extra ? 'Use +1 MANA first. ' : 'Hint: ') + sayMove(this.G, a); },
    // (the hint, drawn: a pale copy of the card goes from where it lies to where it would go. Nothing is picked up for you)
    drawHint() {
      const a = this.hint, G = this.G, L = this.L, s = Proto.t - this.hintT; if (!a || s > 5 || U.Drag || U.Peek || !this.mine()) return; if (a.t === 'raise') { const u = Feel.calm ? 0.75 : (s % 1.6) / 1.6, k = ease(u - 0.12, 0.5), [x0, y0] = this.tokenHome(), [x1, y1] = this.tokenOn(a.p); this.coin(lerp(x0, x1, k), lerp(y0, y1, k), 13, 0, { a: 0.7 * clamp(u / 0.12, 0, 1) * clamp((1 - u) / 0.18, 0, 1) }); return; } if (a.swap != null || (a.t !== 'play' && a.t !== 'move')) return; const c = a.t === 'play' ? G.hands[0][a.i] : G.pots[a.p].sides[0][a.i], b = c && Feel.of(c.uid), to = a.t === 'play' ? a.p : a.to, n = G.pots[to].sides[0].length; if (!b) return;
      const u = Feel.calm ? 0.75 : (s % 1.6) / 1.6, k = ease(u - 0.12, 0.5), z1 = L.zOf(n + 1), [sx, sy] = L.slot(to, 0, n, n + 1), z = lerp(b.s, z1, k), x = lerp(b.x, sx + CW * z1 / 2, k), y = lerp(b.y, sy + CH * z1 / 2, k), g = UI.g; g.save(); g.globalAlpha = 0.7 * clamp(u / 0.12, 0, 1) * clamp((1 - u) / 0.18, 0, 1); card(g, c, x - CW * z / 2, y - CH * z / 2, { z }); g.restore();
    },
    // a click where only a drag does anything: say so (how: what to do with this one)
    tell(s) { if (!this.mine()) return; this.tellT = Proto.t; this.tellMsg = s === 'read' ? 'Hold a card to read it.' : `${Stage.touch ? 'Drag it' : 'Hold the mouse button and drag it'} to ${s === 'leaf' ? 'another pot to move it' : 'a pot to play it'}.`; },
    // (in words, for a screen reader. On the screen the line down the left tells it: threepots-history.js)
    say(pl, text) { if (pl >= 0) { const W = pl ? 'Your opponent' : 'You', s = pl ? 's' : ''; text = text.replace(/^Folds/, `${W} fold${s}`).replace(/^Ends the turn/, `${W} end${s} ${pl ? 'their' : 'your'} turn`); }
      const el = document.getElementById('say'); if (el) el.textContent = (pl < 0 || /^You(r opponent)? /.test(text) ? '' : pl ? 'Your opponent: ' : 'You: ') + text; },
    mine() { return !!this.G && !this.G.opening && !this.G.over && this.G.turn === 0 && !this.busy && !this.attackFX && this.introT == null; },
    // what each side would have if the pots were counted now (what waits for the count is done first, as it will be)
    // (a face-down pot is left out: what is in it is not known until the end)
    count() {
      this.endView = TP.core.afterPass(this.G);
      const S = clone(this.G), D = S.over ? null : S.pots.find(P => P.sealed && P.open); this.sealed = !!D; if (D) D.open = false; if (!S.over) settle(S); this.now = S.won; this.lead = S.pots.map(P => (P.folded != null ? P.winner : P.sides[0].length || P.sides[1].length ? P.winner : null)); this.maybe = {}; },
    // Which pot a carried card is held over (by a finger, the card rides above it, and the card is what counts; but a finger still on the hand is over nothing, so a tap that slips plays nothing)
    potAt(x, y) { const L = this.L; if (Stage.touch && y > L.hy + 6) return -1; y -= lift(); const on = (x, y) => { for (let p = 0; p < 3; p++) if (x >= L.px(p) - 3 && x < L.px(p) + L.pw + 3 && y >= L.ty - 14 && y < L.ty + L.th + 12) return p; return -1; }, p = on(x, y), D = U.Drag, b = p < 0 && x > -900 && D && D.c && !Stage.touch && Feel.of(D.c.uid); return b ? on(b.x, b.y) : p; },          // (or most of the card is over it)
    // What would happen if the carried card were let go there: every card it would change, and what each pot would come to. (2026-12-22, the user: "ONLY when a card is dragged to its location,
    // it should show how it'd change on the field. currently clicking a card and seeing all 3 fields change is a bit confusing": so nothing is worked out until a card is held over a pot. sel: the card in your hand right now, and only while you drag it)
    would() {
      const p = this.aim, G = this.G, S = this.sel, a = p >= 0 ? this.actFor(p) : null; if (!a || a.swap != null) return null; const key = [p, S.t, S.i, S.p].join(':'); if (this.maybe[key]) return this.maybe[key];
      if (S.t === 'raise') return (this.maybe[key] = { p, by: {}, raise: true, me: null, down: false, pots: G.pots.map((P, i) => ({ a: total(P, 0), b: total(P, 1), chips: P.chips * (i === p ? 2 : 1), win: this.lead[i], same: i !== p })) });
      const c = S.t === 'hand' ? G.hands[0][S.i] : G.pots[S.p].sides[0][S.i], B = TPHist.look(G), T = clone(G); T.hold = true; T.quiet = false; apply(T, 0, a); const r = TPHist.record(B, T, 0, a, c), blind = has(c, 'iai') && S.t === 'hand' && (T.drew || []).length > 0; TP.parts.home(T); const E = clone(T), by = {}; settle(E); for (const q of r.fx) { if (blind && q.cut) { q.maybe = true; q.v1 = q.v0; q.cut = 0; } by[q.uid] = q; } if (r.c) r.c.draws = r.drew + (r.off ? 2 : 0);          // (blind: he cuts by a card that nobody has seen yet)
      const pots = T.pots.map((Q, i) => { const O = G.pots[i], n = [total(Q, 0), total(Q, 1)]; return { a: n[0], b: n[1], chips: Q.chips, win: Q.sealed || !(Q.sides[0].length + Q.sides[1].length) ? null : E.pots[i].winner, same: i !== p && n[0] === total(O, 0) && n[1] === total(O, 1) && Q.chips === O.chips }; });
      if (blind) for (const q of r.fx) if (q.maybe) Object.assign(pots[q.p], { b: '?', win: null, same: false }); return (this.maybe[key] = { p, by, pots, me: r.c, down: r.down });
    },
    leaf() {
      const a = this.options().move;
      return a ? [a.p, a.i] : null;
    },
    behind() { const p = this.G.pots.findIndex((P, k) => P.open && P.sides[0].length && this.lead[k] === 1 && total(P, 1) - total(P, 0) >= 4); return p < 0 ? null : p; },
    act(pl, a, drop) {
      const G = this.G, L = this.L || (this.L = U.layout(slotsOf(G), !!G.mana, !!G.decks)), open0 = G.pots.map(P => P.open), turn0 = G.turn, tn0 = G.tn && G.tn[0] + G.tn[1], mana0 = G.mana && G.mana[pl]; Object.assign(this, { sel: null, foldAsk: -1, endAsk: -9, hint: null, hintT: -9, hintJ: null });
      if (this.trick && pl === 0) { if (a.t === 'fold' && !this.trick.fold) { this.deny = Proto.t; snd('deny'); return; } if (a.t !== 'end') { this.done.push(a); this.movesLeft--; } }
      const hp0 = G.hp && G.hp.slice(), past = TPHist.look(G), mover = a.t === 'play' ? G.hands[pl][a.i] : a.t === 'move' ? G.pots[a.p].sides[pl][a.i] : null, v0 = {}, pin0 = {}, idWas = mover && mover.id, old = G.pots.map((P, p) => ({ a: total(P, 0), b: total(P, 1), lead: this.lead[p], chips: P.chips, light: P.beacon.slice(), locked: P.locked.slice() })), now0 = this.now, lost = {}, pot0 = {}; G.pots.forEach((P, p) => P.sides.forEach(S => S.forEach(c => { pot0[c.uid] = p; }))); for (const P of G.pots) for (const side of P.sides) side.forEach((c, i) => { v0[c.uid] = c.v; pin0[c.uid] = c.pin; lost[c.uid] = Object.assign({ at: i }, c); });
      const cost = !G.mana ? 0 : a.t === 'play' ? priceOf(mover.id) : a.t === 'move' ? MANA.move : 0; this.guest = null; G.hold = true; const said = apply(G, pl, a), rec = TPHist.record(past, G, pl, a, mover); rec.home = mover != null && G.home === mover.uid; const dk = TPDeck.catch_(true); this.say(pl, (a.extra ? 'Used +1 mana. ' : '') + said);          // (hold: a card that goes back to the hand it came from lies on the table until its work has been seen)
      if (a.extra) TPGems.gain(1);
      if (cost) TPGems.pay(cost, mover.uid); const none = pl === 1 && a.t === 'end' && !this.nth; this.nth++; if (a.t !== 'end') this.keepPast(rec); if (pl === 0 && a.t !== 'raise' && a.t !== 'stay' && a.t !== 'end') { this.turns++; this.did1++; } if (a.t !== 'end') this.lastPot = a.t === 'move' ? a.to : a.p;
      const mute1 = a.t === 'play' && hushed(G.pots[a.p], mover), dark = pl === 1 && mover && G.pots[a.t === 'move' ? a.to : a.p].sealed;          // (laid face down: nothing on the screen may say which card it was)
      this.theirs1 = pl === 1 ? { c: mover && !dark ? Object.assign({}, mover) : null, said: (a.extra ? '+1 MANA  ' : '') + said.replace(/^.*? (goes into|moves from)/, '$1'), t: Proto.t, full: (a.extra ? '+1 MANA  ' : '') + said } : null; G.last = 0;
      this.stage(pl, a, mover, rec, { old, pin0, lost, now0, dark, drop, pot0, dk });
      // (the Sackhead: in the rules he is in the hand again from here on. On the screen he lies where he was played until his stone is back: this.guest)
      { const q = TP.parts.home(G), dh = TPDeck.catch_(); if (q && q.off) { const me1 = this.guest = { p: q.p, w: q.w, i: q.i, uid: q.uid, c: q.as }; rec.drew += dh.drew.length; this.calmT = Math.max(this.calmT, Proto.t + TPDeck.home(q, dh, this.homeT || 0, () => { if (this.guest === me1) this.guest = null; })); } else if (q && !dark) { const me1 = this.guest = { p: q.p, w: q.w, i: q.i, uid: q.uid, c: q.as }; Feel.later(this.homeT || 0, () => { if (this.guest !== me1) return; this.guest = null; const b = Feel.of(q.uid); Feel.say('tpHome'); if (!b) return; if (q.w) Feel.ghost(q.as, b, this.theirX || 60, this.theirY || 12, 0, 0.3, { s1: 0.32, spin: 0.3 }); else Feel.carry(q.uid, 0); }); } }
      // what they say to it: their own card landing first, then a cut either way, then a fold
      { const cutOn = w => G.pots.some(P => P.sides[w].some(c => v0[c.uid] != null && c.v < v0[c.uid])), ev = pl === 1 && mover && !dark && idWas === this.foe.prize ? 'sig' : a.t === 'play' || a.t === 'move' ? (cutOn(1 - pl) ? (pl ? 'hurt' : 'cut') : null) : a.t === 'fold' ? (pl ? 'tfold' : 'fold') : a.t === 'raise' ? (pl ? 'raise' : houseIs(G, 'nofold') ? 'stay' : null) : a.t === 'stay' ? (pl ? 'stay' : null) : null; if (ev && !this.trick) this.chat(ev, 0.6, { pot: POTNAME[a.p] }); }
      if (!this.trick) for (const w of [0, 1]) TPBrain.watch(G, w);          // (both sides remember what has lain on the table)
      const more = G.mana && a.t === 'play' ? G.mana[pl] - (mana0 + (a.extra ? 1 : 0) - cost) : 0, n0 = (G.did || []).length, ended = advance(G); for (const who of ended) this.say(who, `${who ? 'Your opponent has' : 'You have'} nothing left to play. ${who ? 'Their' : 'Your'} turn is over.`);
      if (more > 0) TPGems.gain(more, Math.max(0.1, this.calmT - Proto.t - 0.2)); if (!this.trick && !G.over && G.tn[0] + G.tn[1] !== tn0) { TPDeck.catch_(); this.newTurn(Math.max(0, this.calmT - Proto.t) + 0.12); if (none && G.turn === 0 && !countsOnPass(G)) { this.tellMsg = 'Your opponent didn\'t play a card.'; this.tellT = this.turnT + 0.6; } } else if (G.over) TPGems.end(0, true); this.count(); if ((G.did || []).length > n0) this.last(G.did.slice(n0));
      if (hp0) for (const w of [0,1]) if (G.hp[w] < hp0[w]) {
        this.hpFlash = { w, last: G.lastPotHit, n: hp0[w]-G.hp[w], t: Proto.t };
        this.say(-1, (w ? 'Opponent lost ' : 'You lost ') + this.hpFlash.n + (G.lastPotHit ? ' life from the last pot. ' : ' life. ') + (G.ko ? 'Knockout.' : G.hp[w]+' left.'));
        Feel.say('tpCut'); Feel.shake(1);
      }
      if (!G.over && G.pots.some((P,p) => open0[p] && !P.open && P.folded == null)) {
        this.tellCount(open0);
        this.calmT = this.countEnd;
      }
      if (G.over) { this.tellCount(open0);
        this.busy = true; this.finish(); } else if (G.turn === 1) this.theirs(); else if (this.trick && this.movesLeft <= 0) this.act(0, { t: 'end' });
    },
    // How a move is shown. The card flies to its place and lands. Then what it did, one thing after another; then the chips go in and the totals change. The rules have all been worked out
    // already: until its moment comes, a card (hide) or a pot (held) is shown as it was. calmT: when it is all over
    stage(pl, a, me, r, o) {
      const G = this.G, L = this.L, F = Feel, side = pl ? -1 : 1, hide = this.hide = {}, held = this.held = o.old.map(q => Object.assign({}, q)), ends = [0, 0, 0], sp = [this.scoreAt(0), this.scoreAt(1)], gap = this.gap = {}; const mute = me && a.t === 'play' && r.p >= 0 && hushed(G.pots[r.p], me); let at = 0, k = 0, cx = L.px(1) + L.pw / 2, cy = L.mid, own = null, job = null; this.sc = o.now0;
      if (a.t === 'attack') {
        const pair = [pl, 1 - pl].map(w => {
          const q = r.fx.find(f => f.w === w && f.p === a.p);
          const c = o.lost[q.uid];
          if (q.gone) gap[a.p * 2 + w] = c.at;
          return { ...q, c, n: G.pots[a.p].sides[w].length + (q.gone ? 1 : 0) };
        });
        const hit = F.calm ? 0 : 0.32, end = hit + (F.calm ? 0.32 : 0.42);
        const strike = this.attackFX = { pair, hit, end, t0: Proto.t };
        if (!F.calm) F.later(0.14, () => F.say('tpThrow'));
        F.later(hit, () => {
          F.say('tpCut'); F.say('tpLand', 0.65); F.buzz(12); F.shake(1.5);
          if (this.held === held) { this.held = []; this.sc = null; }
        });
        F.later(end, () => {
          if (this.attackFX === strike) this.attackFX = null;
          if (this.gap === gap) this.gap = {};
        });
        this.calmT = Proto.t + end;
        return;
      }
      for (const q of r.fx) if (q.gone && !q.dark && q.p >= 0 && o.lost[q.uid]) gap[q.p * 2 + q.w] = o.lost[q.uid].at;          // (a card that is eaten or sent home keeps its place in the row until that is seen: the one that eats it lands beside it)
      if (a.t === 'raise' || a.t === 'stay') { this.stageRaise(pl, a, r); return; }
      const pop = (q, s, col, dy = 0) => { const b = F.of(q.uid); if (b) this.pops.push({ x: b.x + 3, y: b.y + 8 + dy, s, col, t0: Proto.t, uid: q.uid }); };
      if (me) {
        const S = G.pots[r.p].sides[pl], i = S.findIndex(c => c.uid === me.uid), e = gap[r.p * 2 + pl], n = Math.max(1, S.length) + (e == null ? 0 : 1), q = L.slot(r.p, pl, Math.max(0, i) + (e <= i ? 1 : 0), n), z = L.zOf(n), b = F.of(me.uid), w = clamp((me.v - 1) / 7 + (DEFS[me.id].sig ? 0.25 : 0), 0.1, 1); cx = q[0] + CW * z / 2; cy = q[1] + CH * z / 2;
        if (r.c && !r.c.dark) hide[me.uid] = { v: r.c.v0, id: r.c.was, pin: o.pin0[me.uid] };
        if (b) { const far = Math.hypot(b.x - cx, b.y - cy), was = r.c && !r.c.dark ? r.c.was : me.id; own = DEFS[was].sig && !o.dark && !mute ? LG.enter(was, a.t === 'play') : null; at = F.fly(me.uid, Object.assign({ d: pl ? 0.36 : o.drop ? clamp(0.13 + far / 1500, 0.15, 0.27) : clamp(0.19 + far / 1500, 0.22, 0.34), up: pl ? 5 : o.drop ? 5 + far * 0.07 : 24, big: pl ? 0.3 : 0.1, spin: (cx - b.x) * 0.0007 * side, flip: pl === 1 && a.t === 'play' && !o.dark, hit: 0.1 + 0.07 * w, sh: o.drop ? 13 : 0, land: b => {
          F.say('tpLand', mute ? 0.15 : w); if (!mute) { F.dust(b, w > 0.55); F.shake(0.7 + w * 1.5); } if (!pl) F.buzz(8 + Math.round(w * 10)); if (mute) return; if (DEFS[me.id].sig && !o.dark) { F.light(me.uid); if (own) { const hit = r.fx.filter(q => q.cut && !q.dark).sort((q, r) => r.cut - q.cut)[0], hb = hit && F.of(hit.uid); LG.slam(was, b, hb, job.goes); } else Sparks.burst(b.x, b.y, 14, side); } else if (!o.dark && !G.pots[r.p].sealed) Small.touch(was, b);
          S.forEach((c, j) => { if (c.uid !== me.uid) F.kick(c.uid, Math.sign(j - i) * (60 + 60 * w), -20 * w, Math.sign(j - i) * (0.7 + w)); }); } }, own)); F.say('tpThrow'); if (a.t === 'move' && !DEFS[was].sig) Small.go(me.uid); }
        F.later(at, () => { if (!r.c || !(r.c.cut || r.c.up || r.c.id !== r.c.was)) this.unhide(me.uid, hide); }); ends[r.p] = at;
      }
      // (a card that is pushed, or brought along, waits where it was until the one that does it is down: the Figurehead, the Stevedore, the Two)
      if (me) G.pots.forEach((P, p) => P.sides.forEach(S => S.forEach(c => { if (c.uid !== me.uid && o.pot0[c.uid] != null && o.pot0[c.uid] !== p) { const d = at + (own ? own.wait * 0.4 : 0.05); F.carry(c.uid, d); F.later(d, () => { F.say('tpThrow'); F.shake(1.2); }); F.later(d + 0.3, () => { F.say('tpLand', 0.6); const b = F.of(c.uid); if (b) F.dust(b, false); }); ends[p] = Math.max(ends[p], d + 0.34); ends[o.pot0[c.uid]] = Math.max(ends[o.pot0[c.uid]], d); } })));
      // What it did. A special card goes over and does it, and so does one that only answers (threepots-deeds.js). A plain one does it with a small move (threepots-small.js):
      // job.of(q) is when each part of what happened to a card is seen
      const list = (r.c && !r.c.dark && (r.c.cut || r.c.up || r.c.id !== r.c.was) ? [r.c] : []).concat(r.fx.filter(q => !q.dark)), step = list.length > 5 ? 0.05 : 0.075;
      const base = me ? at + 0.08 + (own ? own.wait : 0) : 0, dk = me && o.dk && (o.dk.drew.length || o.dk.sunk.length) ? TPDeck.stage(o.dk, { pl, me, at: base, lead: mute || o.dark ? 0 : Deed.lead(me.id) }) : { first: 0, end: 0 };
      // (Lord Haru draws first, and cuts by what he drew. first: when a card that grows with every card you draw may grow)
      job = Deed.plan({ G, L, pl, a, me, r, list, step, mute, dark: o.dark, lost: o.lost, light: r.p >= 0 && o.old[r.p] && o.old[r.p].light, cx, t0: me && has(me, 'iai') && dk.end ? dk.end + 0.12 : base, reach: base, drawn: dk.first, touches: dk.end > 0 });
      const tell = (q, e, n) => {
        const b = F.of(q.uid), cut = e.cut || 0, up = e.up || 0, both = cut && up; if (e.all) this.unhide(q.uid, hide); else if (hide[q.uid]) hide[q.uid].v = Math.max(0, hide[q.uid].v - cut + up);
        if (cut) { if (!e.mark) this.struck[q.uid] = Proto.t; F.light(q.uid); F.kick(q.uid, (Math.random() - 0.5) * 120, (q.w ? -1 : 1) * 170, (Math.random() < 0.5 ? -1 : 1) * 3.4); F.shake(0.5 + 0.25 * cut); F.say('tpCut', n); pop(q, '-' + cut, BAD, both ? 9 : 0); if (b) F.spray(b.x, b.y, { n: 7 + 3 * cut, a0: (q.w ? -1 : 1) * Math.PI / 2, spread: 2.6, v: 150, col: ['#fff2cc', '#ff8a4a', '#8a2418'], life: 0.42 }); if (!pl || !q.w) F.buzz(10); }
        if (up > 0) { F.hop(q.uid); if (!cut) F.light(q.uid, '#9af0b4'); F.say('tpUp', n); pop(q, '+' + up, GOOD, both ? -9 : 0); if (b) F.spray(b.x, b.y + 14, { n: 6, a0: -Math.PI / 2, spread: 1.4, v: 80, g: -40, w: 26, col: ['#e6fff0', '#9af0b4', '#2f7a50'], life: 0.5 }); }
        else if (up < 0) { F.kick(q.uid, 0, 60, 2); pop(q, String(up), BAD, both ? -9 : 0); }          // (tired from moving, by the Gatekeeper's rule)
        if (!e.all) return;
        if (q.froze) { F.say('tpFrost'); F.light(q.uid, '#f2fbf8'); F.kick(q.uid, 0, 0, 3); if (b) F.spray(b.x, b.y, { n: 12, a0: 0, spread: 6.3, v: 90, g: 60, col: ['#ffffff', '#d8efe8', '#8ab0a8'], life: 0.5 }); }
        if (q.id !== q.was) { F.light(q.uid); F.hop(q.uid); if (b) Sparks.burst(b.x, b.y, 22, 1); }
      };
      for (const q of list) {
        const n = k++, E = job.of(q), s = E[E.length - 1].t; ends[q.p] = Math.max(ends[q.p] || 0, s);
        if (q.gone === 'out' || q.gone === 'discard') {
          const b = F.of(q.uid);
          if (b) F.ghost(o.lost[q.uid],b,b.x,b.y+8,s,0.18,{s1:0.1,spin:0.35});
          F.later(s, () => {
            if (this.gap === gap) delete gap[q.p*2+q.w];
            if (b) this.pops.push({x:b.x,y:b.y,s:q.gone==='out'?'OUT':'SWAP',col:q.gone==='out'?BAD:GOOD,t0:Proto.t,uid:q.uid});
            F.say(q.gone==='out'?'tpCut':'tpHome');
          });
          continue;
        }
        if (q.gone) { F.later(s + (q.gone === 'eaten' ? 0.2 : 0.1), () => { if (this.gap === gap) delete gap[q.p * 2 + q.w]; }); const b = F.of(q.uid), c = o.lost[q.uid], ate = q.gone === 'eaten'; if (q.gone === 'deck') { job.end = Math.max(job.end, TPDeck.shuffle(q.w, TPDeck.put(q.w, c, b && { x: b.x, y: b.y, s: b.s }, s) + 0.04)); continue; } if (b && c && (ate || q.w)) F.ghost(c, b, ate ? (job.goes ? b.x : cx) : (this.theirX || 60), ate ? (job.goes ? b.y : cy) : this.theirY || 12, s, ate ? 0.2 : 0.3, { s1: ate ? 0.15 : 0.32, spin: ate ? 1.6 : 0.3 }); else if (b && a.t === 'move') F.carry(q.uid, s); if (ate) F.later(s + 0.18, () => { F.say('tpEat'); if (me) F.hop(me.uid); }); else F.later(s + (n % 6) * 0.03, () => F.say('tpHome')); continue; }
        if (!hide[q.uid]) hide[q.uid] = { v: q.v0, id: q.was, pin: o.pin0[q.uid] };
        E.forEach((e, i) => F.later(e.t, () => tell(q, e, n + i)));
      }
      G.pots.forEach((P, p) => { if (P.locked[1 - pl] > o.old[p].locked[1 - pl]) { const d = at + (own ? 0.34 : 0.06); this.lockT[p] = Proto.t + d; F.later(d, () => { F.say('bossSlam'); F.shake(2.2); }); } });          // (the frame shuts round the pot just after the Magistrate is down)
      if (me && !mute && a.t === 'play' && has(me, 'roost') && G.decks && G.decks[pl].length) ends[r.p] = Math.max(ends[r.p], TPDeck.bless(pl, 1, base + 0.2));
      const done = Math.max(at + (own ? own.last : 0), job.end, dk.end, ...ends); this.homeT = Math.max(job.end, at + (own ? own.wait : 0)) + 0.12;
      // the chips: pulled over from another pot, or put in from the side of the one who played
      const dc = r.chips.slice(), gone = []; dc.forEach((d, p) => { if (G.pots[p].folded == null || a.t !== 'fold') for (; d < 0; d++) gone.push(p); }); let m = 0, last = r.home ? Math.max(done, this.homeT + 0.36) : done;
      if (a.t === 'fold') { this.shutT[a.p] = Proto.t; F.say('tpHome'); last = Math.max(last, this.pay(a.p, 1 - pl, G.pots[a.p].took || 0, 0.12, 0, () => {})); }
      else for (const p of [r.p].concat([0, 1, 2].filter(p => p !== r.p))) for (let i = 0; i < Math.max(0, dc[p] || 0); i++) {
        const src = gone.shift(), n = m++, d = src != null && job.reel(src) || (me ? at + 0.1 + (own ? own.wait : 0) : 0) + n * 0.075, x = L.px(p) + L.pw / 2 - 18, from = src != null ? [L.px(src) + L.pw / 2 - 18, L.mid] : [cx, pl ? L.ty - 8 : L.ty + L.th + 8]; if (src != null) F.later(d, () => { if (held[src]) held[src].chips--; this.chipT[src] = Proto.t; }); if (src != null) { ends[src] = Math.max(ends[src], d); if (a.t === 'move' && src === a.p) F.later(0.04, () => { if (this.held !== held || !held[src]) return; const P = G.pots[src]; if (total(P, pl) !== held[src][pl ? 'b' : 'a']) this.totT[src][pl] = Proto.t; Object.assign(held[src], { a: total(P, 0), b: total(P, 1), lead: this.lead[src] }); }); }          // (until then that pot still shows the chip. The card has left it already)
        const e = F.toss(from[0], from[1], x, L.mid - 6, d, n, () => { if (held[p]) held[p].chips++; this.chipT[p] = Proto.t; F.say('tpChip', n); F.spray(x, L.mid, { n: 4, a0: -Math.PI / 2, spread: 2.4, v: 70, col: ['#fff2cc', '#ffc062', '#8a5a1c'], life: 0.3 }); }); ends[p] = Math.max(ends[p], e); last = Math.max(last, e);
      }
      gone.forEach((p, i) => { const d = job.burn || at + 0.12 + (own ? own.wait : 0) + i * 0.07; F.later(d, () => { if (held[p]) held[p].chips--; this.chipT[p] = Proto.t; Sparks.burst(L.px(p) + L.pw / 2 - 18, L.mid, 16, 1); F.say('tpHome'); }); ends[p] = Math.max(ends[p], d); last = Math.max(last, d); });          // (burned)
      // the totals, pot by pot, each when its own cards have settled
      [0, 1, 2].forEach(p => F.later(ends[p] + 0.04, () => { const P = G.pots[p]; if (total(P, 0) !== held[p].a) this.totT[p][0] = Proto.t; if (total(P, 1) !== held[p].b) this.totT[p][1] = Proto.t; if (this.held === held) held[p] = null; }));
      if (a.t === 'end') { F.say('tpKnock'); F.shake(0.6); }
      F.later(last + 0.08, () => { if (this.sc && !G.over) { const was = this.sc; for (const w of [0, 1]) if (was[w] !== this.now[w]) this.scT[w] = Proto.t; } this.sc = null; }); this.calmT = Proto.t + last + 0.08;
    },
    // RAISE (2026-12-23). Each side has one chip marked x2 (tok: the one on its way to a pot, or lying on it). Yours lies beside your hand and you drag it, as you do a card.
    // Where the chip lies: beside your hand, by their cards, and on a pot
    tokenHome() { const L = this.L, P = L.past; return L.wide ? [P.x + 15, L.hy + CH * L.hz / 2] : [P.x + 15, L.say.y + L.say.h - 14]; },
    tokenOn(p) { const L = this.L; return L.pw < 118 ? [L.px(p) + L.pw / 2, L.mid - 34] : [L.px(p) + L.pw - 17, L.mid]; },
    // may you raise some pot now? (asked: they have raised one, and wait for you)
    canRaise() { const G = this.G; return [0, 1, 2].some(p => canRaise(G, 0, p)); },
    // why not: this pot, or (no pot given) any of them
    tooDear() { const n = this.wants(); return `${this.sel.t === 'leaf' ? 'Moving a Leaf' : 'This card'} costs ${n} mana. You have ${this.G.mana[0]}.`; },
    raiseNo(p) { const G = this.G, full = q => brim(G, q); if (G.stood[1]) return 'Your opponent has no turns left, so you can\'t raise any more.'; if (p != null) return G.pots[p].raised ? 'This pot has been raised already.' : full(p) ? 'Both sides are full, so it is too late to raise this pot.' : 'You can raise a pot once you both have a card in it.';
      const L = [0, 1, 2].filter(q => G.pots[q].open && !G.pots[q].raised); return !L.length ? 'Every pot left has been raised already.' : L.every(full) ? 'It is too late to raise. Both sides are full in every pot left.' : 'You can raise a pot once you both have a card in it.'; },
    asked() { return this.mine() && !!this.G.ask; },
    dragToken() { return { grab: true, start: () => { this.sel = { t: 'raise' }; this.foldAsk = -1; this.endAsk = -9; this.histPin = null; const [x, y] = this.tokenHome(); this.grab = { x: clamp(Mouse.x - x, -12, 12), y: clamp(Mouse.y - y, -12, 12), t: Proto.t }; this.tokAt = [x, y]; Feel.say('tpLift'); Feel.say('tpChip', 0); Feel.buzz(6); }, drop: (x, y) => {
      const p = this.potAt(x, y), a = p >= 0 ? this.actFor(p) : null; this.aim = -1; if (a) { this.act(0, a, true); return; } if (p >= 0 && this.whyNot(p)) { this.deny = Proto.t; snd('deny'); } else { Feel.say('tpHome'); if (Math.hypot(Mouse.x - this.tokenHome()[0], Mouse.y - this.tokenHome()[1]) < 14) { this.tellT = Proto.t; this.tellMsg = 'Drag the raise onto a pot to double its chips.'; } } this.tokBack = { x: this.tokAt[0], y: this.tokAt[1], t: Proto.t }; this.sel = null; } }; },
    // The chip is slapped down on the pot. The answer: it is turned over and its chips pour out of it, or the pot is folded and it goes
    stageRaise(pl, a, r) {
      const G = this.G, L = this.L, F = Feel, p = a.p, held = this.held, to = this.tokenOn(p), t = Proto.t; let at = 0.05, end;
      if (a.t === 'raise') { const from = pl ? [this.tokenTheirs || 60, 12] : this.tokAt || this.tokenHome(), T = F.calm ? 0.05 : pl ? 0.42 : 0.2; this.tok = { p, pl, from, t0: t, T, hit: t + T }; at = T; F.say('tpThrow');
        F.later(T, () => { F.say('tpRaise'); F.shake(3); F.buzz(22); this.chipT[p] = Proto.t; for (const S of G.pots[p].sides) S.forEach((c, i) => F.kick(c.uid, (i - (S.length - 1) / 2) * 40, 0, (i % 2 ? 1 : -1) * 1.6)); F.spray(to[0], to[1], { n: 16, a0: -Math.PI / 2, spread: 6.3, v: 150, col: ['#fff2cc', '#ffc062', pl ? '#3f8a5e' : '#e0562a'], life: 0.45 }); }); end = T + 0.35; }
      else end = 0.1;
      const n = Math.max(0, r.chips[p]); if (n) {          // (doubled: out of the chip, one after another, faster and faster)
        const d0 = a.t === 'stay' ? 0.3 : at + 0.3; F.later(d0 - 0.18, () => { if (this.tok) this.tok.flip = Proto.t; F.say('tpStay'); }); let last = d0;
        for (let i = 0; i < n; i++) { const d = d0 + 0.62 * (1 - Math.pow(1 - i / Math.max(6, n), 1.7)); last = Math.max(last, F.toss(to[0], to[1] - 4, L.px(p) + L.pw / 2 - 18, L.mid - 6, d, i, () => { if (held[p]) held[p].chips++; this.chipT[p] = Proto.t; F.say('tpChip', i); }, { up: 26, T: 0.26 })); }
        F.later(last, () => { F.shake(1.6); F.light && G.pots[p].sides.flat().forEach(c => F.hop(c.uid)); }); end = last + 0.1; }
      this.held.forEach((h, q) => F.later(end, () => { if (this.held === held) held[q] = null; })); F.later(end, () => { if (this.sc && !G.over) { const was = this.sc; for (const w of [0, 1]) if (was[w] !== this.now[w]) this.scT[w] = Proto.t; } this.sc = null; }); this.calmT = t + end;
    },
    // the chip itself: struck gold with its x2, your orange or their green round the edge. turn: 0 its face, 1 its back (it is thin seen from the side)
    coin(x, y, r, pl, o = {}) {
      const g = UI.g, c = pl ? ['#8fe0b0', '#3f8a5e', '#1b4a32'] : ['#ffd08a', '#e8642a', '#7a2410'], sx = Math.max(0.12, Math.abs(Math.cos((o.turn || 0) * Math.PI))); g.save(); g.translate(U.snap(x), U.snap(y)); if (o.a != null) g.globalAlpha *= o.a;
      g.fillStyle = 'rgba(4,3,8,0.55)'; g.beginPath(); g.ellipse(1.5, 2 + (o.up || 0), r * sx + 1, r + 1, 0, 0, 7); g.fill(); g.translate(0, -(o.up || 0) * 0.4); g.scale(sx, 1); g.rotate(o.spin || 0);
      const disc = (q, f) => { g.fillStyle = f; g.beginPath(); g.arc(0, 0, q, 0, Math.PI * 2); g.fill(); }; disc(r + 1.2, INK); const G1 = g.createLinearGradient(-r, -r, r, r); G1.addColorStop(0, c[0]); G1.addColorStop(0.35, c[1]); G1.addColorStop(1, c[2]); disc(r, G1);
      g.fillStyle = '#fff2dc'; for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; g.beginPath(); g.arc(0, 0, r - 0.4, q - 0.16, q + 0.16); g.arc(0, 0, r * 0.76, q + 0.2, q - 0.2, true); g.fill(); }
      disc(r * 0.73, INK); const G2 = g.createLinearGradient(-r, -r, r * 0.6, r); G2.addColorStop(0, '#ffe9b0'); G2.addColorStop(0.45, '#c8862e'); G2.addColorStop(1, '#6a3a12'); disc(r * 0.68, G2); disc(r * 0.58, '#241014'); g.rotate(-(o.spin || 0));
      g.strokeStyle = 'rgba(255,250,235,0.75)'; g.lineWidth = Math.max(0.7, r * 0.08); g.beginPath(); g.arc(0, 0, r * 0.9, Math.PI * 1.08, Math.PI * 1.5); g.stroke(); const n = r > 17 ? 2 : 1; if (r > 9) num(g, 'x2', 0.5, -5.5 * n, n, '#ffe6a8', { align: 'center' }); else uiText('x2', 0.5, 3.5, { color: '#ffe6a8', align: 'center' }); g.restore();
    },
    // yours beside your hand, theirs by their cards. Gone once it has been used
    drawTokens() {
      const G = this.G, t = Proto.t; if (this.trick || G.over) return; const [x, y] = this.tokenHome(), yo = (1 - back(Proto.age - 0.3, 0.3)) * 70;
      if (G.raise[0] > 0 && !(U.Drag && this.sel && this.sel.t === 'raise')) { const on = this.mine() && !G.ask, can = on && this.canRaise(), ov = over(x - 16, y - 16, 32, 32), b = this.tokBack, k = b ? ease(t - b.t, 0.2) : 1, X = b ? lerp(b.x, x, k) : x, Y = b ? lerp(b.y, y, k) : y;
        if (can && !Feel.calm) { const u = (t * 0.7) % 1; UI.g.save(); UI.g.globalAlpha = 0.5 * (1 - u); UI.g.strokeStyle = HOT[1]; UI.g.lineWidth = 1.4; UI.g.beginPath(); UI.g.arc(x, y + yo, 13 + u * 5, 0, 7); UI.g.stroke(); UI.g.restore(); }
        const f = () => this.coin(X, Y + yo - (ov && can ? 2 : 0), 13, 0, { a: can || !on ? 1 : 0.45, up: ov && can ? 3 : 0, spin: ov && can ? Math.sin(t * 3) * 0.12 : 0 }); if (b && k < 1) this.late.push(f); else f();
        if (ov) U.TIP = !G.stood[1] && (can || !on) ? `Drag x2 once per game. ${houseIs(G, 'nofold') ? 'Doubles now.' : 'They fold or double.'} Pays after their next turn.` : this.raiseNo();
        tap(x - 16, y - 16, 32, 32, 'raise', () => { if (can) { this.tellT = t; this.tellMsg = 'Drag the raise onto a pot to double its chips.'; } else if (on) { this.deny = t; snd('deny'); this.tellT = t; this.tellMsg = this.raiseNo(); } }, { pad: 2, drag: can ? this.dragToken() : null }); }
      const q = this.tok; if (q && t < q.t0 + q.T) this.late.push(() => { const u = clamp((t - q.t0) / q.T, 0, 1), k = u * u * (3 - 2 * u), [bx, by] = this.tokenOn(q.p), h = Math.sin(u * Math.PI) * (q.pl ? 46 : 16); this.coin(lerp(q.from[0], bx, k), lerp(q.from[1], by, k) - h * 0.5, lerp(q.pl ? 8 : 14, this.tokR(), k) * (1 + 0.5 * Math.sin(u * Math.PI)), q.pl, { spin: u * 6.28 * (q.pl ? 1 : 0.5), up: h * 0.5 }); });
    },
    tokR() { return this.L.pw < 118 ? 11 : 13; },
    // on its pot: waiting for the answer it beats like a heart, and once the pot is doubled it stays there
    deadline(P) {
      return P.reply === this.G.turn ? (P.reply ? 'Pays when their turn ends.' : 'Pays when you end this turn.')
        : P.reply ? 'Pays after their next turn.' : 'Pays after your next turn.';
    },
    drawTokenOn(p) {
      const q = this.tok, G = this.G, P = G.pots[p], t = Proto.t, ask = G.ask && G.ask.p === p; if (!ask && !P.raised) return; if (q && q.p === p && t < q.t0 + q.T) return; const [x, y] = this.tokenOn(p), pl = ask ? G.ask.by : P.raisedBy == null ? (q && q.p === p ? q.pl : 0) : P.raisedBy, r = this.tokR(), g = UI.g, hit = q && q.p === p ? t - q.hit : 9, fl = q && q.p === p && q.flip ? clamp((t - q.flip) / 0.36, 0, 1) : 1;
      if (ask && !Feel.calm) { const u = (t * 1.3) % 1; g.save(); g.globalAlpha = 0.6 * (1 - u); g.strokeStyle = pl ? '#8fe0b0' : HOT[1]; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r + 1 + u * 10, 0, 7); g.stroke(); g.restore(); }
      this.coin(x, y, r * (1 + 0.35 * Math.max(0, 1 - hit / 0.16) + (ask ? 0.05 * Math.sin(t * 8) : 0)), pl, { turn: fl < 1 ? fl * 2 : 0, up: fl < 1 ? Math.sin(fl * Math.PI) * 14 : 0 }); if (!ask && !G.over && over(x - r, y - r, r * 2, r * 2)) U.TIP = this.deadline(P);
    },
    // They have raised a pot of yours: what it has now and what it would have, and the two answers. The other two pots step back while you decide
    drawAnswer(p) {
      const g = UI.g, L = this.L, G = this.G, P = G.pots[p], t = Proto.t, cx = L.px(p) + L.pw / 2, narrow = L.pw < 118, k = back(t - (this.tok ? this.tok.hit : t - 9), 0.22, 1.8), n = P.sides[0].length; if (k <= 0) return; const w = Math.min(L.pw + (narrow ? 2 : -6), 132), h = 47, x = Math.round(cx - w / 2), y = Math.round(L.mid - h / 2 + (1 - k) * 12);
      for (let q = 0; q < 3; q++) if (q !== p) { g.fillStyle = `rgba(8,7,11,${0.55 * clamp(k, 0, 1)})`; g.fillRect(L.px(q) - 2, L.py - 2, L.pw + 4, L.ph + 4); }
      g.save(); g.globalAlpha = clamp(k, 0, 1); slab(g, x + 3, y + 4, w, h, 6, 'rgba(4,3,8,0.6)'); slab(g, x - 1.5, y - 1.5, w + 3, h + 3, 6, '#3f8a5e'); slab(g, x, y, w, h, 6, '#14100f');
      const A = bigText(String(P.chips), 2, STILL, { outline: INK }), B = bigText(String(P.chips * 2), 2, HOT[0], { outline: INK }), rw = A.tw + 22 + B.tw, z = this.tokR() * 2 + 6, x0 = Math.round(cx - (rw + z) / 2), puff = 1 + 0.06 * Math.sin(t * 7); this.coin(x0 + this.tokR(), y + 14, this.tokR() * puff, 1);
      num(g, P.chips, x0 + z, y + 4, 2, STILL); TPHist.arrow(x0 + z + A.tw + 7, y + 14, 5, HOT[1]); num(g, P.chips * 2, x0 + z + A.tw + 19, y + 4, 2, HOT[0]);
      const a = narrow ? 34 : Math.round((w - 13) * 0.42), b = w - 13 - a, yy = y + h - 21; g.restore();
      btn(x + 4, yy, a, 18, 'FOLD', { id: 'fold' + p, pad: 5, small: narrow, click: () => this.answer('fold'), tip: `Fold: you get your ${n} card${s1(n)} back${houseIs(G, 'forge') ? ' with +1 each' : ''}. Your opponent gets the ${P.chips} chips.` });
      btn(x + a + 7, yy, b, 18, narrow ? 'STAY' : 'STAY IN', { id: 'stay' + p, pad: 5, small: narrow, hot: true, click: () => this.answer('stay'), tip: `Stay for ${P.chips * 2} chips. No more folds. Pays after your next turn.` });
    },
    answer(t) { if (this.asked()) this.act(0, { t, p: this.G.ask.p }); },
    // a card's number is shown as it is now. due: what the end of the duel has still to take off it, not seen yet (see last())
    unhide(uid, hide) { const n = this.due[uid]; if (!n) { delete hide[uid]; return; } for (const P of this.G.pots) for (const side of P.sides) for (const c of side) if (c.uid === uid) hide[uid] = { v: c.v + n, id: c.id, pin: c.pin }; },
    // The end cuts too (the Ink Master). did: what it did. It is seen after the last move and before the count
    last(did) {
      const F = Feel, G = this.G, at = {}; G.pots.forEach((P, p) => P.sides.forEach((side, w) => side.forEach(c => { at[c.uid] = { c, p, w }; }))); const Q = Deed.finale(G, did.filter(q => at[q[1]]), Math.max(0.1, this.calmT - Proto.t + 0.1)); if (!Q.list.length) return;
      for (const q of Q.list) this.due[q.uid] = (this.due[q.uid] || 0) + q.n; for (const uid in this.due) if (!this.hide[uid]) this.unhide(+uid, this.hide);
      Q.list.forEach((q, i) => F.later(q.t, () => { const { p, w } = at[q.uid], b = F.of(q.uid); this.due[q.uid] -= q.n; this.unhide(q.uid, this.hide); this.struck[q.uid] = this.totT[p][w] = Proto.t; F.light(q.uid); F.kick(q.uid, 0, (w ? -1 : 1) * 170, i % 2 ? 3 : -3); F.say('tpCut', i); if (b) this.pops.push({ x: b.x + 3, y: b.y + 8, s: '-' + q.n, col: BAD, t0: Proto.t }); })); this.calmT = Proto.t + Q.end;
    },
    dueIn(p, w) { let n = 0; for (const c of this.G.pots[p].sides[w]) n += this.due[c.uid] || 0; return n; },
    // where each side's chips are counted on the screen
    scoreAt(w) { const s = this.L.side; return this.L.wide ? [w ? s.x + s.w - 12 : s.x + 42, s.y + 13] : [w ? W - 110 : 36, 30]; },
    // One side's chips from one pot, thrown across to its score (d: how long until the first one goes. j0: how many went before them. add(n): one has arrived, worth n). What a Gleaner
    // brings in is thrown by the Gleaner itself, after the rest (2026-12-23: the pot said 8 chips and the count said 9, and nothing showed where the ninth came from). Returns when the last one lands
    pay(p, w, n, d, j0, add) {
      const G = this.G, L = this.L, F = Feel, P = G.pots[p], x = L.px(p) + L.pw / 2, to = this.scoreAt(w), N = P.winner === w && n ? P.sides[w].filter(c => !P.sealed && has(c, 'glean')) : [], own = n - N.length, m = Math.min(own, 9); let end = 0;
      for (let i = 0; i < m; i++) end = Math.max(end, F.toss(x + (i % 3 - 1) * 10, L.mid + 4 - i / 2, to[0], to[1], d + i * 0.045, i, () => { add(i === m - 1 ? own - m + 1 : 1); this.scT[w] = Proto.t; F.say('tpChip', j0 + i); }, { up: 34 }));
      N.forEach((c, i) => { const at = d + m * 0.045 + 0.16 + i * 0.14; this.gleanT[p] = Math.min(this.gleanT[p] || 1e9, Proto.t + at); end = Math.max(end, at + 0.42);
        F.later(at, () => { const b = F.of(c.uid); if (!b) { add(1); return; } F.hop(c.uid); F.light(c.uid); this.pops.push({ x: b.x + 3, y: b.y + 4, s: '+1', col: GOOD, t0: Proto.t, uid: c.uid }); F.spray(b.x, b.y - 6, { n: 7, a0: -Math.PI / 2, spread: 2.2, v: 80, col: ['#fff2cc', '#ffc062', '#8a5a1c'], life: 0.35 }); F.toss(b.x, b.y - 8, to[0], to[1], 0, 2, () => { add(1); this.scT[w] = Proto.t; F.say('tpChip', j0 + m + i + 1); }, { up: 46, T: 0.4 }); }); });
      return end;
    },
    // What each side takes from a pot that has been counted
    gets(p) { const P = this.G.pots[p]; return P.winner < 0 ? [P.took, P.took] : P.winner ? [P.kept || 0, P.took] : [P.took, P.kept || 0]; },
    // Which pot is counted when. (2026-12-23) It was always left to right, and in 46 duels out of 100 the last pot could not change anything any more. Now the one that decides it comes last: of all
    // the orders, the one in which the other side could still catch up for the longest, then the one that leaves the closest pot for the end. (A face-down pot is still turned over last)
    countOrder(open0) {
      const G = this.G, L = [0, 1, 2].filter(p => open0[p] && !G.pots[p].open && G.pots[p].folded == null), g = L.map(p => this.gets(p)), n0 = [0, 1].map(w => G.won[w] - g.reduce((n, q) => n + q[w], 0)); let best = null;
      const all = (Q, rest) => { if (rest.length) { rest.forEach((p, i) => all(Q.concat(p), rest.filter((_, k) => k !== i))); return; }
        let a = n0[0], b = n0[1], open = 0; Q.forEach((p, i) => { [a, b] = [a + this.gets(p)[0], b + this.gets(p)[1]]; const left = Q.slice(i + 1).reduce((n, q) => n + Math.max(...this.gets(q)), 0); if (left && Math.abs(a - b) <= left) open = i + 1; });
        const P = G.pots[Q[Q.length - 1]], near = P ? Math.abs(total(P, 0) - total(P, 1)) : 0, k = (Q.some((p, i) => G.pots[p].sealed && i < Q.length - 1) ? -1000 : 0) + open * 100 - near; if (!best || k > best.k) best = { k, Q, open }; };
      all([], L); return best;
    },
    // The count at the end, pot by pot: the cards that won it strike, the others are knocked back, and the chips go across to whoever won them. The score climbs as they arrive. If the last pot
    // decides it, everyone holds their breath for a moment first
    tellCount(open0) {
      const G = this.G, F = Feel, T = this.tally = G.won.slice(), { Q, open } = this.countOrder(open0); let t = Math.max(Proto.t + 0.7, this.calmT + 0.4), end = t;
      Q.forEach((p, i) => { const last = i === Q.length - 1, S = G.pots[p].sealed; if (S) t += 0.75; if (last && Q.length > 1 && open === Q.length - 1) { this.tense = { p, t0: t - 0.35, t1: t + (S ? 0 : 0.5) }; if (!S) t += 0.5; F.later(this.tense.t0 - Proto.t, () => F.say('tpRoll', this.tense.t1 - this.tense.t0)); }
        const at = this.reveal[p] = t; F.later(at - STRIKE - Proto.t, () => this.strike(p)); let j = 0; end = t; const get = this.gets(p);
        for (const w of [0, 1]) { T[w] -= get[w]; end = Math.max(end, Proto.t + this.pay(p, w, get[w], at - Proto.t + 0.14, j, n => { T[w] += n; })); j += get[w]; } t = Math.max(t + 0.65, end - 0.12); });
      this.countEnd = Q.length ? Math.max(t, end) : t;
      if (!G.over || G.ko) return;
      // (and the side that won is glad of it)
      const [a, b] = G.won, W = a > b ? 0 : b > a ? 1 : -1; if (W >= 0) F.later(this.countEnd + 0.12 - Proto.t, () => { let n = 0; for (const P of G.pots) if (P.winner === W) for (const c of P.sides[W]) F.later(n++ * 0.035, () => F.hop(c.uid)); });
    },
    // The cards that won a pot draw back and strike, all together, at the middle of it. If it is a tie both sides do, and both are thrown back
    strike(p) {
      const P = this.G.pots[p], F = Feel, w = P.winner, tie = w < 0, reach = Math.min(26, this.L.gapMid * 0.3) * (tie ? 0.7 : 1);
      for (const pl of [0, 1]) { const S = P.sides[pl], m = (S.length - 1) / 2; S.forEach((c, i) => { const away = pl ? -1 : 1;
        if (!tie && pl !== w) { F.later(STRIKE + 0.01, () => { F.kick(c.uid, (i - m) * 60, away * 300, (i % 2 ? 1 : -1) * 5.5); F.light(c.uid, '#ffa898'); }); return; }
        F.fly(c.uid, { d: 0.5, up: 0, hit: 0.05, path(b, u, f, cx, cy, z) { const s = u * 0.5, A = 0.11, B = STRIKE, k = s < A ? out3(s / A) * -0.32 : s < B ? lerp(-0.32, 1, ((s - A) / (B - A)) ** 2) : s < B + 0.04 ? 1 : 1 - out3((s - B - 0.04) / (0.5 - B - 0.04)), q = Math.max(0, k); b.x = cx - (i - m) * 5 * q; b.y = cy - away * reach * k; b.s = z * (1 + 0.1 * Math.abs(k)); b.r = (i - m) * -0.07 * q; b.h = 0; b.sh = 9 * Math.abs(k); b.turn = 1; } }); }); }
    },
    keepPast(r) { r.n = this.histN = (this.histN || 0) + 1; this.hist.unshift(r); },
    // Their turn (tools/threepots-brain.js). They think a few thousandths of a second in every frame, so the table never stops for it. How long they take says something: at once when there is
    // little to think about, up to two seconds at the last tables (quicker once you have stood and only watch, and at the fast speed). (WAIT: a slow phone gets no longer than this, unless they have hardly begun, and they play what looks best by then)
    theirs() { this.busy = true; this.idle1 = !this.G.ask && !legal(this.G, 1).some(a => a.t === 'play' || a.t === 'move' || a.t === 'attack'); this.mind = TPBrain.start(this.G, 1, this.mindOf()); this.mindT = Proto.t; this.mindW = performance.now(); },
    // The Dealer goes easy on you until you have beaten him. The rest remember the cards you brought last time (not in the long night: that deck is another one every time)
    mindOf() { const F = this.foe, easy = this.easy(); return Object.assign({}, easy ? F.easy : F.mind, { met: easy || this.mode === 'night' ? null : (SAVE.met || {})[F.id] }); },
    step(dt) {
      if (TP.song !== 'cards' && this.ended()) TP.song = 'cards';          // the duel is over: the song settles again under the result
      if (this.introT != null && !this.introWait && Proto.t > this.introT + 2.8 && !U.Peek) this.closeIntro();
      const ms = clamp(dt * 300, Stage.touch ? 6 : 8, 14);          // (a third of a long frame, on a slow machine)
      if (this.hintJ) { this.hintJ.step(ms); if (performance.now() - this.hintW > 1500) this.hintJ.stop(); if (this.sel !== this.hintSel) { this.hintJ = null; this.hintT = -9; } else if (this.hintJ.over) this.tellHint(); }          // (you picked a card meanwhile: your choice stands)
      const J = this.mind; if (!J) return; if (!J.over) { J.step(ms); const w = performance.now() - this.mindW, most = WAIT * (TP.opt().speed === 2 ? 0.6 : 1) * (this.idle1 ? 0.3 : this.nth && !this.G.ask ? 0.6 : 1); if (!J.over && w > most && (J.n >= 60 || w > most * 2)) J.stop(); if (!J.over) return; }
      if (this.introT != null || Proto.t < this.calmT + 0.22 || Proto.t - this.mindT < (0.65 + 0.85 * J.close() + (this.G.ask ? 0.55 : 0)) * (this.idle1 && this.nth ? 0.35 : this.nth && !this.G.ask ? 0.55 : 1) * [1.7, 1, 0.4][TP.opt().speed]) return; this.mind = null; this.busy = false; if (this.G && !this.G.over && this.G.turn === 1) { this.act(1, J.pick()); this.theirEnd = this.calmT; }
    },
    // how fast time runs at the table: their moves go by the speed you chose, and a click during the count hurries it on
    pace() { if (!this.G || Proto.trans || this.introT != null) return 1; if (this.G.over) return this.rush && !this.ended() ? 3 : 1; return this.G.turn === 1 || Proto.t < this.theirEnd ? [0.85, 1, 1.4][TP.opt().speed] : 1; },
    finish() {
      const G = this.G, F = this.foe, result = TP.core.result(G); this.res = result > 0 ? 'win' : result < 0 ? 'lose' : 'draw'; this.endT = (this.countEnd || Proto.t) + 0.9; this.prize = null; this.fresh1 = !this.trick && this.res === 'win' && this.mode !== 'night' && !SAVE.won[F.id];
      if (this.trick) { if (this.res === 'win' && !SAVE.tricks[this.trick.name]) { SAVE.tricks[this.trick.name] = 1; if (tricksNow().every(z => SAVE.tricks[z.name]) && !SAVE.tricks.paid) { const L = unowned(); SAVE.tricks.paid = 1; if (L.length) { this.prize = prizeFrom(L); SAVE.coll.push(this.prize); this.isNew(this.prize); } } } }          // (every trick solved pays one card you do not have, once)
      else { SAVE.games++; if (this.mode !== 'night') { if (this.res === 'win') { const all = bossOpen(); if (!SAVE.won[F.id]) { if (F === BOSS) { this.wonBack = true; SAVE.back = 2; } } SAVE.won[F.id] = (SAVE.won[F.id] || 0) + 1; if (!SAVE.coll.includes(F.prize)) { SAVE.coll.push(F.prize); this.prize = F.prize; } if (!all && bossOpen()) this.opened = true; if (this.prize) this.isNew(this.prize); } if (this.res === 'lose') SAVE.lost[F.id] = (SAVE.lost[F.id] || 0) + 1;
        // (what they saw of your deck: kept for two games)
        const met = {}, was = (SAVE.met = SAVE.met || {})[F.id] || {}; for (const id in was) if (was[id] > 1) met[id] = was[id] - 1; for (const id of TPBrain.watch(G, 1).ids) met[id] = 2; SAVE.met[F.id] = met; } this.chat(this.wonBack ? 'first' : this.res); }
      // (what is new since this win, in the order it matters)
      this.news = this.trick ? [] : [this.fresh1 && F.id === 'dealer' && (HOST ? (HOST.at === 'road' ? 'From now on he has a table in town, and he will sit down at your campfires.' : `The Ember Cup is open now${HOST.at === 'town' ? '' : ', at his table in town'}.`) : 'The Ember Cup and the Long Night are open now. You will find them in the main menu.'), this.opened && 'The Dealer wants to play you again, for real.', this.wonBack && 'Your cards have his card back from now on.'].filter(Boolean);
      if (HOST) this.tally1(); keep(); const k = this.token; Proto.after(this.endT - Proto.t, () => { if (k === this.token) snd(this.res === 'lose' ? 'lose' : 'win'); });
    },
    // in the game: how it went, for the game to know; and at a campfire the score of the sitting, and the gold when it is won
    tally1() {
      if (this.trick) return; if (this.res === 'win' || !HOST.res) HOST.res = this.res; const S = this.set; if (this.mode !== 'fire' || !S) return; if (this.res === 'win') S.me++; else if (this.res === 'lose') S.them++;
      const need = S.of > 1 ? 2 : 1, gold = S.of > 1 ? HOST.pay.three : HOST.pay.one; S.over = S.me >= need || S.them >= need;
      if (S.me >= need) { HOST.paid(gold); this.news.unshift(`You win ${gold} gold.`); } else if (S.of > 1) this.news.unshift(S.over ? `The Dealer wins ${S.them} games to ${S.me}.` : S.me === S.them ? `${S.me ? '1 game each' : 'Nobody has won a game yet'}. The first to win 2 takes it.` : `${S.me > S.them ? 'You lead' : 'The Dealer leads'} ${Math.max(S.me, S.them)} to ${Math.min(S.me, S.them)}. The first to win 2 takes it.`);
    },
    // up from the table and out of the card game. (Cards from fights won before you could play are handed over on the way: tpFound)
    out() { this.token++; TP.song = 'cards'; if (SAVE.won.dealer && HOST.owed.length) Proto.go('tpFound', { then: 'out' }, 'cut'); else HOST.leave(); },
    isNew(id) { (SAVE.fresh = SAVE.fresh || {})[id] = 1; },          // (marked in your deck until you have read it there)
    // who to play next after a first win: the first one you have not beaten and may sit down with
    nextFoe() { if (!this.fresh1 || this.mode) return -1; if (HOST && HOST.at !== 'town') return -1; const i = FOES.findIndex(f => !SAVE.won[f.id] && !(f.need && !SAVE.won[f.need]) && seated(f)); return i >= 0 ? i : bossOpen() && !SAVE.won.boss ? FOES.length : -1; },
    // from the end of a match to your deck, with the card you won in your hand: you choose which one comes out for it
    toDeck() { const id = this.prize; this.token++; TP.song = 'cards'; Proto.go('tpDeck', { put: id, from: this.trick ? 'tpTricks' : HOST && HOST.at !== 'town' ? 'tpTitle' : 'tpTown' }, 'cut'); },
    // the buttons under the result, the main one first: [word, what it does, the small line under it]
    choices() {
      const T = this.trick, back = ['BACK', () => this.quit()]; if (T) { const Q = tricksNow(), nx = this.res === 'win' && Q[Q.indexOf(T) + 1]; return [nx ? ['NEXT TRICK', () => this.startTrick(TRICKS.indexOf(nx))] : [this.res === 'win' ? 'PLAY AGAIN' : 'TRY AGAIN', () => this.retry()], back]; }
      if (this.mode === 'fire') return this.set.over ? [[HOST.BACK, () => this.quit()]] : [[this.set.of > 1 ? 'NEXT GAME' : 'PLAY AGAIN', () => this.start(this.fi, 'fire')], ['LEAVE', () => this.quit()]];          // (a tie is played again)
      if (HOST && HOST.at === 'road') { const go = ['GO ON', () => this.quit()], more = [this.res === 'win' ? 'PLAY AGAIN' : 'TRY AGAIN', () => this.start(this.fi)]; return this.res === 'win' ? [go, more] : [more, go]; }
      if (this.mode) return [['GO ON', () => this.quit()]]; const n = this.nextFoe(), again = [this.res === 'lose' ? 'TRY AGAIN' : 'PLAY AGAIN', () => this.start(this.fi)]; return n >= 0 ? [['PLAY NEXT', () => this.start(n), U.proper(foeAt(n).name).replace(/^the/, 'The')], again, back] : [again, back];
    },
    // a pot counted at the end shows as open until its turn comes
    shut(p) { return !this.G.pots[p].open && !(this.reveal[p] != null && Proto.t < this.reveal[p]); },
    ended() { return !!this.G && this.G.over && this.endT >= 0 && Proto.t >= this.endT; },
    quit() { this.token++; TP.song = 'cards'; const res = this.res && this.ended() ? this.res : 'lose'; if (this.mode === 'cup') Proto.go('tpCup', { res }, 'wipe'); else if (this.mode === 'night') Proto.go('tpNight', { res }, 'wipe'); else if (this.trick) Proto.go('tpTricks', null, 'wipe'); else if (HOST && HOST.at !== 'town') this.out(); else if (HOST && SAVE.won.dealer && HOST.owed.length) Proto.go('tpFound', { then: 'tpTown' }, 'cut'); else Proto.go('tpTown', null, 'wipe'); },          // (back to the list: the next person to play is there)
    // (by a finger any match asks first once you have played a card: QUIT is where the thumb rests, and the phone's own way back does the same)
    leave() { if ((this.mode === 'cup' || this.mode === 'night' || this.mode === 'fire' || (Stage.touch && this.G && !this.trick && this.turns > 0)) && !this.ended() && Proto.t - this.leaveAsk > 3) { this.leaveAsk = Proto.t; this.deny = Proto.t; snd('deny'); } else this.quit(); },
    retry() { if (this.trick) { this.startTrick(this.ti); snd('uiBack'); } },
    // (2026-12-23, the user: "i also want movement and placing of the cards to be hover ONLY hover drag only. no select and then select the pot, causes too much confusion", and "if a card isnt actively
    // being hovered it shouldnt be selected or shown on the side either". So a card is read by pointing at it and played by dragging it, and there is no such thing as a chosen card. A finger holds to read)
    actFor(p) {
      const S = this.sel, G = this.G;
      if (!this.mine() || G.ask || !S) return null;
      if (S.t === 'raise') return canRaise(G, 0, p) ? { t: 'raise', p } : null;
      return (S.legal ||= legal(G, 0)).find(a => !a.extra && a.i === S.i && (S.t === 'hand'
        ? a.t === 'play' && a.p === p : a.t === 'move' && a.p === S.p && a.to === p));
    },
    pickTargets(p, i, attack) {
      if (!this.mine() || this.G.ask) return;
      const moves = legal(this.G, 0).filter(a => a.p === p && a.i === i && !a.extra &&
        (attack ? a.t === 'attack' : a.swap != null));
      if (!moves.length) return;
      this.sel = this.histPin = null;
      this.endAsk = -9; this.foldAsk = -1;
      this.pick = { p, i, attack, moves };
      snd('uiMove');
    },
    drawTargets() {
      const { p, i, attack, moves } = this.pick, G = this.G, P = G.pots[p], g = UI.g;
      const c = attack ? P.sides[0][i] : G.hands[0][i], name = DEFS[c.id].name;
      const w = Math.min(W - 12, 312), row = Math.min(45, Math.floor((H - 112) / moves.length));
      const h = 101 + moves.length * row, x = Math.round((W-w)/2), y = Math.round((H-h)/2);
      Mouse.hits.length = 0;
      g.fillStyle = 'rgba(7,5,10,0.74)'; g.fillRect(0,0,W,H);
      tap(0,0,W,H,'veil',() => { this.pick = null; },{ pad: 0 });
      panel(x,y,w,h,{ hot: true });
      const title = attack ? 'ATTACK  /  FREE' : 'REPLACE  /  ' + priceOf(c.id) + ' MANA';
      uiText(title,x+12,y+16,{color:HOT[0]});
      uiText(POTNAME[p].toUpperCase()+' POT',x+w-12,y+16,{color:HY.dim,align:'right'});
      uiText(attack ? name+' ('+c.v+') deals and takes damage.' : 'Play '+name+' and discard one card.', x+12,y+32,{color:CREAM});
      uiText(attack ? 'Once per turn. At 0 power a card is out.' : 'Once here. No chip added for placement.', x+12,y+44,{color:HY.dim});
      moves.forEach((a,k) => {
        const j = attack ? a.j : a.swap, target = P.sides[attack ? 1 : 0][j], top = y+52+k*row;
        const after = n => n > 0 ? n + ' left' : 'out';
        const detail = attack ? 'Yours ' + after(c.v-target.v) + '   /   Theirs ' + after(target.v-c.v)
          : priceOf(target.id)+' mana   /   '+target.v+' power';
        const z = (row-6)/CH;
        card(g,target,x+11,top+1,{z});
        uiText((j+1)+'. '+DEFS[target.id].name+(attack ? ' ('+target.v+')' : ''),x+44,top+13,{color:CREAM});
        uiText(detail,x+44,top+25,{color:attack && target.v>=c.v ? '#ffac8c' : GOOD});
        btn(x+w-75,top+2,64,row-8,attack?'ATTACK':'DISCARD',{ id:'target'+k, small:true, pad:1,
          click:() => { this.pick = null; this.act(0,a); } });
      });
      btn(x+10,y+h-36,w-20,26,'CANCEL',{id:'cancelTarget',click:()=>{ this.pick = null; }});
    },
    // why the card you hold can't go there
    poor() { const S = this.sel; return !!S && S.t !== 'raise' && !!this.G.mana && this.wants() > this.G.mana[0]; },
    whyNot(p) { const S = this.sel, P = this.G.pots[p]; if (S && S.t !== 'raise' && P.open && !(S.t === 'leaf' && S.p === p) && this.poor()) return 'NO MANA'; if (S && S.t === 'raise') return !P.open || canRaise(this.G, 0, p) ? '' : P.raised ? 'RAISED' : brim(this.G, p) ? 'FULL' : 'NOT YET'; return !S || !P.open || (S.t === 'leaf' && S.p === p) ? '' : P.locked[0] ? 'LOCKED' : P.sides[0].length >= capOf(this.G, 0, p) ? 'FULL' : !roomFor(this.G, 0, p) ? 'NO ROOM' : S.t === 'leaf' && blocked(this.G, 0, p) ? 'BLOCKED' : ''; },
    // Carrying a card. It lifts as you press on it and it stays in your hand: it hangs from where you took hold of it, and swings as you move it. It is never pulled into a place while you hold it
    // (the user, 2026-12-22: "i dont want it to lock in place, but just let me drop it on the slots and it can move itself over to it if i were to drop in the middle of a pot")
    drag(s, c) { return { c, grab: true, start: () => { this.sel = s; this.from = { x: Mouse.x, y: Mouse.y }; this.foldAsk = -1; this.endAsk = -9; this.histPin = null; const b = Feel.of(c.uid); this.grab = b ? { x: clamp(Mouse.x - b.x, -CW, CW), y: clamp(Mouse.y - b.y, -CH, CH), t: Proto.t } : { x: 0, y: 0, t: Proto.t }; Feel.say('tpLift'); Feel.buzz(6); if (this.poor()) { TPGems.deny(this.wants()); snd('deny'); } }, drop: (x, y) => {
      const p = this.potAt(x, y), a = p >= 0 ? this.actFor(p) : null; this.aim = -1;
      if (a && a.swap != null) { this.pickTargets(p,s.i,false); return; }
      if (s.t === 'leaf' && s.p === p && s.fight) { this.pickTargets(p,s.i,true); return; }
      if (a) { this.act(0, a, true); return; }
      if (p >= 0 && this.whyNot(p)) { this.deny = Proto.t; snd('deny'); Feel.kick(c.uid, 260, 0, 6); } else { Feel.say('tpHome'); if (Math.hypot(x - this.from.x, y - this.from.y) < 5) this.tell(s.t); } this.sel = null; } }; },          // (let go anywhere else, it goes home by itself: its spring sees to that)
    // Only the cost gem responds to hover. Attacks and landings have their own effects.
    alive(b, c, on, o, oy = 0, up = 0) {
      Feel.put(b, c, on && !Feel.calm ? { ...o, hot:1 } : o, oy, up);
    },
    // (cut: a white-hot slash across it. a: how long ago)
    slash(b, a, cw, chh, oy = 0) { if (a < 0 || a >= 0.3) return; const g = UI.g, u = a / 0.3; g.strokeStyle = HOT[0]; g.lineWidth = 3 * (1 - u) + 0.4; g.beginPath(); const q0 = clamp(u * 1.8 - 0.8, 0, 1), q1 = clamp(u * 1.8 + 0.25, 0, 1), X = q => b.x - cw / 2 - 7 + q * (cw + 14), Y = q => b.y + oy + chh / 2 - 4 - q * (chh - 8); g.moveTo(X(q0), Y(q0)); g.lineTo(X(q1), Y(q1)); g.stroke(); },
    drawCarry() {
      if (this.sel && this.sel.t === 'raise') { const G1 = this.grab, k = ease(Proto.t - G1.t, 0.16), x = Mouse.x - G1.x * (1 - k), y = Mouse.y - (Stage.touch ? lerp(G1.y, lift() + 8, k) : G1.y * (1 - k)), q = this.tokAt, f = 1 - Math.exp(-0.45); this.tokAt = [lerp(q[0], x, f), lerp(q[1], y, f)]; this.coin(...this.tokAt, 15, 0, { up: 8, spin: clamp((x - q[0]) * 0.05, -0.6, 0.6) });
        if (this.aim >= 0) { const g = UI.g, P = this.G.pots[this.aim], u = back(Proto.t - this.aimT, 0.16, 1.6), A = bigText(String(P.chips), 1, STILL), B = bigText(String(P.chips * 2), 2, HOT[0], { outline: INK }), w = A.tw + B.tw + 31, X = Math.round(clamp(this.tokAt[0] - w / 2, 4, W - w - 4)), Y = Math.round(this.tokAt[1] - 43 - 4 * u); slab(g, X + 3, Y + 3, w, 23, 5, 'rgba(4,3,8,0.6)'); slab(g, X - 1, Y - 1, w + 2, 25, 5, HOT[1]); slab(g, X, Y, w, 23, 5, '#14100f'); num(g, P.chips, X + 9, Y + 7, 1, STILL); TPHist.arrow(X + A.tw + 15, Y + 12, 4, HOT[1]); num(g, P.chips * 2, X + A.tw + 23, Y + 2, 2, HOT[0]); }
        return; }
      const D = U.Drag, c = D.c, V = this.view, L = this.L, G0m = this.sel && this.sel.t === 'hand' && !!this.G.mana, G0 = this.grab || { x: 0, y: 0, t: 0 }, k = ease(Proto.t - G0.t, 0.16), q = Feel.of(c.uid), z = (V ? L.zOf(this.G.pots[V.p].sides[0].length + 1) : L.hz) * 1.08;
      // (by a finger it slides up to where it can be seen. By a mouse it stays as it was taken)
      const gx = Stage.touch ? G0.x * (1 - k) : G0.x, gy = Stage.touch ? lerp(G0.y, lift(), k) : G0.y, b = Feel.body(c.uid, Mouse.x - gx, Mouse.y - gy, z, { k: 1500, c: 66, r: q ? clamp(q.vx * 0.0006, -0.26, 0.26) : 0, kr: 210, cr: 13 });
      this.alive(b, V ? Object.assign({}, c, { id: V.me.id, v: V.me.v1 }) : c, true, Object.assign({ sel: true, free: !G0m, poor: this.poor() }, V && V.down ? { back: this.backOf(0), turn: 0, n: V.me.v1 } : null), 0, 13); LG.trail(c.id, b);
      if (V && !V.down) TPHist.mark(V.me, b.x - CW * b.s / 2, b.y - CH * b.s / 2, b.s, back(Proto.t - this.aimT - 0.05, 0.18, 1.6), CW * b.s, 0);
    },
    // may you still play or move something? (what END TURN goes by, and it asks first if it is pressed too soon in your first games)
    useBonus() {
      if (!this.mine() || !boost(this.G, 0)) return;
      this.endAsk = this.hintT = -9;
      this.endView = TP.core.afterPass(this.G);
      this.hint = this.hintJ = null;
      this.foldAsk = -1;
      this.maybe = {};
      TPGems.gain(1);
      this.say(0, 'Used +1 mana.');
    },
    // Only moves we can make now count. A saved bonus, a fold or a raise can wait.
    options() {
      const out = { play: null, move: null, attack: null, bonus: false };
      if (this.mine() && !this.G.ask) for (const a of legal(this.G, 0)) {
        if (a.extra) out.bonus = true;
        else if (a.t === 'play' || a.t === 'move' || a.t === 'attack') out[a.t] ||= a;
      }
      return out;
    },
    canAct(options = this.options()) { return !!(options.play || options.move || options.attack); },
    lethalPass() { return !!(this.endView && this.endView.ko < 0 && this.mine() && !this.G.ask); },
    confirmingEnd(options) { return Proto.t - this.endAsk < 4 && (this.lethalPass() || this.canAct(options)); },
    endTurn() {
      if (!this.mine() || this.G.ask) return;
      const options = this.options(), lethal = this.lethalPass();
      const confirm = lethal ? this.canAct(options) || options.bonus : SAVE.games < 3 && this.canAct(options);
      if (Proto.t - this.endAsk >= 4 && confirm) {
        this.endAsk = Proto.t; this.foldAsk = -1; this.sel = null; snd('uiMove'); return;
      }
      this.act(0, { t: 'end' });
    },
    // your mana, or theirs, for the turn that has just begun (d: when what came before it is over)
    newTurn(d) { const G = this.G, w = G.turn, n = G.tn[w]; this.turnT = Proto.t + d; this.nth = 0; const k = TPDeck.turn(d + 0.12), e = TPGems.turn(w, G.mana[w], n > 1 ? manaAt(n) - manaAt(n - 1) : 0, d + (k ? 0.3 : 0), this.nextMana(1 - w)); this.calmT = Math.max(this.calmT, Proto.t + e, Proto.t + k); },          // (first the card off your deck, then your mana)
    // what a side will have when its next turn comes (0: it has had its last)
    nextMana(w) { const G = this.G, n = G.tn[w]; return G.stood[w] ? 0 : manaAt(n + 1); },
    // what the card you hold, or point at, would cost
    wants() { const S = this.sel, G = this.G; if (!G.mana || !this.mine() || G.ask) return 0; if (S) return S.t === 'hand' ? (G.hands[0][S.i] ? priceOf(G.hands[0][S.i].id) : 0) : S.t === 'leaf' ? MANA.move : 0; const c = this.over1; return c == null ? 0 : c; },
    fold(p) { if (!this.mine() || this.G.ask) return; this.sel = null; if (this.foldAsk !== p) { this.foldAsk = p; snd('uiMove'); return; } this.act(0, { t: 'fold', p }); },
    key(code) {
      if (this.pick) {
        const a = /^(Digit|Numpad)[1-4]$/.test(code) && this.pick.moves.find(q => (q.j ?? q.swap) === +code.slice(-1)-1);
        if (code === 'Escape' || a) this.pick = null;
        if (a) this.act(0, a);
        return;
      }
      if (this.G && this.G.opening) {
        const n = this.G.hands[0].length;
        if (/^(Digit|Numpad)[1-9]$/.test(code) && +code.slice(-1) <= n) this.toggleOpening(+code.slice(-1) - 1);
        else if (code === 'ArrowLeft' || code === 'ArrowRight') this.focus = (this.focus + n + (code === 'ArrowLeft' ? -1 : 1)) % n;
        else if (code === 'Space') this.toggleOpening(this.focus);
        else if (code === 'Enter') this.dealOpening(false);
        else if (code === 'Escape') this.dealOpening(true);
        return;
      }
      if (U.Peek) { U.Peek = null; return; }
      if (this.introT != null) { if (code === 'Enter' || code === 'Space' || code === 'Escape') this.closeIntro(); return; }
      if (this.ended()) { if (code === 'Enter' || code === 'Space') this.choices()[0][1](); else if (code === 'Escape') this.quit(); else if (code === 'Backspace' && this.trick) this.retry(); else if (code === 'KeyD' && this.prize && this.mode !== 'cup') this.toDeck(); return; }
      if (code === 'Backspace' && this.trick) { this.retry(); return; } if (code === 'KeyH') { this.showHint(); return; } if (code === 'KeyR') { this.rules(); return; } if (code === 'KeyM') { TP.flipMusic(); return; } if (this.G && this.G.over && (code === 'Enter' || code === 'Space')) { this.rush = true; return; }
      if (code === 'Escape' && this.histPin) { this.histPin = null; snd('uiBack'); return; } if (code === 'ArrowUp' || code === 'ArrowDown') { TPHist.step(this, code === 'ArrowDown' ? 1 : -1); return; }
      if (code === 'Escape') { if (this.foldAsk >= 0) { this.foldAsk = -1; snd('uiBack'); } else this.leave(); return; }
      if (this.asked()) { if (code === 'KeyS') this.answer('stay'); else if (code === 'KeyF') this.answer('fold'); return; }
      if (code === 'KeyE') this.endTurn();
    },
    rules() { Proto.screens.tpRules.from = 'tpMatch'; Proto.go('tpRules', null, 'cut'); },

    // ---------------------------------------------------------------- drawing it
    drawPot(p) {
      const g = UI.g, L = this.L, G = this.G, P = G.pots[p], x = L.px(p), t = Proto.t, mine = this.mine(), V0 = this.view, K = V0 ? null : this.held[p], d0 = this.dueIn(p, 0), d1 = this.dueIn(p, 1), a = K ? K.a : total(P, 0) + d0, b = K ? K.b : total(P, 1) + d1, act = this.actFor(p), shut = this.shut(p), V = this.view, aimed = this.aim === p, hov = aimed || (!U.Peek && !U.Drag && mouseIn(x, L.py, L.pw, L.ph)), Q = V && !V.pots[p].same ? V.pots[p] : null, lead = K ? K.lead : d0 || d1 ? (a > b ? 0 : b > a ? 1 : -1) : this.lead[p], rv = this.reveal[p], turn = !P.sealed || P.open || P.folded != null || rv == null ? 0 : clamp((t - rv + 0.72) / 0.4, 0, 1), hid = P.sealed && turn < 1, yo = (1 - back(Proto.age - 0.05, 0.3)) * 60, z = L.z, cw = CW * z, chh = CH * z;
      // whoever is ahead has the light on their side of the felt
      if (P.open && (Q ? Q.win : lead) != null) { const w = Q ? Q.win : lead, y0 = w ? L.py : L.m1 - 14, y1 = w ? L.m0 + 14 : L.py + L.ph; if (w >= 0) { const G2 = g.createLinearGradient(0, w ? y0 : y1, 0, w ? y1 : y0); G2.addColorStop(0, w ? 'rgba(224,90,74,0.34)' : 'rgba(255,160,60,0.4)'); G2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G2; g.fillRect(x, y0, L.pw, y1 - y0); } }
      if (act) { if (hov) { g.fillStyle = 'rgba(255,192,98,0.13)'; g.fillRect(x, L.py, L.pw, L.ph); g.strokeStyle = HOT[0]; g.lineWidth = 2; g.strokeRect(x + 0.5, L.py + 0.5, L.pw - 1, L.ph - 1); } }
      if (this.hint && t - this.hintT < 5 && (this.hint.t === 'move' ? this.hint.to : this.hint.p) === p) { g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 7); g.strokeStyle = GOOD; g.lineWidth = 2; g.strokeRect(x - 1, L.py - 1, L.pw + 2, L.ph + 2); g.globalAlpha = 1; }
      // the cards, theirs above and yours below
      // (its place in each pot it may go to, behind the cards already there)
      if (act && act.t === 'raise') { const u = 0.5 + 0.5 * Math.sin(t * 6), [ex, ey] = this.tokenOn(p); g.save(); g.globalAlpha = aimed ? 1 : 0.45 + 0.35 * u; g.strokeStyle = aimed ? HOT[0] : HOT[1]; g.lineWidth = aimed ? 2 : 1.4; g.setLineDash(aimed ? [] : [4, 3]); g.lineDashOffset = -t * 14; g.beginPath(); g.arc(ex, ey, this.tokR() + 2 + (aimed ? u * 2 : 0), 0, 7); g.stroke(); g.restore(); }
      if (act && act.swap == null && act.t !== 'raise' && (this.aim < 0 || aimed)) { const n = P.sides[0].length, [sx, sy] = L.slot(p, 0, n, n + 1), zz = L.zOf(n + 1); g.globalAlpha = hov ? 1 : 0.62 + 0.3 * Math.sin(t * 5); g.fillStyle = 'rgba(255,192,98,0.14)'; g.fillRect(sx + 1, sy + 1, CW * zz - 2, CH * zz - 2); g.strokeStyle = hov ? HOT[0] : HOT[1]; g.lineWidth = 1.5; g.strokeRect(sx + 1, sy + 1, CW * zz - 2, CH * zz - 2);
        // (held over: four corners close in on the place it will go to)
        if (aimed) { const w = CW * zz, h = CH * zz, e = 3 + 7 * (1 - ease(t - this.aimT, 0.18)) + Math.sin(t * 6), n = 9; g.fillStyle = 'rgba(255,214,140,0.2)'; g.fillRect(sx + 2, sy + 2, w - 4, h - 4); g.strokeStyle = HOT[0]; g.lineWidth = 2; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = i ? sx + w + e : sx - e, Y = j ? sy + h + e : sy - e; g.beginPath(); g.moveTo(X + (i ? -n : n), Y); g.lineTo(X, Y); g.lineTo(X, Y + (j ? -n : n)); g.stroke(); } } g.globalAlpha = 1; }
      if (act && act.swap != null) this.marks.push(() => this.bonusMark({label:'REPLACE'},x+4,L.py+L.ph-8,L.pw-8));
      if (act && act.swap == null && act.t !== 'raise') this.marks.push(() => this.potEffects(act, x + 2, L.py + L.ph - 6, L.pw - 4));
      const drawn = [], marks = [], more = aimed && act.swap == null && act.t !== 'raise' ? 1 : 0, gu = this.guest && this.guest.p === p ? this.guest : null, SD = gu ? P.sides.map((S, w) => (w === gu.w ? S.slice(0, gu.i).concat(gu.c, S.slice(gu.i)) : S)) : P.sides;
      for (const pl of [1, 0]) for (let i = 0; i < SD[pl].length; i++) {
        const c = SD[pl][i]; if (!c) continue; const e = this.gap[p * 2 + pl], nHere = SD[pl].length + (pl ? 0 : more) + (e == null ? 0 : 1), q = V && V.by[c.uid], K0 = this.hide[c.uid], c1 = q ? Object.assign({}, c, { v: q.gone ? c.v : q.v1, pin: q.pin }) : K0 ? Object.assign({}, c, K0) : c, z = L.zOf(nHere), cw = CW * z, chh = CH * z; const face = Object.assign({ free: true }, hid ? { back: this.backOf(pl), turn, n: pl ? null : c.v } : null), dark = hid && pl === 1; const [cx, cy0] = L.slot(p, pl, e <= i ? i + 1 : i, nHere), hitA = t - (this.struck[c.uid] || -9), B0 = Feel.of(c.uid), flying = !!(B0 && B0.fly);
        const fight = !pl && mine && !G.ask && G.mana && P.open && !P.sealed && !gu && !flying && P.sides[1].length && c.sleep !== G.tn[0];
        const can = pl === 0 && mine && !(gu && gu.c === c) && !G.ask && P.open && !P.sealed && movesLeft(c, G) > 0 && (!G.mana || G.mana[0] >= MANA.move) && !blocked(G, 0, p) && !flying, w0 = i < nHere - 1 ? Math.min(cw, L.stepOf(nHere)) : cw, ov = over(cx, cy0, w0, chh), up = (can || fight) && ov ? 4 : 0, cy = cy0 - up, oy = pl ? -yo : yo;
        if (U.Drag && U.Drag.c === c) continue;
        // (just played: it flies over everything to its place. See stage())
        const b = Feel.body(c.uid, cx + cw / 2, cy + chh / 2, z);
        if (this.attackFX && this.attackFX.pair.some(q => q.uid === c.uid)) continue;
        if (b.fly) { this.late.push(() => { const o = Object.assign({}, face, !hid && b.turn < 1 ? { back: this.backOf(pl), turn: b.turn } : null); if (b.acts > t) this.alive(b, c1, true, o); else Feel.put(b, c1, o, 0); }); continue; }
        // Only countdowns and imminently ready effects stay visible at rest.
        // Point at another card to inspect its current status without obscuring the table.
        if (!hid && P.open && !V && !this.sel && !gu && !this.busy && !G.over && !G.ask &&
            (ov || (!pl && (c.fuse > 0 || has(c, 'weather') || (has(c, 'pawn') && c.moved === 1) ||
             (!c.full && SD[pl].length === 2 && (has(c, 'crew') || has(c, 'fill') || has(c, 'broad'))))))) {
          const key = 'status:' + c.uid;
          if (!(key in this.maybe)) this.maybe[key] = TP.parts.statusAt(G, p, pl, i);
          const mark = this.maybe[key];
          if (mark) {
            const short = !ov && w0 < 34 ? { ...mark, label: mark.label.replace('NEXT ', '').replace('1 MORE', '1 LEFT') } : mark;
            marks.push(() => this.bonusMark(short, cx, cy + chh - 5 + oy, ov ? cw : w0, ov ? L.pw - 6 : w0));
          }
        }
        if (fight && !V && !this.sel) marks.push(() => {
          const left = Math.round(cx), top = Math.round(cy + oy + chh * 0.44);
          const scale = Math.min(1, (w0-1)/22);
          g.save(); g.translate(left,top); g.scale(scale,scale);
          slab(g,0,0,22,11,3,INK);
          uiText('ATK',11,8,{align:'center',color:HOT[0]});
          g.restore();
        });
        if (q) marks.push(() => TPHist.mark(q, cx, cy, z, back(t - this.aimT - 0.05, 0.18, 1.6), w0, i, this.tags));
        drawn.push([ov || Math.abs(b.x - b.tx) > 3 || Math.abs(b.y - b.ty) > 6, () => { this.alive(b, c1, ov && !U.Peek && !dark, Object.assign({ dim: (q && q.gone === 'eaten') || shut && P.folded == null && P.winner !== pl && P.winner !== -1 }, face), oy, up);
          if (can) { const q = Math.sin(t * 4) > 0 ? 1 : 0, ax = b.x + cw / 2 - 8 + q, ay = b.y - chh / 2 + 9 + oy; g.fillStyle = INK; g.beginPath(); g.moveTo(ax - 6, ay - 6); g.lineTo(ax + 6, ay); g.lineTo(ax - 6, ay + 6); g.fill(); g.fillStyle = GOOD; g.beginPath(); g.moveTo(ax - 4.4, ay - 3.8); g.lineTo(ax + 3.6, ay); g.lineTo(ax - 4.4, ay + 3.8); g.fill(); }          // (a small arrow: this one can move)
          this.slash(b, hitA, cw, chh); }]);
        if (ov && dark) U.TIP = P.folded != null ? 'This card stays face down.' : 'This card stays face down until this pot pays.'; else if (ov) { U.HOVER = c; if (can) { this.over1 = G.mana ? MANA.move : null; U.TIP = `Drag this ${suitsOf(c.id).includes('leaf') ? 'Leaf' : 'card'} to another pot to move it.${G.mana ? ` It costs ${MANA.move} mana.` : ''}`; } else if (hid) U.TIP = 'Your opponent can\'t see this card. Only its number counts here.'; else if (c.pin) U.TIP = 'This card is frozen. It can\'t move, and its number can\'t go up.'; }
        if (ov && fight) U.TIP = can ? 'Tap to attack for free. Drag to move.' : 'Tap to choose a target. Attack once for free.';
        else if (ov && !pl && mine && G.mana && P.open && !hid && !can && c.sleep === G.tn[0]) U.TIP = 'Can defend now. Can attack next turn.';
        tap(cx, cy0, w0, chh, 'c' + c.uid, () => (fight ? this.pickTargets(p,i,true) : can ? this.tell('leaf') : Stage.touch && !dark && this.tell('read')), { pad: 0, hold: dark ? null : c, drag: can ? this.drag({ t: 'leaf', p, i, fight }, c) : null });
      }
      drawn.sort((q, r) => q[0] - r[0]).forEach(q => q[1]());
      this.marks.push(...marks);
      if (!P.open && shut) { this.drawShut(p); return; }
      // (the pot that decides it: four corners close in on it while everyone waits)
      { const q = this.tense; if (q && q.p === p && t > q.t0) { const u = clamp((t - q.t0) / (q.t1 - q.t0), 0, 1), e = Feel.calm ? 0 : Math.round(12 * (1 - out3(u))), n = 13, x0 = x - e, y0 = L.py - e, x1 = x + L.pw + e, y1 = L.py + L.ph + e; g.fillStyle = `rgba(255,192,98,${0.05 + 0.03 * Math.floor(u * 4)})`; g.fillRect(x, L.py, L.pw, L.ph); for (const [c, o] of [[INK, 1], [HOT[0], 0]]) { g.fillStyle = c; for (const [X, Y, i, j] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.fillRect((i > 0 ? X : X - n) - o, (j > 0 ? Y : Y - 2) - o, n + o * 2, 2 + o * 2); g.fillRect((i > 0 ? X : X - 2) - o, (j > 0 ? Y : Y - n) - o, 2 + o * 2, n + o * 2); } } } }
      // the middle: their total, the chips and how it stands, your total and the way out
      const wait = mine && G.ask && G.ask.p === p, stuck = moored(G, 0, p), foldRoom = mine && !G.ask && P.open && P.sides[0].length && !houseIs(G, 'nofold') && !(RULES.stuck && P.raised) && (!this.trick || this.trick.fold), foldable = foldRoom && !this.sel, narrow = L.pw < 118, tw = narrow ? 45 : 60, A = Q ? Q.a : a, B = hid ? '?' : Q ? Q.b : b, w = Q ? Q.win : lead, cx0 = x + L.pw / 2;
      const tb = Math.max(tw, uiTextW('OPPONENT') + 26), tot = (label, v, was, hot, yy, xx, stay) => { const ch = !!Q && v !== was && v !== '?', w1 = (label === 'YOU' ? tw : tb) + (ch ? 18 : 0), nw = ch ? bigText(String(v), 1, CREAM).tw : 0; if (ch && !stay) xx -= 9; slab(g, xx + 2, yy + 2, w1, 14, 4, SHADE); if (hot) blade(g, xx, yy, w1, 14, 4, 0, steel); else slab(g, xx, yy, w1, 14, 4, SLAB); uiText(label, xx + 7, yy + 10, { color: hot ? HOT[1] : HY.dim }); const pa = 1 - ease(t - this.totT[p][label === 'YOU' ? 0 : 1], 0.32); num(g, v, xx + w1 - 4, yy + 2 - Math.round(pa * 5), 1, ch ? (v > was ? GOOD : BAD) : pa > 0.15 ? '#ffffff' : hot ? HOT[0] : STILL, { align: 'right' }); if (ch) { TPHist.arrow(xx + w1 - 4 - nw - 7, yy + 7, 3, HY.dim); uiText(String(was), xx + w1 - 4 - nw - 10, yy + 10, { color: STILL, align: 'right' }); } };          // (held over a pot: the old total, then the new)
      const out = wait && L.gapMid < 90 ? 11 : 0; tot('OPPONENT', B, b, w === 1, Math.round(L.m0 + 4) - out, Math.round(cx0 - tb / 2 - 2));          // (out: on a low screen they make room for the question)
      const fw = narrow ? 39 : 46, yx = Math.round(foldRoom ? cx0 - (tw + 4 + fw) / 2 - 1 : cx0 - tw / 2 - 2), yy = Math.round(L.m1 - 18); tot('YOU', A, a, w === 0, yy + out, yx, foldRoom); if (wait) { this.late.push(() => this.drawAnswer(p)); return; } this.drawTokenOn(p);          // (its place never moves when a card is picked up: only FOLD goes)
      if (foldable && stuck) btn(yx + tw + 4, yy, fw, 14, 'FOLD', { off: true, id: 'fold' + p, pad: 6, click: () => {}, tip: stuck === 'moor' ? "Your opponent's Harbour Master is here, so you can't fold this pot." : "Your Anchor Man is here, so you can't fold this pot." }); else if (foldable) { const ask = this.foldAsk === p; btn(yx + tw + 4, yy, fw, 14, ask ? 'SURE?' : 'FOLD', { red: ask, id: 'fold' + p, pad: 6, click: () => this.fold(p), tip: `Fold: you get your ${P.sides[0].length} card${s1(P.sides[0].length)} back${houseIs(G, 'forge') ? ' with +1 each' : ''}. Your opponent gets the ${P.chips} chip${s1(P.chips)}.` }); if (ask) U.TIP = `Fold this pot? You get your ${P.sides[0].length} card${s1(P.sides[0].length)} back${houseIs(G, 'forge') ? ' with +1 each' : ''}. Your opponent gets the ${P.chips} chip${s1(P.chips)}.`; }
      const pop = 1 - ease(t - this.chipT[p], 0.25), chips = Q ? Q.chips : K ? K.chips : P.chips, dc = Q ? chips - P.chips : 0, one = !hid && !Q && w != null && w >= 0 && duels(P) === w && (w ? b <= a : a <= b), word = hid ? 'SEALED' : w == null ? '' : one ? '1 AGAINST 1' : w === 0 ? 'AHEAD' : w === 1 ? 'BEHIND' : 'TIED', N = bigText(String(chips), 2, CREAM, { outline: INK }), wd = 16 + N.tw + 5 + (narrow ? 32 : 36), sx = Math.round(cx0 - wd / 2), my = Math.round(L.mid);
      if (!narrow) for (let i = 0; i < Math.min(chips - 6, 6); i++) Feel.chipAt(sx - 4, my + 4 - i * 3, i + p + 2);          // (more than six: a second pile behind. A narrow pot has no room for it, so there the one pile is higher)
      const n = Math.min(chips, narrow ? 10 : 6); for (let i = 0; i < n; i++) { const yy2 = my + 7 - i * 3 - (i === n - 1 ? pop * 5 : 0); Feel.chipAt(sx + 6, yy2, i + p); }
      num(g, chips, sx + 17, my - 10 - pop * 4, 2, dc > 0 ? GOOD : dc < 0 ? BAD : pop > 0.05 ? HOT[0] : CREAM); { const lx = sx + 17 + N.tw + 5, ly = my - 3 + (word ? 0 : 5), s = (dc > 0 ? '+' : '') + dc; if (!dc || !narrow) uiText('CHIPS', lx, ly, { color: '#e8dcc4' }); if (dc && !(this.sel && this.sel.t === 'raise' && !narrow)) uiText(s, narrow ? lx : lx + uiTextW('CHIPS') + 4, ly, { color: dc > 0 ? GOOD : BAD }); } if (word) uiText(word, sx + 17 + N.tw + 5, my + 8, { color: w === 0 ? GOOD : w === 1 ? '#ffa898' : CREAM });
      if (P.open && P.raised && !G.over && !G.ask && !this.sel) {
        const label = P.reply === G.turn ? (P.reply ? 'THEIR LAST TURN' : 'YOUR LAST TURN') : (P.reply ? 'THEY REPLY NEXT' : 'YOU REPLY NEXT');
        const width = uiTextW(label)+8, yy = my+Math.min(17,L.gapMid/2-30);
        if (yy >= my+10) {
          slab(g,cx0-width/2,yy,width,11,3,INK);
          uiText(label,cx0,yy+8,{align:'center',color:HOT[0]});
        }
      }
      const lk = P.locked[0] ? 0 : P.locked[1] ? 1 : -1; if (lk >= 0 && P.open) {          // (the Magistrate's: an iron frame round the whole pot, bolted at the corners)
        const u = this.lockT[p] != null ? back(clamp((t - this.lockT[p]) / 0.3, 0, 1), 1) : 1, d = Math.round((1 - u) * 14), X = x - d, Y = L.py - d, w2 = L.pw + d * 2, h2 = L.ph + d * 2; g.save(); g.globalAlpha = clamp(u, 0, 1); if (!lk) { g.fillStyle = 'rgba(10,9,14,0.3)'; g.fillRect(x, L.py, L.pw, L.ph); }
        for (const [e, c, lw] of [[0, '#0b0a0e', 5], [0, '#5c5a66', 3], [-0.7, '#a6a2ac', 0.8]]) { g.strokeStyle = c; g.lineWidth = lw; g.strokeRect(X + e, Y + e, w2 - e * 2, h2 - e * 2); }
        for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const bx = X + i * w2, by2 = Y + j * h2; g.fillStyle = '#0b0a0e'; g.fillRect(bx - 5, by2 - 5, 10, 10); g.fillStyle = '#6e6a76'; g.fillRect(bx - 4, by2 - 4, 8, 8); const G3 = g.createRadialGradient(bx - 1, by2 - 1, 0, bx, by2, 3); G3.addColorStop(0, '#ffe09a'); G3.addColorStop(1, '#7a4a14'); g.fillStyle = G3; g.beginPath(); g.arc(bx, by2, 2.4, 0, Math.PI * 2); g.fill(); }
        g.restore(); const full = lk ? 'OPPONENT IS LOCKED OUT' : 'YOU ARE LOCKED OUT', tx = uiTextW(full) + 14 <= L.pw ? full : 'LOCKED', lw = uiTextW(tx) + 14; slab(g, Math.round(cx0 - lw / 2), L.py - 6, lw, 12, 3, INK); uiText(tx, cx0, L.py + 3, { color: lk ? GOOD : BAD, align: 'center' }); }
      const why = Q ? '' : this.whyNot(p); if (why && (why !== 'NO MANA' || this.heldOver === p)) {          // (a full pot the card would still change stays bright, so the change can be read)
        g.fillStyle = 'rgba(11,8,9,0.55)'; g.fillRect(x, L.py, L.pw, L.ph); { const ww = Math.max(60, bigText(why, 1, BAD).tw + 16); slab(g, cx0 - ww / 2 - 3, my - 10, ww, 18, 5, INK); } num(g, why, cx0, my - 6, 1, BAD, { align: 'center' }); }
    },
    // a pot that is done: whose it was
    drawShut(p) {
      const g = UI.g, L = this.L, P = this.G.pots[p], t = Proto.t, x = L.px(p), cx = x + L.pw / 2, rv = this.reveal[p], ra = rv != null ? t - rv : this.shutT[p] != null ? t - this.shutT[p] : 9, my = Math.round(L.mid); if (rv != null && !this.seen[p]) { this.seen[p] = 1; Feel.say('dlTable'); if (P.winner === 0) snd('cardIn'); Feel.shake(P.winner === 0 ? 2 : 1.2); if (P.winner === 0) Feel.buzz(14); Sparks.burst(cx, my, P.winner === 0 ? 22 : 8, P.winner === 1 ? -1 : 1); }
      g.fillStyle = 'rgba(11,8,9,0.42)'; { const top = P.winner === 1 || (P.winner < 0 && P.folded == null) ? L.m0 + 3 : L.py, low = P.winner <= 0 && (P.winner === 0 || P.folded == null) ? L.m1 - 3 : L.py + L.ph; g.fillRect(x, top, L.pw, low - top); } const w = P.winner === -1 ? 'SPLIT' : P.winner === 0 ? 'WON' : 'LOST', T = bigText(w, L.pw > 110 ? 2 : 1, P.winner === 0 ? HOT[0] : P.winner === 1 ? BAD : CREAM, { outline: INK, ow: 2, shear: -0.1 }), y = my - 19 - (1 - back(ra, 0.22, 2.2)) * 40, a = total(P, 0), b = total(P, 1);
      slab(g, x + 3, y + 3, L.pw - 10, 42, 7, SHADE); slab(g, x + 1, y, L.pw - 10, 42, 7, SLAB); g.fillStyle = P.winner === 0 ? HOT[2] : P.winner === 1 ? '#a03a30' : '#5a4640'; g.fillRect(x + 1, Math.round(y) + 40, L.pw - 10, 2); drawT(g, T, cx - T.tw / 2 - 2, y + (L.pw > 110 ? -5 : 5));
      const won = P.took == null ? P.chips : P.took, ex = P.sealed || P.winner < 0 ? 0 : P.sides[P.winner].filter(c => has(c, 'glean')).length, got = won - ex, say = P.folded != null ? (P.folded ? 'opponent folded' : 'you folded') : L.pw > 110 ? `${duels(P) >= 0 ? '1 against 1' : `${a} against ${b}`}: ${got} chip${s1(got)}` : duels(P) >= 0 ? '1 v 1' : `${a} v ${b}`, plus = ex ? `+${ex}` : '', full = uiTextW(say) + (ex ? uiTextW(plus) + 5 : 0);
      uiText(say, cx - 2 - full / 2, y + 34, { color: STILL }); if (ex && t >= (this.gleanT[p] || 0)) uiText(plus, cx - 2 + full / 2 - uiTextW(plus), y + 34 - Math.round(4 * (1 - ease(t - (this.gleanT[p] || 0), 0.25))), { color: GOOD });          // (+1: the Gleaner's)
    },
    // the score: what each side would take home if it ended now
    drawScore(x, y, w, h) {
      if (this.G.hp) {
        const G = this.G, g = UI.g, tall = h>30, n = G.over ? this.tally || G.won : this.sc || this.now;
        const round = Math.max(...G.tn), last = !G.over && TP.core.lastPot(G), danger = this.lethalPass();
        const dmg = round >= RULES.damageRound && !G.over && !last && !G.ask && !countsOnPass(G) ? TP.core.pressure(G) : [0,0];
        if (tall) panel(x,y,w,h,{hot:false});
        const cx = x+w/2, top = y+(tall ? 12 : 7), bottom = y+h-(tall ? 5 : 1);
        const label = G.ko ? 'KO' : G.over ? 'CHIPS' : danger ? 'KO RISK' : last ? 'LAST POT' : 'EST. CHIPS';
        uiText(label,cx,top,{align:'center',color:danger ? '#ff8875' : last ? HOT[1] : HY.dim});
        uiText('R'+round,cx,bottom,{align:'center',color:HY.dim});
        for (const side of [0,1]) {
          const xx = side ? x+w-6 : x+6, align = side ? 'right' : 'left', color = side ? GOOD : HOT[1];
          const hit = this.hpFlash, flash = hit && hit.w === side && Proto.t-hit.t<1.3;
          uiText((side ? 'THEM ' : 'YOU ') + n[side],xx,top,{align,color});
          const loss = danger && !side ? G.hp[0] : flash ? hit.n : (this.endView && this.endView.loss[side]) || dmg[1-side];
          uiText(G.hp[side]+' LIFE'+(loss ? (flash && !(danger && !side) ? ' (-'+loss+')' : ' > '+Math.max(0,G.hp[side]-loss)) : ''),xx,bottom,{align,color:loss ? '#ff9982' : CREAM});
        }
        if (over(x,y,w,h)) U.TIP = last ? 'Start your turn ahead in the last pot to deal 1 damage. Ties deal none.' : `From round ${RULES.damageRound}, lead 2 or 3 pots at round end to deal 1 or 2. The last pot checks at turn start.`;
        return;
      }
      const g = UI.g, G = this.G, over1 = G.over, n = over1 ? this.tally || G.won : this.sc || this.now, tall = h > 30, bw = w - 4, all = Math.max(1, n[0] + n[1]), won = G.won, big = h > 40; const [a, b] = n, t = Proto.t, p0 = Math.round(4 * (1 - ease(t - this.scT[0], 0.22))), p1 = Math.round(4 * (1 - ease(t - this.scT[1], 0.22))), to = a + b ? a / (a + b) : 0.5; this.bar = this.bar == null ? to : this.bar + (to - this.bar) * (1 - Math.exp(-clamp(t - (this.barT || t), 0, 0.05) * 11)); this.barT = t;
      if (tall) { const n1 = big ? 2 : 1, ty = y + (big ? 15 : 13), ny = y + (big ? 3 : 4); panel(x, y, w, h, { hot: false }); uiText('YOU', x + 12, ty, { color: HOT[1] }); num(g, a, x + 34, ny - p0, n1, p0 ? '#ffffff' : a > b ? HOT[0] : STILL); const wd = bigText(String(b), n1, CREAM).tw; uiText('OPPONENT', x + w - 11 - wd, ty, { color: THEM, align: 'right' }); num(g, b, x + w - 5, ny - p1, n1, p1 ? '#ffffff' : b > a ? HOT[0] : STILL, { align: 'right' }); }
      else { uiText('YOU', x + 4, y + 9, { color: HOT[1] }); num(g, a, x + 25, y - p0, 1, p0 ? '#ffffff' : a > b ? HOT[0] : STILL); uiText('OPPONENT', x + w - 22, y + 9, { color: THEM, align: 'right' }); num(g, b, x + w - 3, y - p1, 1, p1 ? '#ffffff' : b > a ? HOT[0] : STILL, { align: 'right' }); }
      const ow = uiTextW('OPPONENT') - uiTextW('THEM'), bx = x + (tall ? 9 : 48), by = y + (tall ? h - 16 : 3), bl = tall ? w - 16 : w - 100 - ow, wa = U.snap(bl * this.bar); g.fillStyle = SHADE; g.fillRect(bx - 1, by - 1, bl + 2, 6); g.fillStyle = THEM; g.fillRect(bx, by, bl, 4); g.fillStyle = YOU; g.fillRect(bx, by, wa, 4); g.fillStyle = 'rgba(255,242,204,0.5)'; g.fillRect(bx, by, bl, 1); g.fillStyle = CREAM; g.fillRect(bx + bl / 2 - 0.5, by - 2, 1, 8);
      if (!(tall && this.crest)) uiText(over1 ? 'final chips' : this.sealed ? 'without the sealed pot' : Stage.wide ? 'chips, if it ended now' : 'if it ended now', x + w / 2 - (tall ? 0 : ow / 2), by + 13, { color: HY.dim, align: 'center' }); if (over(x, y, w, h)) U.TIP = over1 ? 'The chips you and your opponent won.' : `If the ${this.sealed ? 'open ' : ''}pots were counted now, you would have ${a} chip${s1(a)} and your opponent ${b}.`;
    },
    // whose turn it is and what to do, in one place
    drawSay(options) {
      const g = UI.g, L = this.L, G = this.G, t = Proto.t, mine = this.mine(), S = this.sel, dk = t - this.deny < 0.4 ? uiDeny(t - this.deny) : 0, x = L.say.x, w = L.say.w, y = Math.round(L.say.y), h = L.say.h, leaf = options.move;
      const danger = this.lethalPass(), finalPot = !this.trick && !G.over && TP.core.lastPot(G);
      const word = this.introT != null ? 'HOUSE RULE' : G.over ? (G.ko ? 'KNOCKOUT' : 'THE COUNT') : this.trick ? `${this.movesLeft} MOVE${s1(this.movesLeft).toUpperCase()} LEFT` : mine && G.ask ? 'RAISED!' : danger ? 'KO RISK' : mine || (this.attackFX && !G.turn) ? 'YOUR TURN' : "OPPONENT'S TURN";
      let say = this.leaveAsk > t - 3 ? (!this.mode ? 'Leave this match? Press QUIT again to leave.' : `If you leave now, you lose this match${this.mode === 'cup' ? ' and you are out of the cup' : this.mode === 'fire' ? ' and the gold' : ''}. Press QUIT again to leave.`) : this.introT != null ? U.proper(houseName(G.house)) : U.Drag && S && S.t === 'raise' ? (this.aim >= 0 ? (houseIs(G, 'nofold') || moored(G, 1, this.aim) ? 'Double it. Pays after their next turn.' : 'If they stay, double it and pay after their next turn.') : this.heldOver >= 0 && this.whyNot(this.heldOver) ? this.raiseNo(this.heldOver) : 'Hold it over a pot to raise it.') : U.Drag && this.poor() ? this.tooDear() : U.Drag ? (this.aim >= 0 ? `Let go to ${S && S.t === 'leaf' ? 'move' : 'play'} it here.` : this.heldOver >= 0 && this.whyNot(this.heldOver) ? (this.whyNot(this.heldOver) === 'FULL' ? 'This pot is full.' : this.whyNot(this.heldOver) === 'NO MANA' ? this.tooDear() : this.whyNot(this.heldOver) === 'NO ROOM' ? 'Your opponent\'s Night Clerk only lets you have two cards in this pot.' : this.whyNot(this.heldOver) === 'LOCKED' ? 'The Magistrate has locked you out of this pot. You can play here again next turn.' : 'Your opponent has a card that stops your Leaves here.') : `Hold it over ${S && S.t === 'leaf' ? 'another' : 'a'} pot to see what it will do.`) : this.hint !== undefined && t - this.hintT < 5 ? this.hintMsg : t - (this.tellT || -9) < 2.6 && mine ? this.tellMsg : U.TIP ? U.TIP : mine && countsOnPass(G) ? 'Opponent passed. Play or count the pots.' : this.confirmingEnd(options) ? (options.play ? 'You can still play a card. End turn?' : options.move ? 'You can still move a card. End turn?' : 'You can still attack for free. End turn?')
        : G.over ? (t >= this.countEnd ? { win: 'You win!', lose: 'Your opponent wins.', draw: 'It is a tie.' }[this.res] : this.tense && t > this.tense.t0 ? 'This pot decides it.' : G.ko ? 'Zero life ends the match.' : 'Now the pots are counted.') : G.ask && mine ? `Fold gives them ${G.pots[G.ask.p].chips}. Stay doubles it. Pays after your next turn.` : G.ask ? 'Your opponent has to fold that pot or stay in.' : this.attackFX ? (this.attackFX.pair[0].w ? 'Opponent attacks.' : 'You attack.') : !mine ? (!this.hist.length && G.first === 1 && (!G.tn || G.tn[1] === 1) ? 'You go second. Save +1 MANA for any turn.' : t - this.mindT > 0.9 ? 'Your opponent is thinking.' : 'Wait for your opponent.') : options.attack ? 'Tap ATK to choose a target. Free once per card.' : this.trick || this.canAct(options) ? (() => { const c = options.play, one = houseIs(G, 'feet') ? 'one on the table' : 'a Leaf'; return !this.hist.length && !this.trick && G.tn[0] === 1 && !G.first && c ? 'You go first. Drag a card to a pot.' : `${c ? `Drag a card to a pot${leaf ? `, or move ${one}` : ''}.` : `Move ${houseIs(G, 'feet') ? 'a card on the table' : 'a Leaf'}, or end your turn.`}`; })() : options.bonus ? 'Use +1 MANA or end your turn.' : !G.hands[0].length ? 'You have no cards left. End your turn.' : G.hands[0].some(c => priceOf(c.id) <= G.mana[0]) ? 'There is no room for your cards. End your turn.' : 'You can\'t pay for more cards. End your turn.';
      const last = G.pots.findIndex(P => P.open && P.raised && P.reply === G.turn);
      if (last >= 0 && !G.over && !G.ask && !U.Drag && !U.TIP && !this.confirmingEnd(options) && t-this.hintT>5 && this.leaveAsk<t-3)
        say = cap(POTNAME[last]) + ' pot pays at the end of ' + (G.turn ? 'their' : 'your') + ' turn.';
      if (!G.over && !G.ask && this.hpFlash && t-this.hpFlash.t<1.3 && !this.sel && !U.TIP && !this.confirmingEnd(options))
        say = (this.hpFlash.w ? 'They lost ' : 'You lost ') + this.hpFlash.n + (this.hpFlash.last ? ' life from the last pot.' : ' life at round end.');
      const Tw = bigText(word, 1, danger ? '#ff9982' : mine ? HOT[0] : STILL, { outline: mine ? HOT[4] : COAL[0] }), lw = Tw.tw + 22, ta = t - this.turnT, sl = Math.round((1 - back(ta, 0.26, 2)) * -14); slab(g, x + 3, y + 3, w - 6, h, 5, SHADE); slab(g, x, y, w - 6, h, 5, SLAB); if (mine) blade(g, x + sl, y, lw, h, 5, 0, steel); else slab(g, x + sl, y, lw, h, 5, '#2c2022'); drawT(g, Tw, x + sl + 11, y + (h - 10) / 2 - (mine ? 1 : 0));
      const bonus = G.extra === 0 && !G.over && !G.stood[0], space = bonus && L.wide ? 69 : 0;
      if (bonus) {
        const ready = mine && canBoost(G, 0), full = G.mana[0] >= MANA.max;
        const bx = x + w - 68, by = L.wide ? y + (h - 21) / 2 : L.mana.y - 4;
        btn(bx, by, 62, 21, '+1 MANA', { id: 'bonusMana', off: !ready, small: true, pad: 1,
          hot: ready && ((options.bonus && !this.canAct(options)) || !!(this.hint && this.hint.extra && t - this.hintT < 5)), click: () => this.useBonus() });
        if (mine && !U.Drag && over(bx, by, 62, 21)) say = full ? 'At max mana. Spend some first.' : 'Once per game. Gain 1 mana this turn.';
      }
      const row = !this.trick ? TPGems.row(0, Object.assign(L.wide ? { x1: x + w - 4 - space, y, h } : { x0: L.mana.x, y: L.mana.y, h: L.mana.h }, { want: this.wants(), held: !!this.sel && this.sel.t !== 'raise', uid: this.heldCard(), tip: this.manaTip(0) })) : 0, rw = space + (L.wide && row ? row + 4 : 0), dots = !mine && !G.over && !G.stood[1], tw = w - lw - rw - (dots ? 24 : 0);
      if (U.Drag && S && S.t !== 'raise' && this.aim >= 0) {
        const also = this.actFor(this.aim).swap != null ? [] : this.effects(this.actFor(this.aim)).filter(q => q.linked).map(q => q.label);
        if (this.actFor(this.aim).swap != null) say = 'Drop to choose a card to replace.';
        else if (also.length) say += '  ' + [...new Set(also)].join('  ·  ');
      }
      if (row && !U.Drag && this.introT == null && U.TIP === this.manaTip(0)) say = U.TIP;          // (your own tray is drawn after the words were chosen)
      if (mine && !G.ask && !U.Drag && this.leaveAsk < t - 3 && !this.sel && this.foldAsk < 0) {
        if (danger) {
          say = this.confirmingEnd(options) ? 'You will be knocked out. End anyway?'
            : !this.canAct(options) && !options.bonus ? 'Ending your turn costs your last life.'
            : finalPot ? 'Tie or lead the last pot or you lose!'
            : this.endView.last ? 'KO on pass! Stop their last pot lead.' : 'KO on pass! Break their lead in a pot.';
        } else if (finalPot && !U.TIP && last < 0 && !this.confirmingEnd(options) && !countsOnPass(G) && t-this.hintT>5 && (!this.hpFlash || t-this.hpFlash.t>=1.3)) {
          const ahead = TP.core.leader(finalPot);
          say = this.endView && this.endView.loss[0] ? 'They lead. End turn and lose 1 life.'
            : ahead < 0 ? 'Last pot tied. No damage.'
            : ahead === 0 ? 'Stay ahead until your turn to deal 1.' : 'Last pot hits at turn start from round 2.';
        }
      }
      if (mine && ta < 0.5 && !Feel.calm) { const u = ta / 0.5, X = x + u * (lw + 30) - 20; g.save(); g.beginPath(); g.rect(x, y, lw - 2, h); g.clip(); g.globalAlpha = 0.6 * (1 - u); g.fillStyle = '#fff2cc'; g.beginPath(); g.moveTo(X, y); g.lineTo(X + 12, y); g.lineTo(X + 6, y + h); g.lineTo(X - 6, y + h); g.fill(); g.restore(); }
      if (dots) for (let i = 0; i < 3; i++) { g.fillStyle = Math.floor(t * 5) % 4 === i ? HOT[1] : '#5a4640'; g.fillRect(x + w - 30 - rw + i * 6, y + h / 2 - 1, 3, 3); }
      const Ls = uiWrapLines(say, tw - 20, {}).slice(0, h > 20 ? 2 : 1), fits = uiTextW(say) <= tw - 20 || (h > 20 && uiWrapLines(say, tw - 20, {}).length < 3); if (fits) Ls.forEach((s, i) => uiText(s, x + lw + 9 + dk, y + (Ls.length > 1 ? 10 : h / 2 + 3) + i * 10, { color: CREAM }));
      else { const L2 = uiWrapLines(say, w - 24, {}), yy = y - L2.length * 10 - 8; slab(g, x, yy, w - 6, L2.length * 10 + 7, 4, INK); L2.forEach((s, i) => uiText(s, x + 12 + dk, yy + 11 + i * 10, { color: CREAM })); }          // (a long one opens above the strip)
    },
    heldCard() { const S = this.sel, G = this.G, c = S && (S.t === 'hand' ? G.hands[0][S.i] : S.t === 'leaf' ? G.pots[S.p].sides[0][S.i] : null); return c ? c.uid : null; },
    manaTip(w) { const G = this.G, o = w ? 'Your opponent' : 'You', n = G.mana ? this.nextMana(w) : 0; return !G.mana ? '' : G.turn === w || (G.ask && G.ask.by === w) ? `${o} ${w ? 'has' : 'have'} ${G.mana[w]} mana left this turn.${n ? ` Next turn: ${n}.` : ''}` : n ? `${o} will have ${n} mana next turn.` : `${o} ${w ? 'has' : 'have'} no turns left.`; },
    // beside the table (or under it, on a tall screen) when no card is being read: what they say, and what has happened
    drawIdle(x, y, w, h) {
      const g = UI.g, t = Proto.t, F = this.foe, tk = this.talk, ta = tk ? t - tk.t : 99, y1 = y + h; let yy = y;
      if (!Stage.wide) { TPLook.glass(x, y, w, h); x += 10; w -= 16; yy += 3; }
      if (tk && ta < 6 && !this.G.over && !Stage.wide) { uiText(F.name, x, yy + 9, { color: GOOD }); yy = uiWrap('"' + tk.text + '"', x, yy + 20, w, { color: CREAM }, 10) + 2; }
      else if (this.G.house) { const h = this.G.house; if (Stage.wide) { uiText('HOUSE RULE', x + 2, yy + 9, { color: HOT[2] }); yy += 16; g.fillStyle = HOT[1]; g.fillRect(x, yy + 2, 2, 8 + lines(houseText(h), w - 8) * 10); uiText(houseName(h), x + 6, yy + 9, { color: HOT[0] }); yy = uiWrap(houseText(h), x + 6, yy + 19, w - 8, { color: CREAM }, 10) + 3; } else { uiText(houseName(h), x, yy + 9, { color: HOT[1] }); yy = uiWrap(houseText(h), x, yy + 19, w, { color: CREAM }, 10) - 5; } }
      if (this.trick) { uiText('THE IDEA', x + 2, yy + 9, { color: HOT[2] }); yy = uiWrap(this.trick.teach, x + 2, yy + 21, w - 4, { color: CREAM }, 10) + 3; }
      // (until you have done it once)
      if (!SAVE.seen.past && this.hist.length > 1 && !(tk && ta < 6 && !Stage.wide)) uiWrap(`Every card played goes on the line at the left. ${Stage.touch ? 'Tap' : 'Point at'} one to see what it did.`, x + 2, yy + 11, w - 4, { color: HY.dim }, 10);
      const body = Stage.wide && (F.id === 'dealer' || F === BOSS) && h > 200;
      if (body) U.dealer(x + w - 74, y1 - 98 + (Math.sin(t * 2.2) > 0.3 ? 1 : 0), 2);
    },
    draw() {
      Feel.frame(); const g = UI.g, G = this.G, F = this.foe, t = Proto.t; if (!G) return; const L = this.L = U.layout(slotsOf(G), !!G.mana, !!G.decks), mine = this.mine(), ended = this.ended(); U.TIP = null; U.HOVER = null; this.over1 = null; this.late = []; this.marks = []; this.tags = [];
      if (G.opening) return this.drawOpening();
      if (this.sel && (!mine || !U.Drag)) this.sel = null; this.heldOver = U.Drag ? this.potAt(Mouse.x, Mouse.y) : -1; { const a = this.heldOver >= 0 && this.actFor(this.heldOver) ? this.heldOver : -1; if (a !== this.aim) { this.aim = a; this.aimT = t; if (a >= 0) { Feel.say('tpOver'); Feel.buzz(4); } } } this.view = this.would(); backdrop(-1, '', Proto.age, 60, { foot: false });
      // who you are playing, and how many cards they hold (never which)
      const T = bigText(F.name, 1, CREAM, { outline: INK }), nx = L.wide ? L.past.x - 4 : 0; blade(g, nx - 6, 4, T.tw + 26, 17, 6, 6, steel); drawT(g, T, nx + 8, 6); 
      // (their mana hangs at the end of that line, over yours: threepots-gems.js. On a tall screen their hand goes under it, beside the score)
      const H1 = TPDeck.hand(1), n1 = H1.length, dk1 = G.decks ? (L.wide ? 27 : 24) : 0, mw = this.trick ? 0 : TPGems.row(1, { x1: L.wide ? L.tx + L.tw : W - 8, y: 4, h: 17, small: true, tip: this.manaTip(1) }), wrap = L.wide ? 0 : 21, st = Math.min(L.wide ? 10 : 9, (L.wide ? 60 : dk1 ? 29 : 54) / Math.max(1, n1 - 1)), coin1 = G.raise[1] > 0 && !this.trick && !G.over && !G.stood[0]; let hx = L.wide ? nx + T.tw + 28 + dk1 : W - 9 - (coin1 ? 23 : 0) - dk1 - (n1 ? 14 + st * (n1 - 1) : 0);
      // (their deck: before their cards on a wide screen, after them on a tall one, so it never moves as their hand grows)
      this.pileX = L.wide ? hx - dk1 + 7 : W - (coin1 ? 23 : 0) - dk1;       const gone1 = this.guest && this.guest.w ? this.guest.uid : 0; this.theirX = hx + n1 * st; this.theirY = 12 + wrap; TPDeck.draw(1); H1.forEach((c, i) => { if (c.uid === gone1) return; const x = hx + i * st, wait = this.mind && !Feel.calm && Math.floor((t - this.mindT) * 2.2) % (n1 + 1) === i ? -1.5 : 0; Feel.seat(c.uid, x + 7, 12 + wrap, 0.32); const sk = t - (this.struck[c.uid] || -9), jolt = sk >= 0 && sk < 0.4 && !Feel.calm ? Math.sin(sk * 60) * 3 * (1 - sk / 0.4) : 0; g.fillStyle = SHADE; g.fillRect(x + 1.5, 4.5 + wrap, 14, 18.6); g.save(); g.translate(x + jolt, 3 + wrap + wait + Math.abs(jolt) * 0.6); g.scale(14 / 18, 14 / 18); CardFace.put(g, CardFace.back(18, 24, this.backOf(1)), 0, 0); if (sk >= 0 && sk < 0.22) { g.fillStyle = `rgba(255,242,204,${0.9 * (1 - sk / 0.22)})`; g.fillRect(0, 0, 18, 24); } g.restore(); }); if (over(hx, 3 + wrap, n1 * st + 6, 19)) U.TIP = `Your opponent has ${n1} card${s1(n1)} left.`; hx += Math.max(0, n1 - 1) * st + (n1 ? (L.wide ? 20 : 17) : 0);
      if (coin1) { if (!L.wide) hx = W - 26; this.tokenTheirs = hx + 8; this.coin(hx + 8, 12.5 + wrap, 9, 1); if (over(hx - 2, 3 + wrap, 21, 19)) U.TIP = 'Your opponent can still raise a pot once.'; hx += 23; }
      // (the rule of the house stands beside their cards, out of the way of what they say)
      const roomX = L.tx + L.tw - (mw ? mw + 4 : 0); if (L.wide && G.house && !(this.talk && t - this.talk.t < 6 && !G.over) && hx + 12 + uiTextW(houseName(G.house)) + 20 < roomX) { const s = houseName(G.house), wd = uiTextW(s) + 20; slab(g, hx + 5, 7, wd, 13, 4, SHADE); slab(g, hx + 4, 5, wd, 13, 4, '#3a1c10'); g.fillStyle = HOT[2]; g.fillRect(Math.round(hx + 8), 7, 2, 9); uiText(s, hx + 15, 14, { color: HOT[1] }); if (over(hx + 4, 5, wd, 13)) U.TIP = houseText(G.house); }
      if (L.wide) { const tk = this.talk, ta = tk ? t - tk.t : 99; if (ta < 6 && !G.over) { const wd = roomX - hx - 2, Ls = uiWrapLines('"' + tk.text + '"', wd - 20, {}), n = Ls.length, x0 = hx, say1 = () => { const xo = (1 - back(ta, 0.25)) * 30, bw = Math.max(...Ls.map(s => uiTextW(s))) + 18, bh = n > 2 ? 31 : 22; slab(g, x0 + xo, 2, bw, bh, 5, '#1d2a22'); g.fillStyle = GOOD; g.fillRect(Math.round(x0 + xo), 2 + bh - 2, bw, 1); Ls.forEach((s, i) => uiText(s, x0 + xo + 10, (n > 1 ? 11 : 16) + i * 9, { color: CREAM })); }; if (n > 1 && n < 4) this.late.push(say1); else if (n < 2) say1(); } this.drawScore(L.side.x, L.side.y, L.side.w, H > 400 ? 44 : 33); }
      else this.drawScore(4, 25, W - 104, 18);
      // the table, the hand, the strip between them
      // (the table gives a little under a heavy card)
      g.save(); g.translate(0, Feel.dy);
      { const yo = (1 - back(Proto.age - 0.05, 0.3)) * 60; this.yo = L.wide ? yo : 0; TPLook.drawTable(L, L.ty + yo); }
      LG.draw(0, L); Small.draw(0); for (let p = 0; p < 3; p++) this.drawPot(p); for (const f of this.marks) f(); LG.draw(1, L); Small.lights(G, L); Small.draw(1); Deed.draw(1); g.restore();
      // (while you carry a card off, the rest close up. They part again as it comes back)
      const H0 = TPDeck.hand(0), dealt = !!G.decks, hand = this.guest && !this.guest.w ? H0.filter(c => c.uid !== this.guest.uid) : H0, cw = CW * L.hz, chh = CH * L.hz, held1 = U.Drag && this.sel && this.sel.t === 'hand' ? hand.indexOf(U.Drag.c) : -1, off = held1 >= 0 && Mouse.y - lift() < L.hy - 12, cnt = hand.length - (off ? 1 : 0), step = Math.min(cw + 4, (L.hw - cw) / Math.max(1, cnt - 1)), x0 = L.hx + (L.hw - step * (cnt - 1) - cw) / 2;
      TPDeck.draw(0, 0, (1 - back(Proto.age - 0.1, 0.3)) * 90);
      const asIs = c => { const q = this.view && this.view.by[c.uid], K0 = this.hide[c.uid]; return q && q.hand ? Object.assign({}, c, { v: q.v1 }) : K0 ? Object.assign({}, c, K0) : c; }, at0 = hand.map((c, i) => x0 + (off && i > held1 ? i - 1 : i) * step), ovs = hand.map((c, i) => over(at0[i], L.hy - 9, i === hand.length - 1 ? cw : Math.min(cw, step), H - L.hy + 9 - (L.wide ? 0 : 32))), front = mine ? ovs.indexOf(true) : -1, tight = step < cw - 2;
      hand.forEach((c, i) => { const x = at0[i], w = i === hand.length - 1 ? cw : Math.min(cw, step), ov = ovs[i], up = ov && mine ? 5 : 0, oy = dealt ? 0 : (1 - back(Proto.age - 0.25 - i * 0.04, 0.3)) * 90, at = G.hands[0].indexOf(c); if (U.Drag && U.Drag.c === c) return;
        // (cards that lie over each other lean away from the one you point at)
        const away = tight && front >= 0 && front !== i ? Math.sign(i - front) * 4 : 0, b = Feel.body(c.uid, x + cw / 2 + away, L.hy + chh / 2 - up, L.hz, { k: 380, c: 27, r: b0(c) });
        const tu = dealt ? (b.fly ? clamp(b.turn, 0, 1) : 1) : this.introT != null ? 0 : clamp((t - this.dealT - 0.12 - i * 0.07) / 0.3, 0, 1), qh = this.view && this.view.by[c.uid], dear = !!G.mana && mine && !G.ask && priceOf(c.id) > G.mana[0], f = () => { this.alive(b, asIs(c), tu >= 1 && !U.Peek && !G.over && ov, Object.assign({ dim: (!mine || G.ask) && !G.over && tu >= 1 && !b.fly, poor: dear && !(dealt && b.fly), free: !G.mana }, tu < 1 ? { back: this.backOf(0), turn: tu } : null), oy, up); this.slash(b, t - (this.struck[c.uid] || -9), cw, chh, oy);
          if (mine && !G.ask && !dear && at >= 0 && !b.fly && !this.sel && tu >= 1) {
            const mark = this.handEffect(at);
            if (mark) {
              if (mark.tone === 'bonus') {
                g.save(); g.strokeStyle = GOOD; g.lineWidth = 1.5;
                g.strokeRect(b.x - cw / 2, b.y - chh / 2, cw, chh); g.restore();
              }
              // Very tight hands show a pip until the player points at the card.
              const small = !ov && w < uiTextW(mark.label) * 0.8 + 5;
              this.bonusMark(small ? { ...mark, label: '+' } : mark, b.x - cw / 2, b.y - chh / 2, ov ? cw : w, ov ? cw + 10 : w);
            }
          }
          if (qh && qh.hand) TPHist.mark(qh, b.x - cw / 2, b.y - chh / 2, L.hz, back(t - this.aimT - 0.05, 0.18, 1.6), w, i); }; if (!dealt && tu > 0 && tu < 1 && !this.seen['d' + c.uid]) { this.seen['d' + c.uid] = 1; Feel.say('tpDeal'); Feel.hop(c.uid); }
        // (a moving or hovered card draws above the hand)
        if (Math.abs(b.x - b.tx) > 6 || Math.abs(b.y - b.ty) > 8 || ov) this.late.push(f); else f(); if (ov && tu >= 1) { U.HOVER = asIs(c); if (G.mana && mine) this.over1 = priceOf(c.id); } tap(x, L.hy - 6, w, CH * L.hz + 10, 'h' + c.uid, () => this.tell('hand'), { pad: 0, hold: tu >= 1 ? c : null, drag: mine && !G.ask && at >= 0 && tu >= 1 ? this.drag({ t: 'hand', i: at }, c) : null }); });
      if (!hand.length && !G.over && !TPDeck.busy) uiText('You have no cards left.', L.hx + L.hw / 2, L.hy + 24, { color: HY.dim, align: 'center' });
      // the buttons
      const danger = this.lethalPass(), options = this.options(), ask = this.confirmingEnd(options), tn = G.mana ? G.tn[0] : 0, coming = G.mana ? this.nextMana(0) : 0, countNow = mine && countsOnPass(G), done = mine && !G.ask && !this.sel && !this.trick && !options.bonus && !this.canAct(options), hinted = this.hint && this.hint.t === 'end' && t - this.hintT < 5;
      const B = [['end', danger ? (ask ? 'CONFIRM' : 'END TURN') : ask ? 'SURE?' : countNow ? 'COUNT POTS' : 'END TURN', { off: !mine || !!G.ask, hot: mine && !G.ask && (ask || done || hinted), red: ask || danger, [L.wide ? 'side' : 'sub']: this.trick || G.over ? '' : mine || (this.introT != null && tn) ? (danger ? 'YOU LOSE' : countNow ? 'BOTH PASS' : `TURN ${tn}`) : coming ? `NEXT: ${coming} MANA` : 'NO TURNS LEFT', click: () => this.endTurn(), tip: danger ? 'Ending your turn means knockout.' : ask ? null : countNow ? 'Pass too and finish the match.' : this.trick ? 'Count the pots now.' : 'End your turn. Mana you don\'t use is lost.' }], ['hint', 'HINT', { off: !mine, click: () => this.showHint(), tip: this.trick ? 'Shows the next right move.' : 'Shows you a good move.' }],
        this.trick ? ['retry', 'RETRY', { click: () => this.retry(), tip: 'Start this trick again.' }] : ['rules', 'RULES', { click: () => this.rules(), tip: 'How to play.' }], ['quit', 'QUIT', { click: () => this.leave(), tip: 'Leave this table.', red: t - this.leaveAsk < 3 }]]; for (const b of B) b[2].id = b[0];
      if ((done || hinted) && !danger && !ask && !Feel.calm) { const q = 0.5 + 0.5 * Math.sin(t * 5), [bx, by, bw, bh] = L.wide ? [L.side.x, H - 47 - (Stage.touch ? 8 : 0), L.side.w - 6, 23] : [4, L.btnY, 82, 28]; g.save(); g.globalAlpha = 0.25 + 0.45 * q; slab(g, bx - 2 - q, by - 2 - q, bw + 4 + q * 2, bh + 4 + q * 2, 7, HOT[1]); g.restore(); }          // (nothing left to do but this)
      if (L.wide) { const s = L.side, f = Stage.touch ? 8 : 0, y = H - 47 - f, w3 = s.w / 3; btn(s.x, y, s.w, 23, B[0][1], B[0][2]); B.slice(1).forEach((b, i) => btn(s.x + i * w3, y + 27, w3 - 1, 17 + f, b[1], Object.assign(b[2], { small: true }))); } else { const w = (W - 8 - 92) / 3; btn(4, L.btnY, 88, 28, B[0][1], B[0][2]); B.slice(1).forEach((b, i) => btn(96 + i * w, L.btnY, w - 2, 28, b[1], b[2])); }
      this.drawTokens();
      // what has happened, down the left: the move pointed at is shown large over the table, and its card is read beside it
      const at = TPHist.line(this), past = ended || U.Peek || U.Drag || this.introT != null ? null : at; if (past) { if (past.c && !past.dark) U.HOVER = { id: past.c.id, v: past.c.v1, uid: past.c.uid }; if (!SAVE.seen.past && t - this.histAt > 0.4) { SAVE.seen.past = 1; keep(); } }
      // the card being read: the one you point at, or the one you are dragging. Never any other
      const c = ended || U.Peek ? null : U.HOVER || (U.Drag && U.Drag.c);
      if (L.wide) { const s = L.side, y0 = s.y + (H > 400 ? 47 : 36), y1 = H - (Stage.touch ? 58 : 50); // (a legendary card's dragon reaches up over the line under the chips, which makes way for it)
        this.crest = !!(c && DEFS[c.id].sig && DEFS[c.id].tier !== 'rare'); if (c) U.reading(c, s.x + (s.w - BW) / 2 + 3, y0 - (this.crest ? 10 : 0), y1); else { U.unread(); this.drawIdle(s.x + 2, y0 + 2, s.w - 4, y1 - y0 - 2); } }
      else if (c) U.readout(c, L.rx, L.ry, L.rw, L.rh); else this.drawIdle(L.rx, L.ry, L.rw, L.rh);
      this.drawSay(options);
      this.drawHint(); for (const f of this.late) f(); Feel.drawGhosts(); Deed.draw(2); Feel.drawChips(); TPGems.draw();
      if (U.Drag) this.drawCarry(); for (const f of this.tags) f(); Feel.drawBits();
      if (this.attackFX) Feel.drawStrike(this.attackFX, L);
      this.pops = this.pops.filter(q => t - q.t0 < 0.9); for (const q of this.pops) { const u = t - q.t0; if (u < 0) continue; const b = Feel.of(q.uid), on = b && b.fly && b.fly.path; if (on) { q.x = b.x + 3; q.y = b.y + 8; } g.globalAlpha = clamp((0.9 - u) / 0.25, 0, 1); txt(g, q.s, q.x, q.y - Math.round(back(u, 0.18, 2.4) * 10 + u * 12), 2, q.col, { outline: INK, align: 'center' }); g.globalAlpha = 1; }
      if (past) TPHist.draw(this, past); if (this.introT != null) { this.drawIntro(); return; }
      if (!this.pick && !ended && !U.Peek && !Proto.trans && !past) this.drawNote();
      if (G.over && !ended) tap(0, 0, W, H, 'rush', () => { this.rush = true; }, { pad: 0 });
      if (this.pick) this.drawTargets();
      if (ended) this.drawEnd();
    },
    // whose back a card has: theirs, or yours
    backOf(pl) { return pl ? (this.foe === BOSS ? 2 : 1) : SAVE.back || 1; },
    // the rule of the house, before the first card
    drawIntro() {
      const g = UI.g, h = this.G.house, age = Proto.t - this.introT, wide = Stage.wide, k = back(age, 0.28), met = this.foe.mind && this.mindOf().met; g.fillStyle = `rgba(11,8,9,${0.78 * ease(age, 0.2)})`; g.fillRect(0, 0, W, H); tap(0, 0, W, H, 'veil', () => this.closeIntro(), { pad: 0 }); if (age < 0) return;
      const n = wide ? 3 : 2, name = houseName(h), T0 = bigText(name, n, CREAM, { ow: 2 }), nn = T0.tw > W - 28 ? n - 1 : n, bw = Math.min(W - 24, wide ? 420 : 400), text = houseText(h), note = met ? `${U.proper(this.foe.name).replace(/^the/, 'The')} remembers the cards you played last time.` : '', tl = lines(text, bw - 40), nl = note ? lines(note, bw - 40) : 0, hh = 34 + nn * 11 + tl * 11 + (nl ? nl * 10 + 6 : 0) + 38, y = Math.round((H - hh) / 2 - (wide ? 6 : 20)), x = Math.round((W - bw) / 2 - (1 - k) * W * 0.6);
      // a broad blade across the whole table, as when a fight begins
      slab(g, -20, y + 6, W + 40, hh, 0, 'rgba(5,4,10,0.7)'); g.fillStyle = '#171012'; g.fillRect(0, y, W, hh); TPLook.wash(0, y, W, hh); g.fillStyle = HOT[3]; g.fillRect(0, y, Math.round(W * ease(age, 0.35)), 2); g.fillStyle = HOT[1]; g.fillRect(Math.round(W * (1 - ease(age - 0.05, 0.35))), y + hh - 2, W, 2);
      const m = h.suit; if (m) { const S = SUIT[m], z = wide ? 7 : 4; g.globalAlpha = wide ? 0.34 : 0.6; U.mark(m, W - 8 * z - (wide ? 60 : 12), wide ? y + (hh - 8 * z) / 2 : y + 9, z, S.col); g.globalAlpha = 1; }
      uiText(h.choice ? "DEALER'S CHOICE. THIS GAME HE PICKS:" : 'HOUSE RULE AT ' + this.foe.name + "'S TABLE", x + 20, y + 18, { color: HOT[2] }); popWord(g, name, x + 18, y + 25, nn, age - 0.08, HOT[0], null, { outline: HOT[4], ow: 2 });
      let yy = y + 36 + nn * 11; yy = uiWrap(text, x + 20, yy + 6, bw - 40, { color: CREAM }, 11); if (note) yy = uiWrap(note, x + 20, yy + 5, bw - 40, { color: HY.dim }, 10);
      uiText('The same for both of you.', x + 20, y + hh - 15, { color: HY.dim }); U.btn(x + bw - 112, y + hh - 31, 96, 22, 'DEAL', { id: 'deal', hot: true, click: () => this.closeIntro() });
    },
    // the first games' notes: one at a time, each once
    drawNote() {
      if (this.trick || this.G.over || this.lethalPass()) return; const few = SAVE.games <= 3, NOTE = NOTES.filter(n => this.G.ask ? n.id === 'asked2' : few || n.any), g = UI.g, L = this.L, t = Proto.t; if (Proto.age < 0.8) return; let N = NOTE.find(n => n.id === this.noteId);
      if (N && !N.when(this)) { if (N.id !== 'hand' || this.sel) SAVE.seen[N.id] = 1; keep(); this.noteId = N = null; } if (!N) { if (TPDeck.busy || this.G.hands[0].some(c => { const b = Feel.of(c.uid); return b && b.fly; })) return; N = NOTE.find(n => !SAVE.seen[n.id] && n.when(this)); if (!N) return; if (NOTES.indexOf(N) > 0 && t - (this.noteEnd || -9) < 1) return; this.noteId = N.id; this.noteT = t; }
      const [ax, ay, dir] = N.at(this, L), s = N.text(this), w = Math.min(176, W - 20), n = lines(s, w - 18), h = n * 10 + 12, k = back(t - this.noteT, 0.25), bob = Math.sin(t * 5) * 1.5; let x = dir === 'right' ? ax - w - 12 : clamp(ax - w / 2, 6, W - w - 6), y = dir === 'right' ? ay - h / 2 : ay - h - 9; y = Math.round(y + bob - (1 - k) * 10); x = Math.round(x); if (dir === 'down' && y < 2) y = 2;
      g.fillStyle = 'rgba(5,4,10,0.55)'; g.fillRect(x + 3, y + 4, w, h); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = HOT[0]; g.fillRect(x, y, w, h); g.fillStyle = HOT[2]; g.fillRect(x, y + h - 2, w, 2); g.fillStyle = HOT[2]; g.beginPath(); if (dir === 'right') { g.moveTo(x + w, y + h / 2 - 5); g.lineTo(x + w + 7, y + h / 2); g.lineTo(x + w, y + h / 2 + 5); } else { g.moveTo(ax - 6, y + h); g.lineTo(ax, y + h + 7); g.lineTo(ax + 6, y + h); } g.fill();
      uiWrapLines(s, w - 18, {}).forEach((q, i) => barDark(q, x + 9, y + 13 + i * 10)); tap(x, y, w, h, 'note', () => { SAVE.seen[N.id] = 1; keep(); this.noteId = null; this.noteEnd = Proto.t; }, { pad: 0 });
    },
    // The result. (2026-12-23) The card you won used to lie in here at the size of your thumbnail, next to its own text, and its picture moved over the words. Now it comes down large, the way it
    // comes down on the table, and there is a button to put it in your deck. After you beat someone for the first time the main button is the next person, not the same one again.
    drawEnd() {
      const g = UI.g, G = this.G, age = Proto.t - this.endT, k = back(age, 0.3), res = this.res, wide = Stage.wide, T = this.trick, D = this.prize && DEFS[this.prize], w = Math.min(wide ? (D ? 490 : T ? 450 : 350) : W - 8, W - (wide ? 24 : 8)), pad = wide ? 20 : 14, iw = w - pad * 2 - 4, lw = D && wide ? iw - BW - 22 : iw, n = wide && H > 330 ? 3 : 2, dy = Feel.dy;
      g.fillStyle = `rgba(11,8,9,${0.8 * ease(age, 0.2)})`; g.fillRect(0, 0, W, H); tap(0, 0, W, H, 'veil', () => {}, { pad: 0 });
      const body = T ? (res === 'win' ? T.why : T.teach + ' Press HINT while you play to see the next right move.') : '', rows = T ? [] : G.pots.map((P, p) => P.open ? [`${cap(POTNAME[p])} pot`, 'unpaid', '-', -1, 'knockout'] : [`${cap(POTNAME[p])} pot`, P.winner === -1 ? 'split' : P.winner === 0 ? 'won' : 'lost', `${P.took == null ? P.chips : P.took}${P.winner === -1 ? ' each' : ''}`, P.winner, P.folded != null ? 'folded' : `${total(P, 0)} v ${total(P, 1)}`]);
      // how tall each part is. On a wide screen the card has the right side to itself; on a tall one it stands beside the score
      const crown = 42, line = G.ko ? 'Knockout! Final life   ' + G.hp[0] + ' to ' + G.hp[1] + '. Open pots were not paid.' : this.endLine ? `"${this.endLine}"` : '', hHead = n * 11 + 14, hLine = line ? lines(line, lw) * 10 + 5 : 0, hBody = T ? lines(body, lw) * 10 + (res === 'win' ? 30 : 18) : 0, hScore = T ? 0 : 56, hRows = rows.length ? rows.length * 12 + 6 : 0, hNews = this.news.reduce((q, s) => q + lines(s, lw - 12) * 10 + 4, 0) + (this.news.length ? 4 : 0), B = this.choices(), side = D && !wide, bh = 28, put = D && this.mode !== 'cup';
      const left = hHead + hLine + hBody + (side ? crown + BH + 8 : hScore) + hRows + hNews, h = Math.round((D && wide ? Math.max(left, 16 + crown + BH + 2) : left) + bh + (side && put ? 32 : 0) + 14), x = Math.round((W - w) / 2 - (1 - k) * 520), y = Math.round(Math.max(3, (H - h) / 2 - 2)) + dy;
      slab(g, x + 6, y + 6, w - 10, h, 10, SHADE); slab(g, x, y, w - 10, h, 10, SLAB); TPLook.wash(x, y, w - 10, h - 4, 10); blade(g, x, y + h - 4, w - 10, 4, 0, 0, j => [HOT[3], HOT[2], HOT[1], HOT[0]][j]);
      // (the card lies under the words once it has landed: what moves around it may pass behind them, never over them)
      const ps = age - 0.42, cx = side ? x + pad - 2 : x + w - pad - BW - 6, cy = side ? y + hHead + hLine + hBody + crown : y + 16 + crown; if (D && ps >= PRIZE_T) this.drawPrize(cx, cy, ps);
      const X = x + pad, word = T ? (res === 'win' ? 'SOLVED' : 'NOT THIS TIME') : res === 'win' ? 'YOU WIN' : res === 'lose' ? 'YOU LOSE' : 'A TIE'; popWord(g, word, X, y + 7, n, age - 0.1, res === 'lose' ? BAD : HOT[0], null, { outline: HOT[4] }); let yy = y + hHead;
      if (line) { uiWrap(line, X, yy + 8, lw, { color: GOOD }, 10); yy += hLine; }
      if (T) { uiText(res === 'win' ? 'WHY IT WORKS' : 'THE IDEA', X, yy + 9, { color: HOT[1] }); const e = uiWrap(body, X, yy + 21, lw, { color: CREAM }, 10); if (res === 'win') uiText(`${tricksNow().filter(z => SAVE.tricks[z.name]).length} of ${tricksNow().length} tricks solved`, X, e + 3, { color: HY.dim }); yy += hBody; }
      const score = (sx, sy, tall) => { [['YOU', HOT[1], G.ko ? G.hp[0] : G.won[0], res === 'win', 0], ['OPPONENT', THEM, G.ko ? G.hp[1] : G.won[1], res === 'lose', 1]].forEach(([a, col, v, hot, i]) => { const u = back(age - 0.18 - i * 0.08, 0.24), ax = sx + (tall ? 0 : i * 74), ay = sy + (tall ? i * 48 : 0); uiText(a, ax, ay + 8, { color: col }); if (u > 0) num(g, v, ax, ay + 12 - Math.round((1 - u) * 14), 3, hot ? HOT[0] : STILL, { ow: 2 }); }); };
      const what = { rare: 'YOU WON A RARE CARD', legend: 'YOU WON A LEGENDARY', two: 'YOU WON A TWO-SUIT CARD' }[D && D.tier] || 'YOU WON A CARD';
      if (side) { const tx = cx + BW + 14, tw = x + w - 16 - tx; const e = uiWrap(what, tx, yy + 14, tw, { color: HOT[1] }, 11); if (!T) score(tx, e + 14, true); yy += crown + BH + 8; } else if (!T) { score(X, yy, false); yy += hScore; }
      if (D && wide) uiText(what, cx + BW / 2, y + 13, { color: HOT[1], align: 'center' });
      const put1 = () => { if (put) btn(side ? X - 6 : cx - 2, side ? yy : y + h - bh - 10, side ? iw + 8 : BW + 4, side ? 26 : bh, 'PUT IT IN MY DECK', { id: 'put', click: () => this.toDeck() }); }; if (side) { put1(); if (put) yy += 32; }
      const cR = Math.min(lw, D && wide ? 238 : 260); rows.forEach(([a, b, c, wn, d], i) => { const ry = yy + 9 + i * 12, col = wn === 0 ? CREAM : HY.dim; uiText(a, X, ry, { color: col }); uiText(d, X + 80, ry, { color: HY.dim }); uiText(b, X + 126, ry, { color: wn === 0 ? HOT[1] : wn === 1 ? (i < 3 ? BAD : THEM) : CREAM }); uiText(`${c}${wn === -1 ? '' : ` chip${s1(+c)}`}`, X + cR - 8, ry, { color: col, align: 'right' }); }); yy += hRows;
      if (this.news.length) yy = Math.max(yy, y + h - bh - 14 - hNews); this.news.forEach((s, i) => { const u = ease(age - 0.5 - i * 0.12, 0.2); if (u <= 0) return; g.globalAlpha = u; g.fillStyle = HOT[1]; g.fillRect(X, yy + 5, 4, 4); uiWrap(s, X + 11, yy + 10, lw - 12, { color: HOT[0] }, 10); g.globalAlpha = 1; yy += lines(s, lw - 12) * 10 + 4; });
      // the buttons
      { const by = y + h - bh - 10, bw = D && wide ? lw + 8 : iw + 8, share = B.length === 3 ? [0.42, 0.34, 0.24] : B.length === 2 ? [0.6, 0.4] : [0.6], full = B.length < 3 ? Math.min(bw, 290) : bw; let bx = X - 6; B.forEach(([a, f, sub], i) => { const q = full * share[i]; btn(bx, by, q - 5, bh, a, { hot: !i && !B.some((_, j) => j && over(X - 6 + full * share.slice(0, j).reduce((m, v) => m + v, 0), by, full * share[j] - 5, bh)), sub, click: f, id: 'end' + i }); bx += q; }); if (!side) put1(); }
      if (D && ps < PRIZE_T) this.drawPrize(cx, cy, ps);
    },
    // the card you won, coming down. s: seconds since it set out
    drawPrize(x, y, s) {
      const g = UI.g, id = this.prize, D0 = PRIZE_T, cx = x + BW / 2, cy = y + BH / 2; if (s < 0) return; const u = D0 ? clamp(s / D0, 0, 1) : 1, on = s - D0, grand = L => { if (on < 0 || Feel.calm) return; g.save(); g.translate(Math.round(cx), Math.round(cy)); g.scale(2, 2); LG.scene(id, 0, 0, on, L); g.restore(); };
      if (on >= 0 && !this.seen.prize) { this.seen.prize = 1; LG.show(id); Feel.say('tpLand', 1); Feel.shake(3.4); Feel.buzz(24); }
      if (u < 1) { const z = 1 + 0.9 * (1 - u * u); g.save(); g.globalAlpha = Math.min(1, u * 3); g.translate(cx, cy - 70 * (1 - u * u)); g.rotate(-0.12 * (1 - u)); g.scale(z, z); bigCard({ id }, -BW / 2, -BH / 2, { still: true, rot: 0.0001 }); g.restore(); return; }
      grand(0); bigCard({ id }, x, y, { still: true }); grand(1);
      if (on < 0.12 && D0) { g.globalAlpha = 0.5 * (1 - on / 0.12); g.fillStyle = '#fff2cc'; g.fillRect(x, y, BW, BH); g.globalAlpha = 1; }
      tap(x, y, BW, BH, 'prize', () => { U.Peek = { c: { id }, t: Proto.t, stay: true }; });
    },
  };
  const barDark = (s, x, y) => U.barText(s, x, y, '#3a120a');
  return M;
})();
