'use strict';
// Plan 33's twenty new moves, as the VFX generator's input (js/vfxgen.js). Each is the move's timeline in plain beats: what
// happens when, where, and how heavy. The designs themselves (presses, effects on the fight, why) are in
// docs/plan/33-new-moves.md; times here are seconds from the move's start, matching the press beats there.
// Open one live: tools/vfxgen.html?move=hero.backdraft
const VG_MOVES = {
  // ---------------------------------------------------------------- hero: a press per slash, fire
  'hero.backdraft': { name: 'Backdraft', who: 'hero', el: 'fire', size: 'skill', seed: 3, beats: [
    { at: 0.0, do: 'gather', on: 'target', dur: 0.75, w: 0.5, style: 'heat' },          // the fire round the enemy is sucked off it ...
    { at: 0.1, do: 'gather', on: 'self', dur: 0.65, w: 0.7, style: 'heat' },            // ... into his blade
    { at: 0.9, do: 'strike', w: 0.6, arc: [170, 15], style: 'heavy' },                   // press 1: a level cut
    { at: 1.35, do: 'strike', w: 1.1, arc: [-20, 160], style: 'smear' },                 // press 2: the backhand that lets it out
    { at: 1.38, do: 'burst', w: 1.1, r: 34, style: 'star+ring' },
    { at: 1.4, do: 'floor', style: 'scorch' },
    { at: 1.6, do: 'status', id: 'stun' },
  ] },
  'hero.wildfire': { name: 'Wildfire Relay', who: 'hero', el: 'fire', size: 'skill', seed: 5, foes: 3, beats: [
    { at: 0.45, do: 'strike', w: 0.5, arc: [140, -50], style: 'heavy' },
    { at: 0.75, do: 'strike', w: 0.5, arc: [-150, 70], style: 'heavy' },
    { at: 1.15, do: 'strike', w: 0.9, arc: [110, -80], style: 'smear' },                 // press 3: the brand
    { at: 1.2, do: 'floor', style: 'scorch' },
    { at: 1.45, do: 'shot', on: 'all', from: 'target', fdx: 0, fdy: -14, dy: -14, fly: 0.24, arc: 18, kind: 'orb', w: 0.5 },   // the fire leaps to the others
    { at: 1.72, do: 'floor', on: 'all', style: 'scorch' },
    { at: 1.8, do: 'status', on: 'all', id: 'burn' },
  ] },
  'hero.hearthguard': { name: 'Hearthguard', who: 'hero', el: 'fire', size: 'skill', seed: 2, beats: [
    { at: 0.05, do: 'gather', on: 'self', dur: 0.45, w: 0.6, style: 'heat' },
    { at: 0.55, do: 'floor', on: 'self', style: 'crack', w: 0.8 },                       // press 1: the sword planted
    { at: 0.58, do: 'impact', on: 'self', dy: 0, w: 0.8 },
    { at: 1.05, do: 'part', on: 'party', part: 'vgRing', o: { dy: -20, life: 0.6, r0: 6, r1: 24, upright: true, rv: 1.5, w: 3, pal: 'fire' } },   // press 2: the ring flares round everyone
    { at: 1.05, do: 'part', on: 'party', part: 'tongues', o: { dy: 0, w: 14, n: 6, h: 14, life: 0.9, spread: 0.4 } },
    { at: 1.15, do: 'status', on: 'party', id: 'protect' },
  ] },
  'hero.furnace': { name: 'Furnace Heart', who: 'hero', el: 'fire', size: 'ult', seed: 7, foes: 3, beats: [
    { at: 0.0, do: 'screen', kind: 'dusk', dur: 3.6 },
    { at: 0.2, do: 'gather', on: 'self', dur: 0.9, w: 1, style: 'heat' },               // charge keys
    { at: 1.15, do: 'floor', on: 'self', style: 'crack', w: 1.2 },                       // the sword driven in: the floor splits ...
    { at: 1.3, do: 'floor', on: 'all', style: 'crack', w: 1 },                           // ... out under every enemy
    { at: 1.6, do: 'dash', on: 'all' },
    { at: 1.65, do: 'strike', on: 'all', w: 0.7, arc: [150, -40], style: 'heavy' },      // cut keys, racing between them
    { at: 1.95, do: 'strike', on: 'all', w: 0.7, arc: [-160, 60], style: 'heavy' },
    { at: 2.25, do: 'strike', on: 'all', w: 0.9, arc: [120, -70], style: 'smear' },
    { at: 2.8, do: 'burst', on: 'all', w: 1.4, r: 36, style: 'pillar' },                 // the cracks erupt
    { at: 2.8, do: 'screen', kind: 'flash', dur: 0.12, a: 0.35 },
    { at: 3.0, do: 'status', on: 'all', id: 'burn' },
  ] },

  // ---------------------------------------------------------------- mage: keys first, then the spell plays itself
  'mage.stonewaltz': { name: 'Stone Waltz', who: 'mage', el: 'earth', size: 'skill', seed: 4, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 0.95, w: 0.6, style: 'rune' },             // keys: a stone rises for each
    { at: 1.0, do: 'shot', kind: 'chip', fly: 0.2, arc: 14, w: 0.4 },
    { at: 1.14, do: 'shot', kind: 'chip', fly: 0.2, arc: 22, w: 0.4 },
    { at: 1.26, do: 'shot', kind: 'chip', fly: 0.2, arc: 8, w: 0.4 },
    { at: 1.55, do: 'shot', kind: 'orb', fly: 0.26, arc: 30, w: 1.0 },                   // the big one, a beat late
    { at: 1.82, do: 'floor', style: 'crack', el: 'earth', w: 0.8 },
    { at: 1.95, do: 'status', id: 'vuln' },
  ] },
  'mage.dreambubble': { name: 'Dream Bubble', who: 'mage', el: 'water', size: 'skill', seed: 6, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 0.8, w: 0.5, style: 'rune' },
    { at: 0.85, do: 'shot', kind: 'bubble', fly: 0.32, arc: 16, hit: false },
    { at: 0.95, do: 'shot', kind: 'bubble', fly: 0.3, arc: 26, hit: false },
    { at: 1.05, do: 'shot', kind: 'bubble', fly: 0.28, arc: 8, hit: false },
    { at: 1.3, do: 'part', part: 'vgRing', o: { dy: -22, life: 1.5, r0: 6, r1: 24, upright: true, rv: 1.05, w: 2, pal: 'water' } },   // the bubbles merge round it
    { at: 1.35, do: 'heal', on: 'target', el: 'water' },
    { at: 1.5, do: 'status', id: 'sleep' },
    { at: 2.75, do: 'burst', w: 0.3, r: 18, style: 'ring' },                              // the bubble pops
  ] },
  'mage.ribbongale': { name: 'Ribbon Gale', who: 'mage', el: 'wind', size: 'skill', seed: 8, foes: 3, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 0.8, w: 0.6, style: 'rune' },
    { at: 0.95, do: 'part', on: 'all', part: 'vgSpiral', o: { dy: 4, life: 0.9, h: 48, r: 14, strands: 3, turns: 2, spin: 9, pal: 'wind' } },
    { at: 1.3, do: 'impact', on: 'all', w: 0.6, bits: 'leaf' },
    { at: 1.35, do: 'impact', on: 'all', w: 0.3, el: 'earth', bits: 'chip', dy: -30 },     // grit thrown in their eyes
    { at: 1.5, do: 'status', on: 'all', id: 'blind' },
  ] },
  'mage.snowglobe': { name: 'Snow Globe', who: 'mage', el: 'frost', size: 'ult', seed: 9, foes: 3, beats: [
    { at: 0.0, do: 'screen', kind: 'dusk', dur: 3.9, el: 'storm' },
    { at: 0.1, do: 'gather', on: 'self', dur: 1.2, w: 1, style: 'rune' },               // five keys
    { at: 1.35, do: 'part', on: 'foes', part: 'vgDome', o: { dy: 4, life: 1.45, r: 78, rv: 0.72, crackAt: 0.95, pal: 'frost' } },   // the glass dome comes down over them
    { at: 1.5, do: 'part', on: 'foes', part: 'vgBits', o: { dy: -70, life: 1.3, n: 40, shape: 'mote', speed: 30, dx: 0, dy: 1, spread: 1, grav: 20, w: 120, h: 20, sway: 3, pal: 'frost' } },   // a snowstorm inside
    { at: 1.8, do: 'part', on: 'all', part: 'vgBolt', o: { from: 'foes', fdx: 0, fdy: -70, dy: -24, life: 0.25, pal: 'storm' } },
    { at: 2.2, do: 'part', on: 'all', part: 'vgBolt', o: { from: 'foes', fdx: 20, fdy: -66, dy: -18, life: 0.25, pal: 'storm' } },
    { at: 2.75, do: 'break', on: 'foes', dy: -30, el: 'frost' },                          // she taps the glass: it cracks and bursts
    { at: 2.8, do: 'burst', on: 'all', w: 1.3, r: 30, style: 'bloom' },
    { at: 3.0, do: 'status', on: 'all', id: 'frozen' },
  ] },

  // ---------------------------------------------------------------- duelist: SWEEP builds Marks, KEYS spend them
  'duelist.reflet': { name: 'Reflet', who: 'duelist', el: 'steel', size: 'skill', seed: 3, foes: 3, beats: [
    { at: 0.25, do: 'floor', style: 'skate' },
    { at: 0.3, do: 'dash' },
    { at: 0.55, do: 'strike', w: 0.5, style: 'needle', ang: -8 },                        // sweep 1
    { at: 0.66, do: 'strike', on: 'all', w: 0.3, style: 'needle', ang: 8, el: 'ice' },    // his reflection cuts the others
    { at: 0.95, do: 'strike', w: 0.6, style: 'thin', arc: [-150, 60] },                  // sweep 2
    { at: 1.06, do: 'strike', on: 'all', w: 0.3, style: 'thin', arc: [150, -60], el: 'ice' },
  ] },
  'duelist.salchow': { name: 'Salchow', who: 'duelist', el: 'steel', size: 'skill', seed: 5, beats: [
    { at: 0.2, do: 'floor', style: 'skate' },
    { at: 0.55, do: 'strike', w: 0.4, style: 'thin', arc: [160, 20] },                   // sweep 1
    { at: 0.8, do: 'strike', w: 0.4, style: 'thin', arc: [-170, -20] },                  // sweep 2, the spin
    { at: 1.3, do: 'strike', w: 0.8, style: 'needle', ang: 70, dy: -30 },                // sweep 3: down from the top of the jump
    { at: 1.32, do: 'burst', w: 0.5, r: 18, style: 'star+lines' },
    { at: 1.5, do: 'floor', style: 'skate', dx: 20 },                                    // lands behind it and glides out
    { at: 1.55, do: 'status', id: 'blind' },
  ] },
  'duelist.ovation': { name: 'Ovation', who: 'duelist', el: 'steel', size: 'skill', seed: 2, beats: [
    { at: 0.2, do: 'dash' },
    { at: 0.4, do: 'strike', w: 0.4, style: 'needle', ang: -20, hang: 1.0 },              // keys: each cut hangs in the air
    { at: 0.55, do: 'strike', w: 0.4, style: 'needle', ang: 25, hang: 1.0 },
    { at: 0.7, do: 'strike', w: 0.4, style: 'needle', ang: -60, hang: 1.0 },
    { at: 1.0, do: 'burst', w: 0.8, r: 22, style: 'shatter', el: 'gold' },              // the flick: the Marks burst into gold
    { at: 1.3, do: 'screen', kind: 'lines', on: 'self', dur: 0.5, el: 'gold' },          // he bows
    { at: 1.4, do: 'status', on: 'party', id: 'bless', el: 'gold' },
  ] },
  'duelist.finalbow': { name: 'Final Bow', who: 'duelist', el: 'steel', size: 'ult', seed: 7, foes: 3, beats: [
    { at: 0.0, do: 'screen', kind: 'dusk', dur: 3.5, el: 'ice' },
    { at: 0.3, do: 'gather', on: 'self', dur: 0.5, style: 'glint' },
    { at: 0.6, do: 'floor', on: 'all', style: 'skate' },                                 // the field turns to a rink
    { at: 0.9, do: 'dash', on: 'all' },
    { at: 1.0, do: 'strike', on: 'all', w: 0.5, style: 'needle', ang: -15, hang: 2.6 },  // keys: cuts hang round every enemy
    { at: 1.3, do: 'strike', on: 'all', w: 0.5, style: 'needle', ang: 40, hang: 2.6 },
    { at: 1.6, do: 'strike', on: 'all', w: 0.5, style: 'needle', ang: -55, hang: 2.6 },
    { at: 1.9, do: 'strike', on: 'all', w: 0.5, style: 'needle', ang: 80, hang: 2.6 },
    { at: 2.6, do: 'break', on: 'all' },                                                 // the flick, his back to them
    { at: 2.62, do: 'burst', on: 'all', w: 1.2, r: 28, style: 'star+lines' },
  ] },

  // ---------------------------------------------------------------- archer: hold, let go on the notch
  'archer.briar': { name: 'Briar Shot', who: 'archer', el: 'leaf', size: 'skill', seed: 4, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 0.8, w: 0.5, style: 'tension' },
    { at: 0.85, do: 'shot', fly: 0.18, w: 0.5, el: 'thorn' },
    { at: 1.1, do: 'part', part: 'vgSpiral', o: { dy: 2, life: 1.1, h: 40, r: 10, strands: 2, turns: 1.6, spin: 1.2, vine: true, taper: true, grow: 0.35, pal: 'thorn' } },   // the seed sprouts and wraps it
    { at: 1.55, do: 'burst', w: 0.4, r: 16, style: 'bloom', el: 'thorn' },              // the briar flowers
    { at: 1.7, do: 'status', id: 'poison' },
  ] },
  'archer.lingering': { name: 'Lingering Arrow', who: 'archer', el: 'leaf', size: 'skill', seed: 6, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 0.7, w: 0.5, style: 'tension' },
    { at: 0.75, do: 'shot', fly: 0.18, w: 0.6 },                                         // let go: the first arrow lands now
    { at: 0.8, do: 'shot', fly: 0.42, dy: -78, arc: 40, hit: false, el: 'wind' },        // ... and a second climbs over it ...
    { at: 1.25, do: 'strike', style: 'needle', w: 0.4, ang: 90, dy: -66, hang: 2.35, el: 'wind' },   // ... and waits there, pointing down
    { at: 1.3, do: 'aura', on: 'target', kind: 'wind', dur: 1.0, el: 'wind' },
    { at: 2.35, do: 'shot', from: 'target', fdx: 0, fdy: -70, fly: 0.1, w: 0.8 },        // the enemy moves: it drops on it by itself
  ] },
  'archer.flare': { name: 'Flare Arrow', who: 'archer', el: 'leaf', size: 'skill', seed: 2, foes: 3, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 0.6, w: 0.4, style: 'tension' },
    { at: 0.65, do: 'shot', on: 'foes', fly: 0.36, dy: -95, arc: 20, hit: false, el: 'lantern' },
    { at: 1.01, do: 'burst', on: 'foes', dy: -95, w: 0.6, r: 20, style: 'flare', el: 'lantern' },   // it bursts high and lights them up
    { at: 1.3, do: 'status', on: 'all', id: 'vuln' },
  ] },
  'archer.wildwood': { name: 'Wildwood', who: 'archer', el: 'leaf', size: 'ult', seed: 9, foes: 3, beats: [
    { at: 0.0, do: 'screen', kind: 'dusk', dur: 3.8 },
    { at: 0.1, do: 'gather', on: 'self', dur: 0.9, w: 0.8, style: 'tension' },           // charge keys
    { at: 1.05, do: 'shot', on: 'all', fly: 0.18, dx: -16, dy: 0, arc: 30, hit: false },  // arrows planted round each of them
    { at: 1.2, do: 'shot', on: 'all', fly: 0.18, dx: 16, dy: 0, arc: 30, hit: false },
    { at: 1.4, do: 'part', on: 'all', part: 'vgSpiral', o: { dy: 2, life: 1.4, h: 58, r: 16, strands: 3, turns: 2, spin: 1.5, vine: true, taper: true, grow: 0.5, pal: 'leaf' } },   // a thicket grows and closes
    { at: 2.3, do: 'shot', on: 'foes', fly: 0.22, w: 0.9, hit: false },                  // the last arrow, at the heart of it
    { at: 2.55, do: 'burst', on: 'all', w: 1.3, r: 30, style: 'bloom', el: 'thorn' },
    { at: 2.55, do: 'screen', kind: 'flash', dur: 0.12, a: 0.3, el: 'thorn' },
    { at: 2.8, do: 'status', on: 'all', id: 'poison' },
  ] },

  // ---------------------------------------------------------------- healer: the bell calls, you answer in rhythm
  'healer.clearnote': { name: 'Clear Note', who: 'healer', el: 'lantern', size: 'skill', seed: 3, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 0.9, w: 0.5, style: 'chime' },
    { at: 1.0, do: 'shot', on: 'ally', kind: 'note', fly: 0.3, arc: 20, hit: false },
    { at: 1.3, do: 'heal', on: 'ally' },
    { at: 1.35, do: 'part', on: 'ally', part: 'vgBits', o: { dy: -24, life: 0.9, n: 10, shape: 'chip', speed: 40, dx: 0, dy: -1, spread: 1.2, grav: -50, w: 14, pal: 'thorn' } },   // the harm lifts off them
    { at: 1.45, do: 'status', on: 'ally', id: 'shell' },
  ] },
  'healer.offkey': { name: 'Off-Key', who: 'healer', el: 'lantern', size: 'skill', seed: 5, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 0.8, w: 0.4, style: 'chime' },
    { at: 0.9, do: 'shot', kind: 'note', fly: 0.28, arc: 30, w: 0.4, el: 'storm' },      // a sour note
    { at: 1.2, do: 'strike', w: 0.5, style: 'chime', el: 'storm' },
    { at: 1.3, do: 'part', part: 'vgRing', o: { dy: -34, life: 0.5, r0: 4, r1: 14, upright: true, rv: 0.5, w: 1, pal: 'storm' } },
    { at: 1.45, do: 'status', id: 'confused' },
  ] },
  'healer.rally': { name: 'Rally Song', who: 'healer', el: 'lantern', size: 'skill', seed: 4, beats: [
    { at: 0.0, do: 'gather', on: 'self', dur: 1.0, w: 0.5, style: 'chime' },             // four quick notes
    { at: 1.05, do: 'shot', on: 'ally', kind: 'note', fly: 0.3, arc: 24, hit: false },
    { at: 1.35, do: 'part', on: 'ally', part: 'vgLantern', o: { dy: -8, life: 1.4, rise: 22, pal: 'lantern' } },
    { at: 1.4, do: 'part', on: 'ally', part: 'vgShaft', o: { dy: 2, life: 0.6, n: 1, h: 50, sw: 4, pal: 'lantern' } },   // a column of warm light through them
    { at: 1.45, do: 'part', on: 'ally', part: 'vgBits', o: { dy: -10, life: 1.0, n: 8, shape: 'ember', speed: 26, dx: 0, dy: -1, spread: 0.6, grav: -40, w: 12, pal: 'fire' } },   // Focus: embers, like the ones under their health
    { at: 1.5, do: 'aura', on: 'ally', kind: 'motes', dur: 1.2 },
  ] },
  'healer.choir': { name: 'Lantern Choir', who: 'healer', el: 'lantern', size: 'ult', seed: 8, foes: 3, beats: [
    { at: 0.0, do: 'screen', kind: 'dusk', dur: 4.1 },
    { at: 0.1, do: 'gather', on: 'self', dur: 1.3, w: 0.8, style: 'chime' },             // five keys
    { at: 1.4, do: 'part', on: 'party', part: 'vgLantern', o: { dy: -10, life: 2.4, rise: 50, pal: 'lantern' } },
    { at: 1.55, do: 'part', on: 'all', part: 'vgLantern', o: { dy: -40, life: 2.2, rise: 30, pal: 'lantern' } },
    { at: 2.3, do: 'part', on: 'all', part: 'vgShaft', o: { dy: 2, life: 0.7, n: 1, h: 90, sw: 5, pal: 'lantern' } },   // each lantern over them opens into a shaft of light
    { at: 2.45, do: 'burst', on: 'all', w: 1.2, r: 28, style: 'ring' },
    { at: 2.8, do: 'heal', on: 'party' },
    { at: 3.0, do: 'status', on: 'party', id: 'revive' },
  ] },
};
