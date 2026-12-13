// Moonwater Cove — staged screenshot states (?shot=cover|bite|catch|log).
// Each is a real game state rendered by the game's own code: a leaping
// rare fish on a hot line, the bite moment, the catch card, and the
// field guide over a settled ledger.
import { VIEW } from './data.js';
import { speciesById, recordCatch } from './state.js';
import { spawnSplash, spawnSparkles } from './fishing.js';

function seedLedger(state) {
  const catches = [
    { species: speciesById('amber-perch'), kg: 0.7, cm: 24, value: 12, zone: 0 },
    { species: speciesById('mirror-carp'), kg: 2.6, cm: 52, value: 46, zone: 1 },
    { species: speciesById('reed-pike'), kg: 3.8, cm: 71, value: 98, zone: 2 },
    { species: speciesById('glass-eel'), kg: 1.1, cm: 58, value: 104, zone: 2 },
    { species: speciesById('rosefin-snapper'), kg: 1.0, cm: 33, value: 23, zone: 0 },
    { species: speciesById('lantern-puffer'), kg: 1.4, cm: 36, value: 82, zone: 1 },
  ];
  state.coins = 60;
  // Eight ordinary fish first (the deep spot is honestly unlocked at 14),
  // then the interesting ones, so the log's top rows show variety.
  for (let i = 0; i < 8; i++) {
    recordCatch(state, { species: speciesById(i % 2 ? 'amber-perch' : 'mirror-carp'),
      kg: 0.6 + i * 0.2, cm: 26 + i * 3, value: 14 + i * 4, zone: i % 3, isNew: false });
  }
  for (const c of catches) recordCatch(state, { ...c, isNew: false });
  state.gear = { rod: 2, line: 2, lure: 1, boots: 1 };
}

export function applyShot(state, shot) {
  state.shot = shot;
  state.t = 2.4;
  seedLedger(state);

  if (shot === 'cover') {
    // Moonlit Deep, an Aurora Leviathan leaping on a straining line.
    state.spot = 2; state.phase = 4; state.weather = 3;
    const species = speciesById('aurora-leviathan');
    state.hooked = { species, kg: 11.4, cm: 148, value: 1938, zone: 2, isNew: true };
    state.bobber = { x: 830, y: VIEW.waterY, landed: true, zone: 2, dip: 1 };
    state.reel = {
      distance: 34, maxDistance: 96, tension: 91, strain: 38,
      fishDir: 1, surge: 0.8, telegraph: 0, nextSurge: 2, lean: -1,
      clickT: 0, fishX: 618, fishY: VIEW.waterY - 12, leap: 0.3,
    };
    state.mode = 'reeling';
    state.message = 'An Aurora Leviathan! Ease off — lean A against the run!';
    state.messageT = 99;
    spawnSplash(state, 618, VIEW.waterY, 30, 220);
    spawnSparkles(state, 618, VIEW.waterY - 60, '#7af2c9', 26);
    state.particles.forEach((p) => { p.age = p.life * 0.35; });
  } else if (shot === 'bite') {
    state.spot = 0; state.phase = 0; state.weather = 2;
    state.bobber = { x: 612, y: VIEW.waterY, landed: true, zone: 1, dip: 1 };
    state.shadow = { species: speciesById('mirror-carp'), x: 548, y: VIEW.waterY + 62, wag: 2.2 };
    state.mode = 'bite';
    state.biteWindow = 0.8;
    spawnSplash(state, 612, VIEW.waterY, 20, 160);
    state.particles.forEach((p) => { p.age = p.life * 0.3; });
  } else if (shot === 'catch') {
    state.spot = 1; state.phase = 2; state.weather = 0;
    const fish = { species: speciesById('prism-seahorse'), kg: 0.3, cm: 17, value: 168, zone: 2, isNew: true };
    recordCatch(state, fish);
    state.lastCatch = fish;
    state.mode = 'caught';
    state.floaters.push({ x: 486, y: 150, text: '+168 coins', age: 0.25, color: '#ffd94a' });
    spawnSparkles(state, 486, 250, '#ffc94a', 34);
    state.particles.forEach((p) => { p.age = p.life * 0.3; });
  } else if (shot === 'log') {
    state.spot = 2; state.phase = 3; state.weather = 1;
    // A fuller guide for the settlement shot: ten species known.
    for (const extra of [
      { species: speciesById('tiger-mackerel'), kg: 1.9, cm: 48, value: 54, zone: 1 },
      { species: speciesById('moon-koi'), kg: 2.2, cm: 55, value: 81, zone: 0 },
      { species: speciesById('silver-sturgeon'), kg: 7.6, cm: 112, value: 244, zone: 1 },
      { species: speciesById('abyss-lanternfish'), kg: 1.5, cm: 44, value: 188, zone: 2 },
    ]) recordCatch(state, { ...extra, isNew: false });
    state.overlay = 'log';
    state.mode = 'ready';
  }
  state.status = `Screenshot state: ${shot}`;
}
