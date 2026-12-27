// A save for the Arena's tests, put in front of a lab script: node tools/arena-lab.js SCRIPT.js --boot --pre=tools/arena-save.js
//   labSave(LV, areas)   the first areas done, everybody at that level · RUN1() a finished run of area 1 · labTour(id) the save and the ready-made run (js/arena-ready.js) a tournament is meant for, and its run in the list
//   wall(s) waits on the game's own clock · until(f, ms) · take(text) puts a picture in SH
const ALL5 = ['hero', 'mage', 'duelist', 'archer', 'healer'], sleep = ms => new Promise(r => setTimeout(r, ms));
function labSave(LV, areas = 5) {
  const S = Bank.story; Object.assign(S, { intro: true, metMage: true, metDuelist: true, metArcher: true, metHealer: areas > 1, kindle: true, nestWon: true, bearerSword: true, metStranger: true, beatShell: true, campNight: true, campFirst: true, campActNight: true, lessons86: true, metFx: { all: true } });
  if (areas > 4) Object.assign(S, { gateFive: true, gateTop: true }); for (let i = 1; i <= areas; i++) { S['cleared' + i] = true; S['reach' + i] = 3; } Bank.elites = 9; Bank.runs = 8; Bank.wins = areas; Bank.embers = 640;
  for (const id in COACH) S['taught.' + id] = true;
  for (const k of ALL5) { const R = Levels.own(k); R.lv = LV; R.xp = 0; for (const s of ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit']) { const g = lvAvgGain(k, s, LV); if (g) R.gain[s] = g; } }
  applyArts();
}
function labRun(area, boons, gear, party) {
  const g = L => L.map((id, i) => ({ uid: 9000 + i, id, lv: 2, slot: GEAR[id].slot })), hero = g(gear);
  return { seed: 5, act: area * 3, result: 'won', boons: boons.filter(b => BOONS[boonId(b)]), gear: hero, hpMax: fighterWith('hero', hero).hp + 40, party: party.map(([k, L]) => { const G = g(L), h = fighterWith(k, G).hp; return { kind: k, hp: h, hpMax: h, gear: G, od: 0 }; }) };
}
const RUN1 = () => labRun(1, ['riposte', 'rattle', 'barbs', 'barbs', 'drumbeat', 'stoneGuard', 'primer'], ['heartbrand', 'mirrorMail', 'emberLocket'], [['mage', ['heartGrimoire']], ['duelist', ['heartsting']], ['archer', ['heartstring']]]);
// waits on the game's own clock (a slow page runs behind the real one)
const wall = async (s, most = 25000) => { const w = App.wall, t = Date.now(); while (App.wall - w < s && Date.now() - t < most) await sleep(30); };
const until = async (f, ms = 20000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await sleep(40); return !!f(); };
const SH = [], take = t => SH.push({ c: LAB.grab({ scale: 0.75, smooth: true }), text: t });
const LAB_AREA = { stone: 1, fire: 2, sky: 3, salt: 4, glass: 5, iron: 5, light: 5, last: 5 };
function labTour(id, lv) { const T = arT(id); labSave(lv || T.lv, 5); Bank.story.cleared6 = true; const R = ArenaReady[id].make(); return { T, R }; }
