// The first spar with Ash's sister (plan 69, step 3), played out: every rule of the one fire, and how long and how hard it is.
// node tools/sparcheck.js [fights=20]   (SKILLS=0.4,0.6,0.8,0.95 ; PARTY=alone|three ; LEVEL ; SEED0=20 seeds 21 on, so several can run side by side ;
//   TWEAK="KITS.sister1.hp=9000" ; HITS=1 what each hit takes from somebody who doesn't block ; LOG=1 one fight's turns)
// Aim: about 3 minutes, and 8 in 10 won at 60% timing. The rules: one of them has the fire and only one; it only jumps on a clean block of a burning blow;
// it lasts two of the holder's turns; a cut that gets through on them, or their fall, gives it back; a swap hands it on; without it she only goes for
// whoever has it; never the same move twice running; Ash's fire is no fire while his sword is dark; she stops at 1 health and is never beaten down.
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area3bal.js'), 'utf8').split('\r\n').join('\n'), cut = src.indexOf('for (const solo of');
const body = `
const LVS = +(LEVEL || lvPar(3, 3)), bad = {}, no = (k, s) => { const B = bad[k] = bad[k] || { n: 0, ex: [] }; B.n++; if (B.ex.length < 3) B.ex.push(s); };
const mk = solo => { const h = { name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, dress(at('hero', LVS)))], enemies: [{ kind: 'sister1', x: 452, y: FIGHT_Y }] }, d = solo ? h : withParty(h, ON.map(k => dress(at(k, LVS))), BENCH.map(k => dress(at(k, LVS)))); d.act = 3; d.area = 3; return d; };
if (process.env.HITS) { for (const solo of [true, false]) for (const id of KITS.sister1.moves) { const d = mk(solo); d.s1Only = id; const F = makeFight(d, { seed: 3, windows: 'normal' }), u = F.s1.her, L = []; u.next = 0; while (F.t < 30 && !F.lastAct) { F.step(); for (const e of F.events) if (e.type === 'land' && e.act.actor === u) L.push(Math.round(100 * e.dmg / e.act.target.hpMax) + '% ' + (e.blow.L - e.act.t0).toFixed(2)); F.events.length = 0; } console.log(solo ? 'alone' : 'three', id, L.join('  ')); } }
else for (const solo of [true, false]) { if (process.env.PARTY && process.env.PARTY !== (solo ? 'alone' : 'three')) continue; const def = mk(solo);
  for (const skill of SKILLS) {
    const S0 = +(process.env.SEED0 || 0), T = { won: 0, lost: 0, stuck: 0, t: 0, left: 0, foe: 0, M: {}, W: {}, hot: 0, held: 0, hers: 0 };
    for (let s = S0 + 1; s <= S0 + N; s++) {
      const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill, auto: true }), u = F.s1.her; let last = null, turns = 0, who = u, tookAct = null;
      while (!F.over && F.t < 1500) {
        botStep(B); F.step(); const S = F.s1; T[S.who === u ? 'hers' : 'held'] += STEP;
        if (S.who.side === 'hero' && !F.units.includes(S.who)) no('whoever has it is on the stage', s);
        for (const e of F.events) {
          if (e.type === 'act' && e.act.actor === u) { const a = e.act; T.M[a.id] = (T.M[a.id] || 0) + 1; if (process.env.LOG && s === S0 + 1) console.log(F.t.toFixed(1), a.id, '->', a.target.kind, 'fire:', S.who.kind, S.n, 'hers', Math.round(100 * u.hp / u.hpMax) + '%');
            if (a.id === last && !F.s1.only) no('never the same move twice running', s + ' ' + a.id); last = a.id; if (a.id !== 'sisEnough' && S1_HOT.includes(a.id) !== (S.who === u)) no('the right kind of move', s + ' ' + a.id);
            if (S.who !== u && a.target !== S.who && !S.who.veiled && a.blows.length) no('she goes for whoever has it', s + ' ' + a.id);
            a.blows.forEach((b, i) => { if (i && b.L - a.blows[i - 1].L < 0.45 - 1e-3) no('two never land too close', a.id + ' ' + (b.L - a.blows[i - 1].L).toFixed(2)); if (!b.tgt || b.tgt.down) no('it is for somebody standing', a.id); }); }
          if (e.type === 's1Fire') { T.W[e.why] = (T.W[e.why] || 0) + 1; if (e.from !== who && e.why !== 'swap') no('it comes from whoever had it', s + ' ' + e.why); who = e.unit; if (process.env.LOG && s === S0 + 1) console.log(F.t.toFixed(1), '   fire', e.from.kind, '->', e.unit.kind, e.why);
            if (e.why === 'took') { turns = 0; tookAct = F.act; if (!F.act || F.act.actor !== u || !S1_HOT.includes(F.act.id)) no('taken only off a burning move', s); } if (e.why === 'out' && turns !== S1_TURNS) no('it lasts two of their turns', s + ' ' + turns); if (e.unit === u && u.fx && u.fx.burn) no('she stops burning when it is hers', s); }
          if (e.type === 'land' && e.act.actor === u && e.blow.def.sisFire && e.grade === 'clean' && e.blow.key === 'act' && !e.act.target.down && who === u && tookAct !== e.act) no('a clean block of a burning blow takes it', s + ' ' + e.act.id);
          if (e.type === 'afflict' && e.unit === u && e.id === 'burn' && who === u) no('she can not burn while it is hers', s);
          if (e.type === 'actEnd' && e.act.actor === who && who.side === 'hero' && !e.act.free) turns++;
        }
        F.events.length = 0;
      }
      if (F.over === 'won') { T.won++; if (!u.yielded || u.hp !== 1) no('she stops at 1 health', s + ' ' + u.hp); const H = F.units.filter(q => q.side === 'hero'); T.left += H.reduce((n, h) => n + Math.max(0, h.hp), 0) / H.reduce((n, h) => n + h.hpMax, 0); } else if (F.over) { T.lost++; T.foe += u.hp / u.hpMax; } else { T.stuck++; no('no fight gets stuck', s); } T.t += F.t;
    }
    const p = v => (v / N).toFixed(1); console.log((solo ? 'alone' : 'three').padEnd(6) + 'lv' + LVS + ' ' + Math.round(skill * 100) + '%: won ' + T.won + '/' + N + ', ' + Math.round(100 * T.left / Math.max(1, T.won)) + '% health left; lost ' + T.lost + (T.lost ? ' with hers at ' + Math.round(100 * T.foe / T.lost) + '%' : '') + '; ' + Math.round(T.t / N) + ' s; the party has the fire ' + Math.round(100 * T.held / (T.held + T.hers)) + '% of it; ' + Object.entries(T.W).map(e => e[0] + ' ' + p(e[1])).join(', ') + '; ' + Object.entries(T.M).map(e => e[0].slice(3) + ' ' + p(e[1])).join(' '));
  } }
const NL = String.fromCharCode(10), L = Object.entries(bad); console.log(L.length ? 'BROKEN:' + NL + L.map(([k, B]) => '  ' + k + ': ' + B.n + ' times (' + B.ex.join('; ') + ')').join(NL) : 'every rule holds');
if (L.length) process.exitCode = 1;
`;
const out = src.slice(0, cut) + body + '`, ctx);'; const Module = require('module'), m = new Module(path.join(__dirname, 'area3bal.js')); m.filename = path.join(__dirname, 'area3bal.js'); m.paths = module.paths; m._compile(out, m.filename);
