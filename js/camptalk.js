'use strict';
// Camp conversations. Choose one exchange per rest. Bond talks keep their own row and rewards.
// Later conversations between friends can refer to the last bond talk they actually saw.
// A road choice stays in the save. Only follow up at camp if it happened on this trip.
function campRoadMatch(s, talk) {
  if (!talk.road) return true;
  const [id, choice] = talk.road;
  return s.roadMet?.includes(id) && (s.act || 1) <= ROAD_EVENTS[id].act + 1 &&
    typeof picked === 'function' && picked(id, choice);
}
const CAMP_CONVERSATIONS = [
  { id: 'onions', road: ['soup', 2], lines: [
    ['mage', 'happy', "You remembered the onions!"],
    ['hero', 'half', "You stood right there while I chopped them. Here."],
    ['mage', 'happy', "Mmm. ...You know, I liked your old soup, too."],
    ['hero', 'deadpan', "You paid a woman ten gold to fix it.", { mage: 'sweat' }],
    ['mage', 'flustered', "I know! I just..."],
    ['hero', 'half', "You want some more?"],
    ['mage', 'giggle', "Please."],
  ] },
  { id: 'pineneedles', road: ['frozenPond', 0], lines: [
    ['mage', 'neutral', "Simon? Could you write down how you did the fish?"],
    ['duelist', 'surprised', "You want the recipe?"],
    ['mage', 'giggle', "He does. He's embarrassed to ask.", { hero: 'sweat', duelist: 'laugh' }],
    ['hero', 'deadpan', "The salt. I asked you to find out where he gets the salt.", { mage: 'duck' }],
    ['duelist', 'smirk', "Oh! I chop pine needles into it. Come on, I'll show you which ones."],
  ] },
  { id: 'hillcart', road: ['cart', 0], lines: [
    ['healer', 'worried', "You're not going back for that cart, are you?"],
    ['archer', 'neutral', "No. Why?"],
    ['healer', 'neutral', "I saw you measuring the hill with your thumb."],
    ['archer', 'neutral', "I was trying to work out how fast we went."],
    ['duelist', 'neutral', "Did you work it out?"],
    ['archer', 'grin', "No. I'd need to do it again.", { healer: 'laugh' }],
    ['healer', 'smile', "...If you find one with a brake, I'll come.", { archer: 'look' }],
  ] },
  { id: 'eyebrows', road: ['ashFigure', 1], lines: [
    ['archer', 'grin', "Sophie, come see. I made you another one."],
    ['mage', 'happy', "You did his eyebrows!"],
    ['hero', 'surprised', "Are they really that thick?"],
    ['mage', 'giggle', "When you're cross, they meet in the middle. Like that. Look, he's doing it now.", { archer: 'laugh', hero: 'sweat' }],
    ['archer', 'laughing', "Quick, pass me that bit of charcoal."],
    ['hero', 'smirk', "Give it here. I'm doing one of you.", { archer: 'duck' }],
  ] },
  { id: 'lateanswer', road: ['whichWay', 2], lines: [
    ['hero', 'sad', "I should've said something back there."],
    ['archer', 'neutral', "I'd have settled for you telling us you didn't know."],
    ['hero', 'worried', "I wanted to look, too. I thought you'd hear that and think I didn't care about your village."],
    ['archer', 'sad', "I know you care. I'm angry you let me stand there waiting for an answer.", { hero: 'bow' }],
    ['healer', 'worried', "Tess, I was the one who wanted to look."],
    ['archer', 'sulking', "I know. I'm still angry with you."],
    ['healer', 'worried', "Is that why you've been sitting all the way over there?"],
    ['archer', 'neutral', "No. You've got your washing all over my bed.", { healer: 'look' }],
    ['healer', 'smile', "Oh! Sorry. Here, come back."],
  ] },
  { id: 'tea', road: ['watchtower', 0], lines: [
    ['duelist', 'smirk', "I went to relieve you two last night and there you were, fast asleep."],
    ['hero', 'half', "I heard you come up. I heard you trip over the bucket."],
    ['mage', 'surprised', "Then why didn't you wake me?"],
    ['hero', 'neutral', "You had your head on my arm.", { mage: 'duck' }],
    ['mage', 'flustered', "Oh. Was I heavy?"],
    ['hero', 'half', "Could you pass me that cup? I still can't feel these three fingers.", { mage: 'lean' }],
  ] },
  { id: 'lid', road: ['rivalLunch', 1], lines: [
    ['archer', 'neutral', "What did you write on the lid of that pot?"],
    ['hero', 'deadpan', "\"Keep the pot.\""],
    ['archer', 'surprised', "That was my pot.", { hero: 'sweat' }],
    ['hero', 'embarrassed', "...I thought it was mine."],
    ['archer', 'neutral', "Yours has the loose handle. Remember?"],
    ['hero', 'neutral', "I'll get it back. Next time I see him.", { archer: 'tilt' }],
    ['archer', 'grin', "I know. I've been trying to picture you asking him for it."],
  ] },
  { id: 'hands', pair: 'hero+mage', lines: [
    ['mage', 'happy', "Here. I had another go at the hands."],
    ['hero', 'surprised', "You made me tiny."],
    ['mage', 'giggle', "You were six! Is that how he held the sword?"],
    ['hero', 'half', "Almost. You've got his little finger right, but look at his thumb. Can I borrow the pencil?", { mage: 'lean' }],
    ['mage', 'neutral', "Wait, use the next page. I want to keep yours, too."],
    ['hero', 'neutral', "There. See how his thumb curls round?"],
    ['mage', 'neutral', "Was that so you wouldn't drop it?"],
    ['hero', 'half', "So he could let go a little at a time. I never knew when I was doing it on my own.", { mage: 'soft' }],
  ] },
  { id: 'breakfast', pair: 'hero+duelist', lines: [
    ['duelist', 'neutral', "If we sleep in tomorrow, will we miss breakfast?"],
    ['hero', 'neutral', "No. I've already made it.", { duelist: 'look' }],
    ['duelist', 'surprised', "You made it tonight?"],
    ['hero', 'deadpan', "You're hungry before I even get up."],
    ['duelist', 'smirk', "...Could we have some now?", { hero: 'shake' }],
    ['duelist', 'surprised', "It's still warm."],
    ['hero', 'half', "Leave me half, will you?"],
    ['duelist', 'neutral', "Here. Have the middle. I like the crust.", { hero: 'soft' }],
  ] },
  { id: 'feathers', pair: 'hero+archer', lines: [
    ['archer', 'neutral', "Keep that one."],
    ['hero', 'worried', "What's wrong with it?"],
    ['archer', 'neutral', "Nothing. That's the first one you did all by yourself.", { hero: 'bow' }],
    ['hero', 'half', "I thought you were an arrow short."],
    ['archer', 'grin', "I've got plenty. Keep it."],
    ['hero', 'neutral', "Did you keep your first one?"],
    ['archer', 'neutral', "It's in the bottom of my quiver. The feathers have all come off."],
    ['hero', 'surprised', "All this time?"],
    ['archer', 'grin', "Well, I wasn't going to shoot it.", { hero: 'laugh' }],
  ] },
  { id: 'hem', pair: 'hero+healer', lines: [
    ['healer', 'neutral', "Did you put another patch on my blanket?"],
    ['hero', 'neutral', "Just the corner. It was wearing through."],
    ['healer', 'worried', "What happened to the one I put there?"],
    ['hero', 'neutral', "Still there. I sewed round it.", { healer: 'breath' }],
    ['healer', 'smile', "Oh, good. My friend at the Abbey did that bit. I only did the edges."],
    ['hero', 'neutral', "This little row of flowers?"],
    ['healer', 'amused', "They were supposed to be bells.", { hero: 'duck' }],
    ['hero', 'embarrassed', "Oh. I can see it now."],
    ['healer', 'smile', "I told her they looked like flowers, too."],
  ] },
  { id: 'picture', pair: 'mage+duelist', lines: [
    ['mage', 'happy', "I finished the page about the jump. You want to see?"],
    ['duelist', 'flustered', "Please tell me you left out the bit where I fell."],
    ['mage', 'giggle', "It's on the back.", { duelist: 'notice' }],
    ['duelist', 'surprised', "You've drawn yourself falling too."],
    ['mage', 'neutral', "Well, I did. I was trying to catch you.", { duelist: 'soft' }],
    ['duelist', 'neutral', "I know. I like this side better."],
    ['mage', 'surprised', "Even with your feet sticking up like that?"],
    ['duelist', 'neutral', "Well, look at us. We're both laughing.", { mage: 'soft' }],
  ] },
  { id: 'names', pair: 'mage+archer', lines: [
    ['archer', 'neutral', "Go back a page. I've got a name for that one."],
    ['mage', 'surprised', "You do?"],
    ['archer', 'neutral', "Button."],
    ['mage', 'neutral', "Because it's little?"],
    ['archer', 'neutral', "Because it ate the last one off my coat.", { mage: 'laugh' }],
    ['mage', 'neutral', "Could you spell that for me?"],
    ['archer', 'neutral', "I know you know how to spell Button."],
    ['mage', 'giggle', "I know. I just wanted to hear you say it again."],
  ] },
  { id: 'duet', pair: 'mage+healer', lines: [
    ['healer', 'neutral', "You took the low part today."],
    ['mage', 'flustered', "I managed three notes before you had to come in."],
    ['healer', 'smile', "I came in because I like singing with you.", { mage: 'look' }],
    ['mage', 'flustered', "Oh. I thought that was you rescuing me.", { healer: 'laugh' }],
    ['healer', 'amused', "The first two times, yes."],
    ['mage', 'giggle', "Could we try it again?"],
    ['healer', 'smile', "Of course. Where shall I come in?"],
    ['mage', 'happy', "Right at the start. With me.", { healer: 'nod' }],
  ] },
  { id: 'curtain', pair: 'duelist+archer', lines: [
    ['duelist', 'smirk', "I heard you, you know."],
    ['archer', 'neutral', "When?"],
    ['duelist', 'neutral', "After the last turn. Somebody clapped twice."],
    ['archer', 'neutral', "Well, you landed it."],
    ['duelist', 'neutral', "I didn't even have to look to know it was you."],
    ['archer', 'grin', "I know. That's why I clapped.", { duelist: 'bow' }],
  ] },
  { id: 'chin', pair: 'duelist+healer', lines: [
    ['healer', 'neutral', "Simon.", null, { supper: 'call', beat: 0.5 }],
    ['duelistBare', 'neutral', "Mm?", null, { supper: 'look', beat: 0.5 }],
    ['healer', 'neutral', "Your chin.", { duelist: 'notice' }, { supper: 'chin', beat: 0.88 }],
    ['duelistBare', 'flustered', "Oh. How long has that been there?", { healer: 'soft' }, { supper: 'wipe', beat: 0.84 }],
    ['healer', 'amused', "Since the first bowl. You looked so pleased with the soup.", { duelist: 'sweat' }, { supper: 'firstBowl', beat: 0.8 }],
    ['duelistBare', 'flustered', "You promised you'd tell me!", null, { supper: 'protest', beat: 0.66 }],
    ['healer', 'teasing', "I'm telling you now.", { duelist: 'shake' }, { supper: 'tease', beat: 0.95 }],
  ] },
  { id: 'watch', pair: 'archer+healer', lines: [
    ['archer', 'neutral', "I changed the watch list."],
    ['healer', 'worried', "Tess, we talked about this."],
    ['archer', 'neutral', "Look under second.", { healer: 'lean' }],
    ['healer', 'surprised', "Both our names?"],
    ['archer', 'neutral', "Well, we sit up talking through both our turns anyway."],
    ['healer', 'smile', "Good. I'll bring the blanket."],
    ['archer', 'neutral', "Could you make that tea we used to have?"],
    ['healer', 'teasing', "You said it tasted like bathwater."],
    ['archer', 'grin', "Yeah. But you'd sit with me till I finished it.", { healer: 'soft' }],
  ] },
  { id: 'badportrait', when: c => c.act >= 2 && c.act < 7, lines: [
    ['hero','neutral',"Can I have a go?"],
    ['mage','surprised',"You draw?"],
    ['hero','half',"I'm very good. Close your eyes."],
    ['mage','giggle',"How are you going to draw my eyes?"],
    ['hero','neutral',"Done."],
    ['mage','surprised',"That's a potato."],
    ['hero','half',"Turn it round."],
    ['mage','giggle',"Oh! It's got my boots on!", { hero:'laugh' }],
    ['hero','smirk',"See?"],
    ['mage','happy',"Now draw the old man."],
  ] },
  { id: 'halfprice', when: c => c.act >= 2 && c.act < 9, lines: [
    ['duelist','neutral',"Psst. You awake?"],
    ['hero','neutral',"Yeah."],
    ['duelist','smirk',"Good. I'm putting on a terrible play."],
    ['hero','half',"How terrible?"],
    ['duelist','neutral',"Well, the king's asleep. So's the queen."],
    ['hero','neutral',"What happens?"],
    ['duelist','smirk',"They stay asleep. It's three hours."],
    ['hero','half',"...You heard me get up again?"],
    ['duelist','neutral',"Yeah.", { hero:'bow' }],
    ['hero','neutral',"You can go back to bed."],
    ['duelist','smirk',"Can't. I'm a tree."],
    ['hero','half',"Which one?", { duelist:'laugh' }],
  ] },
  { id: 'sidegate', when: c => c.act >= 3, lines: [
    ['healer','neutral',"Tess. Do you still have that little scar?"],
    ['archer','neutral',"Which one?"],
    ['healer','teasing',"The one you told them you got fighting a wolf."],
    ['archer','sulking',"You said you'd never tell."],
    ['healer','smile',"I'm not telling. It's just us."],
    ['archer','neutral',"Here. You can barely see it."],
    ['healer','amused',"I can still see you hanging off that gate."],
    ['archer','grin',"I was bringing you a pie!"],
    ['healer','smile',"I know. I ate it."],
    ['archer','surprised',"You said you threw it out!"],
    ['healer','teasing',"I threw the gravel out.", { archer:'laugh' }],
  ] },
  { id: 'backrow', when: c => c.act >= 4 && Object.values(Bank.story.campConversations || {}).includes('badportrait'), lines: [
    ['mage','worried',"I think I was sitting in your seat."],
    ['hero','neutral',"What seat?"],
    ['mage','neutral',"At supper. I saved you a spot and you went and sat all the way over by the door."],
    ['hero','neutral',"I could see you from there."],
    ['mage','surprised',"So?"],
    ['hero','half',"I was trying to get your nose right."],
    ['mage','giggle',"You drew me again?"],
    ['hero','neutral',"Well?"],
    ['mage','happy',"Oh, I love it. Can I keep it?", { hero:'soft' }],
    ['hero','half',"Yeah."],
    ['mage','neutral',"Sit with me tomorrow, though."],
  ] },
  { id: 'm-sleeve', when: c => c.mageLow, lines: [
    ['hero', 'worried', "Hey. Why's your sleeve all stiff?"],
    ['mage', 'flustered', "I froze it to my arm. It was swelling up."],
    ['hero', 'neutral', "When were you going to tell me?"],
    ['mage', 'worried', "When you stopped saying you were fine every time I asked.", { hero: 'duck' }],
    ['hero', 'embarrassed', "...All right. My ribs hurt.", { mage: 'lean' }],
    ['mage', 'worried', "Which side?"],
    ['hero', 'hurt', "Left. Wait, let me see your arm first."],
    ['mage', 'worried', "You won't get that sleeve up. It's frozen solid."],
    ['hero', 'neutral', "I know. Come a bit closer to the fire. I'll sit with you.", { mage: 'soft' }],
  ] },
  { id: 'a-left', when: c => c.heroLow, lines: [
    ['archer', 'worried', "Your left side again?"],
    ['hero', 'surprised', "Yeah. How do you know?"],
    ['archer', 'neutral', "You keep handing me things with your right hand."],
    ['hero', 'deadpan', "I'm right-handed."],
    ['archer', 'neutral', "You've been passing them round your back.", { hero: 'duck' }],
    ['hero', 'embarrassed', "I thought I was getting quite good at it."],
    ['archer', 'neutral', "You are. I'll pass things down from here. Give me the rest."],
    ['hero', 'half', "Thanks, Tess.", { archer: 'soft' }],
  ] },
  { id: 'd-low', when: c => c.low('duelist'), lines: [
    ['duelist', 'worried', "Could you help me with my coat? Just the one sleeve."],
    ['healer', 'worried', "I thought you said that shoulder was all right."],
    ['duelist', 'hurt', "Well, I can get it on."],
    ['healer', 'neutral', "Give me your arm. Slowly.", { duelist: 'nod' }],
    ['duelist', 'flustered', "Are you going to tell the others?"],
    ['healer', 'smile', "They sent me over.", { duelist: 'duck' }],
  ] },
  { id: 'l-herolow', when: c => c.heroLow, lines: [
    ['healer', 'stern', "Sit down, please. I want to see where it got you."],
    ['hero', 'hurt', "Can I eat first?"],
    ['healer', 'neutral', "You can eat while I do it. Hold the bowl in your other hand.", { hero: 'bow' }],
    ['hero', 'neutral', "You're going to make me spill it."],
    ['healer', 'amused', "I know. That's why we're using your blanket.", { hero: 'tilt' }],
  ] },
  { id: 'd-herolow', when: c => c.heroLow, lines: [
    ['duelist', 'neutral', "I'll go in first tomorrow."],
    ['hero', 'neutral', "You don't have to."],
    ['duelist', 'smirk', "I know. You can tell me how good I looked afterwards."],
    ['hero', 'half', "What if I'm still flat on my back and I don't see it?"],
    ['duelist', 'smirk', "Then I'll come back and do it again.", { hero: 'laugh' }],
  ] },
  { id: 'a-low', when: c => c.low('archer'), lines: [
    ['archer', 'neutral', "Would you do my braid again?"],
    ['hero', 'neutral', "You made me take it out last time."],
    ['archer', 'hurt', "You tied it to my collar. I can't get my arm up that high today.", { hero: 'lean' }],
    ['hero', 'worried', "You should've said something."],
    ['archer', 'neutral', "I'm saying it now. Start at the top, please."],
  ] },
  { id: 'a-eat', when: c => c.mageLow, lines: [
    ['archer', 'neutral', "Pass me the book."],
    ['mage', 'worried', "Why?"],
    ['archer', 'neutral', "Your hand's shaking. I'll write. You tell me what happened.", { mage: 'breath' }],
    ['mage', 'neutral', "Oh. Um. \"We got past them, thanks to Tess.\""],
    ['archer', 'grin', "How do you spell \"thanks\"?", { mage: 'laugh' }],
    ['mage', 'giggle', "Give it back!"],
  ] },
  { id: 'm-face', when: c => c.heroLow, lines: [
    ['mage', 'worried', "I was right behind you, shouting your name."],
    ['hero', 'neutral', "I heard you."],
    ['mage', 'worried', "Then why didn't you answer?"],
    ['hero', 'embarrassed', "I was trying to get up before you got there.", { mage: 'breath' }],
    ['mage', 'worried', "You couldn't even sit up."],
    ['hero', 'embarrassed', "I know. I didn't want you to see me like that."],
    ['mage', 'worried', "I thought you were dead."],
    ['hero', 'worried', "...I'm sorry, Sophie.", { mage: 'breath' }],
    ['mage', 'worried', "Next time, yell back. Even if it's just to tell me to get out of the way."],
    ['hero', 'neutral', "I will. I promise."],
  ] },
  { id: 'l-low', when: c => c.anyLow, lines: [
    ['healer', 'worried', "Can you hear me all right?"],
    ['hero', 'hurt', "My ears are still ringing a little."],
    ['healer', 'worried', "I'm sorry. I had to use the bell right by your head."],
    ['hero', 'neutral', "It's okay. Can you sit on this side tonight?", { healer: 'nod' }],
    ['healer', 'smile', "Of course."],
  ] },
  { id: 'm-mask', when: c => c.felled('ashwalker') > 0, lines: [
    ['mage', 'neutral', "I waved at somebody in a mask up on the ridge. I thought it was you."],
    ['duelist', 'neutral', "Did they wave back?"],
    ['mage', 'worried', "I couldn't tell. The sun was right in my eyes."],
    ['duelist', 'smirk', "I waved back. Both arms.", { mage: 'look' }],
    ['mage', 'surprised', "Oh, that was you up there?"],
    ['duelist', 'smirk', "I thought you saw me! I nearly fell off."],
  ] },
  { id: 'd-ram', when: c => c.felled('ram') > 0, lines: [
    ['duelist', 'flustered', "{hero}, before Tess tells you, yes, a sheep knocked me over."],
    ['archer', 'neutral', "Ask him why."],
    ['duelist', 'flustered', "I was trying to get it out of the road and it just..."],
    ['archer', 'grin', "He was trying to get his coat back.", { duelist: 'duck' }],
    ['hero', 'surprised', "You put your coat on a sheep?"],
    ['duelist', 'flustered', "It looked cold!"],
  ] },
  { id: 'm-whelp', when: c => c.felled('whelp') > 0, lines: [
    ['mage', 'neutral', "Is it bad that I think the little dragons are cute?"],
    ['hero', 'neutral', "Was that before or after it sneezed on you?"],
    ['mage', 'happy', "Did you see the smoke come out of its ears?"],
    ['hero', 'half', "I saw the hole in your scarf.", { mage: 'bow' }],
  ] },
  { id: 'm-pip', when: c => c.night && c.felled('duskwing') >= 2, lines: [
    ['mage', 'neutral', "I saw Pip again today."],
    ['hero', 'neutral', "You said that yesterday. Yesterday's had a white tail.", { mage: 'look' }],
    ['mage', 'surprised', "You looked?"],
    ['hero', 'half', "I look every time. You sound so sure."],
    ['mage', 'happy', "All right, then. What colour was his tail today?"],
    ['hero', 'neutral', "I couldn't see. You were in the way."],
    ['mage', 'giggle', "Tomorrow you can have the good spot.", { hero: 'soft' }],
  ] },
  { id: 'd-wing', when: c => c.felled('duskwing') >= 3, lines: [
    ['duelist', 'neutral', "Watch that one. See the wing dip?"],
    ['hero', 'neutral', "Yeah."],
    ['duelist', 'neutral', "It always does that just before it dives."],
    ['hero', 'neutral', "How'd you learn that?"],
    ['duelist', 'flustered', "One took my hat. A little boy saw the whole thing."],
    ['duelist', 'smirk', "Here. He drew it for me."],
    ['hero', 'half', "Are those your knees up by your ears?"],
    ['duelist', 'laughing', "I was ducking!", { hero: 'laugh' }],
  ] },
  { id: 'm-tusk', when: c => c.felled('tusker') > 0, lines: [
    ['mage', 'neutral', "Did you know Tuskers can't turn once they start running?"],
    ['hero', 'neutral', "Where'd you learn that?"],
    ['mage', 'neutral', "I dropped my book and went back for it.", { hero: 'recoil' }],
    ['hero', 'worried', "Sophie."],
    ['mage', 'flustered', "I know. I won't do it again."],
    ['hero', 'neutral', "Can I see it?"],
    ['mage', 'worried', "The book? It's fine."],
    ['hero', 'half', "I was thinking we could put a strap on it. Have you still got that bit of cord?", { mage: 'soft' }],
  ] },
  { id: 'm-golem', when: c => c.felled('golem') > 0, lines: [
    ['mage', 'neutral', "That stone one's got a crack right down its back."],
    ['hero', 'neutral', "Next time, I'll get it to turn round for you."],
    ['mage', 'neutral', "Could you get it to stand still too?"],
    ['hero', 'half', "How long do you need?"],
    ['mage', 'giggle', "My spell? A second. To draw it, about ten minutes.", { hero: 'shake' }],
  ] },
  { id: 'l-tusk', when: c => c.felled('tusker') >= 2, lines: [
    ['healer', 'neutral', "I can still see you standing there in that tunnel with five arrows."],
    ['archer', 'surprised', "You counted them?"],
    ['healer', 'worried', "I counted how many you had left every time you fired one."],
    ['archer', 'neutral', "I could hear you. I was down to three and then you said five again.", { healer: 'sweat' }],
    ['healer', 'neutral', "You didn't see me picking them up behind you?"],
    ['archer', 'surprised', "You went out there? I told you to stay behind the cart!"],
    ['healer', 'teasing', "I know. It's awful when somebody won't stay put, isn't it?"],
  ] },
  { id: 'm-fog', when: c => c.act >= 2 && c.act <= 3 && Bank.story.metStranger && !Bank.story.abbeyMet, lines: [
    ['mage', 'worried', "Did the man with the lantern ever tell you his name?"],
    ['hero', 'neutral', "No. What did you put in the book?"],
    ['mage', 'neutral', "\"Ask him next time.\" I've underlined it twice.", { hero: 'nod' }],
    ['hero', 'neutral', "I'll remind you."],
    ['mage', 'happy', "You could ask him too."],
  ] },
  { id: 'a-birds', when: c => c.act === 4, lines: [
    ['archer', 'neutral', "I keep stopping to listen for birds."],
    ['mage', 'neutral', "I noticed. Can you hear any?"],
    ['archer', 'neutral', "No. Why'd you stop talking?"],
    ['mage', 'neutral', "So you could listen."],
    ['archer', 'neutral', "I'd rather hear you finish the story."],
    ['mage', 'happy', "Oh! Right. So she steals this horse..."],
    ['archer', 'neutral', "She's already sold him."],
    ['mage', 'surprised', "You were asleep!"],
    ['archer', 'grin', "She got eight gold for him. Go on.", { mage: 'laugh' }],
  ] },
  { id: 'd-ash', when: c => c.act === 4 || c.act === 6, lines: [
    ['duelist', 'neutral', "Help me beat the ash out of this, would you?"],
    ['hero', 'deadpan', "Take it off first."],
    ['duelist', 'neutral', "It's just a little dust. Go on."],
    ['hero', 'neutral', "There. Better?", { duelist: 'recoil' }],
    ['duelist', 'flustered', "...I should've taken it off."],
  ] },
  { id: 'a-wet', when: c => c.act === 5, lines: [
    ['archer', 'neutral', "Can you keep this bowstring dry for me, too?"],
    ['hero', 'half', "Why me?"],
    ['archer', 'neutral', "You've got the only dry pocket."],
    ['hero', 'neutral', "How do you know?"],
    ['archer', 'grin', "You put my first bowstring in there. I'd quite like it back.", { hero: 'bow' }],
  ] },
  { id: 'h-boots', when: c => c.act === 6, lines: [
    ['hero', 'worried', "Are your boots sticking to the ground too?"],
    ['healer', 'neutral', "If I stand still, yes."],
    ['hero', 'half', "I've been wondering why you were dancing."],
    ['healer', 'teasing', "Oh! I thought you were dancing with me.", { hero: 'look' }],
  ] },
  { id: 'h-bridge', when: c => c.act === 7 && !Bank.story.rival3Met, lines: [
    ['hero', 'neutral', "If we get up there and he wants another duel, I'm going to say no."],
    ['duelist', 'neutral', "You've been practicing what to say to him?"],
    ['hero', 'half', "Just the one word."],
    ['duelist', 'smirk', "I'll bet you dinner you say yes.", { hero: 'tilt' }],
    ['hero', 'neutral', "You're on."],
  ] },
  { id: 'steps', when: c => c.act === 8, lines: [
    ['mage', 'neutral', "Do you think all the stairs up here are like the ones we climbed today?"],
    ['archer', 'neutral', "Which part?"],
    ['mage', 'worried', "The part where there's nothing underneath."],
    ['archer', 'neutral', "Tomorrow, just hang on to my belt. Don't look down."],
    ['mage', 'worried', "What if I pull you off too?", { archer: 'lean' }],
    ['archer', 'neutral', "Tell you what. I'll go behind you. That way if you slip, you land on me."],
    ['mage', 'worried', "How will I know you're still there?"],
    ['archer', 'grin', "I'll be telling you to hurry up."],
    ['mage', 'happy', "You usually do.", { archer: 'laugh' }],
  ] },
  { id: 'h-high', when: c => c.act === 9, lines: [
    ['hero', 'neutral', "Did you think we'd ever get this far?"],
    ['healer', 'neutral', "I used to dream about it."],
    ['hero', 'neutral', "What happened in the dream?"],
    ['healer', 'tired', "I woke up just before I got to the top. I'd lie there trying to get back to it.", { hero: 'lean' }],
    ['hero', 'neutral', "Did you ever manage it?"],
    ['healer', 'worried', "No. I don't think I want to tonight."],
    ['hero', 'worried', "Want me to sit up with you?"],
    ['healer', 'smile', "Yes, please.", { hero: 'nod' }],
  ] },
  { id: 'm-book', when: c => c.boons >= 4, lines: [
    ['mage', 'happy', "I need a new book. Look how much of this one is just us.", { hero: 'lean' }],
    ['hero', 'neutral', "There's a whole page here about my boots."],
    ['mage', 'neutral', "That's a list of places you've left them.", { hero: 'duck' }],
    ['hero', 'neutral', "Where'd I leave them today?"],
    ['mage', 'happy', "By my bag. I brought them in."],
  ] },
  { id: 'm-gold', when: c => c.gold >= 60, lines: [
    ['mage', 'neutral', "Is this a lot of money? How much is a good sword?"],
    ['hero', 'neutral', "No idea. The old man gave me mine."],
    ['mage', 'neutral', "What would you buy if you could buy anything?"],
    ['hero', 'half', "A second pair of socks.", { mage: 'tilt' }],
    ['mage', 'giggle', "You can have a pair of mine."],
    ['hero', 'neutral', "What about you?"],
    ['mage', 'neutral', "A room with a door. And a bath. A really deep one."],
    ['hero', 'half', "Think we've got enough for that?"],
    ['mage', 'happy', "We will if you take the socks.", { hero: 'laugh' }],
  ] },
  { id: 'm-map', when: c => c.falls > 0, lines: [
    ['mage', 'happy', "I made a map so we don't have to go round that hill again.", { hero: 'lean' }],
    ['hero', 'neutral', "What's the little square?"],
    ['mage', 'neutral', "That's where we had lunch."],
    ['hero', 'neutral', "And the other one?"],
    ['mage', 'giggle', "That's where we stopped because you were still hungry.", { hero: 'duck' }],
  ] },
  { id: 'd-spin', lines: [
    ['duelist', 'neutral', "I'm trying something new in the morning. Don't watch the first try."],
    ['hero', 'neutral', "How do I know when it's the second try?"],
    ['duelist', 'smirk', "You'll hear me call you."],
    ['hero', 'half', "And if I hear a thump?", { duelist: 'duck' }],
    ['duelist', 'flustered', "I would appreciate it if you'd wait for the call."],
  ] },
  { id: 'a-watch', lines: [
    ['archer', 'neutral', "Go to sleep. I'll take first watch."],
    ['hero', 'neutral', "Last time you let me sleep right through mine."],
    ['archer', 'neutral', "You looked tired."],
    ['hero', 'worried', "So do you.", { archer: 'bow' }],
    ['archer', 'worried', "...Wake me in an hour, then."],
  ] },
  { id: 'l-soup', lines: [
    ['healer', 'neutral', "Taste this for me. I can't tell if I salted it.", { hero: 'lean' }],
    ['hero', 'worried', "…How much salt was in the bag?", { healer: 'duck' }],
    ['healer', 'tired', "Oh dear."],
    ['hero', 'half', "Hang on. How many more people could we feed?"],
    ['healer', 'amused', "How much water are you planning to add?"],
  ] },
  { id: 'm-first', lines: [
    ['mage', 'neutral', "Could I walk in front tomorrow? Just for a little bit?"],
    ['hero', 'neutral', "Sure. You know the way?"],
    ['mage', 'neutral', "No. I'd just like to be the first to see something for once.", { hero: 'nod' }],
    ['hero', 'half', "Okay. If I see anything I'll close my eyes.", { mage: 'soft' }],
    ['mage', 'giggle', "Keep them open. I want to be able to turn round and go, 'Did you see that?'"],
    ['hero', 'half', "I'll walk just behind you, then.", { mage: 'soft' }],
  ] },
  { id: 'd-good', lines: [
    ['hero', 'neutral', "You asleep?"],
    ['duelist', 'neutral', "Yes."],
    ['hero', 'neutral', "Good. You can't stop me looking at your ankle, then.", { duelist: 'breath' }],
    ['duelist', 'neutral', "Ow! Easy."],
    ['hero', 'worried', "How long's it been that swollen?"],
    ['duelist', 'neutral', "Since lunch."],
    ['hero', 'neutral', "Lift your feet a bit. There."],
    ['duelist', 'worried', "Isn't that your pillow?"],
    ['hero', 'half', "Go back to sleep, Simon."],
  ] },
  { id: 'a-gold', when: c => c.gold >= 60, lines: [
    ['hero', 'neutral', "You slipped this back into my pocket."],
    ['archer', 'neutral', "It's bent. See?", { hero: 'lean' }],
    ['hero', 'neutral', "You were the one who bent it."],
    ['archer', 'grin', "And now I know which one's ours."],
    ['hero', 'neutral', "Ours?"],
    ['archer', 'neutral', "For a room at the inn. You spent the last one on hot bread."],
    ['hero', 'half', "You ate half."],
    ['archer', 'grin', "I know. Sew it in."],
  ] },
  { id: 'l-sing', lines: [
    ['healer', 'smile', "You know the low part by now. Come on, I'll start you off."],
    ['hero', 'embarrassed', "I don't sing in front of people."],
    ['healer', 'amused', "Fine. I'll go round the other side of the tent."],
    ['hero', 'neutral', "I can still see your feet."],
    ['healer', 'smile', "Close your eyes, then.", { hero: 'bow' }],
    ['hero', 'embarrassed', "Can you start me off again? A little lower."],
    ['healer', 'smile', "There. Try it with me.", { hero: 'nod' }],
  ] },
  { id: 'm-wound', lines: [
    ['mage', 'neutral', "Is it all right if I read out loud?"],
    ['hero', 'neutral', "Sure."],
    ['mage', 'neutral', "Even if it's something I wrote?"],
    ['hero', 'half', "That's what I was hoping you'd read.", { mage: 'look' }],
    ['mage', 'happy', "Oh. Hang on, then. I want to start a few pages back."],
  ] },
  { id: 'loose', lines: [
    ['archer', 'neutral', "You've got a loose thread."],
    ['duelist', 'flustered', "Wait, don't pull it! That's all that's holding the cuff on.", { archer: 'recoil' }],
    ['archer', 'neutral', "Hold still."],
    ['duelist', 'surprised', "Where do you keep finding pins?"],
    ['archer', 'grin', "Your other sleeve.", { duelist: 'notice' }],
  ] },
  { id: 'sleepy', lines: [
    ['mage', 'neutral', "Celestia? Are you asleep?"],
    ['healer', 'tired', "Yes."],
    ['mage', 'neutral', "I had a question."],
    ['healer', 'tired', "Is it about the Abbey?"],
    ['mage', 'worried', "...It's about a spider.", { healer: 'look' }],
    ['healer', 'tired', "I'm getting up."],
  ] },
  { id: 'tune', lines: [
    ['duelist', 'neutral', "You've been humming the same three notes all day."],
    ['healer', 'neutral', "I can't remember what comes next."],
    ['duelist', 'smirk', "I can. But you'll have to promise me something."],
    ['healer', 'neutral', "What?"],
    ['duelist', 'laughing', "If you know the words, sing them. I've been making them up for hours.", { healer: 'laugh' }],
  ] },
  { id: 'ink', lines: [
    ['mage', 'neutral', "Hold your hand out. I want to see how far apart your fingers go."],
    ['archer', 'neutral', "You can just ask to borrow the gloves."],
    ['mage', 'surprised', "Oh. How did you know?"],
    ['archer', 'grin', "You measured my feet last time.", { mage: 'duck' }],
  ] },
];

