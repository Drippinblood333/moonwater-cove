// Moonwater Cove — the fishing itself: charging a cast, reading nibbles
// from a real bite, and the tension fight that lands (or loses) the fish.
import { SPECIES, SPOTS, PHASES, WEATHERS, BAITS, VIEW, ZONE_X, ZONE_NAMES } from './data.js';
import { recordCatch, advanceClock, checkAchievements } from './state.js';
import { sfx } from './audio.js';

export const ROD_TIP = { x: 196, y: 252 };

export function say(state, text) {
  state.message = text;
  state.messageT = 3.2;
  state.status = text;
}

export function spawnSplash(state, x, y, n = 16, spread = 130) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y, vx: (state.rng() - 0.5) * spread, vy: -60 - state.rng() * 150,
      life: 0.55 + state.rng() * 0.4, age: 0, size: 1.6 + state.rng() * 2.6,
      color: 'rgba(225,246,255,0.9)', grav: 520,
    });
  }
  state.ripples.push({ x, y: VIEW.waterY + 4, r: 6, age: 0 });
}

export function spawnSparkles(state, x, y, color, n = 22) {
  for (let i = 0; i < n; i++) {
    const a = state.rng() * Math.PI * 2;
    const sp = 30 + state.rng() * 120;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.7 + state.rng() * 0.6, age: 0, size: 1.8 + state.rng() * 2.6,
      color, grav: 120,
    });
  }
}

export function zoneForX(x) {
  let best = 0, bestD = Infinity;
  ZONE_X.forEach((zx, i) => { const d = Math.abs(x - zx); if (d < bestD) { bestD = d; best = i; } });
  return best;
}

export const baitOf = (state) => BAITS.find((b) => b.id === state.bait) ?? BAITS[0];

// Weighted species roll: spot pool, landing depth, hour, weather, lure, bait.
export function rollSpecies(state, zone) {
  const phase = PHASES[state.phase];
  const weather = WEATHERS[state.weather];
  const bait = baitOf(state);
  const pool = SPECIES.filter((s) => s.spot === state.spot);
  const weights = pool.map((s) => {
    let w = [100, 55, 26, 9, 3.2][s.rarity];
    if (s.zone === zone) w *= 3.4;
    else if (Math.abs(s.zone - zone) === 1) w *= 0.55;
    else w *= 0.12;
    if (s.rarity >= 2) w *= phase.rare * weather.rare * (1 + state.gear.lure * 0.18) * bait.rareMul;
    if (bait.id === 'grub' && s.rarity >= 3 && (zone === 2 || state.phase === 4)) w *= 2.6;
    if (bait.id === 'corn' && s.rarity <= 1) w *= 1.9;
    return w;
  });
  let roll = state.rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[0];
}

export function rollFish(state, zone) {
  const species = rollSpecies(state, zone);
  const skew = Math.pow(state.rng(), 1.35); // most fish modest, few huge
  const kg = Math.round((species.kg[0] + skew * (species.kg[1] - species.kg[0])) * 10) / 10;
  const cm = Math.round(14 + Math.pow(kg, 0.42) * 26 + state.rng() * 4);
  const value = Math.max(3, Math.round(kg * species.value * (0.9 + state.rng() * 0.35) * baitOf(state).valueMul));
  return { species, kg, cm, value, zone, isNew: false, perfect: false, bonus: 0, treasure: null };
}

export function startCharge(state) {
  if (state.mode !== 'ready' || state.overlay) return;
  state.mode = 'charging';
  state.power = 0;
  state.powerDir = 1;
}

export function releaseCast(state) {
  if (state.mode !== 'charging') return;
  // One piece of bait per cast; an empty pouch falls back to worms.
  if (state.bait !== 'worm') {
    if ((state.baitStock[state.bait] ?? 0) > 0) state.baitStock[state.bait]--;
    else { state.bait = 'worm'; say(state, 'Out of that bait — back to honest worms. Restock in the shop (B).'); }
  }
  const targetX = 250 + state.power * 690; // power decides the landing depth
  const flight = 0.85;
  state.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (targetX - ROD_TIP.x) / flight,
    vy: (VIEW.waterY - ROD_TIP.y) / flight - 0.5 * 620 * flight,
    landed: false, zone: zoneForX(targetX), dip: 0, targetX,
  };
  state.mode = 'casting';
  sfx.cast();
  advanceClock(state);
}

