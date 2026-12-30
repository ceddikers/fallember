// Does the small face in the turn order tell the truth? Bot fights with all kinds of follow-up builds: who fuNext (js/followup-next.js) names as
// a move begins, against who followed it. Run: node tools/audit.js tools/audit/followup-next.js out.json 3 '{"skill":1}'  (step: every how many fights)
async (S, N, A) => {
const X = ['weapon', 'armor', 'charm'], base = k => X.map(s => ({ id: 'base_' + k + '_' + s, lv: 0 })), P5 = { party: ['duelist', 'mage'], bench: ['archer', 'healer'] };
const BUILDS = {
  two: { boons: ['gambit', 'fanFlames@hero', 'secondBlade@duelist'], wear: [['archer', 'warmupJacket']] },
  tess: { boons: ['openShot@archer', 'looseMagic@mage'], wear: [], ups: { archer: { upVolley: 1.2 } } },
  four: { boons: ['fanFlames@hero', 'secondBlade@duelist', 'openShot@archer', 'looseMagic@mage', 'teamSpirit', 'doubleUp'], wear: [['archer', 'warmupJacket'], ['hero', 'dominoes']], ups: { duelist: { upCut: 6 } } },
  all: { boons: ['fanFlames@hero', 'secondBlade@duelist', 'openShot@archer', 'looseMagic@mage', 'answerLight@healer', 'pileOn', 'everyoneIn'], wear: [['hero', 'sentryCoat'], ['hero', 'dominoes'], ['duelist', 'skewer'], ['duelist', 'stopwatch'], ['mage', 'copybook'], ['healer', 'signalLamp'], ['healer', 'warmupJacket']], ups: { duelist: { upCut: 6 }, archer: { upVolley: 1.2 } } } };
let up = {}, C = null; const um0 = Ups.mods; Ups.mods = function (k) { return Object.assign(um0.call(this, k), up[k] || {}); };
const bump = (k, ex) => { const o = C[k] = C[k] || { n: 0, ex: [] }; o.n++; if (ex && o.ex.length < 6) o.ex.push(ex); };
const snap = F => JSON.stringify(F.units.concat(F.bench || []).map(u => [u.hp, u.marks, u.gold, u.stag, u.luck, u.eyeLuck, u.fuAt, u.fuCount, u.focus, u.down, u.broken, Object.keys(u.fx || {}), (u.fuCopies || []).length])) + F.events.length;
const s0 = fightStart; fightStart = function (F, u, id, tgt) {
  let g = null; if (C && u && u.side === 'hero' && MOVES[id] && tgt && tgt.side === 'enemy') { const a = snap(F); try { g = fuNext(F, u, tgt, MOVES[id]); } catch (e) { bump('ERROR ' + String(e.stack).slice(0, 160)); } if (snap(F) !== a) bump('CHANGED THE FIGHT', id); }
  const r = s0.apply(this, arguments); if (g && F.act && F.act.actor === u) F.act.fnG = g; return r; };
let ev = null; const e0 = fightEmit; fightEmit = function (F, t, o) { if (ev && t === 'follow') ev.push(o); return e0.apply(this, arguments); };
const u0 = upActEnd; upActEnd = function (F) { const a = F.lastAct; ev = []; try { u0.apply(this, arguments); } finally { var V = ev; ev = null; } if (!C || !a || !a.fnG || a.actor.side !== 'hero' || a.counter || a.comeIn) return;
  const g = a.fnG, W = [...new Set(V.filter(e => e.id !== 'farLight').map(e => e.from))], over = !F.living('enemy').length, clean = fightPresses(a).every(q => q.grade === 'clean'), tag = clean ? 'clean ' : 'missed ', ex = a.id + ' said ' + g.map(q => q.u.kind + (q.p < 1 ? Math.round(q.p * 100) : '')).join('+') + ' | was ' + W.map(q => q.kind).join('+') + (over ? ' OVER' : '') + ' foe hp ' + F.units.filter(q => q.side === 'enemy').map(q => Math.round(100 * q.hp / q.hpMax)).join();
  bump(tag + 'moves'); for (const { u, p } of g) if (p === 1) bump(tag + (W.includes(u) ? 'certain: came' : over ? 'certain: fight over' : 'certain: did not come'), W.includes(u) ? null : ex); else { const b = Math.floor(p * 5) * 20, k = tag + 'chance ' + b + '-' + (b + 20) + '%'; C[k] = C[k] || { n: 0, ex: [], y: 0 }; if (!over) { C[k].n++; if (W.includes(u)) C[k].y++; const z = C['tess ' + a.id] = C['tess ' + a.id] || { n: 0, ex: [], y: 0, p: 0 }; if (u.kind === 'archer') { z.n++; z.p += p; if (W.includes(u)) z.y++; } } }
  for (const u of W) if (!g.some(q => q.u === u)) bump(tag + 'came unannounced', ex); };
const jobs = []; for (let no = 1; no <= 18; no++) { const E = ACTS[no] && ACTS[no].enc; if (!E) continue; for (const k of ['early', 'late', 'elite', 'boss']) for (const e of (Array.isArray(E[k]) ? E[k] : E[k] ? [E[k]] : [])) jobs.push([no, k, e]); }
const out = [], W0 = performance.now();
for (let i = A.from || 0, q = 0; i < jobs.length; i += A.step || 9, q++) { if (q % N !== S) continue; if (performance.now() - W0 > (A.lim || 45) * 1000) { out.push({ cutAt: i }); break; }
  const [no, kind, enc] = jobs[i], area = Math.floor((no - 1) / 3) + 1;
  for (const b of A.builds || Object.keys(BUILDS)) { const B = BUILDS[b]; up = B.ups || {}; const gear = {}; for (const k of ['hero', ...P5.party, ...P5.bench]) gear[k] = base(k); for (const [k, id] of B.wear) gear[k][X.indexOf(GEAR[id].slot)] = { id, lv: 2 }; C = {};
    try { AU.run({ act: no - 3 * (area - 1), area, party: P5.party, bench: P5.bench, boons: B.boons, gear }); AU.fight(enc, kind === 'elite' || kind === 'boss' ? kind : 'fight', i * 7 + 3, A.skill || 1, { max: 200 }); } catch (e) { bump('FIGHT ERROR ' + String(e.stack).slice(0, 160)); } out.push({ i, b, C }); C = null; } }
return out; }
