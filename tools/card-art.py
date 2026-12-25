"""Three Pots: drawn pictures for the cards (2026-12-23, the user: "can we make the art look like actual anime artwork somehow? or like just having an art style instead of this weird art from code?")

  python tools/card-art.py refs     writes docs/look/cards/: ref-1 to ref-7 (what to draw, laid out as the finished sheet should be) and PROMPTS.md. From sheet 3 on they show the game's own
                                    sprites (docs/look/cards/sprites), and every description was written from those: the old card paintings had drifted from them (a wolf for the hare, a man for the old woman)
  python tools/card-art.py in       imports all finished sheets (png, webp or jpg) into the game
  python tools/card-art.py in 14    imports only sheet 14, leaving other artwork untouched

One card can also have a picture of its own, docs/look/cards/<id>.png. The newest picture of a card is the one used. Cards without a drawn picture keep the one painted by code (tools/bake-cards.js leaves the drawn ones alone).
"""
import json, os, re, sys, time
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PICS = os.path.join(HERE, 'cardpics'); LOOK = os.path.join(HERE, '..', 'docs', 'look', 'cards'); IDX = os.path.join(PICS, 'index.js')
CELL = (516, 688); CARD = (512, 736); LITTLE = (160, 208)
# sheet: how many across and down, then each card from the top left: id, and what it shows
SHEETS = [
 (4, 3, [
  ('xReaper', 'a pale teenage girl with long silver hair in two tails tied with red bows, blue eyes, small calm smile, white sailor collar with a red bow over a dark coat, a giant scythe curving over her head, wheat, big moon at dusk'),
  ('xRival', 'a cocky grinning young swordsman with messy golden-orange hair (not red), a red coat with gold trim, a burning sword wrapped in lightning over his shoulder'),
  ('xSable', 'a tall proud woman with long silver-white hair and blank white eyes, a buttoned black coat, black fire edged in white all around her'),
  ('xStranger', 'a gentle older traveller with lavender-grey hair tied up, light stubble, a pale patterned shawl, smiling at a glowing paper lantern'),
  ('xClimber', 'a cocky teenage boy with messy blond hair and green eyes, bandaged hands, climbing over a ledge with a huge pack and a lantern, green scarf, sunrise'),
  ('xJuggler', 'a young woman juggler with a long violet ponytail and a half smile, red marks under her eyes, a torch, a knife and a plate in the air, amber stage light'),
  ('xFell', 'a young man made of blue ice with short blue hair, a red scarf blowing in the wind, sad calm eyes, snow falling, a sword on his back'),
  ('xInk', 'a calm swordsman in a wide straw hat, eyes hidden, holding a big brush, a black ink dragon painted in the air behind him, cream paper background'),
  ('xSaint', 'a blindfolded saint in a white veil with a gold crescent crown, calm face, small moons in a ring around her head, deep blue night'),
  ('xDealer', 'an old card dealer with a white beard, a pipe with curling smoke and green glasses, holding up a fan of cards with a gold card in front'),
  ('xSix', 'a gunslinger in a wide brown hat aiming a big revolver straight at the viewer, burning eyes, red scarf, orange sunset'),
  ('xDrummer', 'a laughing storm drummer with wild white-green hair, red face paint, two drumsticks raised, a ring of drums behind him, a gold lightning bolt')]),
 (4, 3, [
  ('b1', 'a purple wyvern diving straight at the viewer, wings spread, jaws open, in front of a huge red sunset sun'),
  ('b2', 'a lean brown jackal in profile, ears up, one glowing orange eye, teeth bared, red sunset'),
  ('b3', 'a hooded traveller in a wide ash-covered hat, face in shadow, thin beard, holding up a red lantern, red dusk'),
  ('b4', 'a giant blue-grey heron monster in profile, long dagger beak, small angry red eye, reeds and a low sun behind'),
  ('bCold', 'five old blue steel swords hanging in the air point down, nobody holding them, cold glow on the edges, blood-red sky'),
  ('bPick', 'a scavenger in goggles and a red headscarf, scarf over the lower face, carrying an iron pan of glowing coals'),
  ('c1', 'a big dusty brown moth seen from the front, eye spots on its wings, a glowing lantern hanging under it'),
  ('c2', 'an old hooded farmer in a moss-green cloak, long white beard, a sickle in one hand and a small lamp in the other, wheat behind'),
  ('c3', 'a noble white stag from the front, golden antlers, calm glowing eyes, warm light behind its head'),
  ('c4', 'a huge bearded man with wild red hair and closed eyes, a round millstone behind his head like a halo, beads in his white beard'),
  ('cFire', 'a guard in a hood and a plain metal mask carrying a tall burning brazier, bright fire on one side of the face'),
  ('cLamp', 'a black and gold sea-dragon with a fin crest, its long tail curling over its head with a glowing lamp at the tip')]),
 (4, 3, [
  ('l2', 'a storm ray gliding through rain like a kite, dark storm-blue back with small thorns down the spine, two small pale eyes, blue-white lightning along the edges of its wide wings, a long barbed whip tail'),
  ('l3', 'a charging giant boar, dark red-brown bristles, a tall rust-red mane standing up along its back, small amber eyes, curved ivory tusks, forest at night'),
  ('l4', 'a lean grey wolf with a frost-grey coat and near-black legs, glowing teal-green eyes, snarling at the viewer out of thick fog between dark pines'),
  ('l5', 'a young dragon, dark charcoal-brown plates with glowing ember cracks between them, a round skull with two stubby horns swept back, a blunt snout, small folded wings, curious amber eyes'),
  ('l5x', 'the same dragon full grown, breathing fire, charcoal-brown plates with wide glowing ember cracks, long swept-back horns, big wings open'),
  ('lRam', 'a black ram head-on, thick curly black wool with grey streaks, huge ridged bronze-grey horns with pale lightning jumping between them, white glowing eyes, a dark hilltop under a storm'),
  ('lToad', 'a wide toad made of dark cracked stone plates with glowing orange coals in the cracks, half-closed amber eyes, its throat puffed out and glowing like a furnace'),
  ('s3', 'a big near-black beetle, one long horn sweeping up from its head, glowing ember lines on its wing cases, seen low from the front, a dark hill behind'),
  ('s4', 'a hulking green ogre with a small head set low and forward, a heavy brow, small amber eyes, two tusks, a black topknot tied with rust-red cord, a spiked iron shoulder plate, a huge wooden club full of nails over his shoulder'),
  ('s5', 'a hunched giant golem of pale grey stone with moss on its back, two short glowing orange slits for eyes, a glowing orange rune on its chest, a heavy iron chain across it, one huge fist raised toward the viewer'),
  ('s6', 'a giant mole-like digging beast bursting out of the ground, a broad shovel of slate-grey stone plates over its skull and snout, a collar of stone spikes, dark velvet fur, long claws, tiny amber eyes and amber glowing in the seams of the plates'),
  ('sCairn', 'a creature made of flat dark slate stones stacked with gaps between them, blue light shining out of the gaps, moss on the top and bottom stones, one round golden eye and two small blue ones, a torn red scarf and an old boot caught between the stones')]),
 (4, 3, [
  ('sMail', 'an empty suit of black armour with gold edges, its pieces held apart by drifting grey-violet smoke, a helmet with no face in it, smoke streaming back from it like a plume, a glowing ember in its chest, a notched silver sword'),
  ('xAllIn', 'an old card dealer with swept-back white hair and a full white beard, a worn dark coat with green patches, a pipe with a red ember, leaning in and pushing tall stacks of red, white and gold chips toward the viewer'),
  ('xAsOne', 'one tall pale figure made of two people: long black and silver-white hair, one rose-red eye, the other eye hidden under a gold band, a steel hand and a bare hand, one huge wing of black feathers with stars in it, a great pale crescent moon behind'),
  ('xAshMother', 'a long lean near-black fox-like beast with a pale mask of ash on its face, one ear torn, burning orange eyes, teeth showing, three long pale plumes of ash for tails rising behind it'),
  ('xBearer', 'a towering heavy knight in black plate, frozen, thick white-blue ice over one shoulder and one side of his closed helmet, a torn dark red cape, a huge dark sword held over his shoulder, pale blue light'),
  ('xCollector', 'a huge calm old soldier with white hair and a long white braided beard, a worn brown leather coat with dark steel plates, a great fan of nine different weapons strapped to his back, coloured tassels on them, a tall red-shafted halberd in one hand'),
  ('xDancer', 'a storm dancer, a young woman with black hair in a high bun with a long silver pin, a dark blue-black jacket with a high collar, a folded black kite rising behind her like two tall wings, two open steel war fans with white-blue edges in front of her'),
  ('xDiver', 'a hulking diving suit of dark riveted iron with brass bands, three round windows glowing hot orange in the helmet and no face behind them, a thick hose going up, two big brass claws reaching for the viewer, deep teal water'),
  ('xDrake', 'a lean young black drake with a long neck, swept-back bronze horns, an iron muzzle and collar with a broken chain flying, a furnace glowing orange between its ribs, dark red sky'),
  ('xEel', 'the head and long neck of a giant sky eel coming down out of storm clouds, dark blue scales, a long jaw of needle teeth, a bright pale-blue eye, frilled fins behind the jaw, light glowing under its skin along its body'),
  ('xGlutton', 'a huge old lizard-like beast, dark grey-violet scales and spines, a wide grinning jaw of teeth, a great round belly worn so thin that it glows orange and shows the shapes of swords and shields it has swallowed'),
  ('xGrinder', 'a broad towering blacksmith in a dark leather hood with a scarf over the mouth, two fire-lit eyes, an iron stove strapped to their back with a glowing grate and a bent chimney smoking above, a hammer with a red-hot head')]),
 (4, 3, [
  ('xHands', "a giant's armoured hand coming down toward the viewer out of the dark, built from old armour: knights' helmets for knuckles with orange light in their eye slits, long silver swords for claws, torn red banners hanging from the wrist"),
  ('xHoard', "a low heavy dragon buried in its own hoard, a shell of melted gold coins and dead men's swords standing up out of it, a narrow horned skull with long ridged horns, a golden eye, long pale claws in front"),
  ('xHunter', 'a huge blue-black wyvern diving straight at the viewer through a storm, long thin swept-back horns, a scar across one eye, ragged wings spread wide, lightning in the clouds'),
  ('xKnight', 'a knight in heavy rusted steel plate scorched with branching lightning marks, bright white-blue light in the eye slit, a tall iron spike on the helmet, a torn navy banner on a pole at his back, both hands on a wide sword planted in front of him, storm'),
  ('xLancer', "a warrior in a helmet made from a young dragon's skull with long swept-back horns, a plain clay mask under it, armour of dark red scales over a burnt black coat, a long lance with a hollow steel head pointed at the viewer, three glowing orange vials on the belt"),
  ('xMagistrate', 'a broad stern man with brown hair and a short brown beard, tired golden eyes, dark violet-brown robes over old steel armour, a big ring of gold keys, carved stone tablets on a wooden frame on his back, both hands on the long handle of a maul with a square stone head banded in gold'),
  ('xMason', 'an ancient giant beast from the front, low and heavy, its back covered in overlapping blue-black plates like roof tiles with silver edges and thorns, a narrow armoured head with glowing pale-green eyes, a dark cave'),
  ('xNobody', 'a quiet young man with messy slate-blue hair falling over one eye, the other eye glowing green, a long black coat with the collar up over his mouth, both hands in his pockets, something long wrapped in old pale cloth on his back, a dark empty field'),
  ('xOutrider', 'a woman with a long black braid and pale blue eyes riding a dark brown horse at full gallop, an ash-grey and black coat, low behind its neck, a lance with a sky-blue pennant, dawn, dust'),
  ('xPainter', 'a very tall thin painter in a square mask of plain fired clay and a dark hood and wraps, a brush as long as a spear with a burning head, three hanging cloths behind painted with a fiery bird, horse and bull'),
  ('xPilgrim', 'a huge figure in burnt dark brown wraps and a deep hood, the lower face wrapped, two ember eyes, a broad notched slab of black iron with a glowing orange crack down it carried across the back of the neck with both wrists over it, ash drifting'),
  ('xRoped', 'a thin mountain climber with grey windblown hair, goggles with glowing gold lenses, a thick red scarf over the mouth, wound in coils of straw-coloured rope from neck to waist, an ice axe in each hand, snow')]),
 (4, 2, [
  ('xShroud', 'a tall still man with very long black hair over half his face, one rose-red eye, a torn black-violet cloak with its collar buckled over his mouth, a steel hand, a dark sword made of five pieces with rose light in the gaps between them'),
  ('xSkiff', "a ferryman in a flat straw hat with a white cloth over his nose and mouth, a dark teal coat, standing in a black boat that floats in the air with water dripping from it, a long pole with a hook, a glowing lantern on the boat's curled prow, moonlit clouds"),
  ('xSleeper', 'a brown hare the size of a house asleep with its head on its front paws, black-tipped ears laid flat along its back, one amber eye just opening, long whiskers, pale moon and tall grass'),
  ('xSun', 'a giant near-black dragon serpent reared up with blade-sharp scales, fire glowing in the cracks between them, long swept-back horns, and behind its head a thin burning ring of fire with silver swords standing round it like the rays of a sun'),
  ('xSurveyor', 'a young woman with a short dark bob and round gold glasses, a long navy coat with gold buttons and a satchel of rolled maps, very sure of herself, holding a red and white striped measuring staff taller than she is, a brass plumb line hanging from her other hand'),
  ('xSweeper', 'a tiny bent old woman in a red headscarf with narrow amber eyes and grey hair, a fringed teal shawl and an apron, holding a straw broom twice her height tied with red cord, sparks and ash flying off it'),
  ('xTamer', "a fierce woman with a young dragon's skull and its long horns worn as a hood, a mane of pale hair coming out of the back, a dark leather vest and a red cloth on one arm, cracking a whip made of tail bones, embers behind her"),
  ('xTwo', 'a man made of gold fire and a woman made of pale blue fire dancing slowly, holding each other, eyes closed, foreheads close, sparks of both colours going round them in the dark')]),
 # (the user said "I'll remake them": four cards of sheet 2 that came out beautiful but unlike the ones in the game)
 (2, 2, [
  ('bCold', 'a tall bird made entirely of swords, icy blue blades for feathers, neck and legs, gold sword hilts for its joints, a shining blade for a beak, dark red sky'),
  ('cLamp', 'a teal river serpent rearing up, pale fan-shaped fins behind its head, a big orange eye, needle teeth, whiskers, and a round golden light glowing at the tip of its long curling tail, dark water'),
  ('c2', 'a bent old man in a ragged near-black hood and robe, narrow eyes, a pan of burning coals held high on a crooked pole above him, a long charred club dragging behind, ash fields at dusk'),
  ('cFire', 'a broad heavy figure in thick charcoal wraps and a knitted hood, narrow ember eyes, hugging a big iron basket of roaring fire in both arms, an iron shovel across the back, night')]),
 # (2026-12-24: area 4's elites, then its bosses and the Tailor. Until these are made the cards wear stand-ins: the game's own sprites on the game's own places)
 (3, 3, [
  ('xFigure', "a carved and painted wooden woman off the front of a ship, come to life: long wavy dark-red hair blown straight back, a gold crown, blue and gold carved armour and a skirt of weathered painted planks with visible wood grain that ends in a curling wave, one arm reaching forward, a broken chain and green seaweed behind her, spray on both sides"),
  ('xCaptain', 'a big old drowned sea captain, a wide black hat with barnacles on it, a long thick braided straw-white beard, a dark blue coat gone green at the edges with gold shoulders, a red sash, a whole wooden ship\'s wheel strapped to his back with one brass spoke, a cutlass held out toward the viewer'),
  ('xHeron', 'a slender natural grey heron, white neck with black spots, a long black crest, an orange dagger beak, standing perfectly still on one leg in shallow water like a mirror, both wings spread forward round its head like a black umbrella, one yellow eye looking out from the shade'),
  ('xClerk', 'a very tall, very thin hotel night clerk with slicked black hair, tiny round glasses with light on them, a dark blue tailcoat with two rows of gold buttons and white gloves, swinging a huge iron ring with forty brass room keys on it, warm lamplight, a row of numbered doors behind him'),
  ('xBath', 'a huge calm strong woman, a bath attendant, a grey-blue towel tied round her hair, a white wrap with a wide dark blue belt, bare muscular arms, eyes closed, lifting a giant long-handled wooden scrubbing brush over her head, steam all round her'),
  ('xBand', 'three thin old musicians crowded together in black suits gone green at the elbows: a bald one with white tufts playing a fiddle, a bearded one sitting with a cello, one in a bowler hat and dark round glasses with a big drum with a red star on it strapped to his back, a ballroom with warm lamps'),
  ('xSignal', 'a serious young harbour signalman in a white uniform and white cap with red straps crossed on his chest, sleeves tied back, holding up two flags on long poles, one blue and white, one red and yellow, both snapping in the wind, fog and a long wooden pier behind'),
  ('xSteve', 'the strongest woman in the harbour, a dock worker with a flat cap, red-brown hair tied back, arms like barrels, a thick leather shoulder pad, blue-green work clothes and a wide belt with a hook, carrying a stack of heavy wooden crates on one shoulder with no effort'),
  ('xSwim', 'a tough cheerful old woman in a striped old-fashioned bathing suit, a rubber swimming cap covered in flowers, round goggles, mid-stroke with one arm reaching over, swimming through thick white fog as if it were the sea, a wake of fog behind her')]),
 (2, 2, [
  ('xPilot', 'a young harbour pilot with freckles and a long golden-orange plait blown by the wind, a cream shirt, a red neckerchief, blue rolled-up trousers, a big straw hat hanging on her back, holding a tall red and white striped sounding pole with a glowing brass lantern on top, small boat lights in the fog behind her'),
  ('xHost', 'an elegant host with smooth silver hair and closed eyes, a black tailcoat, white gloves and a white cloth over one arm, holding up a silver tray with a domed silver cover, an endless candlelit dining table with nobody at it behind, deep red curtains'),
  ('xHarbour', 'a small upright woman of sixty, a harbour master, in a long yellow oilskin coat, a dark blue cap with a gold badge, grey hair tied back, a brass whistle, white gloves, a rolled sea chart under one arm, swinging a heavy iron crane hook on a chain, the huge dark back of a giant in the fog behind her'),
  ('xTailor', 'a cute young tailor with dark blue hair pinned up in a big bun with three gold-and-red pins, large blue eyes, a white shirt with full sleeves, a tape measure round her waist and a skirt sewn from pieces of many different skies, leaning on a pair of giant black and silver shears, a cut in the air behind her with stars showing through')]),
 # (2026-12-24: the four cards only the Dealer's shop has)
 (2, 2, [
  ('xOx', 'a huge bald quarryman with a short dark beard, bare thick arms, a torn grey shirt and a leather apron, dusty with stone, calmly carrying a whole round millstone on an oak pole over one shoulder, cut steps of a stone quarry behind him in the afternoon light'),
  ('xSawyers', 'two sisters who cut trees, both in red headscarves and dark blue work clothes, one tall and thin with a long orange-brown plait, one short and very strong, each holding one end of the same long two-handed saw that bends between them, a sunlit wood with fresh tree stumps'),
  ('xSack', 'a tall thin person with a rough burlap sack tied over the head, two torn eye holes with a small rusty glint in each, dark work clothes and a leather apron, one hand on a long wooden pole with a hook that holds a big round millstone with a rusty iron rim, a coil of rope, an old mill at dusk under a rust-red sky'),
  ('xLamp', 'a very tall narrow old lamplighter in a long black coat with many small buttons, a soft flat black cap and white gloves, holding a black iron pole twice his height with a burning taper on one side of the top, a brass bell on the other and small flames in cups up its length, a dark road behind him with lamps lit all the way down it')]),
 # (the same day: twelve monsters of the road, sold in the shop once you have met them)
 (4, 3, [
  ('xKeg', 'a short, very wide miner with a big red beard, a leather cap with a lit candle stub on it and round dark goggles, a tall stack of dark wooden powder kegs with red-hot iron hoops tied on his back, leaning on a coal shovel, a mine tunnel lit orange behind him'),
  ('xNetter', 'a tall fisherwoman in rubber waders and a dark green oilskin hood that shades her face, a long eel spear with five iron teeth, a wicker eel trap on her back, a fishing net with round orange corks hung over her front, a misty lake with pine trees behind her'),
  ('xRoof', 'a long, thin, dark-furred beast hanging upside down from the ceiling by its feet, a pale bony snout like a skull with small dark eyes, very long thin arms with pale claws reaching down toward the viewer, a dark stone hall in purple light'),
  ('xRod', 'a person in a black rubber hood and mask with two round glowing orange glass eyes, black rubber coat and gloves, a wide fan of five copper lightning rods on the back joined by a wire, holding a tall two-pronged copper fork, lightning over a dark hilltop behind'),
  ('xStilt', 'a lean person high up on tall wooden stilts wrapped in cloth, the stilts ending in red-hot iron shoes, a calm pale clay mask, a hood and shoulders of black dragon scales, a long burnt black coat, swinging a small iron pot of burning coals on a chain, seen from below, burning hills behind'),
  ('xPlanter', "a small old gardener in a straw hat as wide as a cartwheel, a leafy green coat, a big basket of old swords on the back, tipping a watering can that pours glowing embers, a garden at sunset where old swords stand in the ground in rows"),
  ('xRing', 'a tall dancer whose legs are the two arms of a giant drawing compass, dark blue steel with brass knees and brass points, a pointed hood with one thin upright line of blue-green light where the face would be, a torn dark cape, drawing a glowing blue-green ring on the floor in the middle of a spin'),
  ('xAnchor', 'a thin cheerful fisherman in a bright yellow rain hat and yellow coat, standing on the arms of an iron ship anchor much bigger than he is and holding on to its heavy chain, a grey harbour in the rain behind him'),
  ('xQuiet', 'a tall, thin, ghostly figure with very long wet black hair hanging over its whole face, one pale eye just showing through it, long pale arms and legs like stilts, one long finger held up for silence, standing in still black water by moonlight, rings spreading over the water'),
  ('xBarber', "a proud hotel barber with slick dark hair and a huge waxed orange-brown moustache that reaches out past his ears, a red and white striped waistcoat, rolled white sleeves, an open razor in one hand and a tall red, white and blue barber's pole in the other, a bright shop with round mirrors"),
  ('xCook', "a huge, jolly ship's cook with a very big round belly, a very tall white chef's hat, rosy cheeks and a round red nose, a white jacket and a stained apron with a red checked cloth, a giant iron ladle over one shoulder, a hot kitchen with copper pans and steam"),
  ('xBell', 'a cute hotel bell boy of about twelve with sandy hair, a red coat with gold buttons that is much too big for him, a round red hat, white gloves, proudly lifting a gold dome-shaped tray cover like a bell, a grand hotel staircase with red carpet and warm lamps')]),
 # (2026-12-24: area 5's nine elites, then its three bosses and three secret bosses)
 (3, 3, [
  ('xOcto', 'a giant orange-red octopus with heavy-lidded golden eyes, holding something stolen in every arm: a chair, a yellow and white parasol, a frying pan, a cutlass, a mop, a purple wizard hat, a lantern and a bucket, spray and a dark blue night sea behind it'),
  ('xRocket', 'a castaway with wild brown hair and blue goggles pushed up, a bright orange life vest over dark blue clothes, a bundle of coloured firework rockets on the back with a lit fuse, a brass and blue-green firework tube on one shoulder, standing on a raft with a wooden sign that says HELP, fireworks bursting over a night sea'),
  ('xEight', 'eight brothers who row together, all with the same curly brown hair and the same big moustache, in purple and white striped shirts, standing in one long thin wooden boat with their oars straight up, a tiny coach in a purple cap at the front shouting through a white megaphone, sunset over the sea'),
  ('xChief', "a fire chief in a shining brass helmet with a tall crest, a red coat and yellow braces, a huge red wheel of rolled canvas hose on the back, a red fire axe in one hand, a floating market with its lanterns and sails lit orange behind"),
  ('xWright', 'a very strong shipbuilder with huge arms, freckles and a red-orange beard, a green cap with a row of nails standing in the band, a green vest and a tool belt, a giant wooden mallet over one shoulder, half-built boats and sails behind'),
  ('xKite', 'a young kite fighter leaping on one bare foot, dark hair tied high with a long yellow headband, a white jacket painted with pink flowers and blue waves, a red sash, bandaged fists pulling a string, a huge dragon kite in the sky above, bright sails far below'),
  ('xPost', "an old postman with white hair and a white moustache in a deep blue uniform covered in stamps from everywhere, a peaked cap, carrying a brown leather mail bag bigger than he is, stuffed with letters and parcels, a red boxing glove on a spring sticking out of it, a tall lighthouse stair at night"),
  ('xShadow', 'a tall elegant woman with a short dark blue bob, a long plain high-necked black evening gown and long white gloves, making a shape with both hands in front of a lamp, and on the wall behind her the giant shadow of a wolf with its mouth open'),
  ('xGlass', 'a glassblower in a leather apron and thick gloves, round dark goggles and a blue-green glass breathing mask, lifting a long iron pipe with a huge glowing drop of melted orange glass on the end, sparks, dark green tiles')]),
 (3, 2, [
  ('xWhaler', 'a tired old whaler in a wide brown hat that hides the eyes, a heavy dark blue coat, a rope round the waist, bare feet, a very long harpoon with red ribbons in one hand, standing on a small raft on a wave, a big pale moon over the sea'),
  ('xAdmirals', "two old admirals back to back who can't stand each other: a tall thin upright dark-skinned one with white hair in a red and gold coat and a big black hat with red and white feathers, holding a long brass telescope with a blade on it, and a short round one with a white beard in a blue coat full of medals and an even bigger black hat, holding a ship's wheel, two rows of cannons and strings of small flags behind"),
  ('xKeeper', "an old lighthouse keeper with a bushy white moustache, round white glasses full of light, a dark blue cap, a white shirt with a red sleeve band, leaning on a long iron crank handle with brass ends, the giant blue-green glass lamp of the lighthouse behind him with two bright beams coming out of it"),
  ('xWeather', "two friends who are the weather: on the left Fair, a cheerful sunburned man with blond hair in a red and white striped blazer, lifting a straw hat in the sun; on the right Foul, a pale quiet person with a wild black thundercloud of hair with a yellow lightning bolt in it, a long black raincoat, holding an umbrella with a blue sky painted inside, in the rain. The picture is half sunshine and half rain"),
  ('xModel', "a maker of ships in bottles, dark brown skin, a big fan of round green magnifying lenses on a brass headpiece, one lens over the eye, a pale blue-grey padded work coat covered in little pockets, very long tweezers at the hip, holding a dark green bottle with a tiny ship inside, shelves full of bottles behind"),
  ('xLodger', 'an elegant lazy chess player with very long red-orange hair and sleepy eyes, a long flowing green and cream checked robe tied with a wide gold belt, holding up one white chess pawn between two fingers and looking at it, a cellar with a giant chessboard for a floor, candles and chalk drawings of chess games on green walls')]),
 (4, 3, [
  ('bCrawl', 'a huge dark brown centipede with many thin legs, a dark red head with long pincers and yellow drops on them, coming down head first from the ceiling of an old mine, a lamp far down the tunnel'),
  ('cOwl', 'a great owl as tall as a man, long brown and gold feathers hanging down like a cloak, two big ear tufts, huge round orange eyes, deep woods at night with a big low moon behind it'),
  ('lSwarm', 'hundreds of small black bats flying so close together that they make one giant monster head with one glowing red eye and long pale teeth, violet light, a black cave'),
  ('sShell', 'a big heavy pangolin with thick overlapping plates like dark blue-grey steel armour, dark green skin on the head and legs, one pale green eye, a cave with pale crystals'),
  ('xQuick', 'a long flat black lizard with a bright silver stripe of scales down its back, running so fast over hot stones that the dust stands up behind it, looking back over its shoulder, bright sun'),
  ('xBead', 'a calm dark-skinned holy woman in a pale lilac hood and wide robes, sitting on her knees with closed eyes, a giant string of brown wooden beads floating in a ring around her, some of the beads glowing gold, rows of candles'),
  ('xChain', 'two prisoners chained to each other at the ankle: a big bald dark-skinned man with a giant sledgehammer over his shoulder and a small angry red-haired one with a pickaxe, orange sashes, a dusty red quarry'),
  ('xTicket', 'an old ticket inspector with long white hair and a grey moustache, a blue peaked cap with a gold badge, a dark blue coat, a brown leather bag, holding a giant pair of steel ticket clippers, a ferry landing in the evening with lamps'),
  ('xPorter', 'a small cheerful hotel porter in a red cap, red scarf and blue jacket, carrying a tower of luggage three times his size on his back: brown and green suitcases, a big fish wrapped in string, a gold birdcage on the very top, a bright station hall with a glass roof'),
  ('xGull', 'a giant proud white and grey seagull with a yellow beak, a stolen gold pocket watch and a silver spoon hanging round its neck, one mean red-ringed eye looking at you, harbour and bright sky'),
  ('xWash', 'a strong washerwoman with a red spotted headscarf, green dress and white apron, arms folded, a big basket of laundry on her hip and a round cane carpet beater over her shoulder, a sunny rooftop with white sheets blowing on lines and soap bubbles'),
  ('xHaru', 'a quiet young samurai lord with a wide straw hat with small pink blossoms on it, long black hair tied back with a red ribbon, half closed dark red eyes, a blue robe, one hand resting on the sword at his side, cherry trees in full bloom at dusk, falling petals')]),
]
# the look. The first one is in every prompt; the others can be pasted over it
LOOKS = [
 ('Modern anime game art', 'a finished illustration like the character art of a modern big-budget anime game. Clean thin coloured lines, smooth cel shading in two or three clear tones with soft blends, glossy hair in big flowing locks, large expressive eyes with a detailed iris, small nose and mouth, fine cloth, leather and metal detail, a bright rim light, a softly painted background a little out of focus with drifting specks of light. Not pixel art, not 3D, not a photo.'),
 ('Inked action', 'a key frame from a modern sword-fighting anime. Thick black brush outlines round each figure and thin lines inside, flat colours with one hard shadow, big round eyes with a ringed iris, fire, wind and water drawn as bold swirling shapes like an old woodblock print. Not pixel art, not 3D, not a photo.'),
 ('Dark and glowing', 'a poster for a dark modern action anime. Thin sharp lines, muted colours, half of each face or body in flat black shadow, narrow intense eyes that glow, one strong cold or red light, thrown ink and dry brush marks in the background. Not pixel art, not 3D, not a photo.'),
 ('90s TV anime', 'a hand-painted cel from a 1990s TV anime. Soft dark lines, flat paint with one hard shadow, tall shiny eyes with big highlights, simple bands of shine in the hair, an airbrushed pastel sky, slight film grain. Not pixel art, not 3D, not a photo.'),
 ('Bold poster', 'a bold graphic poster of anime characters in black, white and red with one extra colour for each picture. Sharp angular shadows, heavy black shapes, a white cut-out edge round each figure, dots, stars and slashes of colour behind. Not pixel art, not 3D, not a photo.'),
 ('Pixel art, like the talking faces in Fallember', 'detailed 16-bit pixel art drawn like a high-end anime. Clean dark coloured outlines, crisp cel shading in three or four tones, lively hair and cloth in clear shapes, sharp expressive eyes, one strong light from behind or the side with a bright rim.')]
