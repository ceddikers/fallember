'use strict';
// THREE POTS IN THE GAME (2026-12-24, plan 68 section 5; the user: "can we connect this to the main game now"). The Dealer's card game is a page of its own
// (tools/threepots.html, with its own files and its own songs). Here it is opened over the game, in a frame that fills the window, and told where you are sitting and what you have
// (tools/threepots-host.js is the other end of this). The game behind it stands still until you get up.
//
//   the road    his table (js/scene-table.js): play cards with him before, after or instead of the fight. It never uses the fight up
//   campfires   once he has been beaten, at cards or in the fight, he sits down at every fire: a quick game or a best of 3, for gold. One sitting at each fire, and it
//               costs nothing else: you still rest or train
//   the town    and he has a table on the street, outside the empty house by the Forge: everyone who has come to town plays there
//   cards       every elite, optional boss and boss who has a card gives it the first time they are beaten. Those beaten before you could play are owed: he hands them all over
//               the first time you beat him at cards
//
// Kept in the save slot with the rest of the town: Bank.story.cards is the card game's own save, as it is on its own page.

const CARD_PAY = { one: 10, three: 30 };          // (gold at a campfire: a quick game; a best of 3. An ordinary fight pays 10 to 16)
// what he sells in town once he has been beaten at cards, for embers (gold is only there during a run). Nothing here is stronger than a card won in a fight: tools/threepots-shop.js
// Four cards are on sale from the start. The rest come in once you have met whoever is on them, on the road: which kind that is (Bank.seen)
const CARD_ROAD = { xKeg: 'kegrunner', xNetter: 'netter', xRoof: 'roof', xRod: 'rodbearer', xStilt: 'stiltwalker', xPlanter: 'swordplanter', xRing: 'ringwalker', xAnchor: 'anchorman', xQuiet: 'quiet', xBarber: 'barber', xCook: 'cook', xBell: 'bellboy',
  xQuick: 'quickscale', xBead: 'beadcounter', xChain: 'chaingang', xTicket: 'ticketman', xPorter: 'porter', xGull: 'gull', xWash: 'laundress' };          // (these are the ones that draw cards, or put them back)
const CARD_SHOP = {}; for (const id of ['xOx', 'xSawyers', 'xSack', 'xLamp'].concat(Object.keys(CARD_ROAD))) CARD_SHOP[id] = 60; for (const k of ['blossom', 'moon', 'dawn']) { CARD_SHOP['cloth-' + k] = 60; CARD_SHOP['chips-' + k] = 40; }
const CARD_FOES = {          // whose card is whose: the kinds as the game keeps them (Bank.seen). Three are not won from a foe: his own, All In and the rival's (the card game gives those)
  xMason: 'shellbeast', xGrinder: 'smith', xBearer: 'bearer', xSun: 'blackSun', xHunter: 'hunter', xStranger: 'stranger', xInk: 'inkmaster', xSable: 'sable', xSix: 'sixshot', xShroud: 'shroud',
  xCollector: 'collector', xSaint: 'saint', xNobody: 'nobody', xAsOne: 'asone', xAshMother: 'ashmother', xPainter: 'ashpainter', xDancer: 'stormdancer', xDiver: 'diver', xEel: 'cloudeel', xGlutton: 'glutton',
  xHoard: 'hoard', xLancer: 'lancer', xFell: 'onefell', xPilgrim: 'pilgrim', xRoped: 'ropedman', xSkiff: 'skiffman', xSleeper: 'sleeper', xSurveyor: 'surveyor', xSweeper: 'sweeper', xDrake: 'drake', xTamer: 'tamer',
  xKnight: 'thknight', xTwo: 'twostayed', xReaper: 'reaper', xHaru: 'haru', xDrummer: 'drummer', xOutrider: 'outrider', xMagistrate: 'magistrate', xClimber: 'climber', xJuggler: 'juggler', xHands: 'handR',
  xFigure: 'figurehead', xCaptain: 'captain', xHeron: 'heron', xClerk: 'nightclerk', xBath: 'bathhand', xBand: 'bandfiddle', xSignal: 'signalman', xSteve: 'stevedore', xSwim: 'swimmer', xPilot: 'pilot', xHost: 'host', xHarbour: 'harbourmaster', xTailor: 'tailor',
  xOcto: 'octopus', xRocket: 'rocketeer', xEight: 'theeight', xChief: 'firechief', xWright: 'shipwright', xKite: 'kitefighter', xPost: 'postman', xShadow: 'shadowplayer', xGlass: 'glassblower', xWhaler: 'whaler', xAdmirals: 'admiralred', xKeeper: 'keeper', xWeather: 'fair', xModel: 'modeller', xLodger: 'lodger',
};
const CARD_WHO = { xHands: "The Giant's Hands", xBand: 'The House Band', xAdmirals: 'The Two Admirals', xWeather: 'Fair and Foul' };          // (a name of its own, where the kind's is only half of it)
const CARD_OF = {}; for (const id in CARD_FOES) CARD_OF[CARD_FOES[id]] = id;
Object.assign(CARD_OF, { smithWhite: 'xGrinder', smithHalf: 'xGrinder', hunterNest: 'xHunter', strangerII: 'xStranger', handL: 'xHands', bandcello: 'xBand', banddrum: 'xBand', admiralblue: 'xAdmirals', foul: 'xWeather' });          // (the same foe under another name)

