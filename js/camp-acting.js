'use strict';
// A cast in left-to-right order, then actions tied to the line that prompts
// them. Zero sets the opening picture. a1, b1 etc. start the chosen reply.
// Line numbers stay local to the exchange even when a save changes the text.
const CAMP_PLAYS = (() => {
  const play = (cast, ...actions) => ({ cast: cast.split(' '), actions });
  // Let the listener move on the actual word, even halfway through a line.
  const hear = (n, who, verb, word, lag = 0) => [n, who, verb, null, word, lag];
  const cutIn = (n, who, verb, word, aside) => [n, who, verb, null, word, 0, aside];
  return {
  'hero+mage1': play('hero mage',
    [0, 'mage', 'show', 'sketch'], [1, 'mage', 'point'], [1, 'hero', 'turn'], [3, 'mage', 'draw'],
    [4, 'hero', 'close'], [5, 'mage', 'jump'], [5, 'hero', 'shift', -13], [5, 'hero', 'show', 'sword'],
    [6, 'mage', 'point'], [8, 'mage', 'size'], [9, 'hero', 'grip'], [10, 'mage', 'point'],
    [11, 'hero', 'grip'], [12, 'mage', 'draw'], hear(11, 'mage', 'lean', 'finger'),
    hear(2, 'mage', 'shake', 'light'), hear(7, 'mage', 'peer', 'Six'),
    hear(9, 'mage', 'still', 'hands')),
  'hero+mage2': play('hero mage',
    [1, 'mage', 'count'], [2, 'hero', 'look'], [3, 'mage', 'close'], [4, 'mage', 'point'],
    ['a1', 'hero', 'bow'], ['a3', 'mage', 'lean'], ['a4', 'mage', 'blush'], ['b1', 'hero', 'count'],
    ['b2', 'mage', 'duck'], ['b3', 'hero', 'laugh'], ['b4', 'mage', 'nod'],
    ['a5', 'hero', 'turn'], ['a6', 'hero', 'nod'], ['a7', 'mage', 'count'], ['a8', 'hero', 'face', 'mage'], ['b5', 'hero', 'count'], ['b6', 'mage', 'count'],
    hear('a5', 'mage', 'look', 'check'), hear('a7', 'hero', 'settle', 'out loud'),
    hear('a8', 'mage', 'blush', 'like'),
    hear(1, 'hero', 'look', 'seventeen'), hear(3, 'hero', 'nod', 'started'),
    hear('a1', 'mage', 'settle', 'hit'), hear('b2', 'hero', 'stifle', 'right')),
  'hero+mage3': play('hero mage',
    [1, 'hero', 'stand'], [1, 'hero', 'show', 'sword'], [1, 'mage', 'stand'], [2, 'hero', 'pose'],
    [3, 'mage', 'drawFlame'], [4, 'hero', 'back'], [5, 'mage', 'lean'], [6, 'hero', 'startle'],
    [6, 'mage', 'discharge'], [7, 'mage', 'jump'], [8, 'hero', 'grip'], [9, 'mage', 'count'],
    hear(2, 'mage', 'stifle', 'good side'), hear(4, 'mage', 'nod', 'lightning'),
    hear(7, 'hero', 'peer', 'still going')),
  'hero+duelist1': play('hero duelist',
    [0, 'hero', 'stand'], [0, 'duelist', 'stand'], [1, 'duelist', 'step'], [2, 'hero', 'open'],
    [3, 'duelist', 'beckon'], [4, 'hero', 'close'], [4, 'duelist', 'jump'], [5, 'duelist', 'toe'],
    [6, 'hero', 'sigh'], [7, 'hero', 'sit'], [7, 'duelist', 'shift', 12], [8, 'duelist', 'step'],
    [9, 'hero', 'point'], [9, 'duelist', 'step'],
    hear(2, 'duelist', 'shake', 'wrong'), cutIn(5, 'hero', 'duck', 'toes', "Sorry!"),
    hear(6, 'duelist', 'settle', 'tired'), hear(9, 'duelist', 'toe', 'heel')),
  'hero+duelist2': play('hero duelist',
    [0, 'hero', 'stand'], [0, 'duelist', 'stand'], [1, 'duelist', 'enter'], [2, 'hero', 'rub'],
    [3, 'hero', 'step'], [4, 'hero', 'look'], [5, 'duelist', 'point'], [5, 'hero', 'toe'],
    ['a1', 'hero', 'beckon'], ['a2', 'duelist', 'close'], ['a3', 'hero', 'rub'], ['a4', 'duelist', 'nod'], ['b1', 'hero', 'away'],
    ['b2', 'duelist', 'shift', 15], ['b3', 'duelist', 'wave'],
    hear(2, 'duelist', 'lean', 'sleep'), hear(4, 'duelist', 'cheek', 'watching'),
    hear('a2', 'hero', 'shake', 'alone'), hear('b3', 'hero', 'wave', 'wave')),
  'hero+duelist3': play('hero duelist',
    [0, 'hero', 'stand'], [0, 'duelist', 'stand'], [0, 'hero', 'show', 'sword'], [1, 'duelist', 'reach'],
    [2, 'hero', 'back'], [3, 'duelist', 'fumble'], [4, 'hero', 'grip'], [5, 'duelist', 'toss'],
    [6, 'hero', 'step'], [7, 'duelist', 'point'], [8, 'hero', 'jump'], [9, 'duelist', 'close'],
    [9, 'duelist', 'step'], [10, 'hero', 'toe'],
    hear(3, 'hero', 'flinch', 'dropping'), hear(5, 'hero', 'object', 'throw'),
    hear(9, 'hero', 'peer', 'straight')),
  'hero+archer1': play('hero archer',
    [1, 'archer', 'count'], [2, 'hero', 'reach'], [3, 'archer', 'lean'], [4, 'hero', 'show', 'broken'],
    [5, 'archer', 'reach'], [6, 'hero', 'pass', 'archer'], [7, 'archer', 'startle'],
    [8, 'hero', 'point'], [9, 'archer', 'feather'], [9, 'hero', 'close'],
    hear(2, 'archer', 'reach', 'picked'), hear(5, 'hero', 'nod', 'feathers'),
    hear(8, 'archer', 'settle', 'ever since')),
  'hero+archer2': play('hero archer',
    [1, 'archer', 'away'], [2, 'hero', 'scan'], [3, 'archer', 'high'], [4, 'hero', 'bow'],
    ['a1', 'hero', 'close'], ['a2', 'archer', 'face', 'hero'], ['a3', 'hero', 'open'],
    ['a4', 'archer', 'sigh'], ['a5', 'hero', 'point'], ['a6', 'archer', 'nod'], ['b1', 'hero', 'away'], ['b2', 'archer', 'face', 'hero'],
    ['b2', 'archer', 'show', 'arrow'], ['b3', 'hero', 'face', 'archer'], ['b3', 'archer', 'feather'],
    hear(2, 'archer', 'shake', 'looking'), hear(3, 'hero', 'bow', 'sky'),
    hear('a4', 'hero', 'nod', 'mad'), hear('b3', 'hero', 'reach', 'bag')),
  'hero+archer3': play('hero archer',
    [1, 'archer', 'enter'], [2, 'hero', 'nod'], [3, 'archer', 'show', 'arrow'], [4, 'hero', 'show', 'sword'],
    [5, 'archer', 'high'], [6, 'hero', 'shake'], [7, 'archer', 'point'], [8, 'hero', 'stand'],
    [9, 'archer', 'shift', 13], [9, 'hero', 'grip'], [10, 'hero', 'lean'], [11, 'archer', 'laugh'],
    hear(3, 'hero', 'peer', 'arrow'), hear(6, 'archer', 'stifle', 'opposite'),
    hear(7, 'hero', 'rub', 'ledge')),
  'hero+healer1': play('hero healer',
    [0, 'hero', 'cover'], [1, 'healer', 'enter'], [1, 'hero', 'reach'], [2, 'hero', 'rub'],
    [3, 'healer', 'point'], [4, 'hero', 'shake'], [5, 'healer', 'lean'], [6, 'hero', 'nod'],
    [7, 'healer', 'stitch'], [7, 'hero', 'startle'], [8, 'hero', 'duck'], [9, 'healer', 'show', 'wrap'],
    [9, 'healer', 'pass', 'hero'], [10, 'hero', 'face', 'healer'], [10, 'healer', 'nod'],
    hear(2, 'healer', 'peer', 'bleeding'), hear(3, 'hero', 'flinch', 'blanket'),
    hear(5, 'hero', 'stifle', 'week'), hear(8, 'healer', 'shake', 'feel')),
  'hero+healer2': play('hero healer',
    [0, 'hero', 'stand'], [0, 'hero', 'away'], [0, 'healer', 'cover'], [1, 'healer', 'beckon'],
    [2, 'hero', 'scan'], [3, 'healer', 'point'], [4, 'hero', 'face', 'healer'], [4, 'hero', 'sit'],
    [4, 'healer', 'shift', 5], [5, 'healer', 'jump'], ['a1', 'hero', 'bow'], ['a3', 'hero', 'embers'],
    ['a3', 'healer', 'look'], ['a4', 'healer', 'close'], ['b1', 'healer', 'shiver'],
    ['b2', 'hero', 'nod'], ['b3', 'healer', 'tug'],
    hear(3, 'hero', 'settle', 'watching'), hear(5, 'hero', 'stifle', 'argument'),
    hear('a3', 'healer', 'look', 'spotted'), hear('b3', 'hero', 'object', 'half')),
  'hero+healer3': play('hero healer',
    [0, 'hero', 'show', 'sword'], [1, 'healer', 'lean'], [3, 'healer', 'count'], [4, 'hero', 'beckon'],
    [5, 'healer', 'sing'], [6, 'hero', 'grip'], [6, 'healer', 'light'], [7, 'healer', 'high'],
    [8, 'healer', 'sing'], [8, 'hero', 'stand'],
    hear(3, 'hero', 'stifle', 'rush'), hear(4, 'healer', 'nod', 'humming'),
    hear(8, 'hero', 'grip', 'swing')),
  'mage+duelist1': play('mage duelist',
    [0, 'mage', 'show', 'sketch'], [1, 'mage', 'close'], [2, 'duelist', 'count'], [3, 'mage', 'lean'],
    [4, 'duelist', 'cheek'], [5, 'mage', 'startle'], [6, 'duelist', 'count'], [7, 'mage', 'shake'],
    [8, 'duelist', 'sigh'], [9, 'mage', 'shift', -9], [10, 'duelist', 'close'], [10, 'mage', 'draw'],
    hear(3, 'duelist', 'cheek', 'underneath'), hear(6, 'mage', 'object', 'two'),
    hear(9, 'duelist', 'shake', 'alone')),
  'mage+duelist2': play('mage duelist',
    [0, 'mage', 'show', 'sketch'], [1, 'mage', 'draw'], [2, 'duelist', 'size'], [3, 'mage', 'lean'],
    [4, 'duelist', 'cheek'], [5, 'mage', 'laugh'], [6, 'duelist', 'pose'], [7, 'mage', 'flip'],
    ['a1', 'mage', 'point'], ['a2', 'duelist', 'hush'], ['a3', 'mage', 'flip'], ['b1', 'mage', 'lean'],
    ['b2', 'duelist', 'back'], ['b3', 'mage', 'closeBook'], ['b4', 'duelist', 'rub'],
    ['b5', 'mage', 'show', 'sketch'], ['b6', 'duelist', 'peer'], ['c1', 'mage', 'shake'],
    ['c2', 'duelist', 'lean'], ['c3', 'mage', 'nod'],
    hear(3, 'duelist', 'stifle', 'under'), hear(5, 'duelist', 'pose', 'worked'),
    hear('a1', 'duelist', 'rub', 'smaller'), hear('b1', 'duelist', 'settle', 'brother'),
    hear('c2', 'mage', 'stifle', 'tomorrow')),
  'mage+duelist3': play('mage duelist',
    [0, 'mage', 'show', 'sketch'], [1, 'mage', 'flip'], [2, 'duelist', 'lean'], [3, 'mage', 'draw'],
    [4, 'duelist', 'rub'], [5, 'mage', 'closeBook'], [6, 'duelist', 'laugh'], [7, 'duelist', 'stand'],
    [7, 'duelist', 'toe'], [8, 'mage', 'startle'], [9, 'mage', 'ramp'], [9, 'duelist', 'step'],
    [10, 'mage', 'high'], [11, 'duelist', 'leap'],
    hear(3, 'duelist', 'cheek', 'nose'), hear(5, 'duelist', 'shake', 'have to'),
    hear(7, 'mage', 'flinch', 'knee'), hear(8, 'duelist', 'nod', 'jump'),
    hear(11, 'mage', 'high', 'jump')),
  'mage+archer1': play('mage archer',
    [0, 'mage', 'show', 'sketch'], [1, 'mage', 'draw'], [2, 'archer', 'shake'], [3, 'mage', 'lean'],
    [4, 'archer', 'point'], [5, 'mage', 'jump'], [6, 'archer', 'close'], [7, 'mage', 'rub'],
    [8, 'archer', 'nod'], [9, 'mage', 'flip'], [10, 'archer', 'nod'],
    hear(2, 'mage', 'flinch', 'rather'), hear(5, 'archer', 'object', 'stuck'),
    hear(7, 'archer', 'peer', 'little')),
  'mage+archer2': play('mage archer',
    [1, 'archer', 'enter'], [2, 'mage', 'jump'], [3, 'archer', 'point'], [4, 'mage', 'lean'],
    [5, 'archer', 'away'], [6, 'mage', 'close'], ['a1', 'mage', 'beckon'], ['a2', 'archer', 'face', 'mage'],
    ['a2', 'archer', 'bow'], ['a3', 'mage', 'still'], ['a4', 'archer', 'sigh'], ['b1', 'mage', 'show', 'sketch'],
    ['a5', 'mage', 'bow'], ['a6', 'archer', 'lean'], hear('a6', 'mage', 'look', 'get you'),
    ['b2', 'archer', 'size'], ['b3', 'archer', 'draw'],
    hear(3, 'mage', 'peer', 'little'), hear(6, 'archer', 'blush', 'Ribbon'),
    hear('a3', 'archer', 'settle', 'little'), hear('b2', 'mage', 'lean', 'knee')),
  'mage+archer3': play('mage archer',
    [1, 'archer', 'count'], [2, 'mage', 'startle'], [3, 'archer', 'duck'], [4, 'archer', 'reach'],
    [5, 'mage', 'show', 'sketch'], [6, 'mage', 'flip'], [6, 'archer', 'lean'], [7, 'mage', 'point'],
    [8, 'mage', 'stow'], [8, 'archer', 'show', 'bow'], [8, 'mage', 'charge'], [9, 'mage', 'bolt'], [9, 'archer', 'jump'],
    [10, 'mage', 'close'], [10, 'mage', 'touch', 'archer'], [11, 'mage', 'duck'],
    hear(2, 'archer', 'flinch', 'Biters'), hear(4, 'mage', 'hush', 'dare'),
    hear(7, 'archer', 'peer', 'caps'), hear(11, 'archer', 'nod', 'stay')),
  'mage+healer2': play('mage healer',
    [0, 'mage', 'show', 'sketch'], [1, 'healer', 'close'], [2, 'mage', 'flip'], [3, 'healer', 'point'],
    ['a1', 'mage', 'draw'], ['a2', 'healer', 'hush'], ['a3', 'mage', 'duck'], ['a4', 'healer', 'nod'],
    ['b1', 'mage', 'cheek'], ['b2', 'healer', 'lift'], ['b3', 'mage', 'away'], ['b4', 'healer', 'laugh'],
    ['c1', 'healer', 'point'], ['c2', 'mage', 'flip'], ['c3', 'healer', 'bow'], ['c4', 'mage', 'lean'],
    ['c5', 'healer', 'sigh'], ['c6', 'mage', 'close'], hear('c6', 'healer', 'nod', 'too'),
    hear(2, 'healer', 'peer', 'three'), hear('a3', 'healer', 'stifle', 'salt'),
    hear('b1', 'healer', 'peer', 'mouth'), hear('c4', 'healer', 'settle', 'awake')),
  'mage+healer3': play('mage healer',
    [0, 'healer', 'show', 'pot'], [1, 'mage', 'close'], [2, 'healer', 'rub'], [3, 'mage', 'count'],
    [3, 'healer', 'sing'], [4, 'mage', 'water'], [4, 'healer', 'point'], [5, 'mage', 'lean'],
    [6, 'healer', 'sing'], [7, 'mage', 'water'], [8, 'healer', 'sing'], [8, 'mage', 'sing'],
    hear(5, 'healer', 'shake', 'fire'), hear(7, 'healer', 'look', 'again')),
  'duelist+archer1': play('duelist archer',
    [0, 'duelist', 'stand'], [1, 'duelist', 'spin'], [2, 'archer', 'nod'], [3, 'duelist', 'clap'],
    [4, 'archer', 'show', 'bow'], [5, 'duelist', 'open'], [6, 'archer', 'point'], [6, 'duelist', 'bow'],
    [7, 'duelist', 'lean'], [7, 'duelist', 'sit'], [8, 'archer', 'close'], [8, 'archer', 'pluck'],
    hear(3, 'archer', 'shrug', 'clap'), hear(4, 'duelist', 'peer', 'full'),
    hear(7, 'archer', 'peer', 'close')),
  'duelist+archer2': play('duelist archer',
    [0, 'duelist', 'stand'], [0, 'archer', 'stand'], [1, 'duelist', 'bow'], [2, 'archer', 'point'],
    [3, 'duelist', 'toe'], [4, 'archer', 'step'], [5, 'duelist', 'back'], [6, 'duelist', 'lean'],
    ['a1', 'duelist', 'beckon'], ['a2', 'archer', 'high'], ['a3', 'duelist', 'close'],
    ['a4', 'archer', 'point'], ['b1', 'duelist', 'spin'], ['b2', 'duelist', 'pose'],
    ['b3', 'archer', 'shake'], ['b4', 'duelist', 'bow'], ['b5', 'archer', 'nod'], hear('b5', 'duelist', 'pose', 'time'),
    cutIn(2, 'duelist', 'look', 'left', "This one?"), hear(5, 'archer', 'shake', 'Nobody'),
    hear('a2', 'duelist', 'scan', 'crowd'), hear('b2', 'archer', 'toe', 'Better')),
  'duelist+archer3': play('duelist archer',
    [0, 'duelist', 'stand'], [0, 'archer', 'stand'], [1, 'duelist', 'toe'], [2, 'archer', 'beckon'],
    [3, 'duelist', 'spin'], [4, 'archer', 'lean'], [5, 'duelist', 'pose'], [6, 'archer', 'show', 'arrow'],
    [7, 'duelist', 'size'], [8, 'archer', 'point'], [8, 'duelist', 'toe'],
    hear(5, 'archer', 'peer', 'do'), hear(7, 'archer', 'lean', 'narrow')),
  'archer+healer1': play('archer healer',
    [0, 'archer', 'cover'], [1, 'healer', 'tug'], [2, 'archer', 'tug'], [3, 'healer', 'point'],
    [4, 'archer', 'cheek'], [5, 'healer', 'lean'], [6, 'archer', 'bow'], [7, 'healer', 'close'],
    [8, 'archer', 'nod'], [9, 'healer', 'tug'], [10, 'archer', 'stitch'],
    cutIn(2, 'healer', 'object', 'half', "Where?"), hear(3, 'archer', 'peer', 'corner'),
    hear(7, 'archer', 'settle', 'watch')),
  'archer+healer2': play('archer healer',
    [0, 'archer', 'cover'], [1, 'archer', 'stitch'], [2, 'healer', 'shake'], [3, 'archer', 'point'],
    [4, 'healer', 'lean'], [5, 'archer', 'bow'], hear(5, 'healer', 'look', 'night'),
    [6, 'healer', 'close'], [7, 'archer', 'stitch'], [8, 'healer', 'startle'],
    [9, 'archer', 'count'], hear(9, 'healer', 'stifle', 'eggs'), [10, 'healer', 'laugh'],
    [11, 'healer', 'reach'], ['a1', 'archer', 'sleep'],
    ['a2', 'healer', 'tug'], ['a3', 'healer', 'sleep'], ['b1', 'healer', 'sleep'], ['b2', 'archer', 'look'],
    ['b3', 'archer', 'sleep'],
    hear(1, 'healer', 'look', 'mad'), hear(3, 'healer', 'settle', 'village'),
    hear('a1', 'healer', 'peer', 'couple'), hear('b2', 'healer', 'sigh', 'arm')),
  'archer+healer3': play('archer healer',
    [0, 'archer', 'cover'], [1, 'archer', 'stitch'], [2, 'healer', 'cheek'], [3, 'archer', 'lean'],
    [4, 'healer', 'open'], [5, 'archer', 'nod'], [6, 'healer', 'sing'], [6, 'healer', 'close'], [7, 'archer', 'show', 'bow'],
    [7, 'healer', 'lantern'], [8, 'healer', 'sing'], [8, 'archer', 'light'], [9, 'archer', 'aim'],
    hear(3, 'healer', 'blush', 'singing'), hear(4, 'archer', 'stifle', 'good'),
    hear(6, 'archer', 'nod', 'Te-ess')),
  'act1': play('hero mage',
    [1, 'mage', 'cast'], [2, 'hero', 'lean'], [3, 'mage', 'point'], [4, 'hero', 'nod'],
    [5, 'mage', 'back'], [6, 'hero', 'size'], [7, 'mage', 'lean'], [8, 'hero', 'point'],
    [9, 'mage', 'show', 'book'], [10, 'mage', 'close'], [10, 'hero', 'recoil'], [11, 'mage', 'laugh'],
    [12, 'hero', 'lean'], hear(12, 'mage', 'startle', 'freeze'), [13, 'mage', 'object'], [13, 'hero', 'laugh'],
    hear(2, 'mage', 'object', 'shrine'), hear(3, 'hero', 'shake', 'stood'),
    hear(6, 'mage', 'stifle', 'little'), hear(8, 'mage', 'peer', 'book')),
  'act2': play('duelist hero mage',
    [3, 'hero', 'face', 'mage'], [6, 'hero', 'face', 'duelist'],
    [0, 'hero', 'face', 'duelist'], [0, 'hero', 'show', 'sword'], [1, 'hero', 'rub'], [2, 'hero', 'grip'], [3, 'mage', 'lean'],
    [4, 'hero', 'nod'], [4, 'hero', 'reach'], [5, 'mage', 'reach'], [5, 'mage', 'nod'],
    [6, 'hero', 'stow'], [8, 'duelist', 'toe'], [9, 'hero', 'count'], [10, 'duelist', 'cheek'],
    [11, 'mage', 'point'], [12, 'duelist', 'lean'], [13, 'mage', 'shake'], [14, 'duelist', 'reach'],
    [15, 'hero', 'show', 'soup'], [15, 'hero', 'pass', 'duelist'],
    hear(1, 'mage', 'look', 'hilt'), hear(4, 'duelist', 'settle', 'Yeah'),
    hear(8, 'mage', 'stifle', 'ice'), hear(10, 'hero', 'flinch', 'broken'),
    hear(11, 'hero', 'look', 'mask'), hear(13, 'duelist', 'shrug', 'seen')),
  'act4': play('mage duelist hero archer healer',
    [0, 'archer', 'face', 'healer'], [1, 'archer', 'count'], [2, 'healer', 'shrug'],
    [3, 'duelist', 'lean'], [4, 'archer', 'face', 'duelist'], hear(4, 'duelist', 'duck', 'hide'),
    [5, 'duelist', 'rub'], hear(5, 'archer', 'settle', 'himself'),
    [6, 'hero', 'face', 'mage'], [6, 'mage', 'lean'], [7, 'hero', 'tilt'],
    [8, 'duelist', 'point'], hear(8, 'hero', 'cheek', 'too'),
    [9, 'hero', 'show', 'sword'], [10, 'hero', 'face', 'archer'], [10, 'archer', 'lean'],
    [11, 'hero', 'grip'], hear(11, 'mage', 'look', 'thank'),
    [12, 'hero', 'stow'], [12, 'hero', 'face', 'mage'], [12, 'mage', 'lean'],
    [13, 'mage', 'show', 'sketch'], [13, 'hero', 'lean'], hear(13, 'mage', 'duck', 'writing'),
    [14, 'mage', 'closeBook'], [14, 'mage', 'away'],
    [15, 'hero', 'back'], [15, 'mage', 'face', 'hero', 'finished'],
    [16, 'archer', 'reach'], [16, 'mage', 'nod']),
  'act5': play('mage duelist hero archer healer',
    [0, 'hero', 'face', 'mage'], [6, 'hero', 'face', 'archer'], [11, 'hero', 'face', 'mage'],
    [0, 'hero', 'show', 'sword'], [1, 'mage', 'point'], [2, 'duelist', 'look'], [3, 'hero', 'grip'],
    [4, 'duelist', 'bow'], [5, 'hero', 'look'], [6, 'archer', 'lean'], [7, 'hero', 'nod'],
    [8, 'hero', 'bow'], [9, 'healer', 'lean'], [10, 'hero', 'rub'], [11, 'mage', 'bow'],
    [12, 'healer', 'beckon'],
    hear(2, 'healer', 'look', 'hear'), hear(4, 'hero', 'flinch', 'Brother'),
    hear(4, 'archer', 'look', 'Brother', 0.19), hear(6, 'mage', 'settle', 'voice'),
    hear(8, 'healer', 'lean', 'waiting'), hear(10, 'archer', 'bow', 'warm'),
    hear(11, 'duelist', 'settle', 'face')),
  'actNight': play('healer hero mage archer duelist',
    [0, 'hero', 'face', 'healer'], [0, 'healer', 'show', 'pot'], [1, 'healer', 'fumble'],
    hear(1, 'hero', 'look', 'rattled'), [2, 'hero', 'lean'], [2, 'healer', 'stow'],
    [3, 'mage', 'look'], [3, 'hero', 'face', 'mage'], hear(3, 'duelist', 'flinch', 'dragon'),
    [4, 'mage', 'show', 'book'], [4, 'duelist', 'lean'], [5, 'mage', 'point'],
    [6, 'duelist', 'beckon'], [7, 'mage', 'turnPage'], hear(7, 'duelist', 'bow', 'stopped'),
    [8, 'archer', 'face', 'duelist'], [8, 'archer', 'count'], [8, 'mage', 'closeBook'],
    [9, 'duelist', 'point'], [10, 'archer', 'show', 'arrow'], [10, 'archer', 'count'],
    [11, 'healer', 'lean'], [12, 'hero', 'hush'], [12, 'mage', 'face', 'hero'],
    [13, 'mage', 'lean'], [14, 'hero', 'nod'], hear(14, 'healer', 'settle', 'snoring'),
    [15, 'mage', 'face', 'archer'], [16, 'archer', 'face', 'mage'],
    [17, 'archer', 'pass', 'mage', 'again']),
  'act7': play('hero duelist mage',
    [0, 'hero', 'show', 'sword'], [0, 'duelist', 'face', 'hero'], [1, 'hero', 'rub'],
    [2, 'duelist', 'lean'], hear(2, 'hero', 'startle', 'it'), [3, 'hero', 'look'],
    [4, 'duelist', 'bow'], hear(4, 'mage', 'stifle', 'Dear'), [5, 'hero', 'shake'],
    [6, 'duelist', 'face', 'mage'], [6, 'mage', 'lean'], hear(6, 'hero', 'duck', 'quietly'),
    [7, 'hero', 'lean'], [8, 'mage', 'cheek'], [9, 'duelist', 'face', 'hero'],
    [9, 'hero', 'grip'], [10, 'duelist', 'chop'], hear(10, 'mage', 'nod', 'lightning'),
    [11, 'hero', 'nod'], [12, 'mage', 'beckon'], [13, 'hero', 'lean'],
    hear(13, 'duelist', 'settle', 'in front'), [14, 'duelist', 'bow'], [15, 'hero', 'rub'],
    hear(15, 'mage', 'bow', 'five'), [16, 'hero', 'nod']),
  'act8': play('archer healer',
    [1, 'healer', 'show', 'coin'], hear(1, 'archer', 'reach', 'hand'),
    [2, 'healer', 'pass', 'archer'], [3, 'healer', 'point'], [4, 'archer', 'cupCoin', 1],
    [5, 'healer', 'lean'], [6, 'archer', 'cupCoin', 0.45], hear(6, 'healer', 'peer', 'gap'),
    [7, 'healer', 'nod'], [8, 'archer', 'cupCoin', 0], hear(8, 'healer', 'settle', 'open'),
    [9, 'healer', 'shake'], hear(9, 'archer', 'look', 'know'), [10, 'archer', 'bow'],
    [11, 'archer', 'pass', 'healer', 'how']),
  'actPair': play('mage duelist healer archer hero',
    [2, 'healer', 'face', 'duelist'], [5, 'healer', 'face', 'archer'], [11, 'healer', 'face', 'duelist'], [18, 'healer', 'face', 'hero'], [21, 'healer', 'face', 'mage'], [23, 'healer', 'face', 'archer'], [25, 'healer', 'face', 'duelist'],
    [1, 'healer', 'beckon'], [2, 'duelist', 'rub'], [3, 'healer', 'stitch'], [3, 'duelist', 'reach'],
    [4, 'mage', 'lean'], [5, 'archer', 'away'], [6, 'healer', 'look'], [7, 'archer', 'face', 'healer'],
    [8, 'healer', 'count'], [9, 'duelist', 'lean'], [10, 'archer', 'bow'], [11, 'duelist', 'sigh'],
    [12, 'archer', 'look'], [13, 'duelist', 'nod'], [14, 'archer', 'bow'], [15, 'hero', 'lean'],
    [16, 'archer', 'face', 'hero'], [17, 'healer', 'face', 'archer'], [18, 'hero', 'grip'], [19, 'archer', 'stand'],
    [20, 'healer', 'nod'], [21, 'mage', 'point'], [22, 'healer', 'laugh'], [23, 'archer', 'scan'],
    [24, 'healer', 'point'], [25, 'duelist', 'jump'],
    [26, 'archer', 'face', 'duelist'], [27, 'duelist', 'rub'], hear(27, 'archer', 'settle', 'yell'),
    hear(14, 'duelist', 'look', 'dog'), hear(16, 'mage', 'settle', 'aunt'),
    hear(2, 'archer', 'look', 'arm'), hear(5, 'hero', 'settle', 'village'),
    hear(6, 'mage', 'look', 'alone'), cutIn(8, 'hero', 'flinch', 'five', "Five?"),
    hear(9, 'healer', 'settle', 'house'), hear(11, 'archer', 'look', 'theater'),
    hear(11, 'mage', 'bow', 'roof', 0.12), hear(12, 'healer', 'look', 'back'),
    hear(19, 'hero', 'look', 'coming'), hear(21, 'archer', 'lean', 'lantern'),
    hear(24, 'mage', 'stifle', 'Simon'), hear(25, 'archer', 'nod', 'can')),
  'badportrait': play('hero mage',
    [0,'mage','show','sketch'],[1,'hero','reach'],[2,'mage','pass','hero'],[3,'hero','doodle'],
    [4,'mage','peer'],[5,'hero','present'],[6,'mage','look'],[7,'hero','turnPage'],
    hear(7,'mage','peer','round'),
    [8,'mage','jump'],[9,'hero','nod'],[10,'mage','point'],
    hear(6,'hero','shake','potato'),hear(8,'hero','laugh','boots')),
  'halfprice': play('hero duelist',
    [1,'duelist','enter'],[2,'hero','turn'],[3,'duelist','bow'],[4,'hero','lean'],
    [5,'duelist','hush'],[7,'duelist','count'],[8,'hero','look'],[9,'duelist','nod'],
    [10,'hero','point'],[11,'duelist','tree'],[12,'hero','lean'],
    hear(10,'duelist','look','bed'),
    hear(7,'hero','stifle','hours'),hear(11,'hero','laugh','tree')),
  'sidegate': play('archer healer',
    [1,'healer','lean'],[2,'archer','shrug'],[3,'healer','point'],[4,'archer','duck'],[5,'healer','hush'],
    [6,'archer','scar'],[6,'healer','inspect'],[7,'healer','look'],[8,'archer','open'],
    hear(9,'archer','object','ate'),
    [9,'healer','nod'],[10,'archer','jump'],[11,'healer','shrug'],
    hear(3,'archer','flinch','wolf'),hear(11,'archer','laugh','gravel')),
  'backrow': play('mage hero',
    [1,'mage','enter'],[2,'hero','turn'],[3,'mage','point'],
    [4,'hero','look'],[5,'mage','lean'],[6,'hero','show','sketch'],[7,'mage','peer'],[8,'hero','present'],
    [9,'mage','nod'],[10,'hero','pass','mage'],[11,'mage','treasure'],
    hear(6,'mage','stifle','nose'),hear(11,'hero','nod','tomorrow')),
  'onions': play('hero mage',
    [0, 'hero', 'show', 'soup'], [1, 'mage', 'enter'], [2, 'hero', 'pass', 'mage', 'Here', 0],
    [3, 'mage', 'sip'], [4, 'hero', 'count'], [5, 'mage', 'duck'],
    [6, 'hero', 'open'], [7, 'mage', 'pass', 'hero'],
    hear(3, 'hero', 'peer', 'old'), hear(6, 'mage', 'look', 'more'), hear(7, 'hero', 'stifle', 'Please', 0.45)),
  'pineneedles': play('hero mage duelist',
    [0, 'mage', 'show', 'list'], [1, 'mage', 'present'], [2, 'duelist', 'lean'], [3, 'mage', 'face', 'hero'],
    [4, 'hero', 'point'], [4, 'mage', 'closeBook'], [5, 'duelist', 'stand'], [5, 'duelist', 'beckon'],
    hear(2, 'hero', 'object', 'recipe'), cutIn(3, 'hero', 'flinch', 'embarrassed', "Sophie!"),
    hear(4, 'duelist', 'stifle', 'salt'), hear(5, 'hero', 'nod', 'show you')),
  'hillcart': play('healer archer duelist',
    [0, 'archer', 'face', 'healer'], [5, 'archer', 'face', 'duelist'], [7, 'archer', 'face', 'healer'],
    [1, 'healer', 'lean'], [2, 'archer', 'shake'], [3, 'healer', 'thumb'], [4, 'archer', 'thumb'],
    [5, 'duelist', 'lean'], [6, 'archer', 'shrug'], [7, 'healer', 'raise'],
    hear(3, 'archer', 'duck', 'thumb'), hear(4, 'duelist', 'peer', 'fast'),
    cutIn(6, 'healer', 'flinch', 'again', "Tess!"), hear(7, 'archer', 'look', 'brake'),
    hear(7, 'duelist', 'laugh', 'come', 0.18)),
  'eyebrows': play('mage archer hero',
    [0, 'archer', 'face', 'mage'], [0, 'archer', 'show', 'sketch'], [1, 'mage', 'close'],
    [2, 'mage', 'point'], [3, 'hero', 'cheek'], [3, 'archer', 'face', 'hero'], [4, 'hero', 'lean'],
    [5, 'archer', 'draw'], [6, 'mage', 'duck'], [6, 'archer', 'pass', 'hero'],
    hear(2, 'hero', 'peer', 'eyebrows'), cutIn(3, 'mage', 'stifle', 'thick', "Thicker."),
    hear(4, 'archer', 'laugh', 'middle'), hear(5, 'hero', 'object', 'charcoal')),
  'lateanswer': play('hero archer healer',
    [0, 'healer', 'show', 'cloth'], [0, 'healer', 'offset', 14], [1, 'hero', 'bow'],
    [2, 'archer', 'face', 'hero'], [3, 'hero', 'rub'], [4, 'archer', 'shake'], [5, 'healer', 'lean'],
    [6, 'archer', 'face', 'healer'], [7, 'healer', 'beckon'], [8, 'archer', 'point'],
    [9, 'healer', 'stow'], [9, 'archer', 'join', 'healer'],
    hear(3, 'healer', 'settle', 'village'), hear(4, 'hero', 'bow', 'waiting'),
    hear(5, 'hero', 'look', 'one'), hear(6, 'healer', 'settle', 'angry'),
    hear(8, 'healer', 'look', 'washing')),
  'tea': play('duelist hero mage',
    [0, 'hero', 'face', 'duelist'], [0, 'mage', 'show', 'cup'], [3, 'hero', 'face', 'mage'],
    [1, 'duelist', 'point'], [2, 'hero', 'rub'], [3, 'mage', 'lean'], [4, 'hero', 'point'],
    [5, 'mage', 'duck'], [6, 'mage', 'pass', 'hero', 'cup', 0],
    cutIn(1, 'hero', 'object', 'asleep', "I was up!"), hear(1, 'mage', 'duck', 'asleep', 0.16),
    hear(3, 'duelist', 'peer', 'wake'), hear(4, 'duelist', 'stifle', 'arm'),
    hear(5, 'hero', 'shake', 'heavy'), hear(6, 'duelist', 'laugh', 'fingers')),
  'lid': play('hero archer',
    [1, 'archer', 'lean'], [2, 'hero', 'open'], [3, 'archer', 'point'], [4, 'hero', 'duck'],
    [5, 'archer', 'shake'], [6, 'hero', 'nod'], [7, 'archer', 'laugh'],
    hear(2, 'archer', 'flinch', 'Keep'), hear(4, 'archer', 'shake', 'mine'),
    hear(7, 'hero', 'blush', 'asking')),
  'hands': play('hero mage',
    [0, 'mage', 'show', 'sketch'], [1, 'mage', 'reach'], [2, 'hero', 'size'], [3, 'mage', 'point'],
    [4, 'hero', 'close'], [4, 'hero', 'reach'], [5, 'mage', 'flip'],
    [5, 'hero', 'doodle', null, 'next page', 0.38],
    [6, 'hero', 'point'], [7, 'mage', 'lean'], hear(8, 'mage', 'settle', 'my own'),
    hear(2, 'mage', 'shake', 'tiny'), hear(3, 'hero', 'peer', 'held'),
    hear(4, 'mage', 'settle', 'finger')),
  'breakfast': play('hero duelist',
    [1, 'duelist', 'sleep'], [2, 'hero', 'show', 'bread'], [3, 'duelist', 'wake'], [4, 'hero', 'nod'],
    [5, 'duelist', 'lean'], [5, 'hero', 'pass', 'duelist', 'now', 0.22],
    [6, 'duelist', 'look'], [7, 'hero', 'reach'], [8, 'duelist', 'pass', 'hero'],
    hear(3, 'hero', 'nod', 'tonight'), hear(5, 'hero', 'stifle', 'now')),
  'feathers': play('hero archer',
    [0, 'hero', 'show', 'arrow'], [1, 'archer', 'point'], [2, 'hero', 'lean'], [3, 'archer', 'nod'],
    [4, 'hero', 'reach'], [5, 'archer', 'shake'],
    [6, 'hero', 'look'], [7, 'archer', 'point'], [8, 'hero', 'lean'], [9, 'archer', 'shrug'],
    hear(3, 'hero', 'peer', 'first'), hear(4, 'archer', 'shake', 'short')),
  'hem': play('hero healer',
    [0, 'healer', 'cover'], [1, 'healer', 'point'], [2, 'hero', 'stitch'], [3, 'healer', 'lean'],
    [4, 'hero', 'point'], [5, 'healer', 'close'],
    [6, 'hero', 'point'], [7, 'healer', 'stifle'], [8, 'hero', 'duck'], [9, 'healer', 'laugh'],
    hear(3, 'hero', 'point', 'one'), hear(5, 'hero', 'settle', 'friend')),
  'picture': play('mage duelist',
    [0, 'mage', 'show', 'sketch'], [1, 'mage', 'reach'], [2, 'duelist', 'back'], [3, 'mage', 'flip'],
    [4, 'duelist', 'close'], [5, 'mage', 'reach'], [6, 'duelist', 'nod'],
    hear(2, 'mage', 'stifle', 'fell'), hear(3, 'duelist', 'flinch', 'back'),
    [7, 'mage', 'point'], [8, 'duelist', 'lean'], hear(8, 'mage', 'settle', 'laughing'),
    hear(5, 'duelist', 'settle', 'catch')),
  'names': play('mage archer',
    [0, 'mage', 'show', 'sketch'], [1, 'archer', 'beckon'], hear(1, 'mage', 'flip', 'page'),
    [2, 'mage', 'jump'], [3, 'archer', 'point'], [4, 'mage', 'size'],
    [5, 'archer', 'rub'], [6, 'mage', 'draw'], [7, 'archer', 'shake'], [8, 'mage', 'laugh'],
    hear(3, 'mage', 'peer', 'Button'), hear(5, 'mage', 'stifle', 'ate'),
    hear(6, 'archer', 'look', 'spell'), hear(8, 'archer', 'shake', 'again')),
  'duet': play('mage healer',
    [1, 'healer', 'sing'], [2, 'mage', 'count'], [3, 'healer', 'close'], [3, 'healer', 'sing'],
    [4, 'mage', 'duck'], [5, 'healer', 'count'],
    hear(2, 'healer', 'shake', 'three'), hear(3, 'mage', 'look', 'like'),
    [6, 'mage', 'nod'], [7, 'healer', 'look'], [8, 'mage', 'sing'], hear(8, 'healer', 'sing', 'With me'),
    hear(5, 'mage', 'laugh', 'two')),
  'curtain': play('duelist archer',
    [1, 'duelist', 'lean'], [2, 'archer', 'look'], [3, 'duelist', 'clap'], [4, 'archer', 'nod'],
    [5, 'duelist', 'away'], [6, 'archer', 'clap'], [6, 'duelist', 'face', 'archer', 'clapped', 0.08],
    hear(3, 'archer', 'blush', 'twice'), hear(5, 'archer', 'look', 'you')),
  'watch': play('archer healer',
    [1, 'archer', 'show', 'list'], [2, 'healer', 'sigh'], [3, 'archer', 'point'], [4, 'healer', 'lean'],
    [5, 'archer', 'close'], [6, 'healer', 'cover'],
    hear(2, 'archer', 'object', 'talked'), hear(4, 'archer', 'nod', 'names'),
    [7, 'archer', 'lean'], [8, 'healer', 'look'], [9, 'archer', 'shrug'], hear(9, 'healer', 'settle', 'sit'),
    hear(6, 'archer', 'settle', 'blanket')),
  'm-sleeve': play('hero mage',
    [1, 'hero', 'point'], [2, 'mage', 'cold'], [3, 'hero', 'close'], [4, 'mage', 'point'],
    [5, 'hero', 'rub'], [6, 'mage', 'reach'],
    hear(2, 'hero', 'peer', 'swelling'), hear(4, 'hero', 'settle', 'fine'),
    [7, 'hero', 'rub'], [8, 'mage', 'cold'], [9, 'hero', 'beckon'],
    hear(5, 'mage', 'lean', 'ribs')),
  'a-left': play('hero archer',
    [1, 'archer', 'lean'], [2, 'hero', 'rub'], [3, 'hero', 'show', 'cup'], [4, 'hero', 'shrug'],
    [5, 'hero', 'pass', 'archer'], [5, 'archer', 'point'],
    [6, 'hero', 'duck'], [7, 'archer', 'point'], [8, 'hero', 'nod'],
    hear(2, 'archer', 'point', 'know'), hear(4, 'archer', 'shake', 'right'),
    hear(5, 'hero', 'duck', 'back')),
  'd-low': play('duelist healer',
    [1, 'duelist', 'rub'], [1, 'healer', 'enter'], [2, 'healer', 'point'], [3, 'duelist', 'lift'], [3, 'healer', 'close'],
    [4, 'healer', 'supportArm'], [5, 'duelist', 'hush'], [6, 'healer', 'point'],
    hear(1, 'healer', 'peer', 'sleeve'), hear(3, 'healer', 'object', 'on'),
    hear(6, 'duelist', 'duck', 'sent')),
  'l-herolow': play('hero healer',
    [0, 'hero', 'stand'], [0, 'hero', 'show', 'soup'], [1, 'healer', 'beckon'], [1, 'hero', 'sit'],
    [2, 'hero', 'sip'], [2, 'healer', 'close'], [3, 'healer', 'checkShoulder'], [4, 'hero', 'shake'],
    [5, 'healer', 'cover'],
    hear(2, 'healer', 'nod', 'eat'), hear(4, 'healer', 'peer', 'spill'),
    hear(5, 'hero', 'object', 'blanket')),
  'd-herolow': play('hero duelist',
    [1, 'duelist', 'stand'], [2, 'hero', 'shake'], [3, 'duelist', 'pose'], [4, 'hero', 'away'],
    [5, 'hero', 'face', 'duelist'], [5, 'duelist', 'bow'],
    hear(2, 'duelist', 'shake', 'have'), hear(4, 'duelist', 'settle', 'see'),
    hear(5, 'hero', 'nod', 'back')),
  'a-low': play('hero archer',
    [0, 'archer', 'away'], [1, 'archer', 'rub'], [2, 'hero', 'lean'], [3, 'archer', 'lift'],
    [4, 'hero', 'close'], [5, 'hero', 'braid'], [5, 'archer', 'bow'],
    hear(2, 'archer', 'nod', 'last time'), hear(3, 'hero', 'lean', 'arm'),
    hear(4, 'archer', 'shake', 'said')),
  'a-eat': play('mage archer',
    [0, 'mage', 'show', 'book'], [1, 'archer', 'reach'], [2, 'mage', 'back'], [3, 'mage', 'pass', 'archer'],
    [4, 'archer', 'draw'], [5, 'archer', 'shrug'], [6, 'mage', 'reach'], [6, 'archer', 'pass', 'mage'],
    hear(3, 'mage', 'settle', 'shaking'), hear(4, 'archer', 'look', 'thanks'),
    hear(5, 'mage', 'object', 'spell')),
  'm-face': play('hero mage',
    [1, 'mage', 'point'], [2, 'hero', 'nod'], [3, 'mage', 'lean'], [4, 'hero', 'bow'],
    [5, 'mage', 'close'], [6, 'hero', 'look'],
    hear(1, 'hero', 'bow', 'shouting'), hear(3, 'hero', 'settle', 'answer'),
    hear(4, 'mage', 'lean', 'before'),
    [7, 'mage', 'reach'], hear(7, 'hero', 'settle', 'dead'), [8, 'hero', 'bow'],
    [9, 'mage', 'lean'], [10, 'hero', 'nod']),
  'l-low': play('hero healer',
    [1, 'healer', 'lean'], [2, 'hero', 'cheek'], [3, 'healer', 'bow'], [4, 'hero', 'point'],
    [5, 'healer', 'cross'],
    hear(2, 'healer', 'lean', 'ringing'), hear(3, 'hero', 'shake', 'sorry')),
  'm-mask': play('mage duelist',
    [1, 'mage', 'wave'], [2, 'duelist', 'lean'], [3, 'mage', 'point'], [4, 'duelist', 'bothArms'],
    [5, 'mage', 'jump'], [6, 'duelist', 'bow'],
    hear(2, 'mage', 'shake', 'back'), hear(4, 'mage', 'look', 'waved'),
    hear(5, 'duelist', 'nod', 'you')),
  'd-ram': play('duelist hero archer',
    [0, 'hero', 'face', 'duelist'], [2, 'hero', 'face', 'archer'],
    [1, 'duelist', 'duck'], [2, 'archer', 'point'], [3, 'duelist', 'open'], [4, 'archer', 'tug'],
    [5, 'hero', 'face', 'duelist'], [6, 'duelist', 'shiver'], hear(5, 'archer', 'nod', 'coat'),
    hear(1, 'archer', 'stifle', 'sheep'), hear(2, 'duelist', 'object', 'why'),
    hear(4, 'duelist', 'duck', 'coat'), hear(6, 'archer', 'laugh', 'cold'), hear(6, 'hero', 'stifle', 'cold', 0.18)),
  'm-whelp': play('hero mage',
    [1, 'mage', 'size'], [2, 'hero', 'recoil'], [3, 'mage', 'high'], [4, 'hero', 'point'],
    [4, 'mage', 'show', 'scarf'],
    hear(2, 'mage', 'cheek', 'sneezed'), hear(3, 'hero', 'stifle', 'ears')),
  'm-pip': play('hero mage',
    [1, 'mage', 'point'], [2, 'hero', 'scan'], [3, 'mage', 'close'], [4, 'hero', 'nod'],
    [5, 'mage', 'point'], [6, 'hero', 'shrug'], [7, 'mage', 'nod'],
    hear(2, 'mage', 'look', 'tail'), hear(3, 'hero', 'nod', 'looked')),
  'd-wing': play('hero duelist',
    [1, 'duelist', 'high'], [2, 'hero', 'look'], [3, 'duelist', 'dive'], [4, 'hero', 'lean'],
    [5, 'duelist', 'high'], [6, 'duelist', 'show', 'sketch'], [6, 'hero', 'close'],
    hear(1, 'hero', 'scan', 'wing'), hear(3, 'hero', 'duck', 'dives'),
    hear(5, 'hero', 'stifle', 'hat'), hear(7, 'duelist', 'object', 'knees'),
    [8, 'duelist', 'duck'], hear(8, 'hero', 'laugh', 'ducking')),
  'm-tusk': play('hero mage',
    [1, 'mage', 'point'], [2, 'hero', 'look'], [3, 'mage', 'show', 'book'], [3, 'mage', 'bend'],
    [4, 'hero', 'lean'], [5, 'mage', 'closeBook'],
    [6, 'hero', 'reach'], [7, 'mage', 'show', 'book'], [8, 'hero', 'point'], hear(8, 'mage', 'lean', 'strap'),
    cutIn(3, 'hero', 'flinch', 'back', "You went BACK?"), hear(4, 'mage', 'duck', 'Sophie')),
  'm-golem': play('hero mage',
    [1, 'mage', 'point'], [2, 'hero', 'turn'], [3, 'mage', 'beckon'], [4, 'hero', 'look'],
    [5, 'mage', 'show', 'sketch'], [5, 'mage', 'draw'],
    hear(2, 'mage', 'nod', 'turn'), hear(3, 'hero', 'look', 'still'),
    hear(5, 'hero', 'shake', 'minutes')),
  'l-tusk': play('archer healer',
    [1, 'healer', 'count'], [2, 'archer', 'lean'], [3, 'healer', 'back'], [4, 'archer', 'count'],
    [5, 'healer', 'reach'], [6, 'archer', 'startle'], [7, 'healer', 'shake'],
    hear(6, 'healer', 'look', 'cart'), hear(7, 'archer', 'duck', 'stay put'),
    hear(2, 'healer', 'nod', 'counted'), hear(4, 'healer', 'flinch', 'three')),
  'm-fog': play('hero mage',
    [0, 'mage', 'show', 'book'], [1, 'mage', 'flip'], [2, 'hero', 'close'], [3, 'mage', 'draw'],
    [4, 'hero', 'nod'], [5, 'mage', 'point'],
    hear(2, 'mage', 'peer', 'book'), hear(3, 'hero', 'nod', 'twice')),
  'a-birds': play('mage archer',
    [1, 'archer', 'scan'], [2, 'mage', 'away'], [3, 'archer', 'lean'], [4, 'mage', 'face', 'archer'],
    [5, 'archer', 'beckon'], [5, 'mage', 'show', 'book', 'finish', 0.14],
    [6, 'mage', 'flip'], [7, 'archer', 'point'], [8, 'mage', 'jump'], [9, 'archer', 'close'],
    hear(7, 'mage', 'still', 'sold'), hear(9, 'mage', 'flip', 'gold'),
    hear(2, 'archer', 'shake', 'hear'), hear(3, 'mage', 'flinch', 'talking'),
    hear(5, 'mage', 'nod', 'finish')),
  'd-ash': play('hero duelist',
    [1, 'duelist', 'tug'], [2, 'hero', 'shake'], [3, 'duelist', 'close'], [4, 'hero', 'dust'],
    [4, 'duelist', 'recoil'], [5, 'duelist', 'bow'],
    hear(2, 'duelist', 'shake', 'off'), hear(3, 'hero', 'shrug', 'dust')),
  'a-wet': play('hero archer',
    [1, 'archer', 'show', 'cord'], [2, 'hero', 'shrug'], [3, 'archer', 'pass', 'hero'],
    [4, 'hero', 'lean'], [5, 'archer', 'point'],
    hear(3, 'hero', 'peer', 'pocket'), hear(5, 'hero', 'duck', 'bowstring')),
  'h-boots': play('hero healer',
    [0, 'hero', 'stand'], [0, 'healer', 'stand'], [1, 'hero', 'toe'], [2, 'healer', 'step'],
    [3, 'hero', 'point'], [4, 'healer', 'dance'], [4, 'hero', 'dance'],
    hear(2, 'hero', 'toe', 'still'), hear(4, 'hero', 'stifle', 'with me')),
  'h-bridge': play('hero duelist',
    [1, 'hero', 'shake'], [2, 'duelist', 'lean'], [3, 'hero', 'count'], [4, 'duelist', 'reach'],
    [5, 'hero', 'shakeHands', 'duelist'],
    hear(1, 'duelist', 'look', 'no'), hear(3, 'duelist', 'stifle', 'word')),
  'steps': play('mage archer',
    [1, 'mage', 'bow'], [2, 'archer', 'look'], [3, 'mage', 'point'], [4, 'archer', 'away'],
    [4, 'mage', 'close'], [5, 'mage', 'reach'], [6, 'archer', 'cross'],
    [7, 'mage', 'face', 'archer'], [8, 'archer', 'lean'], hear(8, 'mage', 'laugh', 'hurry'), [9, 'archer', 'stifle'],
    hear(3, 'archer', 'look', 'underneath'), hear(5, 'archer', 'shake', 'too')),
  'h-high': play('hero healer',
    [0, 'hero', 'stand'], [1, 'hero', 'scan'], [2, 'healer', 'nod'], [3, 'hero', 'look'],
    [4, 'healer', 'bow'], [5, 'hero', 'lean'], [6, 'healer', 'shake'], [7, 'hero', 'sit'], [8, 'healer', 'close'],
    hear(2, 'hero', 'lean', 'dream'), hear(4, 'hero', 'settle', 'woke'),
    hear(7, 'healer', 'look', 'sit')),
  'm-book': play('hero mage',
    [0, 'mage', 'show', 'book'], [1, 'mage', 'flip'], [2, 'hero', 'close'], [3, 'mage', 'point'],
    [4, 'hero', 'scan'], [5, 'mage', 'show', 'boots'],
    hear(2, 'mage', 'stifle', 'boots'), hear(3, 'hero', 'duck', 'list')),
  'm-gold': play('hero mage',
    [1, 'mage', 'show', 'coin'], [2, 'hero', 'shrug'], [3, 'mage', 'reach'], [4, 'hero', 'point'],
    [5, 'mage', 'show', 'socks'],
    [6, 'hero', 'turn'], [7, 'mage', 'size'], [8, 'hero', 'count'], [9, 'mage', 'point'],
    hear(2, 'mage', 'peer', 'gave'), hear(4, 'mage', 'look', 'socks')),
  'm-map': play('hero mage',
    [1, 'mage', 'show', 'map'], [2, 'hero', 'point'], [3, 'mage', 'nod'], [4, 'hero', 'close'],
    [5, 'mage', 'point'],
    hear(3, 'hero', 'nod', 'lunch'), hear(5, 'hero', 'blush', 'hungry')),
  'd-spin': play('hero duelist',
    [0, 'duelist', 'stand'], [1, 'duelist', 'toe'], [2, 'hero', 'open'], [3, 'duelist', 'wave'],
    [4, 'hero', 'duck'], [5, 'duelist', 'bow'],
    hear(2, 'duelist', 'look', 'second'), cutIn(4, 'duelist', 'flinch', 'thump', "You won't."),
    hear(5, 'hero', 'stifle', 'wait')),
  'a-watch': play('hero archer',
    [0, 'archer', 'stand'], [1, 'archer', 'scan'], [2, 'hero', 'shake'], [3, 'archer', 'lean'],
    [4, 'hero', 'beckon'], [5, 'archer', 'sit'], [5, 'archer', 'sleep'],
    hear(2, 'archer', 'settle', 'mine'), hear(4, 'archer', 'bow', 'So')),
  'l-soup': play('hero healer',
    [0, 'healer', 'show', 'soup'], [1, 'healer', 'pass', 'hero'], [2, 'hero', 'sip'],
    [2, 'hero', 'recoil'], [3, 'healer', 'cheek'], [4, 'hero', 'count'], [5, 'healer', 'lean'],
    hear(2, 'healer', 'flinch', 'salt'), hear(4, 'healer', 'peer', 'people')),
  'm-first': play('hero mage',
    [0, 'hero', 'stand'], [0, 'mage', 'stand'], [1, 'mage', 'step'], [2, 'hero', 'beckon'],
    [3, 'mage', 'high'], [4, 'hero', 'away'],
    hear(2, 'mage', 'shake', 'way'), hear(3, 'hero', 'nod', 'first'),
    [5, 'mage', 'turn'], hear(5, 'hero', 'turn', 'open'), [6, 'hero', 'nod'],
    hear(4, 'mage', 'stifle', 'eyes')),
  'd-good': play('hero duelist',
    [0, 'duelist', 'sleep'], [1, 'hero', 'lean'], [3, 'duelist', 'wake'], [3, 'hero', 'close'],
    [3, 'hero', 'reach'], [4, 'duelist', 'flinch'], [5, 'hero', 'lean'], [6, 'duelist', 'away'],
    [7, 'hero', 'show', 'pillow'], [7, 'duelist', 'liftFeet', 'hero', 'feet', 0.06],
    [8, 'duelist', 'face', 'hero'], [9, 'duelist', 'sleep'],
    hear(2, 'hero', 'stifle', 'Yes'), hear(4, 'hero', 'back', 'Ow'), hear(6, 'hero', 'look', 'lunch')),
  'a-gold': play('hero archer',
    [1, 'hero', 'show', 'coin'], [2, 'hero', 'pass', 'archer'], [3, 'hero', 'open'],
    [4, 'archer', 'pass', 'hero'],
    hear(2, 'hero', 'peer', 'bent'), [5, 'hero', 'look'], [6, 'archer', 'count'],
    hear(6, 'hero', 'duck', 'bread'), hear(7, 'archer', 'stifle', 'half'), [8, 'archer', 'point']),
  'l-sing': play('hero healer',
    [1, 'healer', 'sing'], [2, 'hero', 'shake'], [3, 'healer', 'hide'], [4, 'hero', 'point'],
    [5, 'healer', 'toe'],
    [6, 'hero', 'bow'], [7, 'healer', 'sing'], hear(7, 'hero', 'sing', 'with me'),
    hear(2, 'healer', 'look', 'sing'), hear(4, 'healer', 'stifle', 'feet')),
  'm-wound': play('hero mage',
    [1, 'mage', 'show', 'book'], [2, 'hero', 'nod'], [3, 'mage', 'lean'], [4, 'hero', 'close'],
    [5, 'mage', 'flip'],
    hear(3, 'hero', 'nod', 'wrote'), hear(4, 'mage', 'look', 'hoping')),
  'loose': play('duelist archer',
    [1, 'archer', 'reach'], [2, 'duelist', 'back'], [3, 'archer', 'close'], [3, 'archer', 'stitch'],
    [4, 'duelist', 'open'], [5, 'archer', 'point'],
    hear(2, 'archer', 'flinch', 'cuff'), hear(4, 'archer', 'stifle', 'pins'),
    hear(5, 'duelist', 'peer', 'sleeve')),
  'sleepy': play('mage healer',
    [0, 'healer', 'sleep'], [1, 'mage', 'lean'], [3, 'mage', 'reach'], [4, 'healer', 'wake'],
    [5, 'mage', 'spider'], [6, 'healer', 'wake'], [6, 'healer', 'stand'],
    hear(2, 'mage', 'peer', 'Yes'), hear(5, 'healer', 'flinch', 'spider')),
  'tune': play('duelist healer',
    [1, 'duelist', 'sing'], [2, 'healer', 'shrug'], [3, 'duelist', 'count'], [4, 'healer', 'lean'],
    [5, 'duelist', 'sing'], [5, 'healer', 'laugh'],
    hear(3, 'healer', 'look', 'promise'), hear(5, 'healer', 'laugh', 'making')),
  'ink': play('mage archer',
    [1, 'archer', 'reach'], [2, 'archer', 'show', 'gloves'], [3, 'mage', 'duck'], [4, 'archer', 'point'],
    hear(2, 'mage', 'flinch', 'gloves'), hear(4, 'mage', 'duck', 'feet')),
  'endpiece': play('hero sister',
    [0, 'hero', 'show', 'bread'], [1, 'sister', 'reach'], [2, 'hero', 'pass', 'sister'],
    [3, 'sister', 'point'], [4, 'sister', 'pass', 'hero'], [5, 'hero', 'scrape'], [6, 'hero', 'lean'],
    [6, 'sister', 'jump'],
    hear(2, 'sister', 'peer', 'heel'), hear(3, 'hero', 'nod', 'burnt'),
    hear(6, 'sister', 'object', 'yours')),
  'snore': play('hero sister',
    [1, 'sister', 'sleep'], [2, 'hero', 'shake'], [3, 'sister', 'wake'], [3, 'sister', 'lean'],
    [4, 'hero', 'duck'], [5, 'sister', 'close'],
    hear(2, 'sister', 'shake', 'snore'), hear(3, 'hero', 'blush', 'years'),
    hear(5, 'hero', 'settle', 'sleep')),
  'lunch': play('archer hero sister',
    [0, 'hero', 'face', 'archer'], [1, 'hero', 'show', 'cake'], [1, 'hero', 'pass', 'archer'], [2, 'archer', 'shake'],
    [3, 'hero', 'nod'], [4, 'archer', 'lean'], [5, 'sister', 'point'], [6, 'archer', 'look'],
    [7, 'sister', 'shake'],
    hear(2, 'sister', 'look', 'lunch'), hear(4, 'hero', 'duck', 'know'),
    hear(5, 'archer', 'look', 'swap'), hear(7, 'hero', 'shrug', 'hates')),
  'prints': play('hero sister',
    [0, 'hero', 'stand'], [0, 'sister', 'stand'], [1, 'sister', 'point'], [2, 'hero', 'turn'],
    [3, 'sister', 'tracks'], [4, 'hero', 'bow'], [5, 'sister', 'step'], [6, 'hero', 'step'],
    [7, 'sister', 'shake'],
    hear(2, 'sister', 'shake', 'coming'), hear(3, 'hero', 'peer', 'next'),
    hear(5, 'hero', 'settle', 'long'), hear(6, 'sister', 'shake', 'slower')),
  'proper': play('mage sister',
    [1, 'sister', 'lean'], [2, 'mage', 'flip'], [3, 'sister', 'sleep'], [4, 'mage', 'show', 'book'],
    [4, 'sister', 'wake'], [5, 'sister', 'lean'], [6, 'sister', 'close'], [6, 'mage', 'flip'],
    hear(3, 'mage', 'look', 'horse'), hear(4, 'sister', 'object', 'nobody'),
    hear(6, 'sister', 'lean', 'wedding'), [7,'sister','jump'], [8,'mage','shake'], hear(8,'sister','stifle','chance')),
  'tree': play('duelist sister archer',
    [0, 'sister', 'face', 'duelist'], [5, 'sister', 'face', 'archer'],
    [1, 'duelist', 'jump'], [2, 'sister', 'nod'], [3, 'duelist', 'back'], [4, 'sister', 'stand'],
    [4, 'sister', 'pose'], [5, 'archer', 'lean'], [6, 'sister', 'bow'], [7, 'duelist', 'duck'],
    hear(2, 'duelist', 'flinch', 'All'), hear(3, 'archer', 'peer', 'practising'),
    hear(4, 'archer', 'laugh', 'eyes'), hear(4, 'duelist', 'duck', 'eyes', 0.2),
    hear(6,'duelist','object','tree'), [8,'archer','open'], [9,'duelist','lean'], hear(10,'duelist','duck','wake')),
  'sleep': play('sister healer',
    [1, 'sister', 'open'], [2, 'healer', 'sleep'], [3, 'sister', 'sleep'], [4, 'sister', 'wake'],
    [5, 'healer', 'hush'], [6, 'sister', 'sleep'], [7, 'sister', 'look'],
    hear(2, 'sister', 'nod', 'eyes'), hear(4, 'healer', 'stifle', 'working'),
    hear(7, 'healer', 'sigh', 'long')),
  'lamp': play('hero archer',
    [1, 'archer', 'lightWalk'], [2, 'hero', 'scan'], [3, 'archer', 'point'], [4, 'hero', 'lean'],
    [5, 'archer', 'stand'], [6, 'hero', 'sleep'], [7, 'archer', 'nod'],
    hear(1, 'hero', 'scan', 'lamp'), hear(3, 'hero', 'lean', 'four'),
    [8,'hero','wake'], [9,'hero','sleep'], hear(6,'archer','nod','hour'), hear(8,'archer','look','Tess')),
  'waltz': play('duelist hero sister',
    [6, 'hero', 'face', 'duelist'], [7, 'hero', 'face', 'sister'],
    [0, 'duelist', 'stand'], [0, 'sister', 'stand'], [1, 'sister', 'beckon'], [2, 'duelist', 'count'],
    [3, 'sister', 'point'], [4, 'hero', 'shake'], [5, 'sister', 'step'], [6, 'duelist', 'clap'],
    [7, 'hero', 'stand'], [7, 'hero', 'dance'], [7, 'sister', 'dance'],
    hear(2, 'hero', 'look', 'dancing'), hear(3, 'hero', 'flinch', 'Him'),
    hear(4, 'duelist', 'stifle', 'bed'), hear(5, 'duelist', 'count', 'feet'),
    hear(6, 'sister', 'nod', 'lead')),
  'windowseat': play('hero sister',
    [1, 'sister', 'sleep'], [2, 'hero', 'back'], [3, 'sister', 'wake'], [3, 'sister', 'point'],
    [4, 'hero', 'look'], [5, 'sister', 'toe'], [6, 'hero', 'close'], [6, 'hero', 'show', 'boots'],
    cutIn(2, 'sister', 'object', 'kick', "You kicked too!"), hear(3, 'hero', 'look', 'window'),
    hear(5, 'hero', 'settle', 'feet')),
  'ribbon': play('duelist archer',
    [1, 'duelist', 'show', 'blue'], [2, 'archer', 'lean'], [3, 'duelist', 'point'], [4, 'archer', 'show', 'green'],
    [5, 'duelist', 'shrug'], [6, 'archer', 'reach'],
    hear(2, 'duelist', 'object', 'you'), hear(3, 'archer', 'nod', 'looking'),
    hear(4, 'duelist', 'look', 'green'), hear(6, 'duelist', 'settle', 'asked')),
  'beds': play('duelist archer healer',
    [0, 'archer', 'face', 'duelist'], [7, 'archer', 'face', 'healer'],
    [1, 'duelist', 'scan'], [2, 'archer', 'point'], [3, 'duelist', 'pose'], [4, 'archer', 'beckon'],
    [5, 'duelist', 'away'], [6, 'duelist', 'face', 'archer'], [7, 'healer', 'close'],
    [7, 'archer', 'shift', -5],
    hear(2, 'healer', 'settle', 'name'), cutIn(3, 'healer', 'stifle', 'Margaret', "Margaret?"),
    hear(4, 'duelist', 'look', 'then'), hear(6, 'healer', 'peer', 'here'),
    hear(7, 'archer', 'laugh', 'over')),
  'low': play('healer sister',
    [1, 'healer', 'sing'], [2, 'sister', 'pose'], [3, 'healer', 'count'], [3, 'healer', 'sing'],
    [4, 'sister', 'back'], [5, 'healer', 'nod'], [6, 'sister', 'bow'], [7, 'healer', 'scan'],
    [8, 'healer', 'away'], [8, 'sister', 'sing'],
    hear(2, 'healer', 'look', 'loud'), hear(4, 'healer', 'nod', 'loud'),
    hear(6, 'healer', 'shake', 'bad'), hear(7, 'sister', 'stifle', 'empty')),
  'knock': play('hero mage',
    [1, 'mage', 'knock'], [2, 'hero', 'look'], [3, 'mage', 'shrug'], [4, 'hero', 'lean'],
    [5, 'mage', 'point'], [6, 'hero', 'bow'], [7, 'mage', 'back'], [8, 'hero', 'close'],
    hear(1, 'hero', 'look', 'knocked'), hear(5, 'hero', 'settle', 'kettle'),
    hear(7,'hero','nod','okay'), [9,'mage','scan'], [10,'hero','stand'], [11,'mage','stand'], hear(12,'mage','nod','coming')),
  'fare': play('hero sister',
    [1, 'hero', 'reach'], [2, 'sister', 'show', 'buttons'], [3, 'hero', 'rub'], [4, 'sister', 'pose'],
    [5, 'hero', 'sigh'], [6, 'sister', 'pass', 'hero'],
    hear(2, 'hero', 'peer', 'buttons'), hear(4, 'hero', 'rub', 'argue'),
    hear(6, 'hero', 'stifle', 'buttons')),
  'coatSketch': play('mage sister hero',
    [0, 'sister', 'face', 'mage'], [4, 'sister', 'face', 'hero'],
    [0, 'hero', 'sleep'], [1, 'mage', 'show', 'sketch'], [2, 'sister', 'point'], [3, 'mage', 'hush'],
    [4, 'sister', 'shift', 7], [5, 'mage', 'draw'], [6, 'hero', 'touch', 'sister'],
    hear(3, 'sister', 'nod', 'asleep'), hear(5, 'sister', 'point', 'Why'),
    hear(6,'mage','peer','hand'), [7,'mage','draw'], [8,'sister','face','mage'], [8,'sister','lean'],
    [9,'mage','draw'], hear(9,'sister','peer','bit')),
  'pier': play('hero mage archer',
    [0, 'mage', 'face', 'hero'], [6, 'mage', 'face', 'archer'],
    [1, 'mage', 'show', 'sketch'], [2, 'hero', 'point'], [3, 'mage', 'look'], [4, 'hero', 'shrug'],
    [5, 'mage', 'open'], [6, 'archer', 'shiver'], [7, 'mage', 'draw'],
    hear(2, 'archer', 'stifle', 'pier'), hear(4, 'archer', 'shake', 'something'),
    hear(6, 'hero', 'nod', 'cold'), hear(7, 'archer', 'look', 'Cold')),
  'please': play('duelist hero healer',
    [0, 'hero', 'face', 'duelist'], [7, 'hero', 'face', 'healer'],
    [1, 'duelist', 'lean'], [2, 'hero', 'open'], [3, 'duelist', 'shake'], [4, 'hero', 'nod'],
    [5, 'duelist', 'back'], [6, 'hero', 'bow'], [7, 'healer', 'nod'],
    hear(2, 'healer', 'peer', 'ask'), hear(4, 'duelist', 'object', 'again'),
    hear(6, 'healer', 'stifle', 'please'), hear(7, 'duelist', 'nod', 'please')),
  'cloak': play('archer sister',
    [1, 'sister', 'shiver'], [2, 'sister', 'look'], [3, 'archer', 'show', 'cloak'], [3, 'archer', 'pass', 'sister'],
    [4, 'sister', 'lean'], [5, 'archer', 'shake'], [6, 'sister', 'scan'], [7, 'archer', 'wrap', 'sister'],
    hear(2, 'archer', 'look', 'pier'), hear(4, 'archer', 'nod', 'cloak'),
    hear(6, 'archer', 'duck', 'Where')),
  'redraw': play('hero mage duelist',
    [0, 'mage', 'face', 'hero'], [3, 'mage', 'face', 'duelist'], [4, 'mage', 'face', 'hero'], [5, 'mage', 'face', 'duelist'],
    [1, 'hero', 'point'], [1, 'mage', 'show', 'sketch'], [2, 'mage', 'flip'], [3, 'duelist', 'reach'],
    [4, 'hero', 'look'], [5, 'duelist', 'pose'], [6, 'mage', 'draw'], [7, 'duelist', 'close'],
    hear(1, 'duelist', 'look', 'tree'), hear(3, 'hero', 'shake', 'catch'),
    hear(4, 'mage', 'stifle', 'leg'), hear(5, 'hero', 'nod', 'smiling'),
    hear(6, 'duelist', 'bow', 'halfway')),
  'turn': play('rival sister hero',
    [0, 'sister', 'face', 'rival'], [7, 'sister', 'face', 'hero'],
    [1, 'sister', 'point'], [2, 'rival', 'shake'], [3, 'sister', 'close'], [4, 'rival', 'bow'],
    [5, 'sister', 'reach'], [6, 'rival', 'point'], [7, 'hero', 'lean'], [8, 'rival', 'stop'],
    hear(2, 'hero', 'look', 'turn'), cutIn(4, 'hero', 'lean', 'sick', "It helps!"),
    hear(6, 'hero', 'flinch', 'there'), hear(7, 'sister', 'stifle', 'hear')),
  'rocks': play('duelist archer',
    [1, 'duelist', 'hush'], [2, 'archer', 'lean'], [3, 'duelist', 'sway'], [4, 'archer', 'point'],
    [5, 'duelist', 'sigh'], [6, 'archer', 'stand'], [6, 'duelist', 'stand'],
    hear(2, 'duelist', 'scan', 'bed'), hear(3, 'archer', 'look', 'sleep'),
    hear(4,'duelist','object','still'), hear(6,'duelist','nod','horizon'), [7,'duelist','lean'],
    [8,'archer','shrug'], hear(8,'duelist','look','night'), [9,'duelist','open'], hear(10,'duelist','nod','knowing')),
  'label': play('mage duelist',
    [0, 'mage', 'show', 'box'], [1, 'mage', 'point'], [2, 'duelist', 'lean'], [3, 'mage', 'count'],
    [4, 'duelist', 'reach'], [5, 'mage', 'back'], [6, 'duelist', 'close'], [7, 'mage', 'lean'],
    [8, 'duelist', 'lift'],
    hear(1, 'duelist', 'peer', 'Wednesday'), hear(3, 'duelist', 'look', 'Monday'),
    hear(4, 'mage', 'shake', 'Tuesday'), hear(6, 'mage', 'peer', 'early'),
    hear(7, 'duelist', 'nod', 'pie')),
  'green': play('healer rival sister hero',
    [0, 'rival', 'face', 'healer'], [5, 'rival', 'face', 'sister'], [8, 'rival', 'face', 'healer'],
    [1, 'healer', 'lean'], [2, 'rival', 'away'], [3, 'healer', 'show', 'ginger'], [4, 'rival', 'shake'],
    [5, 'sister', 'point'], [6, 'rival', 'face', 'healer'], [7, 'hero', 'scan'], [8, 'healer', 'pass', 'rival'],
    hear(2, 'sister', 'peer', 'hungry'), hear(4, 'healer', 'shake', 'seasick'),
    hear(5, 'hero', 'look', 'green'), hear(6, 'sister', 'scan', 'light'),
    hear(8, 'healer', 'nod', 'ginger')),
  'chart': play('mage archer',
    [0, 'archer', 'show', 'map'], [1, 'mage', 'point'], [2, 'archer', 'shrug'], [3, 'mage', 'lean'],
    [4, 'archer', 'point'], [5, 'mage', 'reach'], [6, 'archer', 'pass', 'mage'], [7, 'mage', 'draw'], [7, 'mage', 'hat'],
    hear(3, 'archer', 'shake', 'monster'), hear(5, 'archer', 'lean', 'little'),
    hear(6,'mage','nod','pencil'), hear(7,'archer','stifle','hat'),
    [8,'mage','pass','archer'], [9,'mage','back'], [10,'archer','draw'], hear(10,'mage','lean','little')),
  'cake': play('archer rival',
    [1, 'archer', 'show', 'cake'], [2, 'rival', 'lean'], [3, 'archer', 'nod'], [4, 'rival', 'away'],
    [5, 'archer', 'close'], [6, 'rival', 'face', 'archer'], [7, 'archer', 'pass', 'rival'],
    hear(2, 'archer', 'nod', 'cake'), hear(4, 'archer', 'settle', 'speech'),
    hear(5, 'rival', 'look', 'myself'), hear(7, 'rival', 'bow', 'bigger')),
  'place': play('sister rival hero',
    [0, 'rival', 'face', 'sister'], [3, 'rival', 'face', 'hero'], [5, 'rival', 'face', 'sister'],
    [0, 'rival', 'stand'], [1, 'sister', 'beckon'], [2, 'rival', 'shake'], [3, 'hero', 'point'],
    [4, 'rival', 'look'], [5, 'sister', 'lean'], [6, 'rival', 'sit'], [6, 'rival', 'lift'],
    hear(2, 'sister', 'shake', 'hungry'), hear(3, 'rival', 'look', 'hat'),
    hear(5, 'hero', 'peer', 'hat'), hear(6, 'sister', 'laugh', 'another')),
  'dance': play('archer healer',
    [0, 'archer', 'stand'], [0, 'healer', 'stand'], [1, 'healer', 'reach'], [2, 'archer', 'back'],
    [3, 'healer', 'close'], [4, 'archer', 'open'], [5, 'healer', 'shrug'], [6, 'archer', 'dance'],
    [6, 'healer', 'dance'],
    hear(2, 'healer', 'scan', 'crowded'), hear(3, 'archer', 'look', 'Nobody'),
    hear(4, 'healer', 'flinch', 'lead'), hear(5, 'archer', 'stifle', 'only')),
  'goose': play('archer hero sister',
    [0, 'hero', 'face', 'archer'], [6, 'hero', 'face', 'sister'],
    [1, 'archer', 'scan'], [2, 'hero', 'point'], [3, 'archer', 'shake'], [4, 'hero', 'lean'],
    [5, 'archer', 'rub'], [6, 'sister', 'jump'], [7, 'archer', 'stop'],
    hear(3, 'sister', 'look', 'goose'), hear(4, 'archer', 'shrug', 'goose'),
    cutIn(5, 'hero', 'flinch', 'bit', "Where?"), hear(6, 'archer', 'object', 'see')),
  'half': play('duelist mage rival',
    [0, 'mage', 'face', 'duelist'], [1, 'duelist', 'show', 'gear'], [2, 'mage', 'lean'], [3, 'duelist', 'pass', 'mage'],
    [4, 'mage', 'point'], [5, 'mage', 'face', 'rival'], [5, 'rival', 'lean'], [6, 'duelist', 'look'], [7, 'rival', 'shrug'],
    hear(2, 'duelist', 'shrug', 'do'), hear(3, 'mage', 'peer', 'hoping'),
    cutIn(5, 'duelist', 'flinch', 'half', "Oh, no."), hear(7, 'mage', 'laugh', 'rid')),
  'tie': play('healer sister',
    [1, 'sister', 'point'], [2, 'healer', 'nod'], [3, 'sister', 'jump'], [4, 'healer', 'lean'],
    [5, 'sister', 'shake'], [6, 'healer', 'point'], [7, 'sister', 'close'], [8, 'healer', 'count'],
    hear(2, 'sister', 'look', 'boat'), hear(4, 'sister', 'settle', 'stay'),
    hear(6, 'sister', 'peer', 'noodle')),
  'core': play('healer sister hero',
    [0, 'sister', 'face', 'healer'],
    [1, 'healer', 'lean'], [2, 'sister', 'point'], [3, 'healer', 'jump'], [4, 'sister', 'face', 'hero'],
    [5, 'hero', 'shrug'], [6, 'healer', 'count'], [7, 'hero', 'show', 'seeds'],
    hear(2, 'hero', 'duck', 'seeds'), hear(4, 'healer', 'look', 'window'),
    hear(5, 'sister', 'nod', 'Nothing'), hear(6, 'hero', 'peer', 'trees')),
  'landing': play('hero sister',
    [1, 'sister', 'step'], [2, 'hero', 'scan'], [3, 'sister', 'wave'], [4, 'hero', 'bow'],
    [5, 'sister', 'still'], [6, 'hero', 'sigh'], [7, 'sister', 'close'],
    hear(2, 'sister', 'shake', 'back'), hear(4, 'sister', 'settle', 'lost'),
    hear(5, 'hero', 'bow', 'playing'), hear(6, 'sister', 'nod', 'minute')),
  'buttons': play('mage rival',
    [0, 'mage', 'show', 'sketch'], [0, 'rival', 'stand'], [1, 'rival', 'lean'], [2, 'mage', 'point'],
    [3, 'rival', 'shift', 10], [4, 'mage', 'beckon'], [4, 'rival', 'back'], [5, 'rival', 'sigh'],
    [6, 'mage', 'draw'], [7, 'rival', 'pose'],
    hear(2, 'rival', 'duck', 'way'), hear(3, 'mage', 'object', 'Sorry'),
    hear(6, 'rival', 'cheek', 'nose')),
  'count': play('duelist archer hero',
    [0, 'archer', 'face', 'duelist'], [7, 'archer', 'face', 'hero'],
    [1, 'duelist', 'point'], [2, 'archer', 'count'], [3, 'duelist', 'lean'], [4, 'archer', 'count'],
    [5, 'duelist', 'bow'], [6, 'archer', 'shrug'], [7, 'duelist', 'toe'], [7, 'archer', 'toe'],
    [7, 'hero', 'mop'],
    hear(2, 'duelist', 'sigh', 'six'), hear(4, 'hero', 'look', 'seven'),
    hear(6, 'duelist', 'shake', 'counted')),
  'sleeve': play('healer rival sister',
    [0, 'rival', 'face', 'healer'], [5, 'rival', 'face', 'sister'], [7, 'rival', 'face', 'healer'],
    [1, 'healer', 'point'], [2, 'rival', 'shrug'], [3, 'healer', 'close'], [3, 'healer', 'stitch'],
    [4, 'rival', 'back'], [5, 'sister', 'point'], [6, 'rival', 'bow'], [7, 'rival', 'reach'],
    hear(2, 'sister', 'peer', 'year'), hear(4, 'healer', 'shake', 'fine'),
    hear(5, 'rival', 'look', 'asleep'), hear(7, 'sister', 'stifle', 'other')),
  'window': play('mage sister',
    [0, 'mage', 'stand'], [0, 'sister', 'stand'], [1, 'mage', 'high'], [2, 'sister', 'scan'],
    [3, 'mage', 'point'], [4, 'sister', 'lean'], [5, 'mage', 'lights'], [6, 'sister', 'jump'],
    hear(2, 'mage', 'scan', 'ours'), hear(3, 'sister', 'settle', 'rocks'),
    hear(4, 'mage', 'look', 'goose'), hear(6, 'mage', 'laugh', 'chasing')),
  whiteThread: play('archer healer',
    [0,'healer','show','buttons'], [1,'healer','peer'], [2,'archer','close'],
    [3,'healer','stitch'], [4,'archer','point'], [5,'healer','rub'],
    hear(6,'healer','look','did I'), [7,'healer','turn'], [8,'archer','point'],
    hear(8,'healer','laugh','charged'), [9,'healer','count'], [10,'archer','high']),
  nightSignal: play('hero sister',
    [1,'sister','lean'], [2,'hero','wave'], hear(2,'sister','laugh','yell'),
    [3,'sister','hush'], [4,'hero','lampSign',2], [5,'sister','wave'],
    [6,'hero','lampSign',3], [7,'sister','point'], hear(7,'hero','duck','eating')),
  secondBow: play('duelist rival',
    [0,'duelist','stand'], [1,'rival','point'], [2,'duelist','pose'],
    [3,'rival','away'], [4,'duelist','beckon'], [5,'rival','face','duelist'],
    [6,'duelist','bow'], [7,'rival','bow'], [8,'duelist','stop'],
    [9,'rival','lean'], hear(9,'duelist','clap','what',0.15),
    [10,'duelist','clap'], [11,'rival','bow'], hear(11,'duelist','clap','again')),
  bootPrint: play('hero sister',
    [1,'sister','point'], [2,'hero','toe'], [3,'sister','peer'], [4,'hero','size'],
    [5,'sister','reach'], [6,'hero','rub'], [7,'sister','open'], hear(8,'sister','settle','house')),
  mapHome: play('mage archer',
    [1,'mage','show','map'], [2,'archer','lean'], [3,'mage','point'],
    hear(3,'archer','look','mine'), [5,'mage','blush'], [6,'archer','close'],
    [7,'mage','point'], [7,'mage','pass','archer'], [8,'archer','draw'],
    hear(9,'archer','nod','almost'), [10,'archer','pass','mage']),
  practiceGrip: play('hero rival',
    [0,'hero','stand'], [1,'rival','beckon'], [2,'hero','close'],
    [3,'rival','touch','hero'], [4,'hero','back'], [5,'rival','bow'],
    [6,'hero','nod'], [7,'rival','rub'], [8,'hero','close'], [8,'hero','touch','rival'],
    [9,'rival','grip'], [10,'hero','point'], [11,'rival','step'], hear(11,'hero','laugh','over')),
  crookedKnot: play('hero sister',
    [0,'hero','show','scarf'], [1,'sister','lean'], [2,'hero','point'],
    [3,'sister','shake'], [4,'hero','pass','sister'], [5,'sister','close'],
    [5,'sister','stitch'], [6,'hero','bow'], hear(6,'sister','settle','tomorrow'),
    [7,'sister','nod'], [7,'sister','pass','hero']),
  };
})();

