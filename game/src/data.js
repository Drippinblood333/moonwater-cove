// Moonwater Cove — the cove itself: three fishing spots, the eighteen fish
// that live in them, the day's weather and hours, gear, bait and quests.
// Everything here is original data; the art in fish-art.js paints it.

export const VIEW = { w: 1280, h: 720, sceneW: 972, waterY: 392, dockX: 118 };

export const SPOTS = [
  {
    id: 'reed-lake', name: 'Reed Lake', short: '1 · Reed Lake', unlockCatches: 0,
    blurb: 'Still dawn water. Perch rise near the reeds, pike wait deep.',
    sky: ['#2b4a7a', '#e88a5a', '#ffd9a0'], hill: '#2e4a5e', hill2: '#1d3547',
    water: ['#2e7d8c', '#14505f', '#0a2e3d'], sun: '#ffd9a0', reed: '#3f7a4e',
  },
  {
    id: 'coral-shallows', name: 'Coral Shallows', short: '2 · Coral Shallows', unlockCatches: 5,
    blurb: 'Warm noon shallows over coral. Fast, bright, easily spooked.',
    sky: ['#3a9bd6', '#8fd4e8', '#e8f7ee'], hill: '#4a8a7a', hill2: '#2e6a5e',
    water: ['#3ec6c0', '#1a8a9c', '#0d5a73'], sun: '#fff3c4', reed: '#e87a8a',
  },
  {
    id: 'moonlit-deep', name: 'Moonlit Deep', short: '3 · Moonlit Deep', unlockCatches: 14,
    blurb: 'Cold black water under the moon. Slow bites, enormous fish.',
    sky: ['#0a1230', '#1d2a5e', '#4a5a9c'], hill: '#16223f', hill2: '#0d1628',
    water: ['#1d4a73', '#102f52', '#071a30'], sun: '#f2ecd8', reed: '#2a5a6e',
  },
];