function scheduleBite(state) {
  const phase = PHASES[state.phase];
  const weather = WEATHERS[state.weather];
  const rate = phase.bite * weather.bite * (1 + state.gear.lure * 0.07) * baitOf(state).biteMul;
  state.biteTimer = (2.2 + state.rng() * 4.6) / rate;
  state.nibbleTimer = 0.9 + state.rng() * 1.4;
  const sp = rollSpecies(state, state.bobber.zone);
  state.shadow = {
    species: sp,
    x: state.bobber.x + (state.rng() < 0.5 ? -260 : 240),
    y: VIEW.waterY + 90 + state.rng() * 120,
    wag: state.rng() * 6,
  };
}

export function hookFish(state) {
  const fish = rollFish(state, state.bobber.zone);
  // A strike inside the first blink of the bite is a perfect hook:
  // worth +25% on the fish and counted toward quests and the harbour wall.
  fish.perfect = state.t - (state.biteStartT ?? -9) <= 0.3;
  if (fish.perfect) {
    state.perfectHooks++;
    spawnSparkles(state, state.bobber.x, VIEW.waterY - 30, '#ffe98a', 26);
    state.floaters.push({ x: state.bobber.x, y: VIEW.waterY - 84, text: '⚡ PERFECT HOOK +25%', age: 0, color: '#ffe98a' });
  }
  state.hooked = fish;
  const fight = fish.species.fight;
  state.reel = {
    distance: 44 + fight * 7 + fish.kg * 1.7,
    maxDistance: 44 + fight * 7 + fish.kg * 1.7,
    tension: 34, strain: 0,
    fishDir: state.rng() < 0.5 ? -1 : 1,
    surge: 0, telegraph: 0, nextSurge: 1.6 + state.rng() * 1.8,
    lean: 0, clickT: 0, fishX: state.bobber.x, fishY: VIEW.waterY + 70,
    leap: 0,
  };
  state.mode = 'reeling';
  sfx.hook(); sfx.splash(true);
  spawnSplash(state, state.bobber.x, VIEW.waterY, 26, 190);
  say(state, `Hooked! Something ${fight >= 4 ? 'enormous' : fight >= 3 ? 'strong' : 'lively'} is on the line.`);
}

function landFish(state) {
  const fish = state.hooked;
  // Landing streak: every fish in a row adds +10% (cap +50%); a lost fish
  // breaks it. Perfect hooks add their own +25% on top.
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const streakBonus = Math.min(0.5, Math.max(0, state.streak - 1) * 0.1);
  fish.bonus = Math.round(fish.value * (streakBonus + (fish.perfect ? 0.25 : 0)));
  fish.value += fish.bonus;
  // Now and then the hook brings up the tide's lost property instead.
  if (state.rng() < 0.07) {
    state.treasures++;
    if (state.rng() < 0.5) {
      const coins = 40 + Math.round(state.rng() * 120);
      fish.treasure = `🪙 a barnacled purse: +${coins} coins`;
      state.coins += coins;
    } else {
      const bait = BAITS[1 + Math.floor(state.rng() * 3)];
      state.baitStock[bait.id] = (state.baitStock[bait.id] ?? 0) + 2;
      fish.treasure = `${bait.icon} a drifting bait tin: +2 ${bait.name}`;
    }
  }
  const payouts = recordCatch(state, fish);
  checkAchievements(state);
  state.lastCatch = fish;
  state.mode = 'caught';
  sfx.catchFish(fish.species.rarity >= 2);
  sfx.coin();
  spawnSplash(state, 330, VIEW.waterY, 34, 230);
  spawnSparkles(state, 430, 300, fish.species.rarity >= 3 ? '#ffc94a' : '#bfeaff', 30);
  state.floaters.push({ x: 430, y: 210, text: `+${fish.value} coins`, age: 0, color: '#ffd94a' });
  for (const q of payouts) {
    sfx.quest();
    state.floaters.push({ x: 430, y: 176, text: `Quest done +${q.reward}`, age: -0.4, color: '#7ad68a' });
  }
  if (state.streak >= 2) {
    state.floaters.push({ x: 430, y: 142, text: `🔥 streak ×${state.streak}`, age: -0.2, color: '#ff9a5a' });
  }
  for (const ach of state.newAchievements.splice(0)) {
    sfx.quest();
    state.floaters.push({ x: 486, y: 108, text: `${ach.icon} ${ach.name} +${ach.reward}`, age: -0.7, color: '#c48af2' });
  }
  say(state, `Caught a ${fish.species.name}, ${fish.kg.toFixed(1)} kg — sold for ${fish.value} coins.`);
}

