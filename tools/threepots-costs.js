'use strict';
// Base values and pairs from 32,540 lab games. Selected mana costs retested with 1–7 mana and no turn limit.
// The next full threepots-lab.js price run regenerates this table.
// Change a card's rule, then run the lab again. How it works is at the top of tools/threepots-lab.js.
const TPCosts = (() => {
  // card=mana,worth: what it costs, and what it is worth by itself at that price, in points (one point is one more on a blank card's number;
  // 0 is a blank that does nothing for you)
  const COST = `
    b1=1,-0.7 c1=1,0.0 l2=1,0.6 l3=1,-0.4 cLamp=1,-0.1 lToad=1,0.0 sCairn=1,-0.6 lSwarm=1,0.3 xFigure=1,0.1 xPilot=1,-0.2
    xRocket=1,-0.1 xPost=1,0.1 xLodger=1,0.1 xSawyers=1,-0.2 xNetter=1,-0.0 xBarber=1,0.0 b2=2,0.4 c2=2,-0.2 s3=2,0.8 bCold=2,0.9
    xGrinder=2,1.5 xInk=2,1.0 xPainter=2,1.1 xDancer=2,1.0 xRoped=2,1.3 xTamer=2,1.2 xDrummer=2,1.3 xOutrider=2,0.8 xClimber=2,1.4 xBath=2,1.2
    xSignal=2,1.1 xHarbour=2,0.8 xOcto=2,0.8 xShadow=2,0.9 xModel=2,0.7 xOx=2,1.5 xSack=2,1.1 xKeg=2,1.2 xPlanter=2,1.4 xRing=2,0.7
    xQuiet=2,1.1 xCook=2,0.8 xBell=2,1.1 xQuick=2,1.5 xAllIn=2,1.2 l4=3,1.2 lRam=3,1.3 cOwl=3,1.4 xSweeper=3,1.5 xSwim=3,1.6
    xSteve=3,1.7 xHunter=2,1.6 xWhaler=3,1.7 sShell=3,1.7 xFell=3,1.7 xWeather=3,1.9 xPorter=3,1.9 xStilt=3,1.9 xSun=3,1.9 c3=3,2.0
    xWright=3,2.0 xSurveyor=3,1.9 b3=3,2.2 xCollector=3,2.0 xHands=3,2.0 cFire=3,1.9 xSkiff=3,2.1 xKeeper=3,2.1 bCrawl=3,2.0 xDealer=3,2.0
    xHeron=3,2.2 xAshMother=4,2.3 bPick=4,1.8 l5=4,1.3 xRoof=4,2.3 xGull=3,2.0 xMason=4,1.9 xKite=4,2.2 s4=4,2.2 xPilgrim=4,2.3
    sMail=4,2.1 xSable=5,2.3 xDiver=4,2.3 xShroud=4,2.3 xTicket=5,2.2 xBand=4,2.4 xSleeper=4,2.4 xRival=4,2.5 xChain=4,2.5 xLamp=4,2.2
    xChief=4,2.3 xEel=4,2.5 xMagistrate=4,2.7 xCaptain=4,2.2 xGlass=5,2.3 xReaper=5,2.5 xNobody=5,2.5 b4=4,2.6 c4=5,2.6 xTailor=5,2.6
    xDrake=4,2.6 xLancer=5,2.6 xBead=4,2.2 xWash=6,2.9 s5=6,2.3 xRod=6,2.3 xSaint=6,2.0 xClerk=6,2.4 xBearer=6,2.5 xStranger=6,2.5
    xHost=6,2.6 xHaru=6,2.8 xTwo=6,2.2 s6=7,1.8 xSix=7,2.9 xAsOne=7,3.4 xGlutton=7,1.9 xHoard=7,4.0 xKnight=7,2.2 xJuggler=7,2.8
    xEight=7,3.9 xAdmirals=7,4.0 xAnchor=7,3.4`;
  // card+card=points: what two cards are worth together, beyond what each is worth by itself. Less than nothing: they get in each other's way
  const PAIR = `
    xSaint+xRoped=0.60 xGlutton+xRoped=0.55 l2+lRam=0.35 lRam+xDancer=0.35 sCairn+xMason=0.25 l5+xDancer=0.25 xDealer+xSaint=0.25 xDancer+xEel=0.25 lToad+lRam=0.20 bCold+xInk=0.20
    xDealer+xGlutton=0.20 sCairn+xHoard=0.15 sCairn+sMail=0.15 xHunter+xDancer=0.15 s4+sCairn=0.15 xDancer+xAllIn=0.15 xFell+xTamer=0.15 l4+xTamer=0.15 cFire+xSaint=0.15 xMason+xTwo=0.15
    bCold+xShroud=0.15 sCairn+xHands=0.15 s6+sCairn=0.15 lToad+xDancer=0.15 l4+lRam=0.15 xStranger+xGlutton=0.15 xSun+xHands=0.15 s5+sCairn=0.15 c1+l2=0.15 l5+xTamer=0.15
    sCairn+xBearer=0.15 b2+bCold=0.15 xSix+xSleeper=0.15 c4+xSurveyor=0.15 l5+xPilgrim=0.15 lRam+xFell=0.15 l5+lRam=0.15 b1+bCold=0.15 c3+xSurveyor=0.15 c3+l4=0.15
    s6+xSleeper=0.15 sCairn+xStranger=0.15 l2+xSix=0.15 l4+xDancer=0.15 l3+lRam=0.15 xSurveyor+xTamer=0.15 cLamp+xSaint=0.15 bCold+bPick=0.15 cLamp+xDealer=0.15 c2+lRam=-0.15
    xRoped+xSurveyor=-0.15 xHands+xRoped=-0.15 l2+l4=-0.15 cLamp+sCairn=-0.15 b1+xSun=-0.15 l5+xBearer=-0.15 xSable+xSix=-0.15 cLamp+xMason=-0.15 l2+xSaint=-0.15 sMail+xGlutton=-0.15
    b3+s6=-0.15 lRam+xGlutton=-0.15 lRam+xMason=-0.15 s4+lRam=-0.15 l5+xStranger=-0.15 cLamp+lRam=-0.15 lRam+xSaint=-0.15 xCollector+xRoped=-0.15 xShroud+xRoped=-0.15 s5+xRoped=-0.15
    c3+xTamer=-0.15 xSaint+xGlutton=-0.20`;
  const cost = {}, worth = {}, pair = {};
  // what a deck loses when its twelve cards cost more or less than `all` mana in all: points for each mana off, squared
  const curve = { all: 38, off: 0.0055 };
  for (const m of COST.matchAll(/(\w+)=(\d+),(-?[\d.]+)/g)) { cost[m[1]] = +m[2]; worth[m[1]] = +m[3]; }
  for (const m of PAIR.matchAll(/(\w+)\+(\w+)=(-?[\d.]+)/g)) { (pair[m[1]] = pair[m[1]] || {})[m[2]] = +m[3]; (pair[m[2]] = pair[m[2]] || {})[m[1]] = +m[3]; }
  return { cost, worth, pair, curve };
})();