// ---------------------------------------------------------------- the camp between acts (v0.49.0)
// A short set scene the first time each camp comes (plan 12: "a short set scene for the story"), then remarks on
// Talk like any rest. Each scene needs everyone it names to be at the fire; Bank.story['campAct' + n] once seen.
const CAMP_SCENES = {
  // after the Shell Beast: the hero and the mage
  1: { needs: ['mage'], lines: [
    { who: 'mage', mood: 'worried', text: 'When that shell grew back, did you hear me yell?' },
    { who: 'hero', mood: 'neutral', text: 'Pretty sure they heard you back at the shrine.' },
    { who: 'mage', mood: 'worried', text: 'I was trying to tell you I\'d freeze it again. You just stood there.' },
    { who: 'hero', mood: 'half', friends: { mage: 'breath' }, text: 'I was waiting for you. It worked the first time.' },
    { who: 'mage', mood: 'surprised', text: 'Oh. I thought you were afraid I\'d hit you.' },
    { who: 'hero', mood: 'neutral', text: 'Well, a little.' },
    { who: 'mage', mood: 'neutral', text: "Next time, just shout my name. I'll know to freeze it." },
    { who: 'hero', mood: 'half', text: "What if I just want you to look up from your book?" },
    { who: 'mage', mood: 'surprised', text: "I do look up!" },
    { who: 'hero', mood: 'half', friends: { mage: 'duck' }, text: "Yeah. Both times you walked into me." },
    { who: 'mage', mood: 'giggle', text: "All right. Shout 'Sophie, freeze it!'" },
    { who: 'hero', mood: 'half', text: "Sophie, freeze it!" },
    { who: 'mage', mood: 'flustered', text: "Not NOW!", friends: { hero: 'laugh' }, cueWord: 'NOW' },
  ] },
  // after act 2's boss: the duelist's first night at their fire
  2: { needs: ['mage', 'duelist'], lines: [
    { who: 'duelist', mood: 'neutral', text: 'You keep rubbing that hilt. You okay?' },
    { who: 'hero', mood: 'neutral', text: "Just checking it's still warm." },
    { who: 'mage', mood: 'worried', friends: { hero: 'soft' }, text: '...Is it?' },
    { who: 'hero', mood: 'neutral', text: "Yeah. Here. Feel it." },
    { who: 'mage', mood: 'neutral', text: "Oh. It is." },
    { who: 'duelist', mood: 'neutral', text: "Good. Can I ask you two something?" },
    { who: 'hero', mood: 'neutral', text: "Yeah?" },
    { who: 'duelist', mood: 'flustered', text: "When I fell on the ice, were either of you looking?" },
    { who: 'hero', mood: 'half', friends: { duelist: 'duck' }, text: 'Which time?' },
    { who: 'duelist', mood: 'sly', text: 'Right. So, both times. You\'d think after two winters and a broken nose I\'d have got the hang of it.' },
    { who: 'mage', mood: 'surprised', text: 'Oh! Is that why you wear the mask?' },
    { who: 'duelist', mood: 'neutral', text: 'How bad do you think my nose looks?' },
    { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, text: 'I don\'t know, Simon. I\'ve never seen it.' },
    { who: 'duelist', mood: 'bow', text: 'Fair enough. Pass me a bowl, would you?' },
    { who: 'hero', mood: 'neutral', text: 'Here. Watch it, it\'s hot.' },
  ] },
};

