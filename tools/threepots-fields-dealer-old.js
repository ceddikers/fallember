'use strict';
// Frozen v19 Dealer for reproducible head-to-head and balance comparisons.
// Only the Node labs load it. Both policies share the same rules and masking.
module.exports = function previousDealer(F) {
  const {cards,wins,power,has,canRush,clash,options}=F;
  const {branch,visible,settle,perPot,total}=F.search;
  // How much damage can get through this line? A single defender may cost just one attack.
  function pressure(row, defenders, now) {
    if (defenders.length>1) return 0;
    const d = defenders[0];
    let sum=0, sacrifice=Infinity;
    for (const c of row) {
      if (now && c.used) continue;
      const canHit = !now || !c.fresh;
      if (canHit) sum+=power(c);
      if (d && !d.shield && (canHit || canRush(c)) && clash(c,d).strike>=d.hp)
        sacrifice=Math.min(sacrifice,canHit?power(c):0);
    }
    return d ? Math.max(0,sum-sacrifice) : sum;
  }
  function score(s,w) {
    if (s.over) return s.winner === null ? 0 : s.winner === w ? 10000 : -10000;
    const mine=wins(s,w), theirs=wins(s,1-w);
    let n=(mine-theirs)*72;
    for (const side of [w,1-w]) {
      const own=side===w, pl=s.players[side];
      let value=pl.hand.length*1.45+(pl.coin?1.15:0);
      for (const p of s.pots) {
        const row=p.rows[side], foe=p.rows[1-side];
        if (p.owner!==null) {
          // Surviving Leaves can still reinforce a different field.
          for (const c of row) if (cards[c.id].leaf) value+=(c.hp+c.atk)*.74;
          continue;
        }
        const hp=p.hp[side], target=p.hp[1-side];
        value+=hp*1.4-(hp<=3?2:0);
        let force=0;
        for (const c of row) {
          const ready=own && !c.used && (!c.fresh || canRush(c));
          value+=c.hp*.78+c.atk*1.14+(c.shield?2.8:0)+(has(c,'guard') ? .38:0);
          if (ready) value+=power(c)*.28;
          if (cards[c.id].leaf) value+=.68;
          force+=c.atk;
        }
        if (row.length && !foe.length) value+=1.5+Math.min(force,target)*.32;
        const amount=pressure(row,foe,own);
        if (amount) {
          value+=Math.min(amount,target)*(own ? .85:1.55);
          if (amount>=target) value+=own ? 16 : theirs ? 115 : 28;
        }
      }
      n+=own ? value : -value;
    }
    return n;
  }
  function candidates(s) {
    const w=s.turn, pl=s.players[w], out=[];
    for (const a of options(s)) {
      if (a.t==='end') continue;
      const p=s.pots[a.p];
      if (a.t==='fold' && (wins(s,1-w) || !p.rows[w].length || p.hp[w]>3 ||
          total(p.rows[1-w])<total(p.rows[w])+5)) continue;
      const next=branch(s,a);
      let bias=0;
      if (a.t==='move') bias-=.7;
      if (a.t==='fold') bias+=42;
      if (a.t==='hit') bias+=2.5;
      if (a.t==='attack') {
        if (next.pots[a.p].rows[1-w].length<p.rows[1-w].length) bias+=1.35;
        if (!pl.deck.length && !pl.hand.length) bias+=8;
      }
      if ((a.t==='play' || a.t==='move') && next.choice && (!perPot || next.choice.type!=='offer'))
        bias+=['bridge','offer'].includes(next.choice.type) ? .4:1.9;
      if (a.t==='choose' && s.choice.type==='deal') {
        const c=cards[s.choice.items[a.i]];
        bias+=(c.cost<=pl.mana?2:0)+(c.attack+c.hp)*.16;
      }
      // Price the required loss and any resulting Farewells before committing the play.
      const value=perPot && next.choice?.type==='offer'
        ? Math.max(...options(next).map(pick=>score(branch(next,pick),w))) : score(next,w);
      out.push({a,next,bias,n:value+bias});
    }
    return out;
  }
  function cpu(state,rng = Math.random) {
    const s=visible(state), w=s.turn;
    if (s.over || s.opening) return;
    let best=s.choice ? null : {t:'end'}, high=best ? score(s,w) : -Infinity;
    let canClaim=false;
    if (s.passed && !s.acted && best) {
      const settled={...s,pots:s.pots.map(p=>({...p}))};
      settle(settled);
      canClaim=settled.winner===w;
      if (settled.winner===1-w) high=-9999;
    }
    const list=candidates(s).sort((a,b)=>b.n-a.n);
    if (canClaim) {
      // Prefer finishing on the board. Do not gamble an already won game on a random effect.
      for (const {a,next} of list) {
        if (a.t!=='hit') continue;
        if (next.over) return a;
        const pot=next.pots[a.p];
        if (wins(next,w) && pot.owner===null && pressure(pot.rows[w],[],true)>=pot.hp[1-w]) return a;
      }
      return best;
    }
    // Look one action further for trades, Leaf routes and extra mana. Stop at random draws.
    for (let i=0;i<list.length;i++) {
      const {a,next,n,bias}=list[i];
      if (next.over && next.winner===w) return a;
      let merit=n;
      if (!s.choice && !next.over && !next.choice && next.players[w].hand.every(c=>c.id) &&
          (a.t==='coin' || i<3 && list.length>1 && n>=high-12)) {
        for (const reply of candidates(next)) {
          if (reply.next.over && reply.next.winner===w) return a;
          if (reply.a.t==='coin') continue;
          const gain=reply.n+bias-n;
          if (gain>0) merit=Math.max(merit,n+gain*(a.t==='coin' ? .95:.68));
        }
      }
      if (a.t==='coin' && merit===n) continue;
      merit+=rng()*.06-.03;
      if (merit>high) {high=merit;best=a;}
    }
    return best;
  }
  return cpu;
};