// Start each movement on the unmodified wall clock. In particular the
// instant-text key changes lt0 and must never finish a walk or a throw.
class CampPlay {
  constructor(id, t, lines) {
    this.id = id;
    this.lines = lines;
    const { cast, actions } = CAMP_PLAYS[id];
    this.cast = cast;
    this.actions = actions;
    if (id === 'actPair' && lines.length !== PAIR_NIGHT.length) {
      // The optional lantern exchange drops out before the first watch.
      let next = 0;
      const order = [0, ...PAIR_NIGHT.map(l => l.when ? null : ++next)];
      this.actions = actions.filter(([n]) => order[n] != null).map(([n, ...rest]) => [order[n], ...rest]);
    }
    // The sword may have spoken before, and Sophie may have her notebook.
    // Celestia responds after Ash has had his say, with or without the page.
    if (id === 'act5') {
      this.actions = actions.map(a => a[0] === 12 ? [lines.length, ...a.slice(1)] : a);
      if (lines.some(l => l.heardBefore)) this.actions.push(
        [12, 'hero', 'face', 'archer'], [13, 'hero', 'grip']);
      const page = lines.findIndex(l => l.notebook) + 1;
      if (page) this.actions.push(
        [page, 'hero', 'face', 'mage'], [page, 'mage', 'show', 'sketch'],
        [page + 1, 'duelist', 'lean'], [page + 2, 'mage', 'closeBook'],
        [page + 3, 'hero', 'lean'], [page + 4, 'mage', 'show', 'sketch']);
      else this.actions.push([lines.length - 2, 'hero', 'face', 'mage'], [lines.length - 1, 'mage', 'nod']);
      this.actions.push([lines.length, 'hero', 'face', 'healer']);
    }
    this.events = [];
    this.seats = {};
    this.startLine(0, t);
    this.frame(t);
  }
  startLine(i, t) {
    this.current = this.lines[i];
    this.last = this.lines[i - 1];
    this.lineAt = t;
    const line = this.choice ? this.choice.branch + (i - this.choice.at) : i + 1;
    this.advance = false;
    this.until = t + 0.32;
    this.pending = [];
    for (const [n, who, verb, arg, word, lag = 0, aside] of this.actions) {
      if (n !== line && !(n === 0 && i === 0)) continue;
      if (word) {
        const text = this.current?.text || this.current?.[2] || '';
        const at = text.indexOf(word);
        if (at >= 0) this.pending.push({ who, verb, arg, letters: at + word.length, lag, aside });
        continue;
      }
      const d = ({ shakeHands: 1.28, supportArm: 1.72, checkShoulder: 1.32, bothArms: 1.34, join: 1.54, tree: 1.34, scar: 1.25, inspect: 1.5, turnPage: 0.94, present: 0.96,
        lampSign: arg * 0.56 + 0.4,
        doodle: 1.1, treasure: 1.1, enter: 1.32, cross: 1.86, hide: 1.38, stand: 0.72, sit: 0.74, sleep: 1.03,
        pass: 1.12, dance: 1.68, spin: 1.36, leap: 1.14, ramp: 1.12, sip: 1.26,
        pluck: 1.15, stitch: 1.04, braid: 1.12, tug: 0.82, clap: 0.93, throw: 1,
        mop: 1.42, sing: 1.1, water: 1.23, dust: 1.06, step: 1, charge: 0.86, bolt: 1.12, shift: 0.91,
        lightWalk: 1.6, tracks: 1.2, knock: 0.9, touch: 1.02 })[verb] || 0.73;
      // Leave a beat for the invitation before the first step, and let
      // the hand make contact before the other person recoils.
      const delay = verb === 'join' ? 0.55 : verb === 'dance' ? 0.56 : verb === 'recoil' ? 0.32 :
        verb === 'jump' && this.id === 'hero+duelist1' ? 0.43 :
        verb === 'startle' && this.id === 'hero+healer1' ? 0.41 :
        verb === 'startle' && this.id === 'hero+mage3' ? 0.24 :
        verb === 'pluck' || verb === 'hat' ? 0.36 : verb === 'jump' && this.id === 'mage+archer3' ? 0.22 : 0;
      // The opening pose and anyone walking into frame must be present
      // under the dissolve. Let the first gesture read once it clears.
      const lead = i === 0 && verb !== 'enter' ? 0.21 : 0;
      this.events.push({ who, verb, arg, at: n ? t + lead + delay : t - d, d });
      // Leave a beat to see where the walker sat before camp dissolves away.
      const rest = verb === 'cross' && line === this.lines.length ? 0.46 : 0;
      if (n) this.until = Math.max(this.until, t + lead + delay + d + rest);
    }
  }
  hear(now, letters) {
    for (const cue of this.pending) {
      if (cue.fired || letters < cue.letters) continue;
      cue.fired = true;
      const at = now + 0.06 + cue.lag;
      const d = cue.verb === 'liftFeet' ? 1.58 : cue.verb === 'pass' ? 1.12 : cue.verb === 'settle' ? 1.08 : cue.verb === 'flinch' ? 0.52 : 0.76;
      this.events.push({ ...cue, at, d });
      if (cue.aside) {
        this.aside = { who: cue.who, text: cue.aside, at };
        this.until = Math.max(this.until, at + 1.06);
      }
      // A reply can overlap the tail of a gesture. At the end of the
      // conversation let it finish before returning to the camp menu.
      this.until = Math.max(this.until, at + (cue.verb === 'pass' || cue.verb === 'liftFeet' || this.current === this.lines.at(-1) ? d : 0.36));
    }
  }
  // A quick interjection belongs to the friend who said it, while the
  // main line continues to type. No extra input or portrait switch.
  drawAside(t) {
    if (!this.aside) return;
    const { who, text, at } = this.aside, age = t - at;
    if (age < 0 || age >= 1.06) return;
    const s = this.seats[who], c = this.camera, g = UI.g;
    const w = uiTextW(text) + 20;
    const x = Math.round(clamp(AW / 2 + (s.x - c.x) * c.zoom, 12 + w / 2, AW - 12 - w / 2));
    const y = Math.round(Math.max(14, AH / 2 + (s.y - 35 - 6 * s.up - c.y) * c.zoom - 26));
    g.save();
    g.globalAlpha *= smooth(age / 0.1) * smooth((1.06 - age) / 0.2);
    uiBox(x - w / 2, y, w, 21, '#281821');
    for (let j = 0; j < 5; j++) uiBox(x - 4 + j, y + 21 + j, 9 - 2 * j, 1, '#281821');
    uiText(text, x, y + 6, { align: 'center', color: '#ffe7ac' });
    g.restore();
  }
  frame(t) {
    this.t = t;
    const N = this.cast.length, gap = N > 3 ? 25 : N === 3 ? 29 : 32;
    this.seats = {};
    this.fx = [];
    this.cover = null;
    this.prop = this.otherProp = null;
    this.charge = this.flame = this.spark = this.discharge = 0;
    this.hat = this.doodle = this.rotation = this.pageTurn = 0;
    // Keep the tent on its patch of ground while Celestia ducks behind it.
    this.tent = this.id === 'l-sing' ? { x: 360, y: 277 } : null;
    for (const [i, k] of this.cast.entries()) {
      const side = i - (N - 1) / 2;
      this.seats[k] = {
        x: 320 + side * gap, y: 277 - (N > 2 ? Math.abs(side) * 3 : 0),
        dir: side <= 0 ? 1 : -1, up: k === 'rival' ? 1 : 0, stride: 0, walk: 0,
        lean: 0, tilt: 0, lift: 0, reach: 0, both: 0, hand: 0, elbow: 0,
        gaze: 0, foot: 0, doze: 0, bounce: 0, swing: 0, page: 0,
      };
    }
    for (const event of this.events) this.apply(event, t);
    if (this.charge) {
      this.seats.mage.hand += 3 * this.charge;
      this.seats.mage.reach += 0.42 * this.charge;
    }
    // The last speaker stays with the answer. Keep this much smaller
    // than an authored reaction, especially when someone is asleep.
    const speaker = this.seats[this.current?.who], listener = this.seats[this.last?.who];
    const age = t - this.lineAt;
    if (speaker && speaker.doze < 0.2) {
      const breath = Math.sin(Math.PI * smooth(age / 0.63));
      speaker.tilt -= 4 * breath;
      if (listener && speaker !== listener && listener.doze < 0.2 && !this.current.friends?.[this.last.who]) {
        const follow = Math.sin(Math.PI * smooth((age - 0.18) / 0.74));
        listener.gaze += Math.sign(speaker.x - listener.x) * listener.dir * 0.54 * follow;
        listener.tilt += (this.current.mood === 'sad' ? 7 : -3) * follow;
      }
    }
    const seats = Object.values(this.seats);
    const mid = seats.reduce((x, s) => x + s.x, 0) / N;
    // Leave headroom as Tess or Celestia passes behind a seated friend.
    const depth = Math.max(...seats.map(s => s.crossDepth || 0));
    this.camera = { x: 320 + (mid - 320) * 0.67, y: 262 - 5 * depth,
      zoom: [0, 4, 4.28, 3.92, 3.38, 2.93][N] - 0.22 * depth };
    for (const s of seats) s.y -= s.lift;
    for (const prop of [this.otherProp, this.prop]) {
      if (!prop) continue;
      const { owner, dest, fraction: f = 0, raised = 1 } = prop;
      const a = this.seats[owner], b = dest && this.seats[dest];
      const from = this.hand(a), to = b ? this.hand(b) : from;
      prop.x = lerp(from.x, to.x, f) - a.dir * 5 * (prop.hug || 0);
      prop.y = lerp(from.y, to.y, f) - 2 * Math.sin(Math.PI * f) + 7 * (1 - raised);
      const down = prop.tuck || 0;
      if (down) {
        prop.x = lerp(prop.x, prop.restX, down);
        prop.y = lerp(prop.y, a.y - 1, down);
      }
      this.hold(a, prop, raised * (1 - smooth((f - 0.53) / 0.41)) * (1 - smooth((down - 0.84) / 0.16)));
      if (b) this.hold(b, prop, smooth((f - 0.06) / 0.41));
    }
  }
  hand(a) {
    return { x: a.x + (a.handDir ?? a.dir) * (9 + a.lean + a.reach * 3), y: a.y - 12 - a.up * 6 - a.hand };
  }
  hold(a, p, w) {
    a.grip = { x: clamp((p.x - a.x) * a.dir, -3, 16), y: p.y - a.y, w };
  }
  // The planned hand guides the reach. Once the sprites have been posed,
  // the actual wrists own the object, including during the exchange.
  attachProps() {
    for (const p of [this.otherProp, this.prop]) {
      if (!p) continue;
      const from = this.seats[p.owner].wrist, to = this.seats[p.dest]?.wrist;
      if (!from) continue;
      const mix = to ? smooth(((p.fraction || 0) - 0.23) / 0.54) : 0;
      p.x = lerp(from.x, to?.x ?? from.x, mix);
      const release = smooth(((p.tuck || 0) - 0.72) / 0.28);
      const wristY = lerp(from.y, to?.y ?? from.y, mix);
      p.y = release ? lerp(wristY, p.y, release) : wristY;
      if (release) p.x = lerp(p.x, p.restX, release);
    }
  }
  apply(e, t) {
    const { who, verb, arg, d } = e, age = t - e.at;
    if (age < 0) return;
    const a = this.seats[who], others = Object.values(this.seats).filter(s => s !== a);
    const b = this.seats[arg] || others.reduce((s, o) => Math.abs(a.x - o.x) < Math.abs(a.x - s.x) ? o : s);
    const u = clamp(age / d, 0, 1), v = smooth(u), pulse = Math.sin(Math.PI * v);
    const wave = Math.sin(u * Math.PI * 4) * pulse, toward = Math.sign(b.x - a.x) || a.dir;
    const move = (dx, walk = false) => {
      a.x += dx * v;
      if (walk && u < 1) {
        a.walk = pulse; a.stride = dx * v * a.dir;
        a.up += (1 - a.up) * smooth(Math.min(u, 1 - u) * 4);
      } else if (!walk) { a.lift += pulse; a.lean += Math.sign(dx) * a.dir * pulse; }
    };
    const face = dir => {
      // Draw a held object in to the chest and out the other side of a turn.
      // The sprite flips at the instant the hands cross its centre.
      if (a.dir !== dir && u < 1) {
        a.handDir = u < 0.42 ? a.dir * (1 - smooth(u / 0.4)) : dir * smooth((u - 0.44) / 0.46);
      }
      if (u >= 0.42) a.dir = dir;
      a.tilt += 7 * pulse;
    };
    const reach = (h = 0) => { a.reach += pulse; a.hand += h * pulse; a.lean += pulse * 2; };
    const fx = (name = verb) => { if (u < 1) this.fx.push({ name, a, b, u, pulse }); };
    switch (verb) {
      case 'shakeHands': {
        const meet = smooth(u / 0.39) * (1 - smooth((u - 0.65) / 0.35));
        const grip = smooth(u / 0.32) * (1 - smooth((u - 0.7) / 0.3));
        a.x += 5 * toward * meet; b.x -= 5 * toward * meet;
        a.lean += 2 * meet; b.lean += 2 * meet;
        const hand = { x: (a.x + b.x) / 2, y: a.y - 13 + wave };
        this.hold(a, hand, grip); this.hold(b, hand, grip);
        break;
      }
      case 'supportArm': case 'checkShoulder': {
        // Let Celestia take the weight before Simon lowers his arm.
        const lift = smooth(u / 0.39) * (1 - smooth((u - 0.66) / 0.34));
        const take = smooth((u - 0.12) / 0.29) * (1 - smooth((u - 0.75) / 0.25));
        a.reach += take; a.lean += 3 * take; a.tilt += 9 * take;
        if (verb === 'supportArm') {
          b.reach += 0.86 * lift; b.tilt += 7 * lift;
          b.hand += 2 * lift; a.both += take;
        } else {
          a.hand += 6 * take; b.tilt += 6 * take;
        }
        break;
      }
      case 'bothArms':
        a.branches = smooth(u / 0.28) * (1 - smooth((u - 0.74) / 0.26));
        a.lean += 4 * wave; a.tilt += 8 * wave; break;
      case 'scar': {
        // Turn the wrist over and leave it there long enough to examine.
        const show = smooth(u / 0.31) * (1 - smooth((u - 0.79) / 0.21));
        a.reach += show; a.hand += 3 * show; a.lean += 2 * show;
        a.x += 2 * toward * show; a.tilt += 6 * show;
        break;
      }
      case 'inspect': {
        const lean = smooth((u - 0.14) / 0.25) * (1 - smooth((u - 0.67) / 0.33));
        a.x += 4 * toward * lean; a.lean += 4 * lean; a.tilt += 13 * lean;
        a.reach += 0.53 * lean; a.foot += 2 * lean;
        break;
      }
      case 'tree': {
        // Keep the pose while Ash plays along.
        const rise = smooth(u / 0.48), branches = smooth((u - 0.38) / 0.54);
        a.up = rise; a.lean += 2 * Math.sin(rise * Math.PI);
        a.branches = branches;
        a.tilt -= 6 * branches;
        break;
      }
      case 'doodle':
        this.doodle = v;
        reach(-2 + 2 * wave); a.swing += wave * 3; a.tilt += 12 * pulse;
        if (u < 1) this.fx.push({name:'draw',a,b,u,pulse});
        break;
      case 'present':
        a.x += toward * 2 * pulse; a.lean += 2 * pulse;
        a.reach += 0.7 * pulse; a.hand += 3 * pulse;
        break;
      case 'turnPage':
        this.rotation = v;
        a.hand += 4 * pulse; a.lean += 2 * pulse;
        break;
      case 'treasure':
        a.lean -= 2 * v; a.hand += 3 * v; a.tilt += 8 * pulse;
        if (this.prop) this.prop.hug = v;
        break;
      // Raise a hand to object, then retreat when a friend gets there first.
      case 'object':
        a.x += toward * 2.6 * pulse; a.lean += 2 * pulse;
        a.reach += 0.65 * pulse; a.hand += 8 * pulse; a.tilt -= 6 * pulse; break;
      case 'peer':
        a.x += toward * 2.3 * pulse; a.lean += 2.5 * pulse;
        a.tilt += 8 * pulse; a.foot += 2 * pulse; break;
      case 'flinch':
        a.x -= toward * 2.8 * pulse; a.lean -= 2 * pulse;
        a.tilt -= 9 * pulse; a.elbow += pulse; a.hand += 4 * pulse; break;
      case 'stifle':
        a.elbow += pulse; a.hand += 6 * pulse;
        a.tilt += 8 * pulse; a.bounce += wave * 1.35; a.lean += 1.5 * pulse; break;
      case 'settle':
        a.tilt += 9 * pulse; a.lean += 1.8 * pulse;
        a.bounce += 1.5 * pulse; a.foot += 2 * pulse; break;
      case 'offset': a.x += arg; break;
      case 'stand': case 'sit': a.up = lerp(a.up, verb === 'stand' ? 1 : 0, v); a.lean += 3 * pulse; a.tilt += 7 * pulse; break;
      case 'enter':
        a.x -= a.dir * 27 * (1 - v); a.y -= 7 * (1 - v);
        a.walk = pulse; a.stride = v * 28; a.up = lerp(1, a.up, smooth((u - 0.68) / 0.32)); break;
      case 'join': {
        // Wait for the bed to clear, get up, walk to the invitation and sit.
        const dx = b.x - a.x - toward * 24;
        const travel = smooth((u - 0.2) / 0.58);
        a.up = smooth(u / 0.24) * (1 - smooth((u - 0.74) / 0.26));
        a.x += dx * travel;
        a.stride = Math.abs(dx) * travel; a.walk = Math.sin(Math.PI * travel);
        a.lean += 2 * Math.sin(Math.PI * a.up);
        break;
      }
      case 'close': move(toward * Math.max(0, Math.abs(a.x - b.x) - 21), a.up > 0.5); break;
      case 'shift': move(arg, a.up > 0.5); break;
      case 'cross': case 'hide': {
        // Plant the feet to get up, turn, walk the arc and settle down.
        // Reversing at the top of the arc made them walk backwards.
        const hide = verb === 'hide', dir = hide ? -toward : toward;
        const travel = smooth((u - 0.17) / 0.65);
        const dx = (hide ? this.tent.x : b.x + 26 * dir) - a.x;
        a.up = smooth(u / 0.22) * (1 - smooth((u - 0.78) / 0.22));
        a.lean += 2.5 * Math.sin(Math.PI * a.up);
        a.walk = Math.sin(Math.PI * travel);
        if (!hide) a.crossDepth = a.walk;
        a.stride = Math.abs(dx) * travel;
        a.x += dx * travel;
        a.y -= (hide ? 4 : 18) * a.walk;
        if (u > 0.14) a.dir = u > 0.85 ? -dir : dir;
        if (!hide && travel > 0.56) b.dir = dir;
        break;
      }
      case 'face': face(toward); break;
      case 'away': face(-toward); break;
      case 'turn': case 'scan': a.gaze += Math.sin(2 * Math.PI * v); a.tilt -= 11 * pulse; break;
      case 'step': a.x += 6 * pulse * a.dir; a.foot += 4 * wave; a.lean += 2 * pulse; a.lift += Math.abs(wave); break;
      case 'toe': a.foot += 6 * pulse; a.tilt += 14 * pulse; break;
      case 'back': case 'recoil': a.x -= a.dir * 3 * pulse; a.lean -= 3 * pulse; a.tilt -= 9 * pulse; break;
      case 'leap': case 'spin':
        a.x += a.dir * pulse * 7; a.lift += (verb === 'spin' ? 5 : 11) * pulse;
        if (v > 0.25 && v < 0.7) a.dir *= -1;
        a.foot += 6 * wave; a.both += pulse; a.swing += 7 * wave; fx('ice'); break;
      case 'dance':
        a.x += a.dir * 2 * pulse + 4 * wave; a.lift += 2 * Math.abs(wave);
        a.foot += 5 * wave; a.lean += 2 * wave; a.both += pulse; reach(3); break;
      case 'sleep': case 'wake':
        a.doze = lerp(a.doze, verb === 'sleep' ? 1 : 0, v);
        if (this.id === 'archer+healer2') move(toward * Math.max(0, Math.abs(a.x - b.x) - 17));
        break;
      case 'jump': case 'startle': a.lift += 5 * pulse; a.tilt -= 9 * pulse; a.both += pulse; fx('surprise'); break;
      case 'cover': this.cover = { a, b, pull: 0, hole: this.id === 'archer+healer1' }; break;
      case 'tug': a.lean -= 3 * pulse; a.both += pulse; if (this.cover) this.cover.pull = -5 * pulse * a.dir; break;
      case 'wrap': this.prop = null; this.cover = { a: b, b: a, pull: 0, cloak: true }; reach(6); break;
      case 'show': {
        // Sophie keeps her drawing while Ash poses. The two ribbons
        // should also be visible together when Tess compares the colours.
        const replace = this.prop?.owner === who;
        if (replace && u < 0.34) {
          this.prop.raised = 1 - smooth(u / 0.34);
          break;
        }
        if (!replace && this.prop) this.otherProp = this.prop;
        this.prop = { item: arg, owner: who, raised: smooth((u - (replace ? 0.34 : 0)) / 0.44) };
        a.hand += 3 * pulse;
        if (arg === 'bow') this.cover = null;
        break;
      }
      case 'pass':
        if (this.prop) {
          const f = smooth((u - 0.07) / 0.86);
          // Meet over the middle instead of letting the bowl travel
          // through empty air between two people sitting an arm apart.
          const close = clamp((Math.abs(b.x - a.x) - 20) / 2, 0, 6) * pulse;
          a.x += toward * close; b.x -= toward * close;
          this.prop = u < 1 ? { ...this.prop, owner: who, dest: arg, fraction: f } : { item: this.prop.item, owner: arg };
          a.lean += 3 * pulse; b.lean += 3 * pulse;
          a.reach += pulse; b.reach += pulse;
          a.hand -= 2 * pulse; b.hand -= 2 * pulse;
        }
        break;
      case 'liftFeet': {
        if (!this.prop) break;
        const lower = smooth((u - 0.37) / 0.44);
        const lift = smooth((u - 0.22) / 0.29) * (1 - smooth((u - 0.72) / 0.25));
        a.foot += lift * 5;
        b.lean += lift * 2; b.tilt += lift * 13;
        this.prop.tuck = lower;
        this.prop.restX = a.x + 9 * a.dir;
        break;
      }
      case 'stow': case 'closeBook':
        a.tilt += 9 * pulse;
        if (this.prop) this.prop.raised = 1 - smooth(u / 0.56);
        if (u >= 0.56) this.prop = null;
        break;
      case 'sip': a.hand += 5 * pulse; a.lean -= 4 * pulse; a.tilt += 7 * pulse; break;
      case 'flip': this.pageTurn = v; if (!this.prop) this.prop = { item: 'book', owner: who }; a.page = pulse; a.hand += pulse * 3; break;
      case 'feather': if (this.prop && u > 0.5) this.prop.item = 'feather'; reach(4); break;
      case 'pluck':
        reach(6); b.lean += 3 * pulse; b.tilt += 9 * pulse;
        if (u > 0.49) this.prop = { item: 'feather', owner: who };
        break;
      case 'cupCoin': {
        // Hold the fist through Celestia's question. A sliver of the
        // coin shows when Tess moves her thumb, then she opens her hand.
        if (!this.prop) break;
        const held = lerp(this.prop.covered || 0, arg, v);
        a.both += held - (this.prop.covered || 0);
        this.prop.covered = held;
        a.hand = 4 * held;
        a.reach = 0.65 * held;
        break;
      }
      case 'lampSign': {
        const blink = Math.sin(Math.PI * arg * u) ** 2;
        a.reach += pulse; a.hand += 5 * pulse; a.both += blink;
        a.swing += 4 * blink; a.lean += 2 * pulse; b.tilt += blink * 4;
        break;
      }
      case 'grip': a.both += pulse; a.hand += 4 * pulse; a.lean += 2 * pulse; break;
      case 'size': case 'open': case 'pose': case 'shrug':
        a.both += pulse; a.swing += (verb === 'size' ? 2 : 8) * pulse;
        a.tilt -= 6 * pulse; a.hand += (verb === 'pose' ? 10 : 3) * pulse; break;
      case 'clap': a.both += pulse; a.swing += 6 * wave; a.hand += 4 * pulse; fx(); break;
      case 'look': case 'still': a.tilt -= 9 * pulse; a.lean -= pulse; break;
      case 'blush': case 'bow': case 'duck': case 'bend': case 'sigh':
        a.tilt += 15 * pulse; a.lean += (verb === 'bow' || verb === 'bend' ? 5 : 2) * pulse;
        a.bounce += 2 * pulse; if (verb === 'blush') fx(); break;
      case 'nod': a.tilt += 13 * pulse; break;
      case 'laugh': a.tilt -= 9 * pulse; a.bounce += wave * 1.8; break;
      case 'shake': case 'shiver': case 'sway':
        a.lean += (verb === 'sway' ? 4 : 2) * wave; a.gaze += wave; a.bounce += Math.abs(wave); break;
      case 'lean': a.lean += 4 * pulse; a.tilt += 8 * pulse; break;
      case 'touch': reach(2); b.reach += pulse; b.lean += 2 * pulse; this.charge *= 1 - v; break;
      case 'reach': case 'stop': case 'point': reach(2); break;
      case 'high': case 'raise': case 'toss': case 'lift': case 'thumb': reach(12); a.tilt -= 9 * pulse; break;
      case 'cheek': case 'rub': case 'hush': a.elbow += pulse; a.hand += (verb === 'rub' ? 1 : 6) * pulse; break;
      case 'wave': case 'count': case 'beckon': case 'knock': reach(7); a.swing += 4 * wave; break;
      case 'fumble': case 'dive': case 'chop': reach(6 * wave); a.tilt += 9 * pulse; break;
      case 'draw': case 'stitch': case 'braid': case 'scrape': case 'dust':
        reach((verb === 'braid' ? 7 : -2) + 2 * wave); a.swing += wave * 3; a.tilt += 10 * pulse;
        if (verb === 'braid') {
          b.tilt += 9 * pulse; a.both += pulse;
          if (this.id === 'a-low' && u >= 0.5) {
            this.fx.push({ name: 'braid', a, b, u, pulse: 1 });
            break;
          }
        }
        fx(); break;
      case 'aim': case 'cast': case 'ramp': case 'bolt': case 'lantern': case 'light': case 'water':
        reach(5); a.both += pulse; fx(); break;
      case 'drawFlame':
        this.flame = smooth(u / 0.72);
        this.spark = smooth((u - 0.6) / 0.4);
        a.reach += this.flame * 0.74; a.hand += this.flame * 4;
        break;
      case 'discharge':
        this.discharge = smooth(u / 0.42);
        a.reach *= 1 - this.discharge; a.hand *= 1 - this.discharge;
        a.lean -= 3 * pulse;
        break;
      case 'charge': this.charge = v; break;
      case 'hat': this.hat = v; break;
      case 'sing': a.tilt -= 10 * pulse; a.elbow += pulse; a.bounce -= pulse; fx(); break;
      case 'spider': case 'lights': case 'lightWalk': case 'embers': case 'tracks': case 'mop': case 'cold':
        reach(2); fx(); break;
    }
  }

