'use strict';
// Area 6 materials. Keep the IDs used in the encounter hooks even where
// the names changed (plans 83 and 85). Both common parts lead to the same
// Rare, then the Epic of that act, then a Heartstone at the Stall.
{
  function parts(where, common, other, rare, epic) {
    const line = [common[0], rare[0], epic[0], 'heartstone'];
    for (const [i, [id, name, art, edge, face, shade]] of [common, other, rare, epic].entries()) {
      ITEMS[id] = { name, kind: 'part', rar: Math.max(1, i), where,
        line: i === 1 ? [id, ...line.slice(1)] : line };
      if (typeof IT_OWN !== 'undefined') IT_OWN[id] = [art, edge, face, shade];
    }
  }
  parts('Found in the fleet.',
    ['netCork', 'Net Cork', 'stone', '#a86534', '#efb973', '#643d2c'],
    ['raceRibbon', 'Black Thread', 'coil', '#414367', '#898aa6', '#1f2139'],
    ['holedStone', 'Holed Stone', 'coin', '#526b80', '#a4bfd1', '#304559'],
    ['starterBell', 'Salt Glass', 'gem', '#479ba0', '#d4ffff', '#22686b']);
  parts('Found on the last beach.',
    ['greenGlass', 'Sea Glass', 'gem', '#239371', '#9cf8ce', '#135748'],
    ['oldBunting', 'Gate Stone', 'stone', '#726362', '#d2bda9', '#473c40'],
    ['motherPearl', 'Mother-of-Pearl', 'orb', '#c489b1', '#fff2ec', '#745578'],
    ['beachAmber', 'Beach Amber', 'gem', '#cc6e12', '#ffdc5b', '#8b4219']);
  parts('Found in the dunes.',
    ['marramGrass', 'Marram Grass', 'brush', '#849642', '#e5e58c', '#46572e'],
    ['larkFeather', 'Lark Feather', 'feather', '#866436', '#f7cf75', '#423329'],
    ['lightningGlass', 'Lightning Glass', 'bolt', '#7492ca', '#eff4ff', '#424a98'],
    ['morningSand', 'Morning Sand', 'pot', '#cf8050', '#ffe0a2', '#905138']);
}
