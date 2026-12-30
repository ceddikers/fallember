// Every move of an enemy as strips, one row a move: --arg="kinds=tusker,rockjaw cols=8 [moves=a,b] [skill=0] [name=x] [scale=.25] [crop=x,y,w,h]"
LAB.ready(); const A = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) A[w.slice(0, i)] = w.slice(i + 1); }
const done = t => new Promise(r => setTimeout(r, t)), cols = +(A.cols || 8), sc = +(A.scale || 0.25);
const HOME = {}; for (let n = 1; n <= 12; n++) { const Q = typeof ACTS !== 'undefined' && ACTS[n]; if (!Q) continue; for (const t of ['early', 'late', 'elite', 'boss']) for (const e of ((Q.enc && Q.enc[t]) || (n === 1 ? ENCOUNTERS[t] : []) || [])) for (const k of e.kinds || []) if (!HOME[k]) HOME[k] = t === 'boss' ? Q.bossField : t === 'elite' ? Q.elite : Q.field; }
const SET = typeof N4 !== 'undefined' ? {} : {};
for (const kind of A.kinds.split(',')) {
  const K = KITS[kind], ids = A.moves ? A.moves.split(',') : [...new Set([].concat(K.pattern || [], K.moves || []).flat(3).filter(x => typeof x === 'string' && MOVES[x] && (MOVES[x].blows || MOVES[x].dur || 1)))]; const rows = [], note = [];
  const fld = A.field || (FIGHTS[A.fight] || FIGHTS[kind + 'Act'] || FIGHTS[kind] || {}).field || HOME[kind]; if (fld && !Stage.cache[fld]) { try { Stage.warmOne(fld); } catch (e) {} for (let i = 0; i < 300 && !Stage.cache[fld]; i++) await done(50); }
  for (const id of ids) { try {
    let def = FIGHTS[A.fight] || FIGHTS[id + 'Act'] || FIGHTS[kind + 'Act'] || FIGHTS[kind] || { heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind, x: 452, y: FIGHT_Y }] };
    const F = LAB.fight(def, { seed: +(A.seed || 3), skill: +(A.skill || 0), auto: true, field: fld, hud: A.hud === '1' }), u = F.units.find(q => q.side === 'enemy' && q.kind === kind); if (!u) { note.push(id + ': not in its fight'); continue; }
    u.hp = u.hpMax = 1e6; for (const h of F.units) if (h.side === 'hero') h.hp = h.hpMax = 1e6; if (A.set) eval(A.set);
    F.turn = u; const H = F.living('hero'); fightStart(F, u, id, H[Math.min(+(A.who || 1), H.length - 1)]); const a = F.act; if (!a) { note.push(id + ': no act'); continue; }
    const T0 = a.t0; let L = a.blows.map(b => b.L).filter(isFinite); LAB.film = []; const last = () => { const q = a.blows.map(b => b.L).filter(isFinite); return q.length ? Math.max(...q) : T0 + 2; };
    // times: from the start to 0.5 s after the last hit, with the hits themselves among them
    const end = Math.min(last() + 0.55, T0 + 24), n = cols * (A.rows ? +A.rows : end - T0 > 5 ? 2 : 1), hits = L.filter(q => q < end), T = []; for (let i = 0; i < n; i++) T.push(T0 + 0.08 + (end - T0 - 0.08) * i / (n - 1)); for (const h of hits.slice(0, n - 3)) { let b = 0; for (let i = 1; i < n; i++) if (Math.abs(T[i] - h) < Math.abs(T[b] - h)) b = i; T[b] = h + 0.03; } T.sort((p, q) => p - q);
    const cr = A.crop ? A.crop.split(',').map(q => +q * 2) : [80, 110, 1120, 610];
    for (const s of T) { LAB.run(s, { stop: false, bot: +(A.skill || 0) > 0 }); render(F.t); rows.push({ c: LAB.grab({ crop: cr, scale: sc }), text: (F.t - T0).toFixed(2) + ' ' + (T.indexOf(s) % cols === 0 ? id + ' "' + (MOVES[id].name || '') + '"' : '') + (hits.some(h => Math.abs(h + 0.03 - s) < 0.001) ? ' HIT' : '') }); if (F.act !== a && F.t > last() + 1) break; }
    while (rows.length % cols) rows.push({ c: rows[rows.length - 1].c, text: '' });
  } catch (e) { note.push(id + ': ' + (e.message || e)); } }
  const per = cols * +(A.per || 8); for (let i = 0, p = 1; i < rows.length; i += per, p++) LAB.sheet((A.name || kind) + (rows.length > per ? '_' + p : '') + '.jpg', rows.slice(i, i + per), { cols });
  LAB.log(kind + ': ' + ids.length + ' moves, ' + (note.join(' | ') || 'all filmed'));
}
