// Moonwater Cove — painting the cove: sky, hills, water, dock, angler,
// rod and line, bobber, fish shadows and weather. Canvas only, no assets.
import { SPOTS, PHASES, SPECIES, VIEW, ZONE_X, ZONE_NAMES } from './data.js';
import { drawFish, fishLengthPx } from './fish-art.js';
import { ROD_TIP } from './fishing.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function seeded(i) {
  let x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawSky(ctx, state, spot) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  g.addColorStop(0, spot.sky[0]);
  g.addColorStop(0.62, spot.sky[1]);
  g.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.sceneW, VIEW.waterY);

  const night = state.spot === 2 || state.phase === 4;
  if (night) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = seeded(i) * VIEW.sceneW, y = seeded(i + 200) * 300;
      ctx.globalAlpha = 0.35 + seeded(i + 400) * 0.6;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // sun or moon, travelling with the hour
  const sunX = 150 + state.phase * 175 + (state.spot === 2 ? 60 : 0);
  const sunY = state.spot === 2 ? 92 : [300, 168, 92, 292, 104][state.phase];
  const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 130);
  glow.addColorStop(0, spot.sun);
  glow.addColorStop(0.25, spot.sun + '88');
  glow.addColorStop(1, spot.sun + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = spot.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, state.spot === 2 ? 34 : 30, 0, Math.PI * 2); ctx.fill();
  if (state.spot === 2) {
    ctx.fillStyle = 'rgba(180,175,150,0.5)';
    for (const [dx, dy, r] of [[-10, -6, 7], [12, 8, 5], [4, -16, 4]]) {
      ctx.beginPath(); ctx.arc(sunX + dx, sunY + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // drifting clouds
  ctx.fillStyle = night ? 'rgba(30,42,80,0.75)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((seeded(i + 60) * 1100 + state.t * (4 + i)) % 1120) - 70;
    const cy = 52 + seeded(i + 90) * 130;
    const s = 0.7 + seeded(i + 30) * 0.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34 * s, cy + 5 * s, 36 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38 * s, cy + 4 * s, 40 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds at dawn and dusk
  if (state.phase === 0 || state.phase === 3) {
    ctx.strokeStyle = 'rgba(20,34,52,0.8)';
    ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const bx = ((state.t * 22 + i * 190) % 1100) - 60;
      const by = 96 + i * 26 + Math.sin(state.t * 2 + i) * 6;
      const flap = Math.sin(state.t * 9 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  }
}

function drawHills(ctx, spot) {
  const layers = [
    { color: spot.hill, base: 356, amp: 118, seed: 3 },
    { color: spot.hill2, base: 392, amp: 74, seed: 11 },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.waterY);
    for (let x = 0; x <= VIEW.sceneW; x += 24) {
      const y = layer.base
        - Math.abs(Math.sin(x * 0.004 + layer.seed)) * layer.amp
        - Math.sin(x * 0.013 + layer.seed * 2) * 16;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.sceneW, VIEW.waterY);
    ctx.closePath(); ctx.fill();
  }
  // pine silhouettes on the near ridge
  ctx.fillStyle = spot.hill2;
  for (let i = 0; i < 26; i++) {
    const x = 24 + seeded(i + 500) * 930;
    const ridgeY = 392 - Math.abs(Math.sin(x * 0.004 + 11)) * 74 - Math.sin(x * 0.013 + 22) * 16;
    const h = 20 + seeded(i + 700) * 26;
    ctx.beginPath();
    ctx.moveTo(x, ridgeY - h);
    ctx.lineTo(x - h * 0.3, ridgeY + 2);
    ctx.lineTo(x + h * 0.3, ridgeY + 2);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 1.6, ridgeY, 3.2, 7);
  }
}

function drawWater(ctx, state, spot) {
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, spot.water[0]);
  g.addColorStop(0.35, spot.water[1]);
  g.addColorStop(1, spot.water[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.waterY, VIEW.sceneW, VIEW.h - VIEW.waterY);

  // sun/moon glitter path
  const sunX = 150 + state.phase * 175 + (state.spot === 2 ? 60 : 0);
  ctx.fillStyle = spot.sun;
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 8 + seeded(i + 900) * 250;
    const spread = 26 + (y - VIEW.waterY) * 0.55;
    const x = sunX + (seeded(i + 1100) - 0.5) * 2 * spread
      + Math.sin(state.t * 1.7 + i) * 7;
    ctx.globalAlpha = 0.1 + seeded(i + 1300) * 0.3 * (1 - (y - VIEW.waterY) / 330);
    ctx.fillRect(x, y, 14 + seeded(i + 1500) * 30, 2.4);
  }
  ctx.globalAlpha = 1;

  // moving wavelets
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const y = VIEW.waterY + 16 + seeded(i + 1700) * 290;
    const x = ((seeded(i + 1900) * 1000 + state.t * (9 + (i % 5) * 3)) % 1010) - 20;
    const w = 22 + seeded(i + 2100) * 42;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3.4, x + w, y);
    ctx.stroke();
  }
  // depth zone markers while aiming or charging
  if (state.mode === 'ready' || state.mode === 'charging') {
    ZONE_X.forEach((zx, i) => {
      const active = Math.abs(state.aimX - zx) < 130;
      ctx.strokeStyle = active ? 'rgba(255,217,74,0.85)' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = active ? 2.6 : 1.6;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.ellipse(zx, VIEW.waterY + 26, 104, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, ZONE_NAMES[i].toUpperCase(), zx, VIEW.waterY + 58, 13,
        active ? '#ffd94a' : 'rgba(255,255,255,0.55)', 'center', 800);
    });
    // aim marker
    ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(state.aimX, VIEW.waterY + 8, 13 + Math.sin(state.t * 4) * 2.4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(state.aimX - 20, VIEW.waterY + 8); ctx.lineTo(state.aimX - 7, VIEW.waterY + 8);
    ctx.moveTo(state.aimX + 7, VIEW.waterY + 8); ctx.lineTo(state.aimX + 20, VIEW.waterY + 8);
    ctx.stroke();
  }
  // coral heads in the shallows, rocks in the deep
  if (state.spot === 1) {
    for (let i = 0; i < 12; i++) {
      const x = 260 + seeded(i + 2300) * 680;
      const y = 610 + seeded(i + 2500) * 84;
      ctx.strokeStyle = ['#e87a8a', '#f2a65a', '#b48ae8'][i % 3];
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let b = -1; b <= 1; b++) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + b * 12, y - 22, x + b * 20, y - 38 - seeded(i + b + 9) * 16);
        ctx.stroke();
      }
    }
  }
  // underwater plant silhouettes
  ctx.strokeStyle = 'rgba(6,26,34,0.5)';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = 220 + seeded(i + 2700) * 730;
    const sway = Math.sin(state.t * 1.2 + i * 1.7) * 9;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.h);
    ctx.quadraticCurveTo(x + sway, VIEW.h - 60, x + sway * 1.7, VIEW.h - 108 - seeded(i + 2900) * 50);
    ctx.stroke();
  }
}