// zone: 0 shallow (near), 1 mid, 2 deep (far). fight 1..5, rarity 0..4.
export const SPECIES = [
  { id: 'amber-perch', name: 'Amber Perch', spot: 0, zone: 0, rarity: 0, kg: [0.2, 0.9], value: 14, fight: 1,
    colors: ['#e8a13a', '#ffe3ae', '#c96a2e', '#8a4a1d'], pattern: 'stripes', shape: 'perch',
    note: 'Hangs under the reed shadows at first light.' },
  { id: 'mirror-carp', name: 'Mirror Carp', spot: 0, zone: 1, rarity: 1, kg: [0.8, 3.4], value: 16, fight: 2,
    colors: ['#c9a24a', '#f2e3ae', '#a87a2e', '#7a5a1d'], pattern: 'scales', shape: 'carp',
    note: 'Big mirror scales, bigger opinions about bait.' },
  { id: 'reed-pike', name: 'Reed Pike', spot: 0, zone: 2, rarity: 2, kg: [1.2, 5.2], value: 24, fight: 3,
    colors: ['#5a8a4a', '#d8e8b0', '#3a6a3a', '#e8f2c8'], pattern: 'spots', shape: 'pike',
    note: 'A green arrow. It hits the lure, not the bait.' },
  { id: 'glass-eel', name: 'Glass Eel', spot: 0, zone: 2, rarity: 3, kg: [0.4, 1.6], value: 90, fight: 3,
    colors: ['#bfe8e0', '#ffffff', '#7ac9bd', '#4a9a8c'], pattern: 'glow', shape: 'eel',
    note: 'Transparent until the light catches it. Then it shines.' },
  { id: 'rosefin-snapper', name: 'Rosefin Snapper', spot: 1, zone: 0, rarity: 0, kg: [0.3, 1.4], value: 20, fight: 2,
    colors: ['#e86a7a', '#ffd9de', '#c94a5e', '#8a2e3d'], pattern: 'stripes', shape: 'perch',
    note: 'Rose fins, coral address, no patience at all.' },
  { id: 'tiger-mackerel', name: 'Tiger Mackerel', spot: 1, zone: 1, rarity: 1, kg: [0.6, 2.6], value: 26, fight: 3,
    colors: ['#3a7ab8', '#e8f2f8', '#1d4a7a', '#0d2a47'], pattern: 'stripes', shape: 'pike',
    note: 'All engine. Surges early and often — watch the line.' },
  { id: 'lantern-puffer', name: 'Lantern Puffer', spot: 1, zone: 1, rarity: 2, kg: [0.5, 1.8], value: 55, fight: 2,
    colors: ['#f2c94a', '#fff0c0', '#e09a2e', '#8a5a1d'], pattern: 'spots', shape: 'puffer',
    note: 'Inflates like a paper lantern when it is losing.' },
  { id: 'prism-seahorse', name: 'Prism Seahorse', spot: 1, zone: 2, rarity: 4, kg: [0.1, 0.4], value: 420, fight: 1,
    colors: ['#b48ae8', '#ffe8f8', '#7a4ac9', '#4ad6c9'], pattern: 'glow', shape: 'seahorse',
    note: 'Splits noon light into colours. Collectors weep.' },
  { id: 'moon-koi', name: 'Moon Koi', spot: 2, zone: 0, rarity: 1, kg: [0.7, 2.8], value: 34, fight: 2,
    colors: ['#f2ecd8', '#ffffff', '#d8b45a', '#c94a3a'], pattern: 'patches', shape: 'carp',
    note: 'White as the moon it surfaces for, one red seal-mark.' },
  { id: 'silver-sturgeon', name: 'Silver Sturgeon', spot: 2, zone: 1, rarity: 2, kg: [2.5, 9.5], value: 30, fight: 4,
    colors: ['#9ab4c4', '#e8f2f8', '#5e7a8c', '#33475a'], pattern: 'scales', shape: 'sturgeon',
    note: 'Armoured, ancient, and it knows exactly how heavy it is.' },
  { id: 'abyss-lanternfish', name: 'Abyss Lanternfish', spot: 2, zone: 2, rarity: 3, kg: [0.6, 2.2], value: 120, fight: 3,
    colors: ['#2a3a6e', '#7a9ad6', '#16224a', '#ffe98a'], pattern: 'glow', shape: 'perch',
    note: 'Carries its own light into water that has none.' },
  { id: 'aurora-leviathan', name: 'Aurora Leviathan', spot: 2, zone: 2, rarity: 4, kg: [6, 16], value: 160, fight: 5,
    colors: ['#2e8a7a', '#c8f8e0', '#1d5a6e', '#b48ae8'], pattern: 'glow', shape: 'leviathan',
    note: 'Green fire along its back. The cove\'s oldest rumour, true.' },
  { id: 'dusk-minnow', name: 'Dusk Minnow', spot: 0, zone: 0, rarity: 1, kg: [0.1, 0.5], value: 46, fight: 1,
    colors: ['#8a6ad6', '#e8dcff', '#5a3aa8', '#ffb45a'], pattern: 'stripes', shape: 'perch',
    note: 'Only surfaces in the last orange minute of the day.' },
  { id: 'ember-trout', name: 'Ember Trout', spot: 0, zone: 1, rarity: 3, kg: [0.9, 3.8], value: 74, fight: 4,
    colors: ['#d65a2e', '#ffd9ae', '#8a2e1d', '#ffc94a'], pattern: 'spots', shape: 'pike',
    note: 'Coal-orange flanks. Fights like it is still on fire.' },
  { id: 'cobalt-damsel', name: 'Cobalt Damsel', spot: 1, zone: 0, rarity: 1, kg: [0.2, 0.8], value: 58, fight: 2,
    colors: ['#2e6ae8', '#cfe4ff', '#1d3a8a', '#4ad6ff'], pattern: 'stripes', shape: 'perch',
    note: 'A living sapphire that guards one particular coral head.' },
  { id: 'sunspike-marlin', name: 'Sunspike Marlin', spot: 1, zone: 2, rarity: 3, kg: [3.5, 11], value: 88, fight: 5,
    colors: ['#e8b13a', '#fff3d0', '#b87a1d', '#2e7ab8'], pattern: 'stripes', shape: 'sturgeon',
    note: 'A spear of noon sunlight. Hold on with both hands.' },
  { id: 'velvet-catfish', name: 'Velvet Catfish', spot: 2, zone: 1, rarity: 2, kg: [1.8, 7.2], value: 44, fight: 4,
    colors: ['#4a3a6e', '#b8a8e8', '#2a1d47', '#e8dcff'], pattern: 'patches', shape: 'eel',
    note: 'Whiskers like rigging, patience like a stone.' },
  { id: 'starfall-ray', name: 'Starfall Ray', spot: 2, zone: 2, rarity: 4, kg: [4, 13], value: 210, fight: 5,
    colors: ['#1d2a6e', '#a8c8ff', '#0d1638', '#ffe98a'], pattern: 'glow', shape: 'leviathan',
    note: 'A piece of night sky that fell in and learned to swim.' },
];

