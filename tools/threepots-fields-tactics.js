'use strict';
// The published comparison used the v21 cards, lists and Dealer. Scout in
// that trial did not remember the chosen top card after the decision.
const assert=require('node:assert/strict');
const F=require('./threepots-fields');
const rules=['base','scout','barrier','both'];

function makeGame(rule,{scoutValue=1.35,discoverValue=3.2,exactMana=false}={}) {
  assert(rules.includes(rule)&&Number.isFinite(scoutValue)&&Number.isFinite(discoverValue));
  return F.lab({
    archived:true,scoutDraw:rule==='base'||rule==='barrier',
    barrierOther:rule==='barrier'||rule==='both',rememberScout:false,
    scoutValue,discoverValue,exactMana
  });
}
module.exports={makeGame,rules};
