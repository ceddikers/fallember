'use strict';
// Load after the last move definitions. fightEnemyBuff grants each bonus once
// per fighter, using regular statuses so Snatch and Sunder Shot still work.
{
  const give = (who, move, id, n = 1) => {
    const m = MOVES[move];
    if (m && m.who === who) m.enemyBuff = { id, n };
  };

  // Campaign. Leave the Shell Beast's armor lesson, the Rival's duels,
  // forced interruptions and the Stranger's transitions alone.
  give('bearer',        'fgFall',     'protect'); // Glacier Fall. The giant rises in its ice armor.
  give('pilot',         'pltLight',   'shell');   // Follow My Light traces a ward with her lantern.
  give('host',          'hstToast',   'regen');   // On the House lets him share in the refreshment.
  give('harbourmaster', 'hbmChart',   'haste');   // Plot a Course lines up the next order.
  give('nell',          'nllSkip',    'haste');   // Skipping picks up the clock's rhythm.

  // Optional fights. A single Regen tick heals at most 6% of maximum HP.
  // Keep the Climber's pack, the Juggler's props and other exposed states intact.
  give('inkmaster', 'ikCoat',      'shell');      // Second Coat leaves a film of ink.
  give('reaper',    'mrpMoon',     'shell');      // Moonrise shields her as the wheat grows.
  give('haru',      'hrTea',       'regen');      // Tea Break.
  give('smuggler',  'smgSail',     'haste');      // Catch the wind. Keep In the Light's damage bonus intact.
  give('champion',  'chmYounger',  'haste');      // Only the first change of age grants speed.

  // Arena. The Open window earned by the player takes priority. Keep every
  // bonus to one turn. The actor check keeps Haru's borrowed moves separate.
  give('arSmith',  'smiQuench', 'protect'); // Quench hardens the steel.
  give('arEel',    'aelShed',   'regen');   // Shed leaves fresh skin.
  give('arPulse',  'plsGears',  'haste');   // Shift Up accelerates the engine.
  give('arLancet', 'lncPass',   'shell');   // Through the Glass puts her behind the window.

  // Ordinary and elite encounters. Leave Area 1's teaching fights alone.
  // Protect and Shell last two turns here to give Tess a chance to steal them.
  give('ashwalker',   'awCurtain', 'shell', 2);
  give('strider',     'strdGraze', 'regen');
  give('beadcounter', 'bdcKneel',  'protect', 2);
  give('lamptail',    'lmtCircle', 'haste');
  give('bellboy',     'blbRight',  'haste');
  give('bathhand',    'bthBreath', 'regen');
  give('emptyboat',   'ebtBrolly', 'protect', 2);
  give('lampmoths',   'lmoCloak',  'shell', 2);
  give('tickman',     'tckWind',   'haste');
  give('siren',       'srnBreath', 'regen');
  give('ringdancer',  'rgdIn',     'protect', 2);
}
