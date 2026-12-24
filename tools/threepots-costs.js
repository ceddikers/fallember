'use strict';
// What every card costs, and why. Written by the lab (node tools/threepots-lab.js price) from 42080 games between good players: don't change it by hand.
// Change a card's rule, then run the lab again. How it works is at the top of tools/threepots-lab.js.
const TPCosts = (() => {
  // card=mana,worth: what it costs, and what it is worth by itself at that price, in points (one point is one more on a blank card's number;
  // 0 is a blank that does nothing for you)
  const COST = `
    b1=1,-0.1 b2=1,1.1 c1=1,0.5 l2=1,2.1 cLamp=1,1.4 sCairn=1,0.6 xPainter=1,0.9 xFigure=1,0.9 xPilot=1,1.1 xRocket=1,1.0
    xPost=1,1.5 xLodger=1,1.1 xSawyers=1,0.9 xNetter=1,0.9 xBarber=1,1.3 xBell=1,1.2 c2=2,1.0 l3=2,1.7 s3=2,1.7 bCold=2,1.8
    lToad=2,1.5 xDealer=2,2.0 xGrinder=2,2.1 xHunter=2,2.3 xInk=2,2.1 xDancer=2,2.0 xSweeper=2,1.9 xTamer=2,1.7 xDrummer=2,2.2 xOutrider=2,1.6
    xJuggler=2,1.8 xBath=2,1.7 xSignal=2,1.7 xOcto=2,1.8 xModel=2,1.6 xOx=2,2.3 xKeg=2,1.7 xPlanter=2,1.9 xRing=2,1.7 xQuiet=2,1.6
    xCook=2,1.9 xAllIn=2,2.0 cFire=3,2.2 xRoped=3,2.1 xClimber=3,2.3 xShadow=3,2.3 xWhaler=3,2.4 xSack=3,2.2 xPilgrim=3,2.5 xSwim=3,2.5
    b3=3,2.9 c3=3,2.5 lRam=3,2.3 l4=3,2.1 bPick=3,2.5 xCollector=3,2.7 xCaptain=3,2.9 xDiver=3,2.8 xShroud=3,2.9 xSteve=3,2.9
    xKeeper=3,2.9 xStilt=3,2.9 xSun=3,2.9 xHarbour=3,3.0 xWeather=3,3.0 xKite=3,3.1 xChief=4,2.9 xRival=4,3.0 sMail=4,2.8 xHeron=4,2.9
    xLamp=4,3.0 xHands=4,3.1 b4=4,2.9 xMason=4,2.9 xSkiff=4,3.0 s4=4,3.1 xFell=4,3.2 xAshMother=4,3.3 xEel=4,3.1 xSleeper=4,3.3
    xReaper=4,3.2 xBand=4,3.4 c4=5,2.9 xWright=5,3.0 l5=5,2.2 xSurveyor=5,3.0 xMagistrate=5,3.2 xSable=5,3.2 xRoof=5,3.3 xNobody=5,3.5
    xTailor=5,3.5 xGlass=5,3.4 xDrake=5,3.6 xSix=6,3.0 xRod=6,3.1 xLancer=6,3.0 s5=6,3.1 xBearer=6,3.3 xSaint=6,2.9 xStranger=6,3.5
    xKnight=6,3.5 xClerk=6,4.0 s6=7,3.0 xAsOne=7,4.6 xGlutton=7,3.4 xHoard=7,4.5 xTwo=7,3.7 xHost=7,3.8 xEight=7,5.3 xAdmirals=7,5.1
    xAnchor=7,4.7`;
  // card+card=points: what two cards are worth together, beyond what each is worth by itself. Less than nothing: they get in each other's way
  const PAIR = `
    xSaint+xRoped=1.2 xGlutton+xRoped=1.1 l2+lRam=0.7 lRam+xDancer=0.7 xDealer+xSaint=0.5 xDancer+xEel=0.5 l5+xDancer=0.5 sCairn+xMason=0.5 lToad+lRam=0.4 bCold+xInk=0.4
    xDealer+xGlutton=0.4 sCairn+xHoard=0.3 l3+lRam=0.3 l5+lRam=0.3 xDancer+xAllIn=0.3 xSurveyor+xTamer=0.3 l4+xDancer=0.3 l4+xTamer=0.3 bCold+xShroud=0.3 c4+xSurveyor=0.3
    b2+bCold=0.3 lToad+xDancer=0.3 l4+lRam=0.3 s6+sCairn=0.3 s4+sCairn=0.3 c3+xSurveyor=0.3 xMason+xTwo=0.3 xSun+xHands=0.3 cLamp+xSaint=0.3 xHunter+xDancer=0.3
    s6+xSleeper=0.3 l5+xTamer=0.3 bCold+bPick=0.3 b1+bCold=0.3 lRam+xFell=0.3 l2+xSix=0.3 sCairn+xBearer=0.3 xFell+xTamer=0.3 s5+sCairn=0.3 sCairn+xHands=0.3
    cLamp+xDealer=0.3 xStranger+xGlutton=0.3 xSix+xSleeper=0.3 c3+l4=0.3 sCairn+xStranger=0.3 l5+xPilgrim=0.3 c1+l2=0.3 cFire+xSaint=0.3 sCairn+sMail=0.3 xPainter+xFell=0.2
    cFire+xSurveyor=0.2 l5+xSaint=0.2 b2+xPainter=0.2 sCairn+xRoped=0.2 xSun+xGlutton=0.2 c2+s5=0.2 xDealer+xLancer=0.2 xGrinder+xSable=0.2 cLamp+xSkiff=0.2 xPainter+xRoped=0.2
    c4+s3=0.2 c4+xSweeper=0.2 c2+cLamp=0.2 xEel+xFell=0.2 lRam+xHunter=0.2 s4+xAshMother=0.2 sMail+xSix=0.2 l3+xDancer=0.2 sCairn+xSleeper=0.2 sCairn+xDiver=0.2
    cFire+xHunter=0.2 bCold+xSweeper=0.2 bCold+xGrinder=0.2 xDancer+xSurveyor=0.2 b4+xGrinder=0.2 sCairn+xKnight=0.2 lToad+xHands=0.2 xHunter+xTamer=0.2 lRam+xEel=0.2 b3+xSurveyor=0.2
    b3+c2=0.2 sCairn+xAsOne=0.2 xCollector+xLancer=0.2 lToad+xInk=0.2 lToad+xAshMother=0.2 l2+xSun=0.2 xGlutton+xAllIn=0.2 xMason+xDiver=0.2 sMail+xMason=0.2 c3+cLamp=0.2
    bPick+xShroud=0.2 b3+xGlutton=0.2 s3+xSix=0.2 b4+xAshMother=0.2 b2+xSun=0.2 c1+xEel=0.2 s5+xSleeper=0.2 c2+xSaint=0.2 c1+xHunter=0.2 s4+xMason=0.2
    cLamp+cFire=0.2 b4+xKnight=-0.2 l5+xHands=-0.2 s5+xDancer=-0.2 xDancer+xSweeper=-0.2 s6+xPainter=-0.2 xDancer+xSleeper=-0.2 xSix+xSaint=-0.2 sCairn+xEel=-0.2 cFire+xDealer=-0.2
    xSun+xDancer=-0.2 xBath+xTailor=-0.2 xFell+xRoped=-0.2 l5+xSurveyor=-0.2 xEel+xRoped=-0.2 c4+xGrinder=-0.2 xStranger+xEel=-0.2 l4+xSleeper=-0.2 b3+xSix=-0.2 xCollector+xTamer=-0.2
    lRam+sCairn=-0.2 xStranger+xShroud=-0.2 xPilgrim+xTamer=-0.2 c2+sMail=-0.2 c2+xPilgrim=-0.2 b4+xSun=-0.2 xBearer+xDancer=-0.2 l5+s4=-0.2 s4+xDancer=-0.2 lRam+xAshMother=-0.2
    xBearer+xRoped=-0.2 cFire+xHoard=-0.2 cFire+xRoped=-0.2 b1+c3=-0.2 lRam+xRoped=-0.2 xBearer+xEel=-0.2 b4+xSix=-0.2 xHands+xCollector=-0.2 bCold+lRam=-0.2 l5+xInk=-0.2
    c2+l3=-0.2 b3+b4=-0.2 xHunter+xDrummer=-0.2 cLamp+xRoped=-0.2 cFire+sCairn=-0.2 b4+xDrake=-0.2 c3+lToad=-0.2 b2+xAshMother=-0.2 bPick+xFell=-0.2 sCairn+xSurveyor=-0.2
    cFire+xAshMother=-0.2 cLamp+lToad=-0.2 c1+bCold=-0.2 l4+xFell=-0.2 s3+cLamp=-0.2 sCairn+xFell=-0.2 s6+xSaint=-0.2 xSix+xAsOne=-0.2 l5+xBearer=-0.3 lRam+xGlutton=-0.3
    c2+lRam=-0.3 c3+xTamer=-0.3 l2+xSaint=-0.3 xHands+xRoped=-0.3 cLamp+sCairn=-0.3 b1+xSun=-0.3 l2+l4=-0.3 s4+lRam=-0.3 xShroud+xRoped=-0.3 cLamp+lRam=-0.3
    xCollector+xRoped=-0.3 l5+xStranger=-0.3 lRam+xSaint=-0.3 cLamp+xMason=-0.3 xSable+xSix=-0.3 sMail+xGlutton=-0.3 s5+xRoped=-0.3 lRam+xMason=-0.3 xRoped+xSurveyor=-0.3 b3+s6=-0.3
    xSaint+xGlutton=-0.4`;
  const cost = {}, worth = {}, pair = {};
  // what a deck loses when seven of its cards cost more or less than `all` mana on average: points for each mana off, squared
  const curve = { all: 22, off: 0.0112 };
  for (const m of COST.matchAll(/(\w+)=(\d+),(-?[\d.]+)/g)) { cost[m[1]] = +m[2]; worth[m[1]] = +m[3]; }
  for (const m of PAIR.matchAll(/(\w+)\+(\w+)=(-?[\d.]+)/g)) { (pair[m[1]] = pair[m[1]] || {})[m[2]] = +m[3]; (pair[m[2]] = pair[m[2]] || {})[m[1]] = +m[3]; }
  return { cost, worth, pair, curve };
})();
