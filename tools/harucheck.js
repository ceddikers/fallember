// Lord Haru's attacks, played out (plan 74, step 3): node tools/harucheck.js [fights=30]   (LV=16 the party's level; SKILLS=0.6,0.8,0.95; TWEAK="KITS.haru.hp=20000")
// Every attack and rhythm turns up; nothing lands too close together; a draw always gives its wait and the same last 0.45 s; nobody gets three draws running;
// never the same attack twice; no fight gets stuck. Then what each hit takes when it isn't blocked, as a share of that fighter's health.
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), line = src.split('\n').find(l => l.startsWith('for (const f of ['));
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
eval(line.slice(line.indexOf('for (')));          // (the same scripts area2bal.js loads)
const P = fs.readFileSync(path.join(root, 'js/foes/haru.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/foes/haru-moves.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/foes/haru2-moves.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/foes/haru3-moves.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/foes/haru4-moves.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/foes/haru5-moves.js'), 'utf8'); ctx.POSE = new Set([...P.matchAll(/\b[AW]\('(\w+)'/g)].map(m => m[1]));
ctx.N = +process.argv[2] || 30; ctx.LV = +(process.env.LV || 16); ctx.TWEAK = process.env.TWEAK || ''; ctx.SKILLS = (process.env.SKILLS || '0.6,0.8,0.95').split(',').map(Number);
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const WORN = { hp: 260, str: 26, mag: 18, def: 26, res: 20, crit: 6 };
const at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp; for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } for (const k in WORN) { if (k === 'hp') hp += WORN.hp; else st[k] = (st[k] || 0) + WORN[k]; } for (const k in st) st[k] = Math.round(st[k]); return { kind, hp: Math.round(hp), hpMax: Math.round(hp), stats: st }; };
const bad = {}, no = (k, s) => { const B = bad[k] = bad[k] || { n: 0, ex: [] }; B.n++; if (B.ex.length < 3) B.ex.push(s); }, D = {}, seen = {};
for (const [label, comp, bench] of [['Ash alone', [], []], ['three + bench', ['mage', 'duelist'], ['archer', 'healer']]]) for (const skill of SKILLS) {
  let won = 0, tt = 0, left = 0, foe = 0, ctr = 0, turns = 0;
  for (let s = 1; s <= N; s++) {
    const def = { name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: [{ kind: 'haru', x: 452, y: FIGHT_Y }] };
    const F = makeFight(comp.length ? withParty(def, comp.map(at), bench.map(at)) : def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill, auto: true }), u = F.units.find(q => q.kind === 'haru'); let last = '', drew = [];
    while (!F.over && F.t < 1500) {
      botStep(B); F.step();
      for (const e of F.events) {
        if (e.type === 'act' && e.act.actor === u) {
          const a = e.act, L = a.blows, R = a.hr; turns++; if (a.id === last) no('never the same one twice', a.id); if (!last && a.id !== 'hrAfter') no('After You first', a.id); if (HR_PETALS.includes(a.id) && (HR_PETALS.includes(last) || last === 'hrFall')) no('never two of the petals running', a.id); if (HR_PETALS.includes(a.id) && !a.actor.hrFell) no('no petals before Fall', a.id); if (HR_TREES.includes(a.id) && !a.actor.hrBloom) no('no tree moves before Bloom', a.id); last = a.id; const key = a.id + ' ' + [...new Set(L.map(b => (b.L - a.t0).toFixed(2)))].join(' '); seen[key] = (seen[key] || 0) + 1;
          L.forEach((b, i) => { if (i && !(b.def.crash && L[i - 1].def.crash)) { const g = b.L - L[i - 1].L, same = b.tgt === L[i - 1].tgt; if (g < (same ? 0.42 : 0.45) - 1e-3) no('never too close', a.id + ' ' + g.toFixed(2)); } if (b.open < a.t0 - 1e-6 || b.open > b.L && !(b.def.crash && i && L[i - 1].def.crash)) no('it can be blocked', a.id); if (!b.tgt || b.tgt.down) no('it is for somebody standing', a.id); });
          if (R.tick) { const g = a.move.lead.filter(k => k[1] === 'drL')[0]; if (Math.abs(R.cut - g[0] - (HR_GO - 0.13)) > 1e-6) no('the last part of a draw never changes', a.id); if (R.cut - R.tick < 0.59 || R.cut - R.tick > 0.91) no('no waiting anybody out', a.id); const t = L[L.length - 1].tgt; drew = a.id === 'hrThank' ? [] : drew.filter(q => q === t).concat(t); if (drew.length > 2 && F.living('hero').length > 1) no('two draws running at most', s + ' ' + a.id); }
          for (let i = 1; i < a.move.lead.length; i++) if (!POSE.has(a.move.lead[i][1])) no('its poses exist', a.move.lead[i][1]); for (let i = 1; i < R.P.length; i++) if (R.P[i][0] < R.P[i - 1][0] - 1e-9) no('his path runs forward', a.id + ' ' + i);
        }
        if (e.type === 'land' && e.act.actor === u) { const b = e.blow; if (b.tgt && b.struckU && b.struckU !== b.tgt) no('it hits the one it was for', e.act.id); if (e.counter) ctr++; if (e.grade === 'miss' && e.dmg > 0) { const h = b.struckU || e.act.target, k = b.def.str >= 1.2 ? 'heavy' : b.def.str > 0.8 ? 'medium' : 'light', q = D[label + ' ' + k] || (D[label + ' ' + k] = []); q.push(100 * e.dmg / h.hpMax); } }
      }
      F.events.length = 0;
    }
    if (!F.over) no('no fight gets stuck', label + ' ' + s); tt += F.t; if (F.over === 'won') { won++; const H = F.units.filter(q => q.side === 'hero'); left += H.reduce((n, h) => n + Math.max(0, h.hp), 0) / H.reduce((n, h) => n + h.hpMax, 0); } else foe += u.hp / u.hpMax;
  }
  console.log(label.padEnd(14), Math.round(skill * 100) + '%', 'won', won + '/' + N, Math.round(tt / N) + ' s', 'health left', Math.round(100 * left / Math.max(1, won)) + '%', 'his left', Math.round(100 * foe / Math.max(1, N - won)) + '%', '| his turns', (turns / N).toFixed(1), 'counters', (ctr / N).toFixed(1));
}
if (Object.keys(seen).length < 57) no('every rhythm turns up', Object.keys(seen).length + ' of 57');
for (const k in D) { const L = D[k].sort((a, b) => a - b); console.log(k.padEnd(22), 'middle', L[L.length >> 1].toFixed(0) + '%', 'most', L[L.length - 1].toFixed(0) + '%', '(' + L.length + ')'); }
for (const k in bad) console.log('WRONG: ' + k + ' (' + bad[k].n + ') ' + bad[k].ex.join(' | ')); console.log(Object.keys(bad).length ? 'WRONG' : 'all right'); process.exitCode = Object.keys(bad).length ? 1 : 0;
`, ctx);
