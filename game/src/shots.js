// Moonwater Cove — staged screenshot states (?shot=cover|catch|log|shop).
// Each is a real game state rendered by the game's own code: a leaping
// rare fish on a hot line, the catch card with its bonuses, the field
// guide over a settled ledger, and the tackle shop's bait counter.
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
    { species: speciesById('ember-trout'), kg: 2.9, cm: 63, value: 231, zone: 1 },
    { species: speciesById('cobalt-damsel'), kg: 0.6, cm: 21, value: 41, zone: 0 },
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
  state.bait = 'shrimp';
  state.baitStock = { shrimp: 7, grub: 4, corn: 6 };
  state.streak = 4; state.bestStreak = 5;
  state.perfectHooks = 6; state.treasures = 1;
  state.newAchievements = [];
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
  } else if (shot === 'catch') {
    state.spot = 1; state.phase = 2; state.weather = 0;
    const fish = { species: speciesById('prism-seahorse'), kg: 0.3, cm: 17, value: 231, zone: 2,
      isNew: true, perfect: true, bonus: 63, treasure: '🦐 a drifting bait tin: +2 Shrimp' };
    recordCatch(state, fish);
    state.lastCatch = fish;
    state.mode = 'caught';
    state.floaters.push({ x: 486, y: 150, text: '+231 coins', age: 0.25, color: '#ffd94a' });
    spawnSparkles(state, 486, 250, '#ffc94a', 34);
    state.particles.forEach((p) => { p.age = p.life * 0.3; });
  } else if (shot === 'shop') {
    state.spot = 0; state.phase = 3; state.weather = 1;
    state.coins = 486;
    state.overlay = 'shop';
    state.mode = 'ready';
  } else if (shot === 'log') {
    state.spot = 2; state.phase = 3; state.weather = 1;
    // A fuller guide: fourteen of the eighteen species known.
    for (const extra of [
      { species: speciesById('tiger-mackerel'), kg: 1.9, cm: 48, value: 54, zone: 1 },
      { species: speciesById('moon-koi'), kg: 2.2, cm: 55, value: 81, zone: 0 },
      { species: speciesById('silver-sturgeon'), kg: 7.6, cm: 112, value: 244, zone: 1 },
      { species: speciesById('abyss-lanternfish'), kg: 1.5, cm: 44, value: 188, zone: 2 },
      { species: speciesById('dusk-minnow'), kg: 0.4, cm: 18, value: 22, zone: 0 },
      { species: speciesById('velvet-catfish'), kg: 4.6, cm: 88, value: 213, zone: 1 },
    ]) recordCatch(state, { ...extra, isNew: false });
    state.overlay = 'log';
    state.mode = 'ready';
  }
  state.status = `Screenshot state: ${shot}`;
}
