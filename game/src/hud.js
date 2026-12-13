// Moonwater Cove — interface: the harbour ledger panel (catch log, quests,
// gear, day's worth), spot tabs, cast/tension meters, and the overlays
// for the field guide, tackle shop, help, pause and day settlement.
import { SPOTS, SPECIES, RARITY, PHASES, WEATHERS, GEAR, gearCost, VIEW } from './data.js';
import { questProgress, dayGrade, discoveredCount } from './state.js';
import { drawFish } from './fish-art.js';
import { roundRect, text } from './render.js';

const PANEL_X = VIEW.sceneW;
const INK = '#eaf4f2';
const DIM = '#9db8b4';
const GOLD = '#ffd94a';

function button(state, ctx, id, x, y, w, h, label, opts = {}) {
  const { fill = '#1d4a52', color = INK, size = 15, disabled = false } = opts;
  ctx.fillStyle = disabled ? '#24343a' : fill;
  roundRect(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = disabled ? '#33454c' : 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.4; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, disabled ? '#6d8288' : color, 'center', 800);
  if (!disabled) state.buttons.push({ id, x, y, w, h });
}

export function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(7,24,34,0.88)';
  ctx.fillRect(0, 0, VIEW.sceneW, 58);
  text(ctx, 'MOONWATER COVE', 18, 22, 21, GOLD, 'left', 900);
  text(ctx, `${SPOTS[state.spot].name} · ${PHASES[state.phase].name} · ${WEATHERS[state.weather].icon} ${WEATHERS[state.weather].name}`,
    18, 44, 14.5, DIM, 'left', 700);
  // spot tabs
  SPOTS.forEach((spot, i) => {
    const x = 362 + i * 198;
    const locked = state.totalCatches < spot.unlockCatches;
    const active = state.spot === i;
    ctx.fillStyle = active ? '#e0a83a' : 'rgba(255,255,255,0.10)';
    roundRect(ctx, x, 10, 190, 38, 10); ctx.fill();
    text(ctx, locked ? `🔒 ${spot.name} · ${spot.unlockCatches} 🎣` : spot.short,
      x + 95, 30, 14.5, active ? '#33230a' : INK, 'center', 800);
    state.buttons.push({ id: `spot:${i}`, x, y: 10, w: 190, h: 38 });
  });
}

