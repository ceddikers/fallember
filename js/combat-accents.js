'use strict';
// Short, dry recordings under the game's own cues. Each tuple is
// [recording, linear gain, playback rate, seconds after the original attack].
const CombatAccents = (() => {
  const ember = [['impact', .56, 1.13, .022], ['thunder', .42, .93, .065]];
  const cinder = [['flint', .35, 1.1, .014], ['blast', .58, 1.42, .035]];
  const powder = [['flint', .30, 1.32, .012], ['blast', .50, 1.14, .03]];
  const spark = [['blast', .34, 1.72, .026]];
  const eruption = [['blast', .49, 1.06, .025], ['thunder', .32, 1.21, .082]];
  const shatter = [['impact', .37, 1.3, .02], ['break', .31, 1.15, .05]];
  const flash = [['impact', .35, 1.29, .023], ['crystals', .32, 1.18, .047]];
  const storm = [['zap', .32, 1.16, .014], ['thunder', .45, 1.06, .04]];
  const tide = [['impact', .37, .96, .02], ['water', .43, 1.22, .06]];
  const chime = [['bell', .31, 1, .04], ['crystals', .26, 1.25, .085]];
  const edge = [['blade', .41, 1.12, .012], ['impact', .38, 1.26, .035]];
  const heavy = [['impact', .47, .95, .025]];

  // Resolve from the actual last blow. Pair moves can call ultBoom many
  // times during their choreography, and some end on a heal or an auto hit.
  const finish = {
    lastEmber: ember,
    twinEmbers: [['blade', .34, 1.15, .016], ['blast', .51, 1.25, .049]],
    furnace: eruption,
    spiralWeave: [['freeze', .39, 1.26, .021], ['thunder', .36, 1.17, .055]],
    lastCurtain: edge,
    fallingStar: [['shot', .36, 1.17, .014], ['impact', .48, 1.08, .033]],
    daybreak: chime,
    firestorm: [['sweep', .36, 1.1, .02], ['blast', .53, 1.12, .052]],
    crossfire: [['blade', .40, 1.24, .016], ['blast', .47, 1.35, .041]],
    sunfall: [['blast', .46, 1.2, .023], ['thunder', .34, 1.03, .078]],
    dawnbreak: [['bell', .29, 1, .024], ['crystals', .35, 1.1, .06]],
    arrowstep: [['shot', .32, 1.22, .012], ['blade', .41, 1.28, .042]],
    rimeSpiral: [['ice', .38, 1.12, .016], ['freeze', .37, .98, .042]],
    nightHunt: [['sweep', .27, 1.25, .017], ['impact', .46, 1.22, .036]],
    thunderline: storm,
    greatBell: [['clang', .23, .96, .021], ['bell', .35, 1, .05]],
    tideHymn: [['water', .38, 1.28, .023], ['crystals', .32, 1.04, .06]],
    bothOfUs: [['impact', .42, 1.08, .023], ['crystals', .29, 1.07, .065]],

    sbDeep: tide, sbDeep2: tide, bwPeal: chime, vgUlt: flash, rvUlt: storm,
    shrLast: flash, saiFull: chime, asoAll: flash, nobLast: edge, hnLast: storm,
    thdUlt: heavy, mrpLast: edge, mrpHarvest: edge, jgUlt: shatter, clUlt: powder,
    pltWalk: tide, hstFeast: shatter, hbmBring: tide, tlrSky: edge, ouLong: heavy,
    amDark: eruption, apSky: cinder, ceLong: storm, tnStorm: storm,
    hkShare: shatter, lcSky: cinder, blkSun: eruption, whlBig: tide,
    admGrand: powder, kprUlt: flash, ffrDance: storm, mdlShip: tide,
    ldgMate: [['stone', .34, 1.14, .028], ['impact', .4, 1.2, .055]],
    sisLight: flash, step_sisLight: flash,
  };

  // Only creature voices. The forge, surf, rolling carts and steam vents
  // also have cues named "Roar" but keep their existing sound.
  const calls = {
    sbRoar: ['roar', .58, 1.38], sgBellow: ['stag', .43, 1.05],
    trBellow: ['stag', .46, .86], fbRoar: ['roar', .38, 1.18],
    nmRoar: ['brood', .51, .81], gltRoar: ['leviathan', .47, .82],
    ewRoar: ['wyrm', .38, 1.52], fnWyrmCry: ['wyrm', .4, 1.36],
    dkRoar: ['wyrm', .49, 1.08], dkRoarFire: ['wyrm', .42, .96],
    adRoar: ['wyrm', .51, .89], ceRoar: ['leviathan', .48, 1.13],
    hkRoar: ['roar', .47, 1.07], huCry: ['shriek', .31, 1.12],
    blkRoar: ['wyrm', .53, .81],
    rjGrowl: ['growl', .34, .9], ffGrowl: ['growl', .29, 1.22],
    ffHowl: ['howl', .42, 1.28], ajSnarl: ['growl', .30, 1.38],
    ajHowl: ['howl', .39, 1.16], ewGrowl: ['growl', .29, 1.13],
    rfSnarl: ['brood', .32, 1.3], rfShriek: ['shriek', .31, 1.31],
    llHowl: ['howl', .37, .97], dScreech: ['shriek', .29, 1.47],
    huScreech: ['shriek', .36, 1.17], ikSnarl: ['growl', .3, 1.08],
    glwGrowl: ['growl', .32, .96], dkGrowl: ['growl', .34, .85],
    amGrowl: ['growl', .36, .94], amHowl: ['howl', .47, .92],
    amBark: ['bark', .27, .88], shpBark: ['bark', .26, 1.18],
    shpGrowl: ['growl', .28, 1.26], shpHowl: ['howl', .38, 1.2],
  };
  const blasts = {
    cbRoar: cinder, cbBurstHit: spark, cbBlast: cinder, cbWhump: spark,
    brBurst: spark, flBurst: spark, esBurst: spark, ewBurst: cinder,
    gmBlast: shatter, rjBurst: shatter, ajCopyBurst: spark, amCopyBurst: spark,
    amBoom: eruption, apBurst: spark, blkErupt: eruption, sisBoom: flash,
    rvBoom: flash, shrNova: flash, dcSkyBoom: storm, epCrackBoom: storm,
    krBoom: powder, clBlastS: powder, clBoom: eruption, toadCannon: powder,
    dmsBlast: spark, oilBang: eruption, stlBang: powder,
    rktBurst: spark, rktBig: eruption, lcnBang: powder, cptGun: powder,
    admGun: powder, admSalvo: eruption, mdlShot: spark,
  };

  let context, bus, level = 1;
  const voices = new Map(), played = new WeakSet();
  const cues = new Map(), rotation = new Map(), recent = [];
  if (typeof SOUND_PALETTE !== 'undefined') {
    for (const [family, clips, gain, rate, limit, names] of SOUND_PALETTE) {
      const texture = { family, clips: clips.split('/'), gain, rate, limit };
      for (const name of names.split(/\s+/)) cues.set(name, texture);
    }
  }
  // Repeatable variation keeps rapid footfalls and attacks distinct without
  // consuming random numbers from the fight, score or original effects.
  const variation = [1, 1.036, .978, 1.015, .961, 1.022, .994];
  const api = {
    enabled: true, details: true, buffers: new Map(), ready: Promise.resolve(),
    prepare(ac) {
      if (context === ac && bus) {
        bus.disconnect();
        bus.connect(Sfx.out);
        return;
      }
      api.stop();
      context = ac;
      bus = ac.createGain();
      bus.gain.value = level;
      bus.connect(Sfx.out);
      const buffers = api.buffers = new Map();
      const clips = {
        ...(typeof EFFECT_CLIPS === 'undefined' ? {} : EFFECT_CLIPS),
        ...(typeof ACCENT_CLIPS === 'undefined' ? {} : ACCENT_CLIPS),
      };
      api.ready = Promise.all(Object.entries(clips).map(async ([key, data]) => {
        try {
          const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) :
            Uint8Array.from(atob(data), c => c.charCodeAt(0));
          buffers.set(key, await ac.decodeAudioData(bytes.buffer));
        } catch (_) { /* A missing recording leaves the original cue intact. */ }
      }));
    },
    setLevel(value) {
      level = value;
      if (bus) bus.gain.setTargetAtTime(level, context.currentTime, .012);
    },
    stop() {
      for (const src of voices.keys()) src.stop();
      voices.clear();
      rotation.clear();
      recent.length = 0;
    },
    detail(S, name, t, arg) {
      if (!api.enabled || !api.details || !context || S.ac !== context || !Settings.sound) return;
      // Cinematics and the library can play this cue in isolation. During
      // ultimates, land() owns the single accent on the actual finishing blow.
      if (name === 'ultBoom') {
        if (arg?.audition || typeof App === 'undefined' || !finish[App.F?.act?.id]) layer(ember, t, 'blast');
        return;
      }
      const cue = cues.get(name);
      if (!cue || !Number.isFinite(t)) return;
      const {family, clips, gain, rate, limit} = cue;
      const scale = Number.isFinite(arg?.g) ? Math.max(0, Math.min(1, arg.g)) : 1;
      if (!scale) return;
      // A cue can arrive early (wind-ups) or out of order (counter hits).
      // Thin only the added layers, using their scheduled times, never the
      // order of callbacks. Leave the live timing sounds at full strength.
      let nearby = 0;
      for (let i = recent.length - 1; i >= 0; i--) {
        const e = recent[i], distance = Math.abs(e.time - t);
        if (e.time < context.currentTime - .6) { recent.splice(i, 1); continue; }
        if (family === e.family && distance < Math.min(.11, limit * .46)) return;
        if (distance < .08) nearby++;
      }
      if (nearby >= 4) return;
      const count = rotation.get(name) || 0;
      const buffer = api.buffers.get(clips[count % clips.length]);
      if (!buffer) return;
      rotation.set(name, count + 1);
      const streak = name === 'guardClean' && Number.isFinite(arg) ? Math.min(4, Math.max(0, arg - 1)) : 0;
      const speed = rate * variation[count % variation.length] * (1 + streak * .05);
      const start = t + .008, duration = Math.min(limit, buffer.duration / speed);
      const src = context.createBufferSource(), vol = context.createGain();
      src.buffer = buffer;
      src.playbackRate.value = speed;
      const amount = gain * scale / Math.sqrt(1 + nearby);
      vol.gain.setValueAtTime(amount, start);
      vol.gain.setValueAtTime(amount, start + duration * .62);
      vol.gain.linearRampToValueAtTime(0, start + duration);
      src.connect(vol);
      vol.connect(bus);
      recent.push({family, time:t});
      voices.set(src, {group:'detail', time:t});
      src.onended = () => voices.delete(src);
      src.start(start);
      src.stop(start + duration);
    },
    land({act, blow, grade, evaded}) {
      if (!api.enabled || !context || !Settings.sound || !finish[act.id]) return;
      if (blow !== act.blows[act.blows.length - 1] || played.has(act)) return;
      if (act.actor.side === 'hero' && (evaded || blow.parried || (grade !== 'clean' && grade !== 'good'))) return;
      played.add(act);
      layer(finish[act.id], context.currentTime, 'blast');
    },
  };

  // Keep the original audio clock (including slow-motion and lookahead).
  // Avoid stacking a second blast on a finisher, or a roar on its own echo.
  function layer(parts, t, group, scale = 1) {
    const gap = group === 'voice' ? .85 : .38;
    for (const active of voices.values()) {
      if (active.group === group && Math.abs(active.time - t) < gap) return;
    }
    for (const [key, gain, rate, delay] of parts) {
      const buffer = api.buffers.get(key);
      if (!buffer) continue;
      const src = context.createBufferSource(), vol = context.createGain();
      src.buffer = buffer;
      src.playbackRate.value = rate;
      vol.gain.value = gain * scale;
      src.connect(vol);
      vol.connect(bus);
      voices.set(src, { group, time: t });
      src.onended = () => voices.delete(src);
      src.start(t + delay);
    }
  }
  function attach(name, parts, group) {
    const original = SOUNDS[name];
    if (!original) return;
    SOUNDS[name] = function(S, t, arg) {
      const result = original.call(this, S, t, arg);
      if (api.enabled && context && S.ac === context && Settings.sound &&
          (name !== 'cbRoar' || arg?.detonation)) {
        layer(parts, t, group, Math.min(1, arg?.g ?? 1));
      }
      return result;
    };
  }
  for (const [name, part] of Object.entries(calls)) attach(name, [[...part, .045]], 'voice');
  for (const [name, parts] of Object.entries(blasts)) attach(name, parts, 'blast');
  return api;
})();