// (2026-12-14) the first fire with Tess and Celestia at it (area 1's third act): who they are, why they were at the
// mine, why Simon is going up, and that Celestia grew up at the Abbey. They used to join without a word about it, and
// then Celestia knew the Stranger at the Abbey's door and nobody had said why.
const PAIR_NIGHT = [
  { who: 'healer', mood: 'stern', text: 'Okay, everybody sit down. Who\'s hurt?' },
  { who: 'duelist', mood: 'flustered', friends: { healer: 'lean' }, text: 'I\'m fine. My arm\'s a little... Ow!' },
  { who: 'healer', mood: 'worried', text: 'You\'re holding your arm like it\'s broken. Let me see.' },
  { who: 'mage', mood: 'neutral', text: 'How long were you two down in that mine? We nearly walked right past it.' },
  { who: 'archer', mood: 'neutral', text: 'I went in yesterday. The Tuskers came down and tore through my village.' },
  { who: 'healer', mood: 'worried', text: 'And I went in this morning when I found out she\'d gone after them alone.' },
  { who: 'archer', mood: 'sulking', text: 'I had enough arrows.' },
  { who: 'healer', mood: 'teasing', friends: { archer: 'sweat', duelist: 'laugh' }, text: 'You had five arrows.' },
  { who: 'duelist', mood: 'neutral', text: 'Tess... what about your house?' },
  { who: 'archer', mood: 'sad', friends: { duelist: 'bow' }, text: 'The front\'s still there. From the road you\'d think it was fine.' },
  { who: 'duelist', mood: 'sad', text: 'Our theater was like that. An ember came through the roof. I was outside selling tickets when it caught.' },
  { who: 'archer', mood: 'neutral', text: 'You still go back?' },
  { who: 'duelist', mood: 'neutral', friends: { archer: 'soft' }, text: 'Sometimes. I stand out front for a bit.' },
  { who: 'archer', mood: 'neutral', text: "I do that too. I keep thinking I'll hear our dog." },
  { who: 'hero', mood: 'worried', text: "Did you find him?" },
  { who: 'archer', mood: 'neutral', text: "Yeah. He's at my aunt's. Won't come back in the house, though." },
  { who: 'archer', mood: 'neutral', text: "If you get up there, can you really shut that thing?" },
  { who: 'hero', mood: 'determined', text: "I don't know. I'm going to try." },
  { who: 'archer', mood: 'neutral', text: 'Then I\'m coming with you.' },
  { who: 'healer', mood: 'smile', text: 'Me too. We\'ll have to go through the Abbey. I grew up there. They\'ll put us up.' },
  { who: 'mage', mood: 'surprised', text: 'Wait, do you know an older man with a lantern? He fixed my arm. I forgot to ask his name.', when: () => Bank.story.metStranger },
  { who: 'healer', mood: 'amused', text: 'They\'ve all got lanterns.', when: () => Bank.story.metStranger },
  { who: 'archer', mood: 'neutral', text: "I'll take first watch." },
  { who: 'healer', mood: 'stern', friends: { duelist: 'notice' }, text: "No, you're going to sleep. Simon can do it." },
  { who: 'duelist', mood: 'surprised', text: "I can?" },
  { who: 'archer', mood: 'worried', text: "What about your arm?" },
  { who: 'duelist', mood: 'smirk', text: "If I see anything, I'll yell. That bit works." },
];

