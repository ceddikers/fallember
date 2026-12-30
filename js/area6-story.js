'use strict';
// Staging for the last crossing. Every move is relative to a named line,
// so cutting a companion or holding a line keeps the action in sync.
const A6S = (() => {
  if (typeof A4S === 'undefined' || !A4S.Base || typeof A6_LINES === 'undefined') return null;
  const Base = A4S.Base, { px, lamp } = A4S;
  const visitorScale={keeper:0.53,oarsman:0.78,strangerlast:0.61,hester:0.55,
    gateyew:0.46,gaterowan:0.62,gatethorn:0.56};
  const tags = castTags({ ...A5S.NAMES, strangerlast:'THE STRANGER', gunnar:'GUNNAR', hester:'HESTER',
    gateyew:'YEW', gatethorn:'THORN', gaterowan:'ROWAN', master:'THE SPARRING MASTER',
    oldSimon:'SIMON',oldTess:'TESS',oldSophie:'SOPHIE',oldCel:'CELESTIA',oldAsh:'{HERO}' });
  const side = { keeper:true, harbourmaster:true, hester:true, gunnar:true, oarsman:true, strangerlast:true,
    gateyew:true, gatethorn:true, gaterowan:true, master:true, sister:true };
  const party = { hero:[288,276], mage:[194,296], archer:[235,267], healer:[137,291], duelist:[173,246],
    rival:[87,264], sister:[339,275] };
  const {guestPortrait} = A4S;
  const label = l => tags[l.who] ? {...l,tag:tags[l.who]} : l;
  const add = (id, field, people, opts = {}) => {
    const others = people.split(' ').filter(Boolean);
    const scene = ANIM_SCENES[id] = Object.assign(Object.create(Base), {
      ID:id, FIELD:field, NAMES:tags, RIGHT:side, OTHERS:others, FROM:'stand', FIRST:1.9, TAIL:0.65, Z:1.36, FOCUS:320,
      noBlade:true, stowRivalBlade:true,
      // (his sword is put away, so the light along its edge is too: it used to stay in the air on its own)
      afterOf(k) { return k==='rival' && this.stowRivalBlade ? null : Base.afterOf.call(this,k); },
      // Some visitors use their full-size combat sprites. Keep their feet
      // anchored when bringing them down to the scale of the crew.
      sprite(k,t){
        const st=Base.sprite.call(this,k,t), scale=visitorScale[k];
        return st && scale ? {...st, sc:(st.sc||1)*scale, ox:st.ox*scale, oy:st.oy*scale} : st;
      },
      before() { this.mem = {}; },
      script() {
        const h = k => this.here(k);
        return A6_LINES[id](h,(...keys) => keys.find(h));
      },
      cast(lines) { return lines.map(l=>nameLine(label(l))); },
      face(k,t) {
        const direct = this.turn?.(k,t);
        if (direct) return direct;
        const a = this.whereX(k,t);
        if (a.walking) return a.dir;
        // Keep facing the last person while speaking. Give a listener time to turn.
        for (let i=this.S.length-1; i>=0; i--) {
          const b = this.LINES[i].who;
          if (this.S[i]+0.18 > t || k===b || !this.W[b]) continue;
          const dx = this.whereX(b,t).x - a.x;
          if (Math.abs(dx)>12) return Math.sign(dx);
        }
        return this.AT[k]?.[0]>315 ? -1 : 1;
      },
      camera(t) {
        const c = Base.camera.call(this,t);
        if (this.ID==='a6Gate' || this.ID==='a6Pass') c.z=Math.min(1.23,c.z);
        // The lower letterbox belongs to the dialogue. Frame the group high
        // enough that a seated listener's face stays visible above it.
        c.y = Math.max(c.y, 298 - 88 / c.z);
        return c;
      },
      whereX(k,t) {
        const path=this.W[k]; if (!path) return {x:320};
        let i=path.length-1; while(i>0 && t<path[i][0]) i--;
        const a=path[i], b=path[i+1];
        if(!b || t<a[0]) return {x:a[1]};
        return {x:lerp(a[1],b[1],clamp((t-a[0])/Math.max(0.01,b[0]-a[0]),0,1)), walking:Math.abs(b[1]-a[1])>5, dir:Math.sign(b[1]-a[1])};
      },
      ways() { return this.paths(); },
      paths(extra) {
        const out={};
        const tracks={...this.moves,...extra};
        // Send the actual speaker to meet him, including on solo starts.
        if (this.approach && !this.here('healer')) {
          const k=this.here('mage')?'mage':'hero';
          tracks[k]=[this.approach,...(this.follow?.[k]||[])];
        }
        for (const [k, track] of Object.entries(tracks)) {
          if (!this.here(k)) continue;
          let [x,y] = this.AT[k];
          for (const [line,d,dt,X,Y] of track) {
            const a=typeof line==='number'?line+d:this.sAt(line,d);
            if(!isFinite(a)) continue;
            (out[k] ||= []).push([a,x,y],[a+dt,X,Y]); x=X; y=Y;
          }
        }
        return out;
      },
      acts() {
        const out={};
        for (const [k,track] of Object.entries(this.poses || {}))
          out[k]=track.map(([line,p,d=0,b=0.36])=>[line===0?0:this.sAt(line,d),p,line===0?0:b]);
        return out;
      },
      shots() {
        if(!this.frames) return null;
        return this.frames.map(([line,x,y,z,d=0])=>[line===0?0:this.sAt(line,d),x,y,z]);
      },
      touch(p,k,t) {
        if(k==='duelist'){p.wa=83; p.rHx=4; p.rHy-=4;}
        if(k==='strangerlast' && 'sw' in p) p.sw=0;
        if(this.act) this.act(p,k,t);
      },
    },opts);
    scene.AT = { ...party,...opts.AT };
    // Resolve the same cast and saved conversations at playback, including a Gate start.
    CUTSCENES[id]=[{pic:'area4',field,guestPortrait,desc:'',get lines(){
      const s = typeof Run !== 'undefined' && Run.s;
      const h = k => !s || k==='hero' || others.includes(k) || s.party?.some(p=>p.kind===k);
      return A6_LINES[id](h,(...keys)=>keys.find(h)).map(label);
    }}];
    CUTSCENES[id].partyOnly = true;
    return scene;
  };
  add('a6Fleet','fleet','sister rival keeper harbourmaster oarsman',{
    approach:['ease',-0.3,3,318,282],
    AT:{ keeper:[323,205],harbourmaster:[566,229],oarsman:[576,292],sister:[254,245],hero:[302,274],archer:[208,257] },
    moves:{harbourmaster:[['all',0,3.5,380,212]],keeper:[['room',0.3,0.64,348,210]],oarsman:[['ease',-0.4,2.5,386,278]],
      healer:[['ease',0,3.1,318,284]],hero:[['ease',-0.3,1.0,289,234]]},
    ways(){
      if(!this.here('healer'))return this.paths();
      return this.paths({archer:[[this.any('along','wife'),-0.25,1.65,288,282]]});
    },
    turn(k,t){
      if(t>=this.sAt('ease') && k==='archer')return 1;
      if(t>=this.sAt('ease') && k===this.LINES[this.li('cuff')].who && t<this.sAt('offer',-0.3))return 1;
      if(t>=this.sAt('offer',-0.3) && (k==='healer'||k==='archer'))return k==='healer'?-1:1;
      if(t>=this.sAt('ease') && k==='oarsman')return -1;
    },
    // Whoever asks him sits down on the edge of the deck beside his boat. He says so.
    sits(k,t){return this.li('remember')>=0 && k===this.LINES[this.li('lady')].who ? this.up(t,this.sAt('lady',-0.4),0.9) : 0;},
    hands:{with:['archer',{lean:4}], course:[['archer',{lHx:17,lHy:-24,lEx:10,lEy:-21}],['healer',{lHx:14,lHy:-26,lEx:8,lEy:-22}]]},
    act(p,k,t){
      if(k!==this.LINES[this.li('cuff')].who)return;
      const u=this.ev(t,this.sAt('passage',-0.35),this.eAt('cuff'),0.5,0.6);
      const check=this.up(t,this.sAt('cuff',-0.4),0.65);
      if(u>0)Object.assign(p,poseMix(p,{...p,lHx:20-9*check,lHy:-27-7*check,lEx:10,lEy:-22,tip:8*check},u));
    },
    over(q,t){
      if(t<this.sAt('button')||t>this.eAt('cuff',0.25))return;
      const u=this.up(t,this.sAt('passage',-0.16),0.8), c=this.up(t,this.sAt('cuff',-0.4),0.65);
      const low=this.sits(this.LINES[this.li('cuff')].who,t);
      const x=lerp(369,337-8*c,u),y=252+8*low*u-6*c-4*Math.sin(Math.PI*u);
      px(q,x,y,5,5,'#344460');px(q,x+1,y,3,3,'#98b7dc');px(q,x+2,y+1,1,6,'#fff9df');
    },
    poses:{keeper:[[0,'idle'],['boats','talk'],['room','idle'],['sit','sit']],oarsman:[[0,'idle'],['button','talk'],['yes','nod']],sister:[[0,'idle'],['all','bounce'],['boats','idle']]},
    frames:[[0,302,176,1.04],['front',290,214,1.3],['all',338,182,1.04],['room',400,213,1.57],['ease',362,219,1.36],['cuff',345,222,1.55],['offer',307,222,1.76]],
    under(q,t) {
      // Two dinghies alongside the port rail.
      for (const k of ['harbourmaster','oarsman']) {
        const p=this.where(k,t);
        for(let i=0;i<14;i++) {
          px(q,p.x-55+i,p.y-4+i,110-2*i,1,i===0?'#ffe49c':i%4===1?'#ac6340':'#5a3542');
          if(i<6)px(q,p.x-47+2*i,p.y+10+2*i,92-i*4,1,i%2?'#6b5264':'#c3765a');
        }
      }
      for(let i=0;i<95;i++){
        const u=this.up(t,this.sAt('one')+i*0.04,0.65),x=(i*137)%620+10,y=144+(i*43)%37;
        if(u>0){ q.globalAlpha=u; px(q,x,y,2,2,'#fff1ae'); px(q,x,y+5,2,2+Math.sin(t*2+i),'#e9a158'); }
      }
      q.globalAlpha=1;
    },
  });
  add('a6Blanket','fleetlate','sister rival',{
    AT:{hero:[228,285],sister:[278,273],rival:[340,270],archer:[182,252],mage:[153,291],healer:[102,274],duelist:[228,227]},
    moves:{rival:[['give',-0.65,0.85,316,273]]},
    sits(){return 1;},
    turn(k,t){ if(k==='sister' && t>this.sAt('give'))return 1; if(k==='rival')return -1; },
    poses:{sister:[[0,'kneel'],['sleep','idle'],['warm','kneel']],rival:[[0,'settle'],['think','idle'],['itch','settle']]},
    frames:[[0,255,212,1.3],['call',283,220,1.58],['turn',220,202,1.48],['give',295,216,1.9]],
    over(q,t){
      const a=this.up(t,this.sAt('give'),0.8), b=this.up(t,this.sAt('itch',0.2),0.9);
      for(let i=0;i<15;i++) px(q,304-25*a-10*b-i/3,258+i,30+6*a+10*b+i*0.7,1,i%7===1?'#e6b682':i%4?'#94505d':'#642e48');
    }
  });
  add('a6Sandbar','sixsea','sister rival strangerlast hester',{
    approach:['morning',0,2.7,394,278],
    follow:{hero:[['refuse',0,0.7,412,278]],mage:[['back',0,1.4,322,288]]},
    cuesOf() { return [['lastLamp',this.sAt('dark',0.4),'a5Glass'],['hour',this.sAt('stop',-0.72),'hrsBell']]; },
    AT:{ strangerlast:[423,275],hester:[654,255],healer:[244,291],sister:[326,230],archer:[209,254] },
    moves:{healer:[['hand',-0.4,2.1,391,283],['dark',0,1.2,343,295]], hero:[['hand',0,1.55,345,270],['refuse',0.3,0.95,401,282]],
      archer:[['arm',-0.55,1.7,352,295]],mage:[['hand',0,2.25,241,288]],
      strangerlast:[['back',0,1.85,290,228]],
      sister:[['back',0,1.7,359,234],['ask',0.1,1.25,442,253]],hester:[['dark',-0.4,3.3,483,255],['refuse',0,0.65,469,255]]},
    poses:{strangerlast:[[0,'si'],['lean','tpB'],['sleep','tpH']],hester:[[0,'idle'],['stop','hoA'],['refuse','hoB']],sister:[[0,'idle'],['refuse','braced']]},
    hands:{arm:['archer',{lEx:9,lEy:-29,lHx:21,lHy:-35,lean:4}]},
    turn(k,t){
      if(k==='healer' && t>=this.sAt('hand') && t<this.sAt('back'))return 1;
      if(k==='strangerlast'||k==='hester')return -1;
      if(t>=this.sAt('ask') && (k==='sister'||k==='hero'))return 1;
    },
    act(p,k,t){
      if(k!=='healer')return;
      const a=this.ev(t,this.sAt('lean',-0.25),this.sAt('dark',-0.45),0.45,0.55);
      Object.assign(p,poseMix(p,{...p,lEx:9,lEy:-29,lHx:20,lHy:-34,lean:5},a));
    },
    frames:[[0,324,185,1.12],['morning',365,220,1.52],['lean',387,216,1.51],['back',326,176,1.08],['stop',410,211,1.29],['like',435,213,1.47]],
    under(q,t) {
      for(let i=0;i<45;i++){
        const a=1-this.up(t,this.sAt('back',-0.6)+i*0.108,0.5);
        if(a>0){ q.globalAlpha=a; const x=20+(i*61)%580,y=143+i;
          px(q,x,y,3,2,'#fff6c2');px(q,x,y+4,2,5,'#e89848'); }
      } q.globalAlpha=1;
    }
  });
  add('a6Still','sixsea','sister rival hester',{
    AT:{hester:[114,252],archer:[236,286],sister:[153,251],rival:[286,237],duelist:[209,227],mage:[192,292]},
    poses:{hester:[[0,'daze']],sister:[[0,'kneel'],['sand','idle'],['gunnar','braced'],['still','idle']]},
    moves:{sister:[['sand',-0.3,2.8,332,229]],archer:[['toy',-0.4,2.1,352,283]],duelist:[['careful',-1.25,2.55,377,285]],hero:[['toy',0,1.45,310,271]]},
    hands:{toy:['archer',{lean:8,tip:12}],say:['duelist',{lean:8,tip:10}]},
    turn(k,t){
      if(k==='duelist' && t>=this.sAt('careful') && t<this.sAt('mine'))return -1;
      if(t>this.sAt('gunnar') && t<this.sAt('last'))return 1;
    },
    frames:[[0,202,200,1.23],['sand',313,214,1.33],['hold',378,175,1.1],['toy',383,215,1.45],['last',334,181,1.12]],
    under(q,t) {
      const u=this.up(t,this.sAt('hold',0.35),1.4), walk=this.up(t,this.sAt('sand'),2.9);
      const x=654-189*walk, y=274;
      // Backlit, as at the meeting. The raised fist opens and settles on the wave.
      for(let j=0;j<67;j++){
        const w=j<14 ? Math.sqrt(49-(j-7)**2)+1 : j<18?5:j<23?5+(j-18)*2.4:j<44?17-(j-23)*0.2:13-0.15*(j-44);
        const c=j<18?'#2d273d':j<48?'#1f233f':'#16182d';
        if(j<49)px(q,x-w,y-67+j,w*2,1,c);
        else for(const d of [-1,1])px(q,x+d*(7+0.18*(j-49))-5,y-67+j,10,1,c);
        px(q,x-w-1,y-67+j,2,1,j<23?'#d19385':'#635171');
      }
      for(let j=0;j<29;j++){
        const b=Math.min(j,28-j);
        px(q,x-13-j,y-47+j*(u-0.66)+0.8*b,8,7,'#272840');
        px(q,x-12-j,y-48+j*(u-0.66)+0.8*b,7,1,'#9a696a');
        px(q,x+13-j*0.85,y-46+j*0.71,6,8,'#30314a');
      }
      px(q,x-7,y-38,4,4,'#ffcf8c'); px(q,x-6,y-40,1,9,'#fff8e1');
            for(let i=0;i<70;i++){
        const v=i/70,h=3+Math.round(30*v*v+6*Math.sin(v*4)+3*Math.sin(i*2+t*4)*(1-u));
        for(let j=0;j<h;j++)px(q,x-109+i,y-j,1,1,j>h-3?'#ffe1cf':j>h*0.7?'#9bb4d3':j%5===0?'#6f749a':'#394a76');
      }
    },
    over(q,t){
      const lift=this.up(t,this.sAt('careful',0.9),0.8);
      q.save();q.globalAlpha=this.up(t,this.sAt('hold',0.35),1.4);
      for(let i=0;i<6;i++)px(q,379+i-17*lift,275+i-13*lift,21-2*i,1,i===0?'#f5c081':'#9d5139');
      q.restore();
    }
  });
  add('a6Beach','lastbeach','sister rival',{
    AT:{hero:[196,286],sister:[242,270],mage:[124,292],archer:[144,264],healer:[72,282],duelist:[91,251],rival:[38,260]},
    moves:{sister:[[0,0.45,2.8,400,257],['pile',0.4,2.65,262,274]],hero:[[0,1.7,3.1,305,271],['gone',0,1.8,212,283]],
      rival:[['coat',-0.7,1.9,164,243]],healer:[['raceback',0,2.7,167,292]]},
    turn(k,t){if(k==='sister' && t>3.3)return -1; if(t>=this.sAt('prints'))return 1;},
    frames:[[0,215,205,1.26],['what',324,226,1.38],['cold',302,229,1.59],['raceback',302,229,1.59,3.2],
      // Close enough for the coat and the first boot prints to clear the talk box.
      ['coat',228,229,1.55]],
    under(q,t){
      for(let i=0;i<8;i++) if(t>1.72+0.35*i) px(q,193+i*12,286-i*1.5+(i%2)*4,5,2,'#98624c');
      for(let i=0;i<11;i++) px(q,190-i,286+i,17+2*i,1,i===1||i===7?'#be8b66':'#644039');
      for(let j=0;j<10;j++) px(q,220+j*18,279-j*5+5*(j%2),8,3,'#85553f');
    }
  });
  add('a6Chips','lastbeachgold','sister rival',{
    AT:{rival:[403,268]},poses:{sister:[[0,'kneel'],['long','idle'],['more','bounce'],['side','idle'],['end','kneel']]},
    moves:{duelist:[['judge',-1.35,2,272,225]]},
    hands:{judge:['duelist',{lean:8,tip:9}]},
    turn(k,t){if(k==='sister')return -1;if(k==='hero')return t>=this.sAt('help') && t<this.sAt('break')?-1:1;},
    frames:[[0,298,205,1.32],['long',330,217,1.66],['judge',291,203,1.5],['more',328,216,1.84]],
    over(q,t){
      if(t<this.sAt('pick'))return;
      const u=this.up(t,this.sAt('break'),0.28), v=this.up(t,this.sAt('side'),0.7);
      // One long chip in his hand. Once it's broken he holds up a half in each.
      const h=this.heroHand(), hh=this.seats.hero?.hands, d=this.P.hero.dir;
      if(!h)return;
      const x=Math.round(h.x), y=Math.round(h.y)-2, bar=(X,Y,w,c)=>px(q,d<0?X-w:X,Y,w,3,c);
      const L=hh.L ? {x:this.P.hero.x+hh.L.x,y:this.P.hero.y+hh.L.y-2} : {x:x+9,y:y-4};
      bar(x,y,7,'#ffcd54');
      // The piece she takes stays at her chest, also when she kneels down with it.
      const s=this.seats.sister?.st.shoulder, held=s ? this.P.sister.y+s.y+3 : 260;
      const X=lerp(lerp(x+7*d,L.x,u),327,v), Y=lerp(lerp(y,L.y,u),held,v)-5*Math.sin(Math.PI*v);
      bar(Math.round(X),Math.round(Y),8,'#f69a35');
    },
    heroDo(p,S,t){
      const w=this.up(t,this.sAt('pick',-0.3),0.4), two=this.ev(t,this.sAt('break',-0.05),this.sAt('side',0.6),0.28,0.5);
      if(!w)return;
      return poseMix(p,this.heroFlat(S.st,{f:16,s:3,u:56},{f:lerp(2,24,two),s:-8,u:lerp(70,66,two)},0.05),w);
    },
    under(q,t){px(q,302,274,28,6,'#efd196'); for(let i=0;i<6;i++)px(q,305+i*3,271+i%3,3,5,'#ffc955');}
  });
  const gate = { gateyew:[461,288], gaterowan:[513,258], gatethorn:[574,272], rival:[407,241],sister:[253,285] };
  add('a6Gate','lastbeachlate','sister rival gateyew gaterowan gatethorn',{
    AT:{...gate,archer:[159,241],healer:[119,282],mage:[195,278],duelist:[190,218]},
    moves:{ healer:[['blue',-0.7,3.3,363,277],['today',0.2,2.3,108,277]],
      duelist:[['higher',0,2.1,275,222],['dont',0.1,1.45,218,224]],
      archer:[['year',-0.6,1.1,237,244],['dont',0.4,1.5,165,231]],
      sister:[['open',0,2.9,422,281],['wrong',0,1.7,326,286]],
      hero:[['try',0,1.2,361,265]],gatethorn:[['guard',-0.4,1.15,498,290]] },
    ways(){
      const friend=this.LINES[this.li('year')]?.who;
      if(!friend||friend==='archer')return this.paths();
      const [x,y]=this.AT[friend];
      return this.paths({[friend]:[['year',-0.4,1.25,309,262],['dont',0.25,1.3,x,y],...(this.moves[friend]||[])]});
    },
    hands:{look:['duelist',{tip:-7,lean:4}],readit:['archer',{lEx:9,lEy:-25,lHx:21,lHy:-33}]},
    turn(k,t){
      if(k==='duelist' && t>=this.sAt('look') && t<this.sAt('year'))return 1;
      if(k==='sister' && t>=this.sAt('wrong') && t<this.sAt('edge'))return -1;
      if(k==='hero' && t>=this.sAt('wrong'))return 1;
      // The names are on her left. He faces the post under her, from the offer until they're sent home.
      if(k==='healer' && t>=this.sAt('read',-0.6) && t<this.sAt('today'))return -1;
      if(k==='rival' && t>=this.sAt('up',-0.9) && t<this.sAt('today'))return -1;
    },
    poses:{sister:[[0,'idle'],['okay','ready'],['with','idle']],rival:[[0,'idle']]},
    // He goes down on one bent leg for her. His knee gives a little as she steps on it.
    // (He walks over to the post and back in js/alive/a5b.js.)
    raised(t){return this.here('healer') ? this.ev(t,this.sAt('read',-0.6),this.eAt('who'),0.48,0.55) : 0;},
    dip(t){return this.ev(t,this.sAt('read',-0.16),this.sAt('read',0.05),0.12,0.35);},
    act(p,k,t){
      if(k!=='rival' || !this.here('healer'))return;
      const u=this.ev(t,this.sAt('up',0.15),this.eAt('who',0.65),0.7,0.7);
      if(u)Object.assign(p,poseMix(p,{...p,ff:13,fb:-8,drop:8+this.dip(t),lean:-1,tip:-9,rEx:6,rEy:-21,rHx:10,rHy:-25,lEx:7,lEy:-18,lHx:12,lHy:-20},u));
    },
    // Her shadow goes up with her.
    stageReaction(t,all){
      for(const s of all)if(s.k==='healer')s.sh=1-0.7*this.raised(t);
      return Base.stageReaction.call(this,t,all);
    },
    frames:[[0,324,190,1.03],['higher',360,196,1.39],['look',274,198,1.5],['dont',243,206,1.43],['today',398,210,1.28],['okay',414,224,1.54],['with',337,216,1.5],['guard',410,208,1.33]],
    place(k,t){
      const w=this.where(k,t), u=k==='healer' ? this.raised(t) : 0;
      if(u){w.x+=6*u;w.y-=10*u;w.lift=(9-this.dip(t))*u;}
      return w;
    },
    under(q){px(q,340,88,15,171,'#713f39'); px(q,339,88,2,171,'#f0bb7c');
      for(let i=0;i<39;i++)px(q,343,98+i*4,5+i%6,1,i===25?'#fffcc9':'#bf835c');},
  });
  add('a6Pass','lastbeachlate','sister rival gateyew gaterowan gatethorn',{
    AT:{...gate,sister:[331,276]},moves:{gateyew:[['key',0,1.2,443,245]],sister:[['why',-0.5,1.8,359,276]],
      mage:[['sleeve',-1.25,1.45,259,270]]},
    turn(k,t){
      if(k==='mage')return 1;
      if(k==='hero' && t>=this.sAt('sleeve') && t<this.sAt('key'))return -1;
    },
    act(p,k,t){
      if(k!=='mage')return;
      const hold=this.ev(t,this.sAt('sleeve',-0.15),this.eAt('other'),0.35,0.6);
      Object.assign(p,poseMix(p,{...p,lHx:20,lHy:-25,lEx:10,lEy:-21,lean:3},hold));
    },
    poses:{gaterowan:[[0,'hurt'],['walk','idle']],gatethorn:[[0,'hurt'],['step','idle']]},
    frames:[[0,380,210,1.23],['sleeve',278,213,1.23],['key',383,210,1.21],['step',436,217,1.55]]
  });
  add('a6Camp','duneslate','sister rival',{
    TAIL:1.65,
    cutaways(t){a6Window(this,t);},
    AT:{hero:[282,273],sister:[351,275],archer:[397,264],duelist:[128,248],healer:[173,282],mage:[228,272],rival:[455,267]},
    poses:{sister:[[0,'kneel'],['apple','idle'],['ledge','kneel'],['later','idle'],['finish','kneel',0.75]],rival:[[0,'settle']]},
    hands:{ask:['mage',{tip:7,lean:3}],remember:['sister',{headYaw:0.17}],closer:['mage',{tip:5,lean:2}],clear:['sister',{hLf:25,hLs:-3,hLu:78,stt:5},0.2],draw:['sister',{hLf:17,hLs:-3,hLu:50}]},
    moves:{sister:[['later',0.15,1.1,337,274]],
      // Take the book round the far side of the fire and walk back into the drawing.
      mage:[['line',0.1,0.8,245,276],['pencil',0.8,0.85,262,252],['pencil',1.65,0.92,302,255],
        ['me',0.28,0.9,260,252],['me',1.18,0.65,245,276]],
      hero:[['sit',0.1,0.65,272,274],['closer',0,0.65,266,274]]},
    sits(k,t){return k==='mage'?0:1;},
    // Sophie holds the sketchbook up in front of her, until Rin takes it.
    act(p,k,t){
      if(k!=='mage')return;
      const u=this.page(t)*(1-this.up(t,this.sAt('finish',0.05),0.5));
      if(u)Object.assign(p,poseMix(p,{...p,lEx:4,lEy:-16,lHx:10,lHy:-14},u));
    },
    page(t){return this.ev(t,this.sAt('book',-1.0),this.sAt('last'),0.65,0.75)+this.up(t,this.sAt('pencil'),0.5);},
    turn(k,t) {
      if (k==='hero') return (t>=this.sAt('other') && t<this.sAt('laugh')) ||
        (t>=this.sAt('ask') && t<this.sAt('question')) ? -1:1;
      if (k==='mage' && t>=this.sAt('me',0.2) && t<this.sAt('me',1.85)) return -1;
      if (k==='mage' || k==='duelist') return 1;
      if (k==='sister')return t>=this.sAt('top') && t<=this.eAt('want')?1:-1;
      if (k==='archer' || k==='rival')return -1;
    },
    frames:[[0,310,185,1.1],['slow',258,192,1.34],['book',302,203,1.5],['other',278,219,1.86],['laugh',298,216,1.68],['ask',269,218,1.79],['question',291,209,1.54],['supper',345,219,1.8],['wait',307,216,1.64],
      ['blade',317,204,1.36],['clear',314,218,1.73],['breathe',314,218,1.73],['sword',313,218,1.86],['home',313,218,1.86],['miss',316,216,1.66],['later',309,216,1.79],['okay',302,217,1.9],
      ['pencil',283,217,1.68],['closer',276,217,1.86]],
    heroDo(p,S,t){
      const catchHer=this.ev(t,this.sAt('clear',0.6),this.sAt('fall',0.3),0.6,1.15);
      const offer=this.ev(t,this.sAt('packed',-0.45),this.eAt('later'),0.65,0.6);
      return poseMix(p,this.heroFlat(S.st,{f:20,s:1,u:53+19*catchHer},this.SIDE_L,0.06),Math.max(catchHer,offer));
    },
    glows(){return [{x:315,y:274,r:123,soft:70,col:[255,156,88],a:0.56}];},
    over(q,t){
      for(let i=0;i<18;i++){
        const a=(i*0.31+t*1.32)%1;
        px(q,308+i%12+Math.sin(6*a+i),289-18*a,3,5,a>0.67?'#ef6f32':'#ffd56a');
      }
      px(q,303,290,25,3,'#713a2d');
      if(t>=this.sAt('packed',-0.25)&&t<this.eAt('later',0.4)){
        const h=this.heroHand();
        if(h)apple(q,h.x,h.y-2);
      }
      if(!this.here('mage'))return;
      const take=this.up(t,this.sAt('finish',0.05),1.05), draw=this.up(t,this.sAt('sit'),0.5);
      const show=this.page(t);
      if(!show)return;
      const x=lerp(this.P.mage.x+9,this.P.sister.x-6,take);
      const y=lerp(this.P.mage.y-16-2*show,this.P.sister.y-6,take)-6*Math.sin(Math.PI*take);
      px(q,x-9,y-3,18,9,'#613c2f');
      for(const d of [-1,1]){
        px(q,x+(d<0?-8:1),y-5,7,8,'#fff0c6');
        for(let j=0;j<3;j++)px(q,x+(d<0?-7:2),y-4+2*j,4+j%2,1,'#b79063');
      }
      if(draw>0)for(let i=0;i<7;i++)px(q,x+2+i*0.7+2*Math.sin(t*6),y-2-i,2,2,i?'#d89b53':'#392538');
    }
  });
  add('a6Knock','dunelast','sister rival strangerlast',{
    approach:['hear',-0.8,4.25,402,286],
    follow:{hero:[['put',0,0.75,423,281]]},
    AT:{strangerlast:[455,276]},
    cuesOf() {
      const a=this.sAt('hear',0.38);
      return [['voice',a,'a5HumA'],['answer',a+0.9,'a5HumB']];
    },
    poses:{strangerlast:[[0,'si'],['hear','su'],['like','si'],['know','tpB'],['no','tpH']]},
    moves:{healer:[['hear',-0.8,4.25,402,292],['no',0.18,0.55,383,294]],
      archer:[['there',0,2.35,371,287]],
      hero:[['button',0,1.7,339,245],['put',0.3,1.6,413,247]],sister:[['hear',0,1,372,233]]},
    frames:[[0,335,166,1.04],['knock',427,218,1.45],['there',399,208,1.41],['beside',388,222,1.74],['button',398,216,1.69],['know',423,208,1.8],['no',410,204,1.46]],
    turn(k,t){
      if(k==='strangerlast')return t<this.sAt('there',0.5)?1:-1;
      if(k==='healer' && t>=this.sAt('tess') && t<this.sAt('button',-0.18))return -1;
      return 1;
    },
    hands:{beside:['archer',{lEx:10,lEy:-27,lHx:21,lHy:-34,lean:4}]},
    act(p,k,t){
      if(k!==this.LINES[this.li('button')].who)return;
      const u=this.ev(t,this.sAt('button'),this.eAt('wife'),0.4,0.6);
      if(u)Object.assign(p,poseMix(p,{...p,lEx:9,lEy:-25,lHx:21,lHy:-32,lean:3},u));
    },
    over(q,t){
      if(t<this.sAt('button',0.32) || t>this.eAt('wife'))return;
      const y=this.here('healer')?258:252;
      px(q,420,y,5,5,'#3a5274');px(q,421,y,3,3,'#99b5ca');px(q,423,y+2,1,5,'#fff9d6');
    }
  });
  function apple(q,x,y,core=false){
    // eaten down to the middle: what's left at the top and the bottom, and the thin part with its pips between them
    if(core){ px(q,x-1,y-6,1,2,'#633621');px(q,x-3,y-4,6,2,'#ea5034');px(q,x-2,y-4,2,1,'#fff3a2');px(q,x-1,y-2,3,4,'#e7bb78');px(q,x,y-2,1,4,'#fff5bf');px(q,x,y-1,1,1,'#633621');px(q,x-3,y+2,6,1,'#ea5034');px(q,x-2,y+3,4,1,'#962430'); return; }
    px(q,x-1,y-5,1,3,'#633621');
    px(q,x-3,y-3,6,6,'#962430'); px(q,x-2,y-3,4,5,'#ea5034');
    px(q,x-2,y-2,2,1,'#fff3a2');
  }
  return {add,Base,px,lamp,apple};
})();

