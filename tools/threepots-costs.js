'use strict';
// What every card costs, and why. Written by the lab (node tools/threepots-lab.js price) from 183600 games between good players: don't change it by hand.
// Change a card's rule, then run the lab again. How it works is at the top of tools/threepots-lab.js.
const TPCosts = (() => {
  // card=cost,worth: what it costs, and what it is worth by itself in the same points (one point is one more on a blank card's number;
  // 0 is a blank that does nothing for you)
  const COST = `
    xOx=1,1.1 b1=1,0.9 xJuggler=2,1.6 xBath=1,1.5 c2=2,1.4 xGrinder=2,1.6 xRoped=2,1.6 c1=2,1.5 b2=2,1.6 xSignal=2,1.8
    sCairn=2,1.6 xSawyers=2,1.9 cLamp=2,1.9 xTamer=2,1.6 xPainter=2,2.0 xSweeper=2,2.0 xOutrider=2,2.0 s3=2,2.0 xDrummer=2,2.2 xFigure=2,2.3
    lToad=3,2.3 xPilot=3,2.6 bCold=3,2.3 xSack=3,2.6 xInk=3,2.6 l3=3,2.4 xRival=3,2.7 xHunter=3,2.6 xSun=3,2.7 xPilgrim=3,2.8
    xDealer=3,2.7 xAllIn=3,3.1 xShroud=4,3.4 l4=3,3.0 xCaptain=3,3.4 bPick=4,3.2 l2=4,3.1 xMason=4,3.3 xSwim=3,3.5 xSteve=4,3.5
    cFire=4,3.3 lRam=4,3.4 xClimber=4,3.6 xReaper=4,3.8 xCollector=4,3.8 xLamp=4,3.7 xDiver=4,3.6 b4=4,3.4 xAshMother=4,3.7 xDancer=4,3.5
    c3=4,3.6 xBand=4,4.0 b3=4,3.8 xHeron=4,3.9 xTailor=4,4.0 xSable=4,4.0 xHands=4,4.0 xLancer=5,4.0 xSurveyor=4,4.1 xSkiff=4,4.2
    l5=4,3.9 sMail=4,3.9 c4=4,4.0 xSix=5,4.1 xFell=5,4.1 xMagistrate=5,4.2 xSleeper=5,4.5 xKnight=5,4.5 xDrake=5,4.6 s4=5,4.4
    xSaint=5,4.4 xHarbour=5,4.9 xEel=5,4.9 xBearer=5,5.1 xStranger=5,4.9 xNobody=5,5.3 s5=5,5.1 xHoard=5,5.2 xHost=6,5.7 xGlutton=6,5.6
    xAsOne=6,5.9 s6=6,5.9 xTwo=7,6.6 xClerk=7,7.1`;
  // card+card=points: what two cards are worth together, beyond what each is worth by itself. Less than nothing: they get in each other's way
  const PAIR = `
    xSaint+xRoped=1.8 xGlutton+xRoped=1.6 lRam+xDancer=1.0 l2+lRam=1.0 l5+xDancer=0.8 xDancer+xEel=0.8 xDealer+xSaint=0.8 sCairn+xMason=0.7 bCold+xInk=0.7 l4+xDancer=0.6
    xDealer+xGlutton=0.6 lToad+xDancer=0.6 lToad+lRam=0.6 l5+lRam=0.6 xSurveyor+xTamer=0.5 b2+bCold=0.5 xDancer+xAllIn=0.5 l4+xTamer=0.5 s6+sCairn=0.5 bCold+xShroud=0.5
    sCairn+xHoard=0.5 c4+xSurveyor=0.5 l4+lRam=0.5 l3+lRam=0.5 lRam+xFell=0.4 l2+xSix=0.4 c1+l2=0.4 cLamp+xDealer=0.4 s6+xSleeper=0.4 cLamp+xSaint=0.4
    xMason+xTwo=0.4 sCairn+xHands=0.4 xSun+xHands=0.4 xHunter+xDancer=0.4 l5+xTamer=0.4 sCairn+sMail=0.4 xStranger+xGlutton=0.4 b1+bCold=0.4 s4+sCairn=0.4 bCold+bPick=0.4
    cFire+xSaint=0.4 lRam+xEel=0.4 xFell+xTamer=0.4 sCairn+xStranger=0.4 s5+sCairn=0.4 c3+xSurveyor=0.4 b4+xAshMother=0.4 c2+xSaint=0.4 sCairn+xBearer=0.4 c3+l4=0.4
    xSix+xSleeper=0.4 c2+cLamp=0.4 l3+xDancer=0.4 c3+cLamp=0.4 l5+xPilgrim=0.4 cLamp+cFire=0.4 sCairn+xSleeper=0.4 sCairn+xRoped=0.3 xHunter+xTamer=0.3 b3+xSurveyor=0.3
    lToad+xInk=0.3 sCairn+xAsOne=0.3 bPick+xShroud=0.3 c2+s5=0.3 c4+xSweeper=0.3 xPainter+xRoped=0.3 l5+xSaint=0.3 sCairn+xDiver=0.3 s4+xMason=0.3 sCairn+xKnight=0.3
    l2+xSun=0.3 xGlutton+xAllIn=0.3 xDealer+xLancer=0.3 cLamp+xSkiff=0.3 xPainter+xFell=0.3 s3+xSix=0.3 b2+xSun=0.3 lToad+xHands=0.3 b3+xGlutton=0.3 cFire+xHunter=0.3
    b4+xHands=0.3 xGrinder+xSable=0.3 c1+xHunter=0.3 xEel+xFell=0.3 bCold+xSweeper=0.3 lRam+xHunter=0.3 l2+xDancer=0.3 xCollector+xLancer=0.3 c4+s3=0.3 xDancer+xSurveyor=0.3
    s5+xSleeper=0.3 lToad+xAshMother=0.3 xSun+xGlutton=0.3 xMason+xDiver=0.3 bCold+xGrinder=0.3 xSix+xShroud=0.3 s4+xAshMother=0.3 c3+l5=0.3 sMail+xSix=0.3 b4+xGrinder=0.3
    xSable+xRoped=0.3 cFire+xSurveyor=0.3 bPick+xPainter=0.3 s3+s6=0.3 b3+c2=0.3 s5+cFire=0.3 c3+xReaper=0.3 c3+xEel=0.3 sMail+xMason=0.3 xSun+xSaint=0.3
    b2+xPainter=0.2 b4+c4=0.2 xMason+xLancer=0.2 xBearer+xAshMother=0.2 c1+xEel=0.2 xSable+xAshMother=0.2 cLamp+xGlutton=0.2 lRam+xSurveyor=0.2 xEel+xPilgrim=0.2 cFire+xGrinder=0.2
    xCollector+xTwo=0.2 xLancer+xSurveyor=0.2 xPainter+xClimber=0.2 l2+s6=0.2 xPilgrim+xAllIn=0.2 lRam+xOutrider=0.2 s4+sMail=0.2 xAshMother+xAllIn=0.2 b2+bPick=0.2 l3+xLancer=0.2
    xBearer+xTamer=0.2 bPick+xGrinder=0.2 xHands+xSaint=0.2 xCollector+xPainter=0.2 sMail+xStranger=0.2 c3+xHunter=0.2 xPilgrim+xSleeper=0.2 xBearer+xHands=0.2 b2+xSable=0.2 c4+cLamp=0.2
    c4+xSable=0.2 xDancer+xSkiff=0.2 b4+xBearer=0.2 lRam+xAllIn=0.2 b3+xHunter=0.2 xMason+xCollector=0.2 xLancer+xSleeper=0.2 b4+l5=0.2 sCairn+xCollector=0.2 xSkiff+xClimber=0.2
    cLamp+xAsOne=0.2 s4+s6=0.2 s5+xBearer=0.2 xShroud+xSweeper=0.2 b2+xLancer=0.2 xDiver+xSleeper=0.2 b4+c3=0.2 s5+xSable=0.2 xGrinder+xMagistrate=0.2 l3+xCollector=0.2
    xDealer+xHunter=0.2 c3+xShroud=0.2 s4+xStranger=0.2 b1+xEel=0.2 l4+xSix=0.2 sMail+xSable=0.2 c1+xDiver=-0.2 xShroud+xKnight=-0.2 s5+xEel=-0.2 l4+s4=-0.2
    bCold+xHoard=-0.2 xDealer+xPilgrim=-0.2 bCold+xSable=-0.2 xInk+xTwo=-0.2 xShroud+xSleeper=-0.2 s6+xDancer=-0.2 bCold+lToad=-0.2 c4+xRoped=-0.2 xAshMother+xPainter=-0.2 xSix+xSweeper=-0.2
    cLamp+sMail=-0.2 l3+xMason=-0.2 b2+xRoped=-0.2 xHoard+xPilgrim=-0.2 cLamp+xRoped=-0.2 s4+bCold=-0.2 c4+xMason=-0.2 s4+xPainter=-0.2 c2+lToad=-0.2 xShroud+xNobody=-0.2
    c3+s4=-0.2 sMail+xRoped=-0.2 xHunter+xDrummer=-0.2 xBearer+xSaint=-0.2 lRam+xSleeper=-0.2 b1+lRam=-0.2 xHunter+xTwo=-0.2 lToad+xGrinder=-0.2 b1+bPick=-0.2 sMail+xDancer=-0.2
    c2+sCairn=-0.2 lToad+xSaint=-0.2 l5+xRoped=-0.2 xSable+xSweeper=-0.2 c4+xHoard=-0.2 s3+lRam=-0.2 l3+sCairn=-0.2 sCairn+xSable=-0.2 l4+xDealer=-0.2 xMason+xDancer=-0.2
    b4+xNobody=-0.2 xInk+xGlutton=-0.2 bPick+xDiver=-0.2 lRam+xStranger=-0.2 xFell+xSweeper=-0.2 xInk+xTamer=-0.2 s6+xSaint=-0.2 b4+xSun=-0.2 xAsOne+xSignal=-0.2 c3+xDancer=-0.2
    s5+xNobody=-0.2 c4+sCairn=-0.2 xMason+xEel=-0.2 s5+xSaint=-0.2 l3+xNobody=-0.2 xDancer+xGlutton=-0.2 xDiver+xPilgrim=-0.2 xSun+xShroud=-0.2 c1+xHands=-0.2 s3+xHunter=-0.2
    c2+sMail=-0.2 l5+xMason=-0.2 b2+sCairn=-0.2 l3+sMail=-0.2 b1+xSleeper=-0.2 s6+xDiver=-0.2 xAshMother+xSkiff=-0.2 xPilgrim+xTamer=-0.2 c2+xSleeper=-0.2 xStranger+xDancer=-0.2
    bCold+xSix=-0.2 l5+xGrinder=-0.2 l5+xNobody=-0.2 xPainter+xSweeper=-0.2 cLamp+xGrinder=-0.2 c4+cFire=-0.2 xSaint+xFell=-0.2 b4+xKnight=-0.2 sMail+xAshMother=-0.2 lRam+xBearer=-0.2
    bPick+xDrake=-0.2 c2+l3=-0.2 lRam+xSweeper=-0.2 l5+xInk=-0.2 lToad+xGlutton=-0.2 xBearer+xRoped=-0.2 bCold+xCollector=-0.2 s6+xPainter=-0.3 b2+s5=-0.3 xHands+xHunter=-0.3
    bPick+xHunter=-0.3 xDealer+xAshMother=-0.3 xDealer+xDancer=-0.3 s6+xSurveyor=-0.3 bCold+xSaint=-0.3 xRoped+xTamer=-0.3 xShroud+xDancer=-0.3 cFire+xDealer=-0.3 c2+xPilgrim=-0.3 xGlutton+xSkiff=-0.3
    xSaint+xPilgrim=-0.3 xSaint+xSurveyor=-0.3 bCold+lRam=-0.3 b4+xDrake=-0.3 c4+xTamer=-0.3 c3+xSaint=-0.3 xGlutton+xTamer=-0.3 sMail+xPilgrim=-0.3 xLancer+xKnight=-0.3 xFell+xRoped=-0.3
    b4+xSix=-0.3 lRam+xSable=-0.3 xBath+xTailor=-0.3 l4+xFell=-0.3 lRam+sCairn=-0.3 c3+lToad=-0.3 sCairn+xSurveyor=-0.3 lRam+xAshMother=-0.3 xHands+xCollector=-0.3 cFire+sCairn=-0.3
    b2+xAshMother=-0.3 xBearer+xDancer=-0.3 b3+xKnight=-0.3 cFire+xHoard=-0.3 cFire+xRoped=-0.3 b1+c3=-0.3 xEel+xRoped=-0.3 xDancer+xSleeper=-0.3 s3+cLamp=-0.3 xStranger+xShroud=-0.3
    c4+xGrinder=-0.3 xBearer+xEel=-0.3 b3+b4=-0.3 xCollector+xTamer=-0.3 bPick+xFell=-0.3 b3+xSix=-0.3 l4+xSleeper=-0.3 s4+xDancer=-0.3 xStranger+xEel=-0.3 cLamp+lToad=-0.3
    xDancer+xSweeper=-0.3 sCairn+xFell=-0.3 lRam+xRoped=-0.3 cFire+xAshMother=-0.3 xSix+xSaint=-0.3 xSun+xDancer=-0.3 l5+xHands=-0.3 l5+xBearer=-0.3 sCairn+xEel=-0.3 c1+bCold=-0.3
    l5+xSurveyor=-0.3 l5+s4=-0.4 xCollector+xRoped=-0.4 xSix+xAsOne=-0.4 s5+xDancer=-0.4 c3+xTamer=-0.4 lRam+xGlutton=-0.4 l2+xSaint=-0.4 xHands+xRoped=-0.4 c2+lRam=-0.4
    b1+xSun=-0.4 l2+l4=-0.4 s4+lRam=-0.4 cLamp+xMason=-0.4 xShroud+xRoped=-0.4 cLamp+lRam=-0.4 xRoped+xSurveyor=-0.4 sMail+xGlutton=-0.5 lRam+xSaint=-0.5 cLamp+sCairn=-0.5
    l5+xStranger=-0.5 s5+xRoped=-0.5 b3+s6=-0.5 lRam+xMason=-0.5 xSable+xSix=-0.5 xSaint+xGlutton=-0.7`;
  const cost = {}, worth = {}, pair = {};
  for (const m of COST.matchAll(/(\w+)=(\d+),(-?[\d.]+)/g)) { cost[m[1]] = +m[2]; worth[m[1]] = +m[3]; }
  for (const m of PAIR.matchAll(/(\w+)\+(\w+)=(-?[\d.]+)/g)) { (pair[m[1]] = pair[m[1]] || {})[m[2]] = +m[3]; (pair[m[2]] = pair[m[2]] || {})[m[1]] = +m[3]; }
  return { cost, worth, pair };
})();
