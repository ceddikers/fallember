// The six runaways fought with the page drawn (plan 103), every charm made from one worn, then their sounds and every other sound once, and the reward screen:
// any error in a frame, a sound that throws, one that is too loud or that nobody would hear.
//   node tools/audit.js tools/audit/runaways.js "" 1 '{"only":["huefin"],"peaks":"^rw"}'
async (S, N, A) => {
  const O = [], errs = {}; App.live = true; Coach.holds = () => false; Coach.start = () => false; Settings.motion = 'full'; Bank.save = () => {}; Levels.award = () => []; let now = '';
  const ce = console.error, note = m => { const k = now + ' · ' + String(m).replace(/\s+/g, ' ').slice(0, 200); errs[k] = (errs[k] || 0) + 1; }; console.error = (...a) => note(a.map(x => (x && x.stack) || x).join(' '));
  let fr = 0; const r0 = render; render = function () { if (fr++ % 10 < 2) return r0.apply(this, arguments); };
  const ids = Object.keys(RWG_MADE), T0 = performance.now();
  if (!A.soundsOnly) for (const [i, k] of Object.keys(QS_KINDS).filter(q => !A.only || A.only.includes(q)).entries()) for (const mate of [false, true]) {
    if (performance.now() - T0 > (A.wall || 100) * 1000) { O.push(['out of time before', k, mate]); break; }
    const area = QS_KINDS[k].area, wear = { all: [null, null, ids[(i + (mate ? 2 : 0)) % ids.length]] }, met = {};
    try {
      AU.run({ act: 2, area, party: i % 2 ? ['mage', 'archer'] : ['duelist', 'healer'], gear: wear, boons: [] }); const P = (actPool(Run.s, 'late').find(e => e.kinds.length > 1 && !KITS[e.kinds[0]].boss) || { kinds: [] }).kinds[0], F = AU.start({ name: k, kinds: mate && P ? [k, P] : [k], qs: true }, 'fight'), B = botMake(F, { seed: i * 3 + mate, skill: 0.45, auto: true }); let n = 0;
      while (F.t < 40 && !F.over && n++ < 4200) { AU.now += 1000 / 60; now = k + (mate ? ' and ' + P : '') + ' · ' + (F.act ? F.act.actor.kind + ' ' + F.act.id : '-'); if (F.act) met[F.act.id] = 1; try { botStep(B); frame(AU.now); } catch (x) { note(x.stack || x); if ((errs.n = (errs.n || 0) + 1) > 60) break; } }
      O.push([k + (mate ? ' + ' + P : ''), 'over: ' + F.over, F.units.some(u => u.kind === k && u.fled) ? 'got away' : F.units.some(u => u.kind === k && u.down) ? 'caught' : 'still there', F.t.toFixed(0) + ' s', 'wearing ' + wear.all[2], Object.keys(met).filter(m => KITS[k].moves.includes(m)).join(' ')]);
      now = k + ' · after'; for (let j = 0; j < 150; j++) { AU.now += 1000 / 60; try { frame(AU.now); } catch (x) { note(x.stack || x); break; } }
    } catch (x) { now = k + ' · start'; note(x.stack || x); }
  }
  render = r0; now = 'sound'; const all = Object.keys(SOUNDS), bad = []; Settings.sound = true; Sfx.attach(new OfflineAudioContext(2, 176400, 44100));
  if (!A.only) for (const k of all) { let ok = false, err = ''; for (const arg of [undefined, {}, 1]) { try { SOUNDS[k](Sfx, 0.5, arg); ok = true; break; } catch (e) { err = e.message; } } if (!ok) bad.push(k + ': ' + err); } O.push(['sounds', all.length, 'broken', bad.join('; ') || 'none']);
  const loud = []; for (const k of all.filter(q => new RegExp(A.peaks || '^rw[A-Z]').test(q))) { const ac = new OfflineAudioContext(2, 44100 * 3, 44100); Sfx.attach(ac); try { SOUNDS[k](Sfx, 0.05); } catch (e) { continue; } const b = (await ac.startRendering()).getChannelData(0); let pk = 0; for (const v of b) pk = Math.max(pk, Math.abs(v)); loud.push(k + ' ' + pk.toFixed(2)); } O.push(['peaks', loud.join(', ')]);
  console.error = ce; delete errs.n; for (const k in errs) O.push(['ERROR ' + errs[k] + 'x', k]); for (const e of window.__errs || []) O.push(['PAGE ERROR', e]); if (!Object.keys(errs).length) O.push(['no errors in any frame']); return O;
}