PROMPT = """Make one finished sheet of {n} anime trading card pictures: a grid {c} across and {r} down, every picture the same size, tall, 3:4.

{use}

Style, the same in every picture: {look}

Drawing: correct anatomy, natural hands with five fingers, both eyes level and matching, faces turned a little and never flat. Monsters and animals look powerful and believable, in the same lines and shading as the people. Dramatic poses and camera angles, a different one in each picture. Most faces look toward the viewer or a little to one side with both eyes clear, and only one or two look up.

Each picture: one subject, large, from the chest up unless it says otherwise. The face or head is in the middle, about a third of the way down, with a little room above it and at both sides. Keep faces out of the top left corner, where a number covers the picture. Everything important is in the top 70%. Words lie over the rest, but the picture shows through them and can be opened on its own, so finish it right down to the bottom edge: clothing, body, hands or ground. The background fills the picture to its edges.

No words, numbers, borders, frames, logos or signatures. A thin straight black line between the pictures.

From the top left, row by row:
{list}"""
SPRITES = 'The attached sheet shows these characters as they look in my game, in small pixel art, each in its own place. Keep who they are: the shape of the body, the hair, face covering, clothes, gear and colours. Do not copy the pixels, the plain backgrounds or the small standing poses: draw every one again from nothing as a large, detailed picture.'
DRAFT = 'The attached sheet is a rough draft. Use it only for who is in each place, what they wear or carry, and their colours. Do not copy how it is drawn: draw every face, hand, body and animal again from nothing, much better.'
MATCH = ' The other attached picture is a finished sheet from the same set. Match its style exactly: the same thin soft lines in dark colours, gentle painted shading, natural colours, eyes and finish. No thick black outlines, no neon colours, no hard comic book shading.'
def index():
    s = open(IDX, encoding='utf-8').read(); return json.loads(re.search(r'CARD_PICS = (\{.*\});', s)[1])
