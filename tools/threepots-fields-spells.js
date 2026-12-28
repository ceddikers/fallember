'use strict';
// The centre 70 x 90 pixels are the raised card. All twelve scenes are drawn
// on the felt under that card. The last fifth of u follows it back to its slot.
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

  // A blood moon goes dark. The two blades swing in opposite directions,
  // buckle onto the rim and rake through the corona as the moon sinks.
  function xReaper(u) {
    const rise=ease(u,.01,.32), eclipse=glide(u,.14,.43), fall=glide(u,.67,.97);
    const r=(29+26*rise)*(1-.61*fall), cy=10*(1-rise);
    glow(0,cy,r*1.65,bloom[2],.9);
    for(const [dr,c] of [[4,0],[3,2],[2,4],[1,3],[0,2],[-4,1]])oval(0,cy,r+dr,r+dr,bloom[c]);
    oval(0,cy,r*eclipse,r*eclipse,'#190921');
    for(const m of sides) {
      const q=u+(m<0?.036:0), k=ease(q,0,.32);
      const latch=glide(q,.32,.43), sweep=seg(q,.63,.91)**2;
      const a=.73*(1-k)-.25*latch-.98*sweep+(m<0?PI:0);
      const x=m*(21+24*k-4*latch-25*sweep),y=m*(19-52*k+3*latch+47*sweep);
      const p=frame(x,y,a,1,k*(1-.6*sweep));
      const start=(m<0?PI:0)-.93-2*sweep;
      arc(0,0,r+9,r+10,start,start+1.61*rise,5,bloom);
      for(let j=-4;j<5;j++){
        const b=j*.29+.31*u;
        const X=m*(r+6)*cos(b), Y=m*(r+6)*sin(b);
        streak(X,Y,X*1.19,Y*1.19,1.35,bloom);
      }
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
      const f=seg(q,.38,.66);
      if(f>0&&f<1)glint(...p(10+4*sin(f*PI),18+37*f),13*sin(f*PI),silver);
      flare(q-.43,.21,bloom,x,y,21);
      sparks(q-.45,x,y,bloom,m,m,11,106,14+m);
    }
  }

  // Thunder Knight. Two mailed hands drive broadswords into the ground.
  // The blue charge runs down the fuller before jumping to the pommels.
  function xKnight(u) {
    const K=C.sky, rise=ease(u,0,.28), hit=seg(u,.285,.41)**3;
    for(const m of sides) {
      const fade=seg(u,.68,.96)**2;
      const x=m*(25+31*rise-39*fade), y=12-34*rise+25*hit-4*blink(u,.41,.51)+16*fade;
      const p=frame(x,y,.64*(1-rise)-.19*fade,m);
      const tip=p(0,42);
      for(let j=0;j<3;j++) {
        const sail=4*sin(20*u+2*j+m);
        facet(p,j===0?K[0]:K[1],[0,-20+j*8],[16,-22+j*7],[24+sail,-14+j*6],[14,-15+j*9],[-5,6]);
        join(p,K[3],1,[0,-20+j*8],[16,-22+j*7],[24+sail,-14+j*6]);
      }
      facet(p,silver[0],[-10,1],[10,1],[6,33],[0,44],[-6,33]);
      facet(p,silver[3],[-8,2],[6,2],[4,32],[0,41],[-5,32]);
      facet(p,silver[1],[0,3],[7,3],[4,32],[0,40]);
      join(p,silver[4],1,[-8,3],[-5,32],[0,41],[5,32],[8,3]);
      streak(...p(0,6),...p(0,37),hit?3:1.5,K);
      join(p,silver[0],8,[0,-3],[0,-31]);
      join(p,gold[2],4,[0,-3],[0,-31]);
      jewel(...p(0,-31),6,gold);jewel(...p(0,-31),3,K);
      // Recessed knuckles curl over the hilt in sequence.
      facet(p,silver[0],[-22,-29],[1,-27],[12,-21],[11,-6],[-22,-2]);
      for(let j=0;j<4;j++) {
        const y=-24+j*5,a=7+4*abs(j-2)*(1-ease(u,.12+.02*j,.22+.02*j));
        facet(p,silver[0],[-8,y],[a,y-1],[a+3,y+2],[a,y+6],[-7,y+6]);
        facet(p,silver[j%2?2:1],[-8,y+1],[a,y],[a+1,y+2],[a-1,y+4],[-6,y+4]);
        join(p,silver[4],1,[-3,y+1],[a,y],[a+1,y+2]);
      }
      for(let j=0;j<3;j++) {
        const x=-10-j*5;
        facet(p,silver[0],[x-5,-32],[x+1,-26],[x+3,-5],[x-6,-2]);
        facet(p,silver[2],[x-4,-30],[x,-25],[x+1,-8],[x-5,-4]);
        join(p,silver[4],1,[x-4,-30],[x,-25],[x+1,-10]);
        rivet(...p(x-2,-12),1);
      }
      for(const n of sides){
        facet(p,gold[0],[0,-5],[n*13,-4],[n*20,-12],[n*16,2],[0,5]);
        join(p,gold[2],4,[0,1],[n*13,-1],[n*17,-7]);
        join(p,gold[4],1,[0,-2],[n*12,-3],[n*18,-9]);
      }
      jewel(x,y,8,gold);jewel(x,y,5,K);
      if(u>.35){
        const t=u-.41;
        fork(m*74,-55,...p(0,-30),seg(u,.35,.66),K,7,m);
        fork(...p(0,-30),...tip,t/.31,K,8,2+m);
        fork(...tip,m*79,28,(t-.046)/.2,K,5,10+m);
        flare(t,.22,K,...tip,21);flare(t-.035,.18,K,x,y,14);
        sparks(t,...tip,K,m,-.88,15,143,17+m);
      }
    }
  }

  // Lord Haru. A lacquered gate rises against dusk. One diagonal draw cuts both
  // hanging lanterns loose and carries the blossom spray out past the eaves.
  function xHaru(u) {
    const petals=['#34112b','#a12e5e','#ed6f97','#ffc0c1','#fff7ca'];
    const rise=ease(u,0,.28),fall=seg(u,.69,.95)**2;
    const X=53,Y=-17;
    if(rise>0)dim(rise*(1-fall),()=>{
      glow(X,Y,53,sun[2],.97);
      oval(X,Y,25,25,sun[1]);oval(X,Y,23,23,sun[3]);
      for(let j=0;j<6;j++)line(X-28,Y+5+j*3,X+27,Y+5+j*3,sun[2]);
      for(let j=0;j<3;j++){
        const t=j*4;
        polygon([[32,31],[39,-3+t*3],[51,6+t*2],[68,-10+t*4],[79,12+t],[75,23],[61,34]],bloom[j===0?1:0]);
      }
    });
    for(const m of sides){
      const p=frame(m*(28+17*rise-23*fall),10*(1-rise)+36*fall,0,m);
      for(const [w,col] of [[10,bloom[0]],[7,sun[1]],[3,sun[2]]])line(...p(0,-32),...p(2,37),col,w);
      for(const [w,col] of [[8,bloom[0]],[4,'#e85933'],[2,sun[3]]])join(p,col,w,[-46,-34],[7,-34],[20,-37],[28,-41]);
      join(p,bloom[0],6,[-17,-20],[15,-20]);join(p,sun[2],3,[-17,-20],[15,-20]);
      const cutAt=m===1?.45:.405;
      const release=seg(u,cutAt,.9),drop=release**2*67;
      const [x,y]=p(16+m*2*sin(u*9)+release*13,-3+drop);
      line(...p(17,-36),...p(17,-13),gold[0],2);line(...p(17,-36),...p(17,-13),gold[3]);
      dim(1-release,()=>{
        line(x,y-12,x,y+18,bloom[0],3);
        oval(x,y,8,12,bloom[0]);oval(x,y,7,10,sun[2]);oval(x-1,y,4,10,sun[3]);
        for(let j=-8;j<=8;j+=4)line(x-5,y+j,x+5,y+j,sun[1]);
        glow(x,y,24,sun[3],.71);line(x-4,y-11,x+4,y-11,bloom[0],3);
      });
      // Wind changes as the sword passes. Petals keep their momentum.
      let a=30*m,b=42;
      for(let i=0;i<6;i++){
        const t=ease(u,.014*i,.21+.026*i);
        const X=m*(29+(8+i*6)*t),Y=42-(9+i*6)*t+4*sin(i*3+m)*t;
        dim(1-release,()=>{
          line(a,b,X,Y,bloom[0],4);line(a,b-1,X,Y-1,bloom[2]);
        });
        a=X;b=Y;
        const r=t*(1-release**2), cx=X+23*release*release,cy=Y-26*release+47*release**2;
        for(let j=0;j<5;j++){
          const h=PI*.4*j+i+release*m*3;
          const v=frame(cx,cy,h,1,r);
          const tip=7+release*(13+6*cos(j));
          facet(v,petals[0],[0,0],[tip-2,-4],[tip+2,-1],[tip,3],[4,4]);
          facet(v,petals[2+i%2],[1,0],[tip-2,-3],[tip+1,-1],[tip-2,3]);
          line(...v(3,-1),...v(tip-1,-2),petals[4]);
        }
        glint(cx,cy,5*r,gold);
      }
      scatter(u-cutAt,.53,petals,m*48,0,{shape:'petal',n:20,w:14,h:49,dx:1,dy:-.58,grav:118,speed:88,seed:21+m});
    }
    cut(u-.385,.34,bloom,0,-1,172,-13,7,.04);
    cut(u-.418,.25,silver,0,-2,168,-12,2);
    flare(u-.45,.21,gold,63,-15,20);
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
  // Sable. The flock folds into two clawed black wings. Three talons rake
  // through each membrane and tear the shadows back into separate bats.
  function xSable(u) {
    const K=C.violet;
    for(const m of sides) {
      const v=u-(m>0?.045:0);
      const rise=ease(v,.07,.34),snap=glide(v,.365,.49),leave=seg(v,.55,.81);
      const x=m*(17+43*rise-7*snap-23*leave),y=12-40*rise+19*snap-14*leave;
      const p=frame(x,y,-.61*(1-rise)+.26*snap,m);
      dim(rise*(1-leave),()=>{
        glow(x,y,48,K[2],.86);
        const h=12*sin(v*11);
        facet(p,K[0],[-34,4],[-10,3],[1,-14],[9,-18],[7,-8],[27,-17+h],[22,1],[27,24],[17,19],[13,39],[1,31],[-10,49],[-20,41],[-27,54]);
        // Three moving struts pull the scalloped wing taut.
        for(const [X,Y] of [[22,19],[13,39],[-10,49]]){
          facet(p,K[1],[0,-6],[X-1,Y-5],[X-9,Y-15],[X-22,Y-14]);
          facet(p,C.shade[0],[0,-4],[X-2,Y-11],[X-12,Y-14]);
          join(p,K[2],3,[0,-6],[X*.61+3,Y*.31],[X,Y-3]);
          join(p,silver[3],1,[0,-6],[X*.56+3,Y*.31],[X,Y-3]);
        }
        join(p,silver[2],3,[-29,13],[1,-6],[12,-10],[26,-17+h]);
        join(p,silver[4],1,[-29,11],[0,-8],[12,-11],[26,-18+h]);
        for(const n of [-1,1])facet(p,silver[3],[n*2,-5],[n*5,-15],[n*13,-22],[n*7,-11],[n*6,-5]);
        jewel(x,y-4,8,K);glint(x,y-4,6+6*blink(v,.29,.5),silver);
      });
      for(let j=0;j<3;j++){
        const t=seg(v,.32+.03*j,.69+.038*j), f=sin(t*PI);
        if(f<.01)continue;
        const cx=m*(24+11*j),cy=-9+6*j;
        arc(cx,cy,32,49,m>0?-1.1:PI+1.1,(m>0?-1.1:PI+1.1)+m*2.26*easeOut(t),9*f,K);
        streak(cx+m*9,cy+33,cx+m*27,cy-24,3*f,silver);
      }
      for(let j=0;j<7;j++){
        const a=seg(v,j*.016,.225+j*.012),b=seg(v,.50+j*.019,.818+j*.02);
        const t=1-a+b;
        if(t<=0||t>=1)continue;
        const X=m*(45+t*(24+h1(j,m)*16)),Y=-2+t*(20*j-64);
        bat(X,Y,m*(b-.46),v*28+j*2,.7+sin(t*PI)*.44);
      }
    }
  }

  // Revolver cylinders index in opposite directions. A chamber goes black
  // only as its primer flashes. The spent brass tumbles clear on recoil.
  function xSix(u) {
    const steel=['#140f19','#342532','#79554a','#d99764','#ffe6b1'];
    for(const m of sides){
      const q=u-(m>0?.089:0),draw=ease(u,0,.26),fade=seg(q,.69,.92);
      let turn=0,kick=0;
      for(let j=0;j<3;j++){
        const t=q-.25-j*.178;
        turn+=glide(t,-.097,-.009)*2*PI/3;
        kick+=blink(t,0,.125);
      }
      const x=m*(25+31*draw-4*kick-20*fade**2),y=m*9*(1-draw)+12*fade;
      const p=frame(x,y,-.13*kick,m);
      glow(x,y,37,sun[2],.7*kick);
      dim(draw*(1-fade),()=>{
        facet(p,steel[0],[-33,-37],[-3,-34],[6,-27],[5,-14],[9,27],[4,37],[-11,43],[-32,31]);
        for(const n of sides){
          facet(p,steel[1],[-28,34*n],[-1,31*n],[3,25*n],[0,16*n],[-20,13*n]);
          join(p,gold[2],2,[-22,29*n],[-4,27*n],[2,19*n]);
          rivet(...p(-6,22*n),3,steel);
        }
        for(const [r,i] of [[23,0],[21,3],[20,1],[18,2],[17,1]])oval(x,y,r,r,steel[i]);
        for(let j=0;j<3;j++){
          const fired=q>=.25+j*.178;
          const a=2*PI*(j+1)/3-turn;
          const X=x+m*10*cos(a),Y=y+10*sin(a);
          oval(X,Y,9,9,steel[0]);oval(X,Y,7,7,steel[2]);
          oval(X,Y,6,6,sun[0]);
          if(!fired){
            oval(X,Y,6,6,gold[2]);oval(X,Y,5,5,gold[3],1);rivet(X,Y,2,steel);
            dot(X-3,Y-4,gold[4]);
          }
          line(X-3,Y-7,X+3,Y-7,steel[4]);
        }
        rivet(x,y,3);arc(x,y,22,22,turn-.4,turn+.74,3,C.straw);
      });
      for(let j=0;j<3;j++){
        const t=q-.25-j*.178;
        if(t<0||t>.32)continue;
        const f=seg(t,0,.32),g=ease(t,0,.12);
        const Y=(j-1)*44;
        const X=m*(61+15*g);
        flare(t,.14,sun,x+m*11,y,21);
        streak(x+m*8,y,X,Y*g,6*(1-f)**2,sun);
        sparks(t,x+m*10,y,sun,m,j-1,9,156,j+5);
        const caseAt=frame(m*(68+6*g),-28*sin(f*PI)+39*f,t*31,m,1-f**2);
        facet(caseAt,gold[0],[-6,-3],[6,-3],[6,3],[-6,3]);
        join(caseAt,gold[2],4,[-5,0],[5,0]);
        join(caseAt,gold[4],1,[-5,-1],[4,-1]);join(caseAt,gold[3],2,[-5,-3],[-5,3]);
      }
    }
  }

  // Glassblower. Two beads of molten glass inflate on the blowpipes. A
  // cooling front turns the glass emerald before it breaks along the ribs.
  function xGlass(u) {
    for(const m of sides){
      const q=u-(m>0?.041:0),k=ease(q,0,.29), t=seg(q,.57,.91);
      const x=m*(24+32*k),y=26-33*k+4*sin(q*12);
      const r=3+17*glide(q,.1,.425)+2*blink(q,.4,.57);
      const cool=round(glide(q,.26,.52)*12)/12;
      const K=sun.map((c,j)=>TPBrush.mix(c,cold[j],cool));
      const p=frame(x,y,-.43*k,m);
      const neck=41+23*ease(t,0,.64);
      join(p,C.steel[0],6,[0,neck],[0,12+29*t]);
      join(p,C.steel[2],4,[0,neck],[0,12+29*t]);join(p,C.steel[4],1,[-1,neck],[-1,12+29*t]);
      join(p,gold[3],2,[-4,20+27*t],[4,20+27*t]);
      glow(x,y,43,K[2],.97*(1-t));
      // Every shard follows a different outward parabola. All share the
      // same angular seam until the instant the hot vessel separates.
      const corners=12;
      for(let i=0;i<corners;i++){
        const a=i*2*PI/corners,b=(i+1)*2*PI/corners;
        const shift=a+.11*sin(q*6), dist=(16+h1(i,m)*22)*easeOut(t);
        const px=x+m*cos(shift)*dist,py=y+sin(shift)*dist+26*t*t;
        const v=frame(px,py,t*(i%2?1.46:-1.28),m,1-t*t);
        const glass=(c,h)=>v(cos(c)*r*h,sin(c)*r*h*1.12);
        const A=glass(a,1),B=glass(b,1),D=glass(b,.69),E=glass(a,.69);
        polygon([A,B,D,E],K[i<6?2:3]);
        polygon([A,E,D],K[i%3?1:2]);
        polygon([D,E,v(0,0)],K[cool<.5?3:i%2?1:0]);
        line(...A,...B,K[0],3);line(...A,...B,K[4]);
        if(i%2===0 || t)line(...A,...E,K[4],2);
        if(t>0)line(...v(0,0),...D,K[3]);
      }
      if(t===0) {
        const a=-2.4+q*4.5;
        arc(x,y,r*.82,r*.98,a-1.37,a,5,K);
        arc(x,y,r*.8,r*.98,a+1.83,a+2.63,3,K);
        glint(x+r*.61*cos(a),y+r*.61*sin(a),7,K);
        dim(.74,()=>oval(x,y+r*.27,r*.56,r*.24,K[3],1));
        for(let j=0;j<4;j++){
          const h=(q*2.1+j*.25)%1;
          oval(x+(j-1.5)*r*.22,y+(1-h*2)*r*.59,1+h,1+h,K[4],1);
        }
      }
      flare(q-.57,.16,K,x,y,24);sparks(q-.57,x,y,K,m,-.7,14,105,19+m);
    }
  }

  // Tailor. A gold tape spools out at the left, alongside a needle pulling
  // a scarlet thread. The black shears snip the taut seam on the right.
  function xTailor(u) {
    const rise=ease(u,0,.29),snip=glide(u,.38,.47),fall=seg(u,.62,.94)**2;
    const K=C.violet;
    const hand=frame(-24-33*rise+32*fall,5+28*fall,.43-.34*rise,-1);
    const s=seg(u,.47,.88);
    // Rolling spool and unwinding measuring tape.
    facet(hand,bloom[0],[-15,-14],[15,-14],[15,15],[-15,15]);
    for(let j=0;j<27;j++){
      const y=j-13,w=12+round(2*cos(j*.81+u*17));
      join(hand,bloom[j%3===0?1:2],2,[-w+1,y],[w-2,y]);
      join(hand,bloom[3],1,[0,y],[8,y]);
      join(hand,bloom[4],1,[2+round(3*sin(j*.14)),y],[6,y]);
    }
    for(const m of sides){
      const [x,y]=hand(0,m*13);
      oval(x,y,16,5,gold[0]);oval(x,y-1,15,4,gold[2]);
      oval(x,y-2,12,2,gold[3],1);oval(x,y-2,4,2,gold[1]);
    }
    for(let j=0;j<69;j++){
      const t=j/69, h=8*sin(2*PI*t+6*u);
      const X=-17-(23+t*22)*rise+h+18*fall,Y=12+24*t+6*cos(t*5+u*4);
      line(X,Y-4,X,Y+4,gold[1],3);line(X,Y-3,X,Y+3,gold[3],2);
      if(j%6===0)line(X,Y-4,X,Y-(j%18?2:0),gold[0]);
    }
    const needle=frame(-16-39*rise+23*fall,-4-28*rise+12*fall,.6-1.17*s);
    join(needle,silver[0],4,[0,20],[0,-15]);join(needle,silver[4],2,[0,20],[0,-15]);
    oval(...needle(0,-13),2,3,silver[2],1);
    line(...hand(6,-8),...needle(0,-13),bloom[3],2);
    for(const m of sides){
      const wind=ease(u,.02,.38);
      for(let j=0;j<9*wind;j++){
        const y=m*(36-9*j)+(j-4)*15*s*s;
        const x=m*(39+s*7*sin(j+9*s));
        line(x,y,x+7*m,y-m*8,silver[0],3);
        line(x,y,x+7*m,y-m*8,bloom[3]);
        line(x+7*m,y,x,y-m*8,gold[2],2);
        dot(x,y-m*8,gold[4]);
      }
    }
    // Inlaid black steel, handles on independent pivots.
    const x=28+32*rise-28*fall,y=9-4*rise+16*fall;
    for(const m of sides){
      const a=m*(.4*(1-snip)+.064+.34*s)-.42*snip+.28*fall;
      const p=frame(x,y,a);
      facet(p,K[0],[-2,17],[-4,4],[-2,-37],[2,-23],[2,14]);
      facet(p,silver[1],[-1,9],[0,-33],[3,-20],[2,5]);
      join(p,silver[4],1,[-2,-34],[2,-22],[2,6]);
      join(p,gold[3],1,[0,-20],[0,-6]);
      const [hx,hy]=p(-8*m,17);
      oval(hx,hy,10,13,K[0],6);oval(hx,hy,8,11,silver[1],4);
      oval(hx,hy,7,9,gold[3],1);
      arc(hx,hy,9,12,3.1,5.3,3,silver);
    }
    rivet(x,y,4);jewel(x,y,3,K);
    flare(u-.47,.21,silver,x,-14,20);
    sparks(u-.47,x,-14,gold,1,-1,12,119,22);
  }

  // Rod Bearer. A bank of telescoping copper rods fans out around each side.
  // Their capacitors fill independently before the spark crosses the gap.
  function xRod(u) {
    const K=C.violet, copper=['#280e16','#693128','#c36936','#ffba60','#fff4c3'];
    for(const m of sides) {
      const rise=ease(u,0,.32),fall=seg(u,.69,.96)**2;
      const ox=m*(18+25*rise-18*fall),oy=43-13*rise+6*fall;
      const tips=[];
      for(let j=0;j<3;j++){
        const k=ease(u,.047*j,.25+.043*j)*(1-fall);
        const p=frame(ox,oy,.09+k*(j*.23-.045),m);
        const h=(79-j*8)*k;
        const [x,y]=p(0,-h);
        tips.push([x,y]);
        join(p,copper[0],8,[0,0],[0,-h]);
        join(p,copper[2],5,[0,0],[0,-h]);join(p,copper[4],1,[-1,0],[-1,-h]);
        for(let n=0;n<6;n++){
          const l=-(18+n*5)*k;
          join(p,copper[0],4,[-4,l],[4,l-1]);
          join(p,copper[2],2,[-4,l],[4,l-1]);
          if(u>.29+n*.018+j*.019)join(p,K[3],1,[-3,l],[2,l-1]);
        }
        const r=6*k;
        const beam=seg(u,.16+j*.045,.38+j*.045);
        if(beam>0&&beam<1)glint(...p(0,-h*beam),7*sin(beam*PI),K);
        if(k>0) {
          oval(x,y,r+1,r+1,copper[0]);oval(x,y,r,r,copper[2]);
          oval(x,y,r*.68,r*.68,K[0]);oval(x,y,r*.47,r*.47,sun[3]);
          glint(x,y,5*k+8*blink(u,.35+j*.018,.56+j*.042),sun);
        }
      }
      const t=u-.42;
      if(t>=0&&t<.34) {
        for(let j=0;j<2;j++)fork(...tips[j],...tips[j+1],t/.34,K,6,j+m*6);
        fork(...tips[0],m*32,-54,t/.34,C.storm,5,m*9);
        fork(...tips[2],m*66,20,t/.34,K,8,12+m);
        fork(m*66,20,ox,oy,t/.34,C.storm,4,7+m);
        sparks(t,ox,oy,sun,m,-1,12,159,m+3);
      }
      for(const [r,i] of [[14,0],[12,2],[11,4],[10,1],[9,0],[6,2],[4,3]])oval(ox,oy,r,r,i===0?K[0]:copper[i]);
      glow(ox,oy,21,sun[2],1);glint(ox,oy,14*blink(u,.34,.69),K);
      for(let j=0;j<8;j++){
        const a=j*PI/4+.74*rise;
        dot(ox+11*cos(a),oy+11*sin(a),copper[0]);
      }
    }
  }

  // Ticket Man. Three tickets fan out beneath a pair of spring-loaded brass
  // punches. The punched stars and perforated stubs flutter in different arcs.
  function xTicket(u) {
    for(const m of sides){
      const age=u-(m<0?.38:.5), snap=glide(age,-.083,0)-.72*glide(age,.07,.19);
      const pop=seg(age,0,.42);
      const X=25+37*ease(u,0,.26)-35*pop**2;
      for(let j=-1;j<=1;j++) {
        const k=ease(u,.048*(j+1),.24+.04*(j+1));
        const K=j===0?gold:m*j>0?bloom:C.sky;
        const a=.96*j*k-m*.14+pop*j*.23;
        const p=frame(m*(X-31+6*k),-4,a,m,1.14);
        const drop=pop*(j+1)*14;
        const stub=frame(...p(29+8*pop,drop-13*sin(PI*pop)),a+pop*4*m,m,1.14);
        for(const [v,l,r] of [[p,0,26],[stub,-3,6]]) {
          dim(v===p?1:1-pop,()=>{
            for(const [d,i] of [[0,0],[1,3],[2,1]]){
              const h=10-d;
              facet(v,K[i],[l+d,-h],[r-d,-h],[r-d,h],[l+d,h]);
            }
            join(v,K[3],1,[l+2,-7],[r-2,-7]);join(v,K[3],1,[l+2,7],[r-2,7]);
            for(let i=-5;i<7;i+=3)dot(...v(r-3,i),K[4]);
          });
        }
        jewel(...p(15,0),5,K);
        if(j!==0)continue;
        if(age>0){
          oval(...p(17,0),4,4,silver[0]);
          glint(...p(17+13*pop,-26*pop),8*(1-pop),K);
        }
      }
      // Handles spread below the ticket. The upper jaw meets the lower jaw
      // before the coil opens them again.
      const px=m*(X+8),py=1-15*pop;
      for(const n of sides){
        const p=frame(px,py,n*(.18*(1-snap)+.051)+pop*.91,m);
        facet(p,silver[0],[-17,-13*n],[-8,-11*n],[2,-3*n],[10,21*n],[4,24*n],[-5,2*n],[-17,0]);
        join(p,silver[2],5,[-16,-9*n],[-7,-7*n],[0,0],[7,21*n]);
        join(p,silver[4],1,[-16,-11*n],[-7,-9*n],[1,0],[9,21*n]);
        join(p,gold[2],4,[-15,-7*n],[-15,-3*n]);join(p,gold[3],3,[6,19*n],[7,22*n]);
        join(p,gold[0],8,[4,17*n],[9,33*n]);join(p,gold[2],5,[4,17*n],[9,33*n]);join(p,gold[3],1,[2,16*n],[7,33*n]);
      }
      rivet(px,py,4);dot(px,py,silver[0]);
      flare(age,.17,gold,px-m*13,py,16);
      scatter(age,.41,gold,px-m*13,py,{n:9,shape:'chip',dx:m,dy:-1,speed:143,grav:190,seed:4+m});
    }
  }

  // Night Clerk. A heavy ring of keys swings in. One key turns on its long
  // axis inside a clockwork lock, opening the shackle and freeing the gears.
  function xClerk(u) {
    const k=ease(u,.015,.27), drop=seg(u,.7,.96)**2;
    const angle=sin((u-.29)*11)*.42*(1-u);
    const x=-21-34*k+25*drop,y=-43+20*k-18*drop;
    const twist=glide(u,.33,.48),open=ease(u,.48,.62);
    const steel=['#161323','#4a3241','#b17c54','#eeb863','#fff8bd'];
    const X=-x,Y=3+13*drop;
    for(const [dx,dy,r] of [[-8,15,13],[12,24,11],[-5,36,9]]){
      const cx=X+dx+dx*open*.5,cy=Y+dy+6*open;
      for(let j=0;j<10;j++) {
        const p=frame(cx,cy,j*.2*PI+Math.sign(dx)*(u*1.94+twist*1.53));
        join(p,gold[1],5,[0,r-3],[0,r+2]);join(p,gold[3],1,[0,r],[0,r+2]);
      }
      oval(cx,cy,r,r,steel[0]);oval(cx,cy,r-1,r-1,steel[2],3);rivet(cx,cy,3);
    }
    for(let j=-2;j<=2;j++) {
      const angleKey=angle-.14*j+.14*sin(u*12+j);
      const h=j===0?63:56-4*abs(j);
      const p=frame(x,y,angleKey);
      const K=j%2===0?gold:steel;
      const [hx,hy]=p(j*5,15);
      line(hx,hy,...p(j*5,h),K[0],6);
      line(hx,hy,...p(j*5,h),K[2],4);
      line(hx-1,hy,...p(j*5-1,h),K[4]);
      for(const b of [23,26,h-2,h-7])join(p,K[3],3,[j*5-2,b],[j*5+(b>30?7:3),b]);
      oval(hx,hy,5,6,K[0],4);oval(hx,hy,4,5,K[3],2);
    }
    line(-29,-50,x,y-9,gold[0],5);line(-29,-50,x,y-9,gold[2],2);
    oval(x,y,16,16,gold[0],5);oval(x,y,15,15,gold[2],3);
    arc(x,y,15,15,PI+angle,PI*1.8+angle,4,gold);
    jewel(x,y,10,gold);jewel(x,y,7,bloom);
    // Open shackle. Pin the left leg inside the box as the other leg lifts.
    for(const [i,w] of [[0,7],[2,5],[4,1]]){
      const a=Y-18-12*open;
      oval(X-3*open,a,11,13,silver[i],w);
      line(X-11-3*open,a,X-11,Y,silver[i],w);
      line(X+11-3*open,a,X+11-3*open,Y-8-15*open,silver[i],w);
    }
    for(const [d,i] of [[0,0],[2,3],[3,1],[5,2]]){
      rect(X-19+d,Y-13+d,39-2*d,29-2*d,gold[i]);
    }
    for(const m of sides)for(const n of sides)rivet(X+m*14,Y+n*8,1,steel);
    oval(X,Y,11,11,gold[0]);oval(X,Y,10,10,gold[3],2);
    const p=frame(X,Y,twist*PI*.5);
    oval(X,Y,5,5,steel[1]);join(p,steel[1],5,[0,0],[0,7]);
    const face=abs(cos(PI*twist));
    const h=17*(1-glide(u,.17,.34))+21*drop;
    line(X,Y,X-h,Y,gold[4],2);
    oval(X-h,Y,3+face*5,8,gold[0],4);
    oval(X-h,Y,2+face*5,7,gold[3],2);dot(X-h-1,Y-6,gold[4]);
    flare(u-.48,.25,gold,X,Y-10,21);flare(u-.52,.19,bloom,x,y,14);
    sparks(u-.49,X,Y-9,gold,1,-1,11,148);
  }

  // Host. A matched silver dinner service catches the candlelight. The lids
  // lift a beat apart and reveal a flame on each platter.
  function xHost(u) {
    const china=['#18172a','#524c68','#948da1','#e2dbe0','#fffbea'];
    for(const m of sides) {
      const t=u-(m<0?.38:.5), k=ease(u,.02,.25),lift=ease(t,0,.22),fall=seg(u,.73,.97)**2;
      const x=m*(22+34*k-21*fall),y=16+23*(1-k)+19*fall;
      const wind=sin(u*9+m*1.1);
      const p=frame(x,y,0,m);
      // Stem and foot of the salver.
      join(p,china[0],9,[0,1],[0,22]);join(p,china[3],5,[0,1],[0,21]);
      join(p,gold[2],2,[-2,4],[-2,21]);
      oval(x,y+23,13,4,china[0]);oval(x,y+22,12,3,china[3]);oval(x,y+21,7,2,gold[2]);
      for(const [r,h,i] of [[23,8,0],[22,7,2],[21,6,4],[19,4,1]])oval(x,y,r,h,china[i]);
      arc(x,y,22,6,.05,3.15,3,gold);jewel(x,y+9,5,gold);jewel(x,y+9,3,bloom);
      if(lift>0){
        const h=25*lift;
        glow(x,y-h*.58,42,sun[2],lift);
        for(let j=0;j<3;j++){
          const X=x+(j-1)*10,Y=y-h*(j===1?1:.58);
          rect(X-3,Y+2,6,y-Y,china[0]);rect(X-2,Y+2,4,y-Y,china[3]);
          rect(X-1,Y+2,2,y-Y,gold[3]);
          const turn=wind*3+j-1;
          const a=frame(X,Y,0,1,lift);
          for(const [r,i] of [[5,1],[4,2],[3,3],[2,4]])
            facet(a,sun[i],[-r,-3],[turn,-3*r],[r,-5],[1,1],[-1,2]);
          glow(X,Y-5,14,sun[3],lift*.81);
        }
      }
      const hx=x+6*m*lift,hy=y-1-43*lift;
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
      rivet(hx,hy-23,4);
      flare(t,.19,gold,x,y-9,18);
      scatter(t,.45,gold,x,y-8,{shape:'glint',n:14,w:22,speed:141,dx:m*.23,dy:-1,grav:168,seed:5+m});
    }
  }

  // Juggler. Spinning porcelain plates and flaming clubs follow different
  // parabolas. Catch glints alternate on the inner edge of each arc.
  function xJuggler(u) {
    const purple=['#210e31','#5f204b','#a02952','#ef6695','#fff3c4'];
    for(const m of sides) {
      for(let j=0;j<2;j++) {
        const t=(u-(m>0?.092:0)-j*.27)/.6;
        if(t<=0 || t>=1)continue;
        const x=m*(24+37*sin(PI*t)),y=35-66*4*t*(1-t);
        const a=PI*(3*t-.13)*m, plate=(j===1)!==(m===1);
        const Q=plate?C.sky:sun;
        for(let i=9;i>0;i--){
          const q=t-i*.022;
          if(q<=0)continue;
          const r=(10-i)*.43;
          const h=4*q*(1-q);
          oval(m*(24+37*sin(PI*q)),35-66*h,r,r,Q[i>4?1:2]);
        }
        if(plate) {
          const r=18, h=3+8*abs(cos(a));
          oval(x,y,r+1,h+1,silver[0]);oval(x,y,r,h,silver[3]);oval(x,y,r-1,h-1,silver[1]);
          oval(x,y-1,r-2,max(1,h-2),silver[4]);
          oval(x,y-1,r-5,max(1,h-4),gold[2],1);
          if(h>4)oval(x+3*cos(a),y-1,3,h*.34,purple[3]);
          glint(x+11*cos(a),y+sin(a)*h,6,gold);
        } else {
          const p=frame(x,y,a);
          join(p,purple[0],6,[0,17],[0,-13]);join(p,gold[3],3,[0,17],[0,-13]);
          rivet(...p(0,18),2);
          for(const [w,i] of [[6,0],[5,2],[3,3]]){
            facet(p,purple[i],[0,-19],[w,-12],[w*.64,-3],[0,5],[-w*.64,-3],[-w,-12]);
          }
          join(p,gold[3],2,[-5,-11],[5,-11]);join(p,gold[4],2,[-3,-3],[3,-3]);
          // Fire lags the torch rather than rotating as a solid shape.
          for(let n=6;n>=0;n--){
            const f=max(0,t-.014*n), r=4.5-.56*n;
            const X=m*(24+37*sin(PI*f))+sin(PI*(3*f-.13)*m)*18;
            const Y=35-66*4*f*(1-f)-cos(PI*(3*f-.13)*m)*18-n;
            oval(X,Y,r,r+1,sun[2]);oval(X,Y,r*.67,r*.7,sun[n<3?4:3]);
          }
          glow(...p(0,-18),19,sun[2],.97);
        }
      }
      for(let j=0;j<3;j++) {
        const t=(u-(m>0?.08:0)-j*.16)/.49;
        if(t<=0||t>=1)continue;
        const K=[gold,C.violet,C.sky][j],at=f=>[m*(30+44*sin(f*PI)),39-67*4*f*(1-f)+23*sin(f*PI*2)];
        const [x,y]=at(t);
        streak(...at(max(0,t-.086)),x,y,2,K);
        rivet(x,y,4,K);glint(x-1,y-1,5,K);
        flare(u-.32-.16*j,.12,K,44*m,21,8);
      }
    }
  }

  return {xReaper,xKnight,xHaru,xSable,xSix,xGlass,xTailor,xRod,xTicket,xClerk,xHost,xJuggler};
})();
