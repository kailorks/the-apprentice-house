// Opens the game in headless Chrome over the DevTools protocol: used to photograph it and to play it with real keys.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME = resolve(fileURLToPath(new URL('../game', import.meta.url)));
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
export const rest = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openTheHouse(width = 1280, height = 800) {
  const troubles = [], server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = join(GAME, path === '/' ? 'index.html' : path);
    if (!file.startsWith(GAME) || !existsSync(file) || !statSync(file).isFile()) {
      troubles.push(`missing ${path}`);
      return res.writeHead(404).end();
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const profile = mkdtempSync(join(tmpdir(), 'nan-')), port = 9500 + Math.floor(Math.random() * 400);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, '--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-first-run', '--hide-scrollbars', '--force-device-scale-factor=1', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let address;
  for (let i = 0; i < 100 && !address; i++) {
    await rest(120);
    address = (await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => [])).find((t) => t.type === 'page')?.webSocketDebuggerUrl;
  }
  const socket = new WebSocket(address), waiting = new Map();
  await new Promise((r) => (socket.onopen = r));
  let id = 0;
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    waiting.get(m.id)?.(m);
    waiting.delete(m.id);
    if (m.method === 'Runtime.exceptionThrown') troubles.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) troubles.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((ok) => {
    waiting.set(++id, ok);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const run = async (expression) => {
    const { result } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  return {
    troubles, run,
    go: (query = '') => send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${query}` }),
    async until(test, seconds = 30) {
      for (let i = 0; i < seconds * 10; i++) {
        if (await run(test).catch(() => false)) return true;
        await rest(100);
      }
      return false;
    },
    async photograph(quality) {
      const { result } = await send('Page.captureScreenshot', { format: 'jpeg', quality });
      return Buffer.from(result.data, 'base64');
    },
    key: (code, down) => send('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', code, key: code.replace(/^Key/, '').toLowerCase() }),
    mouse: (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }),
    async close() {
      socket.close();
      chrome.kill();
      server.close();
      await rest(250);
      try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome still has hold of it */ }
    },
  };
}
