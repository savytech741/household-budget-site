// Interaction test: click every nav link and exercise every control, checking
// the figures actually change. Run: NODE_PATH=~/workspace/makefun/node_modules node test-interactions.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./app', import.meta.url)));
const port = 8124;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = resolve(join(root, normalize(p)));
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  try { const s = statSync(file).size; res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'content-length': s }); createReadStream(file).pipe(res); }
  catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(port, '127.0.0.1', r));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const checks = [];
const check = (name, ok, detail = '') => { checks.push({ name, ok, detail }); console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); };

await page.goto(`http://127.0.0.1:${port}/#/`, { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });

// 1. Dashboard figures
const dash = await page.textContent('#app');
check('dashboard income $5,595.00', dash.includes('$5,595.00'));
check('dashboard spending $3,682.24', dash.includes('$3,682.24'));
check('dashboard left over $1,912.76', dash.includes('$1,912.76'));

// 2. Month navigation: back to October, figures change, then forward again
await page.click('#month-prev');
await page.waitForTimeout(200);
check('month label October 2026', (await page.textContent('#month-label')).includes('October 2026'));
const oct = await page.textContent('#app');
check('october income $5,400.00', oct.includes('$5,400.00'));
await page.click('#month-next');
await page.waitForTimeout(200);
check('month label back to November', (await page.textContent('#month-label')).includes('November 2026'));

// 3. All nav links load a heading
for (const [href, heading] of [['#/transactions', 'Transactions'], ['#/budgets', 'Budgets'], ['#/bills', 'Bills'], ['#/goals', 'Savings goals'], ['#/reports', 'Reports'], ['#/', 'at a glance']]) {
  await page.click(`a[href="${href}"]`);
  await page.waitForTimeout(200);
  check(`nav ${href} shows ${heading}`, (await page.textContent('#app')).includes(heading));
}

// 4. Reports: trend chart svg present with 6 month labels
await page.click('a[href="#/reports"]');
await page.waitForTimeout(200);
const svgCount = await page.locator('#app svg').count();
check('reports chart svg present', svgCount >= 1, `${svgCount} svg(s)`);

// 5. Transactions: add one, totals update
await page.click('a[href="#/transactions"]');
await page.waitForTimeout(200);
await page.fill('#tx-desc', 'Test bakery run');
await page.fill('#tx-amount', '12.50');
await page.click('#add-tx button[type=submit]');
await page.waitForTimeout(200);
const afterAdd = await page.textContent('#app');
check('added tx appears in list', afterAdd.includes('Test bakery run'));
check('spending total rose to $3,694.74', afterAdd.includes('$3,694.74'), 'after adding $12.50');

// 6. Filter: search narrows the list
await page.fill('#filter-q', 'bakery');
await page.waitForTimeout(300);
const filtered = await page.textContent('#app');
check('search filter shows 1 shown', filtered.includes('1 shown'));
check('search filter hides others', !filtered.includes('GreenMart'));

// 7. Delete the test transaction
await page.fill('#filter-q', '');
await page.waitForTimeout(300);
await page.click('[data-delete-tx]');
await page.waitForTimeout(200);
const afterDel = await page.textContent('#app');
check('deleted tx gone', !afterDel.includes('Test bakery run'));
check('spending total back to $3,682.24', afterDel.includes('$3,682.24'));

// 8. Budgets: raise Groceries to 700, bar updates
await page.click('a[href="#/budgets"]');
await page.waitForTimeout(200);
await page.fill('#budget-groceries', '700');
await page.click('.budget-form[data-category="groceries"] button[type=submit]');
await page.waitForTimeout(200);
const afterBudget = await page.textContent('#app');
check('groceries budget now $700.00', afterBudget.includes('Budget $700.00'));
check('groceries pct drops to 72%', afterBudget.includes('72% used'));

// 9. Bills: mark phone paid, then undo
await page.click('a[href="#/bills"]');
await page.waitForTimeout(200);
await page.click('[data-bill="phone"]');
await page.waitForTimeout(200);
const afterBill = await page.textContent('#app');
check('phone bill marked paid', afterBill.includes('8 of 8 bills paid'));
await page.click('[data-bill="phone"]');
await page.waitForTimeout(200);
check('phone bill undone', (await page.textContent('#app')).includes('7 of 8 bills paid'));

// 10. Goals: add $100 to emergency fund
await page.click('a[href="#/goals"]');
await page.waitForTimeout(200);
await page.fill('#goal-emergency', '100');
await page.click('.goal-form[data-goal="emergency"] button[type=submit]');
await page.waitForTimeout(200);
const afterGoal = await page.textContent('#app');
check('emergency fund now $4,250', afterGoal.includes('$4,250.00'));

// 11. Add a new goal and a new bill
await page.fill('#goal-name', 'Christmas presents');
await page.fill('#goal-target', '400');
await page.click('#add-goal button[type=submit]');
await page.waitForTimeout(200);
check('new goal appears', (await page.textContent('#app')).includes('Christmas presents'));
await page.click('a[href="#/bills"]');
await page.waitForTimeout(200);
await page.fill('#bill-name', 'Test water filter');
await page.fill('#bill-amount', '25');
await page.fill('#bill-day', '10');
await page.click('#add-bill button[type=submit]');
await page.waitForTimeout(200);
check('new bill appears', (await page.textContent('#app')).includes('Test water filter'));

// 12. Persistence: reload keeps the new goal
await page.reload({ waitUntil: 'networkidle' });
await page.click('a[href="#/goals"]');
await page.waitForTimeout(200);
check('new goal persists after reload', (await page.textContent('#app')).includes('Christmas presents'));

console.log('JS errors:', errors.length ? errors.join(' | ') : 'none');
const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `${failed.length} CHECKS FAILED` : 'ALL INTERACTION CHECKS PASSED');
await browser.close();
server.close();
process.exit(failed.length || errors.length ? 1 : 0);
