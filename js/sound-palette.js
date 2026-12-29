'use strict';
// The original sound always plays. These recordings add just the short contact,
// motion or material sound underneath it. Each event has one explicit assignment.
// Fields: texture, rotating clips, linear gain, rate, maximum seconds, event IDs.
const SOUND_PALETTE = [
  // Body movement and travel
  ['foot', 'step1/step2/step3/step4', 0.145, 1.13, 0.16,
    `step mapGo msStep awStep esStep rbStep glStep bwStep sgStep vgStep rvStep rv3Walk ikStep sixStep cqStep
     cqBoot shrStep saiStep saiTread saiTreadBig nobStep drRoad nmRoad nmRoad2 rdRoad sqStep sqHeel mlStep
     hoFoot ntStep syStep krStep wickStep bzStep bzTread toadStep toadTread stwStep hmfStep cdrStep swpStep
     rmpStep rmpBoots edgStep cblStep dvrStep twsStep mrpStep brnStep cptStep hrnStep twnStep ptrStep lndClog
     lndBoot lndBoots blbFoot blbHeel ckkStep brbHeel nckStep nckFeet bthClog bndShoe lwkFeet tkmHeel pltStep
     hstToe hs2Boot tlrHeels ouStep mjStep pgStep tmStep apStep egtStep kfrFoot nmdBoot gooFoot tnsStep
     hobStep whlFeet admFeet ffrBoots ldgSteps hrStep hrFoot dlStep cwStood sisStep sisStair`],
  ['pad', 'step3/step1', 0.1, 1.37, 0.115,
    `sg2Print ffPad ewStep ikPad cqScuff hoPad wickKnee glwStep slpPad oflKnee mrpStalk bndKnee amStep amPads
     wlrPad lcnCreep shcFoot shcKnead pstPaw shpPads dnPad`],
  ['run', 'step4/step2/step1', 0.12, 1.27, 0.12,
    `rjScrabble mcSkitter rfScuttle rv3Run saSkip chSkip cqRun nbRun lrShuffle qsSkitter qsScrab cnrSkip
     cwdRun bdcRun lmtRun mrpRun lcbSkit bndRun bndLegs oilRun pl2Climb lcRun shcScrab pstRat pufRun dlSkip`],
  ['hoof', 'horse/knock', 0.21, 1.08, 0.18,
    `hoof sgStamp sgStamp2 sg2Herd ajStamp rvStamp ikStamp ikHerdUp ikHooves ikHoofS ikHoof qxStamp stwStamp
     strRound tthStamp ouHoof ouHoofHard ouHoofFar bndClop pltStamp ouAway ouCome pstStamp gblHoof ldgHoof`],
  ['land', 'drop/body', 0.205, 1.18, 0.245,
    `sbPlant hfLand awPlant glSit lnStomp vgPlant huLand rvLand rv3Plant ikSit sixLand sixSit sixStomp
     cqPlant cqSit cqLand cqStompW cqPlantW saiLand asoLand nobLand tksSit wcStand hnSettle hoLand ntSit
     syStomp sySit krSit flkLand bzLand stwPlant strLand strStomp cnrStomp glwLand swpLand rmpLand emfLand
     rgwStampS slpStomp thdLand mrpSit ouStomp jgTumble jgStomp blbTrip nckStampS nckTumble salFlump stvStomp
     pltPlant pl2Stand hbmStand tlrPlant mjSit tmSit tnPlant lcLand egtTumble shcLand shpStomp admSit ldgLand
     dlSit dlhStand rmTrip cwPlantS cwFallIn sisLand`],
  ['fall', 'drop/body', 0.225, 0.94, 0.35,
    `down wishFall hfFall lmFall lmDrop cbDie rbFell dcKneel rfFallS sgDrop vgVaultFall vgFall huStoop huDrop
     rvFall nobTumble rv3Drop sixDrop cqFall chBury shrFall saiDrop saiFallS asoDown nobDies drDown tbFall pgFall
     nwDrop skFall rdDown nlkFall wcTopple rlyDrop rwFall ntFlop syFall krFall toadDrop toadFalling stwDown
     hmfKneel hmfDropped cnrFall cwdDrop lmtStoop rmpFallen rmpFalling gltFall rtgDrop hndFall emfFall
     flnDrop pulDown jgDropS clFall cuFall cuDropS gulFall hrnFall ckkDown nckFall ebtDrop sgmFall swmFall
     pl2Fall hstFall hs2Fall hbmFall hbmDown tlrFall dkFall adFall rktFall egtFlop spwDrop shpStoop shpFlop
     gblFall casFlop hobSag admDrop kprDrop ffrDrop ffrBowFall mdlSetDown ldgFall r4Fall allyDown`],
  ['slide', 'skid', 0.165, 1.17, 0.29,
    `skate dPush dStop brSkid shScrape sgScrape ajSkid cbScrape awScrape esSkid glSkid dcRub trScrape
     fbScrape fbSkid rv3Slide ikSkid cqScrape cqSkid cqPlough cqSlideS cqDragS cqPloughS saiSlide nobSkid
     tbSlide tbPlow lcSlide rdSkid wcSlide rwSkateS ogScrape tkScrape sySlip qsStop toadWipe dmsSlide dmsWipe
     dmsRub cnrSlide cdrScrape cdrSkid rmpSlide dvrScrape hndScour snfSlide ouSkid jgScrape jgSkid clDragS
     clSkid hvSlip brnPlough ptrSlide lndSlide blbSlide bthScour bthSlide ebtScrape salSkid oilSlide hbmSkid
     tlrSlide ouScrape amSkid ceSlide tnScrape egtSlide wlrSlide frcSlide spwSlide gooSkid shpSlide hobRub
     admSkid ldgRub ldgSlide r4Slide hrStop hrScrape hrSkid dlhSlide a5Skim a5Wipe cwDragS sisSkid dnSkate`],
  ['cloth', 'cape', 0.125, 1.25, 0.235,
    `dcSilk rv3Hair ikCloth sixHat sixCloth cqCloth chSilk cqUnfold shrFan saiSilk nobCloth nobBand
     nlkStretch neShed ntWrap wickCoat stwSeam dmsCloth strCloth swpBrush wndCloth twsFelt ouCloth jgStretch
     clFeatherS fltFan figSail hrnFold twnCloth nckWrap ebtBrolly oilSpan lwkNet pl2Sails hstPillow hs2Fold
     tlrOpen tlrApart tlrSkirt tlrAway tlrFoldW tlrFoldD tlrAdrift tlrCoat apWrap ceWrap octCloth spwHat
     kfrFold nmdPrick jstOpen pstBag shpCloth gblMitt lmoCover lmoCloth whlBoomGo whlSailHit admSail
     admFlagUp admFlagDn admHatSpin ffrHat ffrOpen mdlWool mdlCloth ldgRobe ldgSilkS hrCloth hrShed dlCloth
     sisCloth dnVeil`],
  ['tug', 'leather', 0.145, 1.23, 0.26,
    `pcRip mgNetPull mgKnot msCoil awHookSnag rbUnspool dcWire ktCoil rfGrab huSnatch rv2Hold sixLeather
     cqRope cqPull chLet chTaut chHaul chUnwind chCinch cqSnag cqGrabbed nnReachS shrPull nobPull nobGrip
     nobYank nobGrab nmPull nbString tbBoing pgPull alNeckS rwNeck sqYank ogGrab ntTaut ntBurst ntYank
     flkGrip wickHitch wickTug qsCaught whHold stwBoing hmfStrap strNeck strTug cwdTight bdcPull rmpKnot
     rmpTight rtgGrab cgnTight hndTight hndSqueeze twsPull twsTie pulHeld ouLower clGrab clLetGo wsPull
     hvTight hvPull hvHold gulGrab lndGrab nckHang nckYank bthRope bndPull oilTug tkmYank sgmRope sgmTie
     swmBoing hstCinch hs2Grab hbmTaut tlrTape tlrGot tlrTaut tlrMeet ouPull ouLoop ouTight mjTaut pgGrab
     tmTaut apTaut apPull hkPull blkPull octTug pstBoing gblPull whlCinch whlKnot whlLine whlSnare admRope
     mdlSqueeze mdlThread ldgCrook ldgBelt ldgPull ldgTie dlhLean cwBraidS wdPull sisCoil dyHoop dyTug boPull`],
  ['gear', 'buckle/fit', 0.17, 1.13, 0.19,
    `equip fighter cbHook sixHolster sixPocket nobPullBar lsJoin0 lsJoin1 lsJoin2 bzSetSoft hmfVisor hmfWear
     tthTake hndHook clBuckle clPackHit clRummage clBand cuJoin tlrJoin pgShoulder tmHook stlGot admMedals
     ffrSalute`],
  // Air and weapons
  ['dart', 'flick', 0.122, 1.26, 0.13,
    `windA mgFlick ssWhirr lmDart lmClip esToss esThrow esTurnSlow rbWhirr rbThrow glFlick glToss glTurn
     dcThrow fbSpin fbHurlGo rfThrow rvWaveFly rvFlick rvJump rv2Pass rv2Throw rv3Pass ocTip sixSpin sixWhine
     sixFlick cqReel cqWhir cqThrowW nnThrow nnLoose shrFly saiTurn saiLoose nobFlickS nobTwirl nobLoose
     drSling tbTip bkFlip pgLoose dpFling ovSpin ovShotS ovUpS kpSling lsLoose sqSpin mlThrow ogToss ogWhirr
     vlShoot hnBoltWing hoTurn ntFling krFlyOff flkSpin qsFlick bzToss hmfReach hmfReel hmfRollUp hmfLoose
     hmfBlown cnrShoot cdrThrow cdrSpin bdcLoose swpFling swpToss rmpThrow tthFlip svyReel hndFling hndUpS
     emfToss twsThrow thdTwirl thdJump mrpThrow ouBlown jgFlick jgLob jgZip jgWhirr jgThrow jgTip jgSpin
     juThrow juTurnS cuUpS hvLoose brbSpin bndSpin oilFlick stvToss hstPoint hbmPoint hbmTurn hbmSpin tlrThr
     tlrPin tlrZip ouThrow ouSpin ouToss mjThrow fnWhir dkTurn apFling ceWhine hkFlick lcSpin blkPoint
     blkLoose blkSpin lnTip trToss rktSpin swfPoint lcnTurn stlToss stlSpin nmdZip gooDart tnsWhirr whlFling
     whlReel admFlick admSpin mdlWhirr ldgFlick hrFlick hrDart dlFling dlFlick dlLob dlToss cwSpin sisSpin
     dyFly dyTip`],
  ['air', 'flap/cape', 0.125, 1.25, 0.26,
    `hop rtRise sbLeap sbHeave shHeave ffLeap ajLeapUp ajArch ajWobble esHeave dcLeap ktFlap ewFlap fbHeave
     bwHeave vgRiseBeat vgThrowOpen tkHeave rv3Gone saLift ikLeap ikWing ikRise sixFlap sixLift sixRise
     cqHeave cqWobble cqRide cqRise cqBargeS cqHandBack nnDiveS shrLet shrGone shrLeap shrComing shrOpenW
     shrOut saiLift saiLeap saiCome saiRise asoNear asoRise nobRise nobLift nobFlap ntRise0 ntRise1 ntRise2
     ntHeave0 ntHeave1 ntHeave2 rdUp dpGone nlkLift tksLift alUp rlyUp0 rlyUp1 rwRise lsBack neUp fgUp sqHop
     qxHeave mlHop nmWing nmWing2 ntHeave syLift syHop flkWings flkGape wickRise bzShift bzHeave bzHeave2
     bzGoUp bzRise toadHop toadLeap hmfRise dmsLift cnrRise glwHeave cwdLift cwdHeave bdcRise hndLift hndRise
     hndWake flnLift snfOff snfArm slpRise oflUp pulUp mrpLeap mrpRise jgHop juUp cuOpen cuFloatS fltOut
     gaRise gaGo brnHeave ryaFlap gulFlap figGo hrnUp ptrHop lndFlap blbHop blbWobble ckkUp ckkLug brbFlap
     bndHop sgmFlap sgmGo stvHeft swmRise pltIn pltOut pl2Heave pl2Rise pl2Come pl2Arrive pl2Apart hbmRise
     mjHeave pgLift amRise amLeap apFlap apOut ceOut tnHeft hkHeave hkRise lcHop lcLeap lcHeave blkWing
     blkRise octRise swfLeap brdFlap spwWobble kfrFlap stlHeave gooFlap shcLeap pstFlap shpHop shpWings
     pufFlap lmoOut whlHeft whlRise admHeft kprLead kprLift kprOutS ffrHeft ffrRise mdlHeft ldgHop ldgLeap
     r4Flap hrOut hrHomeS hrThru hrRise dlhUp rmFlap cwLift wdOut wdOpen fhWing sisHop sisGo sisLeap
     sisComing sisFlap sisOut`],
  ['dash', 'sweep/slash', 0.185, 1.33, 0.32,
    `windC whoosh dash hdDive hpSwing rtRush gWhoosh dDive hhSwing lmWhirl mcRush ajWhirl ajDiveYelp ajHaste
     ajDevilWind cbWhoosh awSwish esSwing esSwingBig rbSwoosh dcWhirl dcDive ktWhoosh fbWhoosh rfSwish
     lnWhoosh bwSwish sgSwish sgLampSwing sgRush vgSwish epWhirl rvSwish rvWaveBig rvDash ocSwing ikSwish
     ikSwing ikDive sixRush cqSwing chWhirl cqSwishW shrRush nobSwing nobAway nmSwing tbWhirl ntWhirl
     hfSwish0 hfSwish1 rwRush rwWhirl n4Rush fgRush sqWhoosh qxSwing ogSwoosh ogWhiff wbSwing hnWhoosh
     hoSweep ntSwing ntEelGo flkRush flkSwipe flkWhiff wickWhirl wickSweep bzDive bzThrough stwSwing stwWhirl
     stwWhup hmfSwing dmsSwing strSwing cdrWhoosh cwdWhirl swpSweep swpSwish rmpWhirl rmpSwish gltSwing
     edgSwish thdWhoosh mrpSwish ouRush ouSwing jgFwoom jgSwish juSwing clSwing cuDash cptWhirl ptrWhoosh
     blbWhirl brbDash bthWhirl ebtRush ebtSwing hbmWhirl hbmWoosh tlrDash mjSwish pgSweep tmSwish tmWhirl
     dkWhoosh dkThrough amDash ceSweep ceTailGo tnSwing hkSwing lcSwing blkDive bmSwing rktWhoosh brdSwoop frcSwing
     kfrRush nmdWhirl jstWhoosh pstSwish gblSwing pufSwish lmoSwoop tnsSwish casSwing hobSwing whlWhirl
     kprSwing ffrSwing hrSwing hrDash hrRush cwWhoosh sisDive dySwing`],
  ['wind', 'wind', 0.145, 1.47, 0.52,
    `sbWall wispBig gust rtSwell mgTornado gWind huGale cbWhistle dcGust dcTurnWind dcWhistle dcWaltzWind
     dcSkyOpen ktGust epHang dwGust rv3Far rv3Sky rv3Wind ocGust sixWind chWind cqGlideS cqWhistleW shrSky
     shrLongS saiWhoom saiGust knAir bkOut_wind bkHit_wind ntSky dpWhistle tksWind ovWind nmGust hoGlide
     ntWhistle wickWall bzSwell toadSwell strWhistle rmpWind edgWind rgwLong twsBig mreSky jgWhistle clWhoom
     cuGust ofrGlide bndLong bndBig lwkAir swmWhistle hstGlide hs2Wall hs2Glide hbmLong tlrWhoom tlrSkyU
     ouWhist tmWhistle dkGustHit amCloud hkWhistle lcWhistle blkGlide lnSwell kfrWind kfrWhis pstGale pstGust
     kprGale ffrWeather ffrGust mdlWind r4Wind dnWind dySwell`],
  ['swipe', 'slice/slash', 0.223, 1.24, 0.235,
    `windB wipe lvCut esBat esCutWide rbBat dcCut ewRake rfHack tkSlash ocSplit ikCutOff ikClaws sixBlade
     sixSlash cqCut cqChop cqSplit cqShearS cqShearO cqChopS cqRipS shrCut saiCutS nobBat nobCut nobGolf
     lcCut n4Slice dpBat wbCut nmTalon hoRake otSplit bzHack hmfBlade hmfCut bdcCast cblCut svySplit rgwCut
     splCutS oflCut mrpCut jgCut figSplit cptCut brbWhisk brbSlice stvSplit hbmChop hbmRake tlrChop tlrSlice
     tlrNick tlrSplit ouSabre ouSabre2 ouSlice pgChop dkHack ceWhisk tnChop hkSplit lcScore blkRake brdCut
     frcChop whlCut admCross1 ffrBat hrSplit hrCutS hrRipS lastCut fhTalon fhBlade sisCut dnCleave boCut`],
  ['pierce', 'stab/pierce', 0.225, 1.15, 0.225,
    `cxHitDuelist lance quick msStab rbStick rbStab dcNeedleSfx rfStab rvThrust cqSplitS mdStab ntStab bzPick
     toadStick swpPoke cblStab cgnPick hndStab splStick ouLance gulStick lwkGaff tlrStab tlrPins ouStick
     mjPoke pgStick casPoke whlStick admThrust ffrStab cwStick cwThrustHit cwHookHit cwPointHit cwSpokeHit`],
  ['whip', 'whip', 0.19, 1.18, 0.31,
    `lmUncoil huLash cqLash cqUncoilS nlkWhip nlkWhipUp lsLine syWhip toadLash cwdWhip lmtWhip gltLash
     hbmWhip tmLashHit blkLash stlWhip gblWhip r4Whip dlWhip a5Whip`],
  ['bow', 'bow', 0.188, 1.19, 0.25,
    `cxDrawBow twang rv2Bow cqTwang nobBowUp ntLaunch stwSpring cwdSpring bdcTwang jgTwang clTwang ptrPluck
     ptrSpring bndPluckS lwkTwang tlrTwang swfTwang spwTwang kfrTwang nmdTwang jstTwang ffrSpring`],
  ['draw', 'draw', 0.158, 1.2, 0.29,
    `draw overdraw esDraw vgKeepDraw rv2Sheath sixDraw sixSheath cqDraw cqDrawW shrDrawS saiDraw nobLcDraw
     wbDraw bzDraw dmsDraw glwDraw bdcDraw gltDraw mrpDraw cptSteel hs2Steel tmDraw dkDraw amDraw adDraw
     lcDraw lcDrawS kgDraw`],
  ['arrow', 'shot', 0.21, 1.25, 0.27,
    `cxHitArcher pcHit sixShot sixShotBig hkVolley`],
  // Contact
  ['tap', 'knock/knick', 0.115, 1.32, 0.115,
    `rjKnock lmBonk esTap lnBonk huKnock rv2Bonk ikTap sixBonk sixCork cqTapS cqKnock shrFinger asoTouch
     nobTok nobTouch nobBop knTok0 knTok1 knTok2 nyTouch anTok kpKnuckle mlKnock ntPat krKnock krTap bzPat
     toadBonk stwPat hmfKnock dmsKnock bdcKnock swpBonk rmpPegIn edgTap splBumpS thdTap ouPat ouKnock jgBonk
     jgPat clBonk clCork figPeg hrnTouch ptrBonk lndPegS blbTk blbPat ckkPat brbPat bthBonk bndTap ebtTap
     tkmTap stvPat mjObjS mjRapS apKnock lcCork octCork egtKnock frcTap spwTap nmdCorks nmdPlonk shcPat
     pstRap pstBonk pufCork lmoPat casBonk casTok casPat admTonk admPlonk admKnock admCork kprDonk kprPat
     ffrThock ffrKnock ffrPat ffrTouch mdlTack mdlKnock ldgTok hrTapW hrKnock loPat rmPeg gtKnock cwKnock
     wdTouch sisBonk sisPat`],
  ['skin', 'drumskin/punch', 0.172, 1.26, 0.175,
    `glSwat dcClapSfx dcSlapSfx bwClap rv2Clap ikSlap sixSlap cqSlapS cqSlapD cqPalmS nobFlat nobClap nobBookClap
     nlkSmack alClapS ogSwat hoClap sySlap flkSlap qsFlat bdcSlap rmpSlap gltSlap hndPalm hndClapS snfSlap
     slpSlap jgClapOne jgClaps fltSlap ptrBelly brbSlap nckSlap nckFlat ebtSmack salClap swmSmack hs2Palm
     hs2Clap hbmSlap apSlap ceSlap trClap octSlap egtSlap swfSlap wlrSlap stlSlap shpClap pufSlap lmoClap
     whlSlap admBelly kprSlap dlSlap a5Clap`],
  ['hit', 'punch/chop', 0.25, 1.15, 0.2,
    `hitClean lvHit sgRam ajDevilHit ajWheelHit cbKick awKick awHit esHit esShin glHit glHitBurn sgHand
     sgHandBig sgStrike ikKick sixButt cqBat nobKick knHit0 knHit1 knHit2 mdHit pgHit sqRam sqKick qxJab
     stwKick stwJab hmfKick dmsKick dmsShin strKick cnrHit swpWhack ctrHit slpPow oflHit twsHit ouButt jgKick
     jgRung jgKickHit brnBash ptrPunch ptrKick lndThwack ckkWham brbKick nckClout nckKickS bndKick pltWhack
     pltKick hstRam hs2Glove hs2Fists hbmThwack ouBody mjHitS pgStrikeB apJab rmShoveS blkHit lcnBump frcRung
     gooWhack jstRam pstBump shpJab pufBump tnsKick whlButt admGlove kprKickS ffrBump ldgKick r4Hit hrBat
     dlRibHit dlhHit contact cwLastHit fhKick fhClub weakHit`],
  ['weight', 'body/drop', 0.235, 0.97, 0.29,
    `thud gmThud sbPound lvSlam shThud shSlam rjCrunch rjThud ffThud mcCrunch ajSlam dcThunk dcSlam trThud
     ewSlam fbSlam vgGreatLand vgCrush epBigHit rvHeavy rv3Slam saSlam ikHeavy sixThud cqHeavy cqDriveS
     cqLastS cqThunkS shrHuge asoSlam nmThud wcSlam anThud sqSlam qxSlam qxDrive ogSlam ogSlamBig ogThunk
     ogThud tkKickUp ntThump syThud krSlam wickSlam qsThud toadCrunch toadSlam stwThud dmsSlam dmsThunk
     cnrSlam glwSlam glwThud cwdSlam swpThud swpWhoomp gltThud gltSlam edgHeavy dvrSlam slpThud ouKickUp
     jgFwump jgBoom jgThunk jgPopOut clThud clThump sfkWhump ryaSlam twnSlam ptrThud stvSlam hstWhump hs2Thud
     hs2Slam hbmThump mjGavelS pgSlam dkSlam adCrunch apSlam ceThud hkThunk lcWhump lcThunk blkSlam blkCrush
     wlrThud admCrunch kprSlam mdlThunk ldgSlam hrPush hrAllIn hrLastS cwSlam dyFull`],
  ['break', 'break/chop', 0.225, 1.24, 0.33,
    `crack hbShatter mgWardBreak hhSmash sg2Shatter mcCrack mcSmash ajCrumble cbCrack cbBreak esShatter
     esCrumble esCrack rbCrack ktCrack trCrack vgShatter vgCrack rvCrack sixCrack sixShatter cqCrack
     cqSplitAll cqCrackS nnBreak shrBreak nobCrumble nobBandBreak n4Break rwShatter rwCrackS lsBreak fgCrack
     fgShatter qxCrack nmCrack syCrack krBreak wickCrack toadShatter strBreak cdrBreak lmtBreak rtgCrack
     skfCrack hndCrack mreShatter clCrackS lcbSmash ryaCrack figCrack twnCrack lndCrack bthCrack sgmCrack
     swmBreak pltBreak hstCrack tlrCrackS mjCrackS tmCrack ceCrackS blkShatter rktCrack kfrCrack stlSmash
     gblSmashS gblSmash gblCrack casCrack mdlCrack hrSmash a5Wreck dnCrack dnShatter`],
  ['crash', 'impact', 0.31, 1.19, 0.42,
    `cxHitHero esDoorKick rbBoom rfCrash bwCrash ikBoom sixSunFall cqCrash shrQuake saiQuake nobQuake
     nobCrash tksCrash ovCrash fgCrash mlCrash hnCrash syCrash hmfCrash dmsThrough cnrCrash ancCrash rtgBoom
     mrpQuake jgCrash figCrash ptrCrash ebtCrash salQuake stvBoom pl2Crash hbmBoom ouBoom mjBoom fnCrash
     gblCrash ffrCrash hrCrash dlhCrash sisCrash`],
  ['snap', 'snap/knick', 0.158, 1.28, 0.135,
    `sbSnap lvBust rjCrackle rjSnap sg2Snap ffSnap ajSnap cbPop rbCrackle dcSnap ktSnap ewSnap rfSnap sgSnap
     epSnap dwSnapS huCrackle rvSnap sixDry saiPop nobSnap nmSnap nbSnap ntSnap mlPop ogNail vlPop krPop
     bzSnap stwSnap hmfSnap glwSnap lmtSnap rmpSnap rtgSnap dvrPop twsSnap jgPop jgSnap jgPong jgBoing clPopS
     sfkSnap lcbSnap gulPop bthPop bndSnapS ebtPop oilPop lwkSnap swmSnap hstSnap hstPop hbmSnap tlrSnap
     pgCrackle tmSnap amSnap apSnapL apSnapB ceSnap blkSnap octPop swfPop brdSnap stlPop stlSnap jstBoing
     pstSnap gblPop tnsBoing casPop ffrPop ffrBoing ffrSnap r4Pop dlSpringS payPop0 payPop1 payPop2 payPop3
     a5Snap`],
  // Hard materials
  ['iron', 'metal/link', 0.165, 1.18, 0.24,
    `salvage shRattle shRoll mcRattle ajRoll ajShake cbRoll cbShake glRoll sgChain vgChainWhir vgWheel
     rv2Cage rv3Chain rv3Arm saChain sixShells cqRattle cqRattleBig cqRound cqLinkS cqTakenS cqGiven cqTines
     cqCaught cqLinkW shrRattle saiRoll nobBarIn bkRattle wcShake sqRoll mlJam ntRattle syRoll syClatter
     krRattle krRoll flkRoll otClatter stwChain strRoll strShake glwShake cwdRattle bdcRattle bdcRoll
     edgChain cblRattle cgnBoth cgnTrip hndChains splCanS jgRoll clRattle cuLink brnRattle figArm figChain
     cptRoll ptrRattle ptrShake blbRattle ckkPan nckRattle bthCrank stvRoll hstShake hs2Chain hbmRoll mjChain
     pgRattle tmLinks amShake tnRoll hkBristle blkRoll lnWheel rktRattle egtTin lcnRail spwRatchet gooShake
     pstLink tnsClatter tnsCrank admHoop admRoll kprRatch kprChain ffrRoll dlRattle a5Wheel a5Crank a5Kettle
     cwShakeS hmClatter fhChain sisWheel`],
  ['clang', 'clang/block2', 0.232, 1.24, 0.34,
    `guardFull sbPlates esAnvilHit esRivetHit esClamp esPlate esBladeHit esClang esKickForge esBandHit
     glClamp bwClank rvParry cqSlotIron cqPlates cqBarHit cqClang chIron cqGong sqClang sqClank ogNailBig
     ntIron wickClang stwClang hmfGong cdrClang cwdClank edgIron tthClang cblParry snfBrass snfClang splClang
     mrpClank juCym hstPlates hs2Gong hbmClank mjClank tmIronHit tnClang hkGong lcClang rmClash blkClang
     octIron tnsClang admClang kprGong ldgShield cwClashS fhIron`],
  ['smallMetal', 'chink/buckle', 0.152, 1.36, 0.15,
    `csLock flCatch guardTap rjClack sgClack esShoeRing rbClink rfClack bwUndo vgLatch rv2Catch rv3Lock
     sixCoinFall sixJingle sixCatch cqSlot chCatch cqCatchS cqLock cqCatchF nnPinS shrClack shrCatch saiClink
     nobCatch nobClunk mlClack ogCatch hnFork wickCatch fpClack stwClack dmsLatch dmsSlot cnrClack swpCatch
     rmpClink skfCatch emfCatch ctrClonk jgCatch clChink lcbClack brnShells gulJing blbCloche nckLock ebtTin
     tkmClack sgmClack hstChink tmCatch apCatch hkCatch trCatch octClat brdCatch frcClack whlCatch admCatch
     kprLatch ffrClack ldgPins ldgPinS a5Clack dnClink boClink`],
  ['wood', 'clack/knock', 0.182, 0.97, 0.205,
    `esDoor dcShut dcBaton vgShut vgShutClick rv3Post sixWood cqDoor cqWood cqNut cqStaffS cqTimberS saiShutS
     saiLid nobShut drWood bkShut hfShut nlkBroom tksRound rwDoorS hnTree syWood syLogDown krBat krCart bzSet
     dmsSet dmsShut dmsFace dmsFlat dmsGotIn cdrBucket cwdShut bdcShut hndShut hndSlabUp hndSlabDn jgLid
     jgWood jgWheelHit ofrSet lcbShut figHull cptTop cptOar cptOarGo cptLid twnDoorUp ptrBox ptrLid blbTray
     brbShut bndWood bndFloor ebtHull tkmPlank stvCrate stvPier pltTimber pl2Plank hstWood hstCart hs2Lid
     hbmBoat hbmUpright tlrShut tlrDoor pgSetTip hkShut lnBarrel egtOars egtHull se5Plank jlyShut spwProp
     jstOar jstShut gblSet admShut admTrundle kprSlat ffrDoor ffrChairOpen ffrChairShut ffrShut mdlMast
     mdlTonk ldgDoor ldgBoard dlTable dlSquare rmLid fhWood`],
  ['creak', 'timber', 0.16, 1.21, 0.48,
    `hhCreak mcWrench glWrench glSqueak rfGroan rv3Creak cqCreak cqHinge cqGroan tbStrain lnCreak ntStrain
     dpGroan fgGroan mlCreak hoCreak syCreak syBend flkSqueak toadStrain stwCreak dmsCreak cnrGroan rmpCreak
     gltGroan ancCreak rtgCreak skfCreak hndCreak hndStrain mreGroan jgCreak clCreak hvCreak brnCreak
     figCreak cptCreak cptGroan ptrCreak lndSqueak ckkSqueak nckCreak bthCreak bthGroan bthSqueak bndCrick
     ebtCreak lwkCreak swmCreak pltCreak hbmCreakUp tlrCreak dkCreak blkCreak lnGroan se5Creak brdCreak
     spwGroan nmdCreak shpSqueak tnsGroan admCreak kprSqueak ldgCreak dlhCreak wdStrain`],
  ['stone', 'stone/gravel', 0.19, 1.17, 0.33,
    `rock shell mgEarthCharge mgStoneSet mgWardChip rjScoop rjPelt rjDig lmDust ajDig cbScoop cbSlagBounce
     esSlag rfRock cqScoop cqHeapS cqStoneHit cqPillar shrTower shrPillarS nobRock nmStone rwEarth fgUnder
     sqStone syRasp bzDig toadAshHit cnrRound swpScoop swpAshHit rmpRockHit bthStone bthScoop pltPit mjSlab
     mjPillar pgAshHit amDig amBuried amDugOut tnGrit hkDig spwRock shpScatter pufDig lmoSand admBall
     ffrScoop mdlRasp r4Tile a5Under fhStone`],
  ['drag', 'drag', 0.171, 1.22, 0.35,
    `gmGrind lvGrind shGrind ssSaw mcGrind cbGrind tkSqueal rv2Grind rv3Drag rv3Grind ikDrag cqStuck cqGrindS
     cqGrindW mdDrag sqGrind ntDrag syFile toadGrind stwDrag hmfDrag cnrGrind cwdDrag gltDrag hndDrag
     hndGrind snfGrind splGrind mrpDrag wsStuck brnGrind brbStrop brbSqueal nckDrag bndSaw bndDrag mjDrag
     mjGrind pgDragOff pgGrindS dkDrag ceDrag hkDrag rmGrind blkDrag spwSaw spwPlane gtHone`],
  ['glass', 'glass', 0.199, 1.33, 0.31,
    `cxHitHealer mgLatticeHit fbShard bwSharp vgGlass sixGlassSmall sixGlass sixGlassHit shrGlass lnGlass
     fgShard lmtGlass juGlass clGlass gulGlass hrnMirror ptrGem salGlass hs2Toast tlrGlass spwGlass kfrGlass
     shpLens mdlGlass a5Glass`],
  ['ceramic', 'pot', 0.21, 1.31, 0.38,
    `nePot sqBowl hnSplinter hmfBowl jgPlate ckkPlate admBowl kprCupS hrCup dlPotHit`],
  ['forge', 'hammer/anvil', 0.223, 1.13, 0.29,
    `temper forge anvil esAnvilSet hndHammer spwBang`],
  // Water, weather and fire
  ['drop', 'drip', 0.15, 1.2, 0.23,
    `msCroak mcGurgle rfGurgle ikDrip ikPlop sixGulp saiWax nobWet krGulp qsTaste whGulp bzGulp toadGulp
     toadOut glwGulp gltGulp gltPlop gltGurgle dvrBlub mrpSeed clSip clGulp cuRainS a4Wet wsPlop fltBlop
     fltCroak gulGulp ckkPlop ckkMwah brbWet oilGlug swmBub pgDrink adGulp apWet ceRainS hkGurgle lcSip
     lcGlug blkGulp octGulp rktSip wlrGurgle brdDrips jlyDrip jstDrip gblDrip pufWet kprSip mdlWet mdlPlop
     hrSip rmSlurp dnDrops dnDrink`],
  ['pour', 'pour', 0.166, 1.14, 0.48,
    `esFountain esPour glPour vgPour saDrain ikPour cqPour shrRain shrPourS nobOil nobFill nwFill sbDrain
     hnPour krSpill krWash flkRain bzPour hmfDouse dmsDouse cdrSpill bdcSpill gltFount tthSpill hndPour
     splPourS clPour ckkGush brbPump bthPour bthDrain oilHose oilPour pltDrain hbmPour tlrDrain hkPour
     hkTrickle frcHose pstPour gblFlow pufRum casRum kprPour ffrBoil hrPour dlSpill dlPour cnRain`],
  ['splash', 'water', 0.215, 1.36, 0.39,
    `splash awQuench esQuench ocSplash ikDip ikWashed ikSoak cqWaveS neSink fgSplash krWave bzSlop strWave
     swpDunk swpSlosh swpSplash edgWater hndSplash clSlosh a4Splash lndWringS ckkSlosh ckkSlop bthDip bthSwab
     bthPlunge bthWring swmStroke swmDip amWave apSplash lnWave se5Splash lcnSink jlyWide jlyGone frcPail
     frcSlosh frcFlood jstPlunge casSlosh ffrSplosh mdlSlosh ldgWave hrWaveS fhWater sisLap sisSplash
     dnSplash`],
  ['fire', 'fire', 0.186, 1.32, 0.43,
    `guardVoiceHero cxSwellFire ignite hpComet hfKindle ajCoals ajIgnite cbFlare cbHeat cbFlareUp awFlare
     awBurst esRoar esFlameHit esFlare esHeatUp glFlareUp glHeat ewFire fbLit sgRelight vgDrawFlame vgIgnite
     rvIgnite rv3Burst cqBurnH shrBurn asoBurn bkOut_fire bkHit_fire rwComet n4Hot fgEmber hnEmber wickFlare
     qsFlare bzStoke toadEmbers dmsHeat dmsBurn cnrBurst cdrHot swpRoar swpBurn gltFireHit gltScald rtgLit
     tthBurst wndFlare oflFire jgBurn jgBurst clEmber lcbSear ryaBurst lndBurn bthCoals oilWoof pltFlare
     hs2Roar hs2Whoof hbmBurst pgFlare tmFireSwish amPyre amSear amLine amHome adLit hkSpew lcRoar blkGlow
     rktFoomp frcLit gblRoar ffrFlare mdlFlare hrBurst cwIgnite fhBurn`],
  ['spark', 'flint', 0.155, 1.33, 0.135,
    `flare brBlink ajCoalUp ajCoalPop cbSlagHit esSparkRain esSlagHit wickMatch clFuse lcbMatch cptFuse
     amCoalHit apFuseS lcnSpark lcnFuse shpMatch`],
  ['hiss', 'steamjet', 0.164, 1.38, 0.37,
    `sgMist msMist ajPuff cbFizz cbJet cbSizzle cbSteam esCoolDown esBellows rbSizzle sixSmoke cqPuffS
     nobPuff fgSteam mlPoof krFizz wickPuff whPuffS toadPuff stwSmoke hmfSmoke cdrSizzle bdcPuff swpPuffOut
     svyPuff dvrRoar dvrPuff snfTss snfSmoke jgPuff clPuffS fltPuff bthBlast bthRoar ebtPoof oilJet pl2Fog
     hstFizz dkSizzle hkSizzle rktFiz rktPuff lcnFizz gblCool ffrSizzle ffrPuff ffrSteam mdlFizz sisPuff`],
  ['ice', 'ice/freeze', 0.198, 1.28, 0.35,
    `cxTailDuelist frost hbHail mgLanceHit sgIceUp sg2Melt fbIce bkOut_ice bkHit_ice rwIceS fgFreeze snfChill
     bthIce brdHail ffrHail ffrIce cwIceHit cwIceBreak cwIceRun`],
  ['lightning', 'zap/static', 0.211, 1.22, 0.29,
    `zap csLead csBolt mgStormCharge mgStormKey trZap rvZap rvShock nmZap qsBolt cnrBuzz thdBolt thdZap pgZap
     amBeam tnZap jlyZap fhBolt`],
  ['storm', 'thunder', 0.24, 1.25, 0.52,
    `cxHitMage storm huThunder ktThunder ktThunder2 huFarThunder rvThunder nnStormS cnrThunder ouStorm
     ceThunder tnThunder ffrThunder a5Storm a5Thunder`],
  ['deep', 'rumble', 0.187, 1.32, 0.54,
    `gRumble rjRumble cbWell cbRumble dcColumn ktRear shrLoom fgRumble qxRumble glwRear gltRear gltRumble
     hndLoom thdRumble nckRumble bndRumble pltRumble hbmRumble ceRumble ceLongIn hkRumble blkRumble lcnRumble
     ldgRumble dnDeep`],
  // Wildlife
  ['breath', 'hiss', 0.094, 1.58, 0.255,
    `sbHiss shHiss rjHuff rjHiss sg2Breath mcHiss cbHiss cbInhale esHiss ewInhale fbBreath rfHiss sgHush
     vgHush epHushIn ikHiss sixHush nnHush shrBreath shrHush saiHush nobHa nobYawn lcHush ntHush rwHush
     neBreath neOw hnHiss hnHush nmBreath ntSuck wickHiss whAh toadSuck toadHm stwHiss stwHm hmfBreath
     strPant cdrBlow glwBreath glwPant glwSniff lmtHiss swpPant gltUrk gltHuff gltPant cgnBreath svyHuff
     dvrHiss slpGasp thdBreath mreHush jgGasp clAhh ofrYawn ryaHiss brbHmm bthHiss bthInhale swmGasp swmSuck
     tlrHm mjSighS dkHuff dkSigh amSigh adHush ceHiss blkBreath blkInhale blkHiss blkHush octSuck swfHiss
     wlrSnore wlrFuff jlyHush frcHiss gooHiss pstGrr shpBreath gblBreath tnsNote casSob hobSuck mdlBreath
     mdlShh rmHiss cwHush sisHush sisBreath sisHushed`],
  ['snort', 'snort', 0.122, 1.25, 0.32,
    `tSnort sgSnort cbSnort esGrunt trSnort trGrunt fbGrunt cqGrunt krCough whHic whSnortFire whChoo bzBelch
     toadBelch toadBurp toadCoughUp toadChoke toadHic strSnort strGrunt glwCough gltBelch gltCough ouSnort
     lndCough salSnort dkGrunt wlrGrunt wlrBelch`],
  ['jaw', 'mandible/snap', 0.173, 1.24, 0.17,
    `esSpit rfSpit rfSnapJaw ikBite ikPeck cqSpit cqBiteS nmBeak syBite flkBite toadSpit toadNip strChew
     rmpBite rmpBite2 gltChomp clBite fltSpit gulPeck ptrSpit blbPeck tlrNip dkBite dkSpit amBite amAshBite
     adLick ceSpit ceBiteS blkLick wlrTusk wlrBone gooNip shpBite shpMaw pufBite admBite r4Bite fhBeak`],
  ['call', 'shriek', 0.078, 1.7, 0.23,
    `tSquealC ffYip ajYip ajCackle ajYelp strCry glwYelp lmtCry amYip amYelp`],
  ['wing', 'flap', 0.163, 1.23, 0.33,
    `msBuffet huBuffet nmTail`],
  // Interface, soft detail and magic
  ['click', 'click/tick', 0.082, 1.45, 0.098,
    `keyOk foeTell lvTick lvPlain lvPeg lvRisk mcClick cbTick esTick esCue glClick rfTick vgClick ocClick
     saTick saStop saGo sixClick sixTick cqTick cqClick nobClick nbTick tksClick krDud bdcClick bdcCountUp
     tthTick svyTick rgwTick pulMark thdTick clClick cptTick nckCount hbmTick ouClick bmTick octTick nmdTick
     tnsTick hobBtn admClick admToy ffrTick mdlClick ldgClock ldgCount hrTick loNod payTick0 payTick1
     payTick2 payTick3 payTick4 a5Tick closeTick closeEnd reelTick reelStop sisClick boClickA boClickB`],
  ['page', 'page', 0.133, 1.39, 0.24,
    `pages ikUnroll sixRustle nobPage bkOpen bkGo hoRustle stwSheet mrpRustle clCardS cuPage nckRustle
     nckPaper hbmUnroll mjPage mjBook spwSheet nmdRustle admPaper admUnroll hrPaper dlCardHit dlLay dlCurve
     dlShowS`],
  ['tear', 'snap/page', 0.144, 1.21, 0.21,
    `ajPeel tkTear saTear chTear shrRend saiPeelS asoTear nmStrip hnRip fpRip dvrTear lndRip brbSnip nckRip
     tlrRip pgRip amPeel apRip apTear kfrTear nmdTear pstTear gblSnip admRip mdlSnip r4Rip mjTear sisRip
     dnUnzip`],
  ['gold', 'coin', 0.152, 1.35, 0.28,
    `reward lvJackpot cqCoin hkCoins stlTill dlChips dlChipIn mjCoin payGold`],
  ['chime', 'bell', 0.115, 1.27, 0.27,
    `guardVoiceHealer cxTailHealer bell bellHit hpLull hpRing flRing ajRingUp cbRing esBigRing dcBell ktKeen
     fbRing fbChime llCroon bwToll bwHumBell bwChime bwPeal bw2Duet bw2Detune bw2Peal sgToll slLull saBell
     nnRing saiBell nmRing lnBong vlDing bzBell hmfBell strBell cnrChime bdcToll tthDing dvrBell hndToll
     wndBell splRing mrpBell jgBells clChime clAlarm ryaBell cptBell hrnRing twnDing blbDing ckkBong ckkDing
     nckBell bthBellPull tkmDing pltBell pl2Ring hstDong hstBell hstBellB hbmBell tlrBell tmRing dkRing
     hkRing blkRing octBong octBell frcBell gblChime hobBong hrRing btBell a5Bell a5Buoy`],
  ['glint', 'ting', 0.113, 1.5, 0.2,
    `ting hbBud hbPetal mgWispFly mgStrand win lvGood lvGreat lvPerfect lvBright boon star gFlash tFlash
     cbWhite glPlink dcTing sgBank vgBlink rvBlink rvGlint sixPing sixPing2 sixTink sixNoon cqPing shrTwinkle
     saiEyeTick fgGlint ogGlint syTink krFlash wickTink toadBlink cdrPlink glwPing cblShine mreGlint jgGlint
     brbShine bndPing ouGlint pgWhite adBlink lcTwinkle brdTing stlPlink gblTink gblTing lmoTink kprFlash
     ffrGlint ldgCrownS ldgTink rowTen bigFind payZing a5Tink cwGlint sisGlint sisTwinkle sisTink dnTing`],
  ['magic', 'crystals', 0.123, 1.38, 0.34,
    `guardVoiceMage cxSwellRune cxTailMage mend rune runeHit wisp mote mgWispHit mgCrown mgHeal sg2Grow
     ktCharge ktCharge2 sgMend vgVigilRise vgBloom vgBigBloom vgUltOpen vgCharge epMend rv2Star rv3Lamp
     ikGrow sixSunHit cqSunrise shrFive shrPart shrInto shrDawn saiMoonUp nmGrow hnCharge hnGlare nmCharge
     hoDazzle dmsLight juLamp clHealS sgmLamp hstSting hstDome hstLamp hs2Lamp hs2Light tlrMend tlrGrow
     ouCharge pgCharge amCharge bmLight jlyBloom gblLamp admGrow kprSun kprRay mdlLamp hrBloomS dlhLampS
     cwFreeS wdLight winSeal sisSun sisDawn sisLight sisRay dyRound dyTake dyGo dyDay boLamp`],
  ['swell', 'wind', 0.092, 1.56, 0.38,
    `charge psHum mgBeam gmHum sg2Ghost lmHum awHum rbHum trHum bwHum bwHumBig bwGather sgGather vgGoneDark
     vgUltOut vgHum vgGather epGlassHum saRew saHang shrHum shrNightS shrGather saiStill asoDark hfPart
     hfOpen hndHum rgwHum thdHum mrpHum mreDim gaHum lcbHum lndHum pl2Dim pgHum pgGather fnGather amGather
     adOpen apGather tnHum blkHum bmDark jlyHum shpForm shpOut lmoHum tnsHum admHum kprDim loHum a5HumA
     a5HumB a5HumLong boGather`],
  ['pulse', 'drumskin', 0.12, 1.24, 0.166,
    `esBeat vgHeart huBeat rv2Pulse rv3Heart shrBeat asoHeart ntBeat fgPulse fgHeart hmfHeart lmtBeat thdBoom
     thdOpen thdLight thdOut thdOutAll juDrum bndBoomS dkPulse dkBeat tnBeat blkBeat jlyPulse jstDrum lmoBeat`],
  ['quiet', 'clothsoft', 0.063, 1.48, 0.135,
    `ajFooled rfEye bwNote1 bwNote2 bwNote3 bwSour bw2Tune sgAsk sgCall vgSing vgHymnBeat rvCall ikCall
     ikWhoop ikTry cqSeenS nnAnswer shrSee saiEyeS saiTurnEye nobLook nobCheep nobTitle nobEye nobYou nyHa
     nwSee neTake fgStill hoHoot syNote syHup syCall wickWaltz bzChant stwYell stwYow dmsKeys strGal strSpook
     cgnYell svyHm qutNone oflCall twsWaltz jgOops jgTada jgDarkS clWhoa ofrTune twnKeys ptrWhee ptrChirp
     ckkHm brbWhoop bndCel bndPiz bndTss bndSpk bndOver bndSour salZzz salBoop hs2Waltz hs2WaltzEnd hs2Chord
     hbmPip hbmPeep hbmPiano hbmPianoBig hbmHmm tlrWaltz tlrFlut tmHup amAnswer egtCall egtHup jlyNote
     kfrSing stlCall nmdHup gooHonk jstCheer shcPurr shcMrr shcMew pstPiano pstKeys pstTune shpQuack gblSing
     pufArr pufOof lmoFlut casGood casMmm whlHey whlSong admSay admWaltz admCheer ffrMew ffrSay ffrWaltz
     payChord btQuack a5Piano a5Cheer cwSour cwCallS cwAskS sisHm`],
  // Specific textures
  ['guard', 'block/block2', 0.275, 1.18, 0.21,
    `dClose guardGood`],
  ['perfect', 'parry/parry2', 0.287, 1.27, 0.29,
    `guardClean`],
  ['critical', 'impact', 0.36, 1.32, 0.42,
    `crit`],
  ['glance', 'knick/flick', 0.116, 1.39, 0.11,
    `hitMiss hrMiss`],
  ['steel', 'blade', 0.237, 1.25, 0.32,
    `cxSwellSteel counter cwCrossHit cwBearer ultFull`],
  ['key', 'tick/click', 0.071, 1.54, 0.085,
    `tick uiMove pressGood`],
  ['menu', 'click', 0.117, 1.21, 0.105,
    `ui`],
  ['back', 'knock', 0.108, 1.32, 0.145,
    `deny pgStop pressMiss loOut`],
  ['chest', 'lid', 0.25, 1.07, 0.34,
    `chest`],
  ['latch', 'latch/lock', 0.152, 1.14, 0.19,
    `unequip pickup vgKeepIn rv3Open saiClose saiClose2 lmtOn lmtOff lmtStop twnOpen brbOpen brbKnob tkmOpen
     cnStop cnOpen`],
  ['paper', 'page', 0.115, 1.42, 0.21,
    `cardIn tab dcKiteOpen`],
  ['money', 'coin', 0.197, 1.37, 0.27,
    `coin buy pstTill`],
  ['ward', 'freeze', 0.165, 1.38, 0.32,
    `hpDome ward mgFrostCharge mgFreeze fbFlare bw2Shelter fgFlare`],
  ['wound', 'hit/body', 0.248, 1.18, 0.225,
    `hurt`],
  ['focus', 'crystals', 0.102, 1.5, 0.22,
    `haste mgFrostKey mgWaterKey mgEarthKey blessed turnUp focusUp clFocus actName goodPlay studyMark
     shrineTake bestRun bestHit`],
  ['heal', 'bottle', 0.178, 1.16, 0.27,
    `itemHeal itemFocus itemClear itemRise`],
  ['ember', 'embers', 0.166, 1.38, 0.68,
    `cxTailHero introBurn campFire wickFeed wickHome pgAshGo pgAshOff`],
  ['flash', 'pierce', 0.207, 1.29, 0.23,
    `pcPin vgBlinkHit`],
  ['bass', 'rumble', 0.122, 1.45, 0.35,
    `slowed slowmo runeBad afflict lose saWeight saHole nnEnd pstLow`],
  ['shield', 'block', 0.214, 0.95, 0.27,
    `brace sbShellHit fhShell`],
  ['thrown', 'flick/slice', 0.144, 1.25, 0.18,
    `cxTailArcher mgLanceThrow itemToss fbHurl pgHurl hrYeet`],
  ['swim', 'water', 0.157, 1.34, 0.34,
    `mgWaterCharge mgRain`],
  ['clop', 'horse', 0.15, 1.18, 0.19,
    `sgHoof sgHoofCrack strStep ouFar`],
  ['bladehit', 'chop/knick', 0.202, 1.09, 0.21,
    `hitGood`],
  ['mech', 'lock/fit', 0.152, 1.23, 0.165,
    `uiBack lvOpen lvSlot lvStop sixCock sixCock2 sixRound hstScrewS tlrJam tlrStop nmdOpen`],
  ['string', 'bow', 0.129, 1.25, 0.195,
    `guardVoiceArcher`],
  ['tiny', 'chink', 0.074, 1.34, 0.095,
    `guardVoiceDuelist pressClean`],
  ['soft', 'clothsoft', 0.093, 1.45, 0.18,
    `rest ocRest cqLost nobEyeShut nmLay nbPast nbBack n4Leave n4Back rdBy wcOut ovGone ovOff anCome kpHang
     kpEnd emfClean emfOw wndLow flnHome flnClean slpIn slpOut oflOut cuGrassS ofrThanks ofrBedIn hs2Eyes
     hs2Halt hs2Out hbmEyes trOffer trOff lmoEyes hobFeel hobStuff hobBack rmStuff cwLaySoft cwKeepS cwSungS`],
  ['wave', 'surf', 0.188, 1.26, 0.57,
    `rtCrash sbWave skfWave figWave hrnSea swmRoar pltSea hs2Wave octSplosh whlSurf whlSpout whlFalls
     whlBreach admSea mdlAll a5Lap a5Whale`],
  ['wet', 'splat', 0.186, 1.21, 0.21,
    `mcSplat rfSplat ikSplat ikStir ntStir tkSplat flkSplat rtgSplat clSquelch fltSplat fltWrig brbSplat
     hs2Fish octMop octSlither stlSplat jstSquelch gblSplat ffrSplat mdlSplat r4Splat`],
  ['dice', 'dice', 0.149, 1.23, 0.31,
    `casShk dlDice dlDiceHit`],
  ['feather', 'feathers', 0.152, 1.29, 0.24,
    `dFlap msFlap lmFlap tkBat hoOpen hoOut hoBack hoGone flkBurst flkOut flkOn gulCry hrnGo hrnCry brdOut
     brdFeet shpCaw sisBird`],
  ['bird', 'feathers', 0.085, 1.42, 0.185,
    `blbGull r4Hen`],
  ['pen', 'brush', 0.133, 1.18, 0.255,
    `ocInk ikPaint ikPaintLong ikDab svyChalk hndWrite nckPen nckScratch nckUnroll tkmPaper tlrWrite mjWriteS
     spwChalk pstInk ldgChalk mjPen rmScrib a5Scratch`],
  ['breeze', 'gust', 0.107, 1.36, 0.29,
    `cxSwellAir cxSwellChoir hdHang flCall mgWindCharge mgWindKey vgVigilHush ntLeads hmfGhost blkGone
     blkHome fhGust boGone`],
  ['bark', 'bark', 0.156, 1.22, 0.245,
    `salBark pstWoof ffrWoof`],
  ['whine', 'growl', 0.097, 1.53, 0.26,
    `ffWhine ajWhimper ikNeigh ouNeigh gblNeigh`],
  ['carapace', 'mandible/clack', 0.142, 1.07, 0.15,
    `shStep shSnap shClack cbStep cbClack`],
  ['armour', 'link/buckle', 0.139, 1.16, 0.145,
    `cwdStep clStep tnStep lcStep`],
  ['giant', 'step2/step4', 0.186, 0.87, 0.21,
    `qxStep ogStep dmsStep swpStepHard gltStep dkStep hkStep`],
  ['grain', 'gravel', 0.133, 1.35, 0.15,
    `rjStep fbStep`],
  ['bassHit', 'impact/body', 0.25, 0.97, 0.335,
    `gPound sbSlam fgBoom lastBoom`],
  ['reed', 'gust', 0.069, 1.5, 0.117,
    `cptPipe ptrHorn bndBuzz stvHonk hbmHorn dkHorn egtHorn jstPipe hobHorn hobToot admPipe fhHorn`],
  ['lightTap', 'tick', 0.061, 1.39, 0.076,
    `sgNote sgNoteWrong vgNote nobNote0 nobNote1 nobNote2 nobNote3 nobNote4 nobNote5 nobNote6 pltNote
     pltNote2 hbmNote dbNote rowNote dyNote`],
  ['gale', 'wind', 0.142, 1.25, 0.52,
    `pstRoar dlhRoar`],
];
