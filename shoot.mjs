// Moonwater Cove — screenshot + play-test tool.
// Usage: node shoot.mjs <baseUrl> <outDir>
// Takes the four staged shots in shots.json at 1280x720 via CDP, then
// play-tests the real game end to end (charge, cast, wait for the bite,
// hook, fight the tension bar, land or lose the fish) and fails loudly
// on any console error. The play-test frame goes to /tmp, not the entry.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [base, outDir] = process.argv.slice(2);
const CANDIDATES = [
  process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
  process.env.HOME + '/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
];
const CHROME = CANDIDATES.find((p) => existsSync(p));
if (!CHROME) { console.error('no chromium found'); process.exit(1); }
const PORT = 9341;
const chrome = spawn(CHROME, [
  '--headless', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`, '--window-size=1280,720', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

async function wsUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      let res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
      if (!res.ok) res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`);
      const j = await res.json();
      if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('chrome devtools not up');
}

let msgId = 0;
const pending = new Map();
let ws;
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evalJs(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result?.value;
}
async function shot(url, file) {
  await send('Page.navigate', { url });
  for (let i = 0; i < 50; i++) {
    if (await evalJs('window.__shotReady === true')) break;
    await sleep(120);
  }
  await sleep(350);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
  writeFileSync(file, Buffer.from(data, 'base64'));
  console.log(file);
}
async function key(code, keyName, type) {
  await send('Input.dispatchKeyEvent', { type, code, key: keyName });
}
const tap = async (code, keyName) => { await key(code, keyName, 'keyDown'); await sleep(90); await key(code, keyName, 'keyUp'); };

try {
  ws = new WebSocket(await wsUrl());
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      if (m.error) p.reject(new Error(JSON.stringify(m.error))); else p.resolve(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push('exception: ' + JSON.stringify(m.params).slice(0, 300));
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push('console: ' + JSON.stringify(m.params.args).slice(0, 300));
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      errors.push('log: ' + m.params.entry.text);
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  mkdirSync(outDir, { recursive: true });
  const shots = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));
  for (const s of shots) await shot(`${base}/index.html${s.query}`, `${outDir}/${s.name}`);

  // ---- real play-test: cast, bite, hook, fight, land ----
  await send('Page.navigate', { url: `${base}/index.html?seed=42` });
  await sleep(900);
  const mode = () => evalJs('window.__moonwater.state.mode');
  console.log('playtest start mode:', await mode());
  await key('Space', ' ', 'keyDown');       // charge
  await sleep(950);
  await key('Space', ' ', 'keyUp');         // release -> cast deep-ish
  await sleep(1200);
  console.log('after cast mode:', await mode());
  let hooked = false;
  for (let i = 0; i < 160; i++) {           // wait for the bite, then strike
    const m = await mode();
    if (m === 'bite') { await tap('Space', ' '); hooked = true; break; }
    if (m === 'reeling') { hooked = true; break; }
    await sleep(120);
  }
  console.log('hooked:', hooked, 'mode:', await mode());
  // Fight: hold while tension is safe, release in the red, lean vs run.
  let holding = false;
  const setHold = async (want) => {
    if (want === holding) return;
    holding = want;
    await key('Space', ' ', want ? 'keyDown' : 'keyUp');
  };
  for (let i = 0; i < 420; i++) {
    const s = await evalJs(`(() => { const st = window.__moonwater.state;
      return { mode: st.mode, tension: st.reel?.tension ?? 0, distance: st.reel?.distance ?? 0,
               surge: st.reel?.surge ?? 0, telegraph: st.reel?.telegraph ?? 0,
               dir: st.reel?.fishDir ?? 0, catches: st.totalCatches, coins: st.coins }; })()`);
    if (s.mode !== 'reeling') { console.log('fight ended:', JSON.stringify(s)); break; }
    await setHold(s.tension < 72 && s.surge <= 0);
    await sleep(110);
  }
  await setHold(false);
  const final = await evalJs(`(() => { const st = window.__moonwater.state;
    return { mode: st.mode, catches: st.totalCatches, coins: st.coins,
             log: st.log.map(e => e.species.name + ' ' + e.kg + 'kg +' + e.value),
             status: document.getElementById('status').textContent }; })()`);
  console.log('playtest final:', JSON.stringify(final));
  // overlays + spot lock + pause smoke test
  await tap('KeyL', 'l'); await sleep(250);
  console.log('guide overlay:', await evalJs('window.__moonwater.state.overlay'));
  await tap('Escape', 'Escape'); await sleep(150);
  await tap('KeyB', 'b'); await sleep(250);
  console.log('shop overlay:', await evalJs('window.__moonwater.state.overlay'));
  await tap('Escape', 'Escape'); await sleep(150);
  await tap('Digit3', '3'); await sleep(250);
  console.log('locked spot stays:', await evalJs('window.__moonwater.state.spot'));
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
  writeFileSync('/tmp/moonwater-live.jpg', Buffer.from(data, 'base64'));
  console.log('/tmp/moonwater-live.jpg (live play-test, not a submission shot)');
  if (errors.length) { console.error('CONSOLE ERRORS:', errors); process.exitCode = 2; }
  else console.log('console errors: none');
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill('SIGTERM');
}
