// Moonwater Cove — game state: the angler's day, purse, collection,
// quests and gear, plus the seeded random source every roll draws from.
import { SPECIES, QUEST_TEMPLATES, WEATHERS, ACHIEVEMENTS } from './data.js';

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createState(seed = 7) {
  const rng = makeRng(seed);
  const state = {
    rng, seed, t: 0, shot: null,
    mode: 'ready',          // ready|charging|casting|waiting|bite|reeling|caught|escaped
    overlay: null,          // null|log|shop|help|settlement|pause
    spot: 0, phase: 0, weather: 0, day: 1, castsToday: 0,
    aimX: 580, power: 0, powerDir: 1,
    bobber: null,           // {x,y,vx,vy,landed,zone,dip}
    biteTimer: 0, nibbleTimer: 0, biteWindow: 0, shadow: null,
    hooked: null,           // {species,kg,cm,value,isNew}
    reel: null,             // {distance,tension,strain,fishDir,surge,telegraph,lean}
    lastCatch: null, message: '', messageT: 0,
    coins: 60, totalCatches: 0, totalKg: 0, totalEarned: 0,
    dayCatches: 0, dayKg: 0, dayEarned: 0, dayBest: null, dayZones: new Set(),
    log: [],                // recent catches, newest first
    collection: {},         // speciesId -> {count,bestKg}
    gear: { rod: 0, line: 0, lure: 0, boots: 0 },
    bait: 'worm', baitStock: { shrimp: 3, grub: 2, corn: 3 },
    streak: 0, bestStreak: 0, perfectHooks: 0, treasures: 0,
    heaviestKg: 0, legendaries: 0, achievements: {}, newAchievements: [],
    quests: [], particles: [], ripples: [], floaters: [],
    muted: false, buttons: [], status: '',
  };
  rollQuests(state);
  return state;
}

export function rollQuests(state) {
  const pool = [...QUEST_TEMPLATES];
  state.quests = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const tpl = pool.splice(Math.floor(state.rng() * pool.length), 1)[0];
    const amount = tpl.amounts[Math.floor(state.rng() * tpl.amounts.length)];
    state.quests.push({
      kind: tpl.kind, amount, progress: 0, done: false,
      text: tpl.text(amount), reward: tpl.reward(amount),
    });
  }
}

export function questProgress(state, quest) {
  if (quest.kind === 'zones') return state.dayZones.size;
  return quest.progress;
}

// Unlock any achievements the state now satisfies; pays their coins and
// queues them for the floater banner. Returns the newly unlocked list.
export function checkAchievements(state) {
  const fresh = [];
  for (const ach of ACHIEVEMENTS) {
    if (!state.achievements[ach.id] && ach.check(state)) {
      state.achievements[ach.id] = true;
      state.coins += ach.reward;
      fresh.push(ach);
    }
  }
  if (fresh.length) state.newAchievements.push(...fresh);
  return fresh;
}

// Record a landed fish: purse, collection, quests. Returns quest payouts.
export function recordCatch(state, fish) {
  const prev = state.collection[fish.species.id];
  fish.isNew = !prev;
  state.collection[fish.species.id] = {
    count: (prev?.count ?? 0) + 1,
    bestKg: Math.max(prev?.bestKg ?? 0, fish.kg),
  };
  state.coins += fish.value;
  state.totalCatches++; state.totalKg += fish.kg; state.totalEarned += fish.value;
  state.dayCatches++; state.dayKg += fish.kg; state.dayEarned += fish.value;
  state.dayZones.add(fish.zone);
  state.heaviestKg = Math.max(state.heaviestKg, fish.kg);
  if (fish.species.rarity >= 4) state.legendaries++;
  if (!state.dayBest || fish.kg > state.dayBest.kg) state.dayBest = fish;
  state.log.unshift({ ...fish, day: state.day });
  if (state.log.length > 30) state.log.length = 30;

  const payouts = [];
  for (const q of state.quests) {
    if (q.done) continue;
    if (q.kind === 'catches') q.progress++;
    if (q.kind === 'weight') q.progress = Math.round((q.progress + fish.kg) * 10) / 10;
    if (q.kind === 'rare' && fish.species.rarity >= 2) q.progress++;
    if (q.kind === 'coins') q.progress += fish.value;
    if (q.kind === 'perfect' && fish.perfect) q.progress++;
    if (q.kind === 'streak') q.progress = Math.max(q.progress, state.streak);
    if (questProgress(state, q) >= q.amount) {
      q.done = true;
      state.coins += q.reward;
      payouts.push(q);
    }
  }
  checkAchievements(state);
  return payouts;
}

export function advanceClock(state) {
  state.castsToday++;
  if (state.castsToday % 3 === 0) state.phase = (state.phase + 1) % 5;
  if (state.castsToday % 7 === 0) {
    state.weather = Math.floor(state.rng() * WEATHERS.length);
  }
}

export function startNextDay(state) {
  state.day++;
  state.castsToday = 0;
  state.phase = 0;
  state.weather = Math.floor(state.rng() * WEATHERS.length);
  state.dayCatches = 0; state.dayKg = 0; state.dayEarned = 0;
  state.dayBest = null; state.dayZones = new Set();
  rollQuests(state);
}

export function dayGrade(state) {
  const score = state.dayEarned + state.dayCatches * 15 + state.dayKg * 4;
  if (score >= 700) return 'S — a day for the harbour wall';
  if (score >= 420) return 'A — the creel groans happily';
  if (score >= 220) return 'B — a respectable tide';
  if (score >= 90) return 'C — enough for supper';
  return 'D — the fish kept their secrets';
}

export const speciesById = (id) => SPECIES.find((s) => s.id === id);
export const discoveredCount = (state) => Object.keys(state.collection).length;
