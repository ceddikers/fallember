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
    ['hero', 'half', "Don't sound so surprised. We paid ten gold to find out about those."],
    ['mage', 'pout', "I liked the old soup, too."],
    ['hero', 'deadpan', "Sophie, you asked the woman to teach me.", { mage: 'sweat' }],
    ['mage', 'flustered', "Well, I thought one of us ought to be able to make something else."],
  ] },
  { id: 'pineneedles', road: ['frozenPond', 0], lines: [
    ['mage', 'neutral', "Simon? Could you write down how you did the fish?"],
    ['duelist', 'surprised', "You want the recipe?"],
    ['mage', 'giggle', "He does. He's embarrassed to ask.", { hero: 'sweat', duelist: 'laugh' }],
    ['hero', 'deadpan', "I asked you to find out where he gets the salt."],
    ['duelist', 'smirk', "Get your boots on. I'll show you both."],
  ] },
  { id: 'hillcart', road: ['cart', 0], lines: [
    ['healer', 'stern', "You're not going back for that cart, are you?"],
    ['archer', 'neutral', "No. Why?"],
    ['healer', 'neutral', "I saw you measuring the hill with your thumb."],
    ['archer', 'neutral', "I was trying to work out how fast we went."],
    ['duelist', 'neutral', "Did you work it out?"],
    ['archer', 'grin', "No. I'd need to do it again.", { healer: 'laugh' }],
    ['healer', 'smile', "...If you find one with a brake, I'll come."],
  ] },
  { id: 'eyebrows', road: ['ashFigure', 1], lines: [
    ['archer', 'grin', "Sophie, come see. I made you another one."],
    ['mage', 'happy', "You did his eyebrows!"],
    ['hero', 'surprised', "Are they really that thick?"],
    ['mage', 'giggle', "When you're cross, they meet in the middle. Like that. Look, he's doing it now.", { archer: 'laugh', hero: 'sweat' }],
    ['archer', 'laughing', "Quick, pass me that bit of charcoal."],
    ['hero', 'smirk', "Give it here. I'm doing one of you."],
  ] },
  { id: 'lateanswer', road: ['whichWay', 2], lines: [
    ['hero', 'sad', "I should've said something back there."],
    ['archer', 'neutral', "I'd have settled for you telling us you didn't know."],
    ['hero', 'worried', "I was afraid if I said I wanted to look, you'd think I didn't care what happened to your village."],
    ['archer', 'sad', "I'd have been angry. I wouldn't have thought that."],
    ['healer', 'neutral', "I wanted to look, too."],
    ['archer', 'sulking', "I know. I'm still angry with you."],
    ['healer', 'worried', "Is that why you've been sitting all the way over there?"],
    ['archer', 'sulking', "No, your washing's on my bed."],
    ['healer', 'smile', "Oh. Here, come back."],
  ] },
  { id: 'tea', road: ['watchtower', 0], lines: [
    ['duelist', 'smirk', "I went up to take your watch. You were both up there fast asleep."],
    ['hero', 'half', "I wasn't asleep. I heard you come up."],
    ['mage', 'pout', "Then why didn't you wake me?"],
    ['hero', 'neutral', "You had your head on my arm."],
    ['mage', 'worried', "Oh. Was I heavy?"],
    ['hero', 'half', "Could you pass me that cup? I still can't feel these three fingers."],
  ] },
  { id: 'lid', road: ['rivalLunch', 1], lines: [
    ['archer', 'neutral', "What did you write on the lid of that pot?"],
    ['hero', 'deadpan', "\"Keep the pot.\""],
    ['archer', 'surprised', "That was my pot.", { hero: 'sweat' }],
    ['hero', 'embarrassed', "...I thought it was mine."],
    ['archer', 'neutral', "Yours has the loose handle. Remember?"],
    ['hero', 'neutral', "I'll get it back. Next time I see him."],
    ['archer', 'grin', "I know. I've been trying to picture you asking him for it."],
  ] },
  { id: 'hands', pair: 'hero+mage', lines: [
    ['mage', 'happy', "Here. I finally got the hands right."],
    ['hero', 'surprised', "You made me tiny."],
    ['mage', 'giggle', "You were six! Is that how he held the sword?"],
    ['hero', 'half', "Almost. His little finger went over mine. Here, give me the pencil."],
    ['mage', 'neutral', "Oh, do it on this page. I want to keep yours."],
  ] },
  { id: 'breakfast', pair: 'hero+duelist', lines: [
    ['duelist', 'neutral', "Let's skip practice tomorrow and sleep in."],
    ['hero', 'neutral', "I've already made breakfast."],
    ['duelist', 'surprised', "You made it tonight?"],
    ['hero', 'deadpan', "You eat before I get up."],
    ['duelist', 'smirk', "...Could we have some now?"],
  ] },
  { id: 'feathers', pair: 'hero+archer', lines: [
    ['archer', 'neutral', "Keep that one."],
    ['hero', 'worried', "What's wrong with it?"],
    ['archer', 'neutral', "Nothing. That's the first one you did all by yourself."],
    ['hero', 'neutral', "I thought you needed them."],
    ['archer', 'grin', "I've got plenty. Keep it."],
  ] },
  { id: 'hem', pair: 'hero+healer', lines: [
    ['healer', 'neutral', "Did you put another patch on my blanket?"],
    ['hero', 'neutral', "Just the corner. It was wearing through."],
    ['healer', 'neutral', "What happened to the one I put there?"],
    ['hero', 'neutral', "Still there. I sewed round it."],
    ['healer', 'smile', "Oh, good. My friend at the Abbey did that bit. I only did the edges."],
  ] },
  { id: 'picture', pair: 'mage+duelist', lines: [
    ['mage', 'happy', "I finished the page about the jump. You want to see?"],
    ['duelist', 'flustered', "Please tell me you left out the bit where I fell."],
    ['mage', 'giggle', "It's on the back.", { duelist: 'notice' }],
    ['duelist', 'surprised', "You've drawn yourself falling too."],
    ['mage', 'neutral', "Well, I did. I was trying to catch you."],
    ['duelist', 'smirk', "I know. I like this side better."],
  ] },
  { id: 'names', pair: 'mage+archer', lines: [
    ['archer', 'neutral', "I've got a name for that one."],
    ['mage', 'surprised', "You do?"],
    ['archer', 'neutral', "Button."],
    ['mage', 'neutral', "Because it's little?"],
    ['archer', 'neutral', "Because it ate the last one off my coat."],
    ['mage', 'neutral', "I'm going to need you to spell that."],
    ['archer', 'sulking', "I know you know how to spell Button."],
    ['mage', 'giggle', "I know. I just wanted to hear you say it again."],
  ] },
  { id: 'duet', pair: 'mage+healer', lines: [
    ['healer', 'neutral', "You took the low part today."],
    ['mage', 'flustered', "I managed three notes before you had to come in."],
    ['healer', 'smile', "I came in because I like singing with you."],
    ['mage', 'flustered', "Oh. I thought that was you rescuing me.", { healer: 'laugh' }],
    ['healer', 'amused', "The first two times, yes."],
  ] },
  { id: 'curtain', pair: 'duelist+archer', lines: [
    ['duelist', 'smirk', "I heard you, you know."],
    ['archer', 'neutral', "When?"],
    ['duelist', 'neutral', "After the last turn. Somebody clapped twice."],
    ['archer', 'neutral', "Well, you landed it."],
    ['duelist', 'neutral', "I didn't even look over."],
    ['archer', 'grin', "I know. That's why I clapped."],
  ] },
  { id: 'chin', pair: 'duelist+healer', lines: [
    ['healer', 'neutral', "Simon."],
    ['duelist', 'neutral', "Mm?"],
    ['healer', 'neutral', "Your chin."],
    ['duelist', 'flustered', "Oh. How long has that been there?"],
    ['healer', 'amused', "Since the first bowl. You looked so pleased with the soup.", { duelist: 'sweat' }],
    ['duelist', 'flustered', "You promised you'd tell me!"],
    ['healer', 'teasing', "I'm telling you now."],
  ] },
  { id: 'watch', pair: 'archer+healer', lines: [
    ['archer', 'neutral', "I changed the watch list."],
    ['healer', 'stern', "Tess, we talked about this."],
    ['archer', 'neutral', "Look under second."],
    ['healer', 'surprised', "Both our names?"],
    ['archer', 'neutral', "If we're both going to sit up talking anyway."],
    ['healer', 'smile', "Good. I'll bring the blanket."],
  ] },
  { id: 'm-sleeve', when: c => c.mageLow, lines: [
    ['hero', 'worried', "Hey. Why's your sleeve all stiff?"],
    ['mage', 'flustered', "I froze it to my arm. It was swelling up."],
    ['hero', 'neutral', "When were you going to tell me?"],
    ['mage', 'pout', "When you stopped saying you were fine every time I asked."],
    ['hero', 'embarrassed', "...All right. My ribs hurt."],
    ['mage', 'worried', "Which side?"],
  ] },
  { id: 'a-left', when: c => c.heroLow, lines: [
    ['archer', 'worried', "Your left side again?"],
    ['hero', 'surprised', "Yeah. How do you know?"],
    ['archer', 'neutral', "You keep handing me things with your right hand."],
    ['hero', 'deadpan', "I'm right-handed."],
    ['archer', 'neutral', "You've been passing them round your back."],
  ] },
  { id: 'd-low', when: c => c.low('duelist'), lines: [
    ['duelist', 'flustered', "Could you help me with my coat? Just the one sleeve."],
    ['healer', 'stern', "I thought you said that shoulder was all right."],
    ['duelist', 'hurt', "Well, I can get it on."],
    ['healer', 'neutral', "Give me your arm. Slowly."],
    ['duelist', 'flustered', "Are you going to tell the others?"],
    ['healer', 'smile', "They sent me over."],
  ] },
  { id: 'l-herolow', when: c => c.heroLow, lines: [
    ['healer', 'stern', "Sit down, please. I want to see where it got you."],
    ['hero', 'hurt', "Can I eat first?"],
    ['healer', 'stern', "You can eat while I do it. Hold the bowl in your other hand."],
    ['hero', 'neutral', "You're going to make me spill it."],
    ['healer', 'amused', "I know. That's why we're using your blanket."],
  ] },
  { id: 'd-herolow', when: c => c.heroLow, lines: [
    ['duelist', 'neutral', "I'll go in first tomorrow."],
    ['hero', 'neutral', "You don't have to."],
    ['duelist', 'smirk', "I know. You can tell me how good I looked afterwards."],
    ['hero', 'half', "What if I don't see it?"],
    ['duelist', 'smirk', "Then I'll come back and do it again."],
  ] },
  { id: 'a-low', when: c => c.low('archer'), lines: [
    ['archer', 'neutral', "Would you do my braid again?"],
    ['hero', 'neutral', "I thought you hated the way I did it."],
    ['archer', 'hurt', "I do. Can't get my arm up that high."],
    ['hero', 'worried', "You should've said something."],
    ['archer', 'sulking', "I'm saying it now. Start at the top, please."],
  ] },
  { id: 'a-eat', when: c => c.mageLow, lines: [
    ['archer', 'neutral', "Pass me the book."],
    ['mage', 'worried', "Why?"],
    ['archer', 'neutral', "Your hand's shaking. I'll write. You tell me what happened."],
    ['mage', 'neutral', "Oh. Um. \"We got past them, thanks to Tess.\""],
    ['archer', 'grin', "How do you spell \"thanks\"?"],
    ['mage', 'giggle', "Give it back!"],
  ] },
  { id: 'm-face', when: c => c.heroLow, lines: [
    ['mage', 'worried', "I thought you'd hear me shouting. I was right behind you."],
    ['hero', 'neutral', "I heard you."],
    ['mage', 'worried', "Then why didn't you answer?"],
    ['hero', 'embarrassed', "I was trying to get up before you got there."],
    ['mage', 'giggle', "Oh, and how'd that go?"],
    ['hero', 'half', "Pretty glad you were there."],
  ] },
  { id: 'l-low', when: c => c.anyLow, lines: [
    ['healer', 'worried', "Can you hear me all right?"],
    ['hero', 'hurt', "My ears are still ringing a little."],
    ['healer', 'worried', "I'm sorry. I had to use the bell right by your head."],
    ['hero', 'neutral', "It's okay. Can you sit on this side tonight?"],
    ['healer', 'smile', "Of course."],
  ] },
  { id: 'm-mask', when: c => c.felled('ashwalker') > 0, lines: [
    ['mage', 'neutral', "I waved at one of those masked people today."],
    ['duelist', 'neutral', "Did they wave back?"],
    ['mage', 'neutral', "No. I think they were looking at {hero}'s sword."],
    ['duelist', 'smirk', "I waved back."],
    ['mage', 'surprised', "Oh, that was you up there?"],
    ['duelist', 'neutral', "I thought we had a nice little moment."],
  ] },
  { id: 'd-ram', when: c => c.felled('ram') > 0, lines: [
    ['duelist', 'flustered', "Look, before you hear it from Tess, a sheep knocked me over."],
    ['archer', 'neutral', "He's leaving out why."],
    ['duelist', 'flustered', "I was trying to get it out of the road."],
    ['archer', 'grin', "He'd put his coat on it."],
    ['duelist', 'flustered', "It looked cold!"],
  ] },
  { id: 'm-whelp', when: c => c.felled('whelp') > 0, lines: [
    ['mage', 'neutral', "Is it bad that I think the little dragons are cute?"],
    ['hero', 'neutral', "Was that before or after it sneezed on you?"],
    ['mage', 'happy', "Did you see the smoke come out of its ears?"],
    ['hero', 'neutral', "I saw the hole in your scarf."],
  ] },
  { id: 'm-pip', when: c => c.night && c.felled('duskwing') >= 2, lines: [
    ['mage', 'neutral', "I saw Pip again today."],
    ['hero', 'neutral', "You said that yesterday. Yesterday's had a white tail."],
    ['mage', 'happy', "You looked?"],
    ['hero', 'half', "I look every time. You sound so sure."],
  ] },
  { id: 'd-wing', when: c => c.felled('duskwing') >= 3, lines: [
    ['duelist', 'neutral', "Watch that one. See the wing dip?"],
    ['hero', 'neutral', "Yeah."],
    ['duelist', 'neutral', "It always does that just before it dives."],
    ['hero', 'neutral', "Did you tell anybody else?"],
    ['duelist', 'laughing', "I told a kid in town. He drew me a picture of myself ducking."],
  ] },
  { id: 'm-tusk', when: c => c.felled('tusker') > 0, lines: [
    ['mage', 'neutral', "Did you know Tuskers can't turn once they start running?"],
    ['hero', 'neutral', "Where'd you learn that?"],
    ['mage', 'neutral', "I dropped my book and went back for it."],
    ['hero', 'worried', "Sophie."],
    ['mage', 'pout', "I know. I won't do it again."],
  ] },
  { id: 'm-golem', when: c => c.felled('golem') > 0, lines: [
    ['mage', 'neutral', "That stone one's got a crack right down its back."],
    ['hero', 'neutral', "Next time, I'll get it to turn round for you."],
    ['mage', 'neutral', "Could you get it to stand still too?"],
    ['hero', 'half', "How long do you need?"],
    ['mage', 'giggle', "My spell? A second. To draw it, about ten minutes."],
  ] },
  { id: 'l-tusk', when: c => c.felled('tusker') >= 2, lines: [
    ['healer', 'neutral', "I can still see you standing there in that tunnel with five arrows."],
    ['archer', 'surprised', "You counted them?"],
    ['healer', 'teasing', "Of course I counted them. I was deciding whether to run."],
    ['archer', 'grin', "I was down to three when you got there."],
    ['healer', 'neutral', "I wish you hadn't told me that."],
  ] },
  { id: 'm-fog', when: c => c.act >= 2 && c.act <= 3 && Bank.story.metStranger && !Bank.story.abbeyMet, lines: [
    ['mage', 'worried', "Did the man with the lantern ever tell you his name?"],
    ['hero', 'neutral', "No. What did you put in the book?"],
    ['mage', 'neutral', "\"Ask him next time.\" I've underlined it twice."],
    ['hero', 'neutral', "I'll remind you."],
    ['mage', 'happy', "You could ask him too."],
  ] },
  { id: 'a-birds', when: c => c.act === 4, lines: [
    ['archer', 'neutral', "I keep stopping to listen for birds."],
    ['mage', 'neutral', "I noticed. Can you hear any?"],
    ['archer', 'neutral', "No. I used to think it'd be nice if you stopped talking for a bit."],
    ['mage', 'pout', "Tess!"],
    ['archer', 'grin', "I was wrong. Go on, finish the story."],
  ] },
  { id: 'd-ash', when: c => c.act === 4 || c.act === 6, lines: [
    ['duelist', 'neutral', "Help me beat the ash out of this, would you?"],
    ['hero', 'deadpan', "Take it off first."],
    ['duelist', 'neutral', "It's just a little dust. Go on."],
    ['hero', 'neutral', "There. Better?"],
    ['duelist', 'flustered', "...I should've taken it off."],
  ] },
  { id: 'a-wet', when: c => c.act === 5, lines: [
    ['archer', 'neutral', "If I give you my spare bowstring, can you keep it dry?"],
    ['hero', 'half', "Why me?"],
    ['archer', 'neutral', "You've got the only dry pocket."],
    ['hero', 'neutral', "How do you know?"],
    ['archer', 'grin', "That's where you keep the matches. And my first bowstring."],
  ] },
  { id: 'h-boots', when: c => c.act === 6, lines: [
    ['hero', 'worried', "Are your boots sticking to the ground too?"],
    ['healer', 'neutral', "If I stand still, yes."],
    ['hero', 'half', "I've been wondering why you were dancing."],
    ['healer', 'teasing', "I thought we were both dancing."],
  ] },
  { id: 'h-bridge', when: c => c.act === 7 && !Bank.story.rival3Won, lines: [
    ['hero', 'neutral', "If we get up there and he wants another duel, I'm going to say no."],
    ['duelist', 'neutral', "You've been practicing what to say to him?"],
    ['hero', 'half', "Just the one word."],
    ['duelist', 'smirk', "I'll bet you dinner you say yes."],
    ['hero', 'neutral', "You're on."],
  ] },
  { id: 'steps', when: c => c.act === 8, lines: [
    ['mage', 'neutral', "Do you think the stairs were always like this?"],
    ['archer', 'neutral', "Which part?"],
    ['mage', 'worried', "The part where there's nothing underneath."],
    ['archer', 'neutral', "Don't look down. Here, hang on to my belt."],
    ['mage', 'worried', "What if I pull you off too?"],
    ['archer', 'neutral', "Then I'll have to catch us both. Here, take my hand instead."],
  ] },
  { id: 'h-high', when: c => c.act === 9, lines: [
    ['hero', 'neutral', "Did you think we'd ever get this far?"],
    ['healer', 'neutral', "I thought about getting here all the time."],
    ['hero', 'neutral', "What did we do when we got here?"],
    ['healer', 'tired', "Usually I woke up."],
    ['hero', 'worried', "Want me to sit up with you?"],
    ['healer', 'smile', "Yes, please."],
  ] },
  { id: 'm-book', when: c => c.boons >= 4, lines: [
    ['mage', 'happy', "I need a new book. Look how much of this one is just us."],
    ['hero', 'neutral', "There's a whole page here about my boots."],
    ['mage', 'neutral', "That's a list of places you've left them."],
    ['hero', 'neutral', "Where'd I leave them today?"],
    ['mage', 'happy', "By my bag. I brought them in."],
  ] },
  { id: 'm-gold', when: c => c.gold >= 60, lines: [
    ['mage', 'neutral', "Is this a lot of money? How much is a good sword?"],
    ['hero', 'neutral', "No idea. The old man gave me mine."],
    ['mage', 'neutral', "What would you buy if you could buy anything?"],
    ['hero', 'half', "A second pair of socks."],
    ['mage', 'neutral', "A sword probably costs a bit more than that."],
  ] },
  { id: 'm-map', when: c => c.falls > 0, lines: [
    ['mage', 'happy', "I made a map so we don't have to go round that hill again."],
    ['hero', 'neutral', "What's the little square?"],
    ['mage', 'neutral', "That's where we had lunch."],
    ['hero', 'neutral', "And the other one?"],
    ['mage', 'giggle', "That's where we stopped because you were still hungry."],
  ] },
  { id: 'd-spin', lines: [
    ['duelist', 'neutral', "I'm trying something new in the morning. Don't watch the first try."],
    ['hero', 'neutral', "How do I know when it's the second try?"],
    ['duelist', 'smirk', "You'll hear me call you."],
    ['hero', 'half', "And if I hear a thump?"],
    ['duelist', 'flustered', "I would appreciate it if you'd wait for the call."],
  ] },
  { id: 'a-watch', lines: [
    ['archer', 'neutral', "Go to sleep. I'll take first watch."],
    ['hero', 'neutral', "Last time you let me sleep right through mine."],
    ['archer', 'neutral', "You looked tired."],
    ['hero', 'worried', "So do you."],
    ['archer', 'sulking', "...Wake me in an hour, then."],
  ] },
  { id: 'l-soup', lines: [
    ['healer', 'neutral', "Taste this for me. I can't tell if I salted it."],
    ['hero', 'neutral', "How much do you think you put in?"],
    ['healer', 'tired', "Oh dear."],
    ['hero', 'half', "Hang on. How many more people could we feed?"],
    ['healer', 'amused', "How much water are you planning to add?"],
  ] },
  { id: 'm-first', lines: [
    ['mage', 'neutral', "Could I walk in front tomorrow? Just for a little bit?"],
    ['hero', 'neutral', "Sure. You know the way?"],
    ['mage', 'neutral', "No, but I'd like to be the first to see something for once."],
    ['hero', 'half', "Okay. If I see anything I'll close my eyes."],
  ] },
  { id: 'd-good', lines: [
    ['hero', 'neutral', "You asleep?"],
    ['duelist', 'neutral', "Yes."],
    ['hero', 'neutral', "Then you won't mind if I put this under your feet."],
    ['duelist', 'neutral', "...Oh. That's a lot better. Thanks."],
  ] },
  { id: 'a-gold', when: c => c.gold >= 60, lines: [
    ['hero', 'neutral', "You keep giving me back the same coin."],
    ['archer', 'neutral', "It's bent. See?"],
    ['hero', 'neutral', "Why do you want me to have it?"],
    ['archer', 'grin', "So if one of us drops it tomorrow, we'll know it's ours."],
  ] },
  { id: 'l-sing', lines: [
    ['healer', 'smile', "You know the low part by now. Come on, I'll start you off."],
    ['hero', 'embarrassed', "I don't sing in front of people."],
    ['healer', 'amused', "Fine. I'll go round the other side of the tent."],
    ['hero', 'neutral', "I can still see your feet."],
    ['healer', 'smile', "Close your eyes, then."],
  ] },
  { id: 'm-wound', lines: [
    ['mage', 'neutral', "Is it all right if I read out loud?"],
    ['hero', 'neutral', "Sure."],
    ['mage', 'neutral', "Even if it's something I wrote?"],
    ['hero', 'half', "That's what I was hoping you'd read."],
    ['mage', 'happy', "Oh. Hang on, then. I want to start a few pages back."],
  ] },
  { id: 'loose', lines: [
    ['archer', 'neutral', "You've got a loose thread."],
    ['duelist', 'flustered', "Wait, don't pull it! That's all that's holding the cuff on."],
    ['archer', 'neutral', "Hold still."],
    ['duelist', 'surprised', "Where do you keep finding pins?"],
    ['archer', 'grin', "Your other sleeve."],
  ] },
  { id: 'sleepy', lines: [
    ['mage', 'neutral', "Celestia? Are you asleep?"],
    ['healer', 'tired', "Yes."],
    ['mage', 'neutral', "I had a question."],
    ['healer', 'neutral', "Is it about the Abbey?"],
    ['mage', 'worried', "...It's about a spider."],
    ['healer', 'tired', "I'm getting up."],
  ] },
  { id: 'tune', lines: [
    ['duelist', 'neutral', "You've been humming the same three notes all day."],
    ['healer', 'neutral', "I can't remember what comes next."],
    ['duelist', 'smirk', "I can. But you'll have to promise me something."],
    ['healer', 'neutral', "What?"],
    ['duelist', 'laughing', "If you know the words, sing them. I've been making them up for hours."],
  ] },
  { id: 'ink', lines: [
    ['mage', 'neutral', "Hold your hand out. I want to see how far apart your fingers go."],
    ['archer', 'neutral', "You can just ask to borrow the gloves."],
    ['mage', 'surprised', "Oh. How did you know?"],
    ['archer', 'grin', "You measured my feet last time."],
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
    { who: 'mage', mood: 'determined', text: 'I was trying to tell you I\'d freeze it again. You just stood there.' },
    { who: 'hero', mood: 'half', text: 'I was waiting for you. It worked the first time.' },
    { who: 'mage', mood: 'surprised', text: 'Oh. I thought you were afraid I\'d hit you.' },
    { who: 'hero', mood: 'neutral', text: 'Well, a little.' },
    { who: 'mage', mood: 'neutral', text: 'You know, if you want me to do something different next time, you can just tell me.' },
    { who: 'hero', mood: 'neutral', text: 'Okay. When we get into that fog tomorrow, put the book away.' },
    { who: 'mage', mood: 'pout', text: 'Why? I can walk and read.' },
    { who: 'hero', mood: 'half', text: 'You walked into me twice today.' },
    { who: 'mage', mood: 'neutral', text: 'Well, you keep stopping! Okay. Wake me up for second watch.' },
  ] },
  // after act 2's boss: the duelist's first night at their fire
  2: { needs: ['mage', 'duelist'], lines: [
    { who: 'duelist', mood: 'smirk', text: 'You keep rubbing that hilt. You okay?' },
    { who: 'hero', mood: 'neutral', text: "Just checking it's still warm." },
    { who: 'mage', mood: 'worried', text: '...Is it?' },
    { who: 'hero', mood: 'neutral', text: 'Yeah.' },
    { who: 'duelist', mood: 'neutral', text: 'Good. Listen, did anybody see me go down on the ice?' },
    { who: 'hero', mood: 'half', text: 'Which time?' },
    { who: 'duelist', mood: 'sly', text: 'Right. So, both times. You\'d think after two winters and a broken nose I\'d have got the hang of it.' },
    { who: 'mage', mood: 'surprised', text: 'Oh! Is that why you wear the mask?' },
    { who: 'duelist', mood: 'neutral', text: 'How bad do you think my nose looks?' },
    { who: 'mage', mood: 'neutral', text: 'I don\'t know, Simon. I\'ve never seen it.' },
    { who: 'duelist', mood: 'bow', text: 'Fair enough. Pass me a bowl, would you?' },
    { who: 'hero', mood: 'neutral', text: 'Here. Watch it, it\'s hot.' },
  ] },
};

