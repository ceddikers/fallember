'use strict';
// What every card costs, and why. Written by the lab (node tools/threepots-lab.js price) from 159000 games between good players: don't change it by hand.
// Change a card's rule, then run the lab again. How it works is at the top of tools/threepots-lab.js.
const TPCosts = (() => {
  // card=cost,worth: what it costs, and what it is worth by itself in the same points (one point is one more on a blank card's number;
  // 0 is a blank that does nothing for you)
  const COST = `
    b1=1,0.9 c2=2,1.5 xGrinder=2,1.7 xJuggler=2,1.6 c1=2,1.6 b2=2,1.7 cLamp=2,1.9 sCairn=2,1.6 xRoped=2,1.5 xOutrider=2,2.0
    xSweeper=2,2.0 xTamer=2,1.7 s3=2,2.0 xPainter=2,2.1 xDrummer=2,2.1 lToad=3,2.2 bCold=3,2.4 l3=3,2.4 xHunter=3,2.5 xRival=3,2.8
    xInk=3,2.7 xDealer=3,2.8 xPilgrim=3,2.8 xSun=3,2.7 xAllIn=3,3.1 xShroud=4,3.4 l4=3,3.0 bPick=4,3.2 xMason=4,3.3 l2=4,3.1
    lRam=4,3.4 cFire=4,3.4 xCollector=4,3.7 xDiver=4,3.6 xAshMother=4,3.7 xClimber=4,3.8 c3=4,3.7 b4=4,3.6 b3=4,3.7 xReaper=4,3.9
    xHands=4,3.9 xSurveyor=4,4.1 xSable=4,4.0 l5=4,3.9 sMail=4,3.8 xDancer=4,3.5 c4=4,4.1 xSkiff=4,4.2 xFell=5,4.2 xLancer=5,4.1
    xSix=5,4.2 xMagistrate=5,4.6 xKnight=5,4.5 s4=5,4.4 xSaint=5,4.4 xSleeper=5,4.5 xDrake=5,4.7 xEel=5,4.8 xStranger=5,4.9 xBearer=5,5.1
    xNobody=5,5.1 s5=5,5.1 xHoard=5,5.1 xGlutton=6,5.6 s6=6,5.9 xAsOne=6,6.1 xTwo=7,6.7`;
  // card+card=points: what two cards are worth together, beyond what each is worth by itself. Less than nothing: they get in each other's way
  const PAIR = `
    xSaint+xRoped=1.9 xGlutton+xRoped=1.6 lRam+xDancer=1.0 l2+lRam=0.9 l5+xDancer=0.8 xDancer+xEel=0.8 xDealer+xSaint=0.7 bCold+xInk=0.6 sCairn+xMason=0.6 lToad+xDancer=0.6
    lToad+lRam=0.5 l5+lRam=0.5 xDealer+xGlutton=0.5 s6+sCairn=0.5 l4+lRam=0.5 l4+xDancer=0.5 l4+xTamer=0.5 xSurveyor+xTamer=0.5 b2+bCold=0.5 sCairn+xHoard=0.5
    l3+lRam=0.5 bCold+xShroud=0.5 sCairn+xHands=0.4 c1+l2=0.4 c4+xSurveyor=0.4 cLamp+xDealer=0.4 lRam+xEel=0.4 xSun+xHands=0.4 s4+sCairn=0.4 xStranger+xGlutton=0.4
    c2+cLamp=0.4 cLamp+xSaint=0.4 cLamp+cFire=0.4 lRam+xFell=0.4 c2+xSaint=0.4 s6+xSleeper=0.4 sCairn+sMail=0.4 sCairn+xBearer=0.4 l5+xTamer=0.4 xHunter+xDancer=0.4
    xDancer+xAllIn=0.4 b1+bCold=0.4 bCold+bPick=0.4 s5+sCairn=0.4 l2+xSix=0.4 sCairn+xStranger=0.4 xPainter+xRoped=0.4 c3+xSurveyor=0.4 xHunter+xTamer=0.4 sCairn+xRoped=0.4
    l3+xDancer=0.4 c2+s5=0.3 c3+cLamp=0.3 c3+l4=0.3 l5+xPilgrim=0.3 cFire+xSaint=0.3 sCairn+xSleeper=0.3 b2+xSun=0.3 l5+xSaint=0.3 xFell+xTamer=0.3
    xSix+xSleeper=0.3 sCairn+xAsOne=0.3 lToad+xInk=0.3 bPick+xPainter=0.3 xMason+xDiver=0.3 b4+xAshMother=0.3 l2+xDancer=0.3 s4+xMason=0.3 bPick+xShroud=0.3 xGlutton+xAllIn=0.3
    c4+xSweeper=0.3 lToad+xHands=0.3 xDealer+xLancer=0.3 l2+xSun=0.3 b3+xSurveyor=0.3 xDancer+xSurveyor=0.3 s3+xSix=0.3 sMail+xSix=0.3 sCairn+xDiver=0.3 s3+s6=0.3
    xMason+xTwo=0.3 b3+c2=0.3 b3+xGlutton=0.3 xSun+xGlutton=0.3 xSix+xShroud=0.3 xSable+xRoped=0.3 bCold+xSweeper=0.3 sMail+xMason=0.3 xCollector+xLancer=0.3 xPainter+xFell=0.3
    sCairn+xKnight=0.3 xPilgrim+xSleeper=0.3 xBearer+xAshMother=0.3 s4+sMail=0.2 xPainter+xClimber=0.2 lRam+xHunter=0.2 cFire+xSurveyor=0.2 c1+xHunter=0.2 cLamp+xGlutton=0.2 c4+s3=0.2
    s4+xAshMother=0.2 b1+xEel=0.2 xGrinder+xSable=0.2 b4+xGrinder=0.2 s5+cFire=0.2 cLamp+xAsOne=0.2 c3+l5=0.2 cFire+xHunter=0.2 xEel+xPilgrim=0.2 sCairn+xCollector=0.2
    l3+xSix=0.2 s5+xSleeper=0.2 b4+xHands=0.2 xPilgrim+xAllIn=0.2 xBearer+xTamer=0.2 b4+c4=0.2 bCold+xKnight=0.2 c3+xHunter=0.2 xShroud+xSweeper=0.2 xMason+xCollector=0.2
    b2+bPick=0.2 cFire+xGrinder=0.2 xSun+xSaint=0.2 lToad+xDiver=0.2 lToad+xAshMother=0.2 xHands+xSaint=0.2 xSable+xAshMother=0.2 lRam+xAllIn=0.2 s5+xBearer=0.2 c1+xEel=0.2
    xMason+xSleeper=0.2 b2+xSable=0.2 xLancer+xSleeper=0.2 xLancer+xSurveyor=0.2 l2+s6=0.2 lRam+xSurveyor=0.2 s4+s6=0.2 cLamp+xSkiff=0.2 bCold+xGrinder=0.2 xAshMother+xDiver=0.2
    xMason+xLancer=0.2 s4+xGlutton=0.2 bPick+xGrinder=0.2 b2+xLancer=0.2 c3+s5=0.2 sMail+xStranger=0.2 s3+xMason=0.2 c3+xEel=0.2 xSable+xAllIn=-0.2 s4+bCold=-0.2
    xSix+xSweeper=-0.2 bPick+xDrake=-0.2 bCold+lToad=-0.2 s6+xEel=-0.2 l4+xDealer=-0.2 l4+s4=-0.2 s6+xDiver=-0.2 xSun+xShroud=-0.2 l5+xGrinder=-0.2 bCold+xHoard=-0.2
    c2+lToad=-0.2 xStranger+xDancer=-0.2 c4+sCairn=-0.2 lRam+xBearer=-0.2 cFire+xDealer=-0.2 c4+xMason=-0.2 xLancer+xKnight=-0.2 b1+xSleeper=-0.2 s5+xSaint=-0.2 xDealer+xDancer=-0.2
    xSable+xSweeper=-0.2 xShroud+xSleeper=-0.2 s3+xHunter=-0.2 xAshMother+xRoped=-0.2 xMason+xDancer=-0.2 lToad+xGrinder=-0.2 bCold+xSix=-0.2 c2+sMail=-0.2 cFire+xMason=-0.2 cFire+xGlutton=-0.2
    xInk+xTwo=-0.2 xBearer+xRoped=-0.2 bPick+xDiver=-0.2 l5+xMason=-0.2 bCold+xSable=-0.2 bCold+xCollector=-0.2 xHands+xHunter=-0.2 xAshMother+xPainter=-0.2 xPainter+xSweeper=-0.2 xFell+xSweeper=-0.2
    xRoped+xTamer=-0.2 lToad+xSaint=-0.2 l3+sMail=-0.2 cLamp+xGrinder=-0.2 bPick+xHunter=-0.2 xBearer+xDancer=-0.2 sMail+xPilgrim=-0.2 xGlutton+xSkiff=-0.2 b2+xAshMother=-0.2 bCold+xSaint=-0.2
    l5+xRoped=-0.2 s5+xEel=-0.2 s6+xSurveyor=-0.2 bCold+lRam=-0.2 c3+xSaint=-0.2 b2+sCairn=-0.2 b4+xDrake=-0.2 lRam+xSable=-0.2 xSaint+xPilgrim=-0.2 xSix+xAsOne=-0.2
    xDealer+xAshMother=-0.2 lRam+xSweeper=-0.2 s4+xPainter=-0.3 b2+s5=-0.3 xDealer+xPilgrim=-0.3 c2+xSleeper=-0.3 cFire+xHoard=-0.3 lRam+xAshMother=-0.3 c4+xGrinder=-0.3 xDancer+xGlutton=-0.3
    sMail+xAshMother=-0.3 lRam+xStranger=-0.3 c2+l3=-0.3 xSaint+xFell=-0.3 c2+xPilgrim=-0.3 c2+xTamer=-0.3 xStranger+xShroud=-0.3 lRam+sCairn=-0.3 l5+xInk=-0.3 xBearer+xSaint=-0.3
    xDancer+xSweeper=-0.3 cLamp+lToad=-0.3 xPilgrim+xTamer=-0.3 xGlutton+xTamer=-0.3 b3+b4=-0.3 b1+c3=-0.3 l5+xSurveyor=-0.3 c3+lToad=-0.3 cFire+xRoped=-0.3 xSaint+xSurveyor=-0.3
    xDancer+xSleeper=-0.3 s3+cLamp=-0.3 xFell+xRoped=-0.3 s4+xDancer=-0.3 c4+xTamer=-0.3 xEel+xRoped=-0.3 xCollector+xTamer=-0.3 l4+xSleeper=-0.3 s6+xPainter=-0.3 xBearer+xEel=-0.3
    lRam+xRoped=-0.3 cFire+sCairn=-0.3 xStranger+xEel=-0.3 l4+xFell=-0.3 sCairn+xSurveyor=-0.3 sCairn+xFell=-0.3 bPick+xFell=-0.3 sCairn+xEel=-0.3 xHands+xCollector=-0.3 c3+xTamer=-0.3
    b4+xSix=-0.3 b3+xSix=-0.3 xCollector+xRoped=-0.3 l5+xHands=-0.3 l5+xBearer=-0.3 l5+s4=-0.3 xSun+xDancer=-0.3 xSix+xSaint=-0.4 cFire+xAshMother=-0.4 c1+bCold=-0.4
    xShroud+xRoped=-0.4 s5+xDancer=-0.4 l2+xSaint=-0.4 b1+xSun=-0.4 xHands+xRoped=-0.4 lRam+xGlutton=-0.4 c2+lRam=-0.4 xRoped+xSurveyor=-0.4 cLamp+lRam=-0.4 l2+l4=-0.4
    sMail+xGlutton=-0.4 s4+lRam=-0.4 cLamp+xMason=-0.4 b3+s6=-0.4 s5+xRoped=-0.5 xSable+xSix=-0.5 lRam+xSaint=-0.5 l5+xStranger=-0.5 cLamp+sCairn=-0.5 lRam+xMason=-0.5
    xSaint+xGlutton=-0.6`;
  const cost = {}, worth = {}, pair = {};
  for (const m of COST.matchAll(/(\w+)=(\d+),(-?[\d.]+)/g)) { cost[m[1]] = +m[2]; worth[m[1]] = +m[3]; }
  for (const m of PAIR.matchAll(/(\w+)\+(\w+)=(-?[\d.]+)/g)) { (pair[m[1]] = pair[m[1]] || {})[m[2]] = +m[3]; (pair[m[2]] = pair[m[2]] || {})[m[1]] = +m[3]; }
  return { cost, worth, pair };
})();
