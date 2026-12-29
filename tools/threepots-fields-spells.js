'use strict';
// Scenes are drawn in slot coordinates. Expanding effects use -Y as the
// direction of travel into the pot. Scenery with a horizon stays upright.
const TPFieldSpells = (() => {
  const {C,glow,dim,seg,h1}=TPBrush, {PI,sin,cos,round,abs,floor,max,min,sqrt}=Math;
  const {dot,rect,line,oval,polygon,arc,glint,streak,fork}=TPFieldPixel;
  const {sparks,scatter,cut,flare}=TPFieldFX;
  const sides=[-1,1], gold=C.gold;
  const silver=['#100e29','#353465','#8289c0','#d6e1ff','#fffafe'];
  const bloom=['#350e28','#921b4e','#ec4970','#ff9ca9','#fff2d9'];
  const cold=['#081b24','#105965','#0db2a2','#66f6d5','#ebfff7'];
  const sun=['#240c12','#882124','#f25722','#ffaf2c','#fff6ac'];
  const ease=(u,a,b)=>easeOut(seg(u,a,b));
  const blink=(u,a,b)=>sin(PI*seg(u,a,b));
  const glide=(u,a,b)=>smooth(seg(u,a,b));
  // Rotate the points before drawing so the outlines stay on the pixel grid.
  function frame(x,y,a,m=1,s=1){
    const c=cos(a)*s,b=sin(a)*s;
    return (i,j)=>[x+m*(i*c-j*b),y+i*b+j*c];
  }
  function facet(p,col,...pts){
    polygon(pts.map(([x,y])=>p(x,y)),col);
  }
  function join(p,col,w,...pts){
    let a=p(...pts[0]);
    for(let i=1;i<pts.length;i++){
      const b=p(...pts[i]);
      line(...a,...b,col,w); a=b;
    }
  }
  function jewel(x,y,r,K) {
    if(r<1)return;
    for(const [size,c] of [[1,0],[.82,2],[.59,1],[.44,3]]){
      const k=r*size;
      polygon([[x-k,y],[x,y-1.24*k],[x+k,y],[x,y+k]],K[c]);
    }
    line(x-r*.7,y,x,y-r*.89,K[4]);
    dot(x,y,K[4]);
  }
  function rivet(x,y,r,K=gold){
    oval(x,y,r+1,r+1,K[0]);oval(x,y,r,r,K[2]);
    oval(x-.5,y-1,r*.63,r*.53,K[3]);dot(x-1,y-1,K[4]);
  }


  // Moon Reaper. The corona blooms behind one immense moving blade. At the
  // first contact the moon eclipses; the second pulls the light into the cut.
  function xReaper(u,{side,dir}) {
    const g=UI.g;
    g.save();g.scale(side,-dir);
    const rise=ease(u,0,.31), eclipse=glide(u,.15,.43),sink=glide(u,.67,.94);
    const cx=26-21*sink,cy=-26-48*rise+57*sink,r=48*rise*(1-.91*sink);
    glow(cx,cy,r*1.93,bloom[2],.92);
    for(let j=0;j<28;j++){
      const a=PI*j/14+u*.84, d=r*(1.1+h1(j,5)*.47), v=blink(u,.13+h1(j,7)*.18,.84);
      streak(cx+r*cos(a),cy+r*sin(a),cx+d*cos(a),cy+d*sin(a),2.2*v,bloom);
    }
    for(const [dr,c] of [[4,0],[3,2],[2,4],[1,3],[0,2],[-4,1]])oval(cx,cy,r+dr,r+dr,bloom[c]);
    if(r>3) {
      // A curved umbra eats the sun from the upper right.
      for(let y=-floor(r);y<=r;y++){
        const w=sqrt(r*r-y*y), h=y+.21*r*(1-eclipse);
        if(abs(h)>=r)continue;
        const edge=max(-w,2*r*(1-eclipse)-sqrt(r*r-h*h));
        if(edge<w)line(cx+edge,cy+y,cx+w,cy+y,y>r*.6?bloom[0]:'#180822');
      }
      const a=1.8-u*5;
      arc(cx,cy,r+4,r+4,a,a+2.85,6,bloom);
      for(let j=0;j<8;j++){
        const y=cy+(j-3)*10-7*sin(j);
        const x=cx-51+((u*67+j*81)%108);
        dim(.57,()=>streak(x-35,y+1,x+13,y-5,2+h1(j,3)*3,bloom));
      }
    }
    const sweep=glide(u,.27,.5), back=glide(u,.62,.81);
    const x=64-53*sweep+53*back, y=-120+21*sweep+74*back;
    const k=ease(u,.06,.25)*(1-glide(u,.71,.94));
    if(k>0) {
      const p=frame(x,y,-1.17+1.27*sweep+1.41*back,1,k*1.28);
      const q=u;
      // Ebony shaft, brass ferrules and the hooked concave cutting edge.
      join(p,silver[0],6,[-31,64],[0,0],[4,-10]);
      join(p,silver[2],3,[-32,64],[0,0],[4,-10]);
      for(let j=0;j<4;j++)join(p,gold[3],2,[-5-j*2,7+j*4],[-1-j*2,9+j*4]);
      facet(p,silver[0],[-6,-6],[6,-5],[19,6],[27,24],[26,40],[18,56],[4,68],[11,51],[11,34],[5,21],[-4,14]);
      facet(p,silver[2],[-4,-4],[5,-3],[17,7],[25,24],[24,40],[17,55],[6,65],[13,51],[13,34],[8,21],[-2,13]);
      facet(p,silver[1],[2,0],[16,10],[22,26],[17,33],[11,19],[-1,11]);
      facet(p,silver[3],[5,14],[14,19],[20,40],[8,61],[13,51],[13,33]);
      join(p,silver[4],2,[-3,12],[9,22],[13,34],[13,51],[6,65]);
      join(p,bloom[2],3,[3,-3],[17,8],[24,24],[23,41]);
      join(p,bloom[4],1,[3,-4],[18,7],[25,24]);
      for(const n of sides){
        const end=n*(11+6*sin(17*q+n));
        facet(p,bloom[0],[0,0],[-3,11],[end-6,24],[end,16],[end+4,12]);
        join(p,bloom[2],3,[1,1],[n*6,10],[end,17]);
      }
      jewel(x,y,8*k,gold);jewel(x,y,5*k,bloom);
      const a=seg(u,.32,.57);
      glint(...p(9+6*sin(a*PI),16+44*a),14*sin(a*PI),silver);
    }
    arc(cx,cy,56,52,-1.9+1.3*back,-1.9+3.8*sweep+1.6*back,9*blink(u,.27,.8),bloom);
    sparks(u-.43,21,-70,bloom,-.45,1,17,130,9);
    cut(u-.655,.24,bloom,17,-38,146,-48,5);
    flare(u-.71, .2,bloom,7,-34,35);
    g.restore();
  }

  // Thunder Knight falls through the eye of a thunderhead. The lightning
  // leader searches for the print, then splits along the felt at impact.
  function xKnight(u,{x,y,side,dir}) {
    const K=C.sky,g=UI.g;
    g.save();g.scale(side,-dir);
    const roll=ease(u,0,.24), blow=glide(u,.54,.92);
    const first=blink(u,.37,.51), second=blink(u,.565,.69);
    const X=21+16*(1-roll)+16*blow, Y=-132+28*blow;
    for(let i=0;i<26;i++){
      const v=(h1(i,4)+u*1.32)%1;
      const a=h1(i,7)*117-9-34*v, h=-142+147*v;
      streak(a,h,a-3,h+10,1.3*sin(PI*v),K);
    }
    dim(roll*(1-blow),()=>{
      glow(X,Y,91,K[2],.5+first*.5,.55);
      for(let i=0;i<16;i++){
        const a=PI*i/8+5*u, r=11+9*h1(i,8);
        const dx=X+cos(a)*(37+36*blow),dy=Y+sin(a)*13+8*h1(i,4);
        oval(dx,dy,r,r*.68,C.storm[0]);
        oval(dx,dy-2,r-2,r*.48,C.storm[1]);
        arc(dx,dy,r-1,r*.64,.31,2.3,2+4*first,K);
      }
      for(let i=0;i<3;i++)arc(X,Y,36-i*7,12-i*2,i*2+u*7,i*2+3.3+u*7,4,K);
      oval(X,Y,18,5,C.shade[0]);glint(X,Y,9+12*first,K);
    });
    const ground=ease(u,.405,.69);
    if(ground>0){
      glow(0,0,95,K[2],1-ground*.7,.53);
      arc(0,0,93*ground,37*ground,-.42,5.86,7*(1-ground),K);
      for(let j=0;j<10;j++) {
        const a=j*.53+2.9,R=(37+57*h1(j,2))*ground;
        const xx=cos(a)*R,yy=sin(a)*R*.58;
        line(xx*.4,yy*.41,xx,yy,K[0],3);
        fork(0,0,xx,yy,seg(u,.4,.85),K,5,j);
      }
    }
    for(const [i,beat] of [.41,.59].entries()){
      const t=u-beat;
      if(t<-.085||t>.23)continue;
      const endY=i?0:min(0,-dir*y), endX=side*x;
      const h=glide(t,-.085,0),mx=X+(endX-X)*h,my=Y+(endY-Y)*h;
      const cx=mx+25-i*48,cy=my-45*h;
      fork(X,Y,cx,cy,(t+.085)/.32,K,10,i);
      fork(cx,cy,mx,my,(t+.085)/.32,K,8,i+4);
      if(t>=0){
        glow(cx,cy,72,K[2],.66*(1-t/.23));
        streak(X,Y,cx,cy,9*(1-t/.23)**4,C.storm);
        streak(cx,cy,mx,my,8*(1-t/.23)**4,K);
        sparks(t,mx,my,K,1,-1,19,205,76+i);
        flare(t,.21,K,mx,my,44);
      }
    }
    if(second)glow(0,-19,121,C.storm[3],.5*second);
    g.restore();
  }

  // Lord Haru cuts a sunset. The top of the disc slides off its inclined
  // horizon. The petals follow his sword through a little hillside village.
  function xHaru(u,{side,dir}) {
    const g=UI.g;
    g.save();g.translate(40*side,dir*66);g.scale(side,1);
    const fall=seg(u,.5,.94),k=ease(u,.01,.29),r=42*k;
    const shear=ease(u,.44,.75),wind=glide(u,.4,.83);
    const petals=['#34112b','#a12e5e','#ed6f97','#ffc0c1','#fff7ca'];
    glow(4,-4,r*1.88,sun[2],.96);
    for(let i=-floor(r);i<=r;i++) {
      const w=sqrt(r*r-i*i), c=i<0?sun[3]:i<15?sun[2]:bloom[1];
      const p=frame(2+(i<0?22:-7)*shear,-4+(i<0?-9:16)*shear,-.27);
      if(i<12||i%5)join(p,abs(i)<=1&&shear?gold[4]:c,2,[-w,i],[w,i]);
    }
    for(let i=0;i<3;i++){
      const h=7*i+fall*17;
      polygon([[-64,33+h],[-36,2+h],[-14,17+h],[8,4+h],[20,17+h],[44,6+h],[72,33+h]],i===0?bloom[1]:i===1?bloom[0]:C.shade[1]);
    }
    // A dark pagoda silhouetted against the disc.
    for(let j=0;j<4;j++){
      const w=18-j*3,y=29-10*j+(1-k)*25+fall*16;
      rect(-24-w*.53,y-5,w,12,C.shade[0]);
      for(let l=0;l<3;l++)rect(-28+4*l,y-2,2,4,sun[l%2?3:2]);
      const p=frame(-24,y,0);
      facet(p,C.shade[0],[-w,-7],[-w*.68,-6],[0,-14],[w*.58,-6],[w,-7],[w*.72,-3],[-w*.78,-3]);
      join(p,sun[2],1,[-w,-7],[-w*.68,-6],[0,-14],[w*.58,-6]);
      if(j===3)line(-24,y-12,-24,y-26,C.shade[0],2);
    }
    for(let i=0;i<23;i++){
      const a=i*1.67+u*4.3;
      const X=66-32*wind-86*wind*h1(i,3)+sin(a)*24;
      const Y=19-72*h1(i,2)+17*wind+cos(a)*14;
      const p=frame(X,Y,a,1,.4+h1(i,4)*.68);
      facet(p,petals[0],[-5,-2],[2,-4],[6,0],[3,3],[-6,1]);
      facet(p,petals[2+i%2],[-4,-1],[2,-3],[5,0],[3,2],[-5,1]);
      line(...p(-3,0),...p(2,-2),petals[4]);
    }
    cut(u-.38,.34,bloom,0,-3,184,-16,8,.04);
    cut(u-.414,.25,silver,0,-4,183,-16,2);
    flare(u-.45,.21,gold,27,-12,24);
    scatter(u-.45,.51,petals,27,-12,{shape:'petal',n:32,w:48,h:22,dx:-1,dy:-.5,grav:176,speed:159,seed:21});
    g.restore();
  }

  function bat(x,y,turn,beat,s) {
    const p=frame(x,y,turn,1,s);
    for(const m of sides){
      const v=4*sin(beat);
      facet(p,C.shade[0],[0,0],[4*m,-3-v],[9*m,-4-v],[6*m,2-v],[4*m,1-v*.5],[3*m,3-v*.5],[0,2]);
      join(p,C.violet[3],1,[0,0],[4*m,-3-v],[9*m,-4-v]);
    }
    facet(p,C.shade[0],[-2,-3],[0,-1],[2,-3],[0,4]);
  }

  // Sable. A rolling bank of fog and a flock climbing from a bell tower.
  // Bats in the foreground dive past the print as the roost empties.
  function xSable(u,{side,dir,x,y}) {
    const g=UI.g,K=C.violet;
    g.save();g.scale(side,1);
    const top=dir*67, v=glide(u,.5,.92);
    const tx=64+21*v, ty=top+7+23*v;
    // Backlight the flock through the panes of a pointed lancet window.
    // The top panes break first and travel with the swarm.
    const lit=ease(u,0,.25),shatter=ease(u,.39,.72);
    glow(tx,ty-11,85,K[2],.9);
    for(let j=-3;j<=3;j++){
      const h=(67-4*abs(j)-2*j*j)*lit;
      for(let k=0;k<4;k++){
        const f=seg(u,.39+.043*k,.74+.042*k),w=5.6*(1-f*f);
        const X=tx+11*j+(h1(j+3,k)*55-71)*f;
        const Y=ty+20-h+(h-1)*k/4+f*f*(35+5*j)-29*f;
        const p=frame(X,Y,shatter*sin(j+k)*f*2);
        const d=(h*.25-1)*(1-f*f);
        facet(p,(k+j)%2?K[2]:bloom[1],[-w,0],[0,-6],[w,0],[w,d],[0,d-5],[-w,d]);
        facet(p,(k+j)%2?K[3]:bloom[2],[-w,0],[0,-5],[0,d-6],[-w,d]);
        join(p,silver[3],1,[-w,0],[0,-6],[w,0]);
      }
    }
    for(let j=0;j<4;j++){
      const xx=tx+[0,22,-14,10][j], h=[48,20,26,38][j]*ease(u,0,.22);
      const p=frame(xx,ty+38-h,0,1,j?.73:1);
      facet(p,C.shade[0],[-9,0],[9,0],[9,h+3],[-9,h+3]);
      facet(p,C.shade[2],[2,0],[9,0],[9,h],[4,h]);
      facet(p,C.shade[0],[-13,1],[-7,-8],[1,-33],[7,-9],[12,1]);
      join(p,K[3],1,[-13,1],[-7,-8],[1,-33],[7,-9],[12,1]);
      join(p,C.shade[3],2,[-10,1],[10,1]);
      for(let i=0;i<3;i++){
        const [xx,yy]=p(i*5-6,6);
        rect(xx,yy,2,5,u<.52?gold[3]:K[2]);
      }
    }
    for(let i=0;i<17;i++){
      const a=i*2.4+6*u;
      const X=tx+35*cos(a)-84*v, Y=ty+31+9*sin(i*3)-v*27;
      TPBrush.body(X,Y,28,K[0],.77,.49);
      arc(X,Y,21,6,a,a+2.9,2,K);
    }
    glow(tx-25,ty-25,53,bloom[2],.71*blink(u,.33,.72));
    for(let j=0;j<26;j++){
      const f=seg(u,j*.012,.63+j*.013),s=sin(f*PI);
      if(s<.01)continue;
      const a=f*6.7+1.8*j;
      const X=tx*(1-f)+f*x*side+cos(a)*s*(24+44*h1(j,2))-v*26;
      const Y=ty*(1-f)+y*f+sin(a)*s*43-dir*26*v;
      const size=(.53+1.38*h1(j,3))*s;
      bat(X,Y,.63*cos(a),a*5,size);
      if(size>1.05)dot(X,Y-1,bloom[3]);
    }
    for(let j=0;j<3;j++){
      const t=seg(u,.36+j*.038,.64+j*.059);
      if(t<=0||t>=1)continue;
      const a=5.6-2.7*easeOut(t);
      arc(39+8*j,top,43,43,a,a+1.7*sin(PI*t),7*sin(PI*t),j===1?bloom:K);
    }
    glint(tx,ty-41,12*blink(u,.29,.49),K);
    g.restore();
  }

  // Six-Shot. A single six-chamber cylinder. Smoke, casings and hot
  // marks on the felt are timed to each primer, including the last round.
  function xSix(u,{side,dir}) {
    const g=UI.g,steel=['#140f19','#342532','#79554a','#d99764','#ffe6b1'];
    g.save();g.scale(side,-dir);
    const enter=ease(u,0,.22), fall=seg(u,.72,.93)**2;
    let rotation=0,recoil=0;
    for(let j=0;j<6;j++){
      const t=u-.25-.089*j;
      rotation+=glide(t,-.077,-.007)*PI/3;
      recoil+=blink(t,0,.075);
    }
    const x=8+5*recoil,y=-83-35*(1-enter)+26*fall+4*recoil;
    const r=(.52+.48*enter)*(1-.6*fall);
    glow(x,y,66,sun[2],.4+.45*recoil);
    for(const [a,i] of [[40,0],[38,3],[37,1],[34,2],[31,1]])oval(x,y,r*a,r*a,steel[i]);
    for(let j=0;j<6;j++){
      const age=u-.25-j*.089, a=PI*(j+1)/3-rotation;
      const X=x+r*21*cos(a), Y=y+r*21*sin(a);
      for(const [radius,i] of [[12,0],[11,3],[10,0]])oval(X,Y,r*radius,r*radius,steel[i]);
      if(age<0){
        oval(X,Y,r*8,r*8,gold[2]);oval(X,Y,r*7,r*7,gold[3],2);
        rivet(X,Y,3*r,steel);dot(X-3,Y-5,gold[4]);
      } else if(age<.21) {
        glow(X,Y,20,sun[3],.8*(1-age/.21));
      }
      const k=a+PI/6;
      line(x+30*r*cos(k),y+30*r*sin(k),x+36*r*cos(k),y+36*r*sin(k),steel[4],2);
      if(age<0)continue;
      const dx=85+10*sin(j*3.1+1),dy=-139+24*j+6*cos(j);
      const f=ease(age,0,.061),t=seg(age,0,.39);
      const px=x+22, end=px+(dx-px)*f;
      if(age<.11)streak(px,y,end,y+(dy-y)*f,6*(1-age/.11),sun);
      flare(age,.11,sun,px,y,23);
      if(f===1){
        for(let i=0;i<7;i++){
          const b=i*PI*2/7;
          line(dx,dy,dx+cos(b)*(9+i%3),dy+sin(b)*10,steel[1],3);
        }
        oval(dx,dy,7,6,steel[0]);oval(dx,dy,6,5,sun[t<.46?3:1],1);
        sparks(age-.06,dx,dy,sun,1,-1,6,104,5+j);
        TPBrush.body(dx+6*t,dy-21*t,15*t,silver[3],.36*(1-t));
      }
      const p=frame(11+54*easeOut(t),-76-33*sin(PI*t)+79*t,23*t+j*.9,1,1.15*(1-t*t));
      facet(p,gold[0],[-6,-3],[6,-3],[6,3],[-6,3]);
      join(p,gold[2],4,[-5,0],[5,0]);join(p,gold[4],1,[-5,-1],[4,-1]);join(p,gold[3],2,[-5,-3],[-5,3]);
    }
    rivet(x,y,6*r);jewel(x,y,4*r,bloom);
    arc(x,y,r*39,r*39,rotation,rotation+1.9,4,C.straw);
    g.restore();
  }

  // Glassblower inflates one hot vessel. The facets cool from the neck
  // outwards, then shatter and throw a spectrum across the table.
  function xGlass(u,{dir,side}) {
    const g=UI.g;
    g.save();g.scale(side,1);
    const k=ease(u,0,.32), t=seg(u,.57,.93);
    const x=16-11*k, y=dir*(52+31*k)+4*sin(12*u);
    const r=5+32*glide(u,.1,.425)+3*blink(u,.4,.57);
    const cool=round(glide(u,.26,.52)*12)/12;
    const K=sun.map((c,j)=>TPBrush.mix(c,cold[j],cool));
    const p=frame(x,y,dir*1.04);
    const neck=96+35*ease(t,0,.64),inner=r*.83+68*t;
    for(const [w,i] of [[9,0],[6,2],[2,4]])join(p,C.steel[i],w,[0,neck],[0,inner]);
    for(let j=0;j<4;j++)join(p,gold[j%2?3:2],3,[-6,inner+5*j],[6,inner+5*j]);
    glow(x,y,77,K[2],.9*(1-t));
    for(let i=0;i<6;i++){
      const b=-.77+.17*i+.33*t;
      const X=sin(b)*106+x,Y=y+dir*65;
      dim(.52*blink(u,.4,.89),()=>streak(x,y,X,Y,6,[bloom,sun,gold,C.jade,C.sky,C.violet][i]));
    }
    const corners=16;
    for(let i=0;i<corners;i++){
      const a=i*2*PI/corners,b=(i+1)*2*PI/corners;
      const shift=a+.16*sin(u*6), dist=(24+h1(i,6)*44)*easeOut(t);
      const px=x+cos(shift)*dist,py=y+sin(shift)*dist+32*t*t;
      const v=frame(px,py,t*(i%2?1.96:-1.48),1,1-t*t);
      const glass=(c,h)=>v(cos(c)*r*h,sin(c)*r*h*1.12);
      const A=glass(a,1),B=glass(b,1),D=glass(b,.69),E=glass(a,.69);
      const T=cool<(1-cos(shift))*.49?sun:K;
      polygon([A,B,D,E],T[i<8?2:3]);polygon([A,E,D],T[i%3?1:2]);
      polygon([D,E,v(0,0)],T[cool<.5?3:i%2?1:0]);
      line(...A,...B,T[0],3);line(...A,...B,T[4]);
      if(i%2===0||t)line(...A,...E,T[4],2);
      if(t>0)line(...v(0,0),...D,T[3]);
    }
    if(!t) {
      const a=-2.4+u*4.5;
      arc(x,y,r*.82,r*.98,a-1.37,a,6,K);
      arc(x,y,r*.8,r*.98,a+1.83,a+2.63,4,K);
      glint(x+r*.61*cos(a),y+r*.61*sin(a),11,K);
      dim(.74,()=>oval(x,y+r*.27,r*.56,r*.24,K[3],1));
      for(let j=0;j<6;j++){
        const h=(u*2.1+j/6)%1;
        oval(x+(j-2.5)*r*.17,y+(1-h*2)*r*.59,1+h,1+h,K[4],1);
      }
    }
    flare(u-.57,.16,K,x,y,45);sparks(u-.57,x,y,K,1,-.7,19,165,20);
    g.restore();
  }

  // Tailor. Velvet feeds under the shears. Cutting the last stitch
  // releases the tension, sending the loose gold thread curling away.
  function xTailor(u,{side,dir}) {
    const g=UI.g,K=C.violet;
    g.save();g.scale(side,-dir);
    const feed=ease(u,0,.35),snip=glide(u,.38,.47), s=seg(u,.47,.9);
    const ribbon=(x,d)=>{
      const t=(x+17)/132,h=(.8-t)*12;
      const end=sin(t*PI*4+10*u)*5;
      return [x,-67+18*t+end+d*(14+4*sin(t*4)+s*s*h)];
    };
    for(let j=0;j<61*feed;j++){
      const X=-17+j*2, loose=X<37?-1:1;
      const off=loose*s*s*82;
      const point=d=>{
        const [x,y]=ribbon(X,d);
        return [x+off,y+28*s*s+loose*s*11*sin(X*.043)];
      };
      const [x,y]=point(0);
      line(...point(-1),...point(1),bloom[0],4);
      line(...point(-.92),...point(.92),bloom[1],3);
      line(...point(-.8),...point(.52),j%6===0?bloom[1]:bloom[2],2);
      for(const m of sides)dot(...point(.77*m),gold[3]);
      if(j%5===0){
        line(x-3,y-3,x+3,y+3,gold[4]);line(x-3,y+3,x+3,y-3,gold[3],2);
      }
    }
    let last=[0,0];
    for(let i=0;i<40;i++){
      const t=(i+1)/40;
      const next=[39*t+sin(t*PI)*31*sin(5*u+4*t),-61*t+sin(t*8)*9-s*t*29];
      line(...last,...next,bloom[0],3);line(...last,...next,gold[3]);last=next;
    }
    const x=34+41*(1-feed)-33*s*s,y=-108+27*snip-26*s;
    // Flip the shears around the cut, leaving a running glint on one edge.
    g.save();g.translate(x,y);g.rotate(PI+.48-.68*snip+.87*s);
    for(const m of sides){
      const p=frame(0,0,m*(.51*(1-snip)+.053+.34*s),1,1.22);
      facet(p,K[0],[-2,17],[-4,4],[-2,-37],[2,-23],[2,14]);
      facet(p,silver[1],[-1,9],[0,-33],[3,-20],[2,5]);
      join(p,silver[4],1,[-2,-34],[2,-22],[2,6]);
      join(p,gold[3],1,[0,-20],[0,-6]);
      const [hx,hy]=p(-8*m,17);
      oval(hx,hy,10,13,K[0],6);oval(hx,hy,8,11,silver[1],4);
      oval(hx,hy,7,9,gold[3],1);
      arc(hx,hy,9,12,3.1,5.3,3,silver);
    }
    g.restore();
    rivet(x,y,5);jewel(x,y,3,K);
    flare(u-.47,.21,silver,x,y+22,31);
    sparks(u-.47,x,y+22,gold,1,-1,16,144,22);
    g.restore();
  }

  // A single coil telescopes out of a copper base. A violet charge
  // climbs the helix, bridges the air to the rod, then discharges to earth.
  function xRod(u,{side,dir,x,y}) {
    const K=C.violet,copper=['#280e16','#693128','#c36936','#ffba60','#fff4c3'];
    const g=UI.g;
    g.save();g.scale(side,-dir);
    const k=ease(u,0,.31)*(1-glide(u,.74,.94)), power=glide(u,.15,.42);
    const ox=77,oy=-13,top=oy-95*k, p=frame(ox,oy,.07);
    for(const [h,r,c] of [[0,29,0],[-3,28,1],[-6,27,3],[-7,25,1],[-8,21,0]]){
      oval(ox,oy+h,r*k,r*.35*k,copper[c]);
    }
    for(const [w,i] of [[17,0],[14,2],[6,3],[2,4]])join(p,copper[i],w,[0,-6],[0,-93*k]);
    for(let i=0;i<13;i++){
      const yp=oy-13-i*5.7*k, r=15-3*sin(i*.29);
      oval(ox+3,yp,r,6,copper[0],4);
      oval(ox+3,yp,r,6,copper[2],2);
      const a=14*u+i*.51;
      arc(ox+3,yp,r,6,a,a+1.85,3,power>=i/13?K:copper);
      if(power>=i/13)dot(ox+5,yp+6,K[4]);
    }
    const tx=ox+6, ty=top-4, core=15*k+5*blink(u,.29,.53);
    glow(tx,ty,74,K[2],power);
    for(const [d,i] of [[3,0],[2,3],[0,0],[-2,1],[-7,2]])oval(tx,ty,core+d,core+d,K[i]);
    arc(tx,ty,core-3,core-3,-2.8,-1.25,6,silver);
    for(let i=0;i<5;i++){
      const a=u*7+i*1.256;
      fork(tx,ty,tx+cos(a)*(core+12),ty+sin(a)*(core+14),seg(u,.18,.68),K,4,i);
    }
    const X=x*side, Y=-dir*y;
    for(const beat of [.42,.56]){
      const t=u-beat;
      if(t<-.06||t>.23)continue;
      const phase=seg(t,-.06,.23),z=beat===.42?-1:1;
      const mx=(tx+X)*.5+z*10,my=(ty+Y)*.5+z*18;
      fork(tx,ty,mx,my,phase,K,11,z+4);
      fork(mx,my,X,Y,phase,C.storm,9,z+9);
      glow(mx,my,46,K[2],.8*(1-phase));
      flare(t,.18,K,tx,ty,33);
      sparks(t,X,Y,K,1,z,18,183,12+z);
    }
    if(u>.56)fork(X,Y,ox,oy,seg(u,.56,.87),K,11,1);
    g.restore();
  }

  function star(x,y,r,turn,K){
    const p=frame(x,y,turn);
    for(const [d,i] of [[1.2,0],[1,3],[.72,2],[.42,4]]){
      const pts=[];
      for(let j=0;j<10;j++){
        const a=j*PI/5,radius=r*d*(j%2?.52:1);
        pts.push(p(sin(a)*radius,-cos(a)*radius));
      }
      polygon(pts,K[i]);
    }
  }

  // Ticket Man. A continuous perforated strip feeds beneath a brass
  // stamp. Two punches later a torn stub and the star it lost fly apart.
  function xTicket(u,{side,dir}) {
    const g=UI.g;
    g.save();g.translate(39*side,dir*63);g.scale(side,1);
    const feed=1-ease(u,0,.38),slide=glide(u,.38,.5), tear=glide(u,.5,.88);
    const press=glide(u,.29,.38)-glide(u,.38,.445)+glide(u,.445,.5)-glide(u,.51,.69);
    for(let j=-2;j<=1;j++) {
      const x=(j+.5)*38-58*feed+38*slide+(j>=-1?1:-1)*42*tear;
      const y=-x*.22+(j===-1?-42:38)*tear+11*sin(j+u*7)*tear;
      const p=frame(x,y,-.22+tear*(j+1.8),1,1-.33*tear);
      const K=j===-1?gold:j===0?bloom:C.sky;
      for(const [d,i] of [[0,0],[1,3],[2,1],[4,2]]){
        facet(p,K[i],[-19+d,-15+d],[19-d,-15+d],[19-d,15-d],[-19+d,15-d]);
      }
      for(let i=-12;i<13;i+=4)dot(...p(16,i),K[0]);
      for(const m of sides)join(p,K[4],1,[-12,11*m],[12,11*m]);
      if((j===0 && u>.38)||(j===-1 && u>.5))star(x,y,8,-.22,C.shade);
      else star(x,y,8,-.22,K);
    }
    const px=19,py=-6-(1-press)*29-38*tear;
    dim(1-tear,()=>{
      for(const [w,i] of [[13,0],[11,1],[6,2],[2,3]])line(px,py,px,py-28,gold[i],w);
      for(const [r,i] of [[14,0],[12,1],[9,2],[6,3]])oval(px,py-30,r,r*.79,bloom[i]);
      rivet(px-4,py-33,3);
      for(const [w,i] of [[13,0],[11,2],[5,3]])line(px-16,py,px+16,py,gold[i],w);
      oval(px,py+5,20,6,gold[0]);oval(px,py+4,19,5,gold[3],2);
    });
    for(const beat of [.38,.5]){
      const t=u-beat;
      if(t<0)continue;
      const k=seg(t,0,.41), X=px-(beat===.38?49:-35)*k;
      const Y=-6-31*sin(PI*k)+53*k*k;
      star(X,Y,10-5*k,7*k,gold);
      flare(t,.17,gold,px,-4,28);
      scatter(t,.41,gold,px,-4,{n:12,shape:'chip',dx:-.33,dy:-1,speed:151,grav:209,seed:beat===.38?3:7});
    }
    g.restore();
  }

  // Night Clerk. A clock runs backwards over a bed of counter-rotating
  // gears. As its hands meet, the face opens onto a starry keyhole.
  function xClerk(u,{side,dir}) {
    const g=UI.g;
    g.save();g.translate(45*side,dir*69);
    const r=43*ease(u,0,.23),unlock=ease(u,.48,.71),leave=seg(u,.7,.97)**2;
    const brass=['#161323','#4a3241','#b17c54','#eeb863','#fff8bd'];
    glow(0,0,82,gold[2],.46+.48*unlock);
    for(const [j,x,y,h] of [[0,15,37,17],[1,-16,40,12],[2,37,7,16]]){
      const X=x*side*(1+.34*unlock),Y=y+unlock*(9-j*8);
      for(let i=0;i<12;i++){
        const p=frame(X,Y,i*PI/6+(j%2?1:-1)*(u*3+unlock*2));
        join(p,brass[0],7,[0,h-3],[0,h+3]);join(p,brass[2],5,[0,h-3],[0,h+2]);
        join(p,brass[4],1,[0,h],[0,h+2]);
      }
      oval(X,Y,h,h,brass[0]);oval(X,Y,h-1,h-1,brass[2],3);rivet(X,Y,3);
    }
    for(const [d,i] of [[4,0],[3,3],[1,1],[0,2],[-3,3],[-5,0]])oval(0,0,r+d,r+d,brass[i]);
    for(let j=0;j<48;j++){
      const p=frame(0,0,j*PI/24);
      const major=j%4===0;
      join(p,gold[major?3:1],major?2:1,[0,-r+6],[0,-r+(major?13:9)]);
      if(j%12===0)jewel(...p(0,-r+8),4,gold);
    }
    const angle=glide(u,.07,.48);
    dim(1-unlock,()=>{
      for(const [d,l] of [[1.47,25],[5.12,30]]){
        const p=frame(0,0,d*(1-angle));
        join(p,gold[2],4,[0,4],[0,-l]);
        join(p,gold[4],1,[1,5],[1,-l]);jewel(...p(0,-l+5),4,gold);
      }
      jewel(0,0,7,bloom);
    });
    if(unlock){
      const p=frame(0,0,0,1,unlock*(1-leave));
      const R=14*unlock*(1-leave);
      glow(0,0,43,C.violet[2],.86);
      for(const [w,i] of [[3,3],[1,4],[0,0]]){
        oval(0,-8,R+w,R+w,i===0?C.shade[0]:gold[i]);
        facet(p,i===0?C.shade[0]:gold[i],[-5-w,-3],[5+w,-3],[11+w,21+w],[-11-w,21+w]);
      }
      for(let j=0;j<24;j++){
        const a=2.4*j,R=(13+52*h1(j,3))*unlock;
        glint(R*cos(a),R*sin(a),blink(u,.49,.94)*(j%3?2:6),j%2?gold:C.violet);
      }
      glint(0,-7,12*unlock,C.violet);
    }
    flare(u-.48,.18,gold,0,-28,33);
    g.restore();
  }

  // Host. One polished cloche flips away as flambé ignites underneath.
  // Painted bands of steam keep rising after the last flame gutters out.
  function xHost(u,{side,dir}) {
    const china=['#18172a','#524c68','#948da1','#e2dbe0','#fffbea'];
    const g=UI.g,t=u-.38, k=ease(u,0,.25),lift=ease(t,0,.23),fall=seg(u,.73,.97)**2;
    const heat=blink(u,.42,.87);
    g.save();g.translate((56-18*k+23*fall)*side,dir*76+17+fall*27);g.scale(side*1.48,1.48);
    line(0,1,0,22,china[0],9);line(0,1,0,21,china[3],5);line(-2,4,-2,21,gold[2],2);
    oval(0,23,13,4,china[0]);oval(0,22,12,3,china[3]);oval(0,21,7,2,gold[2]);
    for(const [r,h,i] of [[23,8,0],[22,7,2],[21,6,4],[19,4,1]])oval(0,0,r,h,china[i]);
    arc(0,0,22,6,.05,3.15,3,gold);jewel(0,9,5,gold);jewel(0,9,3,bloom);
    if(heat>0) {
      glow(0,-19,48,sun[2],heat);
      for(let i=0;i<11;i++){
        const X=(i-5)*2.7,h=(29-abs(i-5)*3+12*sin(i*2+31*u))*heat;
        for(const [w,c] of [[7,1],[5,2],[3,3],[1,4]]) {
          const p=frame(X,-2,0);
          facet(p,sun[c],[-w,0],[-w,-h*.39],[7*sin(16*u+i*.6),-h*(1.12-.09*c)],[w,-h*.3],[w,0]);
        }
      }
      for(let j=0;j<9;j++){
        const a=seg(u,.36+.032*j,.73+.023*j);
        const X=-3+11*sin(j*2.4+4*a)-9*a,Y=-51*a;
        dim(.6*sin(a*PI),()=>arc(X,Y,7+5*a,5+6*a,1+a,4+2*a,4,china));
      }
    }
    g.save();g.translate(32*lift,-2-37*lift+6*fall);g.rotate(lift*.91+.06*sin(u*63)*(1-lift));
    const hx=0,hy=0;
    // Crescent reflections traverse the curved lid while it rises.
    for(let j=-20;j<=0;j++){
      const r=round(sqrt(400-j*j)),shine=j*.18-7+8*lift;
      const l=max(-r+1,shine-3),b=min(r-1,shine+2);
      line(hx-r,hy+j,hx+r,hy+j,china[0]);
      if(r>1)line(hx-r+1,hy+j,hx+r-1,hy+j,china[j< -13?3:2]);
      if(r>4)line(hx+r*.18,hy+j,hx+r*.76,hy+j,china[1]);
      if(b>=l)line(hx+l,hy+j,hx+b,hy+j,china[4]);
      if(j> -15)dot(hx+r*.82,hy+j,china[3]);
    }
    oval(hx,hy,22,4,china[0]);oval(hx,hy-1,22,4,gold[3],1);
    line(hx-18,hy-7,hx+18,hy-7,china[4]);
    for(let n=-2;n<=2;n++)jewel(hx+7*n,hy-5,2,gold);
    arc(hx,hy,22,4,.1,3.03,2,china);
    glint(hx-8+11*lift,hy-12,6*blink(u,.11,.72),gold);
    rivet(0,-23,4);g.restore();
    flare(t,.19,gold,0,-9,18);flare(t-.12,.16,sun,0,-11,33);
    scatter(t,.45,gold,0,-8,{shape:'glint',n:14,w:22,speed:141,dx:-.23,dy:-1,grav:168,seed:6});
    g.restore();
  }

  // Juggler. A follow spot leads the catches. The porcelain stacks up
  // beneath one high spinning torch and scatters on the last catch.
  function xJuggler(u,{dir,side}) {
    const g=UI.g;
    const purple=['#210e31','#5f204b','#a02952','#ef6695','#fff3c4'];
    const catchX=73,top=dir*71;
    g.save();g.scale(side,1);
    const roll=glide(u,.03,.39),p=69+9*sin(8*u);
    dim(.23*roll,()=>polygon([[p-4,top-84],[p+8,top-84],[114,top+44],[17,top+44]],gold[3]));
    glow(p,top+43,65,gold[2],.66,.29);
    for(let i=0;i<19;i++){
      const a=(i*.37+u*1.7)%1, X=p+(h1(i,7)-.68)*88*a;
      glint(X,top-77+113*a,(1.6+3*h1(i,8))*sin(PI*a),i%2?gold:purple);
    }
    for(let j=0;j<3;j++) {
      const t=seg(u,.16*j,.32+j*.16), k=seg(u,.64,.93),a=PI*(2*t+.5*j+k);
      const x=catchX-85*(1-t)+k*(j-1)*39;
      const y=top+31-64*4*t*(1-t)-7*j+36*k*k-18*k*j;
      if(!t)continue;
      const r=19,h=4+9*abs(sin(a))*sin(PI*t);
      if(t<1)streak(x-19,y-44*(2*t-1),x,y,3,silver);
      oval(x,y,r+1,h+1,silver[0]);oval(x,y,r,h,silver[3]);oval(x,y,r-1,h-1,silver[1]);
      oval(x,y-1,r-2,max(1,h-2),silver[4]);
      oval(x,y-1,r-5,max(1,h-4),gold[2],1);
      if(h>4)oval(x+3*cos(a),y-1,3,h*.34,purple[3]);
      glint(x+11*cos(a),y+sin(a)*h,6,gold);
      flare(u-.32-.16*j,.16,gold,catchX,top+30-j*7,12);
    }
    const handoff=t=>[10+92*t,top+14-73*4*t*(1-t)];
    const t=seg(u,.13,.87),a=PI*(4.8*t-.62),[x,y]=handoff(t);
    const p0=frame(x,y,a);
    join(p0,purple[0],6,[0,17],[0,-13]);join(p0,gold[3],3,[0,17],[0,-13]);
    rivet(...p0(0,18),2);
    for(const [w,i] of [[6,0],[5,2],[3,3]]){
      facet(p0,purple[i],[0,-19],[w,-12],[w*.64,-3],[0,5],[-w*.64,-3],[-w,-12]);
    }
    join(p0,gold[3],2,[-5,-11],[5,-11]);join(p0,gold[4],2,[-3,-3],[3,-3]);
    // The flame trails the spinning torch.
    for(let n=7;n>=0;n--){
      const f=max(0,t-.016*n),r=5.5-.56*n;
      const [cx,cy]=handoff(f),A=PI*(4.8*f-.62);
      const X=cx+sin(A)*18,Y=cy-cos(A)*18-n;
      oval(X,Y,r,r+1,sun[2]);oval(X,Y,r*.67,r*.7,sun[n<3?4:3]);
    }
    glow(...p0(0,-18),24,sun[2],.97);
    scatter(u-.64,.34,gold,catchX,top+15,{n:21,shape:'petal',dx:-.55,dy:-1,speed:156,grav:274,seed:12});
    g.restore();
  }

  return {xReaper,xKnight,xHaru,xSable,xSix,xGlass,xTailor,xRod,xTicket,xClerk,xHost,xJuggler};
})();
