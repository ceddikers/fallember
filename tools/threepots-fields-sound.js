'use strict';
// Three Fields Foley. All voices use the game's own compressor, mixer and air.
// The arena cues the windup and impact separately, so a cancelled action can't
// leave a hit queued on the audio clock.
(() => {
  if(typeof SOUNDS==='undefined')return;
  const elements={
    xHaru:'katana',xTailor:'shears',xRival:'twins',xSix:'powder',xSable:'claws',
    xReaper:'moon',xGrinder:'wheel',xSun:'fire',xDrake:'fire',xInk:'ink',
    xWhaler:'iron',xKnight:'storm',xShroud:'ghost',xAsOne:'twins',
    xLancer:'iron',xTicket:'paper'
  };

  // A held body between the attack and decay keeps the quiet middle of a
  // swing audible on phone speakers. Shape cutoff and stereo position together.
  function sweep(S,t,d,f0,fp,f1,level,pan,peak=.63,q=1,air=.65) {
    const ac=S.ac, n=S._noise(t), b=ac.createBiquadFilter(), g=ac.createGain();
    const top=t+peak*d;
    b.type='bandpass';b.Q.value=q;
    b.frequency.setValueAtTime(f0,t);
    b.frequency.exponentialRampToValueAtTime(fp,top);
    b.frequency.exponentialRampToValueAtTime(f1,t+d);
    const v=g.gain;
    v.value=0;
    v.setValueAtTime(.0001,t);
    v.linearRampToValueAtTime(level*.23,t+d*peak*.43);
    v.exponentialRampToValueAtTime(level,top);
    v.linearRampToValueAtTime(level*.36,top+(t+d-top)*.46);
    v.exponentialRampToValueAtTime(.0001,t+d);
    n.connect(b); b.connect(g);
    if(pan && ac.createStereoPanner) {
      const p=ac.createStereoPanner();
      p.pan.setValueAtTime(-pan,t);p.pan.linearRampToValueAtTime(pan,t+d);
      g.connect(p);S._to(p,0,air);
    } else S._to(g,0,air);
    n.start(t,Math.random());n.stop(t+d+.008);
  }

  // A very short snap over a deeper, longer resonating body. The second
  // mode gives the bottom end a presence above small speakers' bass cutoff.
  function slam(S,t,g,low,tail) {
    S.thump(t,{f0:300,f1:85,dur:.105,gain:g*.51});
    S.tone(t+.006,tail,{f0:low*1.56,f1:low*.64,gain:g,attack:.012});
    S.tone(t+.011,tail*.67,{type:'triangle',f0:low*3.21,f1:low*1.72,gain:g*.38,attack:.006,air:.42});
    sweep(S,t,tail*.8,820,420,72,g*1.5,0,.055,.8,.8);
  }
  function metal(S,t,f,g,d,pan=0) {
    S.ring(t,{f,parts:[1,1.48,2.36,3.91],gain:g,dur:d,vary:.015,bend:.967,air:1.25,pan});
    S.ring(t+.017,{f:f*1.012,parts:[1,2.34],gain:g*.47,dur:d*.72,bend:.956,air:1.1,pan:-pan});
  }
  function crack(S,t,f,g,pan=0) {
    S.burst(t,{dur:.054,f,f1:f*.6,q:.88,gain:g,air:.64,pan});
    S.burst(t+.014,{dur:.092,f:f*.42,q:1.3,gain:g*.54,air:.52,pan});
  }
  function splinters(S,t,f,pan,count) {
    for(let j=0;j<count;j++){
      const a=t+.016+j*.035+j*j*.005,p=pan*(j%2?1:-1);
      crack(S,a,f*(1.22-.105*j),.145/(1+j*.48),p);
      S.ring(a,{f:f*(.4+.087*((3*j)%5)),gain:.018/(1+j*.46),parts:[1,1.94],dur:.29,pan:p,air:1});
    }
  }

  // Reflections of the initial crack off the wood and the far wall. The
  // return is darker and slightly wider than the original transient.
  function room(S,t,f,amount,pan) {
    for(const [i,delay] of [.057,.118,.194,.29].entries()){
      sweep(S,t+delay,.18+.072*i,f*.79**i,f*.54**(1+.3*i),130,
        amount/(1+i*.8),pan*(i%2?1:-1),.045,.77,1.2);
    }
  }
  // Irregular, inharmonic resonances of struck metal. The upper modes die
  // first. Two slightly detuned low modes leave a slowly beating tail.
  function steel(S,t,f,g,d,pan) {
    for(const [j,ratio] of [1,1.008,1.783,2.57,3.834,5.036].entries()) {
      const ac=S.ac,o=ac.createOscillator(),v=ac.createGain();
      const start=t+.002*j,end=start+d/(1+.36*j),hz=f*ratio;
      o.frequency.setValueAtTime(hz*1.036,start);
      o.frequency.exponentialRampToValueAtTime(hz,start+.025);
      o.frequency.exponentialRampToValueAtTime(hz*.984,end);
      const gain=g*[.8,.42,.55,.51,.47,.28][j];
      v.gain.value=0;
      v.gain.setValueAtTime(.0001,start);
      v.gain.linearRampToValueAtTime(gain,start+.003);
      v.gain.exponentialRampToValueAtTime(gain*.32,start+(end-start)*.22);
      v.gain.exponentialRampToValueAtTime(.0001,end);
      o.connect(v);S._to(v,j%2?pan:-pan,1.3);o.start(start);o.stop(end+.01);
    }
  }
  function thunder(S,t,pan) {
    for(const [j,delta] of [0,.024,.04,.074,.103,.17,.26,.37].entries()) {
      const stereo=j%2?pan:-pan;
      crack(S,t+delta,4200*.78**j,.52*.86**j,stereo);
      if(j%2===0)sweep(S,t+delta,.54,490,270,46,.54-j*.047,stereo,.075,1.1,1.4);
    }
    sweep(S,t+.13,.87,103,187,54,.34,-pan,.34,.75,1.45);
  }

  function bubbles(S,t,pan,f,n) {
    for(let i=0;i<n;i++) {
      const a=t+i*.042, base=f*(1+.14*((i*7)%4));
      S.tone(a,.082,{f0:base*.61,f1:base*1.72,gain:.103/(1+i*.19),attack:.009,air:1.06,pan:i%2?pan:-pan});
      S.burst(a+.015,{dur:.042,f:base*3,gain:.093,q:2});
    }
  }

  // Dry card stock. A real edge catches at uneven intervals. Let the gain
  // rise and fall in little grains under a single stroke, with a fixed
  // resonance so the repeated draws don't whistle through the speakers.
  function brush(S,t,d,pan,gain,reverse=false) {
    const ac=S.ac,s=S._noise(t),paper=ac.createBiquadFilter(),g=ac.createGain();
    const grain=ac.createBiquadFilter(),level=ac.createGain(),muffle=ac.createBiquadFilter();
    paper.type=grain.type='bandpass';
    paper.frequency.value=867*S.vary(.21);paper.Q.value=1.06;
    grain.frequency.value=3070*S.vary(.18);grain.Q.value=1.34;
    level.gain.value=.23;
    muffle.type='lowpass';muffle.frequency.value=4430*S.vary(.15);
    s.connect(muffle);
    muffle.connect(paper);paper.connect(g);
    muffle.connect(grain);grain.connect(level);level.connect(g);
    const points=Math.ceil(d/.007),v=g.gain;
    v.value=0;v.setValueAtTime(0,t);
    for(let i=1;i<points;i++){
      const u=i/points,x=reverse?1-u:u;
      const weight=Math.min(x*3.8,1)*(1-x*x)*(1-.34*Math.sin(x*7+1.8));
      v.linearRampToValueAtTime(gain*weight*S.vary(.66),t+d*u);
    }
    v.linearRampToValueAtTime(0,t+d);
    S._to(g,pan,.075);
    s.start(t,Math.random());s.stop(t+d+.003);
  }
  // Damped wood. Broad, noisy modes die at different rates. Only the
  // heavier case and table impacts excite the low end for very long.
  function wood(S,t,pan,gain,scale=1) {
    S.noise(t,.117*scale,{f0:468/scale,q:1.94,gain:gain*1.48,attack:.002,pan,air:.16});
    S.noise(t+.002,.17*scale,{f0:197/scale,q:1.38,gain:gain*1.86,attack:.004,pan,air:.23});
    S.burst(t,{f:1330/scale,q:1.28,dur:.056,gain:gain*.65,pan,air:.13});
  }
  // The leading corner touches, the card flexes and the rest lands flat.
  function paper(S,t,pan,gain) {
    const lag=.012*S.vary(.41);
    S.burst(t,{f:2930,q:.81,dur:.032,gain:gain*.59,pan,air:.09});
    S.burst(t+lag,{f:1650,q:1.13,dur:.065,gain,pan,air:.085});
    S.noise(t+lag,.119,{f0:651*S.vary(.21),q:.83,gain:gain*1.13,attack:.002,pan,air:.11});
    S.burst(t+lag+.017,{f:3140,q:1.21,dur:.037,gain:gain*.23,pan,air:.04});
  }
  function clasp(S,t,pan,gain) {
    wood(S,t,pan,gain,.87);
    S.burst(t+.019,{f:2630,q:1.42,dur:.048,gain:gain*.57,pan,air:.16});
    S.ring(t+.019,{f:1820,parts:[1,1.853,2.97],gain:gain*.045,dur:.087,pan,air:.21});
  }
  // A brass bolt bottoms out, then the smaller pawl snaps into its notch.
  function bolt(S,t,pan,gain,scale=1) {
    wood(S,t,pan,gain,scale);
    S.ring(t,{f:488/scale,parts:[1,1.63,2.72],gain:gain*.26,
      dur:.247*scale,bend:.932,pan,air:.28});
    const catchAt=t+.032*scale;
    S.burst(catchAt,{f:2760/scale,f1:1160/scale,dur:.045,gain:gain*.91,pan,air:.13});
    S.ring(catchAt,{f:1120/scale,parts:[1,2.38],dur:.126,gain:gain*.12,pan,air:.31});
  }
  // The plate bends inward before the glass separates. The counter
  // version sits underneath the main weapon contact.
  function fracture(S,t,pan,counter=false) {
    const g=counter?.57:1;
    S.scrape(t,{dur:.078,f0:1184,f1:351,flutter:32,q:2.7,gain:.168*g,pan,air:.22});
    S.ring(t,{f:611,parts:[1,2.31,4.51],gain:.063*g,dur:.163,bend:.64,pan,air:.28});
    crack(S,t+.038,3960,.211*g,pan);
    for(const [j,delay] of [.047,.066,.098,.154,.237].entries()) {
      if(counter && j>2)break;
      const p=pan*.59+(j%2?1:-1)*(.08+j*.071),level=g/(1+.39*j);
      S.burst(t+delay,{f:3110+193*j,f1:1310,gain:.119*level,q:1.3,dur:.042,pan:p});
      S.ring(t+delay,{f:[1240,2010,1721,2480,1515][j],parts:[1,2.46],
        gain:.055*level,bend:.978,dur:.37,pan:p,air:.91});
    }
  }
  const heft=power=>Math.min(1,Math.max(0,(power-1)/8));

  // The card face, the board and the case underneath it sound in that
  // order. Keep an audible wood knock above the bass on small speakers.
  function pound(S,t,k,pan,blocked,slay) {
    const contact=blocked?.79:1, force=(.115+.312*k+(slay?.026:0))*contact;
    const low=129-67*k, tail=.137+.292*k;
    S.thump(t,{f0:333-128*k,f1:127-56*k,gain:force*.51,dur:.069+.045*k});
    wood(S,t+.005,pan,.117+.185*k,.85+.52*k);
    S.tone(t+.004,tail,{f0:low*1.29,f1:low*.69,gain:force,attack:.008});
    S.ring(t+.009,{f:327-119*k,parts:[1,1.56,2.69],bend:.93,
      dur:.113+.134*k,gain:force*.27,pan:pan*.49,air:.29});
    if(!k)return;
    // The thud spreads across the table and rolls away. Use a broad
    // noise tail here to avoid a sustained bass note between attacks.
    sweep(S,t+.009,tail,643,317,73,force*1.27,0,.053,.86,.53);
    sweep(S,t+.048,tail,298,226,86,force*.95,-pan,.09,.68,.71);
    if(k>.38) {
      const echo=(k-.38)*contact;
      wood(S,t+.057,-pan,.209*echo,1.65);
      sweep(S,t+.082,tail*.82,760,546,124,.292*echo,pan,.13,.89,1.12);
    }
  }

  // The weapon wakes up only after the card has been released. Time the
  // preparation to the actual backswing so taps and bot moves agree.
  function arm(S,t,id,pan,span) {
    const d=Math.max(.035,span*.9);
    const rasp=(f0,f1,flutter)=>S.scrape(t,{dur:d,f0,f1,flutter,q:2.46,gain:.117,pan,air:.18});
    const breath=(from,to,q=1.9)=>sweep(S,t,d,from,to,to*.62,.144,pan,.68,q,.36);
    const tick=(dt,f)=>S.burst(t+d*dt,{f,q:1.09,dur:.029,gain:.138,pan,air:.11});
    switch(id) {
      case 'xReaper':breath(192,1020,3.4);break;
      case 'xHaru':tick(.06,3050);rasp(810,3760,65);break;
      case 'xKnight':tick(.14,2880);tick(.53,3790);breath(280,2270);break;
      case 'xSix':tick(.06,1330);tick(.44,2610);tick(.68,1990);break;
      case 'xSable':rasp(537,162,32);break;
      case 'xGlass':breath(571,1910,4);break;
      case 'xTailor':rasp(1480,2860,92);break;
      case 'xRod':rasp(470,1750,127);break;
      case 'xTicket':tick(.19,960);tick(.64,2050);break;
      case 'xClerk':case 'xAnchor':case 's5': {
        const f=id==='xClerk'?1170:id==='xAnchor'?491:331;
        for(let i=0;i<2;i++)S.ring(t+d*(.09+.39*i),{f:f*(1+.38*i),parts:[1,2.44],
          gain:.029,dur:.093,pan,air:.26});
        break;
      }
      case 'xHost':tick(.27,2240);tick(.51,3710);break;
      case 'xJuggler':breath(780,3080);break;
      case 'xAdmirals':wood(S,t+d*.22,pan,.147,.61);break;
      case 'xWash':rasp(1240,638,51);break;
      case 'xEight':breath(459,1630,.84);break;
      case 'xTwo':case 'xAsOne':
        for(const m of [-1,1])sweep(S,t,d,750,(id==='xTwo'?1800:2980)+m*466,411,
          .109,m*.49,.55,2.12,.34);
        break;
      case 's6':rasp(384,869,39);break;
      case 'c4':rasp(557,1410,21);break;
      case 'xGlutton':case 'xHoard':
        breath(1270,id==='xGlutton'?218:417,.94);break;
      case 'xStranger':tick(.29,2110);brush(S,t,d,pan,.094,true);break;
      case 'xNobody':breath(2310,313,2.67);break;
      case 'xSaint':rasp(316,993,43);break;
      case 'xLancer':tick(.25,1410);tick(.49,1860);tick(.7,2410);break;
      case 'xBearer':breath(1120,3170,3.08);break;
    }
  }

  // A clean, nonlethal contact gets one short weapon accent in place of
  // the usual suit sound. The same power-driven pound stays underneath.
  function strike(S,t,id,pan) {
    const side=i=>pan*.71+(i%2?.29:-.29);
    const tap=(dt,f,gain,p=pan)=>S.burst(t+dt,{f,f1:f*.44,dur:.051,gain,pan:p,air:.28});
    const ring=(dt,f,gain,dur,p=pan,bend=.97)=>{
      S.ring(t+dt,{f,gain,dur,pan:p,bend,parts:[1,1.89,3.14],air:.54});
    };
    switch(id) {
      case 'xReaper':
        // The scythe drives through, then hooks back across the edge.
        sweep(S,t,.106,4510,2610,182,.241,.49,.079,.92);
        ring(.011,542,.053,.329);
        sweep(S,t+.067,.108,573,2340,319,.151,-.49,.52,1.63);
        break;
      case 'xHaru':
        sweep(S,t,.091,5430,3470,471,.269,.57,.11,1.13);
        ring(.012,1082,.048,.243,side(1));
        wood(S,t+.09,side(0),.132,.58);
        break;
      case 'xKnight':
        ring(0,368,.062,.258);
        for(let i=0;i<3;i++)tap(.013+i*.029,4160-738*i,.195-.029*i,side(i));
        sweep(S,t+.012,.172,941,530,104,.227,pan,.18,.77);
        break;
      case 'xSix':
        tap(.002,2940,.291);
        sweep(S,t,.138,4230,1830,139,.316,pan,.053,.73);
        ring(.079,1650,.023,.164,side(1),.86);
        break;
      case 'xSable':
        for(let i=0;i<2;i++)tap(.012+i*.021,2030-684*i,.218,side(i));
        S.scrape(t+.009,{dur:.148,f0:747,f1:126,flutter:35,gain:.203,q:1.12,pan});
        break;

      case 'xGlass':
        S.fire(t,{dur:.128,f0:875,fp:2240,f1:531,gain:.191,attack:.008,pan});
        for(let i=0;i<2;i++)ring(.039+i*.029,911+241*i,.037,.215,side(i),1.06);
        break;
      case 'xTailor':
        for(let i=0;i<4;i++) {
          tap(.023*i,2470+i*417,.142,side(i));
          S.tone(t+.023*i,.056,{f0:990-72*i,f1:331,gain:.033,pan:side(i)});
        }
        break;
      case 'xRod':
        S.scrape(t,{dur:.151,f0:2180,f1:391,flutter:132,q:1.44,gain:.178,pan});
        for(let i=0;i<3;i++)tap(.032*i,3610-517*i,.148,side(i));
        break;
      case 'xTicket':
        for(let i=0;i<2;i++){
          wood(S,t+i*.046,side(i),.142,.69);
          tap(.01+.046*i,3630-i*520,.168,side(i));
        }
        break;
      case 'xClerk':
        ring(.002,1170,.036,.176);
        S.scrape(t,{dur:.092,flutter:66,f0:2140,f1:890,q:2.26,gain:.143,pan});
        bolt(S,t+.057,pan,.128,.73);
        break;
      case 'xHost':
        ring(0,761,.049,.294,side(0));
        ring(.038,1109,.036,.221,side(1));
        tap(.041,3100,.157,side(1));
        break;
      case 'xJuggler':
        for(const [i,dt] of [0,.051,.085].entries()){
          ring(dt,[891,1330,1151][i],.042-.007*i,.185,side(i));
          tap(dt,2280,.134-.021*i,side(i));
        }
        break;
      case 'xHoard':
        S.fire(t,{f0:436,fp:1980,f1:121,dur:.19,gain:.244,attack:.019,pan});
        ring(.052,1580,.028,.175,side(0));
        ring(.093,1320,.024,.139,side(1));
        break;
      case 'xAsOne':
        for(let i=0;i<2;i++) {
          sweep(S,t+i*.041,.097,3600,2350-490*i,240,.185,i?.54:-.54,.15,.94);
          ring(.041*i,582+326*i,.037,.213,side(i));
        }
        break;

      case 'xAdmirals':
        for(let i=0;i<2;i++) {
          tap(.06*i,1910-240*i,.238,side(i));
          sweep(S,t+.06*i,.121,2800,1230,179,.266,side(i),.062,.76);
        }
        break;
      case 'xAnchor':
        ring(0,248,.067,.27,pan,.89);
        for(let i=0;i<3;i++)ring(.027+i*.021,533+134*i,.036-.004*i,.121,side(i));
        break;
      case 'xWash':
        tap(.004,4220,.275);
        sweep(S,t+.008,.138,2930,1820,442,.194,.49,.083,.87);
        S.drop(t+.063,582,.046);
        break;
      case 'xEight':
        for(const m of [-1,1])sweep(S,t,.198,361,1520+m*317,157,.207,m*.54,.24,.84);
        break;
      case 'xTwo':
        ring(.003,976,.046,.23,side(0));
        S.fire(t+.012,{f0:415,fp:2310,f1:271,dur:.146,gain:.215,attack:.019,pan:side(1)});
        break;
      case 's6':
        for(let i=0;i<3;i++)sweep(S,t+.027*i,.089,2710,1630-215*i,195,.193,side(i),.19,.8);
        break;
      case 's5':
        wood(S,t+.011,pan,.233,1.29);
        ring(.016,430,.059,.185,pan,.82);
        tap(.035,2110,.153);
        break;
      case 'c4':
        S.scrape(t,{f0:2440,f1:271,dur:.165,flutter:28,q:1.28,gain:.172,pan});
        brush(S,t+.029,.136,side(1),.146);
        break;
      case 'xGlutton':
        S.fire(t,{dur:.208,attack:.013,hold:.32,gain:.289,f0:176,fp:1560,f1:119,pan});
        ring(.007,307,.042,.152,pan,.68);
        break;

      case 'xStranger':
        ring(.017,690,.044,.21,pan);
        for(let i=0;i<3;i++) {
          const f=[1860,1360,2090][i];
          S.tone(t+.042+.028*i,.081,{f0:f,f1:f*.86,attack:.007,gain:.021,pan:side(i),air:.79});
        }
        break;
      case 'xNobody':
        for(const m of [-1,1])sweep(S,t,.141,1930,610+m*136,97,.228,m*.53,.42,1.72,1.1);
        S.tone(t+.032,.133,{f0:240,f1:75,gain:.071,attack:.013,pan,air:.62});
        break;
      case 'xSaint':
        tap(0,2530,.155);
        S.tone(t,.139,{type:'triangle',f0:431,f1:194,gain:.069,pan});
        ring(.015,719,.045,.31,pan,1.018);
        break;
      case 'xLancer':
        for(let i=0;i<3;i++) {
          tap(.015*i,3070-390*i,.174,side(i));
          ring(.015*i,448+167*i,.038,.167,side(i),.91);
        }
        break;
      case 'xBearer':
        for(let i=0;i<3;i++) {
          tap(.032*i,4390-372*i,.153,side(i));
          ring(.032*i,[1160,1570,907][i],.036,.201,side(i),.79);
        }
        break;
      default:return false;
    }
    return true;
  }

  // At the tear, leave room above the combat impact for the killer's
  // material. Overkills answer the first sound at the second visual beat.
  // Use pan for the main contact, side(i) for flying parts.
  function finish(S,t,id,force,pan,side,at) {
    const chip=(dt,f,gain,dur,p=pan,bend=.97)=>{
      S.ring(at(dt),{f,gain,dur,parts:[1,2.37,3.92],bend,pan:p,air:.87});
    };
    const grit=(dt,f,gain,p=pan)=>{
      S.burst(at(dt),{f,f1:f*.49,dur:.063,gain,pan:p,air:.41});
    };
    switch(id) {
      case 'xReaper':
        sweep(S,t,.184,3310,4170,271,.253,.53,.08,.92,.71);
        steel(S,at(.003),1146,.047,.76,.33);
        if(force) {
          // The cold edge rings on as the eclipse draws the air back in.
          sweep(S,at(.022),.226,2270,731,64,.356,-.53,.73,1.61,1.14);
          S.tone(at(.076),.358,{f0:198,f1:38,gain:.153,attack:.097,air:.69});
        }
        break;
      case 'xHaru':
        sweep(S,t,.133,3910,3190,121,.321,.61,.072,.84);
        chip(.011,837,.069,.536,side(1));
        if(force) {
          // A dry scabbard click, then the petals flutter past.
          clasp(S,at(.107),side(0),.188);
          for(let i=0;i<4;i++)brush(S,at(.124+.041*i),.086,side(i),.104-.014*i);
        }
        break;
      case 'xKnight':
        steel(S,t,248,.062,.45,pan);
        sweep(S,t,.26,1200,693,88,.311,.27,.084,.76);
        if(force) {
          for(const [i,dt] of [.073,.104,.163,.206].entries())
            crack(S,at(dt),4110-824*i,.233-.022*i,side(i));
          sweep(S,at(.094),.392,491,246,61,.477,.49,.19,.61,1.19);
        }
        break;
      case 'xSix':
        // A single bass report under six fast, distinct powder snaps.
        for(let i=0;i<(force?6:1);i++) {
          const dt=i*.041,p=side(i);
          grit(dt,2610-143*i,i?.193:.324,p);
          S.thump(at(dt),{f0:233-i*7,f1:87,dur:.099,gain:i?.113:.183,pan:p});
        }
        sweep(S,t,.18,4800,1720,74,.377,.27,.039,.64);
        chip(force?.282:.122,1610,.028,.238,side(1));
        break;
      case 'xSable':
        for(let i=0;i<3;i++)sweep(S,at(.023*i),.116,3600,2190-456*i,171,.209,
          -.42,.078,1.8);
        if(force) {
          sweep(S,at(.114),.183,451,2790,98,.273,.53,.28,.85);
          S.scrape(at(.109),{f0:714,f1:89,flutter:43,dur:.217,q:1.65,gain:.226,pan});
        }
        break;

      case 'xGlass':
        chip(0,1142,.059,.479,pan,.84);
        splinters(S,t,3210,.26,3);
        if(force) {
          S.fire(at(.098),{f0:272,fp:1510,f1:119,dur:.262,attack:.021,gain:.28,pan});
          splinters(S,at(.112),4180,.59,4);
        }
        break;
      case 'xTailor':
        S.scrape(t,{f0:3670,f1:883,flutter:71,dur:.081,q:1.8,gain:.187,pan});
        chip(.033,864,.057,.164);
        grit(.035,3200,.248);
        if(force) {
          sweep(S,at(.07),.169,416,3870,732,.273,-.65,.49,2.08);
          S.tone(at(.138),.17,{f0:610,f1:92,gain:.071,attack:.004,pan:side(1),air:.51});
        }
        break;
      case 'xRod':
        // A short arc and a second, longer discharge from the other pole.
        for(let i=0;i<(force?2:1);i++) {
          const dt=.122*i,a=at(dt),p=side(i);
          S.scrape(a,{f0:1930,f1:167,flutter:112,dur:.106+.086*i,q:1.68,gain:.227,pan:p});
          S.tone(a,.077,{type:'triangle',f0:814,f1:89,gain:.082,pan:p,air:.69});
          crack(S,at(dt+.031),3930,.197,p);
        }
        break;
      case 'xTicket':
        wood(S,t,pan,.241,.84);
        grit(.011,3440,.224);
        chip(.018,663,.051,.122);
        if(force) {
          paper(S,at(.103),side(1),.171);
          for(let i=0;i<3;i++)brush(S,at(.128+i*.048),.092,side(i),.168-.022*i,true);
        }
        break;
      case 'xClerk':
        steel(S,t,527,.054,.647,pan);
        if(force)for(const [i,dt] of [.101,.154,.193,.225,.256].entries()){
          grit(dt,2400-141*i,.163-.018*i,side(i));
          chip(dt,473+((i*229)%501),.035-.004*i,.154,side(i),.89);
        }
        break;
      case 'xHost':
        chip(0,649,.068,.394,side(0));
        sweep(S,at(.012),.196,3460,4310,1230,.18,.12,.16,1.49);
        if(force) {
          sweep(S,at(.083),.231,591,3280,618,.217,.49,.21,.92);
          chip(.139,814,.046,.291,side(1));
          chip(.241,689,.029,.192,side(1));
        }
        break;
      case 'xJuggler':
        for(let i=0;i<3;i++)S.fire(at(i*.037),{f0:340,fp:1590+i*231,f1:174,
          dur:.131,gain:.196,attack:.017,pan:side(i)});
        if(force) {
          chip(.139,862,.052,.253);
          crack(S,at(.143),2670,.237,pan);
          splinters(S,at(.144),2660,.49,3);
        }
        break;
      case 'xHoard':
        chip(0,1374,.053,.313,side(0));
        chip(.059,1452,.037,.251,side(1));
        if(force)for(let i=0;i<7;i++){
          const dt=.106+.013*i+.0033*i*i;
          chip(dt,990+(i*457)%830,.038-.003*i,.267,side(i));
          grit(dt,2690,.078,side(i));
        }
        break;
      case 'xAsOne':
        for(const m of [-1,1])sweep(S,t,.181,3120,1061,137,.214,m*.49,.21,.83);
        chip(.029,348,.069,.251);
        if(force) {
          crack(S,at(.113),3780,.251);
          for(let i=0;i<3;i++){
            chip(.12+i*.031,813-i*104,.042-.006*i,.173,side(i));
            brush(S,at(.158+i*.039),.144,side(i),.091);
          }
        }
        break;

      case 'xAdmirals':
        for(const [i,dt] of [0,.085,.145].entries()) {
          if(i&&!force)break;
          const p=side(i);
          crack(S,at(dt),1230+173*i,.278,p);
          sweep(S,at(dt),.245,3110,1250,87,.319,p,.044,.69,1.04);
          S.thump(at(dt),{f0:124+16*i,f1:51,dur:.254,gain:.161,pan:p});
        }
        break;
      case 'xAnchor':
        steel(S,t,197,.056,.414,pan);
        chip(.038,448,.049,.19,side(0));
        chip(.065,579,.032,.139,side(1));
        if(force) {
          for(const m of [-1,1])sweep(S,at(.111),.242,517,2180,198,.248,m*.62,.146,.86);
          bubbles(S,at(.165),.37,352,3);
        }
        break;
      case 'xWash':
        S.tone(t,.107,{f0:215,f1:971,gain:.144,attack:.009,pan,air:.7});
        sweep(S,t,.163,2120,1190,341,.203,.22,.21,1.4);
        if(force)bubbles(S,at(.069),.44,671,5);
        break;
      case 'xEight':
        wood(S,t,pan,.176,1.38);
        for(let i=0;i<4;i++)sweep(S,at(i*.018),.136,412,1360-i*195,163,.151,side(i),.36,1.1);
        if(force)for(const m of [-1,1]){
          sweep(S,at(.105),.289,198,1740,154,.266,m*.69,.38,.71,1.17);
          S.drop(at(.203+m*.029),452+m*64,.053);
        }
        break;
      case 'xTwo':
        chip(0,949,.048,.462,side(0));
        S.fire(t,{dur:.217,f0:254,fp:1823,f1:316,gain:.248,attack:.024,pan:side(1)});
        if(force) {
          for(const m of [-1,1])sweep(S,at(.087),.191,581,2540,971,.146,m*.62,.38,1.1);
          S.thump(at(.124),{f0:188,f1:63,dur:.182,gain:.209});
          S.thump(at(.233),{f0:153,f1:76,dur:.151,gain:.154});
        }
        break;
      case 's6':
        crack(S,t,816,.311,side(0));
        S.scrape(t,{f0:825,f1:157,flutter:52,dur:.186,q:1.6,gain:.217,pan});
        if(force) {
          S.fire(at(.098),{dur:.318,f0:113,fp:1630,f1:67,gain:.369,attack:.031,pan});
          splinters(S,at(.124),921,.51,3);
        }
        break;
      case 's5':
        wood(S,t,side(0),.266,1.48);
        chip(.012,294,.063,.274,side(0),.83);
        splinters(S,t,946,.29,2);
        if(force) {
          wood(S,at(.135),side(1),.338,1.34);
          S.thump(at(.136),{f0:231,f1:74,dur:.197,gain:.213,pan:side(1)});
          splinters(S,at(.148),1683,.51,3);
        }
        break;
      case 'c4':
        S.scrape(t,{f0:839,f1:157,flutter:26,dur:.228,q:.84,gain:.203,pan});
        for(let i=0;i<3;i++)grit(i*.044,1310-i*181,.183,side(i));
        if(force) {
          sweep(S,at(.114),.213,1420,3310,587,.163,.51,.34,1.52);
          for(let i=0;i<7;i++)grit(.123+i*.021,1870+91*i,.114-i*.008,side(i));
        }
        break;
      case 'xGlutton':
        chip(0,371,.067,.284,pan,.69);
        S.fire(t,{dur:.267,f0:175,fp:1320,f1:83,gain:.294,attack:.022,pan,peak:.46});
        if(force) {
          steel(S,at(.175),264,.058,.357,side(1));
          bolt(S,at(.172),side(0),.197,1.24);
        }
        break;

      case 'xSaint':
        // Two beating modes suggest the resonant bowl of the halo.
        for(const m of [-1,1]) {
          chip(0,398+m*4,.048,.623,side(m>0?1:0),.994);
          if(force)sweep(S,at(.054),.331,286,1237+m*89,228,.216,m*.47,.39,2.78,1.41);
        }
        if(force)chip(.173,1049,.029,.429,pan,.993);
        break;
      case 'xStranger':
        sweep(S,t,.217,970,2670,721,.162,.41,.23,1.92);
        for(let i=0;i<(force?7:3);i++){
          const dt=.028+i*.029+.002*i*i;
          brush(S,at(dt),.087,side(i),.137-.009*i,i%2);
          if(force && i>2)grit(dt+.043,2800+196*i,.093,side(i));
        }
        break;
      case 'xNobody':
        sweep(S,t,.229,1340,428,92,.39,-.41,.72,2.11,1.26);
        S.tone(t,.214,{f0:227,f1:61,gain:.087,attack:.031,pan,air:1});
        if(force) {
          sweep(S,at(.164),.182,143,2670,310,.184,.52,.73,3.08,1.39);
          grit(.294,1972,.174);
        }
        break;
      case 'xLancer':
        sweep(S,t,.147,3890,1610,129,.317,.48,.112,.97);
        chip(.007,411,.062,.291,pan,.89);
        if(force)for(let i=0;i<4;i++){
          const dt=.076+i*.034;
          grit(dt,1910+i*213,.164-.019*i,side(i));
          chip(dt,562+133*i,.044-.006*i,.197,side(i));
        }
        break;
      case 'xBearer':
        // Creaking pressure gives way to a spray of brittle ice.
        S.scrape(t,{f0:817,f1:2641,flutter:59,dur:.133,q:3.11,gain:.162,pan});
        chip(.004,613,.056,.224,pan,.71);
        if(force) {
          crack(S,at(.104),3360,.319,pan);
          splinters(S,at(.111),3460,.54,5);
        }
        break;
      default:return false;
    }
    return true;
  }

  Object.assign(SOUNDS,{
    // One continuous brass rail sweep for the turn, even on a full board.
    // More cards give the ratchet weight without adding overlapping voices.
    tpStakes(S,t,{span=.18,count=1,quiet=false}={}) {
      if(quiet){clasp(S,t,0,.109);return;}
      const d=Math.max(.05,span),k=Math.min(1,count/8);
      sweep(S,t,d,184,1750+640*k,2690,.23+.058*k,.59,.83,1.46,.35);
      S.scrape(t,{dur:d*.9,f0:452,f1:2180,flutter:33+19*k,
        gain:.12+.05*k,q:1.71,peak:.68,air:.18});
      // The rail stops as the last badge lights. A short resonance
      // hangs above the wood without obscuring the next mana refill.
      bolt(S,t+d,.24,.177+.046*k,1.08);
      S.thump(t+d,{f0:203,f1:71,dur:.189,gain:.158+.045*k});
      metal(S,t+d+.012,815,.034,.538,.14);
    },
    // The sliding case, its contact and the chip landing are independently
    // cued so skipping the intro never queues a second impact.
    tpFieldClash(S,t,{part}={}) {
      if(!part || part==='slide'){
        sweep(S,t,.42,112,256,165,.46,0,.8,.73,.4);
        for(const side of [-1,1]){
          const a=t+(side>0 ? .026 : 0);
          brush(S,a,.297,side*.43,.049,true);
          sweep(S,a+.035,.353,410,875+side*127,502,.186,-side*.58,.73,.82,.29);
        }
      }
      if(!part || part==='strike'){
        const a=part?t:t+.4;
        wood(S,a,-.16,.388,1.47);
        wood(S,a+.023,.19,.203,.89);
        S.tone(a,.356,{f0:89,f1:61,gain:.136,attack:.009,air:.36});
        S.burst(a+.006,{f:2250,q:1.2,dur:.094,gain:.213,air:.35});
        sweep(S,a+.022,.52,342,249,117,.291,.24,.091,.78,.55);
        // A brief scrape of the chip's milled rim, fading before it lands.
        brush(S,a+.038,.295,.18,.055);
        S.ring(a+.048,{f:1384,parts:[1,1.79,2.81],gain:.014,dur:.24,pan:.2,air:.46});
      }
      if(!part || part==='land'){
        const a=part?t:t+.91;
        clasp(S,a,.05,.236);
        wood(S,a+.041,-.07,.11,1.28);
        sweep(S,a,.348,330,175,103,.188,.11,.11,.78,.37);
      }
    },
    tpFieldCommit(S,t) {
      brush(S,t,.26,-.19,.111);
      // The hand gathers on the felt. Three short taps travel between
      // the pots and the last one seats the full stack.
      for(const [i,dt] of [.22,.31,.40].entries()){
        const pan=(i-1)*.45;
        paper(S,t+dt,pan,.068+i*.021);
      }
      wood(S,t+.415,.1,.19,1.34);
    },
    tpFieldTrade(S,t,{on=true,pan=0}={}) {
      if(on){
        wood(S,t,pan,.19,1.1);
        paper(S,t+.006,pan,.129);
      }else{
        brush(S,t,.098,pan,.115,true);
        S.burst(t+.071,{f:1990,q:1,dur:.04,gain:.087,pan,air:.055});
      }
    },
    tpListInk(S,t) {
      brush(S,t,.049,-.11,.108);
      brush(S,t+.058,.073,.09,.082,true);
    },
    tpSeatPick(S,t,{pan=0}={}) {
      clasp(S,t,pan,.161);
      S.burst(t+.048,{f:1220,q:1.34,dur:.06,gain:.113,pan,air:.123});
    },
    tpReady(S,t,{pan=0}={}) {
      clasp(S,t,pan,.21);
    },
    // Separate release and contact allow the drag to last any length.
    tpPull(S,t,{pan=0}={}) {
      brush(S,t,.147*S.vary(.118),pan,.093*S.vary(.19));
      S.burst(t+.012,{f:1600,dur:.056,gain:.089,air:.065,pan});
    },
    tpCatch(S,t,{pan=0}={}) {
      paper(S,t,pan,.142*S.vary(.125));
    },
    tpReturn(S,t,{pan=0}={}) {
      brush(S,t,.187,pan,.108,true);
      paper(S,t+.265,pan,.074);
    },
    tpAlbumPage(S,t) {
      brush(S,t,.176,-.15,.149);
      S.burst(t+.067,{f:2120,q:1.35,dur:.041,gain:.102,pan:-.04,air:.08});
      paper(S,t+.146,-.21,.132);
    },
    tpAlbumAdd(S,t) {
      brush(S,t,.147,.19,.112);
      paper(S,t+.143,.21,.159);
      wood(S,t+.155,.21,.137);
    },
    tpAlbumRemove(S,t) {
      paper(S,t,-.11,.097);
      brush(S,t+.011,.145,-.21,.141,true);
      S.burst(t+.105,{f:2520,q:1.1,dur:.046,gain:.092,pan:-.21,air:.1});
    },
    tpAlbumLift(S,t) {
      brush(S,t,.108,-.07,.107,true);
      S.burst(t+.056,{f:1610,dur:.069,gain:.129,pan:-.15,air:.06});
    },
    tpAlbumSwap(S,t) {
      brush(S,t,.107,-.27,.126,true);
      brush(S,t+.092,.114,.26,.082);
      paper(S,t+.195,.19,.175);
      wood(S,t+.207,.18,.168);
    },
    tpAlbumClose(S,t) {
      brush(S,t,.169,-.18,.134);
      wood(S,t+.15,-.07,.299,1.44);
      paper(S,t+.15,.08,.136);
      clasp(S,t+.223,.21,.183);
    },
    // Short and close to the table, with space for the next suit cue.
    tpLastCall(S,t,id) {
      switch(id) {
        case 'fKnife':
          metal(S,t,843,.029,.2,-.41);
          sweep(S,t,.296,1700,3860,860,.12,0,.49,2);
          metal(S,t+.315,1286,.022,.26,.41);
          break;
        case 'fScribe':
          S.scrape(t,{dur:.248,f0:1320,f1:3130,q:2.2,flutter:47,gain:.106});
          crack(S,t+.264,2190,.079,-.24);
          break;
        case 'fFerry':
          bubbles(S,t,-.23,476,3);
          metal(S,t+.112,977,.019,.36,.34);
          break;
        case 'fCrab':
          for(const s of [-1,1]){
            const q=t+.172+s*.013;
            crack(S,q,1060,.156,s*.28);
            metal(S,q,508+s*59,.03,.147,s*.28);
          }
          break;
      }
    },
    // A row of cards shares one clapper and one resonant shell.
    tpChime(S,t,{large,span,count}) {
      const f=large?362:552;
      crack(S,t,2010,.19);
      S.thump(t,{f0:236,f1:76,dur:.134,gain:.18});
      steel(S,t,f,large?.091:.067,large?1.47:.98,.11);
      sweep(S,t+.015,span*1.35,260,910,244,.18,.2,.67,1.6);
      for(let i=0;i<count;i++)
        S.ring(t+span+i*.019,{f:1.77*f*(1+.008*i),parts:[1,2.27],gain:.029/(1+.28*i),dur:.47,pan:(i-(count-1)/2)*.28});
    },
    tpWard(S,t,{span,parry}) {
      S.scrape(t,{dur:span*.79,f0:184,f1:610,q:1.7,flutter:42,gain:.125,peak:.73});
      for(const m of [-1,1])crack(S,t+span*.57+m*.022,832+92*m,.22,m*.27);
      if(!parry) {
        slam(S,t+span,.157,104,.22);
        metal(S,t+span,434,.024,.32);
      } else sweep(S,t+span*.62,span*.38,1390,2480,690,.26,.26,.78);
    },
    tpLeafRide(S,t,pan=0) {
      // Three little leaf flutters follow the stroke across the felt.
      sweep(S,t,.353,310,1880,662,.26,pan,.47,1.17,.58);
      for(const [i,dt] of [.026,.116,.222].entries()) {
        const p=pan*(i-1);
        brush(S,t+dt,.078,p,.091-i*.014,true);
        S.burst(t+dt+.057,{dur:.046,f:2680+345*i,gain:.054,q:2,pan:p,air:.27});
      }
      S.ring(t+.314,{f:1390,parts:[1,2.62],gain:.027,dur:.319,pan,air:.91});
    },
    tpCastReady(S,t,{kind,span}) {
      if(kind==='draw'||kind==='discover') {
        // Folded paper wings, then the rip of the seal.
        const draw=kind==='draw';
        for(let i=0;i<3;i++) {
          const k=t+span*(.08+i*.27);
          sweep(S,k,.134,1200,draw?3620:2240,760,.144,i%2?-.3:.3,.43,1.6);
          if(!draw)crack(S,k,1800,.104);
        }
        if(draw)crack(S,t+span,2770,.16);
      } else if(kind==='bridge'||kind==='bridgeChoice') {
        for(let i=0;i<5;i++) {
          const k=t+span*(.12+.17*i);
          crack(S,k,510+i*83,.172,.09*i-.18);
          S.thump(k,{f0:172,f1:84,dur:.074,gain:.094});
        }
      } else if(kind==='heal'||kind==='buff') {
        sweep(S,t,span,265,kind==='heal'?762:1420,640,.19,.19,.67,1.5);
        if(kind==='heal')S.tone(t,span,{f0:198,f1:494,gain:.046,attack:span*.52,air:1.28});
        else S.scrape(t+.03,{dur:.16,f0:2300,f1:780,flutter:37,gain:.086,q:2});
      } else if(kind==='shatter') {
        fracture(S,t,0);
        // Gather the shards into a single edge and drive it home.
        sweep(S,t+span*.27,span*.73,319,3290,860,.369,.23,.77,1.23,.54);
        S.tone(t+span*.38,span*.62,{type:'triangle',f0:872,f1:203,gain:.05,
          attack:span*.42,air:.42});
      } else if(kind==='shield') {
        sweep(S,t,span,389,1820,1310,.285,.29,.82,2.8);
        metal(S,t+.026,1120,.034,.48,.13);
      } else if(kind==='hatch') {
        for(let i=0;i<4;i++)crack(S,t+span*(.09+i*.16),2210-384*i,.24,i%2?-.22:.22);
        S.fire(t,{dur:span,f0:111,fp:922,f1:620,gain:.23,peak:.73,attack:.06});
      } else sweep(S,t,span,822,2080,331,.261,-.32,.69,1.6);
    },
    tpCastHit(S,t,kind) {
      switch(kind) {
        case 'hatch':
          slam(S,t,.24,80,.36);
          S.fire(t,{dur:.412,f0:1560,fp:2360,f1:83,gain:.31,peak:.16,attack:.011});
          splinters(S,t,1580,.36,4);break;
        case 'shatter':
          slam(S,t,.246,98,.265);crack(S,t,2510,.251);
          splinters(S,t+.026,3820,.42,4);
          steel(S,t,932,.052,.604,.28);break;
        case 'shield':
          metal(S,t,736,.052,.82,.18);crack(S,t,2840,.23);break;
        case 'damage':
          slam(S,t,.172,111,.21);crack(S,t,2100,.324);break;
        case 'buff':
          S.thump(t,{f0:242,f1:97,dur:.16,gain:.17});metal(S,t,631,.039,.49,.16);break;
        case 'bridge':
        case 'heal':
          S.tone(t,.25,{f0:371,f1:126,gain:.097,attack:.01,air:1.08});
          S.ring(t+.022,{f:kind==='heal'?920:610,parts:[1,1.96,3.05],gain:.038,dur:.67,air:1.4});break;
      }
    },
    // Each offering has an opening gesture, a grip, a release and a receipt.
    // The bubble and ink use short rising resonances of different sizes.
    tpOffering(S,t,{id,pan,span}) {
      if(id==='xGlutton') {
        for(let i=0;i<4;i++) {
          crack(S,t+i*.066,987,.224,pan*(i%2?1:-1));
          metal(S,t+i*.066,476+i*27,.03,.24,pan);
        }
        S.scrape(t,{dur:span,f0:138,f1:612,flutter:32,q:3,gain:.21});
      } else if(id==='xAshMother'||id==='b3') {
        if(id==='b3') {crack(S,t,3200,.27);steel(S,t,1054,.048,.52,pan);}
        S.fire(t,{dur:span+.06,f0:105,fp:1705,f1:550,gain:.31,peak:.7,attack:.05});
        if(id==='xAshMother')sweep(S,t,span,96,420,930,.26,-pan,.66,3);
      } else {
        sweep(S,t,span,152,420,93,.42,-pan,.6,2.4);
        bubbles(S,t,pan,id==='xDiver'?620:238,5);
      }
    },
    tpOfferingGrip(S,t,{id,pan,span}) {
      if(id==='xGlutton') {
        slam(S,t,.256,87,.304);steel(S,t,187,.064,.59,pan);
        S.scrape(t+.05,{dur:span*.86,f0:190,f1:1120,q:2.7,flutter:66,gain:.29});
      } else if(id==='xAshMother'||id==='b3') {
        const lamp=id==='b3';
        for(let i=0;i<6;i++)crack(S,t+i*span*.14,1210+i*419,.13,pan*(i%2?-1:1));
        S.fire(t,{dur:span,f0:213,fp:lamp?2450:1370,f1:182,gain:.38,peak:.5,attack:.024});
        sweep(S,t,span,126,lamp?1610:624,123,.266,pan,.77,2.6);
      } else {
        const pearl=id==='xDiver';
        bubbles(S,t,pan,pearl?455:169,pearl?3:6);
        sweep(S,t,span,630,pearl?204:512,83,.412,pan,.79,1.76);
        S.tone(t,span,{f0:153,f1:pearl?58:92,attack:span*.57,gain:.144,air:1.14});
      }
    },
    tpOfferingClose(S,t,{id,pan,span}) {
      const bite=id==='xGlutton',water=id==='xDiver'||id==='xOcto';
      slam(S,t,bite?.39:.232,bite?76:99,span);
      if(bite) {
        steel(S,t,306,.067,.662,-pan);
        splinters(S,t,1690,pan,5);crack(S,t,2150,.46,pan);
      } else if(water) {
        crack(S,t,1120,.34,-pan);
        bubbles(S,t+.012,-pan,id==='xDiver'?828:386,4);
        sweep(S,t,span,2990,975,71,.388,-pan,.05,1.9);
      } else {
        sweep(S,t,span,1730,3270,117,.373,-pan,.21,1.7);
        if(id==='b3')metal(S,t,1220,.042,.54,pan);
        else S.fire(t,{dur:.27,f0:1250,fp:1790,f1:210,gain:.26,peak:.28,attack:.014});
      }
      sweep(S,t+.018,span,247,1020,582,.212,-pan,.82,3);
    },
    tpOfferingReturn(S,t,{id,pan}) {
      const f={xGlutton:521,b3:956,xAshMother:602,xOcto:370,xDiver:831}[id];
      S.thump(t,{f0:222,f1:88,dur:.18,gain:.207});
      metal(S,t,f,.049,.765,pan);
    },
    // Grip, target and release are separate contacts. Nothing repeats
    // while holding a card or schedules a strike before the rules resolve it.
    tpClashDraw(S,t,{power,pan=0}) {
      const k=heft(power);
      const lift=.051+.047*k;
      // Press into the felt first, slide, then peel the far edge free.
      wood(S,t,pan,.096+.081*k,.78+.52*k);
      S.burst(t,{f:1960-610*k,dur:.037,q:1.06,gain:.102,pan,air:.06});
      brush(S,t+.006,lift+.024,pan,.101+.058*k,true);
      S.scrape(t+.004,{dur:lift+.052,f0:335-129*k,f1:929-287*k,
        flutter:54-16*k,q:1.42,peak:.6,gain:.092+.106*k,pan,air:.092});
      S.burst(t+lift,{f:2380,q:1.14,dur:.036,gain:.085+.041*k,pan,air:.084});
      S.noise(t+lift,.067+.044*k,{f0:748-343*k,q:1.06,attack:.003,
        gain:.105+.136*k,pan,air:.12});
    },
    tpClashLock(S,t,{pan=0}) {
      // A double catch, short enough to scrub across a row of defenders.
      S.burst(t,{f:2870,q:1.67,dur:.032,gain:.134,pan,air:.07});
      wood(S,t+.009,pan,.134,.72);
      S.ring(t+.009,{f:1320,parts:[1,2.43],dur:.07,gain:.017,pan,air:.12});
    },
    tpClashLetGo(S,t,{pan=0}) {
      brush(S,t,.105,pan,.084);
      paper(S,t+.084,pan,.089);
    },
    tpClashReady(S,t,{id,power,span,suit,pan=0,drag,back=0,windup=0,lockAt,lead}) {
      // The bot does its own pickup and aim. Start the return sweep only
      // when it lets go, keeping the actual hit on the arena clock.
      if(lockAt) {
        SOUNDS.tpClashDraw(S,t,{power,pan});
        SOUNDS.tpClashLock(S,t+lockAt,{pan});
        t+=lead; back-=lead; windup-=lead; span-=lead;
      }
      // A released card sweeps back, hangs in the air, then drives forward.
      // Leave the turn silent and keep the final transient for tpClashHit.
      const k=heft(power),start=back>0?windup:drag?0:span*.29;
      const d=back>0?(span-start)*.94:span*.94-start;
      if(id)arm(S,t,id,pan,back||windup||span*.4);
      if(back>0) {
        brush(S,t,back*.68,pan,.096+.038*k);
        sweep(S,t,back*.96,1630,713-240*k,142,.129+.058*k,-pan,.39,.94,.17);
      } else if(!drag)brush(S,t,span*.37,pan,.119,true);
      const edge=suit==='blade'?3120:suit==='leaf'?2460:suit==='cup'?1910:1230;
      sweep(S,t+start,d,175,887-493*k,181,.214+.242*k,pan,.58,.77,.35);
      sweep(S,t+start+d*.26,d*.74,682,edge*S.vary(.09),420,.154+.064*k,pan,.68,1.32,.31);
    },
    tpClashHit(S,t,{id,power,suit,pan=0,shield,blocked=shield,direct,dodge,slay}) {
      const k=heft(power);
      crack(S,t,blocked?3240:direct?809:1720,.155+.163*k,pan);
      pound(S,t,k,pan,blocked,slay);
      if(shield) {
        // A counter can break the attacker's own Shield after a clean hit.
        fracture(S,blocked?t:t+.046,pan,!blocked);
      }
      const weapon=id && !blocked && !direct && strike(S,t,id,pan);
      if(!blocked && !weapon) {
        if(direct) {
          wood(S,t+.038,pan,.103+.112*k,1.28+.34*k);
          S.ring(t+.032,{f:486,parts:[1,1.82,3.21],gain:.046,dur:.224,bend:.81,pan,air:.36});
          S.burst(t+.086,{f:2140,q:1.2,dur:.043,gain:.081+.039*k,pan,air:.14});
        } else if(suit==='stone') {
          S.scrape(t+.012,{dur:.195,f0:726,f1:92,flutter:42,gain:.197,pan});
          splinters(S,t,1120,.33,3);
        } else if(suit==='blade') {
          sweep(S,t,.097,3180,3880,470,.237,pan,.13,1.33);
          metal(S,t+.006,863,.042,.284,pan);
        } else if(suit==='cup')steel(S,t+.005,465,.057,.484,pan);
        else {
          brush(S,t+.009,.086,pan,.115);
          sweep(S,t,.16,2310,1640,115,.223,pan,.14);
        }
      }
      if(dodge)sweep(S,t+.083,.199,312,1780,475,.161,-pan,.42);
    },
    // The print comes apart just after the impact. One tear per contact,
    // with a wider scatter for a whole row, keeps simultaneous kills clear.
    tpFieldDeath(S,t,{over=0,suit,pan=0,count=1,id,rate=1}) {
      // The tear already lands on the game clock. Space subsequent strikes
      // on the audio clock while keeping their pitch and natural decay.
      const at=dt=>t+dt/rate;
      const force=Math.sqrt(Math.min(1,Math.max(0,over)/6));
      const edge={blade:2420,stone:1210,cup:1860,leaf:2130}[suit] || 1860;
      const spread=.17+.21*force+.072*Math.min(3,count-1);
      const side=i=>pan*(1-spread)+(i%2?spread:-spread);
      if(id && finish(S,t,id,force,pan,side,at)) {
        // Keep one quiet paper tear under the signature. The card's own
        // debris replaces the generic splinter bed, even on a double KO.
        crack(S,t,edge,.157,pan);
        brush(S,t+.003,.126,pan,.148);
        if(force)slam(S,t+.004,.104+.091*force,91-31*force,.214+.091*force);
        return;
      }
      // The binding snaps. Individual fibres catch at uneven intervals
      // and pull apart faster as the two halves separate.
      crack(S,t,edge,.217+.067*force,pan);
      brush(S,t+.003,.146-.044*force,pan,.205);
      for(const [i,dt] of [.009,.031,.049,.060,.068,.074].entries()) {
        S.burst(t+dt*(1-.29*force),{f:(1110+271*i)*S.vary(.23),q:1.45,
          dur:.031,gain:.126-.011*i,pan:side(i),air:.109});
      }
      if(force) {
        // Low, short second impact under the splintering edge. Leave
        // space for the Slay and Chain cues above it.
        slam(S,t+.004,.095+.117*force,91-31*force,.214+.111*force);
        S.scrape(t+.009,{f0:1030,f1:142,dur:.163+.109*force,q:1.02,
          gain:.155*force,peak:.16,flutter:36,pan,air:.46});
      }
      const shards=2+Math.min(2,count-1)+Math.round(3*force);
      for(let i=0;i<shards;i++) {
        const a=at(.051+.021*i+i*i*.0036), p=side(i), gain=1/(1+.39*i);
        S.burst(a,{f:edge*S.vary(.32),f1:420,dur:.056,gain:.109*gain,q:1.27,pan:p,air:.37});
        S.ring(a,{f:edge*(.47+.083*((3*i)%5)),parts:[1,1.86],
          dur:.14,gain:.018*gain,bend:.81,pan:p,air:.64});
      }
    },
    // The defeated legend's last gesture begins after the tear, or after
    // the killer's signature. Keep the space above the table impact free.
    tpFieldFall(S,t,{id,pan=0,over=false,soft=false,rate=1}) {
      // Move each cue onto its animation frame without changing pitch.
      // Keep the short impacts crisp and stretch the sustained motion.
      const at=dt=>t+dt/rate;
      const level=soft?.48:1,spread=over?.43:.27;
      const side=i=>pan*(1-spread)+(i%2?spread:-spread);
      const tick=(dt,f,g,p=pan)=>S.burst(at(dt),{f,f1:f*.47,gain:g*level,dur:.048,pan:p,air:.37});
      const bell=(dt,f,g,d,p=pan,bend=.975)=>S.ring(at(dt),{f,gain:g*level,dur:d,
        parts:[1,2.38,3.97],bend,pan:p,air:.82});
      const bend=(dt,d,f0,f1,g,attack,p=pan)=>S.tone(at(dt),d/rate,{f0,f1,
        gain:g*level,attack:attack/rate,pan:p,air:.87});
      const hiss=(dt,d,f0,f1,g,attack,p=pan)=>S.noise(at(dt),d/rate,{f0,f1,q:1.26,
        gain:g*level,attack:attack/rate,pan:p,air:.42});
      const cloth=(dt,d,g,p=pan,reverse=false)=>brush(S,at(dt),d/rate,p,g*level,reverse);
      const drop=(dt,f,g,p)=>bend(dt,.069,f,f*2.18,g,.006,p);
      switch(id) {
        case 'xReaper':
          hiss(.017,.224,3480,436,.16,.111);
          bell(.199,499,.052,.369,pan,.74);
          for(let i=0;i<3;i++)tick(.207+i*.047,3270-380*i,.139-.022*i,side(i));
          bend(.224,.332,231,54,.058,.091);
          break;
        case 'xHaru':
          wood(S,at(.113),pan,.107*level,1.1);
          bell(.123,847,.032,.289);
          for(let i=0;i<4;i++)cloth(.182+i*.072,.138,.112-i*.015,side(i),i%2);
          break;
        case 'xKnight':
          bell(.058,337,.044,.274,pan,.71);
          tick(.142,1170,.141);
          crack(S,at(.268),3150,.204*level,pan);
          sweep(S,at(.274),.286/rate,1020,493,68,.208*level,.27,.082,.74,.91);
          break;
        case 'xSix':
          // The revolver lands flat. Six little brass shells catch the rim
          // at different times, then rattle out of earshot.
          wood(S,at(.132),pan,.143*level,.92);
          bell(.142,541,.037,.152);
          for(const [i,dt] of [.183,.227,.259,.311,.378,.447].entries()) {
            tick(dt,2410+i*122,.093-i*.009,side(i));
            S.ring(at(dt),{f:1240+((i*471)%598),gain:(.03-.002*i)*level,
              parts:[1,2.19],dur:.124,bend:.936,pan:side(i),air:.61});
          }
          break;
        case 'xSable':
          S.scrape(at(.019),{dur:.26/rate,f0:377,f1:142,flutter:31,q:1.38,gain:.159*level,pan});
          hiss(.101,.314,721,2480,.134,.122);
          for(let i=0;i<2;i++)bend(.369+i*.049,.111,513,172,.041,.009,side(i));
          break;
        case 'xSaint':
          bell(.046,411,.039,.442,pan,.997);
          for(const [i,dt] of [.209,.262,.321].entries()){
            bell(dt,[1401,1064,1830][i],.032-i*.006,.217,side(i));
            cloth(dt+.06,.161,.083-i*.014,side(i));
          }
          break;
        case 'xNobody':
          for(let i=0;i<2;i++)cloth(.019+i*.069,.252,.128,side(i),true);
          sweep(S,at(.104),.263/rate,1180,397,134,.166*level,pan,.83,1.64);
          bend(.358,.122,321,74,.061,.008);
          tick(.371,2670,.126);
          break;
        case 'xStranger':
          bell(.06,717,.034,.181,pan,.81);
          crack(S,at(.23),3580,.183*level,pan);
          bell(.247,1620,.026,.127,side(1));
          bell(.278,1269,.021,.132,side(0));
          bend(.324,.231,913,2130,.032,.098,side(1));
          break;
        case 'xLancer':
          tick(.117,2190,.156);
          bell(.14,376,.046,.26,pan,.82);
          for(const [i,dt] of [.203,.233,.278,.341].entries()){
            cloth(dt,.138,.099-i*.009,side(i));
            tick(dt,2490-271*i,.097-i*.012,side(i));
          }
          break;
        case 'xBearer':
          S.scrape(at(.023),{dur:.163/rate,f0:1770,f1:503,flutter:63,q:2.27,gain:.128*level,pan});
          bell(.142,1170,.032,.216,pan,.9);
          for(const [i,dt] of [.238,.314,.371,.408,.481].entries())
            drop(dt,[971,621,819,563,437][i],.045-.004*i,side(i));
          break;

        case 'xGlass':
          sweep(S,at(.037),.212/rate,530,2770,1340,.106*level,-pan,.5,2.09);
          bell(.118,1260,.038,.199);
          for(const [i,dt] of [.292,.327,.389,.441].entries()) {
            tick(dt,3670-269*i,.147-i*.025,side(i));
            bell(dt,[983,1710,1370,2174][i],.029-.004*i,.131,side(i));
          }
          break;
        case 'xTailor':
          cloth(.071,.19,.104,pan,true);
          tick(.274,2420,.141);
          bend(.281,.107,774,136,.055,.003);
          for(let i=0;i<2;i++)hiss(.301+i*.056,.205,1380,4610,.126,.032,side(i));
          break;
        case 'xRod':
          for(const [i,dt] of [.128,.172,.246].entries()) {
            tick(dt,3810,.136,side(i));
            bend(dt,.057,862-i*74,157,.037,.005,side(i));
          }
          S.scrape(at(.242),{f0:1250,f1:142,flutter:103,q:1.24,dur:.112/rate,gain:.151*level,pan});
          cloth(.329,.226,.148);
          break;
        case 'xTicket':
          // A tiny carriage rattling past and a steam whistle losing air.
          for(let i=0;i<4;i++) {
            const dt=.043+.098*i;
            tick(dt,971-71*i,.148-.019*i,side(i));
            tick(dt+.029,1260-71*i,.127-.015*i,side(i));
          }
          hiss(.061,.411,1020,281,.132,.069);
          hiss(.102,.367,3170,1130,.097,.063);
          bend(.112,.347,726,531,.041,.046);
          break;
        case 'xClerk':
          for(let i=0;i<2;i++)bell(.074+.149*i,698-i*99,.034,.169,side(i),.93);
          S.fire(at(.222),{f0:221,fp:1780,f1:152,attack:.094/rate,dur:.213/rate,gain:.153*level,pan});
          hiss(.354,.187,3220,782,.152,.018);
          break;
        case 'xHost':
          hiss(.086,.211,410,1540,.124,.082);
          bell(.182,973,.031,.183,pan,.87);
          bell(.318,720,.048,.225,side(1));
          tick(.319,1740,.154);
          for(let i=0;i<3;i++)drop(.349+.054*i,331+i*89,.046-.006*i,side(i));
          break;
        case 'xJuggler':
          for(let i=0;i<2;i++) {
            cloth(.079+i*.031,.25,.122,side(i),true);
            wood(S,at(.337+i*.018),side(i),.091*level,.71);
          }
          tick(.419,2820,.127);
          bend(.421,.116,428,97,.047,.004);
          break;
        case 'xHoard':
          hiss(.031,.31,487,156,.159,.103);
          bend(.154,.22,212,86,.05,.082);
          for(let i=0;i<5;i++)
            bell(.294+.02*i+.006*i*i,1090+(i*347)%607,.028-.003*i,.109,side(i));
          break;
        case 'xAsOne':
          for(let i=0;i<3;i++) {
            const dt=.079+.12*i;
            cloth(dt,.116,.111-.014*i,side(i));
            hiss(dt+.019,.129,1690,371,.108-.013*i,.019,side(i+1));
          }
          for(const m of [-1,1])sweep(S,at(.349),.199/rate,593,2680,1160,.091*level,m*.61,.36,1.67);
          break;

        case 'xAdmirals':
          S.scrape(at(.043),{dur:.206/rate,f0:335,f1:769,flutter:25,q:1.8,gain:.147*level,pan});
          wood(S,at(.245),pan,.152*level,1.07);
          crack(S,at(.261),1910,.148*level,pan);
          hiss(.326,.243,1240,163,.174,.073);
          drop(.433,277,.046,side(0));
          break;
        case 'xAnchor':
          tick(.197,2310,.147);
          bell(.207,561,.036,.104);
          bell(.336,407,.052,.229,pan,.992);
          for(let i=0;i<2;i++)hiss(.425+.019*i,.119,1480+i*729,437,.121,.013,side(i));
          break;
        case 'xWash':
          for(let i=0;i<2;i++) {
            wood(S,at(.181+.061*i),side(i),.124*level,.56);
            tick(.193+.061*i,2790-891*i,.113,side(i));
          }
          cloth(.259,.184,.117,pan,true);
          cloth(.377,.158,.126,side(1));
          break;
        case 'xEight':
          for(let i=0;i<2;i++)hiss(.074+i*.104,.213,790,219,.169,.063,side(i));
          // A distant gull, narrow and breathy over the fading oars.
          bend(.271,.271,1410,722,.036,.059,side(1));
          hiss(.284,.269,1960,840,.094,.053,side(1));
          break;
        case 'xTwo':
          bell(.115,1284,.033,.271,side(0),.918);
          S.fire(at(.124),{f0:297,fp:1490,f1:143,dur:.224/rate,attack:.067/rate,gain:.157*level,pan:side(1)});
          sweep(S,at(.235),.289/rate,481,3110,730,.118*level,pan,.351,1.76);
          bell(.337,704,.034,.233,pan,1.07);
          break;
        case 's6':
          S.fire(at(.026),{f0:854,fp:1430,f1:79,dur:.291/rate,attack:.092/rate,gain:.173*level,pan});
          bend(.144,.209,184,68,.052,.046);
          for(const [i,dt] of [.344,.379,.426,.491].entries())
            crack(S,at(dt),1180-186*i,.155-.021*i,side(i));
          break;
        case 's5':
          S.scrape(at(.06),{dur:.192/rate,f0:739,f1:196,flutter:36,q:1.02,gain:.173*level,pan});
          wood(S,at(.203),pan,.112*level,1.27);
          bell(.386,839,.046,.19,pan,.71);
          crack(S,at(.394),2860,.172*level,pan);
          break;
        case 'c4':
          cloth(.058,.18,.112,pan,true);
          for(let i=0;i<4;i++)tick(.222+.014*i,1730+i*363,.135-.012*i,side(i));
          hiss(.274,.264,1260,162,.179,.059);
          for(let i=0;i<3;i++)tick(.359+.054*i,2160-i*384,.081-.011*i,side(i));
          break;
        case 'xGlutton':
          hiss(.076,.288,384,157,.161,.147);
          bolt(S,at(.311),pan,.142*level,1.03);
          hiss(.404,.151,2360,574,.12,.024);
          break;
      }
    },
    tpClashReward(S,t,cue) {
      const {kind,span=0,pan=0}=typeof cue==='string'?{kind:cue}:(cue||{});
      if(kind==='chain') {
        crack(S,t,3260,.289);metal(S,t,1170,.029,.37,.326);
      } else {
        if(span>0) {
          // A single ember returning to the badge. The catch stays on
          // the exact arrival time even when the flight is very short.
          S.fire(t,{dur:span,f0:199,fp:1360,f1:801,gain:.175,peak:.74,attack:.073,pan});
          sweep(S,t,span,222,1260,1680,.155,pan*.34,.84,2.12,.71);
        }
        S.tone(t+span,.196,{f0:357,f1:139,gain:.136,attack:.009,pan});
        S.burst(t+span,{f:2180,q:1.6,dur:.045,gain:.125,air:.16,pan});
        steel(S,t+span,714,.042,.579,pan*.63);
      }
    },
    // Paper, brass, felt. Each of the smaller contacts fits inside its
    // action window. Longer tails are reserved for secured pots and results.
    tpMark(S,t,on) {
      wood(S,t,0,on ? .137 : .106,on ? .9 : 1.05);
      if(on)S.burst(t+.014,{f:1937,dur:.034,gain:.097,pan:.06,air:.07});
    },
    tpFold(S,t,n) {
      for(let i=0;i<n;i++) {
        const a=t+.046*i;
        S.scrape(a,{f0:2240,f1:612,q:1.25,flutter:83,dur:.134,gain:.122});
        sweep(S,a,.203,410,1600,795,.157,(i-1)*.23,.52);
        crack(S,a+.257,919,.157,(i-1)*.23);
      }
    },
    tpLatch(S,t,{pan=0,mine,final,rate=1}={}) {
      // Follow the teeth and leave a breath before the lock drops.
      const d=(final?.229:.337)/rate,air=final?.024:.28;
      sweep(S,t,d,129,733,2180,.346,pan,.66,1.32,air);
      for(const [j,u] of [.024,.305,.532,.69,.801].entries()){
        const a=t+d*u;
        S.burst(a,{f:786+272*j,f1:356+72*j,gain:.217,dur:.038,q:1.16,pan,air});
        S.ring(a,{f:(mine?475:306)+57*j,parts:[1,1.91],gain:.043,
          dur:.045,bend:.87,pan,air});
      }
    },
    tpLock(S,t,{mine,pan=0,final,quiet,rate=1}={}) {
      if(quiet){metal(S,t,mine?617:374,.041,.37,pan);return;}
      slam(S,t,final?.341:.285,mine?97:78,final?.243:.404);
      for(const m of [-1,1]) {
        bolt(S,t+(m<0?0:.012),pan*.54+.34*m,.184,1.14);
        if(mine)splinters(S,t+.056,2280,.47*m,2);
      }
      // The deciding pot also drops a vertical deadbolt.
      if(final) {
        const drop=t+.146/rate;
        sweep(S,t+.056/rate,.09/rate,2410,840,192,.294,0,.62,.91,.18);
        slam(S,drop,.398,64,.486);
        bolt(S,drop+.007,pan*.34,.233,1.41);
        room(S,drop,1250,.163,pan);
      }
      steel(S,t+(final?.146/rate+.008:.006),mine?524:236,.071,mine?.847:.61,pan*.45);
    },
    tpTally(S,t,pan) {
      metal(S,t,1081,.049,.527,pan);
      crack(S,t,2510,.138,pan);
    },
    tpGather(S,t,{win,rate=1}={}) {
      const rising=win===1;
      for(const m of [-1,1]){
        const d=(rising && m<0?.403:.47)/rate;
        sweep(S,t,d,rising?176:1441,rising?849:785,rising?2785:127,.294,.65*m,.8,1.46,1.14);
        S.tone(t+.08,d-.08,{type:'triangle',f0:rising?68:251,f1:rising?268:51,
          gain:.108,attack:d*.59,air:1.03,pan:m*.29});
      }
      if(rising) {
        // The first seal arrives just before the second seats the crest.
        bolt(S,t+.403/rate,-.22,.201,.83);
        crack(S,t+.403/rate,2120,.195,-.22);
      }
    },
    tpVerdict(S,t,{win,quiet,rate=1}={}) {
      const won=win>0,draw=win===0;
      if(quiet) {
        steel(S,t,won?524:draw?330:227,.058,.86,.23);
        return;
      }
      slam(S,t,won?.425:.31,won?91:69,won?.829:.574);
      room(S,t,1212,.218,.66);
      crack(S,t+.013,1678,.36);
      if(won) {
        // The crown seats, then two metal wings open out into the room.
        bolt(S,t,.19,.218,1.14);
        steel(S,t,321,.093,2.27,-.31);
        for(const m of [-1,1]){
          const a=t+(m===1?.072:.05)/rate;
          sweep(S,a,.31/rate,327,2610,680,.267,m*.78,.54,.91,1.16);
          for(const [i,d] of [0,.047,.118,.214].entries()) {
            const p=m*(.16+i*.22);
            S.burst(a+d/rate,{f:2390-284*i,f1:718,dur:.081,gain:.181,q:1.23,pan:p,air:.68});
            S.ring(a+d/rate,{f:846-77*i,parts:[1,2.36],gain:.038,dur:.335,bend:.96,pan:p,air:1});
          }
          steel(S,a+.264/rate,651+m*4,.045,1.51,m*.66);
        }
        // A low echo when both halves reach their stops together.
        wood(S,t+.36/rate,0,.215,1.73);
        sweep(S,t+.349/rate,.78,430,885,131,.226,.42,.19,.86,1.23);
      } else {
        steel(S,t+.03,draw?392:195,.071,1.18,.37);
        S.scrape(t+.08,{dur:.38,f0:812,f1:137,flutter:36,gain:.173,q:1.6});
      }
    },
    tpLaurels(S,t,{rate=1}={}) {
      for(const m of [-1,1]){
        for(const [i,d] of [.0,.071,.159,.211,.339,.52,.714].entries()){
          const p=m*(.24+.095*i);
          metal(S,t+d/rate+(m+1)*.013,872+((i*211+471*m+513)%718),.029/(1+i*.31),.52,p);
        }
        sweep(S,t,.68/rate,2110,4361,710,.098,m*.77,.32,1.21,1.4);
      }
    },
    tpDawn(S,t) {
      for(let j=0;j<3;j++) {
        const a=t+.069*j;
        crack(S,a,1053,.18,(j-1)*.36);
        metal(S,a,415,.035,.43,(j-1)*.36);
      }
      sweep(S,t,.34,95,551,161,.233,.37,.64);
    },
    // The raised cards have very different beginnings. Let their moving
    // parts speak before the existing reveal accent and physical landing.
    tpUnfold(S,t,{id,span}) {
      if(id==='xReaper')return SOUNDS.tpMoonRise(S,t);
      switch(id) {
        case 'xGlass':case 'xBearer':
          for(let j=0;j<4;j++)
            metal(S,t+j*span*.208,(id==='xGlass'?955:538)*(1+.13*j),.021,.37,j%2?.36:-.36);
          sweep(S,t,span,520,1850,850,.175,.14,.7,3.5);
          break;
        case 'xTailor':case 'xSix':case 'xClerk':case 'xTicket': {
          const teeth=id==='xSix'?6:id==='xTailor'?5:3;
          for(let i=0;i<teeth;i++) {
            const a=t+span*(i/teeth), pan=(i%2?1:-1)*.29;
            crack(S,a,id==='xTicket'?2950:1400,.143,pan);
            if(id!=='xTicket')metal(S,a,id==='xClerk'?410:820,.017,.088,pan);
          }
          break;
        }
        case 'xAdmirals':case 'xAnchor':case 'xEight':case 'xWash':
          if(id==='xAnchor') {
            for(let j=0;j<4;j++)metal(S,t+j*.046,354+j*32,.038,.19,j%2?.28:-.28);
          } else if(id==='xAdmirals') {
            crack(S,t,540,.24,.39);crack(S,t+span*.42,480,.24,-.39);
          } else bubbles(S,t,.26,id==='xWash'?753:344,4);
          sweep(S,t,span+.07,232,840,174,.232,.27,.58,1.5);
          break;
        case 'xKnight':case 'xRod':
          for(let j=0;j<4;j++)crack(S,t+j*span*.23,2450+j*431,.162,j%2?.32:-.32);
          sweep(S,t,span,199,1054,3260,.18,.31,.6,3);
          break;
        case 's5':case 's6':case 'c4':case 'xGlutton':
          S.scrape(t,{dur:span,f0:129,f1:624,flutter:id==='c4'?72:28,gain:.228,q:2.2});
          for(let j=0;j<3;j++)crack(S,t+span*j*.29,id==='s6'?812:491,.167,j%2?.35:-.35);
          break;
        case 'xHaru':case 'xSable':case 'xLancer':
          sweep(S,t,span,430,2180,550,.214,-.44,.61);
          metal(S,t+span*.26,id==='xHaru'?1145:id==='xSable'?642:342,.034,.33,.27);
          break;
        case 'xHost':case 'xHoard':case 'xJuggler':case 'xStranger':
          metal(S,t,id==='xHoard'?1132:583,.031,.47,-.34);
          metal(S,t+span*.54,id==='xJuggler'?1270:697,.024,.37,.34);
          break;
        case 'xTwo':
          S.fire(t,{dur:span+.05,f0:142,fp:921,f1:330,gain:.274,peak:.7,attack:.035});
          break;
        case 'xAsOne':case 'xSaint':case 'xNobody':
          for(const m of [-1,1])sweep(S,t+(m+1)*span*.12,span*.88,142,
            id==='xNobody'?350:id==='xSaint'?1140:787,210,.19,m*.52,.56,1.84);
          break;
      }
    },
    // Low air at the reveal, then a cold overtone as the crescent opens.
    tpMoonRise(S,t) {
      sweep(S,t,.56,110,560,94,.41,-.35,.43,1.12);
      S.tone(t,.67,{f0:112,f1:46,gain:.122,attack:.086,air:1});
      S.tone(t,.44,{f0:397,f1:218,gain:.041,attack:.06,air:1.3,pan:-.26});
      S.scrape(t+.044,{dur:.28,f0:910,f1:1740,q:10,flutter:21,gain:.12,air:.7});
    },
    // Time these to the prop contacts in TPFieldSummons. A second cannon,
    // cloche or lance speaks from the other side of the table. These are
    // real-time actions, so new input never waits for the decay of a sound.
    tpReveal(S,t,{id,beat,span}) {
      const right=beat%2===1, pan=right?.37:-.37;
      const rush=(lo,peak,end,d,g,p=pan)=>sweep(S,t,d,lo,peak,end,g,p,.19,1.14,1.14);
      const strike=(f,g=.24,d=.33)=>slam(S,t,g,f,d);
      const glass=(f,g,d,p=pan)=>S.ring(t,{f,gain:g,dur:d,parts:[1,2.34,3.63,4.65],bend:.99,air:1.36,pan:p});
      switch(id){
        case 'xReaper':
          if(!beat) {
            strike(67,.355,.60);
            steel(S,t,382,.064,1.05,.28);
            crack(S,t,1770,.33,pan);
            sweep(S,t,.29*span,1300,306,74,.37,-pan,.43,1.27,1.5);
          } else {
            rush(4500,2360,113,.244,.47,-pan);
            S.scrape(t,{dur:.142,f0:1730,f1:415,q:5,flutter:43,gain:.18});
          }
          break;
        case 'xHaru':
          rush(4900,3600,150,.226,.55,.58);
          steel(S,t+.012,818,.072,1.04,.27);
          crack(S,t+.023,2580,.347);
          sweep(S,t+.082,.46,2310,970,173,.18,-pan,.22,1.3,1.54);
          break;
        case 'xKnight':
          if(!beat) {
            strike(58,.44,.52);
            steel(S,t,256,.092,.81,pan);
            crack(S,t,1710,.53);
          } else thunder(S,t,.48);
          break;
        case 'xSix':
          // Six reports very close together. Keep one shared bass tail.
          S.thump(t,{f0:221,f1:beat===5?54:92,dur:.103,gain:.23});
          crack(S,t,2440-105*beat,.37,pan);
          sweep(S,t,.13,4290,1790,110,.425,pan,.028,.6,.57);
          if(beat===5) {
            strike(65,.26,.35);
            room(S,t,1250,.193,.43);
          }
          break;
        case 'xSable':
          rush(2680,1350,210,.236,.38);
          S.scrape(t,{dur:.177,f0:807,f1:338,q:3,flutter:53,gain:.228});
          for(let i=0;i<3;i++)crack(S,t+.027*i,3570-630*i,.177,-pan);
          if(beat)strike(94,.22);
          break;
        case 'xGlass':
          crack(S,t,3190,.412);
          glass(1230,.068,.87);glass(911,.044,.64,-pan);
          splinters(S,t,3890,.51,5);
          rush(2930,1442,703,.33,.24);
          break;
        case 'xTailor':
          for(let j=0;j<2;j++) {
            const a=t+j*.054;
            S.scrape(a,{dur:.095,f0:2760,f1:983,q:3,flutter:89,gain:.174});
            metal(S,a,1028-j*388,.047,.267,j?pan:-pan);
            crack(S,a,3520-j*810,.282,j?pan:-pan);
          }
          break;
        case 'xRod':
          for(let j=0;j<5;j++){
            const a=t+j*.027;
            crack(S,a,4200-610*j,.246,j%2?pan:-pan);
            S.tone(a,.068,{f0:623+j*121,f1:97,gain:.074,air:.68,pan});
          }
          rush(130,428,69,.283,.338);
          if(beat)strike(75,.21);
          break;
        case 'xTicket':
          S.thump(t,{f0:241,f1:91,dur:.09,gain:.21});
          metal(S,t,830,.037,.17,pan);
          crack(S,t,2430,.27,pan);
          S.scrape(t+.037,{dur:.122,f0:4600,f1:2140,q:2,flutter:55,gain:.189,pan});
          break;
        case 'xClerk':
          for(let i=0;i<3;i++) {
            crack(S,t+i*.041,1780-431*i,.203);
            metal(S,t+.041*i,688-141*i,.042,.216,i%2?pan:-pan);
          }
          S.thump(t+.094,{f0:240,f1:64,dur:.256,gain:.296});
          S.scrape(t,{dur:.17,f0:1420,f1:310,q:4,flutter:40,gain:.097});
          break;
        case 'xHost':
          // A thin, hollow silver lid, then steam escaping from under it.
          metal(S,t,right?810:660,.062,.643,pan);
          sweep(S,t+.033,.32,3240,4470,871,.164,pan,.07,1.62,.82);
          break;
        case 'xJuggler':
          S.fire(t,{dur:.15,f0:461,fp:1650,f1:187,gain:.29,attack:.012,peak:.31});
          glass([795,1153,986][beat],.052,.48);
          S.thump(t,{f0:238,f1:94,dur:.08,gain:.14});break;
        case 'xAdmirals':
          strike(right?59:68,.37,.43);crack(S,t,1530,.51,pan);
          sweep(S,t,.32,3150,1160,53,.47,pan,.04,.61,1.25);
          room(S,t+.051,861,.192,pan);
          break;
        case 'xAnchor':
          strike(69,.35,.52);
          steel(S,t,222,.07,.88,.23);
          for(const m of [-1,1])sweep(S,t+.04,.48,501,2030,87,.32,m*.55,.18,.8,1.3);
          splinters(S,t+.044,1173,.42,4);
          break;
        case 'xEight':
          for(let i=0;i<4;i++) {
            const a=t+i*.027;
            S.burst(a,{dur:.174,f:1135-167*i,q:1.47,gain:.111,pan:i%2?pan:-pan});
          }
          if(!beat)strike(87,.168,.216);
          else bubbles(S,t,.26,360,4);
          rush(1070,854,160,.224,.24);
          break;
        case 'xWash':
          if(!beat){
            crack(S,t,638,.27);rush(1890,914,340,.279,.335);
            S.scrape(t+.016,{dur:.187,f0:912,f1:410,q:1.1,flutter:28,gain:.13});
          }else bubbles(S,t,pan,beat===1?437:713,3);
          break;
        case 'xTwo':
          if(!beat) {
            S.fire(t,{dur:.38,f0:285,fp:1772,f1:122,gain:.25,attack:.03,peak:.56});
            sweep(S,t,.24,640,2830,1290,.237,-pan,.74,2.78);
          } else {
            strike(92,.216,.418);glass(640,.063,.98,0);
            S.tone(t,.412,{f0:338,f1:160,gain:.092,attack:.02,air:1.46});
          }
          break;
        case 's6':
          strike(beat?58:73,.35,.417);
          S.scrape(t,{dur:.239,f0:1130,f1:157,flutter:61,gain:.241,pan});
          splinters(S,t,920,.45,4);
          break;
        case 's5':
          strike(86,.267,.299);metal(S,t,299,.06,.463,pan);
          for(let j=0;j<3;j++)crack(S,t+.038*j,895+210*j,.181,pan);
          if(beat)glass(479,.059,.7,0);
          break;
        case 'c4':
          S.scrape(t,{dur:.38,f0:370,f1:188,flutter:24,q:1.4,gain:.264});
          for(let j=0;j<4;j++) {
            S.thump(t+j*.078,{f0:156,f1:74,gain:.142-j*.016,dur:.113});
            crack(S,t+.011+j*.078,1390-127*j,.136,j%2?pan:-pan);
          }
          break;
        case 'xGlutton':
          if(!beat) {
            metal(S,t,388,.056,.35,pan);
            S.scrape(t,{dur:.203,f0:2070,f1:357,q:3,flutter:56,gain:.204});
          } else {
            strike(64,.333,.457);
            S.fire(t,{dur:.426,f0:540,fp:1802,f1:126,gain:.43,attack:.048,peak:.29});
          }
          break;
        case 'xHoard':
          if(!beat){
            S.scrape(t,{dur:.332,f0:170,f1:385,q:2.1,flutter:31,gain:.208});
            S.tone(t,.31,{f0:143,f1:65,gain:.171});
          } else {
            strike(79,.242);
            for(let i=0;i<8;i++)
              S.ring(t+.014*i+.003*i*i,{parts:[1,2.42,3.88],f:944+((541*i)%892),
                gain:.037-i*.002,dur:.404,air:1.2,pan:i%2?.4:-.4});
          }
          break;
        case 'xAsOne':
          for(const m of [-1,1]){
            metal(S,t+.056*(m+1),m===1?573:392,.054,.704,m*.45);
            sweep(S,t,.397,3120,1060,133,.207,m*.54,.12,.89,1.3);
          }
          strike(73,.241,.396);break;
        case 'xSaint':
          // A breath through a large reverberant vessel. The resonances
          // detune very slightly as the moving brass arm reaches its stop.
          for(const m of [-1,1]) {
            S.ring(t,{f:398+m*3,parts:[1,1.97,3.11,4.58],bend:.984,
              gain:.049,attack:.041,dur:1.37,pan:.38*m,air:1.7});
            sweep(S,t,.58,270,931+m*58,192,.142,.41*m,.28,4.8,1.66);
          }
          strike(99,.167,.392);
          break;
        case 'xNobody':
          if(!beat) {
            sweep(S,t,.416,970,297,130,.43,-pan,.27,2.78,1.41);
            S.tone(t,.39,{f0:145,f1:48,gain:.185,attack:.025});
          }else {
            crack(S,t,2140,.234);rush(2780,1860,198,.19,.251);
          }
          break;
        case 'xStranger':
          if(beat<2) {
            S.fire(t,{dur:.226,f0:1210,fp:1760,f1:454,gain:.198,attack:.017,peak:.28});
            metal(S,t,right?720:883,.041,.49,pan);
          }else rush(1320,2810,371,.315,.17);
          break;
        case 'xLancer':
          strike(right?79:96,.248,.274);
          steel(S,t,right?383:593,.063,.67,pan);
          rush(2700,2180,214,.19,.278);
          break;
        case 'xBearer':
          if(!beat) {strike(73,.267,.332);steel(S,t,327,.058,.438,-pan);}
          else if(beat===1) {rush(1520,3680,572,.28,.294);glass(873,.047,.648);}
          else {crack(S,t,2970,.239);splinters(S,t,3420,.44,4);}
          break;
      }
    },
    tpSettle(S,t,material) {
      // A short tail on the card stock. Leave space for the suit to speak.
      switch(material){
        case 'surf':case 'salvo':case 'bubble':
          sweep(S,t,.235,460,1300,214,.161,.32,.25,.73);
          bubbles(S,t+.04,-.22,322,3);break;
        case 'boulder':case 'magma':case 'furnace':
          slam(S,t,.205,70,.27);splinters(S,t,1092,.27,3);break;
        case 'frost':case 'glass':case 'storm':
          crack(S,t,3170,.156);splinters(S,t,3200,.213,3);break;
        case 'paper':case 'petal':case 'quill':case 'grain':
          S.scrape(t,{dur:.159,f0:2200,f1:801,q:2,flutter:45,gain:.108});break;
        case 'eclipse':case 'night':
          sweep(S,t,.27,672,270,77,.249,.32,.26,2.1,1.21);break;
        case 'coin':case 'steel':case 'clock':case 'thread':
          metal(S,t,692,.023,.426,.28);break;
        default:sweep(S,t,.225,214,655,152,.136,.34,.25,1.55,.98);
      }
    },
    tpBladeReady(S,t,{id,pan,span}) {
      const type=elements[id],end=t+span;
      if(type==='moon') {
        steel(S,t,368,.057,.93,-pan);
        sweep(S,t,.48,126,241,557,.32,.25,.54,1.7);
        sweep(S,t,span*.94,134,1230,320,.39,-pan,.65,2,1.1);
        S.tone(t,.51,{f0:58,f1:135,gain:.133,attack:.29,air:.62});
        S.scrape(t+.042,{dur:.402,f0:740,f1:1840,q:6,flutter:46,gain:.145,air:1,peak:.72});
        // Leave a breath between the drawn steel and the descending blade.
        sweep(S,end-.177,.266,314,2380,133,.69,pan,.585,.85);
        sweep(S,end-.121,.176,1220,5700,441,.22,pan,.57,2);
        return;
      }
      if(type==='powder'||type==='wheel'||type==='shears') {
        const n=type==='powder'?6:type==='wheel'?4:2;
        for(let i=0;i<n;i++) {
          const a=t+span*(.09+.62*i/n);
          crack(S,a,2150-180*i,.24,pan*(i%2?-1:1));
          S.thump(a,{dur:.051,f0:390-i*19,f1:102,gain:.12});
        }
        S.scrape(t,{dur:span*.83,f0:590,f1:2500,q:5,flutter:67,gain:.113});
      } else if(type==='storm') {
        sweep(S,t,span,240,2240,650,.42,-pan,.74,2);
        for(let i=0;i<4;i++)crack(S,t+span*i*.23,4300,.19,i%2?pan:-pan);
      } else if(type==='ghost'||type==='ink'||type==='claws') {
        sweep(S,t,span,610,220,1320,.38,pan,.72,3);
        S.tone(t,span,{f0:242,f1:94,gain:.085,attack:span*.48,air:1});
      } else if(type==='fire') {
        S.fire(t,{dur:span+.06,f0:170,fp:1320,f1:233,gain:.33,peak:.72,attack:.08});
      } else if(type) {
        S.scrape(t,{dur:span*.75,f0:1060,f1:2110,q:5,flutter:53,gain:.112,peak:.58});
        metal(S,t+.018,type==='katana'?1410:820,.026,.41,pan);
      }
      if(type==='powder'||type==='storm')return;
      const size=type ? .193 : .135;
      const brightness=type==='katana'?4210:type==='iron'?970:type==='fire'?630:2130;
      sweep(S,end-size,size+.044,324,brightness,560,type?.39:.29,pan,.69);
    },
    tpBladeStrike(S,t,{id,pan,shield}) {
      const type=elements[id];
      if(shield) {
        slam(S,t,.24,103,.32);metal(S,t,1000,.076,.59,pan);
        crack(S,t,3870,.46);splinters(S,t+.01,4110,pan,5);
        return;
      }
      if(type==='moon') {
        // Steel, a deep tear, and the glassy echo of the vanishing moon.
        slam(S,t,.52,64,.76);
        crack(S,t,2750,.57,pan*.4);
        sweep(S,t,.32,5800,3300,279,.305,-pan,.075,1.16,1.3);
        steel(S,t+.009,422,.089,1.88,pan*.64);
        room(S,t+.035,1710,.225,pan);
        sweep(S,t+.147,.81,223,116,39,.32,-pan,.086,.68,.83);
        sweep(S,t+.067,.46,520,710,89,.235,pan,.2,.76,1.6);
        splinters(S,t+.046,3440,pan,4);
        return;
      }
      if(!type) {
        slam(S,t,.235,102,.246);crack(S,t,2900,.37);
        metal(S,t,1230,.04,.42,pan);
        return;
      }
      const heavy=['storm','powder','iron','fire','wheel'].includes(type);
      slam(S,t,heavy?.404:.275,heavy?74:101,heavy?.54:.34);
      crack(S,t,heavy?1600:3060,.46);
      switch(type) {
        case 'powder':
          sweep(S,t,.36,5800,2980,135,.665,pan,.026,.66,1);
          crack(S,t+.022,2310,.53,-pan);
          room(S,t+.022,1650,.32,pan);
          crack(S,t+.143,822,.37,-pan);
          metal(S,t+.12,1820,.025,.48,pan);
          break;
        case 'storm':
          thunder(S,t,pan);
          break;
        case 'fire':
          S.fire(t,{dur:.46,f0:450,fp:2150,f1:126,gain:.39,attack:.012,peak:.18});
          break;
        case 'ghost':case 'ink':
          sweep(S,t,.42,1170,451,240,.43,pan,.16,2,1.5);
          S.tone(t,.49,{f0:type==='ghost'?520:284,f1:66,gain:.127,attack:.015,air:1.4});
          break;
        case 'shears':case 'twins':case 'claws':
          for(let i=0;i<(type==='claws'?3:2);i++){
            const at=t+i*.043;
            sweep(S,at,.143,5400,2410,750,.29,i?pan:-pan,.14);
            if(type!=='claws')metal(S,at,1290-410*i,.052,.64,i?pan:-pan);
          }
          break;
        case 'paper':
          S.scrape(t,{dur:.236,f0:3800,f1:620,q:1.5,gain:.19,flutter:83});
          break;
        default:
          steel(S,t+.006,type==='katana'?747:346,.078,type==='katana'?1.51:1.11,pan);
          if(type==='iron')for(let i=0;i<3;i++)
            metal(S,t+.083+i*.081,722+142*i,.049-i*.007,.29,pan);
          sweep(S,t,.26,3900,2130,180,.29,pan,.07);
          if(type==='wheel')splinters(S,t,2410,pan,3);
      }
    },
    tpStoneParry(S,t) {
      slam(S,t,.34,81,.4);crack(S,t,760,.54);
      steel(S,t+.012,440,.068,.93,.24);splinters(S,t,2040,.39,4);
    },
    tpHarvestReady(S,t,{id,pan,span}) {
      const moon=id==='xReaper';
      sweep(S,t,span,1190,moon?286:198,994,.43,-pan,.46,2);
      if(moon)steel(S,t,358,.04,.6,-pan);
      sweep(S,t+span-.162,.206,410,1830,152,.45,pan,.7,.9);
    },
    tpVoidPull(S,t,{pan,span}) {
      // Metal catches, the card strains against the hook, then air rushes
      // down the opening. The low impact is cued when the card is gone.
      crack(S,t,2380,.4,pan);
      steel(S,t,477,.055,.83,pan);
      S.thump(t,{dur:.16,f0:180,f1:56,gain:.3});
      S.scrape(t+.056,{dur:span*.82,f0:1350,f1:250,q:4,flutter:29,gain:.19,peak:.42});
      sweep(S,t+.033,span,2370,513,69,.53,-pan,.78,1.24,1.12);
      S.tone(t+.05,span,{type:'triangle',f0:135,f1:37,gain:.15,attack:span*.69,air:.45});
    },
    tpHarvest(S,t,{id,pan}) {
      const moon=id==='xReaper';
      slam(S,t,moon?.4:.307,78,.46);
      crack(S,t,moon?1730:724,.42);
      if(moon)room(S,t,1350,.195,pan);
      // The soul races back the other way, rising to a thin glass shimmer.
      sweep(S,t+.041,moon?.49:.29,195,1540,518,.27,-pan,.72,3,1.45);
      S.tone(t+.06,moon?.56:.418,{f0:440,f1:617,gain:.039,attack:moon?.31:.175,pan:-pan*.6,air:1.48});
    },
    tpSoulHome(S,t) {
      S.thump(t,{f0:214,f1:75,dur:.22,gain:.25});
      steel(S,t,588,.048,1.12,.32);
      sweep(S,t,.26,3310,1790,580,.137,0,.06,2,1.2);
    }
  });
})();