const Cards = {
  PAGE: new URL('../tools/threepots.html', document.currentScript ? document.currentScript.src : location.href).href,
  FADE: 0.3, WAIT: 20,          // (s: down to the dark and up again; the longest to wait for the page)
  on: null,          // what is open: { at, box, frame, held, ready, done, pay, first }

  // ---------------------------------------------------------------- what you have
  save() { const S = Bank.story.cards; return S && Array.isArray(S.coll) ? S : null; },
  beat() { const S = this.save(); return !!(S && S.won && S.won.dealer); },
  // he sits down with you from now on: beaten at cards, or beaten in the fight
  open() { return this.beat() || ((Bank.story.dealer && Bank.story.dealer.won) || 0) > 0; },
  // (the road's own book is written into the town's when the run ends, so both are asked)
  book(kind, what) { const a = Bank.seen[kind], s = typeof Run !== 'undefined' && Run.s && !Run.s.result && Run.s.seen && Run.s.seen[kind]; return ((a && a[what]) || 0) + ((s && s[what]) || 0); },
  any(id, what) { return Object.keys(CARD_OF).some(k => CARD_OF[k] === id && this.book(k, what) > 0); },
  // (the cards of everyone you have met, the shop's own among them: nobody plays you any other, so no one's card gives them away early. tools/threepots.js, "no card before its time")
  met() { return Object.keys(CARD_FOES).filter(id => this.any(id, 'met')).concat(Object.keys(CARD_ROAD).filter(id => this.book(CARD_ROAD[id], 'met'))); },
  owed() { const S = this.save(), have = S ? S.coll : []; return Object.keys(CARD_FOES).filter(id => !have.includes(id) && this.any(id, 'felled')).map(id => [id, CARD_WHO[id] || KITS[CARD_FOES[id]].name]); },
  // what is on his shelves today, and what it costs
  wares() { const L = {}; for (const id in CARD_SHOP) if (!CARD_ROAD[id] || this.book(CARD_ROAD[id], 'met')) L[id] = CARD_SHOP[id]; return L; },
  // who plays in town: the Dealer, the gatekeeper, the smith and the sparring master are always there
  here() { const L = ['dealer', 'gate', 'smith', 'spar']; if (townOpen('archive')) L.push('scholar'); if (townOpen('stall')) L.push('charm'); if (this.book('magistrate', 'met')) L.push('judge'); return L; },
  // the campfire this is, and whether you have played at it
  fire() { const s = Run.s; return s ? [s.act, s.at, s.actCamp ? 'camp' : ''].join('/') : ''; },
  sat() { return !!Run.s && Run.s.cardsAt === this.fire(); },

  // ---------------------------------------------------------------- opening it, and getting up again
  // at: 'road' | 'fire' | 'town' | 'cards'. done(r): r.res 'win' | 'lose' | 'draw' or null (no game finished), r.first (he was beaten at cards for the first time), r.gold, r.failed
  start(at, done, o = {}) {
    if (this.on) return false;
    const box = document.createElement('div'); box.id = 'cards'; box.style.cssText = `position:fixed;inset:0;z-index:60;background:#0b0809;opacity:0;transition:opacity ${uiMotion() ? this.FADE : 0.01}s linear;touch-action:none`;
    const K = this.on = { at, box, frame: null, held: !!o.freeze, ready: false, done: done || null, gold: 0, was: this.beat(), t0: performance.now() };
    document.body.appendChild(box); box.offsetWidth; box.style.opacity = '1'; this.let();
    // (its sound goes down with the light, and stays down until you are back)
    const ac = Sfx.ac; if (ac) { if (typeof Music !== 'undefined' && Music.out) Music.out.gain.setTargetAtTime(0, ac.currentTime, 0.09); if (Sfx.out) Sfx.out.gain.setTargetAtTime(0, ac.currentTime + 0.15, 0.09); }
    // the page is only begun once it is dark: reading it in takes the machine a moment, and the light going down would catch
    setTimeout(() => { if (this.on !== K) return; K.held = true; if (Sfx.ac) Sfx.ac.suspend(); this.load(K); }, this.FADE * 1000 + 80);
    K.late = setTimeout(() => { if (this.on === K && !K.ready) this.close({ failed: true }); }, this.WAIT * 1000);
    return true;
  },
  load(K) {
    // The Dealer advertises the same stakes that the campfire will pay.
    K.pay = K.at === 'fire' ? { one: Run.bonusGold(CARD_PAY.one), three: Run.bonusGold(CARD_PAY.three) } : CARD_PAY;
    const S = this.save(), job = {
      // The town remembers the furthest area reached across runs in this slot.
      // Boss identities still require a personal encounter or an owned card.
      area: Math.max(1, ...[2,3,4,5,6].filter(n => Bank.story['reach'+n] || Bank.story['cleared'+(n-1)]),
        typeof Run !== 'undefined' && Run.s && typeof areaOf === 'function' ? areaOf(Run.s) : 1),
      at: K.at, save: S, here: this.here(), met: this.met(), owed: this.owed(), pay: K.pay, sat: this.sat(), calm: !uiMotion(), shop: K.at === 'town' ? this.wares() : null, embers: Bank.embers,
      opt: { sound: Settings.sound ? Settings.sfxVol : 0, music: Settings.musicVol, on: !!Settings.music && Settings.musicVol > 0 },
    };
    K.opt = job.opt; this.deal(K);
    const F = K.frame = document.createElement('iframe'); F.name = 'threepots:' + JSON.stringify(job); F.title = 'Three Pots'; F.allow = 'autoplay; gamepad'; F.src = this.PAGE;
    F.style.cssText = `position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity ${uiMotion() ? 0.22 : 0.01}s linear`; K.box.appendChild(F); F.focus();
  },
  // a slow page: three of his card backs, turned over one after another, after the first half second
  deal(K) {
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;display:flex;gap:14px;align-items:center;justify-content:center;opacity:0;transition:opacity .3s linear .5s';
    d.innerHTML = '<style>@keyframes cardsWait{0%,55%,100%{transform:translateY(0)}20%{transform:translateY(-14px)}}</style>' + [0, 1, 2].map(i => `<i style="width:34px;height:48px;background:#2a7048;box-shadow:inset 0 0 0 2px #174a30,inset 0 0 0 4px #5aa47a;animation:cardsWait 1.1s ${i * 0.16}s infinite ease-in-out"></i>`).join('');
    K.box.appendChild(d); K.wait = d; d.offsetWidth; d.style.opacity = '1';
  },
  // nothing held down stays held down behind it
  let() { App.mouse = null; App.actHeld = App.shift = false; if (typeof Street !== 'undefined') for (const k in Street.keys) Street.keys[k] = false; },
  hear(e) {
    const K = this.on, d = e.data; if (!K || !K.frame || e.source !== K.frame.contentWindow || !d || !d.threepots) return;
    const w = d.threepots;
    if (w === 'ready' && !K.ready) { K.ready = true; clearTimeout(K.late); K.frame.style.opacity = '1'; if (K.wait) K.wait.style.transition = 'none', K.wait.style.opacity = '0'; K.frame.focus(); K.frame.contentWindow.focus(); }
    else if (w === 'save' && d.save) this.keep(K, d.save);
    else if (w === 'buy' && d.save) this.sell(K, d.id, d.save);
    else if (w === 'sat' && Run.s) Run.s.cardsAt = this.fire();
    else if (w === 'pay' && Run.s && K.at === 'fire' && !K.gold && K.pay && (d.n === K.pay.one || d.n === K.pay.three)) {
      Run.s.gold += d.n; K.gold = d.n;
    }
    else if (w === 'leave') this.close({ res: d.res || null });
  },
  // sold: the embers go, and what was bought is in the save that comes with it, so the two are written together. The price is looked up here, and nothing is sold twice
  sell(K, id, S) {
    const n = this.wares()[id], O = this.save() || {}, had = (O.coll || []).includes(id) || (O.bought || []).includes(id); if (K.at !== 'town' || !n || had || Bank.embers < n || !this.beat()) return;
    Bank.embers -= n; this.keep(K, S, n);
  },
  keep(K, S, paid) {
    Bank.story.cards = S; Bank.save();
    // (a run opened again puts the town's save back as it was when the run was last saved: js/runsave.js. What you did at the table is not part of the run, so it is written there too)
    if (Store.canWrite) try { const d = RunSave.read(); if (d) { d.bank.story.cards = S; d.bank.embers = Math.max(0, (d.bank.embers || 0) - (paid || 0)); RunSave.store(d); } } catch (e) { /* no storage */ }
    // turned up or down at the table, it is turned up or down in the game
    const O = S.opt, P = K.opt; if (!O) return; let ch = false;
    if (O.sound !== P.sound) { Settings.sfxVol = O.sound || Settings.sfxVol; Settings.sound = O.sound > 0; ch = true; }
    if (O.music !== P.music || O.on !== P.on) { Settings.musicVol = O.music || Settings.musicVol; Settings.music = !!O.on && O.music > 0; ch = true; }
    if (ch) { K.opt = { sound: O.sound, music: O.music, on: O.on }; Store.save(); }
  },
  // up from the table: the cards go dark first, then the light comes up on the game (both at once, the two showed through each other)
  close(r) {
    const K = this.on; if (!K || K.shut) return; K.shut = true; K.held = true; clearTimeout(K.late); K.box.style.pointerEvents = 'none'; for (const e of [K.frame, K.wait]) if (e) { e.style.transition = `opacity ${uiMotion() ? 0.2 : 0.01}s linear`; e.style.opacity = '0'; }
    setTimeout(() => this.back(K, r), uiMotion() ? 300 : 30);
  },
  back(K, r) {
    this.on = null;
    r = Object.assign({ res: null, gold: K.gold, first: !K.was && this.beat() }, r);
    if (Sfx.ac) Sfx.ac.resume(); App.last = performance.now(); App.blurred = false; this.let(); this.place(); if (K.frame) K.frame.blur(); window.focus(); if (App.canvas) App.canvas.focus({ preventScroll: true }); if (typeof Away !== 'undefined') Away.mark();
    if (K.done) K.done(r);
    K.box.style.opacity = '0'; setTimeout(() => K.box.remove(), this.FADE * 1000 + 120);
  },
  // the page and its files, fetched while nothing is happening, so sitting down takes no time (once)
  warm() {
    if (this.warmed || location.protocol === 'file:') return; this.warmed = true;
    const go = () => fetch(this.PAGE).then(r => (r.ok ? r.text() : '')).then(async h => { for (const m of h.matchAll(/<script src="([^"]+)"/g)) await fetch(new URL(m[1], this.PAGE)).then(r => r.blob()); }).catch(() => {});
    setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 4000 }) : go()), 1500);
  },

  // ---------------------------------------------------------------- a card won from a fight
  // once he has been beaten at cards, a boss's card is handed over right after the fight. The screen that follows waits behind it
  reward(mode) {
    if (this.on || RunUI.noHub || !App.live || !/^(reward|over|map)$/.test(mode) || !this.beat() || !this.owed().length) return;
    this.start('cards', null, { freeze: true });
  },

  // ---------------------------------------------------------------- his table on the street
  SPOT: { id: 'cards', name: "The Dealer's Table", get x() { return typeof Arena !== 'undefined' && Arena.here() ? 1128 : 1085; } /* (plan 86: beside the Arena's door, not in front of it) */, label: 124, open: true, text: 'Play Three Pots with the Dealer.' },
  place() {
    const on = this.open(); for (const L of [STREET_PLACES, PLACES]) { const i = L.indexOf(this.SPOT); if (on && i < 0) L.push(this.SPOT); else if (!on && i >= 0) L.splice(i, 1); }
    if (on) this.warm();
  },
};
window.addEventListener('message', e => Cards.hear(e));

