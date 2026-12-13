// Moonwater Cove — fish painting. Every species is drawn from its shape,
// colours and pattern in data.js: perch, carp, pike, eel, puffer,
// seahorse, sturgeon and the leviathan each get their own silhouette.

function bodyPath(ctx, len, h, shape) {
  const L = len / 2, H = h / 2;
  ctx.beginPath();
  if (shape === 'puffer') {
    ctx.ellipse(0, 0, L * 0.82, H * 1.15, 0, 0, Math.PI * 2);
  } else if (shape === 'eel') {
    ctx.moveTo(-L, 0);
    ctx.quadraticCurveTo(-L * 0.3, -H * 0.9, L * 0.55, -H * 0.55);
    ctx.quadraticCurveTo(L, -H * 0.2, L, 0);
    ctx.quadraticCurveTo(L, H * 0.35, L * 0.4, H * 0.6);
    ctx.quadraticCurveTo(-L * 0.4, H * 0.8, -L, 0);
  } else {
    const nose = shape === 'pike' || shape === 'sturgeon' ? L * 1.06 : L;
    ctx.moveTo(-L, 0);
    ctx.quadraticCurveTo(-L * 0.45, -H * 1.05, L * 0.25, -H * 0.92);
    ctx.quadraticCurveTo(L * 0.8, -H * 0.55, nose, shape === 'sturgeon' ? H * 0.12 : 0);
    ctx.quadraticCurveTo(L * 0.8, H * 0.62, L * 0.2, H * 0.95);
    ctx.quadraticCurveTo(-L * 0.45, H * 1.02, -L, 0);
  }
  ctx.closePath();
}

function tailPath(ctx, len, h, shape, wag) {
  const L = len / 2, H = h / 2;
  const spread = shape === 'eel' ? 0.35 : shape === 'puffer' ? 0.5 : 1;
  ctx.beginPath();
  ctx.moveTo(-L * 0.92, 0);
  ctx.quadraticCurveTo(-L - len * 0.16, -H * spread + wag, -L - len * 0.24, -H * 1.15 * spread + wag);
  ctx.quadraticCurveTo(-L - len * 0.1, wag * 0.4, -L - len * 0.24, H * 1.15 * spread + wag);
  ctx.quadraticCurveTo(-L - len * 0.16, H * spread + wag, -L * 0.92, 0);
  ctx.closePath();
}

