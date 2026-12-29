'use strict';
// The slot is the origin. Mirror the distance into the open lane, keeping
// the creatures upright and gravity pointing down for both seats.
const TPFieldImpact = (() => {
  const {dot,line,oval,polygon,glint,streak}=TPFieldPixel;
  const {C,seg,h1,glow,dim}=TPBrush;
  const {sin,cos,abs,min,max,PI}=Math;
  const ore=['#170f21','#392636','#815055','#d68f6b','#ffdab0'];
  const heat=['#330c1c','#a72614','#ff6419','#ffb838','#fff8bd'];
  const jade=['#091b20','#1c3f3b','#50806b','#9fc279','#e8ffb7'];
  const gold=['#371322','#82401e','#df8720','#ffd454','#fffacc'];
  const bone=['#221426','#76505a','#c78766','#f4c782','#fff9d9'];
  const iron=['#100d20','#312941','#685974','#b2a0a7','#fff1d2'];
  const rise=(u,a,b)=>1-(1-seg(u,a,b))**3;
  const pulse=(u,a,b)=>sin(PI*seg(u,a,b));
  function pose(side,x,y,s=1,a=0) {
    const c=s*cos(a),d=s*sin(a);
    return (i,j)=>[side*(x+c*i-d*j),y+d*i+c*j];
  }
  const fill=(p,c,...points)=>polygon(points.map(v=>p(...v)),c);
  const edge=(p,c,a,b,x,y,w=1)=>line(...p(a,b),...p(x,y),c,w);
  function spark(u,t,p,x,y,r,K) {
    if(u>=t && u<t+.19)glint(...p(x,y),r*(1-(u-t)/.19)**2,K);
  }
  function rubble(u,start,side,x,y,K,n,seed) {
    for(let j=0;j<n;j++){
      const t=seg(u,start+.053*h1(j,seed),start+.22+.24*h1(j,seed+4));
      if(t<=0 || t>=1)continue;
      const X=x+(h1(j,seed+3)-.5)*(29+101*t);
      const Y=y-(83+148*h1(j,seed+1))*t*(1-t)+21*t*t;
      const size=(1-t*t)*(.26+.92*h1(j,seed+7));
      const p=pose(side,X,Y,size,j+t*8);
      fill(p,K[0],[-4,1],[-2,-4],[4,-2],[2,4],[-2,4]);
      fill(p,K[2],[-3,1],[-1,-3],[3,-2],[1,2]);
      edge(p,K[3],-3,0,-1,-3);
      dot(...p(-1,-3),K[4]);
    }
  }

  // Rockjaw. Two impacts travel down a fault. The far shelf rolls back
  // into the beast's spine before the lower jaw rips free of the crust.
  function s6(u,{side,dir,x,y}) {
    const lift=rise(u,.1,.43),sink=seg(u,.67,.96)**2;
    const slam=pulse(u,.4,.53),roar=pulse(u,.49,.8);
    const base=dir*75+29, width=rise(u,.01,.34)*(1-sink);
    const seam=pose(side,56,base);
    glow(...seam(0,-6),72,heat[2],.84*width);
    // The crack always travels behind the muzzle, even from the dealer.
    if(u>.4) {
      const k=rise(u,.4,.5);
      const path=t=>[x+(side*47-x)*t+5*sin(t*24),y+(base-y)*t];
      for(let i=0;i<7;i++){
        const A=path(min(k,i/7)),B=path(min(k,(i+1)/7));
        line(...A,...B,heat[1],5);line(...A,...B,heat[3],2);
      }
    }
    const fissure=i=>[i*10-60,4*sin(5*i)+i*.74-4];
    for(let j=0;j<12;j++) {
      const [a,b]=fissure(j),[c,d]=fissure(j+1);
      const k=width*min(1,1.6-.2*abs(j-6)),h=14*k;
      fill(seam,ore[0],[a,b-h],[c,d-h],[c,d+h],[a,b+h]);
      fill(seam,heat[2],[a,b-2*k],[c,d-2*k],[c,d+h*.76],[a,b+h*.76]);
      edge(seam,heat[4],a,b+2*k,c,d+2*k,2);
      const H=(15+25*h1(j,7))*k+8*slam;
      fill(seam,ore[1],[a,b-h],[c,d-h],[c+12,d-H],[a+3,b-H*1.22]);
      edge(seam,ore[3],a+3,b-H*1.22,c+12,d-H,2);
      if(j%2)edge(seam,heat[3],a,b-h,a+3,b-H*1.22);
    }
    // A broken row of obsidian spines moving at different depths.
    const mass=lift*(1-sink);
    for(let i=5;i>=0;i--){
      const k=mass*(1-i*.094),X=67+i*8, h=86*k+8*h1(i,6);
      const p=pose(side,X,base-2,1,.08+.04*i);
      fill(p,ore[0],[-16,0],[-8,-h*.79],[16,-h],[7,-h*.42],[13,-2]);
      fill(p,ore[2],[-7,-h*.78],[13,-h+3],[3,-h*.4],[-12,-3]);
      fill(p,ore[1],[13,-h+3],[5,-h*.33],[11,0],[-8,0]);
      edge(p,heat[3],-9,-h*.73,11,-h+2,2);
      edge(p,heat[2],-6,-9,3,-h*.4,2);
    }
    const gape=rise(u,.29,.5)*(1-seg(u,.6,.81)**2);
    const head=pose(side,69-21*mass-7*roar,base-40*mass+6*slam-5*roar,.27+.82*mass,.13*mass-.21*roar);
    const jaw=(i,j)=>head(13+(i-13)*cos(.61*gape)+j*sin(.61*gape),4+j*cos(.61*gape)-(i-13)*sin(.61*gape));
    fill(head,heat[0],[-38,3],[11,-11],[32,9],[8,29],[-36,7+24*gape]);
    if(gape>.08){
      glow(...head(-11,12),28,heat[2],gape);
      fill(head,heat[1],[-29,6],[11,1],[18,9],[-22,10+14*gape]);
      for(let j=0;j<7;j++)edge(head,heat[2+j%2],-17+j*4,9,-26+j*4,8+gape*(18-j),2);
    }
    fill(jaw,ore[0],[-44,-1],[-32,1],[13,-1],[29,6],[-9,17],[-31,16],[-43,10]);
    fill(jaw,ore[2],[-41,2],[16,2],[-13,13],[-32,13],[-40,9]);
    edge(jaw,heat[3],-38,7,-6,6,2);
    for(let j=0;j<6;j++) {
      const i=-36+j*7,L=j===0?12:6+j%3;
      fill(jaw,bone[1],[i,3],[i-1,-L],[i+6,2]);
      edge(jaw,bone[4],i,1,i-1,-L,2);
      fill(head,bone[2],[i+1,-2],[i+8,-1],[i+2,9-j*.5]);
      edge(head,bone[4],i+1,-1,i+2,9-j*.5,2);
    }
    fill(head,ore[0],[-46,-9],[-39,-17],[-22,-16],[-9,-32],[32,-38],[43,-15],[29,9],[12,13],[3,1],[-42,4]);
    fill(head,ore[2],[-43,-9],[-38,-15],[-19,-14],[-4,-31],[26,-34],[40,-15],[12,10],[3,-2],[-39,1]);
    fill(head,ore[1],[-43,-7],[-17,-10],[-5,-16],[21,-32],[40,-16],[26,8],[6,-3],[-40,1]);
    fill(head,heat[1],[-20,-10],[9,-23],[-3,-8]);
    fill(head,heat[3],[-16,-11],[5,-19],[-4,-10]);
    edge(head,heat[4],-12,-12,-4,-13,2);
    edge(head,ore[4],-40,-15,-21,-15,2);
    edge(head,ore[0],-38,-9,-33,-10,3);
    for(let j=0;j<3;j++){
      const p=(i,b)=>head(6+7*j+i,-22+11*j+b);
      fill(p,ore[0],[-3,5],[13,-8],[37,-17],[22,1],[6,11]);
      fill(p,ore[2],[-1,4],[13,-6],[32,-14],[7,7]);
      edge(p,ore[3],0,3,29,-13,2);
      edge(p,heat[2],7,8,22,0,2);
      edge(p,heat[4],7,8,13,5);
    }
    spark(u,.4,head,-10,-12,16,heat);
    spark(u,.5,head,-23,12,25,heat);
    rubble(u,.4,side,76,base,ore,18,10);
    rubble(u,.5,side,32,base+6,heat,16,27);
  }

  // Sparring Golem. A single foreshortened arm comes off the rack.
  // The chain runs out at contact, snaps taut and whips the fist back.
  function s5(u,{side,dir,x,y}) {
    const strike=seg(u,.19,.39)**3,bounce=rise(u,.39,.48),returning=seg(u,.57,.94)**2;
    const travel=strike-.16*bounce-.84*returning;
    const X=86-66*travel,Y=dir*(110-82*travel);
    const q=pose(side,X,Y,(.46+.72*strike-.21*bounce)*(1-.8*returning),dir<0?.62:PI-.62);
    const mark=pose(side,21,dir*32);
    const charge=rise(u,0,.19),blast=pulse(u,.39,.7);
    for(const [r,c] of [[34,jade[0]],[32,jade[3]],[26,jade[2]],[10,jade[4]]]){
      oval(...mark(0,0),r*charge+22*blast,r*.52*charge+10*blast,c,2);
    }
    // Metal links follow a slack curve until the chain arrests the blow.
    const [endX,endY]=q(6,-43),slack=19*(1-travel)+11*pulse(u,.48,.64);
    let last;
    for(let i=0;i<13;i++){
      const t=i/12,X=side*112*(1-t)+endX*t,Y=dir*123*(1-t)+endY*t+slack*sin(t*PI);
      const r=2+3*t;
      if(last){
        line(...last,X,Y,iron[0],3);
        line(...last,X,Y,iron[3]);
      }
      last=[X,Y];
      oval(X,Y,r+1,i%2?r+1:2,iron[0],3);
      oval(X,Y,r,i%2?r:1,iron[2],2);
      edge(pose(1,X,Y),iron[4],-r+1,-1,-r+3,-2);
    }
    if(u>.24&&u<.55)for(let j=0;j<8;j++){
      const i=j*9-32;
      streak(...q(i,-64+8*sin(j)),...q(i,11),2.4*pulse(u,.24,.55),C.jade);
    }
    glow(...q(0,-12),52,C.jade[2],.71);
    // Chiselled wrist, copper bracing and the luminous core.
    fill(q,jade[0],[-22,-3],[-16,-53],[14,-57],[22,-3]);
    fill(q,jade[1],[-19,-4],[-15,-51],[12,-54],[17,-10]);
    for(let j=0;j<5;j++) {
      const i=-14+6*j;
      edge(q,jade[j%2?3:2],i,-51,i*1.3,-15,3);
      edge(q,jade[0],i+2,-51,i*1.3+2,-15);
    }
    for(let j=0;j<2;j++) {
      const b=-52+25*j,w=18+4*j;
      fill(q,gold[0],[-w,b],[w,b-2],[w+2,b+7],[0,b+13],[-w-2,b+9]);
      fill(q,gold[2],[-w+1,b+2],[w-1,b],[w,b+6],[0,b+10],[-w,b+7]);
      edge(q,gold[4],-w,b+2,w-1,b,2);
      edge(q,gold[1],0,b+9,w,b+5,3);
    }
    fill(q,jade[0],[-28,2],[-21,-23],[19,-26],[33,1],[24,24],[-21,23]);
    fill(q,jade[1],[-26,2],[-20,-20],[18,-23],[30,2],[23,21],[-20,21]);
    for(const [r,k] of [[13,0],[11,3],[9,1],[6,2],[3,4]])
      fill(q,k===2?C.jade[k]:gold[k],[-r,-12],[0,-12-r],[r,-12],[0,-12+r]);
    for(let j=3;j>=0;j--) {
      const p=(i,b)=>q(i-22+14*j,b-abs(j-1.5)*4+2*blast*j);
      fill(p,jade[0],[-8,-1],[3,-4],[9,6],[7,26],[0,32],[-9,27]);
      fill(p,jade[2],[-7,1],[2,-2],[7,7],[6,24],[0,29],[-7,25]);
      fill(p,jade[1],[2,-2],[7,7],[6,24],[1,27],[3,10]);
      fill(p,jade[3],[-7,17],[3,16],[5,23],[0,28],[-7,24]);
      edge(p,jade[4],-6,18,-5,24,2);
      edge(p,jade[0],-6,9,3,11,2);
      edge(p,jade[3],-6,2,1,0,2);
      edge(p,jade[4],-5,17,1,17);
      for(let k=0;k<3;k++)edge(p,jade[k+1],-5+k*3,18,-6+k*3,14-h1(j,k)*7);
    }
    fill(q,jade[0],[-19,-16],[-5,-10],[-10,4],[-29,16],[-35,10],[-33,-5]);
    fill(q,jade[2],[-20,-13],[-8,-9],[-13,3],[-28,13],[-32,9],[-31,-3]);
    edge(q,jade[4],-30,-3,-19,-12,2);
    edge(q,jade[3],-31,5,-12,-3,2);
    if(u>=.39) {
      glow(x,y,49,C.jade[2],blast);
      const r=rise(u,.39,.7);
      for(let i=0;i<11;i++){
        const a=i*2.4;
        streak(...mark(12*cos(a),9*sin(a)),...mark(56*cos(a)*r,32*sin(a)*r),3*blast,C.jade);
      }
      rubble(u,.39,side,33,dir*38,jade,20,29);
    }
    spark(u,.39,mark,6,0,23,C.jade);
    spark(u,.48,q,0,-12,15,gold);
  }

  // Millstone Man. A single distant windmill drives a runner through
  // ripe grain. Loose kernels jump before the wheel and flour follows it.
  function c4(u,{side,dir,x,y}) {
    const grow=rise(u,.02,.28),stop=seg(u,.68,.95)**2;
    const ax=78+14*stop,ay=dir<0?-83+17*(1-grow):47+17*(1-grow);
    const mill=pose(side,ax,ay,grow*(1-.33*stop));
    const spin=-u*2.7-1.8*rise(u,.31,.73);
    if(grow>0) {
      glow(...mill(0,-6),57,gold[2],.54*grow);
      fill(mill,ore[0],[-9,-6],[13,-6],[26,48],[-21,48]);
      fill(mill,bone[3],[-8,-5],[11,-5],[23,46],[-19,46]);
      fill(mill,bone[2],[6,-5],[11,-5],[23,46],[12,46]);
      fill(mill,ore[0],[-17,0],[-14,-15],[1,-28],[18,-14],[21,0]);
      fill(mill,heat[1],[-14,-3],[-12,-14],[1,-25],[16,-13],[18,-3]);
      edge(mill,heat[3],-13,-14,0,-25,2);
      edge(mill,ore[1],-14,2,16,2,2);
      for(let j=0;j<4;j++) {
        edge(mill,ore[2],-10-j,9+8*j,-6-j,9+8*j);
        edge(mill,bone[4],-9-j,10+8*j,-6-j,10+8*j);
      }
      edge(mill,ore[1],-3,46,-3,33,9);
      edge(mill,gold[0],-3,46,-3,34,6);
      edge(mill,ore[0],4,14,4,21,5);
      edge(mill,gold[4],4,15,4,19,2);
      for(let j=0;j<4;j++){
        const a=spin+j*PI/2,c=cos(a),s=sin(a);
        const p=(i,b)=>mill(c*i-s*b,s*i+c*b);
        fill(p,ore[0],[7,-2],[39,-3],[39,10],[8,5]);
        fill(p,bone[3],[9,0],[37,-1],[37,8],[9,4]);
        for(let i=12;i<38;i+=5)edge(p,ore[2],i,0,i,2+i*.16);
        edge(p,ore[1],0,0,40,-1,3);
        edge(p,bone[4],0,-1,40,-2);
        edge(p,bone[4],10,4,37,8);
      }
      for(const [r,k] of [[6,0],[4,2],[2,4]])oval(...mill(0,0),r*grow,r*grow,gold[k]);
    }
    const row=dir<0?-44:68;
    const roll=seg(u,.13,.76),X=116-112*rise(u,.13,.85),Y=row-11*pulse(u,.14,.44)+3*pulse(u,.44,.53);
    const ground=Y+26;
    for(let j=0;j<15;j++) {
      const a=12+j*7,b=row+27+4*sin(j*6.7);
      const t=seg(a-X,-2,20);
      const size=rise(u,.1*h1(j,12),.22+.09*h1(j,4))*(1-stop);
      const stem=pose(side,a,b,size,1.35*t-.29+.17*sin(j+u*8));
      const h=17+20*h1(j,17);
      edge(stem,gold[1],0,0,1,-h,2);edge(stem,gold[3],1,0,2,-h);
      fill(stem,gold[2],[0,-4],[-7,-14],[-3,-13],[1,-9]);
      for(let i=0;i<6;i++){
        const m=i%2?-1:1;
        edge(stem,gold[1],1,-h+10-i*2,1+m*4,-h+6-i*2,3);
        edge(stem,gold[3],1,-h+9-i*2,1+m*4,-h+5-i*2,2);
        dot(...stem(1+m*4,-h+5-i*2),gold[4]);
      }
    }
    // Flour in the wake, lit on top and grey at ground level.
    for(let j=0;j<22;j++){
      const t=seg(u,.22+.24*h1(j,1),.63+.31*h1(j,6));
      if(t<=0 || t>=1)continue;
      const r=(4+11*h1(j,9))*sin(t*PI);
      const a=side*min(121,X+11+79*t*h1(j,4)),b=ground-68*t*t*h1(j,8);
      dim(.8*(1-t),()=>{
        oval(a,b,r,r*.82,bone[2]);
        oval(a,b-r*.24,r*.93,r*.71,bone[4]);
      });
    }
    const radius=grow*(1-stop)*(1+.15*pulse(u,.38,.53)),wheel=pose(side,X,Y,radius,-5*roll);
    if(radius>.04) {
      for(const [dx,r,j] of [[8,29,0],[7,28,1],[4,28,2],[0,29,0],[0,27,3],[0,24,1],[0,22,2],[0,11,1],[0,9,3],[0,7,0]])
        oval(side*(X+dx),Y,r*radius,r*radius,iron[j]);
      for(let j=0;j<14;j++) {
        const a=j*PI/7,c=cos(a),s=sin(a);
        const p=(d,b)=>wheel(c*d-s*b,s*d+c*b);
        edge(p,iron[0],11,0,24,5,2);edge(p,iron[4],11,-1,24,4);
        edge(p,iron[3],16,5,20,7);
        if(!(j%2))dot(...p(25,0),gold[4]);
      }
      fill(wheel,gold[2],[-5,-5],[5,-5],[5,5],[-5,5]);
      edge(wheel,gold[4],-4,-5,4,-5,2);
      edge(wheel,ore[1],0,-2,0,2,4);
      if(u>.44)streak(side*X,Y,x,y,3*pulse(u,.44,.78),gold);
      spark(u,.44,wheel,0,0,22,gold);
    }
    for(let i=0;i<32;i++){
      const k=seg(u,.37+.16*h1(i,4),.67+.32*h1(i,12));
      if(k<=0||k>=1)continue;
      const a=side*(20+95*k*h1(i,3)),b=row+13-(86+198*h1(i,7))*k*(1-k);
      line(a,b,a+side*3,b+3*sin(i+13*k),k<.52?gold[4]:gold[3],2);
    }
  }

  // Glutton. Sword, shield and axe tumble edge-on through a furnace
  // throat. The upper and lower iron jaws interlock on the last beat.
  function scrap(u,j,side,X,Y) {
    const t=seg(u,.008+j*.056,.32+j*.045);
    if(t<=0||t>=1)return;
    const a=3.8*t+j*2.45,r=(1-t*t)*64;
    const x=X+cos(a)*r,y=Y+sin(a)*r*.92;
    const s=(.58+.6*pulse(t,0,.91))*(1-seg(t,.78,1));
    const p=pose(side,x,y,s,a*1.3);
    const K=t>.69?heat:C.steel;
    if(j%3===1){
      fill(p,K[0],[-10,-9],[0,-13],[10,-9],[8,6],[0,14],[-8,6]);
      fill(p,gold[2],[-8,-8],[0,-11],[8,-8],[7,5],[0,12],[-7,5]);
      fill(p,K[1],[-6,-7],[0,-9],[6,-7],[5,4],[0,9],[-5,4]);
      fill(p,K[2],[0,-9],[6,-7],[5,4],[0,9]);
      edge(p,gold[4],-4,-2,4,-2,2);edge(p,gold[4],0,-6,0,5,2);
    } else if(j%3===0) {
      fill(p,K[0],[-4,7],[-4,-8],[0,-16],[4,-8],[4,7]);
      fill(p,K[2],[-3,7],[-3,-7],[0,-14],[3,-7],[3,7]);
      edge(p,K[4],0,-12,0,6,2);
      edge(p,bone[1],0,6,0,16,4);
      edge(p,gold[2],-7,6,7,6,4);edge(p,gold[4],-6,5,6,5);
    } else {
      edge(p,ore[0],0,-12,0,15,5);edge(p,bone[2],0,-12,0,15,2);
      fill(p,K[0],[-6,-10],[4,-10],[11,-14],[14,4],[6,1],[-7,-2]);
      fill(p,K[2],[-5,-9],[4,-9],[10,-12],[12,2],[6,-1],[-5,-3]);
      edge(p,K[4],9,-11,11,1,2);edge(p,gold[3],-2,-10,-2,-2,3);
    }
  }
  function xGlutton(u,{side,dir,x,y}) {
    const wind=rise(u,.01,.25),bite=seg(u,.41,.55)**3,blow=pulse(u,.55,.85);
    const returnToCard=seg(u,.68,.96)**2;
    const X=63-18*bite-36*returnToCard,Y=dir*(82-8*bite-57*returnToCard);
    const s=wind*(1+.11*blow-.88*returnToCard);
    if(s<=0)return;
    const p=pose(side,X,Y,s,-.18+.2*bite+.17*blow);
    const spread=8+26*rise(u,.09,.33)-32*bite;
    const lower=(i,b)=>p(i,b+spread),upper=(i,b)=>p(i,b-spread);
    glow(...p(0,0),70*s,heat[2],.9);
    for(const [r,j] of [[50,0],[46,1],[41,2],[39,0]])oval(...p(0,0),r*s,(spread+14)*s,j===2?heat[2]:iron[j]);
    if(bite<1) {
      const r=25*wind*(1-bite);
      for(let j=0;j<3;j++){
        let old;
        for(let i=0;i<24;i++) {
          const a=u*15+j*2*PI/3+i*.19;
          const pt=p(cos(a)*r*(1.45-.058*i),sin(a)*r*(1.05-.04*i));
          if(old)line(...old,...pt,heat[1+Math.floor(i/7)],1+(i%16)/5);
          old=pt;
        }
      }
      for(let i=0;i<6;i++)scrap(u,i,side,X,Y);
    }
    // Staggered tooth heights let the long canines close first.
    for(let i=0;i<9;i++) {
      const a=-36+i*8.5,h=i===1||i===7?20:10+3*(i%2);
      fill(upper,heat[0],[a-1,-3],[a+9,-4],[a+3,h+3]);
      fill(upper,bone[2],[a,-2],[a+8,-3],[a+3,h+1]);
      edge(upper,bone[4],a+1,0,a+3,h,2);
      fill(lower,bone[2],[a+4,3],[a+10,3],[a+8,2-h*.77]);
      edge(lower,bone[4],a+5,1,a+8,2-h*.77);
    }
    fill(lower,iron[0],[-47,-12],[-34,0],[28,-2],[46,-13],[41,13],[19,24],[-28,19]);
    fill(lower,iron[2],[-44,-7],[-34,3],[30,1],[44,-9],[38,11],[18,20],[-26,16]);
    fill(lower,iron[1],[-42,-4],[-32,7],[30,5],[41,-5],[33,9],[7,17],[-22,15]);
    edge(lower,gold[3],-33,3,30,1,2);
    fill(upper,iron[0],[-51,5],[-42,-21],[-22,-30],[9,-25],[30,-31],[49,-10],[48,6],[23,2],[-27,4]);
    fill(upper,iron[2],[-48,2],[-39,-19],[-20,-27],[10,-21],[29,-28],[45,-10],[45,4],[20,-1],[-27,2]);
    fill(upper,iron[1],[-46,2],[-29,-13],[4,-18],[39,-15],[45,3],[16,-3]);
    fill(upper,heat[0],[-32,-18],[29,-17],[19,-5],[-13,-3]);
    fill(upper,heat[2],[-25,-16],[25,-15],[17,-7],[-11,-5]);
    edge(upper,heat[4],-15,-13,19,-13,3);
    edge(upper,iron[0],6,-16,5,-7,5);
    edge(upper,iron[4],-36,-21,-19,-27,2);
    for(let i=0;i<7;i++){
      const a=-30+i*10;
      edge(lower,heat[2],a,7,a+2,11,2);
      dot(...lower(a,8),heat[4]);
    }
    if(u>.55) {
      spark(u,.55,p,0,0,32,heat);
      streak(...p(0,6),x,y,9*blow,heat);
      for(let i=0;i<22;i++){
        const t=seg(u,.55,.69+.28*h1(i,53)),a=i*2.4;
        if(t>=1)continue;
        const r=43+38*h1(i,4);
        const pt=p(cos(a)*r*t,sin(a)*r*t-24*t*t);
        streak(...p(cos(a)*r*t*.72,sin(a)*r*t*.72-19*t*t),...pt,2*(1-t),heat);
      }
    }
  }

  function coin(x,y,r,f) {
    const h=max(.5,r*abs(cos(f)));
    oval(x,y,r+1,h+1,gold[0]);oval(x,y,r,h,gold[2]);
    oval(x,y-1,r,h,gold[3],1);
    line(x-r*.7,y-h*.6,x,y-h-1,gold[4]);
  }
  // Hoard Keeper. A bronze tail coils behind the gold. The plated neck
  // reaches over it, tracks the airborne jewel, then dives to claim it.
  function xHoard(u,{side,dir,x,y}) {
    const wake=rise(u,.06,.41),close=seg(u,.48,.73)**2,exit=seg(u,.7,.98)**2;
    const pile=rise(u,0,.29)*(1-exit),base=dir*67+43;
    const X=77-46*wake+15*close,Y=base-24-56*wake+38*close+24*exit;
    const m=pose(side,65,base);
    glow(...m(0,-13),62,gold[2],.73*pile);
    // Receding tail and far wing, the sails folding in behind the neck.
    const wing=pose(side,86,base-22,.2+.8*wake*(1-close*.65),-.12*close);
    fill(wing,iron[0],[-4,9],[-18,-61],[1,-99],[15,-75],[28,-66],[38,-28],[21,-33],[19,-9]);
    fill(wing,ore[1],[-1,1],[-16,-59],[1,-93],[13,-72],[25,-64],[35,-32],[20,-36],[16,-15]);
    fill(wing,ore[2],[1,-93],[12,-70],[22,-60],[9,-66],[7,-42]);
    edge(wing,gold[3],0,-93,-16,-60,2);
    edge(wing,bone[3],1,-91,15,-70,2);
    edge(wing,ore[3],3,-74,20,-35,2);
    edge(wing,ore[2],1,-78,12,-23,2);
    const curl=14*sin(7*u);
    for(let j=18;j>=0;j--){
      const t=j/18,v=1-t;
      const a=v*v*v*X+3*v*v*t*(X+69)+3*v*t*t*(63+curl)+90*t**3;
      const b=v*v*v*Y+3*v*v*t*(Y-33)+3*v*t*t*(base-4)+base*t**3;
      const p=pose(side,a,b,.82+.28*t,.11+1.3*v*v);
      const spine=15+9*sin(t*PI);
      fill(p,iron[0],[0,-6],[spine,-18],[14,1],[10,8],[-11,7],[-12,-5]);
      fill(p,bone[2],[4,-4],[spine-3,-14],[11,0]);
      fill(p,iron[1],[0,-7],[13,-4],[11,6],[-3,8],[-11,5],[-12,-4]);
      fill(p,iron[2],[0,-7],[10,-4],[0,3],[-8,-2]);
      edge(p,bone[3],1,3,11,-4,2);
      edge(p,bone[2],-12,-4,-9,4,3);
      edge(p,gold[4],-9,4,-4,4);
    }
    oval(...m(0,0),61*pile,8*pile,ore[0]);
    for(let j=0;j<7;j++){
      const n=6+2*j;
      for(let i=0;i<n;i++){
        const a=(i-(n-1)/2)*6, b=(-35+5.4*j+4*h1(i,j))*pile;
        coin(...m(a*pile,b),3.6*pile,1.13+j*3.09+i*.1);
      }
    }
    const flight=pulse(u,.38,.81),ruby=pose(side,53+8*flight,base-28-35*flight,.81+.32*flight,.3*sin(u*11));
    for(const [r,k] of [[13,gold[0]],[11,gold[3]],[9,C.red[1]],[7,C.red[2]]])
      fill(ruby,k,[-r,0],[-r*.44,-r],[r*.51,-r],[r,0],[0,r*1.24]);
    fill(ruby,C.red[3],[-8,-1],[-4,-9],[0,-1],[-1,9]);
    edge(ruby,C.red[4],-5,-7,3,-7,2);
    // The ivory brow breaks the gold outline when the eye opens.
    const head=pose(side,X,Y,(.37+.66*wake)*(1-.75*exit),-.15-.46*close+.15*sin(11*u));
    const bite=pulse(u,.47,.74);
    fill(head,iron[0],[-26,6],[-12,0],[0,-19],[18,-12],[22,5],[10,15],[-18,19]);
    fill(head,iron[2],[-24,7],[-12,3],[1,-16],[16,-10],[20,5],[8,13],[-17,16]);
    fill(head,iron[1],[-24,9],[-6,4],[10,-13],[17,3],[6,15],[-18,16]);
    for(let j=0;j<3;j++){
      const p=(a,b)=>head(a+12+j*3,b-11+j*8);
      fill(p,iron[0],[-9,3],[26,-13],[12,2],[0,8]);
      fill(p,bone[2],[-7,3],[22,-10],[9,1],[0,6]);
      edge(p,bone[4],-4,2,21,-10,2);
    }
    fill(head,iron[0],[-4,-11],[7,-34],[12,-26],[34,-35],[19,-17],[7,-12]);
    fill(head,bone[2],[-2,-12],[7,-29],[11,-23],[30,-32],[17,-19],[6,-14]);
    edge(head,bone[4],11,-23,29,-31,2);
    edge(head,gold[3],8,-21,13,-15,3);
    const jaw=(i,j)=>head(i,j+bite*max(0,6-i)*.42);
    fill(jaw,iron[0],[-23,13],[8,9],[6,18],[-18,22]);
    edge(jaw,bone[3],-18,19,4,14,2);
    for(let i=0;i<4;i++)fill(head,bone[4],[-20+i*5,12],[-16+i*5,11],[-18+i*5,17]);
    fill(head,gold[3],[-9,1],[8,-7],[1,2],[-5,3]);
    edge(head,heat[0],0,-3,-1,2,2);
    edge(head,bone[4],-10,0,7,-9,2);
    edge(head,iron[0],-21,9,-18,8,2);
    spark(u,.4,head,-3,1,16,gold);
    spark(u,.48,ruby,-4,-7,22,C.red);
    for(let i=0;i<18;i++){
      const f=seg(u,.43+h1(i,19)*.13,.75+.2*h1(i,7));
      if(f<=0||f>=1)continue;
      const a=side*(59+(h1(i,4)-.5)*(42+92*f)), b=base-22-(90+195*h1(i,8))*f*(1-f)+22*f;
      const r=(2+2*h1(i,9))*(1-seg(f,.8,1));
      if(r>.45)coin(a,b,r,i+f*(7+10*h1(i,1)));
      if(i%5===1)spark(f,.28,pose(1,a,b),0,0,8,gold);
    }
    if(u>.69)streak(...ruby(0,0),x,y,5*pulse(u,.69,.94),gold);
  }
  return {s6,s5,c4,xGlutton,xHoard};
})();

