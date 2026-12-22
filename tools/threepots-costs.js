'use strict';
// What every card costs, and why. Written by the lab (node tools/threepots-lab.js price) from 127600 games between good players: don't change it by hand.
// Change a card's rule, then run the lab again. How it works is at the top of tools/threepots-lab.js.
const TPCosts = (() => {
  // card=cost,worth: what it costs, and what it is worth by itself in the same points (one point is one more on a blank card's number;
  // 0 is a blank that does nothing for you)
  const COST = `
    b1=1,0.9 c2=2,1.6 xGrinder=2,1.8 sCairn=2,1.6 xRoped=2,1.5 c1=2,1.7 b2=2,1.8 cLamp=2,1.9 xPainter=2,2.1 s3=2,2.1
    xSweeper=2,2.1 xTamer=2,1.8 lToad=3,2.3 bCold=3,2.5 l3=3,2.6 xInk=3,2.9 xDealer=3,3.0 xAsOne=3,2.8 xHunter=3,2.7 xSun=3,2.9
    xSkiff=3,3.0 xPilgrim=3,2.8 xAllIn=3,3.2 l4=3,3.0 xMason=4,3.3 xShroud=4,3.6 xTwo=4,3.3 bPick=4,3.3 cFire=4,3.4 l2=4,3.3
    lRam=4,3.4 xCollector=4,3.8 xDiver=4,3.6 xAshMother=4,3.8 c3=4,3.8 xHands=4,3.9 b3=4,3.9 b4=4,3.8 xDancer=4,3.6 sMail=4,3.9
    xSurveyor=4,4.3 xKnight=4,4.1 xSable=4,4.2 l5=4,4.0 xLancer=5,4.3 c4=4,4.3 xSix=5,4.3 xFell=5,4.3 xSleeper=5,4.6 xSaint=5,4.3
    s4=5,4.5 xDrake=5,4.7 xNobody=5,4.7 xEel=5,5.0 xStranger=5,4.9 xBearer=5,5.2 s5=5,5.1 xHoard=5,5.2 xGlutton=6,5.7 s6=6,5.9`;
  // card+card=points: what two cards are worth together, beyond what each is worth by itself. Less than nothing: they get in each other's way
  const PAIR = `
    xSaint+xRoped=1.8 xGlutton+xRoped=1.7 lRam+xDancer=0.8 l2+lRam=0.8 l5+xDancer=0.8 xDealer+xSaint=0.7 bCold+xInk=0.7 xDancer+xSkiff=0.6 xDancer+xEel=0.6 xDealer+xGlutton=0.6
    lRam+xSkiff=0.5 lToad+lRam=0.5 sCairn+xMason=0.5 l5+lRam=0.5 l4+xTamer=0.5 bCold+xShroud=0.5 cLamp+xSaint=0.4 l3+lRam=0.4 l4+lRam=0.4 xSurveyor+xTamer=0.4
    xMason+xTwo=0.4 s6+sCairn=0.4 l4+xDancer=0.4 b2+bCold=0.4 lRam+xNobody=0.4 xHunter+xTamer=0.4 c3+xSurveyor=0.4 sCairn+xHoard=0.4 sCairn+xStranger=0.4 xDrake+xTamer=0.4
    xPainter+xRoped=0.4 b1+bCold=0.4 lRam+xFell=0.4 xNobody+xTamer=0.4 cLamp+xDealer=0.4 lToad+xDancer=0.4 sCairn+xBearer=0.4 c2+xSaint=0.3 cLamp+cFire=0.3 sCairn+xHands=0.3
    lRam+xDrake=0.3 xStranger+xGlutton=0.3 l5+xTamer=0.3 s4+sCairn=0.3 xHunter+xDancer=0.3 b3+xSkiff=0.3 c1+l2=0.3 s6+xSleeper=0.3 sCairn+sMail=0.3 c3+cLamp=0.3
    xPilgrim+xSleeper=0.3 xFell+xTamer=0.3 c4+xSurveyor=0.3 c2+s5=0.3 s5+sCairn=0.3 xSurveyor+xKnight=0.3 c3+xDrake=0.3 xDancer+xDrake=0.3 sCairn+xRoped=0.3 xSix+xSleeper=0.3
    sCairn+xCollector=0.3 sCairn+xTwo=0.3 xAsOne+xSurveyor=0.3 lRam+xEel=0.3 cLamp+xAsOne=0.3 l5+xPilgrim=0.3 sMail+xMason=0.3 sCairn+xDiver=0.3 l2+xSix=0.3 xDealer+xLancer=0.3
    b1+xNobody=0.3 xSable+xRoped=0.3 c2+cLamp=0.3 c3+l4=0.3 bCold+xSweeper=0.3 b2+xSun=0.3 bCold+bPick=0.2 s3+xMason=0.2 xSun+xHands=0.2 cFire+xSaint=0.2
    lToad+xInk=0.2 s4+xPilgrim=0.2 xEel+xPilgrim=0.2 xGrinder+xSable=0.2 l5+xKnight=0.2 xDancer+xSurveyor=0.2 c4+s3=0.2 s4+xMason=0.2 sMail+xSix=0.2 b3+xGlutton=0.2
    b2+bPick=0.2 c2+xKnight=0.2 l5+xSaint=0.2 l3+xPilgrim=0.2 s3+s6=0.2 b2+xSable=0.2 xHoard+xRoped=0.2 lToad+xHands=0.2 b1+xPilgrim=0.2 xSun+xGlutton=0.2
    xStranger+xTwo=0.2 lRam+xHunter=0.2 s5+cFire=0.2 xBearer+xAshMother=0.2 c4+cLamp=0.2 xStranger+xFell=0.2 l3+xDancer=0.2 bPick+xShroud=0.2 c4+xSweeper=0.2 xSix+xSkiff=0.2
    bPick+xGrinder=0.2 sCairn+xSleeper=0.2 cFire+xSurveyor=0.2 xSkiff+xTamer=0.2 xSkiff+xKnight=0.2 c4+xGrinder=-0.2 l5+xRoped=-0.2 l4+s4=-0.2 cLamp+xInk=-0.2 xSaint+xFell=-0.2
    s6+xSurveyor=-0.2 bCold+xSix=-0.2 xCollector+xTamer=-0.2 xBearer+xRoped=-0.2 sCairn+xEel=-0.2 xSix+xKnight=-0.2 xSun+xSkiff=-0.2 xNobody+xRoped=-0.2 xSkiff+xSleeper=-0.2 xDancer+xSweeper=-0.2
    xDiver+xPilgrim=-0.2 lRam+xAshMother=-0.2 bCold+xSable=-0.2 xSix+xLancer=-0.2 xSkiff+xSurveyor=-0.2 xHands+xSleeper=-0.2 xDancer+xSleeper=-0.2 c2+sMail=-0.2 xDealer+xAshMother=-0.2 c2+xTamer=-0.2
    l4+xSleeper=-0.2 c1+bCold=-0.2 l5+xSurveyor=-0.2 s6+xRoped=-0.2 c2+xSleeper=-0.2 xDancer+xGlutton=-0.2 s3+lRam=-0.2 l5+xNobody=-0.2 xGlutton+xPilgrim=-0.2 xSaint+xSkiff=-0.2
    b3+xSix=-0.2 bCold+xSaint=-0.2 bPick+xFell=-0.2 l2+xSaint=-0.2 xStranger+xShroud=-0.2 cLamp+xSkiff=-0.2 sMail+xPilgrim=-0.2 xHands+xCollector=-0.2 sCairn+xFell=-0.2 xPilgrim+xTamer=-0.2
    c2+xPilgrim=-0.2 xDancer+xKnight=-0.2 xSix+xSaint=-0.2 xEel+xRoped=-0.2 xDealer+xPilgrim=-0.2 l5+xMason=-0.3 xSix+xSweeper=-0.3 xBearer+xSaint=-0.3 xFell+xRoped=-0.3 lRam+xRoped=-0.3
    b4+xSix=-0.3 lRam+xStranger=-0.3 xLancer+xKnight=-0.3 l5+xHands=-0.3 cFire+xAshMother=-0.3 c3+lToad=-0.3 xSleeper+xDrake=-0.3 xSaint+xSurveyor=-0.3 l4+xFell=-0.3 cFire+xRoped=-0.3
    c3+xTamer=-0.3 b3+b4=-0.3 xSun+xDancer=-0.3 xShroud+xRoped=-0.3 lToad+xGlutton=-0.3 s6+xPainter=-0.3 l5+xBearer=-0.3 l5+xDealer=-0.3 l5+xInk=-0.3 cLamp+xMason=-0.3
    xHands+xRoped=-0.3 xBearer+xEel=-0.3 s3+cLamp=-0.3 l4+xSkiff=-0.3 l2+xSkiff=-0.3 b3+s6=-0.3 cLamp+sCairn=-0.3 xCollector+xRoped=-0.3 xSable+xSix=-0.3 xStranger+xEel=-0.3
    xSaint+xPilgrim=-0.3 sCairn+xSurveyor=-0.3 s4+lRam=-0.3 s5+xDancer=-0.3 l5+s4=-0.3 b1+xSun=-0.3 xNobody+xSurveyor=-0.3 xRoped+xDrake=-0.3 l2+l4=-0.3 l4+xNobody=-0.3
    bCold+xAsOne=-0.3 c2+lRam=-0.3 cLamp+lRam=-0.4 sMail+xGlutton=-0.4 lRam+xSaint=-0.4 lRam+xGlutton=-0.4 lRam+xMason=-0.4 s5+xRoped=-0.4 l5+xStranger=-0.4 xSaint+xGlutton=-0.4
    xRoped+xSurveyor=-0.4`;
  const cost = {}, worth = {}, pair = {};
  for (const m of COST.matchAll(/(\w+)=(\d+),(-?[\d.]+)/g)) { cost[m[1]] = +m[2]; worth[m[1]] = +m[3]; }
  for (const m of PAIR.matchAll(/(\w+)\+(\w+)=(-?[\d.]+)/g)) { (pair[m[1]] = pair[m[1]] || {})[m[2]] = +m[3]; (pair[m[2]] = pair[m[2]] || {})[m[1]] = +m[3]; }
  return { cost, worth, pair };
})();