# a character as it is in the game (docs/look/cards/sprites, transparent, one dot a dot), as large as its place has room for
def sprite(id):
    s = Image.open(os.path.join(LOOK, 'sprites', id + '.png')).convert('RGBA'); k = min((CELL[0] - 36) / s.width, (CELL[1] - 60) / s.height); k = min(7, k); z = int(k) + 1; s = s.resize((s.width * z, s.height * z), Image.NEAREST).resize((max(1, round(s.width * k)), max(1, round(s.height * k))), Image.LANCZOS)
    a = Image.new('RGB', CELL, '#6f6a68'); a.paste(s, ((CELL[0] - s.width) // 2, (CELL[1] - s.height) // 2), s); a.paste('#0b0809', (0, 0, CELL[0], 2)); a.paste('#0b0809', (0, 0, 2, CELL[1])); return a
def refs():
    os.makedirs(LOOK, exist_ok=True); md = ['# Three Pots card pictures', '', 'Sheets 1 to 7 are done. **Sheets 8 to 14 are new**: the thirteen cards from area 4, the sixteen from the Dealer\'s shop, the fifteen from area 5, and the twelve that came with drawing cards. They wear stand-ins until these are made. From sheet 3 on, the `ref` pictures show the real characters from the game.', '',
      '1. Start with **sheet 1**, the main characters. Attach `ref-1.jpg`, paste the prompt, and ask for a square picture as large as it can make.', '2. If you like the look, do sheets 2 to 6. Attach that sheet\'s `ref` picture **and your finished sheet 2** (it has both people and monsters), so that they all match.', '3. Send the pictures to Claude, or save them in this folder as `sheet-1.png`, `sheet-2.png` and so on. Claude cuts them up and puts them in the game.', '',
      'Do them in any order after the first, a few at a time. Cards without a new picture keep the old one.', '', '- **Don\'t like the look?** Paste another style from [the end of this page](#other-looks) over the "Style" paragraph and make sheet 1 again.', '- **One card came out badly?** Ask for that card alone, as one tall 3:4 picture, and save it under its short name, such as `xSix.png`. The newest picture of a card is the one used.', '- **The rival, Sable and the Stranger** have pixel pictures already. Sheet 1 replaces them so that the whole set matches. Say so if you want the old ones kept.', '']
    for n, (c, r, cards) in enumerate(SHEETS, 1):
        W = Image.new('RGB', (c * CELL[0], r * CELL[1]))
        real = n > 2          # (the game's own sprites: the old paintings had drifted from them, and the first prompts with them)
        for i, (id, _) in enumerate(cards):
            if real and not os.path.exists(os.path.join(LOOK, 'sprites', id + '.png')): continue
            if real: a = sprite(id); W.paste(a, (i % c * CELL[0], i // c * CELL[1])); continue
            a = Image.open(os.path.join(PICS, id + '.webp')).convert('RGB'); a = a.resize((CELL[0], round(a.height * CELL[0] / a.width)), Image.LANCZOS).crop((0, 0, *CELL)); W.paste(a, (i % c * CELL[0], i // c * CELL[1]))
        if n > 7 or not os.path.exists(os.path.join(LOOK, f'ref-{n}.jpg')): W.save(os.path.join(LOOK, f'ref-{n}.jpg'), quality=93)          # (the first seven are finished: what they were made from is left as it was)
        md += [f'## Sheet {n}' + (' (four cards of sheet 2 again)' if n == 7 else ' (area 4\'s elites, new)' if n == 8 else ' (area 4\'s bosses and the Tailor, new)' if n == 9 else ' (the Dealer\'s shop, new)' if n == 10 else ' (the Dealer\'s shop: twelve monsters of the road, new)' if n == 11 else ' (area 5\'s elites, new)' if n == 12 else ' (area 5\'s bosses and secret bosses, new)' if n == 13 else ' (the cards that draw, new)' if n == 14 else ''), ''] + (['Four cards of sheet 2 look great but not like the ones in the game. This makes them again.', ''] if n == 7 else []) + [ 'Attach `ref-%d.jpg`%s. Ask for a %s picture.' % (n, '' if n == 1 else ' and your finished sheet %d' % (1 if n == 2 else 2), 'square' if r == 3 or (c, r) == (3, 2) else 'tall (3:4)' if c == r else 'wide (3:2)'), '', '```text', PROMPT.format(c=c, r=r, n=len(cards), use=(SPRITES if real else DRAFT) + (MATCH if n > 1 else ''), look=LOOKS[0][1], list='\n'.join(f'{i}. {t[0].upper() + t[1:]}.' for i, (_, t) in enumerate(cards, 1))), '```', '', 'Short names, in order: ' + ', '.join(f'`{id}`' for id, _ in cards), '']
    md += ['## Other looks', '', 'The prompts use "%s". To try another, paste one of these over the paragraph that starts with "Style".' % LOOKS[0][0].lower(), '']
    for t, x in LOOKS[1:]: md += ['### ' + t, '', '```text', 'Style, the same in every picture: ' + x, '```', ''] + (['Attach `style.png` too, and ask it to match that line work and shading.', ''] if t.startswith('Pixel') else [])
    open(os.path.join(LOOK, 'PROMPTS.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(md)); print('written:', os.path.normpath(LOOK))
def find(name):
    for e in ('png', 'webp', 'jpg', 'jpeg'):
        p = os.path.join(LOOK, name + '.' + e)
        if os.path.exists(p): return p
# the plain dark lines round a picture are cut away, up to 4% of a side
def trim(im):
    g = im.convert('L'); w, h = g.size; box = [0, 0, w, h]; dark = lambda b: g.crop(b).resize((32, 32)).getextrema()[1] < 26
    for _ in range(round(w * 0.04)):
        if dark((box[0], 0, box[0] + 1, h)): box[0] += 1
        if dark((box[2] - 1, 0, box[2], h)): box[2] -= 1
    for _ in range(round(h * 0.04)):
        if dark((0, box[1], w, box[1] + 1)): box[1] += 1
        if dark((0, box[3] - 1, w, box[3])): box[3] -= 1
    return im.crop(box)
def cuts(S, n, down):
    """where a sheet's pictures meet: the darkest straight line close to where it should be, or that place itself"""
    g = S.convert('L'); g = g.resize((g.width, 64), Image.BOX) if not down else g.resize((64, g.height), Image.BOX).transpose(Image.TRANSPOSE); L = g.width; px = g.load(); out = [0]
    for k in range(1, n):
        c = L * k / n; d = round(L / n * 0.05); best = min(range(round(c) - d, round(c) + d + 1), key=lambda x: (max(px[x, y] for y in range(64)), abs(x - c))); out.append(best if max(px[best, y] for y in range(64)) < 48 else round(c))
    return out + [L]
def cover(im, size, top=0.0, side=0.5):
    k = max(size[0] / im.width, size[1] / im.height); im = im.resize((max(size[0], round(im.width * k)), max(size[1], round(im.height * k))), Image.LANCZOS); x = round((im.width - size[0]) * side); y = round((im.height - size[1]) * top); return im.crop((x, y, x + size[0], y + size[1]))
# which part of a picture a small card shows (left, top, width), where the usual one puts the face under the number
SMALL = {'xFell': (0, 0, 420), 'xJuggler': (40, 96, 410), 'b2': (0, 24, 430), 'b4': (92, 20, 420), 'bCold': (0, 36, 512), 'c1': (0, 0, 512), 'c3': (16, 0, 480), 'cFire': (50, 10, 450), 'c2': (92, 0, 420),
         'l2': (20, 20, 472), 'l4': (100, 50, 412), 'l5': (40, 20, 440), 'l5x': (70, 0, 430), 'lRam': (0, 30, 512), 'lToad': (20, 0, 472), 's3': (14, 0, 498), 's4': (80, 30, 420), 's5': (30, 60, 440), 's6': (30, 40, 460), 'sCairn': (30, 0, 470), 'cLamp': (0, 0, 512),
         'sMail': (30, 10, 450), 'xAllIn': (84, 10, 428), 'xBearer': (40, 10, 430), 'xDiver': (10, 10, 490), 'xDrake': (20, 10, 430), 'xEel': (80, 30, 432), 'xGlutton': (60, 0, 440), 'xGrinder': (90, 20, 422),
         'xHands': (80, 20, 432), 'xHoard': (10, 20, 450), 'xKnight': (70, 0, 410), 'xLancer': (50, 0, 430), 'xMagistrate': (80, 10, 432), 'xMason': (56, 110, 400), 'xNobody': (112, 0, 380), 'xRoped': (40, 10, 440),
         'xShroud': (96, 20, 416), 'xSkiff': (0, 0, 480), 'xSleeper': (92, 20, 420),
         'bCrawl': (100, 190, 410), 'cOwl': (100, 0, 412), 'lSwarm': (0, 24, 476), 'sShell': (0, 184, 420),
         'xQuick': (50, 98, 462), 'xBead': (42, 0, 470), 'xChain': (0, 0, 512), 'xTicket': (50, 0, 440),
         'xPorter': (72, 182, 440), 'xGull': (74, 0, 438), 'xWash': (42, 0, 470), 'xHaru': (64, 0, 448)}
# a picture is a little wider than the card. Which side to keep, where something reaches an edge (0 the left, 1 the right; the middle if it is not here)
SIDE = {'bCold': 1, 'cLamp': 0.6, 'c2': 1, 'cFire': 0.3, 's3': 0.7, 'sCairn': 0.3, 'xSleeper': 1, 'xGrinder': 0.8,
        'sShell': 0, 'xQuick': 1, 'xPorter': 1}
# for a sheet that comes out bolder than the others: put its number in SOFTEN. The first sheet 7 needed it (colours a third stronger, four times as much black; the user, shown both: "yes soften"), its remake does not
SOFTEN = set()
def soften(im):
    a = np.asarray(im).astype(float) / 255; L = (a * [.299, .587, .114]).sum(2, keepdims=True); a = L + (a - L) * 0.80; lift = np.array([.115, .085, .115]); a = lift + a * (1 - lift); a += (a - 0.5) * 0.03
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype('uint8'))
def put(id, im):
    big = cover(im, CARD, 0, SIDE.get(id, 0.5)); big.save(os.path.join(PICS, id + '.webp'), quality=92, method=6); x, y, w = SMALL.get(id, (56, 34, 400))
    big.crop((x, y, x + w, y + w * LITTLE[1] // LITTLE[0])).resize(LITTLE, Image.LANCZOS).save(os.path.join(PICS, id + '-s.webp'), quality=94, method=6)
def bring(sheet=None):
    D = index(); done = []; small = []
    for n, (c, r, cards) in enumerate(SHEETS, 1):
        if sheet is not None and n != sheet: continue
        p = find(f'sheet-{n}'); S = Image.open(p).convert('RGB') if p else None; X, Y = (cuts(S, c, 0), cuts(S, r, 1)) if S else (0, 0)
        for i, (id, _) in enumerate(cards):
            own = find(id)          # the newest picture of a card wins
            if own and S and os.path.getmtime(p) > os.path.getmtime(own): own = None
            if own: im = Image.open(own).convert('RGB')
            elif S: im = trim(S.crop((X[i % c], Y[i // c], X[i % c + 1], Y[i // c + 1]))); im = soften(im) if n in SOFTEN else im
            else: continue
            put(id, im); done.append(id); im.width < 380 and small.append(id)
    if sheet is not None and not done: sys.exit(f'No artwork found for sheet {sheet}')
    D['drawn'] = sorted(set(D.get('drawn', [])) | set(done)); D['over'] = [i for i in D['over'] if i not in D['drawn']]; D['ids'] = sorted(set(D['ids']) | set(done)); D['v'] = int(time.time() * 1000)
    D['stand'] = [i for i in D.get('stand', []) if i not in D['drawn']]
    open(IDX, 'w', encoding='utf-8', newline='\n').write("// made by tools/bake-cards.js and tools/card-art.py: which cards have a picture here (over: those with something that stands out past the card's edge. drawn: those with a drawn picture, from docs/look/cards. stand: a stand-in made from the game's own sprite, until it is drawn)\nconst CARD_PICS = " + json.dumps(D, separators=(',', ':')) + ';\n'); print(len(done), 'cards:', ' '.join(done)); small and print('a little small, may look soft up close:', ' '.join(small))
if __name__ == '__main__':
    if sys.argv[1:] == ['refs']: refs()
    elif len(sys.argv) == 1 or sys.argv[1:] == ['in']: bring()
    elif len(sys.argv) == 3 and sys.argv[1] == 'in' and sys.argv[2].isdigit(): bring(int(sys.argv[2]))
    else: sys.exit('Usage: card-art.py refs | in [sheet number]')
