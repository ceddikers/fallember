'use strict';
// Three Fields • the deck builder. Drafts live here only until Save Deck.
// The collection and the deck both use the original Fields cards and faces.
const TPFieldBuilder=(()=>{
  const F=TPFields, U=TPUI, C=TPFieldCards, B=TPFeel;
  const {cards,SIZE}=F, {tap,over}=U, album=TPFieldAlbum;
  const {round,floor,min,max,abs}=Math;
  const {rect,dot,line,polygon,oval}=TPFieldPixel;
  const {inset}=TPFieldTable;
  const ink='#130d13', ivory='#fff1d1', gold='#ffcf7e', muted='#c2b095', jade='#8febae', coral='#ff9479';
  const tabs=['all','available','blade','cup','leaf','stone'];
  const names=['ALL CARDS','AVAILABLE','BLADE','CUP','LEAF','STONE'];
  const metals=['#b1823a','#b1823a','#a94528','#bc7b1b','#287656','#656272'];
  const light=['#ffda88','#ffda88','#ff986b','#ffcb6f','#86e2a8','#dcd8dd'];
  const type=(s,x,y,c=ivory)=>uiText(s,round(x),round(y),{align:'center',color:c});
  function spark(x,y,r,color){
    rect(x-r,y,2*r+1,1,color);rect(x,y-r,1,r*2+1,color);
    if(r>=3)rect(x-1,y-1,3,3,'#fffde4');
  }
  function arrow(x,y,m,c){
    for(let i=0;i<5;i++)rect(x+(i-2)*m,y-4+i,1,9-i*2,c);
  }
  function icon(i,x,y,c){
    if(i===0){
      for(const a of [-5,1])for(const b of [-5,1])rect(x+a,y+b,4,4,c);
    }else if(i===1){
      rect(x-5,y-5,9,11,c);rect(x-4,y-4,7,9,ink);
      rect(x-1,y-2,1,5,c);rect(x-3,y,5,1,c);
    }else U.mark(tabs[i],x-4,y-4,1,c);
  }

  function open({ids,name,original,lobby,save,feltBox,giltHeading,veil,focus}){
    let draft=original.slice(), tab='all', mana=0, swap=null;
    let notice=null, page=null, leaving=false, hovered=null, read=null;
    let fx=null, closing=false, sheet=[], spread=0, pages=1;
    const history=[], future=[], search=document.createElement('input');
    const index=new Map(ids.map(id=>{
      const d=cards[id];
      return [id,[d.name,...d.suits,...C.words({id}).map(l=>l.text),...d.rules].join(' ').toLowerCase()];
    }));
    // Keep native IME, paste and mobile keyboards. The visible field is pixel text.
    search.type='search';search.autocomplete='off';
    if(focus && ids.includes(focus))search.value=cards[focus].name;
    search.setAttribute('aria-label','Search cards by name or ability');
    search.style.cssText='position:fixed;top:0;left:0;opacity:0;width:1px;pointer-events:none;font-size:16px';
    search.oninput=()=>{
      if(closing || swap || leaving)return;
      reset();
    };
    search.onkeydown=e=>{
      e.stopPropagation();
      if(!e.isComposing && (e.key==='Enter'||e.key==='Escape')){
        e.preventDefault(); search.blur();
      }
    };
    document.body.appendChild(search);
    // An edit in progress starts from the current heights of the mana bars.
    const levels=Array(7).fill(0);
    const rate=Proto.animationRate??1;
    let lastFrame=Proto.t;
    function shortcut(e){
      if(e.target===search || U.Drag || U.Press || leaving || closing || swap)return;
      if(!(e.ctrlKey||e.metaKey)||e.altKey||e.repeat)return;
      if(e.code==='KeyZ'||e.code==='KeyY'){
        e.preventDefault();undo(e.shiftKey||e.code==='KeyY');
      }
    }
    document.addEventListener?.('keydown',shortcut);
    function close(){
      document.removeEventListener?.('keydown',shortcut);
      App.canvas.removeEventListener('wheel',wheel);
      if(U.list.fieldLedger){U.list.fieldLedger.y=0;U.list.fieldLedger.v=0;}
      search.remove();album.clear();C.tooltip(null);
    }
    const dirty=()=>draft.length!==original.length || original.some(id=>!draft.includes(id));
    function animate(kind,duration,details={}){
      fx=B.calm || !page ? null : {kind,t:Proto.t,key:page.signature,old:sheet,duration,...details};
      C.tooltip(null);
    }
    function reset(to=0){
      spread=to;notice=null;hovered=null;read=null;fx=null;
      C.tooltip(null);
    }
    function show(msg,color=gold){
      notice={msg,color,until:Proto.t+(color===coral?1.9:1.4)};
    }
    function leaf(dir){
      animate('page',.19,{dir});
      B.say('tpAlbumPage');
    }
    function choose(t){
      search.blur();
      const dir=tabs.indexOf(t)<tabs.indexOf(tab)?-1:1;
      if(t==='all'){mana=0;search.value='';}
      tab=t;reset();leaf(dir);
    }
    function findCards(){
      search.value='';mana=0;choose('available');
    }
    function changeCost(n){
      if(swap)return;
      search.blur();mana=mana===n?0:n;reset();
      animate('page',.164,{dir:mana?1:-1});
      B.say('tpMark',!!mana);
    }
    function cancelSwap(){
      if(!swap)return;
      swap=null;reset(spread);B.say('tpListInk');
    }
    function back(){
      search.blur();
      if(swap)cancelSwap();
      else if(dirty())leaving=true;
      else lobby();
    }
    function commit(){
      search.blur();
      if(!F.valid(draft)||swap||closing)return;
      if(!save(draft.slice())){show('Cannot save on this device.',coral);return;}
      B.say('tpAlbumClose');
      if(B.calm){lobby();return;}
      closing=true;animate('close',.46);
    }
    function undo(redo=false){
      const [take,put]=redo?[future,history]:[history,future];
      if(swap || !take.length)return;
      search.blur();
      const prev=take.pop();put.push({draft:draft.slice(),id:prev.id});
      draft=prev.draft;highlight(prev.id);
      show(redo?'Change restored.':'Change undone.');hovered=null;read=null;
      animate('page',.17,{dir:redo?1:-1});B.say('tpListInk');
    }
    // The book is a stable catalogue, including during a swap. The draft is
    // only edited through coloured prints and the controls in the right rail.
    function select(id,slot){
      if(closing||leaving)return;
      search.blur();
      if(draft.includes(id)){
        if(swap)follow(id,false);
        else {highlight(id);show(cards[id].name+' in deck',jade);B.say('tpListInk');}
        return;
      }
      if(swap?.id===id){cancelSwap();return;}
      if(draft.length===SIZE){
        swap={id,slot};
        reset(spread);animate('lift',.18,{id,slot});B.say('tpAlbumLift');return;
      }
      edit(id,null,slot);
    }
    function edit(incoming,outgoing,slot){
      if((outgoing&&!draft.includes(outgoing)) || (incoming&&draft.includes(incoming)))return;
      if(!outgoing&&draft.length>=SIZE)return;
      future.length=0;
      const kind=!incoming?'remove':outgoing?'swap':'add';
      const id=incoming||outgoing;
      history.push({draft:draft.slice(),id:outgoing||incoming});
      if(!outgoing)draft.push(incoming);
      else if(incoming)draft[draft.indexOf(outgoing)]=incoming;
      else draft.splice(draft.indexOf(outgoing),1);
      swap=null;
      show(cards[id].name+(incoming?' added':' removed'),incoming?jade:coral);
      highlight(id);
      // Available-only results can reflow. Other pages never move on edit.
      if(tab==='available')animate('page',.195,{dir:incoming?1:-1});
      else if(slot>=0)animate(kind,kind==='swap' ? .41 : incoming ? .38 : .31,{id,removed:outgoing,slot});
      else fx=null;
      B.say(kind==='swap'?'tpAlbumSwap':incoming?'tpAlbumAdd':'tpAlbumRemove');
      B.buzz(6);
    }
    function matches(id,q){
      if(tab==='available' && draft.includes(id))return false;
      const d=cards[id];
      if(mana && mana!==d.cost)return false;
      if(tab!=='available' && tab!=='all' && !d.suits.includes(tab))return false;
      return !q || index.get(id).includes(q);
    }
    function turn(dir){
      const next=clamp(spread+dir,0,pages-1);
      if(swap || !page || next===spread || closing || leaving)return;
      search.blur();reset(next);leaf(dir);
    }
    // Keep wheel gestures local to the case and settle on a whole spread.
    let wheelAt=-1, amount=0;
    function wheel(e){
      if(!page||U.Peek||U.Press||U.Drag||!U.Stage.wide||e.ctrlKey)return;
      const r=App.canvas.getBoundingClientRect();
      const x=(e.clientX-r.left)/U.Stage.u,y=(e.clientY-r.top)/U.Stage.u;
      if(x<page.x||x>page.x+page.width||y<page.top||y>page.foot)return;
      const axis=abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY;
      if(!axis)return;
      const now=e.timeStamp;
      if(now-wheelAt>160 || axis*amount<0)amount=0;
      if(now-wheelAt<90 && abs(amount)>=30){wheelAt=now;return;}
      amount+=axis*(e.deltaMode===1?18:e.deltaMode===2?300:1);
      wheelAt=now;
      if(abs(amount)>=30){turn(Math.sign(amount));amount=90*Math.sign(amount);}
    }
    App.canvas.addEventListener('wheel',wheel,{passive:true});
    const carry=TPFieldCarry.create({
      lift(){
        if(closing || leaving || !U.Stage.wide)return false;
        search.blur();preview=read=notice=markedRow=fx=null;C.tooltip(null);return true;
      },
      apply(incoming,outgoing){
        edit(incoming,outgoing,sheet.findIndex(c=>c.id===(incoming||outgoing)));
      },
      turn
    });
    let origin;
    const swipe={
      start(){origin={x:U.Press.x,y:U.Press.y};read=null;C.tooltip(null);},
      drop(x,y){
        if(!origin || x===-999 && y===-999)return;
        const dx=origin.x-x,dy=origin.y-y;
        origin=null;
        if(max(abs(dx),abs(dy))>=20)turn(Math.sign(abs(dx)>abs(dy)?dx:dy));
      }
    };
    function key(code){
      if(closing||carry.held)return;
      if(leaving){if(code==='Escape')leaving=false;return;}
      if(code==='Escape')back();
      if(code==='KeyZ')undo();
      if(code==='KeyY')undo(true);
      if(/^Digit[1-8]$/.test(code)&&!fx){
        const slot=+code.slice(-1)-1;
        if(sheet[slot])select(sheet[slot].id,slot);
      }
      if(['ArrowLeft','PageUp','ArrowUp'].includes(code))turn(-1);
      if(['ArrowRight','PageDown','ArrowDown'].includes(code))turn(1);
      if(!swap && (code==='Slash'||code==='KeyF'))search.focus();
    }

    function header(L){
      const {left:x,inner:w,short}=L;
      const y=4, h=short?18:21, r=x+w;
      const hover=over(x,y,57,h);
      inset(x,y,57,h,hover?gold:'#896038',hover?'#61321f':'#2b1a19',4);
      arrow(x+10,y+floor(h/2),-1,gold);
      type('BACK',x+33,y+floor(h/2)+3,hover?ivory:'#ebcfab');
      tap(x,y,57,h,'back',back,{press:true,pad:0});
      const sw=round(w*.34), sx=r-sw;
      if(swap){
        giltHeading('SWAP CARDS',x+(w+57)/2,y+4,w-65,1);
        const pair=hovered && draft.includes(hovered);
        const a=pair?cards[hovered].name:'Choose a card to replace', b=cards[swap.id].name;
        const yy=y+h+4, cy=yy+floor(h/2);
        inset(x,yy,w,h,'#9a6336','#24161a',4);
        const mid=x+floor(w/2);
        const slot=(id,label,X,col)=>{
          const n=uiTextW(label), start=X-round((n+(id?37:0))/2);
          if(id){
            TPGems.label(UI.g,cards[id].cost,start+6,cy-6,true);
            uiText(label,start+19,cy+3,{color:col});
            icon(tabs.indexOf(cards[id].suits[0]),start+n+29,cy,col);
          }else type(label,X,cy+3,col);
        };
        slot(pair?hovered:null,a,x+floor(w/4),pair?coral:muted);
        slot(swap.id,b,mid+floor(w/4),jade);
        line(mid-14,cy,mid+12,cy,gold,2);arrow(mid+14,cy,1,gold);
        return;
      }
      giltHeading('DECK BUILDER',round((x+57+sx)/2),y+floor((h-13)/2),sx-x-60,1);
      const active=document.activeElement===search, high=active||over(sx,y,sw,h);
      inset(sx,y,sw,h,high?gold:'#8e653b','#110e14',4);
      const cy=y+floor(h/2), color=high?gold:'#b08c5f';
      oval(sx+11,cy-1,4,4,color,1);
      line(sx+14,cy+2,sx+17,cy+5,color,2);
      const value=search.value, clear=value.length>0;
      const cursor=active && (B.calm || Proto.t%1<.56)?'_':'';
      let label=value.slice(-40);
      while(label.length && uiTextW(label)>sw-51)label=label.slice(1);
      const shown=value||active ? label+cursor : (sw>=146?'Search name or ability':'Search cards');
      uiText(shown,sx+23,cy+3,{color:value||active?ivory:muted});
      tap(sx,y,sw-(clear?22:0),h,'search',()=>search.focus({preventScroll:true}),{pad:0});
      if(clear){
        const cross=over(r-22,y,22,h)?ivory:coral;
        for(const m of [-1,1])line(r-14,cy+3*m,r-8,cy-3*m,cross,2);
        tap(r-22,y,22,h,'reset',()=>{search.value='';search.blur();reset();},{pad:0,press:true});
      }
      const ty=y+h+4;
      // The first two filters need a little more room than the suits.
      const each=(w-32)/tabs.length;
      const edge=i=>x+round(i*each+min(i,2)*16);
      for(let i=0;i<tabs.length;i++){
        const t=tabs[i], on=t===tab;
        const left=edge(i)+(i?1:0), width=edge(i+1)-(i<5?1:0)-left;
        const hit=over(left,ty,width,h), l=light[i], k=metals[i];
        const my=ty+floor(h/2);
        // Slanted suit plates follow the cut of the table's action buttons.
        const aY=ty+(on?-1:1), base=ty+h+1;
        const plate=(d,c)=>polygon([[left+d+5,aY+d],[left+width-d,aY+d],
          [left+width-d-5,base-d],[left+d,base-d]],c);
        plate(0,ink);plate(1,on?l:hit?k:'#90633d');
        plate(2,on?k:hit?'#492725':'#28191b');
        rect(left+7,aY+2,width-10,1,on?l:'#694034');
        if(on){
          plate(3,'#20121152');
          rect(left+3,base-3,width-10,2,l);
        }
        const extra=width-uiTextW(names[i])>=26?15:0;
        const start=left+round((width-uiTextW(names[i])-extra)/2);
        if(extra)icon(i,start+5,my,on?ivory:l);
        uiText(names[i],start+extra,my+3,{color:on?ivory:hit?l:'#dfd3bd'});
        tap(left,ty,width,h,'tab-'+t,()=>choose(t),{pad:0});
      }
    }
    function editTile(id,slot,box){
      const hit='edit'+id;
      const p=U.Press;
      // The generic hold preview expects Classic rules. Keep a held card
      // here in the Fields inspector and consume its release without editing.
      if(read && read.press!==p)read=null;
      if(U.Stage.touch && p?.h?.id===hit && !p.moved && Proto.t-p.t>.35*rate){
        read={press:p,id};
      }
      tap(...box,hit,()=>{
        if(read?.id===id){read=null;return;}
        select(id,slot);
      },{pad:0,drag:draft.includes(id)?swipe:carry.drag(id)});
    }
    function grid(L,items){
      const first=spread*8;
      sheet=items.slice(first,first+8).map(id=>({
        id,marked:draft.includes(id),chosen:swap?.id===id
      }));
      carry.spread(L,sheet,swap);
      if(carry.held&&!carry.held.row){
        const src=sheet.find(c=>c.id===carry.held.id);
        if(src)src.carried=true;
      }
      const age=fx?Proto.t-fx.t:0;
      // A second tap must never choose a replacement behind a flying card.
      const hidden=fx && (fx.kind==='lift' || fx.kind==='swap' && age<.29 ||
        fx.kind==='page' && age<fx.duration*.74 || fx.kind==='open' || fx.kind==='close');
      const turning=hidden || fx?.kind==='swap' || fx?.kind==='page';
      let hot=-1;hovered=null;
      tap(L.x,L.top,L.width,L.height,'book',()=>search.blur(),{drag:swipe,pad:0});
      for(const [i,item] of sheet.entries()){
        const s=L.slots[i];
        const w=min(L.step-2,max(s.w+14,74)), h=s.h+30;
        const box=[s.x-w/2,s.y-s.h/2-7,w,h];
        if(!leaving&&!turning&&over(...box)){hot=i;hovered=item.id;}
        if(hidden)continue;
        editTile(item.id,i,box);
      }
      if(carry.held){
        hot=carry.target?.slot??(carry.held.row?sheet.findIndex(item=>item.id===carry.held.id):-1);
      }else if(hot<0 && markedRow && Proto.t-markedRow.t<.78)hot=sheet.findIndex(item=>item.id===markedRow.id);
      album.paint(L,sheet,hot,!!swap,fx);
      if(!items.length){
        const cx=L.mid,cy=round(L.top+L.height/2);
        inset(cx-108,cy-33,216,66,'#dfb46a','#26191b',6);
        giltHeading('NO CARDS FOUND',cx,cy-22,201,1);
        U.btn(cx-58,cy+1,116,23,'CLEAR FILTERS',{id:'clearFilters',small:true,click:()=>choose('all')});
      }
      return hovered;
    }
    function footer(L,n){
      const {left:x,foot:y,inner:w}=L, h=L.short?20:22;
      const cx=L.mid, cy=y+floor(h/2);
      const allowed=history.length>0 && !swap, ux=x+w-65;
      const on=allowed && over(ux,y,65,h);
      inset(ux,y,65,h,on?gold:allowed?'#946638':'#493d30',on?'#452820':'#181517',4);
      const color=on?ivory:allowed?gold:'#847366';
      line(ux+13,cy-3,ux+18,cy-3,color,2);
      line(ux+18,cy-3,ux+20,cy-1,color,2);
      rect(ux+20,cy-1,2,4,color);rect(ux+15,cy+3,6,2,color);
      arrow(ux+10,cy-3,-1,color);
      type('UNDO',ux+42,cy+3,color);
      if(allowed)tap(ux,y,65,h,'undo',()=>undo(),{pad:0,press:true});
      if(pages>1){
        type('PAGE '+(spread+1)+' / '+pages,cx,cy+3,ivory);
        for(const m of [-1,1]){
          const X=cx+56*m, can=!swap && (m>0?spread+1<pages:spread>0);
          const active=can && over(X-16,y,32,h);
          inset(X-16,y,32,h,active?gold:can?'#956937':'#53402e',active?'#592b1a':'#201918',4);
          arrow(X,cy,m,active?ivory:can?gold:'#78624c');
          if(can)tap(X-16,y,32,h,m>0?'next':'prev',()=>turn(m),{press:true,pad:0});
        }
      }else{
        const s=n+(n===1?' CARD':' CARDS');
        type(s,cx,cy+3,gold);
        for(const m of [-1,1]){line(cx+32*m,cy,cx+56*m,cy,'#89683a');spark(cx+30*m,cy,2,gold);}
      }
      const d=carry.held,a=carry.target;
      const note=!d && notice && Proto.t<notice.until;
      const picked=hovered && draft.includes(hovered);
      const act=d?(a?.swap?'Replace '+cards[a.outgoing].name:a?.outgoing?'Remove card':
        a?.incoming?'Add to deck':''):
        swap?(picked?'Replace '+cards[hovered].name:''):overMinus?'Remove card':
        listHover?'Find in collection':picked?'Already in deck':
        U.verb()+(draft.length===SIZE?' to swap':' to add');
      const msg=note?notice.msg:act;
      const width=floor(w/2)-(pages>1?80:65);
      const lines=uiWrapLines(msg,width);
      lines.forEach((s,i)=>uiText(s,x+3,cy+3+9*i-(lines.length-1)*5,{color:note?notice.color:muted}));
    }

    // The ledger always follows the unfiltered draft. Clicking a name finds
    // its sleeve, while the small brass catch removes it without changing tabs.
    let markedRow=null, preview=null, listHover=null, overMinus=false, suspendUntil=0;
    function highlight(id){
      markedRow={id,t:Proto.t,reveal:true};
      preview=null;suspendUntil=Proto.t+.26;
    }
    function follow(id,remove){
      if(leaving || closing || !draft.includes(id))return;
      if(fx && (fx.kind==='lift'||fx.kind==='swap'||fx.kind==='open'))return;
      search.blur();
      if(swap){
        edit(swap.id,id,swap.slot);
      }else if(remove){
        edit(null,id,sheet.findIndex(c=>c.id===id));
      }else{
        // Reveal the requested print in the collection, retaining filters
        // whenever it is already among the matching cards.
        let q=search.value.trim().toLowerCase();
        if(!matches(id,q)){tab='all';mana=0;search.value='';q='';}
        const to=floor(ids.filter(k=>matches(k,q)).indexOf(id)/8);
        const dir=to<spread?-1:1;
        reset(to);animate('page',.17,{dir});
        highlight(id);B.say('tpListInk');
      }
    }
    function ledger(L,top,bottom,hot){
      const {x,w}=L.side, h=bottom-top;
      const sorted=ids.filter(id=>draft.includes(id));
      const pitch=clamp(floor((h-6)/SIZE),U.Stage.touch?19:13,22);
      const height=h-6, scroll=pitch*sorted.length>height;
      const width=w-(scroll?13:8),left=x+4,right=left+width;
      inset(x,top,w,h,'#a16a34','#170f14',5);
      const log=U.list('fieldLedger',left,top+3,w-8,height,pitch*sorted.length,true);
      if(markedRow?.reveal){
        const index=sorted.indexOf(markedRow.id);
        if(index>=0){
          const lo=pitch*index;
          log.y=clamp(log.y,max(0,lo+pitch-height),lo);log.v=0;
        }
        markedRow.reveal=false;
      }
      carry.rows({x:left,y:top+3,w:width,h:height,height:h,pitch,sorted,log});
      const pulledCard=carry.held,a=carry.target,placing=pulledCard&&!pulledCard.row;
      const replacing=placing && sorted.length===SIZE;
      const g=UI.g;
      listHover=null;overMinus=false;
      const age=markedRow?Proto.t-markedRow.t:2;
      for(let j=0;j<SIZE;j++){
        const id=sorted[j], y=top+3+j*pitch-round(log.y), cy=y+floor(pitch/2);
        if(y+pitch<top+3||y>=bottom-3)continue;
        if(!id){
          rect(left+4,cy,width-8,1,'#382424');
          if(j===sorted.length){
            rect(left+12,cy-5,width-24,11,'#170f14');
            type(placing?'+ '+cards[pulledCard.id].name:sorted.length?'Add a card':'Choose cards to add',x+w/2,cy+3,placing?jade:gold);
            if(!swap)tap(left,y,width,pitch,'listAdd',findCards,{pad:0});
          }
          continue;
        }
        const d=cards[id],hover=over(left,y,width,pitch)&&!leaving&&!U.Press?.moved;
        const cut=!swap && hover && over(right-18,y,18,pitch);
        const pulled=pulledCard?.row && id===pulledCard.id, aimed=a?.swap && a.outgoing===id;
        const active=aimed||hover||id===hot, fresh=id===markedRow?.id && age<.78;
        if(hover){listHover=id;overMinus=cut;}
        const color=U.SUITCOL[d.suits[0]];
        const fill=aimed?'#9a4520':pulled?'#39161c':cut?'#742b21':hover&&swap?'#73421c':active?'#654427':fresh?'#204934':j%2?'#261b1e':'#302123';
        rect(left,y,width,pitch-1,fill);
        if(pulled){g.save();g.globalAlpha*=.45;}
        // Horizontal snippets of the actual sleeve art fade into the name.
        const art=CardFace.pic(id).art||CardFace.lit(id), ax=right-72;
        if(art){
          const slice=min(art.height,round(art.width*(pitch-1)/64));
          g.save();g.imageSmoothingEnabled=true;
          g.drawImage(art,0,round((art.height-slice)*.31),art.width,slice,ax,y,63,pitch-1);
          const fade=g.createLinearGradient(ax,y,right-9,y);
          fade.addColorStop(0,fill);fade.addColorStop(.26,fill+'ab');fade.addColorStop(1,fill+'19');
          rect(ax,y,63,pitch-1,fade);g.restore();
        }
        rect(left,y,2,pitch-1,color);
        polygon([[left+4,cy],[left+8,y],[left+16,y],[left+20,cy],[left+16,y+pitch-2],[left+8,y+pitch-2]],'#713690');
        line(left+7,y+1,left+16,y+1,'#d994ff');
        type(String(d.cost),left+12,cy+3,'#fff3ff');
        uiText(d.name,left+24,cy+3,{color:fresh?jade:active?gold:ivory});
        const count=d.suits.length;
        d.suits.forEach((suit,i)=>{
          const sx=right-26-(count-i-1)*10;
          rect(sx-1,cy-5,10,10,'#140a11c7');U.mark(suit,sx,cy-4,1,U.SUITCOL[suit]);
        });
        rect(right-16,y,16,pitch-1,cut?'#ac3a23':'#1d1419');
        if(swap||replacing)arrow(right-9,cy,1,aimed||hover?gold:muted);
        else rect(right-12,cy-1,8,2,cut?ivory:'#ce8960');
        if(pulled)g.restore();
        if(aimed||pulled){
          const stroke=aimed?gold:a?coral:muted;
          rect(left,y,width,1,stroke);rect(left,y+pitch-1,width,1,stroke);
          if(aimed)listHover=id;
        }
        if(fresh&&!B.calm && age<.42){
          const k=age/.42,X=left+round(width*k);
          rect(X-6,y,7,pitch-1,'#ffdd7745');spark(X,cy,3,ivory);
        }
        const end=swap?0:18;
        const drag=carry.drag(id,true);
        tap(left,y,width-end,pitch,'list-'+id,()=>follow(id,false),{pad:0,drag});
        if(!swap)tap(right-end,y,end,pitch,'cut-'+id,()=>follow(id,true),{pad:0,drag});
      }
      if(placing && a?.incoming && !a.swap){
        const idx=ids.filter(k=>draft.includes(k)||k===pulledCard.id).indexOf(pulledCard.id);
        const Y=clamp(top+3+idx*pitch-round(log.y),top+3,bottom-5);
        rect(left,Y,width,2,jade);
        spark(left+5,Y,3,ivory);spark(right-4,Y,3,ivory);
      }
      log.done();
      if(scroll){
        const thumb=max(14,round(height*height/(pitch*sorted.length)));
        rect(right+1,top+3,3,height,'#44242a');
        rect(right+1,top+3+round(log.y/log.max*(height-thumb)),3,thumb,gold);
      }
      return listHover;
    }
    function inspect(L,id,fromList){
      if(!id || leaving || U.Drag || U.Press?.moved || Proto.t<suspendUntil){
        preview=null;C.tooltip(null);return;
      }
      if(preview?.id!==id || preview.fromList!==fromList){
        preview={id,fromList,t:Proto.t};C.tooltip(null);
      }
      const delay=U.Stage.touch?.30:fromList?.13:.21;
      const a=Proto.t-preview.t-delay*rate;
      if(a<0)return;
      // Keep the in-deck list visible while inspecting either side. Float
      // the print over the opposite page, clear of the pointer.
      const right=fromList || sheet.findIndex(c=>c.id===id)<4;
      const w=min(L.side.w,floor(L.width/2)-16);
      const panel={x:round(L.mid+(right?1:-1)*L.width/4-w/2),w};
      const height=min(277,L.height-18),top=L.top+floor((L.height-height)/2),bottom=top+height;
      const g=UI.g;
      g.save();
      const k=B.calm?1:clamp(a/.095,0,1);
      g.globalAlpha*=k;
      g.translate(round((1-k)*7),0);
      inset(panel.x,top,panel.w,bottom-top,'#ae733a','#170f17',6);
      const hits=Mouse.hits.length;
      C.inspect({id},panel,top+4,bottom-4,'',true,true);
      // This is a floating preview. It must never steal taps from a sleeve,
      // a list row or a remove control as the pointer moves between them.
      Mouse.hits.length=hits;
      g.restore();
    }

    function counter(L){
      const {x,w}=L.side, cx=round(x+w/2), y=L.short?7:10;
      const title=dirty() && !name.startsWith('Custom')?'Custom':name;
      giltHeading(title.toUpperCase(),cx,y,w,1);
      const cy=y+20;
      type('IN DECK',x+26,cy+3,muted);
      type(draft.length+' / '+SIZE,x+w-23,cy+3,draft.length===SIZE?gold:ivory);
      const start=x+55, step=(w-103)/SIZE;
      for(let i=0;i<SIZE;i++){
        const a=round(start+i*step),b=round(start+(i+1)*step);
        rect(a,cy-3,b-a-1,7,i<draft.length?'#c57430':'#452526');
        if(i<draft.length)rect(a,cy-3,b-a-1,2,'#ffdf8e');
      }
    }
    function curve(L,y,h){
      const {x,w}=L.side, cx=round(x+w/2), bottom=y+h-19, step=(w-12)/7;
      const bins=Array(7).fill(0);
      for(const id of draft)bins[cards[id].cost-1]++;
      const a=carry.target;
      const out=a?.outgoing?cards[a.outgoing].cost:swap && hovered && draft.includes(hovered)?cards[hovered].cost:0;
      const incoming=a?.incoming?cards[a.incoming].cost:swap?cards[swap.id].cost:0;
      if(a){
        if(out)bins[out-1]--;
        if(incoming)bins[incoming-1]++;
      }
      const peak=max(5,...bins), high=floor(h-43);
      const ease=B.calm?1:1-Math.exp(-max(0,Proto.t-lastFrame)*22);
      lastFrame=Proto.t;
      inset(x,y,w,h,'#88532f','#1c111c',5);
      rect(x+7,y+2,w-14,1,'#48292c');
      let hint='';
      for(let i=0;i<7;i++){
        const k=i+1, count=bins[i], X=round(x+6+(i+.5)*step);
        const active=!swap && mana===k;
        const hit=!swap && over(X-step/2,y+13,step,h-14);
        levels[i]+=(count/peak-levels[i])*ease;
        const ht=round(levels[i]*high);
        const change=out===incoming?null:k===out?coral:k===incoming?jade:null;
        const top=bottom-ht, half=floor(step*.31);
        if(active||hit){
          inset(X-floor(step/2)+1,y+13,floor(step)-1,h-15,active?gold:'#8559a1','#352136',3);
          if(hit)hint=active?'Clear mana filter':'Show '+k+' mana';
        }
        if(ht>0){
          // A short stack of plum chips for each cost. Numbers stay exact
          // even where the shortest screens compress the edge stripes.
          const rim=change || (active?gold:'#e4acff');
          oval(X,bottom-1,half,2,'#362137');
          rect(X-half,top,2*half+1,ht,'#634487');
          for(const d of [-1,1])rect(X+d*(half-2)-1,top,2,ht,'#b080cf');
          if(ht>=count*3)for(let j=1;j<count;j++){
            rect(X-half,bottom-round(j*ht/count),2*half+1,1,'#3a2747');
          }
          oval(X,top,half,2,rim);oval(X,top,half-2,1,'#a361ca');
          rect(X-2,top,4,1,'#dda5fa');
        }else oval(X,bottom-1,half,1,'#503343',1);
        type(String(count),X,max(y+20,top-4),change || (count?ivory:'#947d82'));
        TPGems.label(UI.g,k,X,bottom+3,true);
        if(!swap)tap(X-step/2,y+13,step,h-14,'cost'+k,()=>changeCost(k),{pad:0});
      }
      const label=a?'MANA PREVIEW':hint || (mana&&!swap?mana+' MANA   /   CLEAR':'MANA CURVE');
      type(label,cx,y+10,hint?ivory:gold);
      for(const m of [-1,1]){
        const n=uiTextW(label)/2+7;
        if(n<w/2-10)line(cx+m*n,y+7,cx+m*(w/2-9),y+7,'#70402f');
      }
      if(mana && !swap)tap(x,y,w,13,'costClear',()=>changeCost(mana),{pad:0});
    }

    function confirm(){
      veil();
      const x=round(W/2),y=round(H/2);
      feltBox(x-150,y-64,300,128);
      giltHeading('DISCARD CHANGES?',x,y-42,274,1);
      type('Your saved deck will stay as it is.',x,y-8,muted);
      U.btn(x-123,y+10,127,28,'KEEP EDITING',{id:'stay',hot:true,click:()=>{leaving=false;}});
      U.btn(x+9,y+10,114,28,'DISCARD',{id:'discard',red:true,click:lobby});
    }
    function draw(){
      const L=album.layout(), {side,short}=L;
      if(fx && (Proto.t-fx.t>=fx.duration || fx.key!==L.signature || B.calm))fx=null;
      if(closing && !fx){lobby();return;}
      const q=search.value.trim().toLowerCase();
      const items=ids.filter(id=>matches(id,q));
      if(!page && !B.calm){
        fx={kind:'open',t:Proto.t,key:L.signature,duration:.22};
        B.say('tpAlbumPage');
      }
      page=L;pages=max(1,Math.ceil(items.length/8));
      spread=min(spread,pages-1);
      if(closing){
        veil();
        const u=smooth(clamp((Proto.t-fx.t)/.21,0,1));
        UI.g.save();
        UI.g.translate(round((W/2-L.mid)*u),round((H/2-L.top-L.height/2)*u));
        album.paint(L,sheet,-1,false,fx);
        UI.g.restore();return;
      }
      const hover=grid(L,items);
      const bottom=H-32, h=short?51:clamp(H-350,54,66), y=bottom-h-4;
      const top=short?37:40;
      const row=ledger(L,top,y-3,hover);
      if(row)hovered=row;
      header(L);
      footer(L,items.length);
      counter(L);
      curve(L,y,h);
      inspect(L,row||(swap?null:hover),!!row);
      if(swap)U.btn(side.x,bottom,side.w,25,'CANCEL SWAP',{id:'keep',click:cancelSwap});
      else if(draft.length<SIZE)U.btn(side.x,bottom,side.w,25,'FIND CARDS',{id:'add',hot:true,click:findCards});
      else U.btn(side.x,bottom,side.w,25,'SAVE DECK',{id:'save',hot:true,off:!F.valid(draft),click:commit});
      if(!leaving)carry.draw();
      if(leaving)confirm();
    }
    return {draw,key,close};
  }
  return {open};
})();
