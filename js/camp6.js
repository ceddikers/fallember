'use strict';
// The fleet, beach and dunes use the far-shore camp. The conversations below
// are optional. Nothing needed for the ridge lives behind the Talk command.
if (typeof CAMP4 !== 'undefined' && typeof CAMP4_TALKS !== 'undefined') {
  Object.assign(CAMP4, {
    16: { field: 'fleetlate', worn: [108, 76, 61], dx: 0, dy: -6, night: ['#817ca3', '#b7a3b5', '#ccb8b8'],
      lamps: [[148, 157, 52, [255, 180, 110], 0.26]], fog: [], pan: true },
    17: { field: 'lastbeachlate', worn: [173, 130, 106], dx: 0, dy: 0, night: ['#8a829d', '#cab7b8', '#d3beb1'],
      lamps: [], fog: [[120, 189, 126, 0.13]] },
    18: { field: 'duneslate', worn: [149, 110, 93], dx: 0, dy: 0, night: ['#65648e', '#ab9bb0', '#ceb9be'],
      lamps: [], fog: [] },
  });
  Object.assign(CAMP4_TALKS, {
    16: [
      { id: 'whiteThread', need: ['healer', 'archer'], lines: [
        ['healer', 'worried', "I was going to cut this bit of thread off."],
        ['archer', 'neutral', "Leave it. That's how he'll know it's hers."],
        ['healer', 'sad', "She made me do the other cuff to match."],
        ['archer', 'worried', "With the white thread?"],
        ['healer', 'smile', "She said it looked very smart against the blue. I believed her for years."],
        ['archer', 'neutral', "So did I.", { healer: 'look' }],
        ['healer', 'surprised', "You remember that coat?"],
        ['archer', 'grin', "I asked you to do mine. You charged me."],
        ['healer', 'amused', "You paid me in plums!"],
        ['archer', 'grin', "I had to go over a wall for those."],
      ] },
      { id: 'nightSignal', need: [], lines: [
        ['sister', 'neutral', "Do you remember what you used to do when I came up the lane after dark?"],
        ['hero', 'neutral', "Lean out the window and yell."],
        ['sister', 'teasing', "And after the old man made you stop yelling?"],
        ['hero', 'half', "I put my hand over the lamp."],
        ['sister', 'happy', "Twice for hello."],
        ['hero', 'neutral', "Three times meant you'd better hurry. He'd started on your supper."],
        ['sister', 'laugh', "That was you. I could see you eating it."],
      ] },
    ],
    17: [
      { id: 'secondBow', need: ['duelist'], lines: [
        ['rival', 'neutral', "Do you have to take a bow after every single fight?"],
        ['duelist', 'smirk', "You'd prefer two?"],
        ['rival', 'quiet', "I tried it this morning. Felt like an idiot."],
        ['duelist', 'surprised', "Show me."],
        ['rival', 'annoyed', "You'll laugh."],
        ['duelist', 'neutral', "I'll go first."],
        ['rival', 'neutral', "How's that?"],
        ['duelist', 'neutral', "Stay down a moment. Give them time."],
        ['rival', 'quiet', "For what?"],
        ['duelist', 'smirk', "There. Hear that?"],
        ['rival', 'grin', "Do it again."],
      ] },
      { id: 'bootPrint', need: [], lines: [
        ['sister', 'neutral', "See that big footprint? Put your foot in it."],
        ['hero', 'neutral', "It's mine."],
        ['sister', 'surprised', "All of it?"],
        ['hero', 'half', "How little do you think I am?"],
        ['sister', 'quiet', "I used to carry you by that bit on the back of your coat."],
        ['hero', 'neutral', "I remember. It tore."],
        ['sister', 'teasing', "You had both pockets full of rocks."],
        ['hero', 'half', "I was building you a house."],
      ] },
    ],
    18: [
      { id: 'mapHome', need: ['mage', 'archer'], lines: [
        ['mage', 'neutral', "Can you draw me the way to your house?"],
        ['archer', 'neutral', "From where?"],
        ['mage', 'happy', "From mine."],
        ['archer', 'surprised', "You're coming to see me?"],
        ['mage', 'flustered', "I'd like to. If you'd like me to."],
        ['archer', 'neutral', "Where's the nearest bridge to you?"],
        ['mage', 'neutral', "Here. It's a long way round."],
        ['archer', 'grin', "Meet me there. I'll come the rest of the way with you.", { mage: 'soft' }],
        ['mage', 'happy', "That's almost all the way."],
        ['archer', 'neutral', "Yeah."],
      ] },
      { id: 'practiceGrip', need: [], lines: [
        ['rival', 'quiet', "Give me your hand a minute."],
        ['hero', 'neutral', "What for?"],
        ['rival', 'neutral', "Pull. Hard as you can."],
        ['hero', 'surprised', "Hey! Let go!"],
        ['rival', 'quiet', "Sorry. When we jump, do you think I could hang on to you?"],
        ['hero', 'neutral', "Yeah."],
        ['rival', 'quiet', "My palms are sweating already."],
        ['hero', 'neutral', "Here. Grab my wrist. I'll take yours."],
        ['rival', 'grin', "Now pull."],
        ['hero', 'half', "You'll land in the fire."],
        ['rival', 'grin', "Move over, then."],
      ] },
      { id: 'crookedKnot', need: [], lines: [
        ['sister', 'neutral', "Who taught you to tie that scarf?"],
        ['hero', 'half', "You."],
        ['sister', 'surprised', "I did a terrible job."],
        ['hero', 'neutral', "I could never see what you did with the short end. Your hand was in the way."],
        ['sister', 'quiet', "Here. Come round this side so you can see."],
        ['hero', 'neutral', "Will you do it for me tomorrow?"],
        ['sister', 'happy', "Course I will."],
      ] },
    ],
  });
}