export function drawLedgerPanel(ctx, state) {
  const x = PANEL_X;
  const g = ctx.createLinearGradient(x, 0, VIEW.w, 0);
  g.addColorStop(0, '#0d2b33');
  g.addColorStop(1, '#081e28');
  ctx.fillStyle = g;
  ctx.fillRect(x, 0, VIEW.w - x, VIEW.h);
  ctx.fillStyle = GOLD;
  ctx.fillRect(x, 0, 3, VIEW.h);

  const px = x + 20, pw = VIEW.w - x - 40;
  text(ctx, `⚓ HARBOUR LEDGER — DAY ${state.day}`, px, 28, 16.5, GOLD, 'left', 900);
  // purse + day totals: what the day was worth, always on screen
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  roundRect(ctx, px, 46, pw, 76, 12); ctx.fill();
  text(ctx, `🪙 ${state.coins}`, px + 14, 72, 27, GOLD, 'left', 900);
  text(ctx, 'coins', px + 14, 100, 13, DIM, 'left', 700);
  text(ctx, `🎣 ${state.dayCatches} caught`, px + 112, 66, 16, INK, 'left', 800);
  text(ctx, `⚖ ${state.dayKg.toFixed(1)} kg · +${state.dayEarned} 🪙`, px + 112, 90, 14, DIM, 'left', 700);
  text(ctx, `📖 ${discoveredCount(state)}/12 species`, px + 112, 110, 14, DIM, 'left', 700);

  // quests
  text(ctx, "TODAY'S QUESTS", px, 146, 14, DIM, 'left', 900);
  state.quests.forEach((q, i) => {
    const y = 168 + i * 40;
    const prog = Math.min(questProgress(state, q), q.amount);
    ctx.fillStyle = q.done ? 'rgba(122,214,138,0.16)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, px, y - 16, pw, 34, 9); ctx.fill();
    text(ctx, q.done ? '✓' : '○', px + 13, y + 1, 16, q.done ? '#7ad68a' : DIM, 'center', 900);
    text(ctx, q.text, px + 28, y - 4, 13.5, INK, 'left', 700);
    text(ctx, `${prog}/${q.amount} · +${q.reward}🪙`, px + 28, y + 11, 12, DIM, 'left', 700);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    roundRect(ctx, px + pw - 74, y + 6, 62, 8, 4); ctx.fill();
    ctx.fillStyle = q.done ? '#7ad68a' : GOLD;
    if (prog > 0) { roundRect(ctx, px + pw - 74, y + 6, 62 * (prog / q.amount), 8, 4); ctx.fill(); }
  });

  // catch log
  const logY = 300;
  text(ctx, 'CATCH LOG', px, logY, 14, DIM, 'left', 900);
  if (!state.log.length) {
    text(ctx, 'Nothing yet — the first cast is yours.', px, logY + 26, 14, DIM, 'left', 600);
  }
  state.log.slice(0, 5).forEach((entry, i) => {
    const y = logY + 26 + i * 37;
    ctx.fillStyle = i === 0 ? 'rgba(255,217,74,0.13)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, px, y - 16, pw, 33, 9); ctx.fill();
    drawFish(ctx, entry.species, px + 34, y + 1, entry.species.shape === 'puffer' ? 40 : entry.species.shape === 'seahorse' ? 34 : 52, { wag: state.t * 5 + i });
    text(ctx, entry.species.name, px + 70, y - 5, 14, INK, 'left', 800);
    text(ctx, `${entry.kg.toFixed(1)} kg · ${entry.cm} cm`, px + 70, y + 10, 12, DIM, 'left', 700);
    text(ctx, `+${entry.value}🪙`, px + pw - 10, y + 1, 14.5, GOLD, 'right', 900);
  });

  // gear strip
  const gearY = 508;
  text(ctx, 'GEAR', px, gearY, 14, DIM, 'left', 900);
  GEAR.forEach((gear, i) => {
    const gy = gearY + 22 + i * 23;
    text(ctx, `${gear.icon} ${gear.name}`, px, gy, 13.5, INK, 'left', 800);
    text(ctx, gear.effect(state.gear[gear.id]), px + 92, gy, 11.5, DIM, 'left', 600);
    for (let lv = 0; lv < gear.max; lv++) {
      ctx.fillStyle = lv < state.gear[gear.id] ? GOLD : 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.arc(px + pw - 58 + lv * 14, gy, 4.8, 0, Math.PI * 2); ctx.fill();
    }
  });

  // panel buttons
  button(state, ctx, 'shop', px, 618, 84, 40, '🛒 Shop', { size: 14.5 });
  button(state, ctx, 'log', px + 92, 618, 84, 40, '📖 Guide', { size: 14.5 });
  button(state, ctx, 'endday', px + 184, 618, 84, 40, '🌙 End day', { size: 14.5, fill: '#5a4a8c' });
  button(state, ctx, 'help', px, 666, 84, 36, '? Help', { size: 14 });
  button(state, ctx, 'pause', px + 92, 666, 84, 36, '⏸ Pause', { size: 14 });
  button(state, ctx, 'mute', px + 184, 666, 84, 36, state.muted ? '🔇 Muted' : '🔊 Sound', { size: 14 });
}

const PROMPTS = {
  ready: 'Aim: mouse / A·D   —   HOLD Space or mouse to charge the cast, release to throw',
  charging: 'Release in the gold to land deep — power picks Shallows, Mid-water or The Deep!',
  casting: 'Away it goes…',
  waiting: 'Watch the bobber: small dips are nibbles. Strike only on the plunge + !',
  bite: 'BITE! Press Space or click NOW!',
  reeling: 'HOLD to reel · ease off in the red · lean A/D against the run',
  caught: 'Space / click to cast again',
  escaped: 'Gone. Shake it off and cast again.',
};

