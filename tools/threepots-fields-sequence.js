'use strict';
// The rules run once. The table shows each consequence when the corresponding
// strike, blessing or draw reaches its target. Never reroll or guess a target.
const TPFieldSequence = (() => {
  const F=TPFields,B=TPFeel,D=TPDeck;
  const animated=new Set(['play','move','choose','sacrifice','shatter','attack','hit']);
  function snapshot(s,event,source,target,overkill) {
    return {event,source:source?.key,target:target?.key,overkill,turn:s.turn,text:s.log[0],
      hands:s.players.map(pl=>pl.hand.map(c=>c.key+1)),
      pots:s.pots.map(p=>({...p,hp:p.hp.slice(),rows:p.rows.map(row=>
        row.filter(c=>c.hp>0).map(c=>({...c})))}))};
  }
  function resolve(s,a) {
    if (!animated.has(a.t)) return F.act(s,a) ? [] : null;
    const frames=[];
    const capture=(...args)=>frames.push(snapshot(s,...args));
    if (!F.observe(s,capture,()=>F.act(s,a)))return null;
    capture('finish');
    return frames;
  }

  // The first frame has just the physical move. Even a card that will die to a
  // Farewell lands in a real slot. Preserve these slots until the last follow-up.
  function place(old,a,c) {
    const view=snapshot(old,'start'), w=old.turn;
    if(a.t==='move')view.pots[a.p].rows[w].splice(a.i,1);
    if(a.t==='play'||a.t==='move') {
      view.pots[a.to??a.p].rows[w].push({...c});
      view.text=F.cards[c.id].name+' '+(a.t==='move'?'moved to ':'entered ')+F.name(a.to??a.p)+'.';
    }
    return view;
  }
  const units=view=>new Map(view.pots.flatMap(p=>p.rows.flat()).map(c=>[c.key,c]));
  function positions(first) {
    const slots=new Map();
    for (const p of first.pots) p.rows.forEach((row,w)=>row.forEach((c,i)=>
      slots.set(c.key,{p:p.i,w,i,id:c.id})));
    return slots;
  }
  function at(A,slot) {
    if(slot.deck!=null)return D.at(slot.deck);
    if(slot.middle)return A.pot(slot.p);
    if(slot.hp)return {...A.pot(slot.p),y:slot.w?A.L.m0+11:A.L.m1-11};
    return A.at(slot.p,slot.w,slot.i);
  }
  // Record visual targets for changes caused by card text. A single effect can
  // change multiple stats, e.g. Shield breaking can also grant the victim ATK.
  function changes(prev,next,slots) {
    const before=units(prev),after=units(next),effects=[];
    for(const [key,c] of before) {
      const n=after.get(key),to=slots.get(key);
      if(!n || n.hp<c.hp || (c.shield&&!n.shield))effects.push(['damage',to]);
      else if(n.id!==c.id)effects.push(['hatch',to]);
      else if(n.shield&&!c.shield)effects.push(['shield',to]);
      else if(n.hp>c.hp && n.max===c.max)effects.push(['heal',to]);
      else if(n.hp>c.hp || F.power(n)>F.power(c) || n.chasing&&!c.chasing)
        effects.push(['buff',to]);
    }
    next.pots.forEach((p,i)=>p.hp.forEach((hp,w)=>{
      if(hp>prev.pots[i].hp[w])effects.push([next.event==='bridge'?'bridge':'heal',{p:i,hp:true,w}]);
    }));
    return effects;
  }
  const offerings={xReaper:1.56,xGlutton:1.22,xDiver:1.09,xOcto:1.08,xAshMother:1.15,b3:1};
  const signature=id=>['legend','two'].includes(TP.DEFS[id]?.tier);
  // A clash is simultaneous. Hold back just the second victim and actual
  // healing until the ricochet and returning light reach their destinations.
  // Work on copies of the observed result. No new rolls or combat calculations.
  function separateHits(frames,first,a,c,hit,w) {
    const resolved=frames[0], p=a.p;
    if(hit.slay) {
      const contact=structuredClone(resolved), pot=contact.pots[p];
      if(hit.pot)pot.hp[w]-=hit.slay;
      else {
        const self=pot.rows[w].find(x=>x.key===c.key);
        self.hp-=hit.slay;
        if(self.restored && !c.restored)self.shield=false;
      }
      resolved.event='slay';
      resolved.overkill=undefined;
      frames.unshift(contact);
    }
    if(hit.chain!=null) {
      const contact=structuredClone(frames[0]), row=first.pots[p].rows[1-w];
      const before=units(contact);
      contact.pots[p].rows[1-w]=row.map((x,i)=>i===hit.chain ? x : before.get(x.key)).filter(Boolean);
      frames[0].event='chain';
      // Only the bouncing hit belongs on the delayed frame.
      const key=row[hit.chain].key, excess=contact.overkill?.[key];
      if(excess)delete contact.overkill[key];
      frames[0].overkill=excess?{[key]:excess}:undefined;
      frames.unshift(contact);
    }
  }
  function stage(A,old,a,c,frames,flight,draws) {
    const w=old.turn, start=Proto.t, first=place(old,a,c), slots=positions(first);
    const origin=slots.get(c?.key), entering=a.t==='play'||a.t==='move';
    const seq=A.sequence={view:first,slots,casts:[],focus:c?.key};
    const light=B.calm, plan=entering && F.suitTargets(c,old.pots[origin.p],w);
    let cursor=flight+(light?0:.035), duration=flight+.09, prev=first;
    let combat=A.s.combat || a.t==='hit',rewardAt=0;
    if(!light && a.t==='attack')separateHits(frames,first,a,c,A.s.combat,w);
    const casts=seq.casts;
    function cast(kind,from,to,t,d) {
      if(light || !from || !to || !d)return;
      casts.push({kind,from,to,t:start+t,d});
    }
    function sound(t,name,arg) { B.later(t,()=>B.say(name,arg)); }
    const departure=a.t==='move' && {...origin,p:a.p,i:a.i};
    if(departure)cast('leaf',departure,origin,0,flight);
    // A Stone has no damage event. Only show a parry when Stone prevented
    // a hit. Wounded Stones would be passed over anyway.
    if(entering && !light) {
      const def=F.cards[c.id];
      if(def.suits.includes('stone') && (a.t==='play'||F.arrives(c,old.pots[origin.p]))) {
        const d=.46;
        cast('stone',origin,origin,flight,d);
        sound(flight,'tpWard',{span:d*.65});
        duration=Math.max(duration,flight+d);
        if(!def.suits.includes('blade'))cursor=flight+.34;
      }
      const ward=plan && !plan.target && def.suits.includes('blade') &&
        first.pots[origin.p].rows[1-w].filter(x=>F.bladeHealth(x) && F.cards[x.id].suits.includes('stone'));
      if(ward?.length) {
        const stone=ward.reduce((a,b)=>a.hp>=b.hp?a:b);
        const d=.62;
        cast('stone',origin,slots.get(stone.key),cursor,d);
        sound(cursor,'tpWard',{span:d*.65,parry:true});
        sound(cursor+d*.65,'tpStoneParry');
        duration=Math.max(duration,cursor+d);
        cursor+=d*.86;
      }
    }
    for(const next of frames) {
      if(a.t==='choose' && old.choice.type==='bridge')next.event='bridge';
      const event=next.event, source=slots.get(next.source) || origin;
      let fx=changes(prev,next,slots);
      const take=draws.filter(d=>next.hands[d.w].includes(d.uid) && !prev.hands[d.w].includes(d.uid));
      if(!combat && !fx.length && !take.length)continue;
      let d=fx.length ? .48 : 0, t=cursor;
      if(fx.some(([k])=>k==='hatch'))d=.73;
      else if(event==='bridge')d=.64;
      else if(fx.length && fx.every(([k])=>k==='damage'))d=.44;
      if(combat) {
        fx=a.t==='shatter'?[['shatter',slots.get(old.pots[a.p].rows[1-w][a.j].key)]]:[];
        t=0;
        d=a.t==='shatter'?.54:0;
        duration=Math.max(duration,light?.14:.36);
      } else if(event==='slay'||event==='chain') {
        fx=[]; t=event==='slay'?.38:.115; d=0;
        duration=Math.max(duration,t+.14);
        if(event==='slay' && !light)
          sound(.08,'tpClashReward',{kind:event,pan:(a.p-1)*.54,span:.30});
        else sound(t,'tpClashReward',event);
      } else if(event==='blade') {
        fx=[['blade',slots.get(next.target)]];
        d=source.id==='xReaper' ? 1.06 : signature(source.id) ? .64 : .36;
      } else if(event==='cup') {
        // The Cup checkpoint contains only the suit's actual recipients.
        fx=fx.map(([,to])=>['cup',to]);
        d=signature(source.id)?.82:.62;
      } else if(event==='sacrifice') {
        fx=[['sacrifice',slots.get(next.target)]];
        d=offerings[source.id];
        if(!light)seq.hooked={key:next.target,from:source,to:fx[0][1],start:start+t,d};
        rewardAt=t+.94*d;
      } else if(event==='reward') {
        fx=[]; t=rewardAt; d=0;
      } else if(event==='departure') {
        t=0; d=flight;
      }
      if(light) { t=flight; d=0; }
      const impact=t+.65*d;
      for(const [kind,to] of fx) {
        const from=kind==='bridge' ? {...source,hp:true} : event==='departure' ? departure : source;
        cast(kind==='heal' && a.t==='move' && from?.id==='fFerry' ? 'passenger' : kind,from,to,t,d);
      }
      if(!light && fx.length) {
        if(event==='blade'||event==='sacrifice') {
          const blade=event==='blade',target=fx[0][1],id=source.id;
          const pan=(blade ? (target.i===2?-1:1) : Math.sign(target.i-source.i))*.46;
          const shield=blade && units(prev).get(next.target)?.shield;
          if(blade || id==='xReaper') {
            const strike=blade ? impact : t+d*TPFieldBlades.latch;
            sound(t,blade?'tpBladeReady':'tpHarvestReady',{id,pan,span:strike-t});
            if(!blade)sound(strike,'tpVoidPull',{pan,span:impact-strike});
            sound(impact,blade?'tpBladeStrike':'tpHarvest',{id,pan,shield});
            if(!blade)sound(rewardAt,'tpSoulHome');
          } else {
            sound(t,'tpOffering',{id,pan,span:.32*d});
            sound(t+.32*d,'tpOfferingGrip',{id,pan,span:.33*d});
            sound(impact,'tpOfferingClose',{id,pan,span:.29*d});
            sound(rewardAt,'tpOfferingReturn',{id,pan:-pan});
          }
          const force=shield ? 1.8 : id==='xReaper' ? (blade?5.8:3.9) : d>.5?3.1:1.35;
          B.later(impact,()=>{ B.shake(force); B.buzz(Math.round(6*force)); });
        }
        else if(event==='cup') {
          sound(t+.33*d,'tpChime',{large:signature(source.id),span:.32*d,count:fx.length});
        } else {
          // All targets of one cast share the release sound.
          const kind=fx[0][0];
          sound(t,'tpCastReady',{kind,span:impact-t});
          sound(impact,'tpCastHit',kind);
        }
      }
      // A draw travels to the correct deck first. TPDeck keeps the identity
      // hidden until the real card leaves the pile, including enemy draws.
      for(const [i,drew] of take.entries()) {
        const fromDeath=event==='farewell' && next.source===A.s.sacrificed;
        // A Blade can trigger a Farewell just before Moon Reaper's
        // scythe. Let the blade clear before the paper catches the light.
        const moon=event==='farewell' && origin?.id==='xReaper' && !fromDeath &&
          frames.some(f=>f.event==='sacrifice');
        const pull=(fromDeath&&!light?rewardAt:moon&&!light?t+.39:t)+.07*i,span=light?0:.57;
        cast('draw',source,{deck:drew.w},pull,span);
        if(!light)sound(pull,'tpCastReady',{kind:'draw',span:span*.65});
        duration=Math.max(duration,D.take(drew.w,drew.uid,drew.from,pull+span*.65));
      }
      const gone=event==='sacrifice'?next.target:null;
      const show=A.changes(prev,a,gone,next,slots,!!combat,!light && (fx.length>0 || event==='reward' || event==='chain' || event==='slay'),source);
      B.later(impact,()=>{seq.view=next;show();});
      duration=Math.max(duration,t+d+(light?.06:0));
      // Let the crescent clear before the next scythe starts on an ally.
      const handoff=event==='blade' ? (source.id==='xReaper' ? .29 : .12) :
        event==='cup' ? .25*d : combat ? .1 : .065;
      cursor=Math.max(cursor,impact+(light?0:handoff));
      prev=next;combat=false;
    }
    if(A.s.choice && origin) {
      const q=A.s.choice;
      if(q.type!=='offer' && !light) {
        const deal=q.type==='deal',kind=deal?'draw':q.type==='bridge'?'bridgeChoice':'discover',d=.61;
        // Scout lights the deck with the Discover effect. No card leaves it.
        cast(kind,origin,deal||q.type==='scout'?{deck:w}:{p:q.p,middle:true},cursor,d);
        sound(cursor,'tpCastReady',{kind,span:d*.65});
        duration=Math.max(duration,cursor+d);
      }
      if(q.type==='offer')duration=Math.max(duration,flight+(light?.07:.39));
    }
    return duration;
  }

  // One pool of light on the table. Keep the cards and HUD readable, and
  // release the shadow before the sacrifice selection becomes interactive.
  function shade(A,g) {
    if(!A.sequence||B.calm)return;
    const L=A.L;
    for(const e of A.sequence.casts) {
      const sacrifice=e.kind==='sacrifice';
      if((!sacrifice && e.kind!=='blade') || e.d<.5)continue;
      const u=(Proto.t-e.t)/e.d;
      if(u<=0 || u>=1)continue;
      const {x,y,s}=at(A,e.to),dir=e.to.w?1:-1;
      const X=sacrifice ? (x+at(A,e.from).x)/2 : x;
      const Y=y+26*dir*s,moon=e.from.id==='xReaper';
      const shadow=g.createRadialGradient(X,Y,15*s,X,Y,163*s);
      shadow.addColorStop(0,'rgba(9,3,19,0)');
      shadow.addColorStop(.42,'rgba(9,3,19,.57)');
      shadow.addColorStop(1,'#08040f');
      const {seg}=TPBrush;
      g.save();
      g.globalAlpha*=smooth(seg(u,0,.27))*(1-smooth(seg(u,.66,.98)))*(moon?.68:.38);
      g.fillStyle=shadow;
      g.fillRect(L.tx,L.ty,L.tw,L.th);
      g.restore();
    }
  }
  function paint(A,behind) {
    const seq=A.sequence;
    if(!seq || B.calm)return;
    for(const e of seq.casts) {
      const u=(Proto.t-e.t)/e.d,kind=e.kind;
      if(u<0 || u>=1 || (!behind && kind==='leaf'))continue;
      const from=at(A,e.from),to=at(A,e.to),{id,w}=e.from;
      if(kind==='blade'||kind==='sacrifice'){
        const face=e.to.i===2?-1:1,g=UI.g,L=A.L;
        g.save();
        g.beginPath();g.rect(L.tx,L.ty,L.tw,L.th);g.clip();
        if(behind)TPFieldBlades.under(id,from,to,u,w,face,kind==='sacrifice');
        else if(kind==='blade')TPFieldBlades.blade(id,to,u,w,face);
        else TPFieldBlades.sacrifice(id,from,to,u,w);
        g.restore();
        continue;
      }
      if(kind==='leaf')TPFieldSuits.leaf(id,from,to,u,w,seq.focus+1);
      else if(kind==='passenger'){
        if(!behind)TPFieldSuits.passenger(from,to,u,w);
      } else if(kind==='stone'||kind==='cup') {
        if(behind)continue;
        if(kind==='stone')TPFieldSuits.stone(e.to.id,from,to,u,e.to.w);
        else TPFieldSuits.cup(id,from,to,u,w);
      } else if(kind==='hatch')TPFieldFX.hatch(to,u,behind);
      else TPFieldCasts.draw(kind,id,from,to,u,w,behind);
    }
  }
  function submerge(A,g,draw) {
    const e=A.sequence.hooked;
    TPFieldBlades.submerge(g,at(A,e.from),at(A,e.to),(Proto.t-e.start)/e.d,e.from.w,draw,e.from.id);
  }
  return {resolve,stage,paint,shade,submerge};
})();
