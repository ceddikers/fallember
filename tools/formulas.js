// Damage formulas compared on hyuugame's own numbers (docs/plan/done/05-damage-formulas.md).
//   node tools/formulas.js
// Each formula is a function of the attacker's stat A and the defender's defence D that gives the damage
// of a blow of 100% scaling, before timing and crits. Each is scaled by one constant so that area 1 comes
// out as the game plays today (a cut of 78 on a Tusker). Then every stat is doubled from one area to the
// next (the plan: "numbers roughly double from one area to the next") to see what each formula does.
const F = {
  'A  now: fixed curve, 100/(100+D)': (A, D) => A * 100 / (100 + D),
  'B  curve that grows with the area': (A, D, area) => A * (100 * 2 ** (area - 1)) / (100 * 2 ** (area - 1) + D),
  'C  measured against the attacker': (A, D) => A * (3.3 * A) / (3.3 * A + D),
  'D  ratio (Pokemon), level x A/D': (A, D, area) => 20 * 2 ** (area - 1) * A / Math.max(1, D),
  'D2 ratio with no level term, A/D': (A, D) => 20 * A / Math.max(1, D),
  'E  subtract (Octopath), A - D/2': (A, D) => Math.max(0, A - D / 2),
  'F  flat percent (FF7), (512-D)/512': (A, D) => A * Math.max(0, 512 - D) / 512,
};
const hero = { str: 30, def: 20, hp: 520 }, tusk = { str: 32, def: 15, hp: 1200 };
const CHAIN = 3.6 * 1.5;   // a clean chain: 100% + 100% + 160%, each x1.5
const pad = (s, n) => String(s).padEnd(n), num = (v, n = 7) => String(v).padStart(n);
const k = {};
for (const name in F) k[name] = { out: 78.26 / F[name](hero.str, tusk.def, 1), in: 80 / F[name](tusk.str, hero.def, 1) };

console.log('1. EVERY STAT DOUBLES EACH AREA. Clean chains to fell a Tusker of that area; share of health its gore takes.');
console.log(pad('', 38) + [1, 2, 3, 4].map(a => pad('area ' + a, 16)).join(''));
for (const name in F) {
  const cells = [1, 2, 3, 4].map(a => {
    const m = 2 ** (a - 1), cut = F[name](hero.str * m, tusk.def * m, a) * k[name].out, gore = F[name](tusk.str * m, hero.def * m, a) * k[name].in;
    return pad((tusk.hp * m / (cut * CHAIN)).toFixed(1) + ' chains, ' + Math.round(gore / (hero.hp * m) * 100) + '%', 16);
  });
  console.log(pad(name, 38) + cells.join(''));
}

console.log('\n2. WHAT DEFENCE IS WORTH. The gore (80 today) against a hero with more or less DEF than the 20 he has.');
console.log(pad('', 38) + [0, 10, 20, 40, 80, 160].map(d => num('DEF ' + d, 9)).join(''));
for (const name in F) console.log(pad(name, 38) + [0, 10, 20, 40, 80, 160].map(d => num(Math.round(F[name](tusk.str, d, 1) * k[name].in), 9)).join(''));

console.log('\n3. OUT OF STEP. The hero in area 2 with area 1 gear (his stats half what they should be), and the reverse.');
console.log(pad('', 38) + pad('under-geared', 30) + 'over-geared');
for (const name in F) {
  const run = (hm, em, area) => { const cut = F[name](hero.str * hm, tusk.def * em, area) * k[name].out, gore = F[name](tusk.str * em, hero.def * hm, area) * k[name].in; return (tusk.hp * em / (cut * CHAIN)).toFixed(1) + ' chains, gore ' + Math.round(gore / (hero.hp * hm) * 100) + '%'; };
  console.log(pad(name, 38) + pad(run(1, 2, 2), 30) + run(2, 1, 1));
}

console.log('\n4. PLATE: a flat amount taken off the physical part of every blow, after everything else.');
console.log('   The Sparring Golem (DEF 40) with Plate 0, 15 and 30. Damage of each move with clean presses.');
const golemDef = 40, str = 30, mag = 14, res = 5;
const MOVES = { 'Three cuts': [[1, 0], [1, 0], [1.6, 0]], 'Quick Slash': [[0.8, 0]], 'Rising Ember': [[1.25, 0.3], [2.1, 0.5]], 'Heartfire': [[3.6, 1.2]], 'Last Ember': [[0.8, 0.4], [0.8, 0.4], [0.8, 0.4], [0.8, 0.4], [2.6, 1.2]] };
const blow = (b, t, plate) => Math.max(1, Math.round(Math.max(0, b[0] * str * 100 / (100 + golemDef) * 3 * t - plate) + b[1] * mag * 100 / (100 + res) * 3 * t));
const tot = (name, plate, t) => MOVES[name].reduce((n, b) => n + blow(b, t, plate), 0);
const cell = (name, plate, t) => tot(name, plate, t) + (plate ? '  (' + Math.round((tot(name, plate, t) / tot(name, 0, t) - 1) * 100) + '%)' : '');
console.log(pad('', 16) + [0, 15, 30].map(a => pad('Plate ' + a, 18)).join('') + 'good presses, Plate 30');
for (const name in MOVES) console.log(pad(name, 16) + [0, 15, 30].map(a => pad(cell(name, a, 1.5), 18)).join('') + cell(name, 30, 1));

console.log('\n5. PLATE ON THE HERO (DEF 20). What each enemy move does to him with Plate 0, 6 and 12.');
const foes = { 'Tusker gore': [32, [1]], 'Tusker rear': [32, [1.4]], 'Tusker frenzy': [32, [0.55, 0.55, 0.9]], 'Duskwing rake': [28, [0.6, 0.6]], 'Duskwing flurry': [28, [0.5, 0.5, 0.6]], 'Golem smash': [42, [1.1]], 'Golem barrage': [42, [0.5, 0.5, 0.75]] };
const took = (f, plate) => f[1].reduce((n, x) => n + Math.max(1, Math.round(x * f[0] * 100 / 120 * 3) - plate), 0);
console.log(pad('', 18) + [0, 6, 12].map(a => pad('Plate ' + a, 16)).join(''));
for (const name in foes) console.log(pad(name, 18) + [0, 6, 12].map(a => pad(took(foes[name], a) + (a ? '  (' + Math.round((took(foes[name], a) / took(foes[name], 0) - 1) * 100) + '%)' : ''), 16)).join(''));
