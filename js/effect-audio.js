'use strict';
// Sound recordings. Keep each event on Sfx's clock, including the real-time
// counter schedule and the stretched clock used by enemy wind-ups.
// Each layer is [clip or rotating clips, level, playback rate, delay in seconds].
const EffectAudio = {
  enabled: true, buffers: new Map(), voices: new Set(), rotation: new Map(),
  prepare(ac) {
    if (typeof CombatAccents !== 'undefined') {
      this.buffers = CombatAccents.buffers;
      this.ready = CombatAccents.ready;
      return;
    }
    if (this.ready || typeof EFFECT_CLIPS === 'undefined') return;
    this.ready = Promise.all(Object.entries(EFFECT_CLIPS).map(async ([name, data]) => {
      try {
        const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : Uint8Array.from(atob(data), c => c.charCodeAt(0));
        this.buffers.set(name, await ac.decodeAudioData(bytes.buffer));
      } catch (e) { console.warn('Using original effects for', name, e.message); }
    }));
  },
  stop() {
    for (const voice of this.voices) voice.stop();
    this.voices.clear();
  },
  play(name, S, t, arg) {
    if (!this.enabled) return false;
    const layers = this.cues[name], count = this.rotation.get(name) || 0;
    const clips = layers.map(([id]) => this.buffers.get(Array.isArray(id) ? id[count % id.length] : id));
    if (clips.some(b => !b)) return false;
    this.rotation.set(name, count + 1);
    const stretch = S.k || 1;
    // Consecutive perfect blocks still climb, including each fighter's response.
    const climb = this.streak.has(name) ? 2 ** (Math.min(4, Math.max(0, (arg || 1) - 1)) / 6) : 1;
    const variation = this.vary.has(name) ? S.vary(0.035) : 1;
    layers.forEach(([, level, rate = 1, delay = 0], i) => {
      const voice = S.ac.createBufferSource(), gain = S.ac.createGain();
      voice.buffer = clips[i];
      voice.playbackRate.value = rate * climb * variation / stretch;
      gain.gain.value = level;
      voice.connect(gain); gain.connect(S.out);
      this.voices.add(voice);
      voice.onended = () => this.voices.delete(voice);
      voice.start(t + delay * stretch);
    });
    return true;
  },
  streak: new Set(['guardClean','guardVoiceMage','guardVoiceArcher','guardVoiceDuelist','guardVoiceHealer']),
  vary: new Set(['dash','whoosh','step','hitClean','hitGood','hurt','guardGood','thud','hop','ffPad','hoof','rock','gPound','gWhoosh','twang','skate']),
  cues: {
    // Movement, attack grades, blocks and counters.
    step: [[['step1','step2','step3','step4'],.34]],
    dash: [['flap',.39,1.65],['step2',.28,1.15]],
    hop: [['flick',.34,1.23],['flap',.23,2]],
    whoosh: [[['slice','slash'],.43],['sweep',.23,1.72]],
    windA: [['flick',.24,1.45]], windB: [['slash',.31,1.32]],
    windC: [['sweep',.39,1.16],['ting',.16,1.2,.14]],
    hitMiss: [['knock',.34,.87]],
    hitGood: [[['chop','punch'],.94],['knick',.4,1.12]],
    hitClean: [[['punch','chop'],1.07],['pierce',.68,1.18],['parry2',.36,1.32]],
    crit: [['impact',.79,1.15],['clang',.4,1.38]],
    hurt: [[['body','drop'],.96,1.1],['hit',.51,.9]],
    thud: [['body',.86,.79]], down: [['drop',.99,.83],['metal',.34,.82,.12]],
    guardTap: [['buckle',.19,1.56]],
    guardGood: [[['block','block2'],.92,.9],['punch',.54,.9]],
    guardClean: [[['parry','parry2'],.96],['body',.53,1.4]],
    guardFull: [['clang',.76,.71],['bell',.27,1.18,.04]],
    guardVoiceHero: [['fire',.24,1.25]], guardVoiceMage: [['crystals',.29,1.15]],
    guardVoiceDuelist: [['ting',.26,1.34]], guardVoiceArcher: [['bow',.32,1.12]],
    guardVoiceHealer: [['bell',.25,.93]],
    cxHitHero: [['impact',.97],['blast',.61,1.26]],
    cxHitDuelist: [['clang',.7,1.12],['stab',.87],['ice',.43,1.32]],
    cxHitArcher: [['stick',.95],['shot',.62,.84],['sweep',.31,1.5]],
    cxHitHealer: [['bell',.55,.68],['glass',.46],['thunder',.55,1.3]],
    cxHitMage: [['thunder',.82],['ice',.68]],
    // Hero, duelist, archer and lantern.
    ignite: [['fire',.75],['flint',.35,1.1]], introBurn: [['blast',.47,.88],['embers',.18,1.8,.21]],
    flare: [['ting',.31,1.26],['flint',.33,1.46]],
    crack: [['break',.78],['snap',.51,.94]],
    ultBoom: [['thunder',.97,.78],['blast',.61,1,.045]],
    brace: [['block',.56,.78],['buckle',.32,1,.05]],
    brSkid: [['skid',.51]], brBurst: [['fire',.65,1.36],['break',.62,1.21]],
    sbPlant: [['freeze',.58,1.45],['stone',.33,.93]],
    sbWall: [['blast',.52,.78],['fire',.39,.91,.12]],
    skate: [['skid',.32,1.34],['crystals',.19,1.62]],
    ting: [['ting',.31]], dPush: [['skid',.55,1.43],['step4',.45]],
    dStop: [['skid',.51,1.18],['ice',.26,1.7]],
    draw: [['draw',.4,.95]], twang: [['bow',.57,1.16],['shot',.34,1.3]],
    pcRip: [['sweep',.48,1.35],['slash',.21,1.05]],
    pcPin: [['stick',.81,.81],['bow',.33,1.3]],
    bell: [['bell',.49,.62],['knock',.18]],
    hpSwing: [['sweep',.42,1.14],['ting',.22,.75]],
    hpComet: [['fire',.52,1.18],['glass',.36,1.25]],
    hpDome: [['bell',.47,.76],['wind',.27,1.72]],
    // Spell impacts and elemental motion. Leave hold-dependent charges on the fight clock.
    lance: [['slice',.43],['crystals',.28,1.44]],
    frost: [['ice',.55,1.42],['snap',.35]], storm: [['thunder',.66],['zap',.41,1.21]],
    zap: [['static',.37,1.71],['pierce',.28,1.31]],
    splash: [['water',.59,1.32]], rock: [['stone',.69,1.28],['clack',.41,.88]],
    gust: [['sweep',.44,1.13]], shell: [['gravel',.45],['stone',.44,1.35,.16]],
    hbShatter: [['ice',.72],['glass',.34,1.12]],
    rtCrash: [['water',.73,.76],['thunder',.41,.91]],
    csBolt: [['zap',.5,1.32],['thunder',.59,1.26]],
    flBurst: [['blast',.63,1.16],['flint',.42]],
    mgLanceThrow: [['sweep',.39,1.55],['crystals',.31,1.7]],
    mgFreeze: [['ice',.48,.89],['crystals',.26,1.2]],
    mgNetPull: [['static',.42,1.25],['sweep',.33,1.34]],
    mgWardChip: [['gravel',.36,1.56],['knick',.3]],
    mgWardBreak: [['break',.68,.91],['stone',.6,.93]],
    mgFlick: [['flick',.4,1.16]],
    // Menus and travel.
    uiMove: [['tick',.12,1.52]], ui: [['click',.24,1.06],['chink',.13,.9,.016]],
    uiBack: [['knock',.2,1.28],['flick',.11,1.41]],
    deny: [['knock',.32,.85],['knock',.25,.7,.087]],
    coin: [['coin',.31,1.31]], buy: [['coin',.29,.92],['knock',.18,1,.14]],
    equip: [['fit',.29,1.12],['buckle',.18,1.32,.08]],
    unequip: [['lock',.24,.9],['knock',.15,.84,.1]],
    tab: [['page',.16,1.52],['tick',.12]], pickup: [['lock',.17,1.36]],
    pages: [['page',.25]], cardIn: [['page',.25,1.4],['knock',.14,1.12,.08]],
    mapGo: [['step3',.33],['page',.19,1.26,.05]],
    chest: [['lid',.49],['latch',.33,.94,.21],['coin',.37,1,.26],['bell',.22,1.28,.39]],
    itemHeal: [['bottle',.37],['bell',.27,.92,.13]],
    itemFocus: [['bottle',.31,1.18],['crystals',.25,1.3,.09]],
    itemClear: [['bottle',.33,.93],['water',.27,1.6,.12]],
    anvil: [['anvil',.23]], temper: [['hammer',.39],['bell',.21,1.16,.1]],
    forge: [['hammer',.41,.9],['anvil',.38,1.13,.23],['flint',.23,1.2,.28]],
    salvage: [['metal',.33,.78],['coin',.22,1.26,.17]],
    campFire: [['embers',.22],['fire',.15,.72]],
    wipe: [['blade',.36,1.48],['fire',.25,1.44]],
    // Field enemies.
    gWhoosh: [['sweep',.56,.82]], gPound: [['impact',.79,.84],['stone',.56]],
    hoof: [[['step2','step4'],.48,.88],['knock',.32,1.28]],
    sbRoar: [['roar',.62,1.28]], sbSnap: [['snap',.52,.79],['chop',.5,1.2]],
    sbPlates: [['metal',.38,.68],['block',.32,.73,.11]],
    sbSlam: [['stone',.66,.81],['impact',.63,.88]],
    tSnort: [['snort',.56,1.4]], dFlap: [['flap',.48]],
    dDive: [['sweep',.55,.82],['flap',.36,1.2,.13]],
    ffPad: [[['step1','step3'],.22,1.3]], ffGrowl: [['growl',.49,1.63]],
    ffLeap: [['flap',.39,1.42],['bark',.24,1.31]],
    ffThud: [['drop',.54,1.21],['skid',.27,1.22]],
    ffHowl: [['howl',.49,.84]], dScreech: [['shriek',.39,.83]],
    sbHiss: [['hiss',.37,.81],['rattle',.24,.87]],
    gRumble: [['rumble',.53,1.41],['gravel',.32,.72,.14]],
    // The Chain Warden, Chain Gang and Moon Reaper.
    cwdStep: [[['step2','step4'],.38,.73],['link',.22,.87,.04]],
    cwdRattle: [['chain',.38,1.18],['metal',.25,.82,.13]],
    cwdDrag: [['drag',.36,.96],['chain',.23,.72,.11]],
    cwdWhip: [['snap',.62],['chain',.5,1.23],['sweep',.4,1.8]],
    cwdDrop: [['block',.45,.83],['chain',.44,.9,.02]],
    cwdLift: [['link',.26],['chain',.36,1,.08]],
    cwdHeave: [['flap',.46,.98],['metal',.24,.8,.06]],
    cwdShut: [['link',.19],['block',.59,.8,.14],['latch',.43,.91,.14]],
    cwdSpring: [['buckle',.36],['bow',.29,.84],['link',.19,1.1,.04]],
    cgnPick: [['link',.34],['metal',.23,.79,.08]],
    cgnBoth: [['chain',.43,1.12],['step1',.36,.87,.04],['step4',.31,.94,.12]],
    cgnTight: [['snap',.45,.87],['chain',.35,1.41]],
    cgnTrip: [['skid',.4],['drop',.6,.93,.12],['metal',.32,1,.15]],
    mrpDraw: [['drag',.39,1.5],['blade',.28,1.24,.12]],
    mrpThrow: [['sweep',.49,1.13],['blade',.29,1.33]],
    mrpLeap: [['body',.58,1.2],['flap',.42,1.22],['skid',.28]],
    mrpQuake: [['impact',.66,.84],['rumble',.64,1.42],['gravel',.33,.74,.28]],
    mrpRise: [['rumble',.42,.91],['wind',.28,.98,.24]],
    mrpClank: [['hammer',.48,.77],['anvil',.24,.86,.16],['link',.2,.89,.25]],
    mrpSit: [['drop',.6,.87],['lock',.21,.74,.12]],
    // Frozen Bearer and the breaking ice.
    fbStep: [[['step2','step4'],.44,.73],['ice',.18,1.62]],
    fbWhoosh: [['flap',.38],['sweep',.42,.87]],
    fbScrape: [['drag',.39,.85],['ice',.22,1.38]],
    fbSlam: [['impact',.77,.89],['freeze',.48,1.16]],
    fbIce: [['ice',.45],['crystals',.23,.92,.06]],
    fbChime: [['bell',.31,.88]], fbFlare: [['fire',.51],['crystals',.27]],
    fbSkid: [['skid',.51,.82],['ice',.34,1.36]],
    fbSpin: [['sweep',.42,.91],['blade',.28,.93,.07]],
    fbHurlGo: [['flap',.47,.82],['blade',.39,.96]],
    fgCrash: [['thunder',.69,.86],['freeze',.6,.84],['ice',.38,1.14,.09]],
    fgCrack: [['freeze',.62,1.3]], fgGroan: [['rumble',.4,.9],['drag',.23,.52]],
    fgShatter: [['break',.53],['ice',.59,.84],['freeze',.48,1.12,.045]],
    fgSplash: [['water',.67,.68],['thunder',.44,.64]],
    fgBoom: [['body',.78,.62],['rumble',.35,1.4]],
    fgShard: [['flick',.29,1.3],['crystals',.26,1.38,.07]],
    fgFreeze: [['ice',.38,.89],['hiss',.26,1.15]],
    fgRumble: [['rumble',.49,1.1],['water',.28,.68,.21]],
    fgRush: [['flap',.38,.81],['water',.32,.89]],
    fgSteam: [['hiss',.47],['water',.29,1.4]],
    fgFlare: [['fire',.46],['slice',.41]], fgGlint: [['ting',.23,1.19]],
    // Cinder Beetle and Bell Wardens.
    cbStep: [['mandible',.23,1.45],['knock',.19,1.23]],
    cbGrind: [['rattle',.36,.9],['gravel',.24,.89]],
    cbScrape: [['skid',.33],['mandible',.23]],
    cbFizz: [['hiss',.28,1.37],['embers',.16,2.4]],
    cbPop: [['snap',.32,1.24],['flint',.29,1.5]],
    cbFlare: [['fire',.42,1.23],['rattle',.2,1.64]],
    cbWhoosh: [['flap',.41,1.53]], cbBurstHit: [['break',.54],['flint',.38]],
    cbHiss: [['hiss',.37,1.22]], cbClack: [['mandible',.39,.8],['knick',.27]],
    cbJet: [['blast',.49,1.16],['hiss',.31]],
    cbWhump: [['punch',.58,.74],['fire',.43]],
    cbSizzle: [['hiss',.33,1.26],['embers',.21,2.6]],
    cbCrack: [['break',.44,1.31],['mandible',.34,1.18]],
    cbRumble: [['rumble',.4,1.63],['rattle',.22,1.1]],
    cbShake: [['rattle',.42,1.27],['gravel',.21,1.14]],
    bwStep: [[['step1','step3'],.33,.82],['link',.15,.77,.04]],
    bwSwish: [['sweep',.37,1.16],['ting',.16,.81,.09]],
    bwClank: [['block',.51,.76],['anvil',.29,.8]],
    bwClap: [['parry2',.48,.88],['body',.39,1.31]],
    bwCrash: [['clang',.47,.55],['drop',.59,.82],['metal',.31,.71,.12]],
  },
};

// Install after the character and enemy files. Until a whole cue is ready,
// the original sound still answers immediately, including on the first click.
for (const name of Object.keys(EffectAudio.cues)) {
  const original = SOUNDS[name];
  if (!original) continue;
  SOUNDS[name] = function (S, t, arg) {
    if (!EffectAudio.play(name, S, t, arg)) return original.call(this, S, t, arg);
  };
}