// (2026-12-14) the first fire with Tess and Celestia at it (area 1's third act): who they are, why they were at the
// mine, why Simon is going up, and that Celestia grew up at the Abbey. They used to join without a word about it, and
// then Celestia knew the Stranger at the Abbey's door and nobody had said why.
const PAIR_NIGHT = [
  { who: 'healer', mood: 'stern', text: 'Okay, everybody sit down. Who\'s hurt?' },
  { who: 'duelist', mood: 'flustered', text: 'I\'m good. My arm\'s just a little...' },
  { who: 'healer', mood: 'stern', text: 'Give me the arm.' },
  { who: 'mage', mood: 'neutral', text: 'How long were you two down in that mine? We nearly walked right past it.' },
  { who: 'archer', mood: 'neutral', text: 'I went in yesterday. The Tuskers came down and tore through my village.' },
  { who: 'healer', mood: 'worried', text: 'And I went in this morning when I found out she\'d gone after them alone.' },
  { who: 'archer', mood: 'sulking', text: 'I had enough arrows.' },
  { who: 'healer', mood: 'teasing', friends: { archer: 'sweat', duelist: 'laugh' }, text: 'You had five arrows.' },
  { who: 'duelist', mood: 'neutral', text: 'What about your place? Is it still standing?' },
  { who: 'archer', mood: 'neutral', text: 'The front\'s still there. From the road you\'d think it was fine.' },
  { who: 'duelist', mood: 'neutral', text: 'Our theater was like that. An ember came through the roof. I was outside selling tickets when it caught.' },
  { who: 'archer', mood: 'neutral', text: 'You still go back?' },
  { who: 'duelist', mood: 'neutral', text: 'Sometimes. I stand out front for a bit.' },
  { who: 'hero', mood: 'determined', text: 'I want to get that hole shut before it happens to somebody else.' },
  { who: 'archer', mood: 'determined', text: 'Then I\'m coming with you.' },
  { who: 'healer', mood: 'smile', text: 'Me too. We\'ll have to go through the Abbey. I grew up there. They\'ll put us up.' },
  { who: 'mage', mood: 'surprised', text: 'Wait, do you know an older man with a lantern? He fixed my arm. I forgot to ask his name.', when: () => Bank.story.metStranger },
  { who: 'healer', mood: 'amused', text: 'They\'ve all got lanterns.', when: () => Bank.story.metStranger },
  { who: 'archer', mood: 'neutral', text: "I'll take first watch." },
  { who: 'healer', mood: 'stern', text: "No, you're going to sleep. Simon can do it." },
  { who: 'duelist', mood: 'surprised', text: 'I can?' },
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
  here(s, k) { return k === 'hero' || (s.party || []).some(p => p.kind === k); },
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
  say(lines, script) {
    this.reply = null;
    lines = lines.map(nameLine); this.lines = lines; this.script = script || null;
    if (!lines.length) return;
    this.bust = null;
    // The close portrait can hide the seats to the right of the fire.
    // Keep it in the empty space on the left throughout such a talk,
    // including replies to questions, so a quick advance won't cover a laugh.
    const needsRoom = line => Object.keys(line.friends || {}).some(k => Camp.SEATS[k]?.x > 320)
      || line.ask?.some(answer => answer.lines?.some(needsRoom));
    this.clearRight = lines.some(needsRoom);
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
    return talk.lines.map(([who, mood, text, friends]) => ({ who, mood, text, friends }));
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
    if (L && typed < L.text.length) this.lt0 = App.wall - L.text.length / this.CPS - 0.01;
    else if (++this.i >= this.lines.length) this.end();
    else this.lt0 = App.wall;
    Sfx.play('ui');
    return true;
  },
  end() {
    this.reply = null;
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
    const seat = Camp.SEATS[L.who], g = UI.g, top = AH - 92, right = !this.clearRight && (seat ? seat.x > 320 : L.who !== 'hero'), n = Math.floor((App.wall - this.lt0) * this.CPS);
    // Revealing a line backdates lt0. Keep portrait changes on real time
    // so a tap never ends a dissolve or restarts the same speaker.
    if (!this.bust || this.bust.who !== L.who) {
      const old = this.bust;
      this.bust = { who: L.who, right, at: App.wall, old: old && { who: old.who, mood: old.mood, right: old.right } };
    }
    const b = this.bust;
    b.mood = L.mood;
    const u = b.old ? smooth((App.wall - b.at) / 0.15) : 1;
    if (u < 1 && TalkFaces.has(b.old.who)) uiTalkBust(b.old.who, b.old.mood, b.old.right, top, { alpha: 1 - u });
    if (TalkFaces.has(L.who)) uiTalkBust(L.who, L.mood, right, top, { alpha: u });
    uiSlab(24, top, AW - 48, 66, { lean: 12 });
    const x = 56, w = AW - 56 - 64;
    uiNameTag(this.NAMES[L.who] || L.who.toUpperCase(), x, top + 14);
    const rows = uiWrapLines(L.text, w, { color: HY.cream });
    let left = n;
    rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + 30 + i * 12, { color: HY.cream, edge: 'line' }); left -= r.length + 1; });
    uiKeys([['SPACE', 'next'], ['SHIFT', 'skip']], AW - 10, AH - 8, 'right');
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
    if (line?.friends && line !== this.reply?.line && (App.wall - this.lt0) * this.CPS >= line.text.length) {
      this.reply = { line, at: App.wall };
    }
    if (!this.reply || App.wall - this.reply.at > 1.2) return [];
    return CampScene.replies(this.reply.line, App.wall - this.reply.at);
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
  speaker() { return this.on && this.kind === 'talk' && this.lines[this.i] ? this.lines[this.i].who : null; },
};