  // Ash and his sister have the joint rig. Cast members use local art
  // pixels, with their hands following the drop of the hips.
  pose(kind, p) {
    const a = this.seats[kind], up = a.up, nap = a.doze;
    const tilt = a.tilt + nap * (19 + 2 * Math.sin(this.t * 3));
    const lean = a.lean + 3.3 * nap, lower = a.bounce + 2 * nap;
    let hx = 3 + 8 * a.reach + a.swing - a.elbow;
    let hy = -10 - 6 * up - a.hand - 3 * a.reach - 2 * a.both - 3 * a.elbow;
    let second = a.both;
    if (a.grip) {
      const { x, y, w } = a.grip;
      hx = lerp(hx, x, w);
      hy = lerp(hy, y, w);
      second += w;
    }
    if (kind === 'hero' || kind === 'sister') {
      if (up > 0) {
        const { st } = CampScene.heroStride(a.stride, a.walk);
        const standing = gcFlat(GC.pz({ st, crouch: 0, leanF: 0.08, twist: 0,
          hR: CampScene.HERO.side, hL: CampScene.HERO.potL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 0 });
        for (const k of Object.keys(standing)) if (Number.isFinite(p[k])) p[k] = lerp(p[k], standing[k], up);
      }
      // Work in profile. At the usual three-quarter angle the reaching
      // arm projects back across the chest instead of towards a friend.
      p.face = 0;
      if (kind === 'sister') {
        // Her bedroll pose leans back on both palms. Bring the shoulders
        // over the hips before asking her to give someone a small object.
        p.sth = lerp(7, p.sth, up);
        p.stf = lerp(-1, p.stf, up);
        p.stt = lerp(0.8, p.stt, up);
        p.std = lerp(0, p.std, up);
        p.leanF = lerp(0.22, p.leanF, up);
        p.crouch *= up;
        p.twist *= up;
      }
      const turn = a.handDir == null ? 0 : 1 - Math.abs(a.handDir);
      p.sth -= lower; p.stt += tilt * 0.48 * (1 - turn);
      p.leanF += lean * 0.072; p.headYaw += a.gaze * 0.95;
      p.sLf += a.foot; p.sLu += Math.max(a.foot, 0);
      const gesture = clamp(Math.abs(a.swing) + a.reach + a.both + a.elbow + (a.grip?.w || 0), 0, 1);
      const forward = clamp(4 * hx + 4 * (1 - turn), -8, 55);
      const height = clamp(66 + (-hy - 10) * 4 - 32 * up, 32, 104);
      const support = clamp(second, 0, 1);
      p.hRf = lerp(p.hRf, forward, gesture);
      p.hRu = lerp(p.hRu, height, gesture);
      p.hRs = lerp(p.hRs, 3, gesture);
      p.hLf = lerp(p.hLf, forward + 1, support);
      p.hLu = lerp(p.hLu, height - 11, support);
      p.hLs = lerp(p.hLs, -3, support);
      return;
    }
    const mage = kind === 'mage';
    if (mage) {
      p.sb = 1; // Let the scene supply the book, including the pages she hands to a friend.
      // The seated skirt adds six pixels on its own. Switch to the bent
      // legs as she takes her weight, then unfold the rest of the way.
      p.sit = up < 0.08 ? 1 : 0;
      if (!p.sit) p.drop += 6 * (1 - up);
      p.look = nap > 0.3 || tilt > 7 ? 0 : 1;
    } else {
      // The Rival starts from his standing combat pose. He needs the
      // same bent knees and lowered hips as the others when he sits down.
      const guest = kind === 'rival';
      p.drop = lerp(guest ? 11 : p.drop, 0, up);
      p.ff = lerp(guest ? 10 : p.ff, 3, up); p.fb = lerp(guest ? 5 : p.fb, -3, up);
      CampScene.castWalk(p, a.stride, a.walk);
      p.ff += a.foot; p.ffy = (p.ffy || 0) + Math.max(0, a.foot * 0.65);
    }
    p.tip += tilt + 6 * a.gaze;
    p.lean += lean + 2 * a.gaze;
    p.drop += lower;
    const drop = mage ? 6 * (1 - up) : p.drop;
    p.rHx = hx - p.lean * 0.55; p.rHy = hy - drop;
    p.rEx = p.rHx * 0.55 - 3; p.rEy = p.rHy * 0.48 - 7;
    p.lHx = lerp(4, hx + 2 - 1.5 * a.swing, clamp(second, 0, 1));
    p.lHy = lerp(-15 - (1 - up) * 5, p.rHy + 1, clamp(second, 0, 1));
    p.lEx = p.lHx * 0.5; p.lEy = p.lHy * 0.5 - 8;
    if (a.branches) {
      // Spread the elbows on opposite sides of his head, with one bough higher.
      const v = a.branches, sway = 1.2 * Math.sin(this.t * 2.9);
      p.rEx = lerp(p.rEx,-10,v); p.rEy = lerp(p.rEy,-26,v);
      p.rHx = lerp(p.rHx,-13+sway,v); p.rHy = lerp(p.rHy,-33,v);
      p.lEx = lerp(p.lEx,10,v); p.lEy = lerp(p.lEy,-24,v);
      p.lHx = lerp(p.lHx,14+sway,v); p.lHy = lerp(p.lHy,-30,v);
    }
    // castWalk sets the feet above. Restore the opposite arm swing once
    // the hand poses are in, keeping any occupied hands on the prop.
    if (a.walk && !a.grip) {
      const swing = 3 * a.walk * Math.sin(a.stride / 3.3);
      p.rHx -= swing; p.lHx += swing;
      p.rEx -= 0.5 * swing; p.lEx += 0.5 * swing;
    }
    if (a.grip || (kind === 'mage' && this.flame)) {
      const rig = { mage: mageRig, duelist: duelRig, archer: archRig, healer: healRig, rival: rvRig }[kind];
      if (rig) {
        const h = rig(p).hand;
        a.wrist = { x: a.x + a.dir * h.x, y: a.y + h.y };
      }
    }
  }
  draw() {
    this.attachProps();
    Lens.chunky(q => {
      q.save();
      const dot = (x, y, col, w = 1, h = 1) => {
        q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      };
      const line = (x, y, X, Y, col) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x - X, y - Y)));
        for (let i = 0; i <= n; i++) dot(lerp(x, X, i / n), lerp(y, Y, i / n), col);
      };
      const ink = '#29192a', cream = '#ffe6ac', white = '#fffde3', ice = '#90eaff', gold = '#ffba51';
      if (this.cover) {
        const { a, b, pull, hole, cloak } = this.cover;
        const x = cloak ? a.x - 8 : Math.min(a.x, b.x) - 3 + pull;
        const w = cloak ? 16 : Math.abs(a.x - b.x) + 6;
        const y = Math.max(a.y, b.y) - (cloak ? 19 : 10);
        for (let i = 0; i < w; i++) {
          const top = y + Math.sin(Math.PI * i / w) * 2;
          dot(x + i, top, ink, 1, cloak ? 18 : 10);
          dot(x + i, top + 1, i % 7 < 2 ? '#50304a' : '#874559', 1, cloak ? 15 : 7);
          dot(x + i, top + 1, '#f2b873'); dot(x + i, top + 6, '#ce7356');
        }
        dot(x + w - 10, y + 4, hole ? ink : '#dab679', 5, 3);
        for (let j = 0; j < 3; j++) dot(x + w - 10 + j * 2, y + 3, cream);
      }
      if (this.tent) {
        const x = this.tent.x, y = this.tent.y;
        line(x - 6, y - 36, x - 28, y - 5, '#bc9567');
        line(x - 30, y - 8, x - 28, y - 4, '#593443');
        dot(x - 1, y - 51, '#d7a975', 2, 5);
        for (let j = 0; j < 42; j++) {
          const w = 9 + Math.floor(j / 3);
          dot(x - w, y - 48 + j, '#39243a', w * 2);
          dot(x - w + 1, y - 48 + j, '#80473e', w - 1);
          dot(x - w + 2, y - 48 + j, '#bb6951');
          if (j % 5 < 2) dot(x - 1, y - 48 + j, '#ecb06e');
          if (j > 33) dot(x - w + 3, y - 48 + j, '#592f39', w - 3);
        }
        line(x, y - 20, x - 5, y - 7, '#ed9a67');
        line(x, y - 20, x + 5, y - 7, '#774455');
        dot(x - 21, y - 8, '#ce8861', 16);
        dot(x + 6, y - 8, '#966269', 15);
      }
      for (const p of [this.otherProp, this.prop]) {
        if (!p) continue;
        const a = this.seats[p.owner], dir = a.dir;
        q.save();
        q.globalAlpha *= smooth((p.raised ?? 1) * 1.5);
        const x = Math.round(p.x), y = Math.round(p.y);
        switch (p.item) {
          case 'sketch': case 'list': case 'book': case 'map': {
            if (p.item === 'sketch' && ['picture','hands','names'].includes(this.id)) {
              const reverse = this.pageTurn >= 0.5;
              // A sheet turns edge-on before the other drawing is visible.
              q.translate(x, y); q.scale(Math.max(0.06, Math.abs(1 - 2 * this.pageTurn)), 1); q.translate(-x, -y);
              dot(x-8,y-6,ink,17,12); dot(x-7,y-5,cream,15,10);
              if (this.id === 'picture') {
                if (!reverse) {
                  // Simon airborne above the ramp.
                  line(x-6,y+3,x-1,y, '#4383b5');
                  line(x-6,y+4,x-1,y+1, '#76bdd5');
                  dot(x+1,y-4,ink,3,2); dot(x+1,y-2,'#673571',3,3);
                  line(x-2,y-3,x+5,y-1,ink); line(x+2,y,x+5,y+2,ink); line(x+2,y,x,y+2,ink);
                } else {
                  // Two pairs of boots in the air on the back.
                  for (const side of [-1,1]) {
                    const cx = x + side * 3;
                    dot(cx-2,y+1,side < 0 ? '#ac4524' : ink,4,3);
                    dot(cx-1,y-2,side < 0 ? '#cc3150' : '#674281',3,3);
                    line(cx-1,y-2,cx-2,y-4,ink); line(cx+1,y-2,cx+2,y-4,ink);
                  }
                }
              } else if (this.id === 'hands') {
                // The second grip is pencilled over the smaller one.
                const u = reverse ? this.doodle : 1;
                if (u > 0.08) { line(x,y-4,x,y+3,ink); dot(x-4,y+2,ink,9); }
                if (u > 0.36) { dot(x-5,y-1,'#a83938',5,2); dot(x-1,y-2,'#d47d45',3,3); }
                if (u > 0.67) { dot(x+2,y-3,'#564972',5,2); dot(x-2,y-4,ink,5,2); }
                if (reverse && u > 0.84) dot(x-2,y-2,ink,1,3);
              } else if (reverse) {
                dot(x-4,y-2,'#784639',8,5); dot(x-5,y-4,ink,2,3); dot(x+3,y-4,ink,2,3);
                dot(x-2,y-1,white); dot(x+1,y-1,white); dot(x-1,y+1,'#e9ae43',2,2);
              } else {
                line(x-5,y+3,x+3,y-4,ink); line(x+3,y-4,x+6,y+3,ink);
                dot(x-5,y-4,'#dc7630',3,3);
              }
              break;
            }
            if (p.item === 'sketch' && this.id === 'd-wing') {
              dot(x-8,y-6,ink,17,12); dot(x-7,y-5,cream,15,10);
              // A duskwing carrying a hat, Simon curled up underneath.
              line(x-6,y-4,x-3,y-2,ink); line(x-3,y-2,x,y-4,ink);
              dot(x-5,y,'#a33538',6); dot(x-4,y-1,'#a33538',4);
              dot(x+2,y-1,ink,3,3); dot(x+2,y,'#ce8251',2,2);
              dot(x+1,y+2,'#654184',5,2);
              for (const dx of [0,5]) dot(x+dx,y+1,ink,2,3);
              break;
            }
            if (p.item === 'map' && this.id === 'm-map') {
              dot(x-8,y-6,ink,17,12); dot(x-7,y-5,cream,15,10);
              line(x-6,y+2,x-1,y-3,'#48848b'); line(x-1,y-3,x+6,y+3,'#48848b');
              for (const dx of [-5,2]) {
                dot(x+dx,y-1,'#96382f',3,3); dot(x+dx+1,y,cream);
              }
              break;
            }
            if (p.item === 'sketch' && this.id === 'badportrait') {
              // The boots only make sense once Ash turns the picture over.
              q.translate(x, y); q.rotate((this.rotation - 1) * Math.PI); q.translate(-x, -y);
              dot(x-7,y-6,ink,15,12); dot(x-6,y-5,cream,13,10);
              if (this.doodle > 0.13) {
                dot(x-3,y-3,'#a16144',7,5); dot(x-2,y-4,'#a16144',5,7);
                dot(x-2,y-3,'#d39758',5,5);
              }
              if (this.doodle > 0.45) { dot(x-1,y-2,ink); dot(x+1,y-2,ink); dot(x,y,'#903635'); }
              if (this.doodle > 0.7) for (const dx of [-2,1]) {
                dot(x+dx,y+2,'#7f3040',2,2); dot(x+dx-1,y+4,ink,3);
              }
              break;
            }
            dot(x - 7, y - 5, '#572f32', 15, 9); dot(x - 6, y - 5, '#ecc68f', 13, 8);
            dot(x, y - 5, '#b78562', 1, 8);
            for (let j = 0; j < 3; j++) {
              dot(x - 5, y - 4 + j * 2, '#955b49', 4 - j % 2);
              dot(x + 2, y - 4 + j * 2, '#955b49', 3);
            }
            if (p.item === 'map') line(x - 5, y - 3, x + 4, y + 1, '#538b98');
            if (this.hat > 0) {
              dot(x + 1, y - 2, cream, 5, 4);
              dot(x + 2, y - 1, ink); dot(x + 4, y - 1, ink);
              if (this.hat > 0.3) dot(x + 1, y - 2, ink, 5);
              if (this.hat > 0.6) dot(x + 2, y - 4, ink, 3, 2);
            }
            if (p.item === 'sketch') {
              dot(x - 6, y - 5, cream, 6, 7);
              dot(x - 5, y - 4, '#70484d', 4); dot(x - 4, y - 3, '#70484d'); dot(x - 2, y - 3, '#70484d');
              dot(x - 4, y - 1, '#b06b56', 3);
              if (this.id === 'backrow') {
                dot(x-6,y-5,'#a53d2f',6,7); dot(x-5,y-3,cream,4,4);
                dot(x-5,y-2,ink); dot(x-2,y-2,ink); dot(x-4,y-1,'#ca7051');
                dot(x-4,y,'#a53d2f',2); dot(x-5,y+1,'#e26787',4);
              }
              if (this.id === 'mage+archer3') {
                dot(x + 1, y - 5, cream, 6, 7);
                line(x + 2, y - 5, x + 5, y - 2, ink); line(x + 5, y - 2, x + 2, y + 1, ink);
                dot(x + 2, y - 5, '#985446', 1, 7);
              }
            }
            if (a.page) dot(x - 6 * a.page, y - 5 - 2 * a.page, white, 6 * a.page, 7);
            break;
          }
          case 'sword': {
            const d = a.handDir ?? dir;
            // Sophie is sketching his hands on the hilt. Plant the blade in
            // the grass on his side of the book and let it pivot at the tip.
            if (this.id === 'hero+mage1') {
              const foot = Math.round(a.x + d * 7), ground = Math.round(a.y);
              line(x, y - 3, foot, ground, ink);
              line(x, y + 2, foot, ground, '#e6774b');
              line(x + 1, y + 2, foot + 1, ground - 1, cream);
              dot(x - 4, y + 1, ink, 9, 2); dot(x - 3, y + 1, gold, 7);
              dot(x - 1, y - 3, gold, 3, 1);
              break;
            }
            const firestorm = this.id === 'hero+mage3';
            const tip = x + d * (firestorm ? 6 : 10), top = y - (firestorm ? 16 : 14) + Math.round(a.tilt * 0.12);
            if (firestorm) {
              // The flame leans towards Sophie's moving wrist before Ash
              // notices the first blue arc. Keep the charge on the blade
              // after her hand pulls free, into the illustrated finish.
              const hand = this.seats.mage.wrist || this.hand(this.seats.mage);
              const bend = this.flame * (1 - this.discharge);
              const fx = tip + (hand.x - tip) * bend * 0.48, fy = top - 4 + 5 * bend;
              const sway = Math.sin(this.t * 8);
              line(tip,top,fx+sway,fy,'#f3552c');
              line(tip+1,top,fx+1,fy+1,gold);
              if (this.spark) {
                const x2 = lerp(hand.x, x + 1, this.discharge);
                const y2 = lerp(hand.y, y - 3, this.discharge);
                const wave = Math.sin(23 * this.t);
                q.save(); q.globalAlpha *= this.spark;
                let px = tip, py = top;
                for (let j = 1; j <= 6; j++) {
                  const f = j / 6, drift = Math.sin(f * Math.PI);
                  const nx = lerp(tip,x2,f) + drift * ((j%2 ? 2 : -2) + wave);
                  const ny = lerp(top,y2,f) + drift * Math.sin(2*j + 15*this.t);
                  line(px-1,py,nx-1,ny,'#447adf'); line(px,py,nx,ny,j%2 ? ice : white);
                  px = nx; py = ny;
                }
                q.restore();
              }
            }
            line(x - d * 2, y + 3, tip, top, ink);
            line(x, y, tip, top, this.id === 'act7' ? gold : '#ec8051');
            line(x + d, y - 2, tip, top - 1, cream);
            line(x - d * 2, y - 4, x + d * 5, y, gold); break;
          }
          case 'arrow': case 'broken': case 'feather':
            if (p.item !== 'feather') line(x - 9, y + 1, x + 9, y - 2, '#d89153');
            if (p.item === 'broken') { dot(x, y, ink, 2); line(x + 2, y + 2, x + 8, y + 1, cream); }
            for (let j = 0; j < 5; j++) dot(x - (p.item === 'feather' ? 2 : 8) + j, y - 1 - j % 2, j % 2 ? white : '#e68d65', 1, 3);
            break;
          case 'bow':
            for (let i = -13; i <= 13; i++) dot(x - dir * i * i / 27, y + i, Math.abs(i) > 11 ? white : '#c87c45', 2);
            line(x - dir * 6, y - 12, x - dir * 6, y + 12, cream);
            dot(x, y - 2, gold, 2, 5); break;
          case 'soup':
            dot(x - 4, y - 3, ink, 9, 3); dot(x - 3, y, ink, 7, 1);
            dot(x - 3, y - 2, '#bb6840', 7, 2); dot(x - 3, y - 3, '#ffbb55', 7);
            dot(x - 2, y - 2, cream, 2); break;
          case 'cup': csCup(q, x, y, true); break;
          case 'pot': csPot(q, x, y + 3, this.t, 1, true); break;
          case 'blue': case 'green': case 'cord':
            for (let i = 0; i < 11; i++) dot(x + Math.sin(i * 0.6 + this.t * 2) * 2, y + i - 3, p.item === 'blue' ? '#599afa' : p.item === 'green' ? '#80ee85' : cream, 2);
            break;
          case 'pillow': case 'wrap': case 'cloth': case 'scarf': case 'cloak': {
            const yy = y;
            if (p.item === 'pillow') {
              const squash = p.tuck > 0.85 ? 1 : 0;
              dot(x-6,yy-3+squash,ink,13,7-2*squash);
              dot(x-5,yy-2+squash,'#dda47d',11,5-2*squash);
              dot(x-4,yy-2+squash,cream,9,3-squash);
              break;
            }
            dot(x - 6, yy - 3, '#472438', 13, 7); dot(x - 5, yy - 2, p.item === 'cloak' ? '#9a4f58' : '#e8bea2', 11, 5);
            dot(x - 4, yy - 2, cream, 8); break;
          }
          case 'bread': case 'ginger': case 'cake':
            dot(x - 4, y - 1, '#95402c', 9, 4); dot(x - 3, y - 2, '#e79447', 7, 4);
            dot(x - 2, y - 3, p.item === 'cake' ? white : cream, 5); break;
          case 'coin': case 'seeds': case 'buttons':
            if (p.covered) {
              if (p.covered < 0.8) dot(x - 2, y - 2, gold, 2, p.covered > 0.25 ? 1 : 2);
              break;
            }
            for (let i = 0; i < (p.item === 'coin' ? 1 : p.item === 'buttons' ? 2 : 6); i++)
              dot(x - 2 + i % 3 * 3, y - 2 + Math.floor(i / 3) * 2, gold, 2, 2);
            break;
          case 'gloves': case 'boots': case 'socks':
            for (const dx of [-4, 1]) {
              dot(x + dx, y - 4, cream, 3, 2); dot(x + dx, y - 2, '#895046', 3, 6);
              dot(x + dx + 1, y + 2, '#48283b', 4, 2);
            }
            break;
          case 'box': case 'gear':
            dot(x - 5, y - 4, ink, 11, 8); dot(x - 4, y - 3, '#b5643c', 9, 6);
            dot(x - 4, y - 2, gold, 9); dot(x - 2, y - 1, cream, 5, 3);
            if (p.item === 'gear') line(x + 3, y, x + 9, y - 7, gold);
            break;
        }
        q.restore();
      }

