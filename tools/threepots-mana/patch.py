import sys
D=sys.argv[1]
def ed(f,L):
    p=D+'/'+f; t=open(p,encoding='utf-8',newline='').read()
    for a,b in L: assert t.count(a)==1,(f,a[:70],t.count(a)); t=t.replace(a,b)
    open(p,'w',encoding='utf-8',newline='').write(t)
ed('threepots.js',[
("  const RULES = { knacks: true","""  // MANA (test copy). start, up: what you have on your first turn and how much more each turn. turns: how many each. many: any number of cards a turn. save: what is left stays. move: what moving a Leaf costs
  const MANA = JSON.parse(process.env.MANA || 'null'), MC = {};
  const mcOf = c => { const id = DEFS[c.id].from || c.id; if (MC[id] == null) { const w = TP.costs && TP.costs.worth[id] != null ? TP.costs.worth[id] : DEFS[id].val; MC[id] = Math.max(MANA.min || 1, Math.min(MANA.max || 7, Math.round((w - (MANA.off || 0) - (DEFS[id].sig ? MANA.gift || 0 : 0)) * (MANA.k || 1)))); } return MC[id]; };
  const manaAt = n => MANA.start + MANA.up * (n - 1), manaLeft = (S, pl) => { let s = S.turn === pl ? S.mana[pl] : MANA.save ? S.mana[pl] : 0; for (let n = S.tn[pl] + 1; n <= MANA.turns; n++) s += manaAt(n); return s; };
  const manaOn = S => { S.mana = [0, 0]; S.tn = [0, 0]; S.pass = false; if (MANA) { S.tn[S.first] = 1; S.mana[S.first] = manaAt(1) + (MANA.late ? 0 : 0); } return S; };
  const RULES = { knacks: true"""),
("quiet: true });\n","quiet: true, mana: [S.mana[0], S.mana[1]], tn: [S.tn[0], S.tn[1]], pass: S.pass });\n"),
("    return { pots: potsFor(house), house,\n","    return manaOn({ pots: potsFor(house), house,\n"),
("ask: null, next: null, over: false, hits: [], last: 0 };\n  }\n  const isLeaf","ask: null, next: null, over: false, hits: [], last: 0 });\n  }\n  const isLeaf"),
("S.hands[pl].forEach((c, i) => { for (let p = 0; p < 3; p++) if (room(p))","S.hands[pl].forEach((c, i) => { if (MANA && mcOf(c) > S.mana[pl]) return; for (let p = 0; p < 3; p++) if (room(p))"),
("if (movesLeft(c, S) > 0 && !blocked(S, pl, p)) for (let to","if (movesLeft(c, S) > 0 && !(MANA && MANA.move > S.mana[pl]) && !blocked(S, pl, p)) for (let to"),
("const free = a.t === 'raise' || !!S.ask, said = make(S, pl, a) + after(S, pl, a);","if (MANA) { if (a.t === 'play') S.mana[pl] -= mcOf(S.hands[pl][a.i]); if (a.t === 'move') S.mana[pl] -= MANA.move; } const free = MANA ? true : a.t === 'raise' || !!S.ask; if (MANA && (a.t === 'stand' || (!MANA.many && a.t !== 'raise' && !S.ask))) S.pass = true; const said = make(S, pl, a) + after(S, pl, a); if (MANA && a.t === 'play' && S.next === pl && !S.ask) { S.next = null; S.mana[pl] += 2; }"),
("    S.stood[pl] = true; if (S.firstStand == null)","    if (MANA) return ''; S.stood[pl] = true; if (S.firstStand == null)"),
("  function advance(S) {\n    const notes = [];\n","""  function advance(S) {
    const notes = [];
    if (MANA) for (;;) {
      if (S.pots.every(P => !P.open)) S.stood = [true, true];
      if (S.stood[0] && S.stood[1]) { settle(S); return notes; }
      if (S.ask) { S.turn = 1 - S.ask.by; return notes; }
      if (S.next != null) { S.turn = S.next; S.next = null; }
      if (!S.pass && legal(S, S.turn).some(m => m.t === 'play' || m.t === 'move')) return notes;
      const w = S.turn; S.pass = false; if (S.stats) S.stats.end(S, w); for (const P of S.pots) if (P.locked[w]) P.locked[w]--; if (S.tn[w] >= MANA.turns) S.stood[w] = true; const nx = 1 - w; if (S.stood[nx]) continue; S.turn = nx; S.tn[nx]++; S.mana[nx] = manaAt(S.tn[nx]) + (MANA.save ? S.mana[nx] : 0);
    }
"""),
("    if (!S.stood[pl] && !S.stood[o]) s += S.hands[pl].reduce((t, c) => t + cardWorth(c), 0);","    if (MANA) { const part = (w, L, cost) => (L ? Math.min(1, manaLeft(S, w) / Math.max(1, cost)) : 0); if (!S.stood[pl]) s += S.hands[pl].reduce((t, c) => t + cardWorth(c), 0) * part(pl, S.hands[pl].length, S.hands[pl].reduce((t, c) => t + mcOf(c), 0)); if (!S.stood[o]) s -= S.hands[o].length * cardWorth({ v: 3.4 }) * part(o, S.hands[o].length, S.hands[o].length * 3.4); return s; }\n    if (!S.stood[pl] && !S.stood[o]) s += S.hands[pl].reduce((t, c) => t + cardWorth(c), 0);"),
("core: { newGame,","core: { MANA, mcOf: c => (MANA ? mcOf(c) : 0), manaOn, newGame,"),
])
ed('threepots-lab-core.js',[("  const hr = P.houseGame(house), S = {","  const hr = P.houseGame(house), S = C.manaOn({"),("over: false, hits: [], last: 0 };\n  let n = 0;","over: false, hits: [], last: 0 }); if (game.stats) S.stats = game.stats;\n  let n = 0;")])
# (added after the first test: lead, extra mana for whoever goes first)
ed('threepots.js',[("manaAt = n => MANA.start + MANA.up * (n - 1),","manaAt = (n, lead) => MANA.start + MANA.up * (n - 1) + (lead ? MANA.lead || 0 : 0),"),
("n <= MANA.turns; n++) s += manaAt(n); return s;","n <= MANA.turns; n++) s += manaAt(n, pl === S.first); return s;"),
("S.mana[S.first] = manaAt(1) + (MANA.late ? 0 : 0);","S.mana[S.first] = manaAt(1, true);"),
("S.mana[nx] = manaAt(S.tn[nx]) +","S.mana[nx] = manaAt(S.tn[nx], nx === S.first) +"),
("if (S.stats) S.stats.end(S, w);","if (S.stats && !S.quiet) S.stats.end(S, w);")])
# (save can be a number too: the most mana that stays for your next turn)
ed('threepots.js',[("(MANA.save ? S.mana[nx] : 0);","(MANA.save === true ? S.mana[nx] : Math.min(MANA.save || 0, S.mana[nx]));")])
# (cap: the most mana a turn can give)
ed('threepots.js',[("manaAt = (n, lead) => MANA.start + MANA.up * (n - 1) +","manaAt = (n, lead) => Math.min(MANA.cap || 99, MANA.start + MANA.up * (n - 1)) +")])