export function drawPromptAndMeters(ctx, state) {
  // contextual prompt bar
  ctx.fillStyle = state.mode === 'bite' ? 'rgba(122,74,0,0.92)' : 'rgba(7,24,34,0.86)';
  roundRect(ctx, 16, VIEW.h - 52, VIEW.sceneW - 32, 40, 12); ctx.fill();
  text(ctx, PROMPTS[state.mode] ?? '', VIEW.sceneW / 2, VIEW.h - 31, 17,
    state.mode === 'bite' ? '#ffe98a' : INK, 'center', 800);
  if (state.messageT > 0 && state.message && state.mode !== 'bite') {
    ctx.globalAlpha = Math.min(1, state.messageT);
    ctx.fillStyle = 'rgba(7,24,34,0.82)';
    const w = Math.min(880, 30 + state.message.length * 8.6);
    roundRect(ctx, (VIEW.sceneW - w) / 2, 70, w, 36, 11); ctx.fill();
    text(ctx, state.message, VIEW.sceneW / 2, 89, 16, '#ffe9b0', 'center', 700);
    ctx.globalAlpha = 1;
  }

  if (state.mode === 'charging') {
    const x = 300, y = 596, w = 400, h = 26;
    ctx.fillStyle = 'rgba(7,24,34,0.88)';
    roundRect(ctx, x - 14, y - 34, w + 28, 76, 13); ctx.fill();
    text(ctx, 'CAST POWER', x, y - 16, 14, DIM, 'left', 900);
    const zones = [['Shallows', '#5ab8e8'], ['Mid-water', '#7ad68a'], ['The Deep', GOLD]];
    zones.forEach(([label, color], i) => {
      ctx.fillStyle = color; ctx.globalAlpha = 0.32;
      ctx.fillRect(x + (w / 3) * i, y, w / 3 - 3, h);
      ctx.globalAlpha = 1;
      text(ctx, label, x + (w / 3) * i + w / 6, y + h + 14, 12.5, color, 'center', 800);
    });
    ctx.fillStyle = '#fff';
    roundRect(ctx, x + state.power * w - 4, y - 5, 8, h + 10, 4); ctx.fill();
  }

  if (state.mode === 'reeling' && state.reel) {
    const r = state.reel;
    const x = 286, y = 578, w = 430;
    ctx.fillStyle = 'rgba(7,24,34,0.90)';
    roundRect(ctx, x - 16, y - 38, w + 32, 104, 14); ctx.fill();
    text(ctx, 'LINE TENSION', x, y - 20, 14, DIM, 'left', 900);
    text(ctx, r.surge > 0 ? 'IT RUNS!' : r.telegraph > 0 ? 'BRACE…' : 'steady',
      x + w, y - 20, 14, r.surge > 0 ? '#ff8a6a' : r.telegraph > 0 ? GOLD : '#7ad68a', 'right', 900);
    // tension track: green / amber / red
    const bands = [[0, 0.55, '#3fae5a'], [0.55, 0.78, '#e0a83a'], [0.78, 1, '#e03a2e']];
    for (const [a, b, color] of bands) {
      ctx.fillStyle = color; ctx.globalAlpha = 0.4;
      ctx.fillRect(x + a * w, y, (b - a) * w - 2, 22);
      ctx.globalAlpha = 1;
    }
    const frac = Math.min(1, r.tension / 112);
    ctx.fillStyle = frac > 0.78 ? '#ff5a3a' : '#ffffff';
    roundRect(ctx, x + frac * w - 5, y - 5, 10, 32, 5); ctx.fill();
    // strain + distance
    const strainLimit = 100 * (1 + state.gear.line * 0.22);
    text(ctx, 'strain', x, y + 42, 12.5, DIM, 'left', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    roundRect(ctx, x + 52, y + 36, 150, 11, 5); ctx.fill();
    ctx.fillStyle = r.strain / strainLimit > 0.65 ? '#ff5a3a' : '#e0a83a';
    if (r.strain > 0.5) { roundRect(ctx, x + 52, y + 36, 150 * Math.min(1, r.strain / strainLimit), 11, 5); ctx.fill(); }
    text(ctx, 'to the dock', x + 222, y + 42, 12.5, DIM, 'left', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    roundRect(ctx, x + 300, y + 36, 130, 11, 5); ctx.fill();
    ctx.fillStyle = '#5ab8e8';
    const landed = 1 - Math.max(0, Math.min(1, r.distance / r.maxDistance));
    if (landed > 0.01) { roundRect(ctx, x + 300, y + 36, 130 * landed, 11, 5); ctx.fill(); }
  }
}

export function drawCatchCard(ctx, state) {
  if (state.mode !== 'caught' || !state.lastCatch) return;
  const fish = state.lastCatch;
  const sp = fish.species;
  const rarity = RARITY[sp.rarity];
  const w = 520, h = 330, x = (VIEW.sceneW - w) / 2, y = 128;
  ctx.fillStyle = 'rgba(5,18,28,0.55)';
  ctx.fillRect(0, 0, VIEW.sceneW, VIEW.h);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#123a44'); g.addColorStop(1, '#0a2432');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = rarity.color; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, fish.isNew ? '★ NEW SPECIES! ★' : 'CAUGHT!', x + w / 2, y + 34, 19, rarity.color, 'center', 900);
  // fish portrait over a water disc
  const disc = ctx.createRadialGradient(x + w / 2, y + 138, 10, x + w / 2, y + 138, 150);
  disc.addColorStop(0, 'rgba(90,200,220,0.35)');
  disc.addColorStop(1, 'rgba(90,200,220,0)');
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 138, 215, 86, 0, 0, Math.PI * 2); ctx.fill();
  drawFish(ctx, sp, x + w / 2, y + 138, Math.min(330, 150 + fish.kg * 26), { wag: state.t * 6 });
  text(ctx, sp.name, x + w / 2, y + 224, 32, INK, 'center', 900);
  text(ctx, `${rarity.stars} ${rarity.name} · ${SPOTS[sp.spot].name}`, x + w / 2, y + 252, 15.5, rarity.color, 'center', 800);
  text(ctx, `⚖ ${fish.kg.toFixed(1)} kg    📏 ${fish.cm} cm    🪙 +${fish.value} coins`,
    x + w / 2, y + 282, 19, GOLD, 'center', 900);
  text(ctx, sp.note, x + w / 2, y + 308, 14, DIM, 'center', 600);
}

function overlayShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(4,14,22,0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 1060, h = 600, x = (VIEW.w - w) / 2, y = 60;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#123a44'); g.addColorStop(1, '#081e28');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,74,0.55)'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, title, x + 36, y + 44, 30, GOLD, 'left', 900);
  text(ctx, subtitle, x + 36, y + 76, 15.5, DIM, 'left', 700);
  return { x, y, w, h };
}

export function drawGuideOverlay(ctx, state) {
  const { x, y } = overlayShell(ctx, '📖 Field Guide — the twelve of Moonwater Cove',
    `${discoveredCount(state)} of 12 species landed · silhouettes are still rumours · Esc / L to close`);
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const cx = x + 36 + col * 256, cy = y + 104 + row * 158;
    const got = state.collection[sp.id];
    ctx.fillStyle = got ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)';
    roundRect(ctx, cx, cy, 240, 144, 14); ctx.fill();
    ctx.strokeStyle = got ? RARITY[sp.rarity].color : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.8; ctx.stroke();
    const flen = sp.shape === 'puffer' ? 104 : sp.shape === 'seahorse' ? 82 : 150;
    if (got) drawFish(ctx, sp, cx + 120, cy + 52, flen, { wag: state.t * 5 + i });
    else drawFish(ctx, sp, cx + 120, cy + 52, flen, { silhouette: true });
    text(ctx, got ? sp.name : '???', cx + 120, cy + 102, 16.5, got ? INK : DIM, 'center', 900);
    text(ctx, got
      ? `${RARITY[sp.rarity].stars} ${RARITY[sp.rarity].name} · best ${got.bestKg.toFixed(1)} kg · ×${got.count}`
      : `${RARITY[sp.rarity].stars} · ${SPOTS[sp.spot].name} · ${['Shallows', 'Mid-water', 'The Deep'][sp.zone]}`,
      cx + 120, cy + 124, 12.5, got ? RARITY[sp.rarity].color : DIM, 'center', 700);
  });
  button(state, ctx, 'close', x + 1060 - 176, y + 24, 140, 42, 'Close (Esc)');
}