// Bait: one piece is spent per cast (worms are endless). Each bait bends
// the odds a different way; buy packs in the shop, swap with Q or a click.
export const BAITS = [
  { id: 'worm', name: 'Worm', icon: '🪱', cost: 0, pack: 0, rareMul: 1, biteMul: 1, valueMul: 1,
    blurb: 'Honest, endless, unremarkable.' },
  { id: 'shrimp', name: 'Shrimp', icon: '🦐', cost: 45, pack: 5, rareMul: 1.8, biteMul: 1.25, valueMul: 1,
    blurb: 'Rare fish notice. Bites come quicker.' },
  { id: 'grub', name: 'Glow Grub', icon: '✨', cost: 70, pack: 5, rareMul: 1.3, biteMul: 0.95, valueMul: 1,
    blurb: 'Epic-and-better fish hunt the glow, deep or dark.' },
  { id: 'corn', name: 'Golden Corn', icon: '🌽', cost: 35, pack: 5, rareMul: 0.8, biteMul: 1.1, valueMul: 1.35,
    blurb: 'Common fish queue up — and fetch 35% more.' },
];

// Harbour-wall achievements: one-time coin rewards, checked on every catch.
export const ACHIEVEMENTS = [
  { id: 'first', icon: '🎣', name: 'First Cast', text: 'Land your first fish', reward: 25,
    check: (s) => s.totalCatches >= 1 },
  { id: 'ten', icon: '🧺', name: 'Full Creel', text: 'Land 10 fish in total', reward: 60,
    check: (s) => s.totalCatches >= 10 },
  { id: 'fifty', icon: '⚓', name: 'Harbour Regular', text: 'Land 50 fish in total', reward: 200,
    check: (s) => s.totalCatches >= 50 },
  { id: 'heavy', icon: '⚖', name: 'Heavyweight', text: 'Land a fish of 5 kg or more', reward: 90,
    check: (s) => s.heaviestKg >= 5 },
  { id: 'legend', icon: '👑', name: 'Legend Landed', text: 'Land a Legendary fish', reward: 250,
    check: (s) => s.legendaries >= 1 },
  { id: 'perfect5', icon: '⚡', name: 'Quick Hands', text: 'Hook 5 fish with a perfect strike', reward: 120,
    check: (s) => s.perfectHooks >= 5 },
  { id: 'streak5', icon: '🔥', name: 'On Fire', text: 'Reach a 5-fish landing streak', reward: 120,
    check: (s) => s.bestStreak >= 5 },
  { id: 'treasure', icon: '🪙', name: 'Tide Treasure', text: 'Haul up something that is not a fish', reward: 80,
    check: (s) => s.treasures >= 1 },
  { id: 'guide', icon: '📖', name: 'The Whole Cove', text: 'Discover all 18 species', reward: 500,
    check: (s) => Object.keys(s.collection).length >= 18 },
];