      if (this.charge) {
        const h = this.hand(this.seats.mage);
        for (let j = 0; j < 4; j++) {
          const theta = this.t * 7 + j * Math.PI / 2;
          dot(h.x + Math.cos(theta) * 3, h.y + Math.sin(theta) * 3, j % 2 ? white : ice);
        }
      }
      for (const a of Object.values(this.seats)) if (a.doze > 0.75) {
        const x = a.x - 9 * a.dir, y = a.y - 30 - Math.round(3 * Math.sin(this.t * 2));
        dot(x, y, cream, 4); dot(x + 2, y + 1, cream); dot(x + 1, y + 2, cream); dot(x, y + 3, cream, 4);
      }
      for (const { name, a, b, u, pulse } of this.fx) {
        const hand = this.hand(a), other = this.hand(b), d = a.dir;
        const x = hand.x, y = hand.y, head = a.y - 29 - a.up * 9;
        q.globalAlpha = Math.min(1, pulse * 4);
        switch (name) {
          case 'sing':
            for (let j = 0; j < 3; j++) {
              const f = u * 1.4 - j * 0.23;
              if (f < 0 || f > 1) continue;
              const xx = a.x + d * (9 + f * 10), yy = head - 13 * f + Math.sin(f * 6);
              dot(xx, yy, cream, 3, 2); dot(xx + 2, yy - 4, white, 1, 5); dot(xx + 3, yy - 4, gold, 2);
            }
            break;
          case 'surprise': case 'blush': case 'clap':
            for (let i = -1; i <= 1; i++) {
              const xx = name === 'clap' ? x : a.x - d * 8, yy = name === 'clap' ? y - 4 : head - 5;
              line(xx + i * 2, yy, xx + i * 5, yy - 4 - 3 * u, name === 'blush' ? '#ff8677' : cream);
            }
            break;
          case 'braid':
            for (let i = 0; i < 9; i++) dot(b.x - b.dir * (7 + i % 2), b.y - 25 + i, i % 2 ? '#8c5531' : '#462732', 2);
            dot(b.x - b.dir * 9, b.y - 17, '#ed9351', 4, 2); break;
          case 'draw': case 'stitch': case 'scrape': {
            const sx = this.prop?.x ?? x, sy = this.prop?.y ?? y;
            line(sx + a.swing, sy, sx + a.swing + 4 * d, sy - 6, name === 'draw' ? '#563338' : white);
            if (name === 'scrape') for (let i = 0; i < 4; i++) dot(sx + i * 2, sy + 11 * ((i * 0.31 + u) % 1), gold);
            break;
          }
          case 'dust': case 'cold': case 'embers': case 'cast': case 'light':
            for (let j = 0; j < 15; j++) {
              const f = (j / 15 + u) % 1, hot = name === 'embers' || name === 'light';
              const xx = name === 'dust' ? b.x : hot && this.prop ? this.prop.x : x;
              dot(xx + 9 * Math.sin(j * 8) * f, y - f * 16, name === 'dust' ? '#b29895' : hot ? gold : ice, j % 3 ? 1 : 2);
            }
            break;
          case 'bolt': {
            let last = 0;
            const end = this.prop || other;
            const X = end.x + (end.item === 'bow' ? 2 * d : -5 * d), Y = end.y - 13;
            for (let i = 1; i <= 12; i++) {
              const f = i / 12, wobble = Math.sin(i * 2 + Math.floor(u * 18)) * 2 * Math.sin(Math.PI * f);
              line(lerp(x, X, f - 1 / 12), lerp(y, Y, f - 1 / 12) + (i === 1 ? 0 : last), lerp(x, X, f), lerp(y, Y, f) + wobble, i % 3 ? white : ice);
              last = wobble;
            }
            break;
          }
          case 'ice': case 'ramp':
            for (let i = 0; i < 24 * smooth(u * 2); i++) {
              const yy = name === 'ramp' ? b.y - i * i / 39 : a.y + a.lift;
              dot(308 + i, yy, ice); dot(308 + i, yy - 1, i % 3 ? white : '#6490d0');
            }
            break;
          case 'water':
            for (let i = 0; i < 22; i++) {
              const r = i / 7 + 10 * u;
              dot(this.prop.x + 10 * Math.cos(r), this.prop.y + 3 * Math.sin(r) - u * 6, i % 3 ? ice : white);
            }
            break;
          case 'lantern': dot(x - 2, y + 2, gold, 5, 6); dot(x - 1, y + 3, white, 3, 4); break;
          case 'tracks':
            for (let i = 0; i < 5; i++) { dot(306 + i * 6, 276 + i % 2, ink, 3, 2); dot(306 + i * 6, 280 + i % 2, ink, 2); }
            break;
          case 'mop': line(282 + 76 * u, 276, 271 + 76 * u, 246, '#c98b57'); dot(276 + 76 * u, 275, '#b5a49a', 13, 3); break;
          case 'lightWalk': case 'lights':
            for (let i = 0; i < (name === 'lights' ? 7 : 1); i++) dot(302 + i * 6 + 8 * Math.sin(6 * u), 221 + 4 * Math.cos(i + u * 6), gold, 2, 2);
            break;
          case 'spider': line(x, y - 14, x, y, cream); dot(x - 1, y, ink, 3, 3); dot(x - 2, y + 1, ink, 5); break;
        }
      }
      q.restore();
    });
  }
}
