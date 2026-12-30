// The Dealer's rules, played out (plan 56): node tools/dealercheck.js [fights=60]   (LV=5 the party's level)
// Every Showdown comes once everyone has had a turn, goes to whoever has the most chips, throws the card that was on the table, and pays the
// right side the right amount; Brace folds; the turn strip says when it comes; and no fight gets stuck.
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), line = src.split('\n').find(l => l.startsWith('for (const f of ['));
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
eval(line.slice(line.indexOf('for (')));          // (the same scripts area2bal.js loads)
ctx.N = +process.argv[2] || 60; ctx.LV = +(process.env.LV || 5); ctx.TWEAK = process.env.TWEAK || '';
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp; for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } return { kind, hp, hpMax: hp, stats: st }; };
const bad = {}, no = (k, s) => { const B = bad[k] = bad[k] || { n: 0, ex: [] }; B.n++; if (B.ex.length < 3) B.ex.push(s); };
// Even when his next regular turn is due, a finished hand goes first.
{
  const F = makeFight({ name: 'Tie', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'dealer', x: 452, y: FIGHT_Y }] }, { seed: 26, windows: 'normal' });
  F.phase = 'gap';
  for (const u of F.units) { F.dlDone.add(u.id); u.next = F.now + (u.kind === 'dealer' ? 0 : 1); }
  if (!F.forecast(2)[0].dlStrip) no('Showdown first on a tie', F.now);
}
let strip = [0, 0], during = [0, 0], mid = null;
for (const [label, comp] of [['Ash alone', []], ['with Sophie', ['mage']], ['three', ['mage', 'duelist']]]) for (const skill of [0.4, 0.6, 0.8]) {
  const T = { show: 0, back: 0, tie: 0, house: 0, fold: 0, two: 0, hid: 0, full: 0, won: 0, stuck: 0, t: 0, pot: 0, big: 0, moves: {} };
  for (let s = 1; s <= N; s++) {
    const def = { name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: [{ kind: 'dealer', x: 452, y: FIGHT_Y }] };
    const F = makeFight(comp.length ? withParty(def, comp.map(at)) : def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill, auto: true }), u = F.units.find(q => q.kind === 'dealer');
    let card = dlCards(F).join(','), part = null, seen = new Set(), pot = 0, hp = 0, says = null;
    while (!F.over && F.t < 1500) {
      // (now and then somebody folds)
      if (F.phase === 'menu' && !F.act && (F.stats.turns * 7 + s) % 11 === 0) { const w = F.turn, was = F.dlPot, c = dlSeatOf(F, w); F.choose({ cmd: 'brace' }); if (F.dlPot !== was - c) no('folding takes their chips out', s); if (!F.dlFold.has(w.id)) no('folded', s); }
      if (F.phase === 'gap' && says == null) { const f = F.forecast(3); says = !!(f[0] && f[0].dlStrip); }
      if (F.act && F.act.actor.side === 'hero' && F.phase !== 'menu') { const f = F.forecast(3), q = f[0] === F.act.actor ? f[1] : f[0]; mid = [F.act, !!(q && q.dlStrip), u.down]; }
      const hp0 = u.hp; botStep(B); F.step();
      for (const e of F.events) {
        if (e.type === 'act') {
          const a = e.act; T.moves[a.id] = (T.moves[a.id] || 0) + 1;
          if (a.id === 'dlShow' || a.id === 'dlFolded') { for (const q of F.units) if (!q.down && !seen.has(q.id)) no('everyone had a turn first', label + ' seed ' + s + ' ' + q.kind); seen = new Set(); if (a.id === 'dlFolded') T.fold++; }
          if (mid && mid[0] !== a) { if (!u.down && !u.broken && !u.skip) during[mid[1] === (a.id === 'dlShow' || a.id === 'dlFolded') ? 0 : 1]++; mid = null; }
          if (a.actor.kind === 'dealer' && says != null) strip[says === (a.id === 'dlShow' || a.id === 'dlFolded') ? 0 : 1]++;
          if (a.id === 'dlHouse') { T.full++; if (a.blows.length !== 2 * F.living('hero').length + 1) no('Full House: two each and the roof', s + ' ' + a.blows.length); a.blows.forEach((b, i) => { if (i && b.L - a.blows[i - 1].L < 0.5) no('Full House: half a second between them', s); }); if (a.actor.hp > a.actor.hpMax / 2) no('Full House from half health', s); }
          if (a.id === 'dlShow') {
            T.show++; if (a.blows.length > 1) { T.two++; if (a.blows[1].L - a.blows[0].L < 0.6) no('the two cards land apart', s); } if (a.dlHid) T.hid++; pot = F.dlPot; T.pot += pot; T.big = Math.max(T.big, pot); if (a.dlSuits.join(',') !== card) no('the card on the table is the card thrown', s);
            if (F.dlFold.has(a.target.id)) no('never at somebody who folded', s); for (const h of F.living('hero')) if (!F.dlFold.has(h.id) && dlSeatOf(F, h) > dlSeatOf(F, a.target)) no('goes to the most chips', s);
          }
          says = null;
        }
        if (e.type === 'turn' || e.type === 'lost') says = null;
        if (e.type === 'actEnd' && !e.act.free) seen.add(e.act.actor.id); if (e.type === 'lost') seen.add(e.unit.id);
        if (e.type === 'dlLaid') card = e.suit;
        if (e.type === 'dlPaid') {
          T[e.how]++; const A = F.act || F.lastAct, b = A.blows[e.i], want = e.i ? Math.floor(A.dlN / 2) : Math.ceil(A.dlN / A.dlSuits.length);
          if (e.n !== want) no('each card carries its share', s + ' ' + e.n + ' ' + want); if (e.how === 'back' && !u.broken && u.hp !== Math.max(0, hp0 - e.n)) no('clean: he takes the whole share', s + ': ' + hp0 + ' - ' + e.n + ' = ' + u.hp);
          if (e.how !== 'tie') pot -= e.n; if (F.dlPot !== pot) no('what is left is what was tied', s); if (e.how === 'tie' && b.dmg) no('a tie costs nothing and the pot stays', s + ' ' + b.dmg); if (e.how === 'house' && b.dmg > Math.round(e.unit.hpMax * DL_CAP / A.dlSuits.length)) no('never over 70% of their health', s);
        }
      }
      if (F.dlPot < 0) no('the pot is never below nothing', s); F.events.length = 0;
    }
    if (!F.over) T.stuck++; if (F.over === 'won') T.won++; T.t += F.t;
  }
  if (T.stuck) no('stuck', label);
  console.log(label.padEnd(12), skill * 100 + '%', 'won', T.won + '/' + N, Math.round(T.t / N) + ' s', 'showdowns', (T.show / N).toFixed(1), 'back/tie/house', [T.back, T.tie, T.house].join('/'), 'folded', T.fold, 'two', T.two, 'hidden', T.hid, 'full house', T.full, 'pot', Math.round(T.pot / Math.max(1, T.show)), 'biggest', T.big, Object.keys(T.moves).filter(k => /^dl/.test(k)).map(k => k.slice(2) + ' ' + T.moves[k]).join(' '));
}
console.log('and while a fighter is still attacking: ' + during[0] + ' of ' + (during[0] + during[1]));
console.log('turn strip right about what he does next: ' + strip[0] + ' of ' + (strip[0] + strip[1]));
for (const k in bad) console.log('WRONG: ' + k + ' (' + bad[k].n + ') ' + bad[k].ex.join(' | ')); console.log(Object.keys(bad).length ? 'WRONG' : 'all right'); process.exitCode = Object.keys(bad).length ? 1 : 0;
`, ctx);
