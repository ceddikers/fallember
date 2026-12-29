'use strict';
// The dealer's case and its decklist share one set of coordinates. Preview
// and release both use aim(), including after a scroll or a change of scale.
const TPFieldCarry=(()=>{
  const U=TPUI,B=TPFeel,C=TPFieldCards,F=TPFields;
  const {abs,min,max,round,floor,sin,PI}=Math;
  const {rect,line,polygon}=TPFieldPixel;
  const {inset}=TPFieldTable;
  const amber='#ffd577',mint='#9cfabb',red='#ff9975',paper='#fff5dc',ink='#160f15';
  const blend=(a,b,u)=>a+(b-a)*u;
  const ease=u=>1-(1-u)**3;
  const inside=(x,y,l,t,w,h)=>x>=l&&x<l+w&&y>=t&&y<t+h;
  const tint=a=>a?.swap?amber:a?.outgoing?red:a?.incoming?mint:'#bc9553';
  function create({lift,apply,turn}){
    // Page turns use animation time, but swipes and edge scrolling
    // must track the player's finger at its original speed.
    const rate=Proto.animationRate??1;
    let L,sheet,rail,held,flight,target,pending;
    function spread(layout,prints,swap){
      L=layout;sheet=prints;pending=swap;
      if(held && held.size!==L.signature){held=null;target=null;}
      if(flight && (flight.size!==L.signature || Proto.t-flight.t>.22))flight=null;
      if(held)target=aim(Mouse.x,Mouse.y);
    }
    function rows(metrics){
      rail=metrics;
      if(!held)return;
      const {x,y,w,h,log}=rail,t=Proto.t;
      const dir=held.row||!log.max||!inside(Mouse.x,Mouse.y,x,y,w,h)?0:
        Mouse.y<y+11?-1:Mouse.y>y+h-11?1:0;
      if(held.edge!==dir){held.edge=dir;held.since=t;}
      const dwell=(t-held.since)/rate;
      if(dir && dwell>.23){
        const dt=clamp((t-held.frame)/rate,0,.05);
        log.y=clamp(log.y+dt*dir*min(204,90+130*dwell),0,log.max);
        log.v=0;
      }
      held.frame=t;
      target=aim(Mouse.x,Mouse.y);
    }
    function rowSpot(id){
      const {x,y,w,h,pitch,log,sorted}=rail;
      return {x:x+w*.57,y:clamp(y+(sorted.indexOf(id)+.5)*pitch-round(log.y),y+4,y+h-4),z:.26};
    }
    function sleeve(id){
      return L.slots[sheet.findIndex(item=>item.id===id)];
    }
    function aim(x,y){
      if(!held || !rail || !U.Stage.wide || !inside(x,y,0,0,W,H))return null;
      const {id,row}=held,{x:left,y:top,w,h,sorted,log,pitch}=rail;
      if(row){
        // Undoing a drag takes no precision. The entire list and its margin
        // are safe. Pulling the card back over the book returns it to stock.
        if(!inside(x,y,L.x,L.top,L.width,L.height))return null;
        if(pending)return {incoming:pending.id,outgoing:id,swap:true};
        return {outgoing:id};
      }
      if(inside(x,y,left-5,top-4,w+10,h+8)){
        if(sorted.length<F.SIZE)return {incoming:id};
        const j=floor((y-top+round(log.y))/pitch);
        if(sorted[j])return {incoming:id,outgoing:sorted[j],swap:true};
      }
      // On touch, a quick horizontal sweep across the book turns the page.
      // Holding a print first or pausing over a checked print opts into a swap.
      if(sorted.length===F.SIZE){
        const s=L.slots.find(p=>sheet[p.i]?.marked &&
          inside(x,y,p.x-p.w/2-3,p.y-p.h/2-4,p.w+6,p.h+22));
        if(s){
          if(held.over!==s.i){held.over=s.i;held.overAt=Proto.t;}
          if(!held.touch || held.read || Proto.t-held.overAt>.20*rate)
            return {incoming:id,outgoing:sheet[s.i].id,swap:true,slot:s.i};
        }else held.over=null;
      }
      return null;
    }
    function drag(id,row=false){
      return {
        canStart:(p,dx,dy)=>!row||!p.list?.max||abs(dx)>=abs(dy)*.78,
        start(){
          const p=U.Press;
          if(!p||!rail||row!==rail.sorted.includes(id)||!lift())return;
          const t=Proto.t;
          held={id,row,t,frame:t,x:p.x,y:p.y,touch:U.Stage.touch,read:t-p.t>.31*rate,
            size:L.signature,tilt:0,px:Mouse.x,over:null};
          rail.log.v=0;target=null;flight=null;
          B.say('tpAlbumLift');
        },
        drop(x,y){
          if(!held)return;
          const h=held,a=aim(x,y),point=h.point||position(h,x,y);
          held=target=null;
          if(!a && !h.row && h.touch && !h.read && !h.visited && Proto.t-h.t<.36*rate &&
            inside(x,y,L.x,L.top,L.width,L.height) && abs(x-h.x)>max(36,abs(y-h.y)*1.6)){
            turn(Math.sign(h.x-x));return;
          }
          if(a){
            apply(a.incoming,a.outgoing);
          }else if(x!==-999)B.say('tpListInk');
          if(!B.calm && point && h.size===L.signature){
            flight={id:h.id,from:point,t:Proto.t,size:h.size,
              row:a?!!a.incoming&&!h.row:h.row,accepted:!!a};
          }
        }
      };
    }
    function position(h,x,y){
      const z=min(L.slots[0].z*1.02,1.95),half=22*z;
      // Offset the floating card as it approaches the list so the
      // highlighted row, cost, name and minus button stay unobstructed.
      const edge=rail.x-half-13,near=smooth(clamp((x-edge+19)/37,0,1));
      const dx=clamp(x-h.px,-23,23);
      h.px=x;
      h.tilt=blend(h.tilt,clamp(dx*.012,-.13,.13),.38);
      const u=B.calm?1:ease(clamp((Proto.t-h.t)/.102,0,1));
      const from=h.row?rowSpot(h.id):sleeve(h.id);
      const tx=min(x-near*12,edge),ty=y-(h.touch?32:11);
      return {x:blend(from?.x??x,clamp(tx,half+6,W-half-6),u),
        y:blend(from?.y??y,clamp(ty,28*z+13,H-28*z-21),u),
        z:blend(from?.z||z,z,u),r:B.calm?0:h.tilt+.04*near};
    }
    function floating(id,p,colour,label){
      const g=UI.g,w=round(p.z*44),h=round(p.z*56);
      g.save();g.translate(round(p.x),round(p.y));g.rotate(p.r||0);
      inset(-w/2-1,-h/2+2,w+9,h+9,'#10070dc0','#10070d9a',6);
      inset(-w/2-3,-h/2-3,w+6,h+6,colour,'#45301c',5);
      C.small({id},-w/2,-h/2,p.z,false,{enlarged:true});
      if(label){
        const width=max(w+9,uiTextW(label)+15);
        inset(-floor(width/2),round(h/2)+6,width,15,colour,ink,3);
        uiText(label,0,round(h/2)+17,{align:'center',color:paper});
      }
      g.restore();
    }
    function draw(){
      const g=UI.g;
      if(held){
        const h=held,p=h.point=position(h,Mouse.x,Mouse.y),a=target,c=tint(a);
        const {x,y,w,height,sorted}=rail;
        if(a)h.visited=true;
        if(!h.row){
          const highlight=a?.slot==null && a;
          const colour=highlight?c:sorted.length===F.SIZE?amber:mint;
          const t=y-3,b=t+height;
          for(const [l,m] of [[x-4,1],[x+w+3,-1]]){
            line(l,t+5,l,b-5,colour);
            for(const [Y,n] of [[t,1],[b,-1]]){
              line(l,Y+n*5,l+m*5,Y,colour,2);line(l+m*5,Y,l+m*20,Y,colour,2);
            }
          }
          if(highlight){
            const yy=a.swap?rowSpot(a.outgoing).y:clamp(Mouse.y,t+5,b-5);
            const X=round(p.x+22*p.z+3),Y=round(yy);
            line(X,p.y,x-7,Y,ink,3);line(X,p.y,x-7,Y,colour);
            polygon([[x-11,Y-5],[x-3,Y],[x-11,Y+5]],colour);
          }
        }else if(a){
          for(const d of [-1,1])for(const n of [-1,1]){
            const X=L.mid+d*(L.width/2-10),Y=n===1?L.top+L.height-11:L.top+9;
            line(X,Y-17*n,X,Y,c,2);line(X-17*d,Y,X,Y,c,2);
          }
        }
        const name=F.cards[h.id].name;
        const label=a?.swap?name:a?.outgoing?'- '+name:a?.incoming?'+ '+name:name;
        floating(h.id,p,c,label);
      }else if(flight){
        const q=flight,d=Proto.t-q.t,u=clamp(d/.21,0,1),k=smooth(u);
        const dest=q.row?rowSpot(q.id):sleeve(q.id);
        const x=dest?.x??L.mid,y=dest?.y??(L.top+L.height/2);
        g.save();g.globalAlpha*=1-smooth(clamp((u-.55)/.45,0,1));
        floating(q.id,{x:blend(q.from.x,x,k),y:blend(q.from.y,y,k)-sin(PI*u)*11,
          z:blend(q.from.z,dest?.z||.46,k),r:(q.from.r||0)*(1-u)},q.accepted?mint:amber);
        g.restore();
      }
    }
    return {spread,rows,drag,draw,get held(){return held;},get target(){return target;}};
  }
  return {create};
})();
