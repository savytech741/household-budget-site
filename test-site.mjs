// Test + screenshot the budget site with Playwright (Chromium bundled with it).
// Usage: node test-site.mjs [port] — serves app/ itself, no external server needed.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./app', import.meta.url)));
const shotsDir = resolve(fileURLToPath(new URL('./screenshots', import.meta.url)));
const port = Number(process.argv[2] || 8123);

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = resolve(join(root, normalize(p)));
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  try {
    const size = statSync(file).size;
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'content-length': size });
    createReadStream(file).pipe(res);
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise((r) => server.listen(port, '127.0.0.1', r));
console.log('serving on', port);

const browser = await chromium.launch();
const results = [];
async function shot(name, path, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(`http://127.0.0.1:${port}/${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const file = join(shotsDir, name);
  await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
  const size = statSync(file).size;
  console.log(`shot ${name} ${width}x${height} ${size} bytes errors=${errors.length}`, errors.join(' | '));
  results.push({ name, size, errors });
  await page.close();
}

await shot('1-dashboard.jpg', '#/', 1280, 800);
await shot('2-transactions.jpg', '#/transactions', 1280, 800);
await shot('3-budgets.jpg', '#/budgets', 1280, 800);
await shot('4-dashboard-phone.jpg', '#/', 390, 844);
await browser.close();
server.close();
const bad = results.filter((r) => r.errors.length || r.size > 262144);
console.log(bad.length ? 'PROBLEMS: ' + JSON.stringify(bad) : 'ALL SHOTS OK');
process.exit(bad.length ? 1 : 0);