export const RARITY = [
  { name: 'Common', color: '#b8c9d4', stars: '★' },
  { name: 'Uncommon', color: '#7ad68a', stars: '★★' },
  { name: 'Rare', color: '#5ab8e8', stars: '★★★' },
  { name: 'Epic', color: '#c48af2', stars: '★★★★' },
  { name: 'Legendary', color: '#ffc94a', stars: '★★★★★' },
];

export const PHASES = [
  { name: 'Dawn', bite: 1.25, rare: 1.1, tint: 'rgba(255,150,90,0.10)' },
  { name: 'Morning', bite: 1.0, rare: 1.0, tint: 'rgba(255,255,255,0)' },
  { name: 'Noon', bite: 0.8, rare: 0.9, tint: 'rgba(255,250,220,0.06)' },
  { name: 'Dusk', bite: 1.3, rare: 1.25, tint: 'rgba(240,110,80,0.14)' },
  { name: 'Night', bite: 0.9, rare: 1.5, tint: 'rgba(10,16,60,0.22)' },
];

export const WEATHERS = [
  { name: 'Clear', icon: '☀', bite: 1.0, rare: 1.0 },
  { name: 'Breeze', icon: '≋', bite: 1.15, rare: 1.0 },
  { name: 'Rain', icon: '☂', bite: 1.35, rare: 1.2 },
  { name: 'Mist', icon: '☁', bite: 0.9, rare: 1.45 },
];

export const GEAR = [
  { id: 'rod', name: 'Rod', icon: '⌒', max: 5, base: 60,
    blurb: 'Reel faster, hold big fish sooner.',
    effect: (lv) => `reel speed +${lv * 14}%` },
  { id: 'line', name: 'Line', icon: '∿', max: 5, base: 55,
    blurb: 'Stronger line forgives a hot tension bar.',
    effect: (lv) => `strain limit +${lv * 22}%` },
  { id: 'lure', name: 'Lure', icon: '✦', max: 5, base: 70,
    blurb: 'Brighter lure: quicker bites, rarer fish.',
    effect: (lv) => `rare chance +${lv * 18}%` },
  { id: 'boots', name: 'Waders', icon: '⚓', max: 5, base: 45,
    blurb: 'Steady feet: lean harder against a run.',
    effect: (lv) => `lean power +${lv * 20}%` },
];

export const gearCost = (gear, level) => Math.round(gear.base * Math.pow(1.75, level) / 5) * 5;

export const QUEST_TEMPLATES = [
  { kind: 'catches', text: (n) => `Land ${n} fish today`, amounts: [4, 6, 8], reward: (n) => n * 12 },
  { kind: 'weight', text: (n) => `Land ${n} kg of fish`, amounts: [6, 10, 15], reward: (n) => n * 9 },
  { kind: 'rare', text: (n) => `Land ${n} rare-or-better fish`, amounts: [1, 2, 3], reward: (n) => n * 55 },
  { kind: 'zones', text: (n) => `Catch from ${n} different depths`, amounts: [2, 3], reward: () => 70 },
  { kind: 'coins', text: (n) => `Earn ${n} coins from fish`, amounts: [150, 300, 500], reward: (n) => Math.round(n * 0.25) },
  { kind: 'perfect', text: (n) => `Hook ${n} fish with a perfect strike`, amounts: [1, 2, 3], reward: (n) => n * 45 },
  { kind: 'streak', text: (n) => `Reach a ${n}-fish landing streak`, amounts: [3, 4, 5], reward: (n) => n * 30 },
];

export const ZONE_NAMES = ['Shallows', 'Mid-water', 'The Deep'];
export const ZONE_X = [330, 580, 845]; // cast landing centres in scene space