function drawReeds(ctx, state, spot) {
  ctx.lineCap = 'round';
  for (const baseX of [232, 252, 918, 944]) {
    for (let i = 0; i < 7; i++) {
      const x = baseX + (seeded(baseX + i) - 0.5) * 34;
      const h = 74 + seeded(baseX + i + 40) * 62;
      const sway = Math.sin(state.t * 1.4 + i + baseX) * 5;
      ctx.strokeStyle = spot.reed;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.waterY + 26);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterY + 26 - h * 0.6, x + sway, VIEW.waterY + 26 - h);
      ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = '#7a4a2a';
        ctx.beginPath();
        ctx.ellipse(x + sway, VIEW.waterY + 16 - h, 4.4, 13, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawDockAndAngler(ctx, state) {
  const lean = state.reel ? state.reel.lean * 7 : 0;
  const chargePull = state.mode === 'charging' ? state.power * 16 : 0;
  // dock posts + planks
  ctx.fillStyle = '#4a3421';
  for (const x of [26, 96, 176, 238]) ctx.fillRect(x, VIEW.waterY + 6, 13, 108);
  ctx.fillStyle = '#7a5636';
  roundRect(ctx, 0, VIEW.waterY - 16, 272, 20, 4); ctx.fill();
  ctx.fillStyle = '#8f6a42';
  for (let x = 6; x < 268; x += 34) ctx.fillRect(x, VIEW.waterY - 16, 27, 5);
  ctx.strokeStyle = 'rgba(40,24,12,0.55)'; ctx.lineWidth = 1.6;
  for (let x = 36; x < 272; x += 34) {
    ctx.beginPath(); ctx.moveTo(x, VIEW.waterY - 16); ctx.lineTo(x, VIEW.waterY + 4); ctx.stroke();
  }
  // tackle box + bucket of the day's catch
  ctx.fillStyle = '#b84a3a';
  roundRect(ctx, 26, VIEW.waterY - 44, 52, 29, 5); ctx.fill();
  ctx.fillStyle = '#8c3527'; ctx.fillRect(26, VIEW.waterY - 44, 52, 8);
  ctx.strokeStyle = '#5e2318'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(52, VIEW.waterY - 44, 15, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#3a6a8c';
  ctx.beginPath();
  ctx.moveTo(204, VIEW.waterY - 40); ctx.lineTo(240, VIEW.waterY - 40);
  ctx.lineTo(234, VIEW.waterY - 15); ctx.lineTo(210, VIEW.waterY - 15);
  ctx.closePath(); ctx.fill();
  if (state.dayCatches > 0) {
    ctx.fillStyle = '#c9d8de';
    ctx.beginPath(); ctx.ellipse(222, VIEW.waterY - 42, 15, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(236, VIEW.waterY - 44); ctx.lineTo(248, VIEW.waterY - 54); ctx.lineTo(246, VIEW.waterY - 36);
    ctx.closePath(); ctx.fill();
  }

  // the angler
  const ax = 138 + lean * 0.4, ay = VIEW.waterY - 16;
  const bob = Math.sin(state.t * 1.8) * 1.6;
  ctx.strokeStyle = '#2e3d52'; ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 58 + bob); ctx.lineTo(ax - 13, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6, ay - 58 + bob); ctx.lineTo(ax + 17, ay); ctx.stroke();
  ctx.fillStyle = '#22303f';
  ctx.fillRect(ax - 22, ay - 6, 19, 7);
  ctx.fillRect(ax + 10, ay - 6, 19, 7);
  // coat
  ctx.fillStyle = '#e0a83a';
  ctx.beginPath();
  ctx.moveTo(ax - 17, ay - 56 + bob);
  ctx.quadraticCurveTo(ax - 20, ay - 104 + bob, ax - 4 + lean, ay - 112 + bob);
  ctx.quadraticCurveTo(ax + 18 + lean, ay - 110 + bob, ax + 17, ay - 56 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c98f27'; ctx.fillRect(ax - 17, ay - 66 + bob, 34, 7);
  // head + wide hat
  ctx.fillStyle = '#e8b58c';
  ctx.beginPath(); ctx.arc(ax + 3 + lean, ay - 126 + bob, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a5a4a';
  ctx.beginPath(); ctx.ellipse(ax + 3 + lean, ay - 136 + bob, 25, 6.5, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 3 + lean, ay - 143 + bob, 14, 9, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#101820';
  ctx.beginPath(); ctx.arc(ax + 10 + lean, ay - 126 + bob, 2.1, 0, Math.PI * 2); ctx.fill();
  // arms to the rod grip
  const gripX = 172 + lean - chargePull * 0.4, gripY = ay - 92 + bob + chargePull * 0.3;
  ctx.strokeStyle = '#e0a83a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(ax + 12 + lean, ay - 104 + bob); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6 + lean, ay - 96 + bob); ctx.lineTo(gripX - 14, gripY + 12); ctx.stroke();
  ctx.fillStyle = '#e8b58c';
  ctx.beginPath(); ctx.arc(gripX, gripY, 5.4, 0, Math.PI * 2); ctx.fill();

  // rod: bends with charge and with line tension
  const bend = state.mode === 'charging' ? state.power * 34
    : state.reel ? state.reel.tension * 0.42
    : state.mode === 'bite' ? 30 : 6;
  const tipX = ROD_TIP.x + 26 - bend * 0.55;
  const tipY = ROD_TIP.y - 34 + bend;
  ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(gripX - 20, gripY + 16);
  ctx.quadraticCurveTo(gripX + 44, gripY - 62 + bend * 0.4, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gripX + 6, gripY - 24 + bend * 0.15);
  ctx.quadraticCurveTo(gripX + 52, gripY - 66 + bend * 0.45, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#2b3542';
  ctx.beginPath(); ctx.arc(gripX + 2, gripY + 13, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d8de';
  ctx.beginPath(); ctx.arc(gripX + 2, gripY + 13, 3.4, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, state, tip) {
  const b = state.bobber;
  if (!b && state.mode !== 'reeling') return;
  let endX, endY;
  if (state.mode === 'reeling' && state.reel) {
    endX = state.reel.fishX + fishLengthPx(state.hooked.kg) * 0.42;
    endY = state.reel.fishY;
  } else if (b) {
    endX = b.x;
    endY = b.landed ? VIEW.waterY + 2 + b.dip * 13 + Math.sin(state.t * 2.6) * 2.4 : b.y;
  } else return;

  const tension = state.reel ? state.reel.tension : 20;
  const sag = state.mode === 'reeling' ? Math.max(2, 44 - tension * 0.42) : 30;
  ctx.strokeStyle = tension > 86 ? 'rgba(255,120,90,0.95)' : 'rgba(245,250,255,0.88)';
  ctx.lineWidth = tension > 86 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + endX) / 2, Math.max(tip.tipY, endY) + sag - 60, endX, endY);
  ctx.stroke();

  if (b && state.mode !== 'reeling') {
    // bobber: red top, white belly, antenna
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(Math.sin(state.t * 2.6) * 0.14 + (state.mode === 'bite' ? Math.sin(state.t * 26) * 0.3 : 0));
    ctx.fillStyle = '#f4f7f8';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e03a2e';
    ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#22303f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -19); ctx.stroke();
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath(); ctx.arc(0, -20, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (state.mode === 'bite') {
    const pulse = 1 + Math.sin(state.t * 14) * 0.16;
    ctx.save();
    ctx.translate(endX, VIEW.waterY - 66);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd94a';
    ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    text(ctx, '!', 0, 1, 30, '#5e3800', 'center', 900);
    ctx.restore();
  }
}

function drawAmbientFish(ctx, state) {
  // Un-hooked shadows cruising the spot's species, so the water feels alive.
  const pool = SPECIES.filter((s) => s.spot === state.spot);
  for (let i = 0; i < 5; i++) {
    const sp = pool[(i * 2 + 1) % pool.length];
    const speed = 16 + i * 7;
    const span = 760;
    const raw = ((state.t * speed + i * 260) % (span * 2));
    const x = 240 + (raw < span ? raw : span * 2 - raw);
    const flip = raw >= span;
    const y = VIEW.waterY + 84 + i * 44 + Math.sin(state.t * 0.9 + i * 2) * 12;
    drawFish(ctx, sp, x, y, 56 + i * 13 + sp.rarity * 9, {
      flip, wag: state.t * 6 + i * 2, alpha: 0.3 + sp.rarity * 0.05,
    });
  }
}

// Living air and light: birds at dawn/dusk, fireflies after dark, and
// sun/moon glints crawling on the water surface.
function drawAmbientLife(ctx, state) {
  if (state.phase === 0 || state.phase === 3) {
    ctx.strokeStyle = 'rgba(20,34,48,0.75)';
    ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = ((state.t * (14 + i * 3) + i * 230) % 1100) - 60;
      const y = 96 + i * 26 + Math.sin(state.t * 1.3 + i * 2) * 9;
      const flap = Math.sin(state.t * 7 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(x - 11, y + flap);
      ctx.quadraticCurveTo(x, y - 4, x, y);
      ctx.quadraticCurveTo(x, y - 4, x + 11, y + flap);
      ctx.stroke();
    }
  }
  if (state.phase === 4 || state.weather === 3) {
    for (let i = 0; i < 26; i++) {
      const x = 60 + seeded(i + 7100) * 880 + Math.sin(state.t * 0.7 + i * 2.4) * 22;
      const y = 250 + seeded(i + 7300) * 210 + Math.cos(state.t * 0.9 + i * 1.9) * 14;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(state.t * 1.6 + i * 2.7));
      ctx.fillStyle = `rgba(255,238,150,${0.75 * glow})`;
      ctx.beginPath(); ctx.arc(x, y, 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,238,150,${0.16 * glow})`;
      ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // glints: short bright dashes drifting on the surface band
  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x = (seeded(i + 8100) * 980 + state.t * (6 + (i % 5) * 3)) % 980;
    const y = VIEW.waterY + 10 + seeded(i + 8300) * 120;
    const tw = 0.25 + 0.75 * Math.abs(Math.sin(state.t * 2.2 + i * 3.1));
    ctx.strokeStyle = state.phase === 4
      ? `rgba(200,225,255,${0.4 * tw})` : `rgba(255,240,200,${0.45 * tw})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 12 + (i % 4) * 6, y);
    ctx.stroke();
  }
}

function drawShadowAndHooked(ctx, state) {
  if ((state.mode === 'waiting' || state.mode === 'bite') && state.shadow) {
    const s = state.shadow;
    drawFish(ctx, s.species, s.x, s.y, 104, {
      flip: state.bobber && s.x > state.bobber.x, wag: s.wag, alpha: 0.55,
    });
  }
  if (state.mode === 'reeling' && state.reel && state.hooked) {
    const r = state.reel;
    const len = fishLengthPx(state.hooked.kg) * 1.25;
    const leaping = r.fishY < VIEW.waterY + 6;
    drawFish(ctx, state.hooked.species, r.fishX, r.fishY, len, {
      flip: r.fishDir < 0, wag: state.t * 13, alpha: leaping ? 1 : 0.92,
    });
    // surge telegraph arrow over the fish
    if (r.telegraph > 0) {
      const dir = r.fishDir;
      const ax = r.fishX + dir * (len * 0.72 + 26);
      const ay = Math.max(120, r.fishY - 74);
      ctx.fillStyle = Math.sin(state.t * 16) > 0 ? '#ff5a3a' : '#ffd94a';
      ctx.beginPath();
      ctx.moveTo(ax + dir * 20, ay);
      ctx.lineTo(ax - dir * 12, ay - 15);
      ctx.lineTo(ax - dir * 12, ay + 15);
      ctx.closePath(); ctx.fill();
      text(ctx, dir < 0 ? 'RUNS LEFT — lean D!' : 'RUNS RIGHT — lean A!', r.fishX, ay - 30, 17, '#ffd94a', 'center', 900);
    }
  }
}

function drawWeatherFx(ctx, state) {
  if (state.weather === 2) { // rain
    ctx.strokeStyle = 'rgba(200,228,255,0.5)';
    ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = (seeded(i + 3100) * 1050 + state.t * 130) % 1020;
      const y = (seeded(i + 3300) * 760 + state.t * 560) % 740;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
  } else if (state.weather === 3) { // mist bands
    for (let i = 0; i < 4; i++) {
      const y = 300 + i * 46 + Math.sin(state.t * 0.4 + i) * 8;
      const g = ctx.createLinearGradient(0, y - 26, 0, y + 26);
      g.addColorStop(0, 'rgba(235,244,248,0)');
      g.addColorStop(0.5, 'rgba(235,244,248,0.30)');
      g.addColorStop(1, 'rgba(235,244,248,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y - 26, VIEW.sceneW, 52);
    }
  }
}

function drawParticles(ctx, state) {
  for (const ripple of state.ripples) {
    const frac = ripple.age / 1.5;
    if (frac > 1) continue;
    ctx.strokeStyle = `rgba(230,248,255,${0.55 * (1 - frac)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, 8 + frac * 74, 3 + frac * 15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    if (f.age < 0) continue;
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.9);
    text(ctx, f.text, f.x, f.y - f.age * 44, 24, f.color, 'center', 900);
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, state) {
  const spot = SPOTS[state.spot];
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, VIEW.sceneW, VIEW.h); ctx.clip();
  drawSky(ctx, state, spot);
  drawHills(ctx, spot);
  drawWater(ctx, state, spot);
  drawAmbientLife(ctx, state);
  drawAmbientFish(ctx, state);
  drawShadowAndHooked(ctx, state);
  drawReeds(ctx, state, spot);
  const tip = drawDockAndAngler(ctx, state);
  drawLineAndBobber(ctx, state, tip);
  drawParticles(ctx, state);
  drawWeatherFx(ctx, state);
  // hour tint over the whole scene
  ctx.fillStyle = PHASES[state.phase].tint;
  ctx.fillRect(0, 0, VIEW.sceneW, VIEW.h);
  ctx.restore();
}
