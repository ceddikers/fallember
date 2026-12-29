'use strict';
// Work in slot coordinates. Flip travel down the lane for the dealer,
// but keep the sky, the weight of a lantern and falling shards upright.
const TPFieldRitual = (() => {
  const {C,seg,h1,glow}=TPBrush;
  const {dot,rect,line,oval,polygon,glint,streak}=TPFieldPixel;
  const {PI,sin,cos,abs,round,sqrt,min}=Math;
  const sides=[-1,1],gold=C.gold;
  const dusk=['#100c22','#37275d','#9062c7','#d0b5ff','#fff6ff'];
  const ivory=['#271825','#7d554b','#e0b67d','#ffeac9','#fff9fa'];
  const pearl=['#261937','#555389','#a2abd8','#ffe7cb','#fffef4'];
  const mint=['#030d13','#093733','#108277','#74ecc5','#f2ffeb'];
  const crimson=['#24091b','#6f1028','#c8283e','#ff765a','#fff2c0'];
  const frost=['#111b42','#264987','#5288cd','#9ddcff','#f4ffff'];
  const bone=['#1d1020','#583444','#b68074','#efc29d','#fff6de'];
  const blossom=['#361630','#843453','#e27a83','#ffb8b7','#fff2df'];
  const rise=(u,a,b)=>easeOut(seg(u,a,b));
  const pulse=(u,a,b)=>sin(PI*seg(u,a,b));
  const hold=(u,a,b,c,d)=>rise(u,a,b)*(1-smooth(seg(u,c,d)));
  function axis(m,x,y,s=1,a=0) {
    const h=s*cos(a),v=s*sin(a);
    return (i,j)=>[m*(x+h*i-v*j),y+v*i+h*j];
  }
  function edge(col,w,...points) {
    for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],col,w);
  }
  function jewel(x,y,r,K) {
    if(r<.8)return;
    for(const [k,i] of [[1,0],[.83,3],[.6,1],[.37,2]]){
      const w=r*k;
      polygon([[x-w,y],[x,y-w*1.38],[x+w,y],[x,y+w*1.38]],K[i]);
    }
    line(x-r*.42,y,x,y-r*.69,K[4]);
    dot(x,y-1,K[4]);
  }

  // Two As One. One great wing catches the card in its fall. The dark
  // primaries cup the air first, then ivory coverts fan over the wrist.
  function xAsOne(u,{side:m,dir:d,x,y,s,r}) {
    const riseBack=rise(u,.1,.28),snap=pulse(u,.28,.47),lift=pulse(u,.47,.72);
    const span=hold(u,0,.32,.69,.99);
    if(span<.01)return;
    const anchor=riseBack*min(s,1.3);
    const X=(19+(m*x-19)*riseBack)+12*anchor,Y=d*54+(y-d*54)*riseBack;
    const pose=axis(m,X,Y,span,.17*d+.24*snap-.43*lift+m*r*.5);
    const wrist=pose(27,-19);
    glow(...wrist,70,dusk[2],.82*span);
    // The outer quills lag the leading edge. Split tips, spines and a
    // scalloped underside turn with each quill, including on the downbeat.
    for(let tier=0;tier<2;tier++){
      const K=tier?ivory:dusk;
      for(let i=9;i>=0;i--){
        const v=i/9, start=.011*i+.085*tier;
        const f=hold(u,start,.25+start,.65+start,.92+start);
        if(f<.02)continue;
        const a=-.91+v*1.7+.47*(1-f)+.19*sin(12*u-1.5*v);
        const length=(tier?41:76)*(1-.41*v)*f;
        const ox=12-16*v,oy=-11+29*v;
        const p=(q,h)=>{
          const bend=h*f+sin(q*PI)*(6+8*v);
          return pose(ox+length*q*cos(a)-bend*sin(a),oy+length*q*sin(a)+bend*cos(a));
        };
        polygon([p(0,-8),p(.6,-8),p(1,0),p(.83,6),p(.69,7),p(.58,4),p(.59,9),p(.24,10),p(0,8)],K[0]);
        polygon([p(0,-7),p(.6,-7),p(.96,0),p(.79,5),p(.48,3),p(.51,7),p(0,7)],K[1]);
        polygon([p(0,-5),p(.58,-6),p(.94,0),p(.56,1),p(.45,-2),p(.43,2),p(0,4)],K[2]);
        edge(K[3],2,p(.08,-5),p(.59,-7),p(.97,0));
        line(...p(.63,-6),...p(1,0),K[4]);
        edge(K[3],1,p(.12,0),p(.5,-2),p(.83,0));
        if(i%2===0)glint(...p(.9,-1),8*pulse(u,.38+.022*i,.51+.022*i),K);
      }
    }
    const clasp=pose(17,2);
    for(let i=0;i<9;i++) {
      const q=i/8;
      const [a,b]=pose(18+22*sin(PI*q),-19+39*q+5*lift);
      oval(a,b,3,3,gold[0]);oval(a,b,2,1+i%2,gold[3],1);dot(a,b-2,gold[4]);
    }
    jewel(...clasp,10*span,dusk);glint(...clasp,21*pulse(u,.41,.6),gold);
    // Loose feathers peel free only after the catch.
    for(let i=0;i<11;i++) {
      const t=seg(u,.39+.18*h1(i,1),.76+.22*h1(i,5));
      if(!t||t===1)continue;
      const k=sin(PI*t),K=i%3?ivory:dusk;
      const p=axis(m,42+35*h1(i,2)+22*t,d*(66+h1(i,4)*33)+t*t*49,sqrt(k),i+4*t);
      polygon([p(-9,0),p(-3,-3),p(6,-2),p(9,0),p(-2,3)],K[2]);
      line(...p(-8,0),...p(9,0),K[4]);
    }
  }

  // Saint. A brass orrery rises from the card. Draw the far side of
  // each tilted orbit first so the moons pass behind the central star.
  function moon(m,x,y,r,phase) {
    r=round(r);
    if(r<1)return;
    oval(x,y,r+1,r+1,pearl[0]);
    oval(x,y,r,r,pearl[1]);
    for(let j=-r;j<=r;j++){
      const w=round(sqrt(r*r-j*j)), v=round(w*phase);
      const light=j<-.58*r||j>.7*r?pearl[3]:pearl[4];
      rect(x+(m<0?-v:-w),y+j,1+w+v,1,light);
      if(j%2===0)dot(x+m*w,y+j,pearl[2]);
    }
    if(r>=9 && phase>.42) {
      for(const [i,j,w] of [[-6,1,2],[-4,4,1],[3,-5,1],[6,-3,2],[5,4,1]])oval(x+m*i,y+j,w,w,pearl[3]);
    }
  }
  function xSaint(u,{side:m,dir:d,x,y}) {
    const k=hold(u,.01,.31,.71,.99),align=pulse(u,.4,.6);
    if(k<.02)return;
    const X=x*(1-k)+m*68*k,Y=y*(1-k)+d*84*k;
    const sun=13*k+5*align;
    glow(X,Y,68*k,gold[2],.86+.14*align);
    const orbits=[];
    for(let i=0;i<3;i++) {
      const tilt=-.73+.71*i+u*.36;
      const p=axis(m,m*X,Y,k,tilt);
      const path=a=>p((41+i*8)*cos(a),(11+i*3)*sin(a));
      const a=(u-.49)*(i===1?-9:7+i*2)+(i===1?PI:0);
      orbits.push({path,a});
    }
    for(const front of [false,true]) {
      if(front===true) {
        // Hinged gold rays spring from the rim at conjunction.
        for(let i=0;i<16;i++){
          const a=PI*i/8+u*.74;
          const r=sun+(i%2?4:11)*k+8*align;
          const point=(theta,v)=>[X+v*cos(theta),Y+v*sin(theta)];
          polygon([point(a-.16,sun-1),point(a,r),point(a+.16,sun-1)],gold[1]);
          edge(gold[3],2,point(a-.14,sun-1),point(a,r-1),point(a+.09,sun-2));
          line(...point(a,sun-1),...point(a,r-3),gold[4]);
        }
        for(const [f,c] of [[1.15,0],[1.08,2],[1,1],[.9,3],[.68,4]])oval(X,Y,sun*f,sun*f,gold[c]);
        glint(X-3,Y-5,18*align,ivory);
      }
      for(const [i,{a,path}] of orbits.entries()) {
        const start=front?0:PI;
        for(let j=0;j<28;j++){
          const t=start+j*PI/28, A=path(t),B=path(t+PI/28);
          line(...A,...B,gold[0],2);
          line(...A,...B,gold[front?3:2]);
          if(!(j%7))oval(...A,1.6,1.6,gold[4]);
        }
        if((sin(a)>=0)!==front)continue;
        const [px,py]=path(a),radius=(6+1.55*i)*(1+.16*sin(a))*k;
        moon(m,px,py,radius,cos(a+i)*.75);
        glint(px-3,py-2,9*align,pearl);
      }
    }
    for(let i=0;i<17;i++){
      const t=seg(u,.49+.13*h1(i,6),.78+.21*h1(i,4));
      if(!t||t===1)continue;
      const a=i*2.4,L=17+(27+27*h1(i,3))*easeOut(t),r=sin(t*PI);
      streak(X+L*cos(a),Y+L*sin(a),X+(L+11*r)*cos(a),Y+(L+11*r)*sin(a),1.8*r,gold);
    }
  }

  // A strip of cloth trailing from a moving attachment. Its two edges have
  // different lengths. The last segment splits away as the air catches it.
  function ribbon(at,width,K) {
    let a=at(0,1),b=at(0,-1);
    for(let i=1;i<=14;i++) {
      const q=i/14, r=(1-q*.77)*width;
      const c=at(q,r), d=at(q,-r);
      polygon([a,b,d,c],K[i<6||i>10?1:2]);
      line(...a,...c,K[0]);line(...b,...d,K[i<10?3:2]);
      a=c;b=d;
    }
  }
  // Nobody. A rent races diagonally up the cloak. The eye under it
  // opens, tracks the arriving card and closes with a single whip.
  function xNobody(u,{side:m,dir:d}) {
    const spread=hold(u,.01,.28,.69,.96),open=hold(u,.21,.39,.58,.68);
    if(spread<.01)return;
    const X=m*58,Y=d*74;
    const p=axis(m,58,Y,spread,.49*d);
    glow(X,Y,68,mint[2],.69*spread,1.04);
    const rip=rise(u,.07,.39);
    for(let i=-4;i<=4;i++) {
      const pos=i*9,offset=abs(i)*.016;
      const f=hold(u,offset,.26+offset,.62+offset,.91+offset);
      const v=55+17*h1(i,7)+5*sin(12*u+i)-abs(i)*5;
      const k=(x,y)=>p(x*f,pos+y+open*i*2);
      polygon([k(-55,7),k(-69,-4),k(-17,-12),k(28,-7),k(v,-17),k(v-12,-2),
        k(v+2,-5),k(35,11),k(-34,7),k(-62,16)],mint[0]);
      polygon([k(-50,-2),k(-17,-11),k(28,-5),k(v,-17),k(v-17,-6),k(-19,-4)],mint[1]);
      line(...k(28,-6),...k(v,-17),mint[2]);
    }
    // Alternating dark and luminous bands along the frayed eyelids.
    const lid=(x,h)=>p(x,h*(1-(x/49)**2));
    const gap=2+18*open;
    for(const [r,j] of [[gap+9,0],[gap+2,2],[gap,3],[gap*.71,4]]) {
      const top=[],bottom=[];
      for(let i=0;i<=24;i++) {
        const x=98*rip*i/24-49;
        top.push(lid(x,-r));bottom.push(lid(x,r));
      }
      polygon(top.concat(bottom.reverse()),mint[j]);
      if(j===2)edge(mint[4],1,...top);
    }
    for(let j=-42;j<98*rip-49;j+=7){
      line(...lid(j,-gap-3),...lid(j+4,-gap-11),mint[2]);
    }
    if(open>.04){
      const focus=10-19*smooth(seg(u,.37,.54));
      const iris=(x,y)=>p(focus+x,y*open);
      for(const [r,i] of [[1,0],[.91,1],[.78,2],[.59,3]]) {
        polygon(Array.from({length:24},(_,n)=>iris(17*r*cos(n*PI/12),20*r*sin(n*PI/12))),mint[i]);
      }
      for(let i=0;i<13;i++){
        const a=i*2.4;
        line(...iris(cos(a)*8,sin(a)*9),...iris(cos(a)*12,sin(a)*14),mint[3]);
      }
      polygon([iris(0,-19),iris(6,-4),iris(5,7),iris(0,19),iris(-5,5),iris(-5,-6)],mint[0]);
      glint(...iris(-5,-6),4+9*pulse(u,.32,.49),mint);
      dot(...iris(4,6),mint[4]);
    }
    // Torn bindings stream off the far edge. A thread of light runs
    // down the seam into the print when the eye blinks out.
    for(let i=0;i<3;i++) {
      const q=rise(u,.16+.05*i,.42+.06*i);
      if(q>0)ribbon((a,h)=>p(25+42*q*a,(-27+i*31)+a*11*sin(6*a+14*u+i)+h),4*q,bone);
    }
    const close=seg(u,.63,.8);
    if(close>0&&close<1){
      const tip=p(43-110*close,0);
      streak(...p(59,0),...tip,5*sin(PI*close),mint);
      glint(...tip,13*sin(PI*close),mint);
    }
  }

  function flower(x,y,s,v) {
    if(s<.17)return;
    for(let j=0;j<5;j++) {
      const a=v+2*j*PI/5;
      const p=axis(1,x,y,s,a);
      polygon([p(0,0),p(2,-2),p(4,-2),p(5,0),p(3,2),p(1,1)],blossom[2]);
      line(...p(2,-1),...p(4,-1),blossom[j<2?4:3],2*s);
      dot(...p(5,0),blossom[4]);
    }
    oval(x,y,1.3*s,s,gold[2]);dot(x,y,gold[4]);
  }
  // Stranger. The cords carry the weight of the brass caps. The shade
  // flares through its paper ribs and the tassel trails the pendulum.
  function lamp(m,u,x,y,k) {
    const lag=seg(u,.06,.79);
    const a=-.49*sin(PI*(lag*2.4-.32))*(1-lag)**.8;
    const axisPoint=axis(m,x*m,y,k,a);
    const p=(i,j)=>[axisPoint(0,j)[0]+m*i*k,axisPoint(0,j)[1]];
    const lit=rise(u,.24,.3), hot=pulse(u,.24,.36)+pulse(u,.38,.49);
    const wick=p(0,36), cord=p(0,13);
    edge(gold[0],3,[x,y],cord);edge(gold[2],1,[x,y],cord);
    oval(...p(0,12),4*k,4*k,gold[2],1);
    glow(...wick,44*k,C.fire[2],lit,1.26);
    for(let j=-19;j<=19;j++) {
      const w=(16-.083*j)*sqrt(1-.77*(j/19)**2);
      const band=(j+17)%5===0;
      const top=(c,h,n=1)=>{
        if(h>.1)rect(...p(-m*h,36+j),1+2*h*k,n,c);
      };
      top(blossom[0],w+1,2);
      top(band?crimson[1]:crimson[2],w);
      top(band?C.fire[1]:C.fire[2],w*.87);
      top(band?C.fire[2]:gold[3],w*(.53+.26*hot)*lit);
      if(!band)top(gold[4],w*(.24+.19*hot)*lit);
    }
    for(const n of sides) {
      const at=j=>p(n*(10-4*(j/19)**2),36+j);
      for(let j=-18;j<=18;j+=3)line(...at(j-2),...at(j+1),gold[1]);
      const b=36+19*n;
      line(...p(-10,b),...p(10,b),blossom[0],5*k);
      line(...p(-9,b),...p(9,b),gold[2],2*k);
      line(...p(-6,b-n),...p(4,b-n),gold[4]);
    }
    const knot=p(0,61), swing=5*sin(15*u)*k;
    jewel(...knot,4*k,gold);
    for(let i=-2;i<=2;i++) {
      const q=p(i,64),r=p(i*2+swing,73-abs(i));
      line(...q,...r,crimson[i+2],2*k);
      dot(...r,gold[3]);
    }
    glint(...p(-5,42),13*hot,gold);
    // Glowing paper, with a small red plum flower painted on the belly.
    if(lit>.5)flower(...wick,1.25*k,.24);
  }
  function xStranger(u,{side:m,dir:d}) {
    const grow=hold(u,0,.27,.79,.99);
    if(grow<.01)return;
    const wood=['#1b0d20','#512339','#923b44','#d87560'];
    // The branch extends over the swinging card. Gravity keeps the
    // lantern upright on either seat, pivoting on the same hanging cord.
    const base=d*78-41;
    const p=axis(m,9,base,grow,.05*sin(11*u));
    const arm=[p(-17,41),p(9,14),p(30,12),p(46,0),p(81,-1),p(97,-8),p(114,-26)];
    for(let i=0;i<arm.length-1;i++){
      const w=(12-i*1.65)*grow;
      line(...arm[i],...arm[i+1],wood[0],w+2);
      line(...arm[i],...arm[i+1],wood[1],w);
      line(arm[i][0],arm[i][1]-w*.31,arm[i+1][0],arm[i+1][1]-w*.27,wood[2],w*.36);
    }
    const lit=rise(u,.25,.43);
    for(const [i,[x,y,a,b]] of [[9,14,3,-9],[27,12,50,25],[44,0,34,-18],[58,-1,76,-20],
      [85,-3,108,9],[99,-12,91,-28],[105,-17,117,-19]].entries()) {
      const f=hold(u,.04+i*.03,.22+i*.04,.72+.025*i,.91+.015*i);
      const end=p(x+(a-x)*f,y+(b-y)*f);
      edge(wood[0],3,p(x,y),p(a-4,b+4),end);
      edge(wood[3],1,p(x,y),p(a-4,b+4),end);
      flower(...end,1.34*f,x);
      flower(...p(a-7,b+6),.86*f,y);
      if(i%2)glint(...end,9*pulse(u,.42+.014*i,.57+.014*i),gold);
    }
    const pivot=p(67,-1);
    const k=hold(u,.06,.28,.7,.93);
    if(k>.04)lamp(m,u,...pivot,1.23*k);
    // The final gust takes the petals in a wide arc down to the slot.
    for(let i=0;i<23;i++) {
      const q=seg(u,.42+h1(i,2)*.18,.78+h1(i,6)*.21);
      if(!q||q===1)continue;
      const start=30+75*h1(i,1),X=start*(1-.86*q)+18*sin(q*6+i);
      const Y=base-19+17*h1(i,8)+q*q*(65+51*h1(i,4));
      const a=axis(m,X,Y,sqrt(sin(q*PI)),q*(3+i*.3));
      polygon([a(-4,0),a(-1,-2),a(3,-1),a(1,2)],blossom[2]);
      line(...a(-3,0),...a(2,-1),blossom[i%2?3:4]);
      if(i%4===1)glint(...a(-2,0),4*lit*sin(q*PI),ivory);
    }
  }

  // Scaled Lancer. The horned skull is the guard of a single siege
  // lance. The jaws hinge apart and the spear strikes a beat later.
  function drake(p,open,flare) {
    const P=(n,...pts)=>polygon(pts,bone[n]);
    // Recurved horns, with the rear horn in shade.
    for(let j=1;j>=0;j--) {
      const at=(t,r)=>p(7-6*t-7*sin(t*PI)+r+j*6,-15-29*t+j*3+r*.26+3*sin(t*PI));
      for(let i=0;i<7;i++) {
        const t=i/7,q=t+1/7,w=5*(1-t),r=5*(1-q);
        P(0,at(t,-w-1),at(q,-r-1),at(q,r+1),at(t,w+1));
        P(2-j,at(t,-w),at(q,-r),at(q,r),at(t,w));
        line(...at(t,-w),...at(q,-r),bone[4-j],2-j);
        line(...at(t+.03,-w),...at(t+.03,w),bone[1]);
      }
    }
    const bite=(x,y)=>p(x,y+open*(5+.26*x));
    polygon([bite(-7,2),bite(16,3),bite(22,-4),bite(18,6),bite(6,11),bite(-8,9)],bone[0]);
    P(2,bite(-6,4),bite(16,4),bite(21,-2),bite(17,6),bite(6,10),bite(-8,8));
    edge(bone[4],1,bite(2,6),bite(17,5),bite(21,-2));
    for(let i=1;i<=4;i++){
      const x=i*4;
      P(3,bite(x-2,5),bite(x,-1),bite(x+1,4));
      P(4,p(x-2,-7),p(x+1,-7),p(x-1,i===4?3:-1));
    }
    // Bridge of the skull, cheek spike, empty orbit and a furnace eye.
    P(0,p(-16,-12),p(-10,-25),p(5,-22),p(13,-15),p(24,-8),p(20,0),p(15,-4),
      p(4,-5),p(-6,5),p(-3,-5),p(-17,-1),p(-10,-10));
    P(2,p(-14,-13),p(-9,-23),p(5,-21),p(13,-14),p(22,-8),p(20,-2),
      p(16,-5),p(3,-6),p(-5,3),p(-2,-7),p(-15,-2),p(-8,-10));
    P(3,p(-9,-22),p(4,-20),p(11,-15),p(22,-8),p(9,-10),p(0,-17));
    edge(bone[4],2,p(-10,-24),p(3,-21),p(12,-15),p(22,-9));
    edge(bone[3],2,p(-14,-3),p(-3,-12),p(7,-9),p(-4,2));
    P(0,p(-5,-17),p(2,-16),p(10,-10),p(3,-9),p(-3,-12));
    P(0,p(15,-9),p(19,-8),p(16,-7));
    line(...p(-6,-18),...p(9,-12),bone[4],2);
    line(...p(1,-14),...p(6,-11),crimson[2],2);
    dot(...p(3,-13),gold[4]);
    glint(...p(3,-13),9*flare,crimson);
  }
  function xLancer(u,{side:m,dir:d}) {
    const h=hold(u,0,.24,.7,.98);
    if(h<.01)return;
    const drive=seg(u,.22,.4)**2,kick=pulse(u,.4,.53),recoil=rise(u,.57,.89);
    const X=87-drive*24+9*kick+14*recoil;
    const Y=d*(78-18*drive+14*kick+16*recoil);
    const open=hold(u,.22,.4,.54,.73);
    const p=axis(-m,-X,Y,1.45*h,-d*(.33+.27*drive-.12*open));
    glow(...p(0,-3),76*h,crimson[2],.9);
    // The flared scale plates wind round a curved, tapering neck.
    for(let i=7;i>=0;i--) {
      const t=i/7,shift=sin(t*4-9*u)*t*5;
      const x=-10-34*t,y=3-15*t+shift;
      const tile=(a,b)=>p(x+(1-.44*t)*a,y+(1-.26*t)*b);
      for(const [w,j] of [[15,0],[13,1],[10,2]]){
        polygon([tile(-6,-w),tile(5,-w-3),tile(9,-7),tile(5,w),tile(-8,w-4)],crimson[j]);
      }
      edge(crimson[1],2,tile(2,-10),tile(6,-4),tile(3,4),tile(-3,7));
      edge(crimson[3],1,tile(0,-10),tile(4,-4),tile(1,3));
      line(...tile(-1,-6),...tile(1,-5),gold[3]);
      edge(crimson[3],1,tile(-5,9),tile(4,11),tile(7,-6));
      polygon([tile(-4,-10),tile(-9,-23),tile(4,-13)],crimson[0]);
      line(...tile(-8,-22),...tile(3,-13),gold[3],2);
    }
    ribbon((t,z)=>p(-11-38*t,6+13*t+9*t*sin(9*t+16*u)+z),6,crimson);
    const stab=seg(u,.4,.53)**2*(1-smooth(seg(u,.6,.83)));
    const a=(x,y)=>p(-4+12*open+stab*46+x,1+y*open);
    if(open>0){
      line(...a(-56,0),...a(-11,0),crimson[0],7);
      line(...a(-56,0),...a(-11,0),gold[2],3);
      polygon([a(-36,-4),a(-26,-8),a(-19,-5),a(1,0),a(-26,8),a(-36,4)],C.steel[0]);
      polygon([a(-35,-3),a(-26,-7),a(0,0),a(-26,6),a(-35,3)],C.steel[2]);
      polygon([a(-32,-2),a(-26,-6),a(0,0),a(-26,0)],C.steel[4]);
      line(...a(-26,6),...a(0,0),crimson[3],2);
      line(...a(-29,0),...a(0,0),gold[4]);
      for(let i=0;i<3;i++)line(...a(-34+3*i,-4),...a(-32+3*i,4),gold[i+1],2);
      glint(...a(0,0),16*pulse(u,.48,.64),crimson);
    }
    drake(p,open,pulse(u,.31,.49));
    for(let i=0;i<14;i++) {
      const t=seg(u,.4+.13*h1(i,1),.65+.22*h1(i,4));
      if(!t||t===1)continue;
      const y=-16+31*h1(i,2),x=7+48*easeOut(t);
      streak(...p(x-17*(1-t),y),...p(x,y+7*t),1.8*sin(PI*t),crimson);
    }
  }

  // Frozen Bearer. The cape streams behind downward falling iron. The
  // edge sinks into ice and the shock runs back up the fuller as a crack.
  function greatsword(p,u) {
    const steel=C.steel;
    polygon([p(-7,-11),p(7,-11),p(6,26),p(0,40),p(-6,26)],frost[0]);
    polygon([p(-6,-10),p(5,-10),p(5,26),p(0,38),p(-5,26)],steel[2]);
    polygon([p(-4,-10),p(0,-10),p(0,36),p(-4,25)],frost[1]);
    polygon([p(4,-10),p(5,-10),p(5,26),p(0,38)],steel[4]);
    edge(frost[3],1,p(-5,-10),p(-5,25),p(0,38));
    line(...p(0,-4),...p(0,25),frost[3]);
    line(...p(0,-12),...p(0,-34),steel[0],7);
    for(let i=0;i<6;i++)
      line(...p(-2,-29+i*3),...p(2,-31+i*3),steel[i%2?1:2],2);
    for(const m of sides) {
      const q=(x,y)=>p(x*m,y);
      polygon([q(-1,-18),q(9,-16),q(18,-22),q(14,-10),q(6,-8),q(0,-2)],frost[0]);
      polygon([q(0,-17),q(10,-14),q(17,-20),q(13,-11),q(5,-9),q(0,-5)],steel[2]);
      polygon([q(3,-12),q(10,-14),q(16,-18),q(12,-13),q(4,-10)],steel[3]);
      edge(steel[4],1,q(1,-18),q(10,-15),q(17,-21));
      line(...q(3,-11),...q(11,-12),steel[1]);
    }
    jewel(...p(0,-35),5,frost);jewel(...p(0,-12),8,frost);
    const crack=rise(u,.36,.61), glowY=27-38*crack;
    if(crack>0) {
      for(let i=0;i<8;i++) {
        const a=i=>p(2*sin(i*7.7),27-38*min(crack,i/8));
        if(i/8<crack)line(...a(i),...a(i+1),frost[4],2);
      }
      glint(...p(0,glowY),12*pulse(u,.34,.72),frost);
    }
  }
  function spire(p,w,h,shine) {
    const a=(x,y)=>p(x*w,-y*h);
    const top=a(0,1),left=a(-1,.68),right=a(1,.79),base=a(0,.52);
    polygon([a(-.8,0),left,top,right,a(.8,0)],frost[0]);
    polygon([a(-.71,.03),left,base,a(0,0)],frost[2]);
    polygon([a(.69,.05),right,base,a(0,0)],frost[1]);
    polygon([left,top,base],frost[3]);polygon([base,top,right],frost[2]);
    edge(frost[4],1,left,top,base,a(0,.16));
    edge(frost[3],1,a(-.72,.02),left,base,right,a(.72,.06));
    line(...a(.12,.31),...a(.82,.47),frost[2]);
    glint(...top,7*shine,frost);
  }
  function xBearer(u,{side:m,dir:d}) {
    const h=hold(u,.01,.18,.78,.98),drop=seg(u,.09,.34)**3;
    if(h<.01)return;
    const rebound=pulse(u,.34,.45);
    const Y=72*d+40, X=73;
    const p=axis(m,X+17*(1-drop),Y-45-42*(1-drop)-3*rebound,
      1.25*h,.41*(1-drop)+.18*drop);
    glow(...p(0,17),55*h,frost[2],.78);
    // A slanted glacier with a dark, vertically faceted edge.
    const deck=axis(m,X,Y,h,-.1);
    const slope=[deck(-53,-2),deck(-26,-10),deck(-6,-7),deck(19,-13),deck(49,-2)];
    polygon([...slope,deck(43,10),deck(-9,25),deck(-44,16)],frost[0]);
    for(let j=0;j<4;j++){
      const a=slope[j],b=slope[j+1];
      const c=deck(-43+24*j,13+8*sin(PI*j/4));
      polygon([a,b,c],frost[1+j%2]);
      line(...a,...c,frost[3]);
    }
    polygon([...slope,deck(-9,6)],frost[2]);
    edge(frost[3],2,...slope);
    const cloth=(t,z)=>p(2+37*t,-23+(8+15*drop)*t+t*5*sin(8*t-u*14)+z);
    ribbon(cloth,7,crimson);
    ribbon((t,z)=>cloth(t,z+6),4,crimson);
    greatsword(p,u);
    // Advancing fracture. Each shard rises when its base is reached.
    const reach=seg(u,.34,.69);
    if(reach>0) {
      const point=j=>{
        const q=j/10;
        return [m*(X-8-(X-12)*q+5*sin(j*11)),Y*(1-q)+6*sin(j*2.8)];
      };
      for(let i=0;i<10;i++){
        const k=seg(reach*10,i,i+1);
        if(!k)break;
        const a=point(i),b=point(i+1);
        const tip=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
        for(const [w,j] of [[6,0],[4,2],[1,4]])line(...a,...tip,frost[j],w);
        if(k<1)glint(...tip,12,frost);
        if(i%2===0) {
          const v=hold(u,.34+i*.035,.46+i*.035,.72+i*.013,.9+i*.01);
          const r=axis(m,m*a[0],a[1],v,-.6+.03*i);
          spire(r,7,31-i*1.2,pulse(u,.38+.035*i,.59+.035*i));
        }
      }
    }
    for(const [i,x,height,angle] of [[0,14,33,.23],[1,25,55,.32],[2,38,25,.55],[3,-32,43,-.36]]) {
      const growth=hold(u,.36+.023*i,.49+.029*i,.68+.02*i,.85+.019*i);
      if(growth>.01)spire(axis(m,X+x,Y+2,growth,angle),9,height,pulse(u,.45+.03*i,.63+.03*i));
    }
    for(let i=0;i<17;i++) {
      const t=seg(u,.33+.36*h1(i,2),.75+.24*h1(i,4));
      if(!t||t>=1)continue;
      const x=X+(h1(i,1)-.5)*102*easeOut(t),y=Y-(36+56*h1(i,5))*sin(PI*t*.86);
      const a=axis(m,x,y,sin(PI*t),t*7+i);
      polygon([a(-2,0),a(0,-5),a(2,1),a(0,3)],frost[2]);
      line(...a(-2,0),...a(0,-5),frost[4]);
    }
  }
  return {xAsOne,xSaint,xNobody,xStranger,xLancer,xBearer};
})();
