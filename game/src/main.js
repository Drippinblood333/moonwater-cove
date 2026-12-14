// Moonwater Cove — boot, input and the frame loop. A complete fishing
// day: aim, charge, cast, read the bite, fight the tension, land the
// fish, fill the ledger, upgrade gear, settle the day.
import { VIEW, GEAR, BAITS, gearCost } from './data.js';
import { createState, startNextDay } from './state.js';
import {
  pressAction, releaseAction, updateFishing, switchSpot, cycleBait, say,
} from './fishing.js';
import { drawScene } from './render.js';
import {
  drawTopBar, drawLedgerPanel, drawPromptAndMeters, drawCatchCard, drawOverlay,
} from './hud.js';
import { ensureAudio, setMuted, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const state = createState(seed);
const shot = params.get('shot');
if (shot) applyShot(state, shot);
else say(state, 'Dawn on Reed Lake. Aim with the mouse, hold Space to cast.');

const keys = new Set();
let mouseDown = false;
let scale = 1, offsetX = 0, offsetY = 0;

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  offsetX = (canvas.width - VIEW.w * scale) / 2;
  offsetY = (canvas.height - VIEW.h * scale) / 2;
}
addEventListener('resize', resize);
resize();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}

function handleButton(id) {
  ensureAudio(state);
  if (id.startsWith('spot:')) switchSpot(state, Number(id.slice(5)));
  else if (id === 'shop') { state.overlay = 'shop'; sfx.ui(); }
  else if (id === 'log') { state.overlay = 'log'; sfx.ui(); }
  else if (id === 'trophies') { state.overlay = 'trophies'; sfx.ui(); }
  else if (id.startsWith('bait:')) {
    const bait = BAITS.find((b) => b.id === id.slice(5));
    state.bait = bait.id;
    sfx.ui();
    say(state, `Bait: ${bait.icon} ${bait.name}. ${bait.blurb}`);
  } else if (id.startsWith('buybait:')) {
    const bait = BAITS.find((b) => b.id === id.slice(8));
    if (state.coins < bait.cost) { sfx.denied(); return; }
    state.coins -= bait.cost;
    state.baitStock[bait.id] = (state.baitStock[bait.id] ?? 0) + bait.pack;
    state.bait = bait.id;
    sfx.coin();
    say(state, `${bait.icon} ${bait.name} ×${bait.pack} in the pouch — and on the hook.`);
  }
  else if (id === 'help') { state.overlay = 'help'; sfx.ui(); }
  else if (id === 'pause') { state.overlay = 'pause'; sfx.ui(); }
  else if (id === 'mute') { state.muted = !state.muted; setMuted(state); }
  else if (id === 'endday') { state.overlay = 'settlement'; sfx.ui(); }
  else if (id === 'close') { state.overlay = null; sfx.ui(); }
  else if (id === 'nextday') {
    startNextDay(state);
    state.overlay = null;
    state.mode = 'ready'; state.bobber = null; state.hooked = null; state.reel = null;
    say(state, `Day ${state.day}. Fresh quests in the ledger — dawn bite is best.`);
    sfx.quest();
  } else if (id.startsWith('buy:')) {
    const gear = GEAR.find((g) => g.id === id.slice(4));
    const level = state.gear[gear.id];
    if (level >= gear.max) return;
    const cost = gearCost(gear, level);
    if (state.coins < cost) { sfx.denied(); return; }
    state.coins -= cost;
    state.gear[gear.id]++;
    sfx.coin();
    say(state, `${gear.name} upgraded: ${gear.effect(state.gear[gear.id])}.`);
  }
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  if (p.x < VIEW.sceneW && (state.mode === 'ready' || state.mode === 'charging')) {
    state.aimX = Math.max(260, Math.min(930, p.x));
  }
});

canvas.addEventListener('pointerdown', (ev) => {
  ensureAudio(state);
  const p = toGame(ev);
  const hit = [...state.buttons].reverse()
    .find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { handleButton(hit.id); return; }
  if (state.overlay) return;
  mouseDown = true;
  pressAction(state);
});
addEventListener('pointerup', () => {
  if (mouseDown) releaseAction(state);
  mouseDown = false;
});

addEventListener('keydown', (ev) => {
  if (ev.repeat) { keys.add(ev.code); return; }
  keys.add(ev.code);
  ensureAudio(state);
  const code = ev.code;
  if (code === 'Space') { ev.preventDefault(); pressAction(state); }
  else if (code === 'Digit1') switchSpot(state, 0);
  else if (code === 'Digit2') switchSpot(state, 1);
  else if (code === 'Digit3') switchSpot(state, 2);
  else if (code === 'KeyQ' && !state.overlay) cycleBait(state);
  else if (code === 'KeyT') state.overlay = state.overlay === 'trophies' ? null : 'trophies';
  else if (code === 'KeyB') state.overlay = state.overlay === 'shop' ? null : 'shop';
  else if (code === 'KeyL' || code === 'Tab') { ev.preventDefault(); state.overlay = state.overlay === 'log' ? null : 'log'; }
  else if (code === 'KeyH') state.overlay = state.overlay === 'help' ? null : 'help';
  else if (code === 'KeyE' && !state.overlay) state.overlay = 'settlement';
  else if (code === 'KeyP') state.overlay = state.overlay === 'pause' ? null : 'pause';
  else if (code === 'KeyM') { state.muted = !state.muted; setMuted(state); say(state, state.muted ? 'Sound off.' : 'Sound on.'); }
  else if (code === 'KeyR' && !state.overlay) {
    state.mode = 'ready'; state.bobber = null; state.hooked = null; state.reel = null;
    say(state, 'Line reeled in. Cast again when ready.');
  } else if (code === 'Escape') state.overlay = null;
  else if (code === 'Enter' && state.overlay === 'settlement') handleButton('nextday');
});
addEventListener('keyup', (ev) => {
  keys.delete(ev.code);
  if (ev.code === 'Space') releaseAction(state);
});

function update(dt) {
  if (state.overlay === 'pause') return;
  state.t += dt;
  state.messageT = Math.max(0, state.messageT - dt);

  const lean = (keys.has('KeyA') || keys.has('ArrowLeft') ? -1 : 0)
    + (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
  if ((state.mode === 'ready' || state.mode === 'charging') && lean !== 0) {
    state.aimX = Math.max(260, Math.min(930, state.aimX + lean * dt * 340));
  }
  const holding = keys.has('Space') || mouseDown;
  if (!state.overlay) updateFishing(state, dt, { holding, lean });

  for (const p of state.particles) {
    p.age += dt;
    p.vy += p.grav * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter((r) => r.age < 1.6);
  for (const f of state.floaters) f.age += dt;
  state.floaters = state.floaters.filter((f) => f.age < 2);
  if (state.status !== statusEl.textContent) statusEl.textContent = state.status;
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#07131f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  state.buttons = [];
  drawScene(ctx, state);
  drawTopBar(ctx, state);
  drawLedgerPanel(ctx, state);
  drawPromptAndMeters(ctx, state);
  drawCatchCard(ctx, state);
  drawOverlay(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  draw();
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small handle for automated play-tests (read-only state snapshot).
window.__moonwater = { state };
