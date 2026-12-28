'use strict';
// The two halves of the case meet, tossing the first-turn marker into the air.
// All cues are sampled from the opening clock, including the sparks and rebound.
const TPFieldEntrance=(()=>{
  const {PI,round,min,max,abs,sin,cos}=Math;
  const {rect,line,oval,polygon,streak}=TPFieldPixel;
  const brass=['#220e13','#874323','#df8732','#ffd078','#fff4ca'];
  const jade=['#061613','#145343','#2da074','#89e3af','#e6fff1'];
  const ruby=['#1c0915','#751726','#d04627','#ff9954','#ffedcd'];
  const phase=(t,at,d)=>clamp((t-at)/d,0,1);
  const ease=u=>1-(1-u)**3;
  function glow(x,y,r,col){
    const g=UI.g,grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,grad);
  }
  function shine(x,y,r){
    if(r<1)return;
    polygon([[x-r,y],[x-2,y-1],[x,y-r*.83],[x+2,y-1],[x+r,y],[x+2,y+1],[x,y+r*.83],[x-2,y+1]],brass[3]);
    line(x-r*.72,y,x+r*.72,y,'#fffbe3');
    line(x,y-r*.56,x,y+r*.56,'#fffbe3');
    rect(x-1,y-1,3,3,'#ffffff');
  }
  function sparks(x,y,t,r){
    if(t<0||t>.58)return;
    const g=UI.g,u=t/.58;
    g.save();g.globalAlpha*=1-u*u;
    for(let i=0;i<44;i++){
      const a=2.4*i,rad=r*(.36+.64*(i*37%43)/43),d=ease(u)*rad;
      const X=round(x+d*cos(a)),Y=round(y+.76*d*sin(a)+u*u*23);
      if(i%9===0)shine(X,Y,7*(1-u));
      else if(u<.36)streak(X-cos(a)*19*(1-u),Y-sin(a)*14*(1-u),X,Y,2.2*(1-u),brass);
      else rect(X,Y,1+i%2,2,brass[2+i%3]);
    }
    g.restore();
  }
  function pot(x,y){
    oval(x,y+3,6,5,'#28130e');oval(x,y+2,5,5,'#c56c27');
    oval(x-1,y+1,4,4,'#ffba4f');rect(x-4,y-4,9,4,'#844115');
    rect(x-5,y-6,11,3,brass[1]);rect(x-5,y-6,11,1,brass[4]);rect(x-5,y-5,11,1,brass[3]);
    rect(x-3,y,2,3,brass[4]);
  }
  function chip(cx,cy,t,first){
    if(t<.36)return;
    const g=UI.g,p=phase(t,.46,.45),arc=sin(p*PI);
    const squash=cos(p*PI*3), bounce=sin(PI*phase(t,.91,.123));
    const size=ease(phase(t,.36,.078))*(1+.27*arc+.055*bounce);
    const high=round(min(H*.185,76)*arc+6*bounce);
    const K=first?ruby:jade;
    glow(cx,cy,82,'#ffc35559');
    oval(cx,cy+14,round(39-10*arc),round(27-18*arc),'#10070b80');
    g.save();g.translate(cx,cy-high);g.scale(size,size);g.rotate(.19*arc);
    // Keep the milled edge thick even when the coin turns edge-on.
    const ry=round(34*abs(squash));
    for(let i=6;i>0;i-=2)oval(0,i,35,ry+1,i===6?brass[0]:i===4?brass[1]:brass[2]);
    g.scale(1,max(.025,abs(squash)));
    oval(0,0,36,36,brass[0]);oval(0,0,34,34,brass[2]);oval(0,-1,33,33,brass[4]);
    oval(0,0,32,32,K[1]);
    for(let i=0;i<16;i++){
      const a=PI*i/8,dx=cos(a),dy=sin(a);
      line(dx*26,dy*26,dx*30,dy*30,i%2?brass[2]:brass[4],i%2?3:5);
    }
    oval(0,0,26,26,brass[0]);oval(0,0,25,25,brass[3]);oval(0,0,23,23,K[0]);
    oval(0,0,21,21,K[2],1);
    if(squash>0){
      const T=bigText('VS',2,brass[4],{outline:brass[0]});
      drawT(g,T,-round(T.tw/2),-round(T.th/2));
    }else{
      pot(0,-9);pot(-8,6);pot(8,6);
    }
    g.restore();
    if(t>.91){
      const a=(t-.91)*5;
      shine(cx+32*cos(a-2.3),cy+32*sin(a-2.3)-high,13*sin(PI*phase(t,.91,.56)));
    }
  }
  function caption(s,x,y,width,color){
    let T=bigText(s,2,color,{outline:'#130910',ow:2});
    if(T.tw>width)T=bigText(s.replace(/^THE /,''),2,color,{outline:'#130910',ow:2});
    if(T.tw>width)T=bigText(s,1,color,{outline:'#130910'});
    drawT(UI.g,T,round(x-T.tw/2),round(y-T.th/2));
  }
  function wing(choice,t,d,cx,top,h,dx){
    const g=UI.g,right=d>0,K=right?ruby:jade,base=top+h, band=base-46;
    const lean=round(h*.145),x=cx+round(d*(cx*.49)),outer=d<0?-8:W+8;
    const half=band-top;
    g.save();g.translate(d*dx,0);
    // Portrait and backing cloth remain rigid inside two diagonal brass rails.
    g.beginPath();g.moveTo(outer,top);g.lineTo(cx+lean,top);
    g.lineTo(cx-lean,base);g.lineTo(outer,base);g.closePath();g.clip();
    rect(-8,top,W+16,h,K[0]);
    if(right){
      TPFieldSeats.art(choice.foe,cx-lean,top,cx+lean+8,h);
      const fade=g.createLinearGradient(cx-lean,0,W,0);
      fade.addColorStop(0,'#210611');fade.addColorStop(.4,'#58131b09');
      fade.addColorStop(.83,'#58131b05');fade.addColorStop(1,'#32070e9c');
      rect(cx-lean,top,cx+lean+8,h,fade);
    }else{
      glow(x,top+half*.48,min(cx*.79,half),'#287858ff');
      for(let j=3;j<half;j+=3)rect(0,top+j,cx+lean,1,'#001a1333');
      for(let j=0;j<2;j++)oval(x,top+half*.49,cx*.44-j*4,half*.45-j*4,'#d3af5a60',1);
      const z=min((cx-32)/124,half/81),spread=ease(phase(t,.11,.38));
      for(const j of [-1,1,0]){
        g.save();g.translate(x+round(j*31*z*spread),round(top+half*.5+(j?4:-2)));
        g.rotate(j*.239*spread);
        TPFieldCards.small({id:choice.deck[9+j*3]},-22*z,-28*z,z,false,{enlarged:true});g.restore();
      }
    }
    const shade=g.createLinearGradient(0,band-17,0,base);
    shade.addColorStop(0,'#10091400');shade.addColorStop(.28,'#130912d4');shade.addColorStop(1,'#0b080df7');
    rect(-5,band-17,W+10,64,shade);
    rect(0,band,cx*2,1,K[2]);
    for(const dir of [-1,1]){
      const sx=x+dir*round(cx*.33);
      line(sx,band,sx-dir*8,band+9,K[3],2);
      line(sx+dir*6,band,sx-dir*2,band+9,K[2]);
    }
    caption(right?choice.foe.name:'YOU',x,band+16,cx-64,K[4]);
    uiText(right?choice.foe.deck:choice.mine,x,base-7,{align:'center',color:brass[3]});
    for(const y of [top,base-4]){
      rect(-4,y,W+8,4,brass[1]);rect(-4,y+1,W+8,1,brass[3]);rect(-4,y+2,W+8,1,brass[2]);
    }
    line(cx+lean,top,cx-lean,base,brass[0],8);
    line(cx+lean+d*2,top,cx-lean+d*2,base,brass[2],3);
    line(cx+lean+d*3,top,cx-lean+d*3,base,brass[4]);
    g.restore();
  }
  function draw(A,choice,t,ui){
    if(t<0||t>=1.92)return;
    const g=UI.g,cx=round(W/2),cy=round(H/2),h=min(298,round(H*.69)),top=cy-round(h/2)-6;
    const enter=phase(t,0,.4),exit=phase(t,1.64,.28);
    const clash=phase(t,.4,.18),first=A.s.first;
    const dx=round((cx+h*.18)*((1-enter)**1.64+exit*exit)-5*sin(PI*clash));
    g.save();g.globalAlpha*=1-exit*exit;
    rect(0,0,W,H,'rgba(10,4,10,'+(.82*ease(phase(t,0,.19)))+')');
    const titleY=round(top*.5)-12;
    ui.giltHeading('THREE FIELDS',cx,titleY,min(500,W-60));
    for(const d of [-1,1])wing(choice,t,d,cx,top,h,dx);
    const hit=cy-18;
    if(t>.4 && clash<1){
      g.save();g.globalAlpha*=(1-clash)**2;
      for(const d of [-1,1])polygon([[cx,hit-22],[cx,hit+22],[cx+d*cx,hit]],brass[4]);
      glow(cx,hit,144,'#ffc686ec');g.restore();
    }
    chip(cx,hit,t,first);
    sparks(cx,hit,t-.4,132);
    sparks(cx,hit,t-.91,88);
    // Carry the chip's glint out over the winning player's brass edging.
    if(t>=.91 && t<1.37) {
      const v=phase(t,.91,.46),dir=first?1:-1, X=cx+dir*(cx-15)*ease(v);
      const Y=top+h-2;
      g.save();g.globalAlpha*=1-v**3;
      line(X-dir*min(61,Math.abs(X-cx)),Y,X,Y,brass[3],2);
      line(X-dir*min(28,Math.abs(X-cx)),Y,X,Y,brass[4]);
      shine(X,Y,10*(1-v*v));
      g.restore();
    }
    if(t>=.91){
      const u=ease(phase(t,.91,.125)),y=round((top+h+H)/2-2+12*(1-u));
      g.save();g.globalAlpha*=u;
      const words=first?choice.foe.name+' GOES FIRST':'YOU GO FIRST';
      const w=min(cx-82,180);
      polygon([[cx-w-9,y-15],[cx+w+8,y-15],[cx+w,y+15],[cx-w-17,y+15]],'#241316');
      rect(cx-w+4,y-15,2*w,1,brass[2]);rect(cx-w-4,y+14,2*w,1,brass[2]);
      ui.giltHeading(words,cx,y-7,w*2-10,1);
      for(const d of [-1,1])shine(cx+d*w,y,6);
      g.restore();
    }
    g.restore();
  }
  return {draw};
})();