export function drawShopOverlay(ctx, state) {
  const { x, y } = overlayShell(ctx, '🛒 Tackle Shop — gear that changes the cast',
    `You hold 🪙 ${state.coins} coins · every upgrade is felt on the next fish · Esc / B to close`);
  GEAR.forEach((gear, i) => {
    const cx = x + 36 + (i % 2) * 508, cy = y + 118 + Math.floor(i / 2) * 196;
    const level = state.gear[gear.id];
    const maxed = level >= gear.max;
    const cost = maxed ? null : gearCost(gear, level);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, cx, cy, 492, 176, 16); ctx.fill();
    text(ctx, `${gear.icon} ${gear.name}`, cx + 24, cy + 38, 24, INK, 'left', 900);
    for (let lv = 0; lv < gear.max; lv++) {
      ctx.fillStyle = lv < level ? GOLD : 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.arc(cx + 190 + lv * 24, cy + 38, 8, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, gear.blurb, cx + 24, cy + 74, 15.5, DIM, 'left', 600);
    text(ctx, `Now: ${gear.effect(level)}${maxed ? '' : `   →   Next: ${gear.effect(level + 1)}`}`,
      cx + 24, cy + 104, 15, '#7ad68a', 'left', 800);
    button(state, ctx, `buy:${gear.id}`, cx + 24, cy + 122, 210, 42,
      maxed ? '★ MAXED' : `Buy — 🪙 ${cost}`,
      { disabled: maxed || state.coins < cost, fill: '#b8860b', size: 16 });
    if (!maxed && state.coins < cost) {
      text(ctx, `need ${cost - state.coins} more — land fish!`, cx + 250, cy + 144, 14, '#ff9a7a', 'left', 700);
    }
  });
  button(state, ctx, 'close', x + 1060 - 176, y + 600 - 62, 140, 42, 'Close (Esc)');
}