// ---------------------------------------------------------------- the game stands still behind it
{
  const frame0 = frameBody; frameBody = function (now) { if (Cards.on && Cards.on.held) { App.last = now; return; } return frame0(now); };
  const mute0 = bgMute; bgMute = function () { if (!Cards.on) mute0(); };
  const start0 = Sfx.start; Sfx.start = function () { if (!Cards.on) return start0.apply(this, arguments); };
  const mus0 = Music.update; Music.update = function () { if (!Cards.on) return mus0.apply(this, arguments); };
  // keys that still come here (a gamepad's always do) go to the card game: B is back, Start its options
  const PAD = { ShiftLeft: 'Escape', Escape: 'KeyO' };
  for (const ev of ['keydown', 'keyup']) window.addEventListener(ev, e => {
    const K = Cards.on; if (!K) return; e.stopImmediatePropagation(); e.preventDefault(); if (ev === 'keydown' && !e.repeat && K.ready) K.frame.contentWindow.postMessage({ key: e.pad ? PAD[e.code] || e.code : e.code }, '*');
  }, true);
  for (const ev of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'mousemove', 'click', 'contextmenu', 'wheel']) window.addEventListener(ev, e => { if (Cards.on) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); } }, { capture: true, passive: false });
}

// ---------------------------------------------------------------- the run: a boss's card, and his seat at the fire
{
  const open0 = RunUI.open; RunUI.open = function (mode) { const r = open0.apply(this, arguments); if (mode === 'rest' && Cards.open()) Cards.warm(); Cards.reward(mode); return r; };
  const raw0 = RunUI.rawRows; RunUI.rawRows = function () {
    const L = raw0.call(this); if (this.mode !== 'rest' || this.noHub || !L.length || !Cards.open() || Cards.sat()) return L; const i = L.findIndex(r => r.label === 'Go home');
    L.splice(i < 0 ? L.length : i, 0, { label: 'Cards', sub: 'Play the Dealer for gold', act: () => Cards.start('fire', r => {
      RunUI.sel = 0; RunUI.n = (RunUI.n || 0) + 1; if (r.failed) RunUI.no('The card game did not load. Try again in a moment'); else if (r.gold) { RunUI.msg = { text: `Won ${r.gold} gold from the Dealer`, t0: App.wall }; Sfx.play('coin', 0.2); }
    }) }); return L;
  };
  const sec0 = hubSec; hubSec = function (mode, r) { return r.label === 'Cards' ? 'cards' : sec0(mode, r); };
  HUB_NAMES.cards = 'Cards';
  // two of his cards behind, face down, and one in front with a red mark: the same as his sign on the map
  HUB_ICONS.cards = P => {
    const back = (x0, y0, x1, y1) => { P.line(x0, y0, x1, y1, '#174a30', 10); P.line(x0, y0, x1, y1, '#2a7048', 8); P.line(x0, y0 + 1, x1, y1 - 1, '#5aa47a', 1); };
    back(9, 22, 7, 9); back(14, 21, 15, 7); P.line(21, 24, 23, 10, '#b4ac98', 11); P.line(21, 24, 23, 10, '#f4eedc', 9); P.tri(22, 12, 18.4, 17, 25.6, 17, '#cc4848'); P.tri(18.4, 17, 25.6, 17, 22, 22, '#a02430'); P.rect(19, 9, 1, 2, '#a02430'); P.rect(24, 24, 1, 2, '#a02430');
  };
  const tw0 = RunUI.tileWords; RunUI.tileWords = function (T) { return T.id !== 'cards' ? tw0.call(this, T) : [{ text: 'Play Three Pots with the Dealer for gold. Free, once per campfire' }, { text: 'Does not replace resting or training', col: HY.dim }]; };
}