const CampTalk = {
  on: false, kind: null, sc: null, t0: 0, lines: [], i: 0, lt0: 0,
  NAMES: castTags(),
  ORDER: ['mage', 'duelist', 'archer', 'healer'],
  get CPS() { return 40 * textK(); },          // (v0.56.0: times the Text speed option)

  // ---- at a rest
  // the scene this rest plays first, if one is due
  sceneFor(s) {
    const mage = (s.party || []).some(p => p.kind === 'mage');
    // (v0.66.0) area 2's first campfire with all five: bonds begin (js/area2.js)
    if ((s.act || 1) > 3 && !Bank.story.campFirst && typeof CampScene !== 'undefined' && CampScene.setup && ['mage', 'duelist', 'archer', 'healer'].every(k => this.here(s, k))) return CampScene;
    if (mage && !Bank.story.campNight && (s.act || 1) <= 3) return CampNight;          // (area 1's first night stays in area 1)
    return null;
  },
  here(s, k) { return k === 'hero' || (s.party || []).some(p => p.kind === (k === 'duelistBare' ? 'duelist' : k)); },
  // (v0.49.0) the camp between acts: its scene, if it hasn't been seen and everyone in it is here
  actScene(s) {
    if (!s.actCamp) return null;
    const n = (s.act || 2) - 1, S = CAMP_SCENES[n];
    if (!S || Bank.story['campAct' + n] || !S.needs.every(k => this.here(s, k))) return null;
    return n;
  },
  arrive(s) {
    const sc = this.sceneFor(s);
    if (sc) { this.on = true; this.kind = 'scene'; this.sc = sc; sc.setup(); this.t0 = App.wall; return; }
    const n = this.actScene(s);
    if (n) this.say(CAMP_SCENES[n].lines.map(L => Object.assign({}, L)), n);
    else if (s.act === 3 && !s.actCamp && !Bank.story.campActPair && !Bank.story.abbeyMet && this.ORDER.every(k => this.here(s, k))) this.say(PAIR_NIGHT.filter(L => !L.when || L.when()).map(L => Object.assign({}, L)), 'Pair');
  },
  // lines over the camp, one box at a time (a remark, or a scene between acts: script, its number)
  say(lines, script, sceneId) {
    this.reply = null;
    this.mask = null;
    this.effect = null;
    lines = lines.map(nameLine); this.lines = lines; this.script = script || null;
    if (!lines.length) return;
    this.bust = null;
    // The close portrait can hide the seats to the right of the fire.
    // Keep it in the empty space on the left throughout such a talk,
    // including replies to questions, so a quick advance won't cover a laugh.
    const needsRoom = line => Object.keys(line.friends || {}).some(k => Camp.SEATS[k]?.x > 320)
      || line.ask?.some(answer => answer.lines?.some(needsRoom));
    this.clearRight = lines.some(needsRoom);
    // Hold the eyeline through the conversation, including the player's
    // choice. Flipping at each speaker change makes neighbours seesaw.
    const cast = [...new Set(lines.map(l => l.who === 'duelistBare' ? 'duelist' : l.who))];
    this.pair = cast.length === 2 && cast.every(k => Camp.SEATS[k]) ? cast : null;
    this.lesson = lines[0].lesson === 'snow' ? { snow: App.wall } : null;
    this.supper = lines[0].supper ? { [lines[0].supper]: App.wall } : null;
    const id = sceneId || lines[0].campId || (script && 'act' + script);
    this.play = id && typeof CAMP_PLAYS !== 'undefined' && CAMP_PLAYS[id] ? new CampPlay(id, App.wall, lines) : null;
    this.beats = this.lesson || this.supper || this.play;
    if (this.supper || this.play) this.clearRight = false;
    this.on = true; this.kind = 'talk'; this.i = 0; this.lt0 = App.wall; this.nextTap = App.wall + 0.1;
  },
  clock() { return this.sc ? this.sc.readClock(this) : App.wall - this.t0; },
  // the Talk row of a rest: there when someone is at the fire to talk to, once a rest
  canTalk(s) { return this.ORDER.some(k => this.here(s, k)) && s.talked !== (s.actCamp ? 'camp' + s.act : s.at); },

  // what the run has been
  context(s) {
    const P = s.party || [], low = k => P.some(p => p.kind === k && p.hp < p.hpMax * 0.4);
    return {
      runs: Bank.runs, falls: Bank.falls(), fights: s.fights, gold: s.gold, boons: s.boons.length,
      heroLow: s.hp < s.hpMax * 0.4, mageLow: low('mage'), low, anyLow: s.hp < s.hpMax * 0.4 || P.some(p => p.hp < p.hpMax * 0.4),
      felled: k => (s.seen[k] && s.seen[k].felled) || 0, night: !!Bank.story.campNight,
      act: s.act || 1, between: !!s.actCamp, size: 1 + P.length,
    };
  },
  // Choose a whole conversation, without consuming the run's combat or map RNG.
  // New incidents and follow-ups come before familiar stories. Rotate across runs.
  conversation(s) {
    // Bank.load restores top-level lists as objects with numeric keys.
    const c = this.context(s), heard = Object.values(Bank.story.campConversations || {}), levels = Bank.story.bonds?.lv || {};
    const eligible = CAMP_CONVERSATIONS.filter(v =>
      campRoadMatch(s, v) && (!v.pair || levels[v.pair] >= 3) && (!v.when || v.when(c)) &&
      v.lines.every(([who]) => this.here(s, who)));
    const talk = eligible.find(v => !heard.includes(v.id)) ||
      heard.map(id => eligible.find(v => v.id === id)).find(Boolean);
    if (!talk) return [];
    Bank.story.campConversations = heard.filter(id => id !== talk.id).concat(talk.id);
    Bank.save();
    return talk.lines.map(([who, mood, text, friends, action]) => ({ who, mood, text, friends, ...action, campId: talk.id }));
  },
  talk() {
    const s = Run.s, lines = this.conversation(s);
    if (!lines.length) return;
    s.talked = s.actCamp ? 'camp' + s.act : s.at;
    this.say(lines);
  },

  // ---- keys
  key(code) {
    if (DODGE_KEYS.has(code)) { Sfx.play('uiBack'); this.end(); return true; }
    if (!ACT_KEYS.has(code)) return true;
    if (this.kind === 'scene') {
      return this.sc.readAhead(this.clock(), this.sc.len);
    }
    const L = this.lines[this.i], typed = Math.floor((App.wall - this.lt0) * this.CPS);
    if (App.wall < this.nextTap) return true;
    this.nextTap = App.wall + 0.12;
    if (L && typed < L.text.length) {
      this.lt0 = App.wall - L.text.length / this.CPS - 0.01;
      this.play?.hear(App.wall, L.text.length);
    } else if (this.inGesture(L)) {
      // Keep one advance while a gesture finishes. Revealing the text
      // changes lt0, never the time a hand actually started moving.
      this.beats.advance = true;
      return true;
    } else this.nextLine();
    Sfx.play('ui');
    return true;
  },
  nextLine() {
    if (++this.i >= this.lines.length) { this.end(); return; }
    this.lt0 = App.wall;
    if (this.play) this.play.startLine(this.i, App.wall);
    else if (this.beats) {
      const L = this.lines[this.i], cue = L.lesson || L.supper;
      if (cue) this.beats[cue] = App.wall;
      this.beats.advance = false;
    }
  },
  inGesture(L) {
    if (this.play) {
      this.play.hear(App.wall, (App.wall - this.lt0) * this.CPS);
      // A friend can keep moving under the next line. At the end of a
      // conversation the whole cast disappears, so protect the last look.
      if (this.i === this.lines.length - 1 && this.reply?.beats.some(b => App.wall < b.at + 0.74)) return true;
      return App.wall < this.play.until;
    }
    return this.beats && L?.beat && App.wall < this.beats[L.lesson || L.supper] + L.beat;
  },
  gestureTick() {
    if (!this.beats?.advance || this.inGesture(this.lines[this.i])) return;
    this.nextTap = App.wall + 0.12;
    this.nextLine();
    Sfx.play('ui');
  },
  end() {
    this.lesson = null;
    this.supper = this.beats = this.play = null;
    this.reply = null;
    this.mask = null;
    this.effect = null;
    if (this.kind === 'scene') {
      const sc = this.sc; Bank.story[(sc && sc.flag) || 'campNight'] = true; if (sc && sc.done) sc.done(); Bank.save(); uiWipeStart();
      // (v0.49.0) the camp between acts has its own scene still to come
      const n = Run.s && this.actScene(Run.s);
      if (n) { this.sc = null; this.say(CAMP_SCENES[n].lines.map(L => Object.assign({}, L)), n); RunUI.t0 = App.wall; return; }
    }
    if (this.script) { Bank.story['campAct' + this.script] = true; Bank.save(); this.script = null; }
    this.on = false; this.kind = null; this.sc = null;
    RunUI.t0 = App.wall;
  },

  // ---- drawing
  // the scene (it draws its own bars and line); when it is over, the rest's camp under its menu again
  drawScene(ctx) {
    const t = this.clock();
    if (t >= this.sc.len) { this.end(); Camp.draw(ctx, App.wall); return; }
    this.sc.draw(ctx, t);
    uiBegin();
    uiKeys([['SPACE', 'next'], ['SHIFT', 'skip']], AW - 10, AH - 8, 'right');          // (2026-12-23: as every other scene, so Shift is held to skip; a tap of it lost the whole talk)
    uiEnd(ctx);
  },
  // a remark: the slab with the talk face, on the side of the fire they sit on
  drawTalk() {
    const L = this.lines[this.i]; if (!L) return;
    this.play?.drawAside(App.wall);
    // Celestia crosses the portrait area during the opening and closing pans.
    const pan = L.lesson === 'snow' || L.lesson === 'low';
    const seat = this.play?.seats[L.who] || Camp.SEATS[L.who === 'duelistBare' ? 'duelist' : L.who], g = UI.g, top = AH - 92, right = !pan && !this.clearRight && (seat ? seat.x > 320 : L.who !== 'hero'), n = Math.floor((App.wall - this.lt0) * this.CPS);
    // Revealing a line backdates lt0. Keep portrait changes on real time
    // so a tap never ends a dissolve or restarts the same speaker.
    if (!this.bust || this.bust.who !== L.who || this.bust.mood !== L.mood) {
      const old = this.bust;
      this.bust = { who: L.who, right, at: App.wall, old: old && { who: old.who, mood: old.mood, right: old.right } };
    }
    const b = this.bust;
    b.mood = L.mood;
    const u = b.old ? smooth((App.wall - b.at) / 0.15) : 1;
    if (u < 1 && TalkFaces.has(b.old.who)) uiTalkBust(b.old.who, b.old.mood, b.old.right, top, { alpha: 1 - u });
    if (TalkFaces.has(L.who)) uiTalkBust(L.who, L.mood, b.right, top, { alpha: u, n, text: L.text });
    uiSlab(24, top, AW - 48, 66, { lean: 12 });
    const x = 56, w = AW - 56 - 64;
    uiNameTag(this.NAMES[L.who] || L.who.toUpperCase(), x, top + 14);
    const rows = uiWrapLines(L.text, w, { color: HY.cream });
    let left = n;
    rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + 30 + i * 12, { color: HY.cream, edge: 'line' }); left -= r.length + 1; });
    const prompts = L.ask && n >= L.text.length ? [['UP/DOWN', 'choose'], ['SPACE', 'answer']] : [['SPACE', 'next']];
    uiKeys([...prompts, ['SHIFT', 'skip']], AW - 10, AH - 8, 'right');
    g.globalAlpha = 1;
  },
  // Look up to speak and keep listening briefly after handing off. A
  // quick reply can pick up the same motion without a second head bob.
  looks: {},
  // A tap can finish typing a line instantly. Start on that frame, not
  // the backdated text clock. Let the gesture settle into the next line.
  listenerBeats() {
    if (!this.on || this.kind !== 'talk') return [];
    const line = this.lines[this.i];
    const now = App.wall;
    const sparks = line?.fx === 'storm' && this.effect?.line === line;
    const word = line?.cueWord, start = word ? line.text.indexOf(word) : -1;
    const heard = start < 0 ? line?.text.length : start + word.length;
    if (line?.friends && line !== this.reply?.line && (sparks || (now - this.lt0) * this.CPS >= heard)) {
      // A fast reply can start while somebody else is still laughing.
      // Keep each listener's own clock, including the second reaction
      // to a joke. Give repeated gestures on one body room to settle.
      const beats = (this.reply?.beats || []).filter(b => now - b.at < 0.85);
      let at = sparks ? this.effect.at + 0.23 : now;
      for (const [who, type] of Object.entries(line.friends)) {
        const previous = beats.findLast(b => b.who === who);
        if (who !== line.who) beats.push({ who, type, at: previous ? Math.max(at, previous.at + 0.85) : at });
        at += 0.17;
      }
      this.reply = { line, beats };
    }
    if (!this.reply) return [];
    return this.reply.beats.filter(b => now >= b.at && now - b.at < 0.85)
      .map(b => ({ who: b.who, type: b.type, age: now - b.at }));
  },
  attention(kind) {
    const now = App.wall, a = this.looks[kind] ||= { last: now, until: -Infinity, amount: 0 };
    const dt = clamp(now - a.last, 0, 0.1);
    if (this.speaker() === kind) a.until = now + 0.35;
    a.amount = clamp(a.amount + (now <= a.until ? dt / 0.2 : -dt / 0.42), 0, 1);
    a.last = now;
    return smooth(a.amount);
  },
  // who is talking now (the camp has them look up)
  speaker() {
    const who = this.on && this.kind === 'talk' && this.lines[this.i]?.who;
    return who === 'duelistBare' ? 'duelist' : who || null;
  },
};