export function drawHelpOverlay(ctx, state) {
  const { x, y } = overlayShell(ctx, '? How to fish Moonwater Cove',
    'Three spots, twelve species, one ledger. Depth, hour and weather all matter.');
  const lines = [
    ['1 · AIM', 'Mouse or A/D moves the gold ring. Shallows, Mid-water and The Deep hold different fish.'],
    ['2 · CAST', 'Hold Space (or mouse) to charge, release to throw. Power — not aim — picks the depth.'],
    ['3 · READ THE BITE', 'Small dips are nibbles: striking early spooks the fish. Strike on the plunge and the !'],
    ['4 · FIGHT', 'Hold to reel. The tension bar must stay out of the red or strain snaps the line.'],
    ['5 · LEAN', 'A surge is telegraphed with an arrow: ease off and lean A/D against the run.'],
    ['SPOTS', 'Keys 1/2/3. Coral Shallows opens at 5 catches, Moonlit Deep at 14 — rarer, heavier fish.'],
    ['HOUR & WEATHER', 'Dawn and dusk bite best; night and mist hide the rarest fish. Rain wakes everything.'],
    ['LEDGER', 'B shop · L field guide · E end the day for its settlement · P pause · M mute · R new day.'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 130 + i * 54;
    text(ctx, head, x + 40, ly, 16, GOLD, 'left', 900);
    text(ctx, body, x + 230, ly, 15.5, INK, 'left', 600);
  });
  button(state, ctx, 'close', x + 1060 - 176, y + 600 - 62, 140, 42, 'Close (Esc)');
}

export function drawSettlementOverlay(ctx, state) {
  const { x, y } = overlayShell(ctx, `🌙 Day ${state.day} settled — what the tide was worth`,
    'The ledger is inked. Coins, gear and the field guide carry into tomorrow.');
  const stats = [
    ['🎣 Fish landed', `${state.dayCatches}`],
    ['⚖ Total weight', `${state.dayKg.toFixed(1)} kg`],
    ['🪙 Earned from fish', `${state.dayEarned} coins`],
    ['🏆 Best of the day', state.dayBest ? `${state.dayBest.species.name} · ${state.dayBest.kg.toFixed(1)} kg` : '—'],
    ['📖 Species known', `${discoveredCount(state)} / 12`],
    ['👛 Purse now', `${state.coins} coins`],
  ];
  stats.forEach(([label, value], i) => {
    const cx = x + 40 + (i % 2) * 508, cy = y + 126 + Math.floor(i / 2) * 92;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, cx, cy, 492, 78, 14); ctx.fill();
    text(ctx, label, cx + 22, cy + 26, 15, DIM, 'left', 800);
    text(ctx, value, cx + 22, cy + 54, 23, INK, 'left', 900);
  });
  if (state.dayBest) {
    drawFish(ctx, state.dayBest.species, x + 800, y + 252, 190, { wag: state.t * 5 });
  }
  text(ctx, `Grade: ${dayGrade(state)}`, x + 40, y + 436, 24, GOLD, 'left', 900);
  const done = state.quests.filter((q) => q.done).length;
  text(ctx, `Quests completed today: ${done} of 3 · lifetime ${state.totalCatches} fish, ${state.totalKg.toFixed(1)} kg, ${state.totalEarned} coins earned`,
    x + 40, y + 472, 15.5, DIM, 'left', 700);
  button(state, ctx, 'nextday', x + 40, y + 500, 250, 52, `☀ Start day ${state.day + 1}`, { fill: '#b8860b', size: 18 });
  button(state, ctx, 'close', x + 310, y + 500, 210, 52, 'Keep fishing today', { size: 16 });
}

export function drawPauseOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(4,14,22,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, '⏸ PAUSED', VIEW.w / 2, 300, 52, GOLD, 'center', 900);
  text(ctx, 'The bobber waits. P or click Resume to fish on.', VIEW.w / 2, 352, 18, INK, 'center', 700);
  button(state, ctx, 'close', VIEW.w / 2 - 110, 392, 220, 52, '▶ Resume', { fill: '#b8860b', size: 18 });
}

export function drawOverlay(ctx, state) {
  if (state.overlay === 'log') drawGuideOverlay(ctx, state);
  else if (state.overlay === 'shop') drawShopOverlay(ctx, state);
  else if (state.overlay === 'help') drawHelpOverlay(ctx, state);
  else if (state.overlay === 'settlement') drawSettlementOverlay(ctx, state);
  else if (state.overlay === 'pause') drawPauseOverlay(ctx, state);
}