function loseFish(state, snapped) {
  state.streak = 0;
  state.mode = 'escaped';
  state.escapeT = 1.6;
  if (snapped) { sfx.snap(); say(state, 'The line snapped! Ease off when the bar runs red.'); }
  else { sfx.escape(); say(state, 'It shook the hook and is gone.'); }
  spawnSplash(state, state.reel?.fishX ?? 600, VIEW.waterY, 20, 170);
}

export function pressAction(state) {
  // The one big button: Space / click, meaning depends on the moment.
  if (state.overlay) return;
  if (state.mode === 'ready') startCharge(state);
  else if (state.mode === 'bite') hookFish(state);
  else if (state.mode === 'waiting') {
    // Struck at a nibble: the fish spooks, the wait restarts longer.
    sfx.nibble();
    say(state, 'Too soon — that was only a nibble. Wait for the plunge and the !');
    state.biteTimer += 2.4;
    if (state.shadow) state.shadow.x += state.shadow.x < state.bobber.x ? -120 : 120;
  } else if (state.mode === 'caught') {
    state.mode = 'ready'; state.hooked = null; state.bobber = null; state.reel = null;
    say(state, 'Cast again — aim with mouse or A/D, hold Space for power.');
  }
}

export function releaseAction(state) {
  if (state.mode === 'charging') releaseCast(state);
}

// input: {holding, lean} — holding = Space/mouse held this frame.
export function updateFishing(state, dt, input) {
  const b = state.bobber;
  if (state.mode === 'charging') {
    state.power += state.powerDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.mode === 'casting' && b) {
    b.vy += 620 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y >= VIEW.waterY && b.vy > 0) {
      b.y = VIEW.waterY; b.landed = true;
      state.mode = 'waiting';
      sfx.splash(false);
      spawnSplash(state, b.x, VIEW.waterY, 14, 110);
      say(state, `Bobber down in ${ZONE_NAMES[b.zone]}. Watch it — nibbles lie, the plunge doesn't.`);
      scheduleBite(state);
    }
  } else if (state.mode === 'waiting' && b) {
    state.biteTimer -= dt;
    state.nibbleTimer -= dt;
    b.dip = Math.max(0, b.dip - dt * 3);
    if (state.nibbleTimer <= 0 && state.biteTimer > 0.7) {
      state.nibbleTimer = 1.1 + state.rng() * 1.8;
      b.dip = 0.45;
      sfx.nibble();
      state.ripples.push({ x: b.x, y: VIEW.waterY + 4, r: 4, age: 0 });
    }
    if (state.shadow) {
      const s = state.shadow;
      s.wag += dt * 7;
      s.x += Math.sign(b.x - s.x) * Math.min(Math.abs(b.x - s.x), dt * 46);
      s.y += ((VIEW.waterY + 56) - s.y) * dt * 0.7;
    }
    if (state.biteTimer <= 0) {
      state.mode = 'bite';
      state.biteStartT = state.t;
      state.biteWindow = 0.95 + state.gear.lure * 0.06;
      b.dip = 1;
      sfx.bite();
      spawnSplash(state, b.x, VIEW.waterY, 18, 150);
      say(state, 'BITE! Press Space or click — now!');
    }
  } else if (state.mode === 'bite' && b) {
    state.biteWindow -= dt;
    b.dip = 1;
    if (state.biteWindow <= 0) {
      state.mode = 'waiting';
      say(state, 'It spat the hook. The shadow circles back…');
      scheduleBite(state);
      state.biteTimer += 1.2;
    }
  } else if (state.mode === 'reeling' && state.reel) {
    updateReel(state, dt, input);
  } else if (state.mode === 'escaped') {
    state.escapeT -= dt;
    if (state.escapeT <= 0) {
      state.mode = 'ready'; state.hooked = null; state.bobber = null; state.reel = null;
    }
  }
}

