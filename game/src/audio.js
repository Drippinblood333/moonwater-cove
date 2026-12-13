// Moonwater Cove — every sound is synthesised with WebAudio: cast whoosh,
// splash, the bite plink, reel clicks under strain, and the catch chime.
// No audio files, no network. Created lazily on the first user gesture.

let ctx = null;
let master = null;

export function ensureAudio(state) {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = state.muted ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}

export function setMuted(state) {
  if (master) master.gain.value = state.muted ? 0 : 0.5;
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol, filterFreq, delay = 0, type = 'lowpass') {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type; filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 0.12, 1800, 0, 'bandpass'); },
  splash(big = false) { noise(big ? 0.5 : 0.3, big ? 0.3 : 0.18, 900); tone(320, 0.18, 'sine', 0.08, 140); },
  nibble() { tone(880, 0.07, 'sine', 0.06, 660); },
  bite() { tone(1320, 0.12, 'triangle', 0.22); tone(1760, 0.16, 'triangle', 0.2, null, 0.09); noise(0.25, 0.2, 1100); },
  hook() { tone(520, 0.14, 'triangle', 0.2, 980); },
  reelClick(strain) { tone(1800 + strain * 900, 0.03, 'square', 0.03 + strain * 0.05); },
  creak() { tone(140, 0.3, 'sawtooth', 0.05, 90); },
  snap() { noise(0.15, 0.3, 3000, 0, 'highpass'); tone(900, 0.3, 'sine', 0.15, 200, 0.03); },
  escape() { tone(620, 0.4, 'sine', 0.14, 240); noise(0.4, 0.15, 800, 0.05); },
  catchFish(rare) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => tone(f, 0.28, 'triangle', 0.18, null, i * 0.09));
    if (rare) [1319, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.16, null, 0.36 + i * 0.12));
    noise(0.45, 0.22, 1000);
  },
  coin() { tone(1568, 0.09, 'square', 0.06); tone(2093, 0.16, 'square', 0.06, null, 0.07); },
  quest() { [784, 988, 1175].forEach((f, i) => tone(f, 0.22, 'triangle', 0.15, null, i * 0.08)); },
  ui() { tone(740, 0.06, 'triangle', 0.08); },
  denied() { tone(220, 0.16, 'square', 0.07, 180); },
};