// Opens at the first stop, with catch-up for a later-act Gate start. The last
// fire is guaranteed on a route without a rest. Never interrupt an active fight.
if (A6S && typeof Run !== 'undefined' && typeof ACTS !== 'undefined') {
  for (const [n,k,before,after] of [[16,'hester','a6Sandbar','a6Still'],[17,'gatethorn','a6Gate','a6Pass'],[18,'strangerlast','a6Knock','a6Cuff']]) {
    for (const e of ACTS[n]?.enc.boss || []) if(e.kinds[0]===k) Object.assign(e,{beforeCut:before,afterCut:after});
  }
  const lastFire = then => {
    const s = Run.s;
    if (Bank.story['cut.a6Camp'] || Bank.story['cut.a6Cuff']) return then();
    return Cutscene.play('a6Camp', () => {
      Bank.story.a6Sketch = !!s.party?.some(p=>p.kind==='mage');
      Bank.story['cut.a6Camp'] = true;
      Bank.save();
      App.screen = 'run';
      then();
    });
  };
  // The fire in the dunes is the end of the last night, even if the player
  // takes a second rest or wants to talk and train before going to bed.
  Run.lastCamp = function(then) {
    const s = this.s;
    if (s?.act!==18 || s.duel || s.actCamp || s.at==null) return then();
    const n = s.map?.nodes?.[s.at];
    return n?.type==='rest' && n.row===mapRows(s.map)-2 ? lastFire(then) : then();
  };
  const enter=Run.enter;
  Run.enter=function(n,...args){
    const s=this.s;
    if(!s || !n || s.act<16 || s.act>18 || !s.act || s.duel) return enter.call(this,n,...args);
    const order=[];
    const add=id=>{if(!Bank.story['cut.'+id]) order.push(id);};
    if(!Bank.story['cut.a6Cuff']) add('a6Fleet');
    if(s.act===17) add('a6Beach');
    if(n.type==='rest' && !s.actCamp) {
      if(s.act===16) add('a6Blanket');
      if(s.act===17) add('a6Chips');
    }
    if(s.act===18 && (n.type==='boss'||n.type==='rest')) {
      if(Bank.story['cut.a6Cuff']) add('a6Bench');
      else if(n.type==='boss') add('a6Camp');
    }
    const next=()=>{
      const id=order.shift();
      if(!id) return enter.call(this,n,...args);
      if(id==='a6Camp') return lastFire(next);
      Cutscene.play(id,()=>{
        Bank.story['cut.'+id]=true;
        Bank.save();App.screen='run';next();
      });
    };
    return next();
  };
}