function updateReel(state, dt, input) {
  const r = state.reel;
  const fish = state.hooked;
  const fight = fish.species.fight;
  r.lean = input.lean;

  // Surge cycle: a telegraphed warning, then the fish runs.
  if (r.telegraph > 0) {
    r.telegraph -= dt;
    if (r.telegraph <= 0) { r.surge = 0.9 + fight * 0.16; sfx.splash(false); }
  } else if (r.surge > 0) {
    r.surge -= dt;
    if (r.surge <= 0) {
      r.nextSurge = Math.max(1.1, 2.9 - fight * 0.32) + state.rng() * 1.3;
      if (state.rng() < 0.55) r.fishDir *= -1;
    }
  } else {
    r.nextSurge -= dt;
    if (r.nextSurge <= 0) {
      r.telegraph = 0.65;
      say(state, r.fishDir < 0 ? 'It is about to run LEFT — lean D against it, ease the reel!' : 'It is about to run RIGHT — lean A against it, ease the reel!');
    }
  }
  const surging = r.surge > 0;
  const leanAgainst = -input.lean === r.fishDir && input.lean !== 0;
  const leanWith = input.lean === r.fishDir;

  // Tension: holding reels in but loads the line; surges load it brutally.
  let tensionDelta = -46; // easing off always relaxes the line
  if (input.holding) {
    tensionDelta = 19 + fight * 5 + (surging ? 46 + fight * 8 : 0);
    if (leanAgainst) tensionDelta -= 16 + state.gear.boots * 5;
    if (leanWith) tensionDelta += 14;
  } else if (surging) {
    tensionDelta = 12 + fight * 3 - (leanAgainst ? 18 : 0);
  }
  r.tension = Math.max(4, Math.min(112, r.tension + tensionDelta * dt));

  // Distance: reel in while holding (slower in the red), fish takes line
  // back during a surge you fail to lean against.
  if (input.holding) {
    const eff = r.tension > 88 ? 0.35 : r.tension > 70 ? 0.7 : 1;
    r.distance -= dt * (12.5 + state.gear.rod * 1.7) * eff * (leanAgainst ? 1.18 : 1);
  } else {
    r.distance += dt * (surging ? 3.4 + fight * 0.8 : 0.7);
  }
  if (surging && !leanAgainst) r.distance += dt * 2.2;
  r.distance = Math.min(r.maxDistance * 1.12, r.distance);

  // Strain: time spent in the red breaks the line.
  const strainLimit = 100 * (1 + state.gear.line * 0.22);
  if (r.tension > 86) {
    r.strain += dt * (r.tension - 86) * 1.55;
    r.clickT -= dt;
    if (r.clickT <= 0) { r.clickT = 0.14; sfx.reelClick(Math.min(1, r.strain / strainLimit)); }
    if (state.rng() < dt * 2) sfx.creak();
  } else {
    r.strain = Math.max(0, r.strain - dt * 9);
  }

  // Where the fish shows: closer = nearer the dock and the surface.
  const frac = Math.max(0, Math.min(1, r.distance / r.maxDistance));
  const targetX = 300 + frac * (state.bobber.x - 300) + r.fishDir * (surging ? 46 : 12) * Math.sin(state.t * 2.1);
  r.fishX += (targetX - r.fishX) * Math.min(1, dt * 3.2);
  r.leap = Math.max(0, r.leap - dt);
  if (surging && r.leap <= 0 && state.rng() < dt * 1.4) {
    r.leap = 0.55;
    spawnSplash(state, r.fishX, VIEW.waterY, 16, 160);
  }
  const leapH = r.leap > 0 ? Math.sin((0.55 - r.leap) / 0.55 * Math.PI) * 74 : 0;
  r.fishY = VIEW.waterY + 26 + frac * 66 - leapH;

  if (r.strain >= strainLimit) { loseFish(state, true); return; }
  if (r.distance <= 0) landFish(state);
}

export function cycleBait(state) {
  const i = BAITS.findIndex((b) => b.id === state.bait);
  const next = BAITS[(i + 1) % BAITS.length];
  state.bait = next.id;
  sfx.ui();
  const stock = next.id === 'worm' ? 'endless' : `${state.baitStock[next.id] ?? 0} left`;
  say(state, `Bait: ${next.icon} ${next.name} (${stock}). ${next.blurb}`);
}

export function switchSpot(state, index) {
  if (state.mode !== 'ready' && state.mode !== 'caught') {
    say(state, 'Land or lose this one before moving spots.');
    return;
  }
  const spot = SPOTS[index];
  if (state.totalCatches < spot.unlockCatches) {
    sfx.denied();
    say(state, `${spot.name} opens after ${spot.unlockCatches} total catches (you have ${state.totalCatches}).`);
    return;
  }
  state.spot = index;
  state.mode = 'ready'; state.bobber = null; state.hooked = null; state.reel = null;
  sfx.ui();
  say(state, `${spot.name}. ${spot.blurb}`);
}