// ---------------------------------------------------------------- the town
{
  const open0 = Town.open; Town.open = function (mode) {
    Cards.place(); if (mode !== 'cards') return open0.apply(this, arguments); if (!Cards.open() || Cards.on) return;
    if (this.mode !== 'street') open0.call(this, 'street'); Street.put('cards'); Cards.start('town', r => { if (r.failed) Town.no('The card game did not load. Try again in a moment'); });
  };
  // (his chair is outside: no door is painted open, so the street isn't painted again for it)
  Street.doors = function () { return STREET_PLACES.filter(P => P.id !== 'cards').map(P => (P.open ? 1 : 0)).join(''); };
  // told once, the first time home after he has been beaten
  const home0 = Town.home; Town.home = function () {
    const r = home0.apply(this, arguments); if (!Cards.open() || Bank.told.cardsTown) return r;
    Bank.told.cardsTown = true; Bank.save(); const N = { open: 'cards', text: 'The Dealer has a table in town now, by the Forge' };
    if (this.mode === 'home') this.news.news.unshift(N); else { this.news = { lines: [], news: [N] }; this.open('home'); Sfx.play('flare', 0.25); } return r;
  };
}

// ---------------------------------------------------------------- him: at his table, playing the empty stool, as he was found on the road (js/scene-table.js)
const CardsTable = Object.create(Table, Object.getOwnPropertyDescriptors({
  T: new Proxy({}, { get: () => Infinity }), L0: 0, LINES: [], S: [], E: [], C: [], go: null, kinds: ['dealer'], P: {}, seats: {}, score: { stacks: 0, notches: 0 },
  // the whole of it, drawn in the scene's own numbers (TBP) and moved to where he is. lit: how light it is there, for his table. draw(sprite, x, y) puts him down in that place's own light
  put(x, y, t, lit, draw) {
    t %= TB_LOOP * 6; this.score = tableScore(); this.P.dealer = this.place('dealer', t); const st = this.sprite('dealer', t), dx = Math.round(x - TBP.table[0]), dy = Math.round(y - TBP.table[1]);
    const c = this.c = this.c || document.createElement('canvas'), W = 84, H = 56, ox = TBP.table[0] - 42, oy = TBP.table[1] - 48; if (c.width !== W) { c.width = W; c.height = H; } const q = c.getContext('2d');
    const layer = f => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false; q.setTransform(1, 0, 0, 1, -ox, -oy); f(q); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = lit.a; q.globalCompositeOperation = 'source-atop'; q.fillStyle = lit.col; q.fillRect(0, 0, W, H); Lens.chunky(p => p.drawImage(c, ox + dx, oy + dy + (lit.dy || 0))); };
    layer(p => { this.drawStool(p, TBP.seat[0], TBP.seat[1] + 1); this.drawStool(p, TBP.him[0], TBP.him[1] + 1); }); if (st && st.w) draw(st, TBP.him[0] + dx, TBP.him[1] + dy); layer(p => this.drawTable(p, t));
  },
  lamp(x, y) { return { x: x, y: y - DL_TH - 9 }; },          // (his lantern, for its light)
}));
{
  // in town: outside the empty house. He is walked round like the others who stand on the street
  const X = 1111, D = () => streetF(X) + STREET_DEPTH.back + 3, block0 = Keepers.block, draw0 = Keepers.draw, glow0 = Keepers.glow;
  Keepers.block = function (W) { block0.apply(this, arguments); if (!Cards.open()) return; const ex = (W.x - X - 6) / 25, ed = (W.d - D()) / 6, e = Math.hypot(ex, ed); if (e < 1) { if (Math.abs(ex) < 0.75 || e < 0.01) W.d = D() + 6 * Math.sqrt(Math.max(0, 1 - ex * ex)); else { W.x = X + 6 + ex / e * 25; W.d = D() + ed / e * 6; } } };
  Keepers.draw = function (g, cam, t, behind) {
    const d = D(), him = Cards.open() && (d < Walker.d) === behind && X - cam > -60 && X - cam < AW + 60; if (!him) return draw0.apply(this, arguments);
    const L = Street.litAt(X, cam), rim = { shade: L.shade * 0.8, rimL: Math.min(0.42, L.rimL + 0.12), rimR: Math.min(0.42, L.rimR) };
    CardsTable.put(X - cam, STREET.Y + d - streetG(X), t, { a: clamp(L.shade * 0.62, 0, 0.5), col: '#1a1230', dy: STREET.DY }, (st, x, y) => { sprShadow(g, st, x, y, L.sx, L.sy, L.sh); sprDraw(g, st, x, y, rim); });
    return draw0.apply(this, arguments);
  };
  Keepers.glow = function (g, cam, blob) { glow0.apply(this, arguments); if (!Cards.open()) return; const L = CardsTable.lamp(X - cam, STREET.Y + D() - streetG(X)), f = 0.9 + 0.1 * Math.sin(App.wall * 7.1) * Math.sin(App.wall * 3.3); blob(L.x, L.y, 40, [255, 170, 80], 0.3 * f); blob(L.x, L.y, 10, [255, 216, 150], 0.34 * f); };
}
{
  // at the campfire: in front on the right, clear of the run's panel and of the tiles, where the firelight still reaches
  const AT = { x: 375, y: 271 }, ren0 = Camp.render; Camp.render = function (g, t) {
    ren0.apply(this, arguments); if (!Cards.open()) return; const I = this.flick(t) * (1 - 0.38 * (this.low || 0));
    CardsTable.put(AT.x, AT.y, t, { a: 0.42 - 0.08 * I, col: '#141430' }, (st, x, y) => { sprShadow(g, st, x, y, 0.95, 0.16, 0.45); campSprite(g, st, x, y, I); });
    const L = CardsTable.lamp(AT.x, AT.y); g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; for (const [r, col, a] of [[34, [255, 170, 80], 0.24], [9, [255, 216, 150], 0.32]]) { g.globalAlpha = a * (0.92 + 0.08 * Math.sin(t * 7.1) * Math.sin(t * 3.3)); g.drawImage(Light.grad(col), L.x - r, L.y - r, r * 2, r * 2); } g.restore();
  };
}
