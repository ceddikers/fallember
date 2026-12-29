// Every sound in the game, played once with a real audio context: the ones that throw, and (A.like, a pattern) how loud and how long the ones asked for are.
//   node tools/audit.js tools/audit/sounds.js "" 4 '{"like":"^(ofu|duo|pk)"}'
async (S, N, A) => {
  const out = [], ids = Object.keys(SOUNDS).filter((k, i) => i % N === S), like = A.like ? new RegExp(A.like) : null; Settings.sound = true; let n = 0;
  // the recordings are opened when it's attached: wait for them (or a sound made of them plays nothing here, and so can't break), and open each only once
  const dc = new Map(), dec0 = BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData = function (b) { const v = new Uint8Array(b), k = [v.length, v[v.length >> 1], v[v.length >> 2], v[(v.length >> 2) * 3], v[v.length - 9]].join(); if (!dc.has(k)) dc.set(k, dec0.call(new OfflineAudioContext(1, 44100, 44100), b)); return dc.get(k); };
  const attach = async ac => { Sfx.attach(ac); for (const A of [typeof CombatAccents !== 'undefined' && CombatAccents, typeof EffectAudio !== 'undefined' && EffectAudio, typeof AbilityAudio !== 'undefined' && AbilityAudio]) if (A && A.ready) await A.ready; };
  const bad = []; await attach(new OfflineAudioContext(2, 176400, 44100));
  for (const k of ids) { n++; let err = null, ok = false; for (const arg of [undefined, {}, 1]) { try { SOUNDS[k](Sfx, 0.5, arg); ok = true; break; } catch (e) { err = e.message; } } if (!ok) bad.push(k + ': ' + err); }
  out.push({ tab: S, played: n, recordings: typeof CombatAccents !== 'undefined' ? CombatAccents.buffers.size : 0, broken: bad });
  if (like) for (const k of ids) if (like.test(k)) {
    const ac = new OfflineAudioContext(2, 44100 * 6, 44100); await attach(ac); try { SOUNDS[k](Sfx, 0.05); } catch (e) { continue; } const b = (await ac.startRendering()).getChannelData(0); let pk = 0, end = 0, sq = 0; for (let i = 0; i < b.length; i++) { const v = Math.abs(b[i]); if (v > pk) pk = v; if (v > 0.004) end = i; sq += v * v; } out.push({ id: k, peak: +pk.toFixed(3), loud: +Math.sqrt(sq / Math.max(1, end)).toFixed(3), secs: +(end / 44100).toFixed(2) });
  }
  return out;
}
