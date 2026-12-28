'use strict';
// THE WEATHER HOUSE, on the road (docs/plan/76-area-5.md section 8, docs/plan/77-area-5-enemies.md section 6.1; 2026-12-24). An optional boss of area 5's first act: Fair and Foul.
// A wooden toy the size of a shed, floating on a barrel. He comes out when it's fine, she comes out when it's wet, and they're on the same beam, so they've never seen each other.
//   HIT THE BEAM          the fight, on the deck, with the house alongside.
//   BUY THEM A BLUE CUP   gold, and everybody gets a cup of tea.
//   LEAVE THEM TO IT      free.
// Bank.story.fairfoul = { how, won, lost, cup, left }. The fight: js/foes/fairfoul*.js. The house itself is drawn by ffHouse(q, x, y, o) there.
//
// The first part of this file is what all four of area 5's optional meetings are played on (js/modelshop.js, js/cellar.js, js/rooftops.js): one of its story scenes with a choice at the end.

// ================================================================ a road scene on area 5's stage
//   say(h, one, s)        its lines, up to the choice: a list from a5Say
//   CHOICES(s)            [{ label, sub, go }]
//   more(go, h, one, s)   the lines after the choice (may be empty)
//   Everything else is as in js/area5-story.js: AT, ways(), acts(), shots(), sea(), over(). A line that hasn't been said yet is at Infinity, and drops out of them by itself.
const A5_ROAD = {}, a5Say = f => { const L = []; f((id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); }); return L; };
const a5RoadBase = typeof A5S !== 'undefined' && A5S.Base ? Object.assign(Object.create(A5S.Base), {
  NAMES: castTags(Object.assign({}, A5S.NAMES, { fair: 'FAIR', foul: 'FOUL', modeller: 'THE MODEL MAKER', lodger: 'THE LODGER' })),
  RIGHT: Object.assign({}, A5S.Base.RIGHT, { fair: true, foul: true, modeller: true, lodger: true }), SONG: 'event', CPAN: null,
  song() { return this.SONG; },
  start(s, then) { if (typeof FieldWork !== 'undefined' && FieldWork.ahead && typeof ffrWarmList === 'function') FieldWork.ahead(ffrWarmList()); this.sel = 0; this.go = null; this.n0 = 0; this.goAt = null; this.WAIT = Object.assign({}, this.WAITS); A5S.Base.start.call(this, s, null, () => { const go = this.gone; this.gone = null; if (then) then(go); }); this.ROWS = this.CHOICES(s || {}); },
  fill(L) { const b = typeof Boat !== 'undefined' ? Boat.name() : 'Cabbage'; return L.map(l => (l.text.includes('{boat}') ? Object.assign({}, l, { text: l.text.replace(/\{boat\}/g, b) }) : l)); },
  one(...k) { return k.find(q => this.here(q)); },
  script(s) { return this.fill(this.say(k => this.here(k), (...k) => this.one(...k), s)); },
  // The last spoken line moves when a choice appends dialogue. Keep the
  // camera on the decision frame until the new branch actually starts.
  choiceAt() { return this.E[this.n0 - 1] + 0.3; },
  plan() { if (!this.go) this.n0 = this.LINES.length; A5S.Base.plan.call(this); this.T.choice = this.choiceAt(); if (!this.go) this.out = this.len = Infinity; },
  tick() { A5S.Base.tick.call(this); if (this.phase && !this.go && this.phase !== 'choose' && this.tc >= this.T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } },
  // the choice taken: its lines on the end of the ones already said, timed from now
  branch(go) {
    // Replanning can change even the shot immediately before the choice.
    // Keep the view that was actually on screen when the player answered.
    this.menuView = this.camera(this.tc);
    const n = this.LINES.length, L = this.cast(this.fill(this.more ? this.more(go, k => this.here(k), (...k) => this.one(...k), this.s) : [])); this.go = this.gone = go; this.goAt = this.tc; this.phase = 'play';
    if (L.length) { this.WAIT[L[0].id] = this.tc - this.E[n - 1] - 0.3 + (this.AFTER || 0.35); this.LINES = this.LINES.concat(L); this.plan(); } else { this.plan(); this.out = this.tc + 0.15; this.len = this.out + 1.2; }
  },
  camera(t) {
    const c = A5S.Base.camera.call(this, t);
    if (this.goAt == null || !this.menuView || t >= this.goAt + 1.5) return c;
    const a = this.menuView, u = smooth((t - this.goAt) / 1.5);
    return { x: lerp(a.x, c.x, u), y: lerp(a.y, c.y, u), z: lerp(a.z, c.z, u) };
  },
  key(code) {
    if (this.phase === 'choose') { const n = this.ROWS.length, up = ['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(code), dn = ['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(code); if (up || dn) { this.sel = (this.sel + (up ? n - 1 : 1)) % n; Sfx.play('uiMove'); } else if (ACT_KEYS.has(code)) this.pick(this.sel); return true; }
    if (DODGE_KEYS.has(code)) { Sfx.play('uiBack'); this.tc = this.go ? Math.max(this.tc, this.out) : this.T.choice; return true; }
    if (!ACT_KEYS.has(code)) return true;
    if (!this.go) return this.readAhead(this.tc, this.T.choice);
    return A5S.Base.key.call(this, code);
  },
  // (three rows, low enough to leave their faces alone; the picture goes on behind them)
  rowsXY() { return this.ROWS.map((c, i) => ({ x: 96, y: 330 - (this.ROWS.length - i) * 40, w: 448, h: 35 })); },
  drawChoice() {
    const g = UI.g, k = uiEase(App.wall - this.chooseT, 0.3); this.rowsXY().forEach((r, i) => { const c = this.ROWS[i], on = i === this.sel, dx = Math.round((1 - uiEase(App.wall - this.chooseT - i * 0.07, 0.25)) * 80), sub = typeof RE !== 'undefined' && c.sub ? RE.costText(c.sub, this.s) : c.sub; g.save(); g.globalAlpha = k;
      if (on) r2Blade(g, r.x + dx - 2, r.y - 1, r.w + 4, r.h + 2, App.wall - this.chooseT, { lean: 10, tip: 10 }); else r2Slab(g, r.x + dx, r.y, r.w, r.h, { lean: 10 }); uiText(c.label, r.x + dx + 22, r.y + (sub ? 14 : 21), { color: on ? HOT[0] : CREAM, font: 'M' }); if (sub) uiText(sub, r.x + dx + 22, r.y + 27, { color: on ? HY.gold : HY.dim }); g.restore(); });
  },
  drawUI(t) { A5S.Base.drawUI.call(this, t); if (this.phase === 'choose') this.drawChoice(); },
  rowAt(x, y) { return this.rowsXY().findIndex(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h); },
  hover(x, y) { if (this.phase !== 'choose') return; const i = this.rowAt(x, y); if (i >= 0 && i !== this.sel) { this.sel = i; Sfx.play('uiMove'); } },
  click(x, y, b) { if (this.phase === 'choose') { const i = this.rowAt(x, y); if (i >= 0) { this.sel = i; this.pick(i); } return; } this.key(b === 2 ? 'ShiftLeft' : 'Space'); },
  pick(i) { if (App.wall - this.chooseT < 0.35) return; const c = this.ROWS[i]; if (c.need && !c.need(this.s)) { RunUI.no(c.needSay || 'Not enough gold'); return; } Sfx.play('ui'); this.branch(c.go); },
  end() { uiWipeStart(); A5S.Base.end.call(this); },
}) : null;
const a5Road = (id, o) => { if (a5RoadBase) { if (o.shots) { const sh = o.shots; o.shots = function () { return sh.call(this).map(([t, x, y, z]) => [t, x, Math.min(y + (o.LOW || 0) * clamp((z - 1.05) * 4, 0, 1), 360 - 180 / z), z]); }; } A5_ROAD[id] = Object.defineProperties(Object.create(a5RoadBase), Object.getOwnPropertyDescriptors(Object.assign({ ID: id }, o))); ROAD_SCENES[id] = () => A5_ROAD[id]; } };
// what is remembered of each of them, how often they've been beaten, and the talk after a fight kept in their own place
const a5Past = id => (typeof Bank !== 'undefined' && Bank.story && Bank.story[id]) || {};
const a5Keep = (id, how) => { const P = a5Past(id); Bank.story[id] = Object.assign({}, P, { how, [how]: (P[how] || 0) + 1 }); Bank.save(); };
// what beating one of them gives: their things first, a Heartstone each time, and one of their three boons (js/a5-secretgifts.js)
const a5Spoils = (s, id, title, L) => { const got = { heartstone: a5Past(id).won ? 2 : 1 }, new1 = L.find(g => !Run.have()[g]); if (new1) got['relic_' + new1] = 1; s.a5Got = { h: got.heartstone, g: new1 || null }; Run.stow(got, 0); a5Keep(id, 'won'); const R = RunUI.reward, B = typeof A5_SECRET_BOONS !== 'undefined' ? (A5_SECRET_BOONS[id] || []).filter(b => !Run.owns(b)) : []; if (R) { R.title = title; R.drops = (R.drops || []).concat(itemList(got)); if (B.length) R.boons = B; } };
const a5GainText = (s, one) => { const G = s.a5Got || { h: 1 }; return (G.g ? GEAR[G.g].name + '  ·  ' : '') + '+' + G.h + ' Heartstone' + (G.h > 1 ? 's' : '') + '  ·  one of ' + one; };
const A5_AFTER_AT = {};          // event: the field its last talk is held in
if (typeof Stage !== 'undefined' && Stage.use) { const us0 = Stage.use; Stage.use = function (id) { const at = typeof RoadEv !== 'undefined' && RoadEv.E && RoadEv.phase !== 'scene' && typeof App !== 'undefined' && App.screen === 'run' && RunUI.mode === 'event' && A5_AFTER_AT[RoadEv.id]; return us0.call(this, at && FIELDS[at] ? at : id); }; }
const A5_HARD = 'A hard fight. You keep going whether you win or lose';

// ================================================================ THE WEATHER HOUSE
const WHS_ACT = 13, WHS_CUP = 60, WHS_AT = [506, 178];
const whsPast = () => a5Past('fairfoul');
a5Road('fairfoul', {
  FIELD: 'opensea', OTHERS: ['sister', 'fair', 'foul'], FROM: 'stand', FIRST: 2.6, FOCUS: 360, Z: 1.5, LOW: 14, SONG: 'road-sea', WAITS: { in: 0.7, back: 0.8, cup3: 0.7 },
  AT: { hero: [318, 288], sister: [352, 270], mage: [258, 304], duelist: [226, 262], archer: [196, 284], healer: [162, 300], fair: [WHS_AT[0] - 74, WHS_AT[1]], foul: [WHS_AT[0] + 74, WHS_AT[1]] },
  // ---- which way the beam is: 1 he's out, -1 she's out. It goes over with a clack
  mode(s) { const P = whsPast(); return P.won ? 'roof' : P.lost ? 'again' : P.how ? 'met' : 'first'; },
  turns() { const L = [[-9, this.M === 'again' ? -1 : 1]], add = (id, v, d = -0.75) => { const t = this.sAt(id, d); if (isFinite(t)) L.push([t, v]); }; if (this.M === 'first') { add('in', -1); add('back', 1); } add('cup2', -1); return L; },
  beam(t) { const L = this.TN = this.TN && this.TNn === this.LINES.length ? this.TN : (this.TNn = this.LINES.length, this.turns()); let v = L[0][1]; for (const [a, to] of L) { if (t < a) break; const u = t - a; v = u < 0.34 ? lerp(-to, to, smooth(u / 0.34)) : to * (1 + 0.16 * Math.exp(-(u - 0.34) * 6) * Math.sin((u - 0.34) * 26)); } return v; },
  place(k, t) {
    const C = this.where(k, t); if (k !== 'fair' && k !== 'foul') return C; const bob = 2 * Math.sin(t * 0.9), [hx, hy] = WHS_AT, far = 190 * (1 - smooth(clamp(t / 2.4, 0, 1))) + (this.go === 'leave' ? 260 * Math.pow(clamp((t - this.eAt(this.LINES[this.LINES.length - 1].id, -1.2)) / 2.6, 0, 1), 2) : 0);
    if (this.M === 'roof') { C.x = hx + (k === 'fair' ? -18 : 18) + far; C.y = hy - 62 + bob; C.dir = k === 'fair' ? 1 : -1; return C; }
    const b = this.beam(t) * (k === 'fair' ? 1 : -1), u = clamp((b + 1) / 2, 0, 1.08), s = k === 'fair' ? -1 : 1; C.x = hx + s * (26 + 48 * u) + far; C.y = hy + bob + 1.4 * Math.max(0, u - 1) * 10; C.a = smooth(clamp(u * 2.4 - 0.3, 0, 1)); C.dir = -1; return C;
  },
  start(s, then) { this.M = this.mode(s); this.TN = null; a5RoadBase.start.call(this, s, then); },
  say(h, one) {
    const t = one('mage', 'healer', 'archer', 'duelist') || 'sister', q = one('archer', 'duelist', 'healer', 'mage') || 'sister';
    if (this.M === 'roof') return a5Say(add => {
      add('hi', 'fair', 'x', 'Hello! Look, she\'s out! We\'re both out!');
      add('hums', 'foul', 'x', 'He hums. Did you know that? The entire time.');
      add('how', 'sister', 'x', 'Is it nice?');
      add('dots', 'foul', 'x', '...', { pre: 0.5 });
      add('fine', 'foul', 'x', 'It\'s fine.');
      add('fine2', 'fair', 'x', 'She says it\'s fine!');
      add('ex', 'foul', 'x', 'I could do with the exercise, mind you. If any of you are still any good at it.');
    });
    if (this.M === 'again') return a5Say(add => {
      add('you', 'foul', 'x', 'Oh, it\'s you. The beam\'s fine, if you were wondering. There\'s a dent.');
      add('sor', 'hero', 'embarrassed', 'Sorry.');
      add('tie', 'foul', 'x', 'He\'s been standing behind that door in his good tie since you left.', { pre: 0.3 });
      add('did', t, 'surprised', 'You\'ve seen him in it?');
      add('door', 'foul', 'x', 'No. He told me through the door. It\'s got ducks on it.');
      add('hard', 'foul', 'x', 'So this time, hit it harder.', { pre: 0.4 });
    });
    if (this.M === 'met') return a5Say(add => {
      add('hel', 'fair', 'x', 'Hello again! Isn\'t it glorious!');
      add('any', 'hero', 'neutral', 'Have you seen her yet?');
      add('no', 'fair', 'x', 'Not yet! She left me a note, though. It says "Wipe your feet."');
      add('two', q, 'neutral', 'We could still hit that beam.');
      add('tie2', 'fair', 'x', 'I did put the tie on. Just in case.', { pre: 0.5 });
    });
    return a5Say(add => {
      add('man', t, 'surprised', 'There\'s a man out there. He\'s standing outside a really little house.');
      add('mor', 'fair', 'x', 'Good morning! Isn\'t it glorious!');
      add('nit', 'hero', 'neutral', 'It\'s the middle of the night.');
      add('glo', 'fair', 'x', 'It\'s a glorious one! You\'ll be seeing my wife, I expect. Would you tell her I\'ve found the blue cup?', { friends: { mage: 'look' }, cueWord: "glorious" });
      add('cant', 'sister', 'x', "Why don't you tell her? My brother always gets my messages wrong.");
      add('beam', 'fair', 'x', 'Oh, I\'ve never seen her. We\'re on the same beam. Whenever she comes out, I go...', { friends: { hero: 'tilt' } });
      add('in', 'foul', 'x', 'In. He goes in. What did he want?');
      add('cup', 'hero', 'surprised', "He found the blue cup. That was it, right?");
      add('hasnt', 'foul', 'x', 'He hasn\'t.', { friends: { mage: 'look' }, pre: 0.5 });
      add('boot', 'foul', 'x', 'I broke the blue cup. I\'ve been walking round on the bits of it since spring so he wouldn\'t find them.', { friends: { hero: 'duck' }, cueWord: "cup" });
      add('what', t, 'worried', 'What do you want us to tell him?');
      add('love', 'foul', 'x', '...Tell him that\'s lovely.', { friends: { mage: 'bow' }, cueWord: "Tell", pre: 0.4 });
      add('back', 'fair', 'x', 'Well? Was she there? What did she say?');
      add('lov', 'hero', 'half', 'She said that\'s lovely.');
      add('lov2', 'fair', 'x', 'Lovely?', { pre: 0.3 });
      add('fin', 'fair', 'x', 'I\'ve only ever had "fine" before. I had a "very fine" once, but I think that was about the rain.');
      add('hit', q, 'neutral', 'It\'s only a bit of wood. Couldn\'t somebody hit it?');
      add('hit2', 'fair', 'x', 'Hit it.', { friends: { archer: 'recoil' }, pre: 0.7 });
      add('tie', 'fair', 'x', 'I\'d want to put my good tie on.', { pre: 0.3 });
    });
  },
  CHOICES(s) { const w = this.M === 'roof'; return [{ label: w ? 'Give them some exercise' : 'Hit the beam', sub: A5_HARD, go: 'fight' }, w ? { label: 'Stay for tea', sub: 'Everyone heals 20% HP', go: 'tea' } : { label: 'Buy them a blue cup', sub: `-${WHS_CUP} gold. They make tea in it: everyone heals 35% HP`, go: 'cup', need: q => q.gold >= WHS_CUP }, { label: 'Leave them to it', sub: 'Nothing gained, nothing lost', go: 'leave' }]; },
  more(go, h, one) {
    const t = one('mage', 'healer', 'archer', 'duelist') || 'sister';
    if (this.M === 'roof') return a5Say(add => { if (go === 'fight') add('g1', 'fair', 'x', 'Mind the roof, everyone! It\'s only been on since Tuesday!'); else if (go === 'tea') { add('t1', 'foul', 'x', 'There\'s one cup between seven of you. Don\'t look at me like that, it\'s a big cup.'); } else add('l1', 'fair', 'x', 'Goodbye! Goodbye! Oh, she\'s waving. Look at that.'); });
    if (go === 'fight') return a5Say(add => { add('f1', 'hero', 'determined', 'Hold on to something!', { friends: { mage: 'look' } }); add('f2', this.M === 'again' ? 'foul' : 'fair', 'x', this.M === 'again' ? 'I\'m a wooden woman on a stick. What do you think I\'m doing?' : 'Is it going to be now? I haven\'t combed my hair!'); });
    if (go === 'cup') return this.M === 'again' ? a5Say(add => { add('c1', 'foul', 'x', 'That\'s not blue. That\'s green.'); add('c2', t, 'worried', 'The man said it was blue.'); add('c3', 'foul', 'x', 'Well, he won\'t know. He\'s only ever seen it in there with the lamp out.', { pre: 0.4 }); })
      : a5Say(add => { add('cup1', 'fair', 'x', 'That\'s it! That\'s the very one! Where did you find it?'); add('cup2', 'foul', 'x', '...That isn\'t the one.', { pre: 1.1 }); add('cup3', 'foul', 'x', 'Don\'t tell him. Come here, I\'ll put the kettle on.', { friends: { hero: 'lean' } }); });
    return a5Say(add => { if (this.M === 'again') add('l2', 'foul', 'x', 'Suit yourselves. I\'ll tell him you had a cold.'); else { add('l3', 'fair', 'x', 'Do come back when it\'s raining! I\'m told she\'s much better company!'); } });
  },
  face(k, t) { return k === 'fair' || k === 'foul' ? null : 1; },
  // (up on the roof they sit: js/foes/fairfoul.js has the pose, with their legs over the edge)
  acts() { return this.M === 'roof' ? { fair: [[0, 'roof', 0]], foul: [[0, 'roof', 0]] } : {}; },
  // (2026-12-24, with the real house and the two of them in it: they're as tall as it is, so the top of every shot stays over his hat, or over their heads on the roof)
  shots() { if (this.M === 'roof') return [[0, 320, 180, 1.0], [2.2, 420, 104, 1.35], [this.sAt('how', -0.3), 446, 92, 1.56], [this.sAt('ex', -0.3), 420, 104, 1.35], [this.choiceAt(), 400, 136, 1.2]]; const a = this.sAt('in', -1.3), b = this.sAt('back', -1.2), l = this.li('man') >= 0 ? this.sAt('mor', -0.4) : 2.65; return [[0, 320, 180, 1.0], [2.2, 390, 172, 1.2], [l, 440, 134, 1.5], [a, 466, 130, 1.55], [this.sAt('cup', -0.4), 450, 146, 1.4], [this.sAt('boot', -0.3), 486, 124, 1.62], [b, 450, 130, 1.55], [this.sAt('lov2', -0.3), 446, 116, 1.76], [this.sAt('hit', -0.5), 410, 146, 1.4], [this.choiceAt(), 400, 160, 1.25]]; },
  wet(t) { if (this.M === 'roof') return 0.45; return clamp(0.5 - 0.62 * this.beam(t), 0, 1); },
  sea(q, t) { const w = this.wet(t); A5V.sky(q, t, { calm: w < 0.5, pan: t * 0.4 + 420 }); if (w > 0.02) { q.globalAlpha = 0.5 * w; q.fillStyle = '#080c18'; q.fillRect(-40, -60, AW + 80, 280); q.globalAlpha = 1; } this.house(q, t); return true; },
  house(q, t) { const C = this.place('fair', t), dx = C.x - (this.M === 'roof' ? WHS_AT[0] - 18 : WHS_AT[0] - (26 + 48 * clamp((this.beam(t) + 1) / 2, 0, 1.08))); if (typeof ffHouse === 'function') ffHouse(q, WHS_AT[0] + dx, WHS_AT[1] + 2 * Math.sin(t * 0.9), { dial: this.M === 'roof' ? 0 : this.beam(t), broken: this.M === 'roof', t }); },
  over(q, t) {
    // his weather and hers, over everybody
    const w = this.wet(t); if (w > 0.05) { q.fillStyle = '#a8c8e8'; for (let i = 0; i < 120 * w; i++) { const h = k => hash2(i, k, 6501), x = h(1) * 700 - 30 - ((t * 60) % 40), y = ((h(2) * 400 + t * (330 + 90 * h(3))) % 400) - 30; q.globalAlpha = (0.2 + 0.4 * h(4)) * Math.min(1, w * 1.4); q.fillRect(Math.round(x), Math.round(y), 1, 6 + Math.round(5 * h(5))); if (h(6) < 0.3 && y > 200) q.fillRect(Math.round(x) - 1, Math.round(y) + 9, 3, 1); } q.globalAlpha = 1; }
    if (w < 0.95) { const G = q.createLinearGradient(620, 0, 300, 300); G.addColorStop(0, `rgba(255,214,120,${0.3 * (1 - w)})`); G.addColorStop(1, 'rgba(255,214,120,0)'); q.save(); q.globalCompositeOperation = 'lighter'; q.fillStyle = G; q.fillRect(-20, -20, AW + 40, AH + 40); q.restore(); }
  },
  cuesOf() { const L = []; for (const [a] of this.turns().slice(1)) L.push(['tn' + a.toFixed(1), a + 0.06, 'a5Clack']); return L.filter(c => typeof SOUNDS === 'undefined' || SOUNDS[c[2]]); },
});
{
  const F = text => ({ name: 'FAIR', text }), W = text => ({ name: 'FOUL', text });
  const won = {
    fx: s => a5Spoils(s, 'fairfoul', 'FAIR AND FOUL DEFEATED', ['theBrolly', 'strawBoater']),
    get after() {
      const n = whsPast().won || 0, s = Run.s || {}, g = s.a5Got && s.a5Got.g, L = [];
      if (n < 2) L.push({ say: 'They sit on the roof of the house with their legs hanging over the edge. It\'s raining a bit, and the sun\'s out.' }, W('Is this what you look like, then?'), F('Is it all right?'), W('...You\'re very pink.'), { say: 'Nobody says anything for a while. He tries to put the umbrella up over both of them and gets it the wrong way round.' }, { name: 'HIS SISTER', text: 'Are you going to tell him about the cup?' }, F('What about the cup?'), W('Nothing. It\'s lovely.'));
      else L.push(W('You\'ve got better at that.'), { who: 'duelist', mood: 'smirk', text: 'Thank you.' }, W('I meant him. He nearly sat on that chair.'));
      if (g === 'theBrolly') L.push(W('Which of you\'s the one with the book? Here. I\'ve got a hat now.'), { say: 'She\'s wearing his.' }, { who: 'mage', mood: 'happy', text: 'It\'s got the sky in it!' }); else if (g === 'strawBoater') L.push(F('Take the hat! Go on! I\'ve got nine of them, and she won\'t let me wear two!'));
      return L;
    }, gain: s => a5GainText(s, 'their three boons'),
  };
  const lost = { fx: () => a5Keep('fairfoul', 'lost'), get after() { const n = whsPast().lost || 0; return n < 2 ? [F('Oh, bad luck! So close! I saw the end of her umbrella!'), { who: 'hero', mood: 'tired', text: 'We\'ll... come back.' }, F('Would you? I\'ll keep the tie on!')] : [W('The end of his nose. That\'s what I got this time.'), { who: 'healer', mood: 'tired', text: 'Was it nice?' }, W('It was pink.')]; }, gain: 'Nothing gained. Everyone is left badly hurt' };
  ROAD_EVENTS.fairfoul = {
    title: 'A VERY SMALL HOUSE', act: WHS_ACT, scene: 'fairfoul', talk: [], when: s => RE.all5(s) && gateFar(s) && ART.fair && makeRng((s.seed * 6733 + 31) >>> 0)() < 0.6,
    choices: [
      { label: 'Hit the beam', go: 'fight', fight: { name: 'Fair and Foul', kinds: ['fair', 'foul'], kind: 'elite', field: 'opensea', scale: { hp: 1.05, str: 1.38 } }, won, lost },
      { label: 'Buy them a blue cup', go: 'cup', fx: s => { RE.gold(s, -WHS_CUP); RE.all(s, 0.35); a5Keep('fairfoul', 'cup'); }, after: [], gain: `-${WHS_CUP} gold  ·  everyone heals 35% HP` },
      { label: 'Stay for tea', go: 'tea', fx: s => { RE.all(s, 0.2); }, after: [], gain: 'Everyone heals 20% HP' },
      { label: 'Leave them to it', go: 'leave', fx: () => { if (!whsPast().won) a5Keep('fairfoul', 'left'); }, after: [], gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[WHS_ACT] = DEST_EXTRA[WHS_ACT] || []).push('fairfoul');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.fairfoul = ['relic_theBrolly', 'relic_strawBoater', 'heartstone']; ROAD_BOSS.fairfoul = true; }
}
// ---------------------------------------------------------------- on the map, once they have been fought (js/secretbosses.js is already loaded: the entry goes straight in)
const a5Secret = (id, S, draw) => { if (typeof SECRET === 'undefined') return; SECRET[id] = S; if (typeof SEC_DRAW !== 'undefined') SEC_DRAW[id] = draw; if (typeof RUN_STOP !== 'undefined') RUN_STOP['sec_' + id] = { k: S.name, say: '', col: S.col, pic: id, tag: S.tag }; };
a5Secret('fairfoul', { kind: 'fair', acts: [WHS_ACT], row: 3, name: 'FAIR AND FOUL', tag: 'THE HOUSE', col: '#f4c04c', them: true, say: 'Fair and Foul have their own stop on the map from your next run on.' }, P => {
  // the little house: one door gold, one door blue
  P.line(10, 1, 1, 9, '#141828', 3); P.line(10, 1, 19, 9, '#141828', 3); P.box(3, 8, 14, 10, '#141828'); P.box(4, 8, 12, 9, '#7c5038'); for (let y = 3; y < 9; y++) P.box(10 - (y - 2), y, (y - 2) * 2, 1, '#7c5038'); P.line(10, 1, 1, 9, '#d85c50', 1.4); P.line(10, 1, 19, 9, '#4c80b8', 1.4); P.box(5, 10, 4, 7, '#ffd45a'); P.box(11, 10, 4, 7, '#2c5ca0'); P.disc(10, 6.4, 1.5, '#fff0c0'); P.px(12, 12, '#a8d8ff'); P.px(13, 14, '#a8d8ff'); P.box(0, 17, 20, 2, '#141828'); P.box(1, 17, 18, 1, '#c08850'); P.px(6, 12, '#ffffff');
});
