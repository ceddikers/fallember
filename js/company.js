'use strict';
// Who you have helped (area 6, plan 78 section 3.2, 2026-12-25). In area 6's first act the people you've met pull alongside in their
// boats and help once a fight. Two things decide who comes: which bosses you've beaten (Bank.seen has counted those from the start) and
// what you chose at the event stops, which nothing wrote down until now.
//
//   Bank.story.picks = { event: n }     n is the choice you took there last (choice 0: 1, choice 1: 2, choice 2: 4)
//
// Only the last one: "make sure it only saves your most recent run that you made the choice in!" (2026-12-25). Take something else there on a later
// run and that is what counts. An event that didn't come up on that run keeps what you chose the last time it did.
// A save from before this knows its bosses, and learns the rest as its events come round again.
// Nothing in the game shows any of this yet: area 6 isn't built.
const picked = (id, i) => { const n = typeof Bank !== 'undefined' && Bank.story && Bank.story.picks ? Bank.story.picks[id] || 0 : 0; return i == null ? n > 0 : !!(n & (1 << i)); };
{
  const ch = RoadEv.choose; RoadEv.choose = function (c) {
    const E = this.E, id = this.id, i = E && E.choices ? E.choices.indexOf(c) : -1;
    // (not one they couldn't pay for: that is turned down, and the event stays up)
    if (i >= 0 && id && !this.lockedReason(c, Run.s)) { const P = Bank.story.picks = Bank.story.picks || {}; P[id] = 1 << i; Bank.save(); }
    return ch.call(this, c);
  };
}

const felled = (...kinds) => kinds.some(k => typeof Bank !== 'undefined' && Bank.seen && Bank.seen[k] && Bank.seen[k].felled > 0);
// who can come, and what has to have happened. always: they come whatever you did (area 6 is behind these bosses anyway)
const COMPANY = [
  { id: 'pilot',      name: 'The Pilot',           always: true, when: () => felled('pilot') },
  { id: 'host',       name: 'The Host',            always: true, when: () => felled('host') },
  { id: 'harbour',    name: 'The Harbour Master',  always: true, when: () => felled('harbourmaster') },
  { id: 'whaler',     name: 'The Whaler',          always: true, when: () => felled('whaler') },
  { id: 'admirals',   name: 'The Two Admirals',    always: true, when: () => felled('admirals', 'admiralred', 'admiralblue') },
  { id: 'keeper',     name: 'The Keeper',          always: true, when: () => felled('keeper') },
  { id: 'porter',     name: 'The Porter',          when: () => felled('porter') },
  { id: 'band',       name: 'The House Band',      when: () => felled('bandfiddle', 'bandcello', 'banddrum') },
  { id: 'goose',      name: 'The goose',           when: () => felled('goose') },
  { id: 'climber',    name: 'The Climber',         when: () => felled('climber') },
  { id: 'juggler',    name: 'The Juggler',         when: () => felled('juggler') },
  { id: 'tailor',     name: 'The Tailor',          when: () => felled('tailor') },
  { id: 'fairfoul',   name: 'Fair and Foul',       when: () => felled('fair', 'foul', 'fairfoul') },
  { id: 'modeller',   name: 'The Model Maker',     when: () => felled('modeller') },
  { id: 'lodger',     name: 'The Lodger',          when: () => felled('lodger') },
  { id: 'wedding',    name: 'The married couple',  when: () => picked('bestMan') },
  { id: 'cats',       name: 'Forty cats',          when: () => picked('catsBoat', 0) || picked('catsBoat', 1) },
  { id: 'marigold',   name: 'The Marigold',        when: () => picked('wrongBoat', 0) },
];
const companyOf = () => COMPANY.filter(c => c.always || c.when());
