// Draws one whole fight against an Arena boss, from its arrival to its fall, and says what it went through and every error on the way. (The bots of arena-odds don't draw anything, so a mistake in a half scene or a fall never shows there.)
//   node tools/arena-lab.js tools/arena-whole.js --out=DIR --timeout=110 --arg="kind=arHare every=3"
//   kind      the boss            fields    more places it goes to (its own one comes by itself)
//   every     draws one step in so many (3)      skill (0.9)   seed (7)   party=mage,duelist   one=1 Ash alone
//   a b c     seconds until it's put at half (26), then at its big move (30), then nearly down (26)
//   sheet=4   a small picture every so many seconds on one sheet, DIR/whole-KIND.jpg
LAB.ready(); if (typeof Coach !== 'undefined') Coach.holds = () => false;
const o = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) o[w.slice(0, i)] = w.slice(i + 1); }
const kind = o.kind, def = FIGHTS[kind + (o.one ? 'One' : 'Act')], K = AR_KIT[kind] || {}, wait = t => new Promise(r => setTimeout(r, t));
for (const f of [def.field].concat((o.fields || '').split(',').filter(Boolean))) { if (!Stage.cache[f]) Stage.warmOne(f); for (let i = 0; i < 400 && !Stage.cache[f]; i++) await wait(50); if (!Stage.cache[f]) LAB.log('not painted: ' + f); }
const F = LAB.fight(def, { seed: +(o.seed || 7), skill: +(o.skill || 0.9), auto: true, hud: true, arrive: true, party: o.one ? [] : o.party ? o.party.split(',') : undefined }), u = F.units.find(q => q.kind === kind), seen = {}, log = [], S = [];
for (const h of F.units) if (h.side === 'hero') { h.hpMax = h.hp = 99999; if (h.st) h.st.hp = 99999; }
const half = K.halfAt || 0.5, bigAt = K.bigAt || 0.25, t00 = performance.now(), set = k => { if (u.hp > u.hpMax * k) u.hp = Math.round(u.hpMax * k); };
let n = 0, ms = 0, worst = 0, fr = 0, err = 0, last = null, end = null, hT = null, bT = null, key = '', at = 0, next = 0; const slow = {}, hitch = [];
while (F.t < 280 && performance.now() - t00 < (+(o.max || 96)) * 1000) {
  botStep(LAB.B); F.step(); fr++; const a = F.act, id = a && a.actor === u ? a.id : u.down ? 'DOWN' : null;
  if (id && id !== last) { seen[id] = (seen[id] || 0) + 1; if (id === 'DOWN') end = F.t; } last = id;
  if (!u.arHalf && F.t > +(o.a || 26)) set(half + 0.003); if (u.arHalf && hT == null) hT = F.t; if (hT != null && bT == null && F.t > hT + +(o.b || 30)) set(bigAt + 0.003); if (u.arBig && bT == null) bT = F.t; if (bT != null && F.t > bT + +(o.c || 26)) set(0.004);
  View.update(F.t);
  if (fr % +(o.every || 3) === 0) { try { const p = performance.now(); render(F.t); const d = performance.now() - p; ms += d; n++; if (d > worst) worst = d; const k = id || 'party'; if (d > 140) hitch.push(`${F.t.toFixed(1)} ${k} ${d.toFixed(0)}`); const q = slow[k] || (slow[k] = [0, 0]); q[0] += d; q[1]++; if (o.sheet && F.t >= next) { S.push({ c: LAB.grab({ scale: 0.3 }), text: F.t.toFixed(1) + ' ' + k }); next = F.t + +o.sheet; } } catch (e) { if (err++ < 4) LAB.log('ERROR at ' + F.t.toFixed(2) + ' in ' + (id || 'between') + ': ' + String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  if (end != null && F.t > end + 7) break;
  const k = (F.act ? F.act.id + '/' + F.act.bi + '/' + !!F.act.done : '-') + ' ' + F.phase + ' ' + (F.turn && F.turn.kind); if (k !== key) { key = k; at = F.t; log.push(F.t.toFixed(1) + ' ' + k); } else if (F.t - at > 16) { LAB.log('STUCK since ' + at.toFixed(1) + ': ' + k + ', before: ' + log.slice(-7).join(' | ')); break; }
  if (fr % 240 === 0) await wait(0);
}
LAB.log(`${kind}: ${n} pictures, ${F.t.toFixed(0)} s of the fight, ${err} errors, ${u.down ? 'it went down' : 'it has ' + Math.round(100 * u.hp / u.hpMax) + '% left'}, half ${!!u.arHalf}, big move ${!!u.arBig}, ${(ms / Math.max(1, n)).toFixed(1)} ms a picture, the slowest ${worst.toFixed(0)}`);
if (hitch.length) LAB.log('pictures over 140 ms: ' + hitch.slice(0, 40).join(' · ')); LAB.log('went through ' + JSON.stringify(seen)); LAB.log('ms by move: ' + Object.entries(slow).map(([k, q]) => k + ' ' + (q[0] / q[1]).toFixed(1)).join(', '));
if (o.sheet) LAB.sheet('whole-' + kind + '.jpg', S, { cols: 6 });