function drawPattern(ctx, sp, len, h) {
  const [body, belly, fin, mark] = sp.colors;
  const L = len / 2, H = h / 2;
  // pale belly
  ctx.fillStyle = belly;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(L * 0.05, H * 0.62, L * 0.78, H * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (sp.pattern === 'stripes') {
    ctx.fillStyle = mark; ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const x = -L * 0.55 + i * L * 0.34;
      ctx.beginPath();
      ctx.moveTo(x, -H); ctx.lineTo(x + len * 0.07, -H);
      ctx.lineTo(x + len * 0.02, H); ctx.lineTo(x - len * 0.05, H);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = mark; ctx.globalAlpha = 0.7;
    const spots = [[-0.5, -0.3], [-0.15, 0.15], [0.2, -0.45], [0.45, 0.1], [-0.3, 0.45], [0.05, -0.1], [0.6, -0.3]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      ctx.arc(fx * L, fy * H, Math.max(2, h * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = mark; ctx.globalAlpha = 0.45; ctx.lineWidth = Math.max(1, h * 0.03);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        ctx.beginPath();
        ctx.arc(-L * 0.6 + col * L * 0.26 + (row % 2) * L * 0.12, -H * 0.45 + row * H * 0.42, h * 0.17, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = mark; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(-L * 0.25, -H * 0.35, L * 0.34, H * 0.42, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(L * 0.42, H * 0.15, L * 0.2, H * 0.3, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'glow') {
    ctx.fillStyle = mark;
    ctx.shadowColor = mark; ctx.shadowBlur = h * 0.35;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.62 + i * L * 0.25, Math.sin(i * 1.7) * H * 0.3, Math.max(1.6, h * 0.055), 0, Math.PI * 2);
      ctx.fill();
    }
    // glowing lateral line
    ctx.strokeStyle = mark; ctx.lineWidth = Math.max(1.4, h * 0.045); ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(-L * 0.85, 0);
    ctx.quadraticCurveTo(0, -H * 0.18, L * 0.8, -H * 0.05);
    ctx.stroke();
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  }
  void body; void fin;
}

function drawSeahorse(ctx, sp, len, h) {
  const [body, belly, fin, mark] = sp.colors;
  const s = h / 60;
  ctx.strokeStyle = body; ctx.lineCap = 'round';
  ctx.lineWidth = 15 * s;
  ctx.beginPath();
  ctx.moveTo(6 * s, -26 * s);
  ctx.quadraticCurveTo(-8 * s, -6 * s, 2 * s, 10 * s);
  ctx.quadraticCurveTo(12 * s, 24 * s, -2 * s, 30 * s);
  ctx.quadraticCurveTo(-14 * s, 34 * s, -12 * s, 24 * s);
  ctx.stroke();
  ctx.strokeStyle = belly; ctx.lineWidth = 7 * s;
  ctx.beginPath();
  ctx.moveTo(9 * s, -18 * s);
  ctx.quadraticCurveTo(0, 0, 7 * s, 14 * s);
  ctx.stroke();
  // head + snout
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(10 * s, -28 * s, 10 * s, 8 * s, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = body; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(17 * s, -25 * s); ctx.lineTo(30 * s, -21 * s); ctx.stroke();
  // coronet + dorsal fin
  ctx.fillStyle = mark; ctx.shadowColor = mark; ctx.shadowBlur = 10 * s;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc((2 + i * 6) * s, (-38 + Math.abs(i - 1) * 3) * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = fin; ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.moveTo(-8 * s, -4 * s);
  ctx.quadraticCurveTo(-24 * s, -14 * s, -22 * s, 4 * s);
  ctx.quadraticCurveTo(-14 * s, 8 * s, -6 * s, 6 * s);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#101820';
  ctx.beginPath(); ctx.arc(13 * s, -30 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
  void len;
}

// Draw one fish centred at (x,y), facing right when flip=false.
// opts: {flip, wag (tail phase), silhouette, alpha, glow}
export function drawFish(ctx, sp, x, y, len, opts = {}) {
  const shapeH = { perch: 0.46, carp: 0.44, pike: 0.26, eel: 0.2, puffer: 0.78, seahorse: 0.9, sturgeon: 0.3, leviathan: 0.34 };
  const h = len * (shapeH[sp.shape] ?? 0.4);
  ctx.save();
  ctx.translate(x, y);
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.silhouette && sp.shape === 'seahorse') {
    drawSeahorse(ctx, { ...sp, colors: ['rgba(8,20,32,0.92)', 'rgba(8,20,32,0.92)', 'rgba(8,20,32,0.92)', 'rgba(8,20,32,0.92)'] }, len, h);
    ctx.restore();
    return;
  }
  if (opts.silhouette) {
    ctx.fillStyle = 'rgba(8,20,32,0.88)';
    tailPath(ctx, len, h, sp.shape, 0); ctx.fill();
    bodyPath(ctx, len, h, sp.shape); ctx.fill();
    ctx.restore();
    return;
  }
  if (sp.shape === 'seahorse') { drawSeahorse(ctx, sp, len, h); ctx.restore(); return; }

  const [body, , fin] = sp.colors;
  const wag = Math.sin(opts.wag ?? 0) * h * 0.16;
  // tail + dorsal fin behind the body
  ctx.fillStyle = fin; ctx.globalAlpha *= 0.92;
  tailPath(ctx, len, h, sp.shape, wag); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.05, -h * (sp.shape === 'leviathan' ? 0.95 : 0.72), len * 0.3, -h * 0.4);
  ctx.quadraticCurveTo(len * 0.05, -h * 0.3, -len * 0.18, -h * 0.42);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = opts.alpha ?? 1;

  // body with a soft vertical gradient
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(1, fin);
  bodyPath(ctx, len, h, sp.shape);
  ctx.fillStyle = grad;
  if (sp.pattern === 'glow') { ctx.shadowColor = sp.colors[3]; ctx.shadowBlur = h * 0.3; }
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.save();
  bodyPath(ctx, len, h, sp.shape);
  ctx.clip();
  drawPattern(ctx, sp, len, h);
  ctx.restore();

  // pectoral fin
  ctx.fillStyle = fin; ctx.globalAlpha *= 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, h * 0.12);
  ctx.quadraticCurveTo(len * 0.02, h * 0.52 + wag * 0.4, -len * 0.06, h * 0.3);
  ctx.quadraticCurveTo(len * 0.06, h * 0.08, len * 0.16, h * 0.12);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = opts.alpha ?? 1;

  // puffer spikes
  if (sp.shape === 'puffer') {
    ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.4, h * 0.035); ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const rx = Math.cos(a) * len * 0.4, ry = Math.sin(a) * h * 0.55;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(a) * h * 0.16, ry + Math.sin(a) * h * 0.16);
      ctx.stroke();
    }
  }
  // carp / sturgeon whiskers, lanternfish lure
  ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.2, h * 0.03); ctx.lineCap = 'round';
  if (sp.shape === 'carp' || sp.shape === 'sturgeon') {
    ctx.beginPath(); ctx.moveTo(len * 0.46, h * 0.14); ctx.quadraticCurveTo(len * 0.56, h * 0.3, len * 0.5, h * 0.44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(len * 0.44, h * 0.2); ctx.quadraticCurveTo(len * 0.5, h * 0.38, len * 0.42, h * 0.5); ctx.stroke();
  }
  if (sp.id === 'abyss-lanternfish') {
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -h * 0.42);
    ctx.quadraticCurveTo(len * 0.52, -h * 0.95, len * 0.66, -h * 0.7);
    ctx.stroke();
    ctx.fillStyle = '#ffe98a'; ctx.shadowColor = '#ffe98a'; ctx.shadowBlur = h * 0.4;
    ctx.beginPath(); ctx.arc(len * 0.66, -h * 0.68, h * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  // gill curve + eye + mouth
  ctx.strokeStyle = 'rgba(10,24,36,0.35)'; ctx.lineWidth = Math.max(1.2, h * 0.035);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#f8fbff';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, Math.max(2.4, h * 0.085), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#101820';
  ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.14, Math.max(1.4, h * 0.048), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(10,24,36,0.55)';
  ctx.beginPath();
  ctx.arc(len * 0.47, h * 0.06, h * 0.09, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}

export const fishLengthPx = (kg) => 46 + Math.min(150, Math.pow(kg, 0.55) * 52);
