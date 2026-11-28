// Views: one render function per page. Each returns HTML for #app; main.js
// wires the controls afterwards. All figures come from the store.
import { CATEGORIES, HOUSEHOLD } from './data.js';
import {
  money, monthName, shortMonth, monthTotals, categorySpend, budgetStatus,
  totalBudget, monthlyTrend, upcomingBills, billsDueTotal, goalsTotal,
  transactionsForMonth, categoryById,
} from './store.js';
import { donutChart, trendChart } from './charts.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function categoryOptions(selected = '') {
  return CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.name}</option>`).join('');
}

function budgetBars(state, ym, limit = 0) {
  const spend = categorySpend(state, ym);
  const rows = CATEGORIES.map((c) => {
    const spent = spend[c.id] || 0;
    const budget = state.budgets[c.id] || 0;
    const { pct, state: st } = budgetStatus(spent, budget);
    return { c, spent, budget, pct, st };
  }).sort((a, b) => b.spent - a.spent);
  const shown = limit ? rows.slice(0, limit) : rows;
  return shown.map(({ c, spent, budget, pct, st }) => `
    <div class="cat-row">
      <div class="bar-row"><span><b>${c.name}</b></span><span>${money(spent)} of ${money(budget)}</span></div>
      <div class="bar" role="progressbar" aria-valuenow="${Math.round(Math.min(pct, 100))}" aria-valuemin="0" aria-valuemax="100" aria-label="${c.name} budget used"><i class="${st === 'over' ? 'over' : st === 'warn' ? 'warn' : ''}" style="width:${Math.min(pct, 100).toFixed(1)}%"></i></div>
      <div class="small muted">${pct.toFixed(0)}% used${st === 'over' ? ' — over budget' : st === 'warn' ? ' — nearly there' : ''}</div>
    </div>`).join('');
}

function recentRows(state, ym, n = 6) {
  return transactionsForMonth(state, ym).slice(0, n).map((t) => `
    <tr>
      <td>${t.date.slice(5)}</td>
      <td>${esc(t.description)}<div class="desc-sub">${categoryById(t.category).name}</div></td>
      <td class="num ${t.kind === 'in' ? 'amount-in' : 'amount-out'}">${t.kind === 'in' ? '+' : '−'}${money(t.amount)}</td>
    </tr>`).join('');
}

export function viewDashboard(state, ym) {
  const totals = monthTotals(state, ym);
  const spend = categorySpend(state, ym);
  const saved = spend.savings || 0;
  const rate = totals.income > 0 ? (saved / totals.income) * 100 : 0;
  const over = CATEGORIES.filter((c) => (spend[c.id] || 0) > (state.budgets[c.id] || 0));
  const slices = CATEGORIES
    .map((c) => ({ label: c.name, value: spend[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const unpaid = upcomingBills(state).filter((b) => !b.paid);
  const goals = goalsTotal(state);
  return `
  <div class="pagehead">
    <div><h1>${monthName(ym)} at a glance</h1>
    <p>Income, spending and savings for the ${esc(HOUSEHOLD.name)} — Daniel's salary, Priya's freelance work, and everything the household spends.</p></div>
  </div>
  ${over.length
    ? `<div class="callout"><b>${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over budget:</b> ${over.map((c) => c.name).join(', ')}. See <a href="#/budgets">Budgets</a> to adjust.</div>`
    : `<div class="callout good"><b>On track.</b> Every category is inside its budget for ${monthName(ym)} — ${money(totals.left)} is still unspent.</div>`}
  <div class="grid cols-4" style="margin-bottom:1rem">
    <div class="card stat"><div class="label">Income</div><div class="value pos">${money(totals.income)}</div><div class="sub">Salary, freelance &amp; refunds</div></div>
    <div class="card stat"><div class="label">Spending</div><div class="value">${money(totals.spending)}</div><div class="sub">Across ${CATEGORIES.filter((c) => (spend[c.id] || 0) > 0).length} categories</div></div>
    <div class="card stat"><div class="label">Left over</div><div class="value ${totals.left < 0 ? 'neg' : 'pos'}">${money(totals.left)}</div><div class="sub">${totals.left >= 0 ? 'Unspent this month' : 'More spent than earned'}</div></div>
    <div class="card stat"><div class="label">Saved</div><div class="value pos">${money(saved)}</div><div class="sub">${rate.toFixed(1)}% of income set aside</div></div>
  </div>
  <div class="grid cols-2wide" style="margin-bottom:1rem">
    <div class="card">
      <h2>Where the money went</h2>
      <div class="chart-wrap">
        ${donutChart(slices)}
        <ul class="legend">
          ${slices.slice(0, 7).map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<span class="amt">${money(s.value)}</span></li>`).join('')}
        </ul>
      </div>
      <p class="hint">Housing is the biggest share, as usual — rent is fixed at ${money(state.budgets.housing)} a month.</p>
    </div>
    <div class="card">
      <h2>Budgets this month</h2>
      ${budgetBars(state, ym, 5)}
      <p style="margin-top:.7rem"><a href="#/budgets">See all budgets →</a></p>
    </div>
  </div>
  <div class="grid cols-2">
    <div class="card">
      <h2>Recent transactions</h2>
      <table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead>
      <tbody>${recentRows(state, ym)}</tbody></table>
      <p style="margin-top:.7rem"><a href="#/transactions">All ${totals.count} transactions →</a></p>
    </div>
    <div class="card">
      <h2>Coming up</h2>
      ${unpaid.length
        ? `<p><b>${money(billsDueTotal(state))}</b> still to pay before the month ends:</p>` + unpaid.map((b) => `
          <div class="bill-row"><div class="who"><b>${esc(b.name)}</b><span>Due ${b.dueDay} December · ${esc(b.note)}</span></div><b>${money(b.amount)}</b></div>`).join('')
        : `<p class="hint">Every bill for this month is paid. Nothing is due.</p>`}
      <p style="margin-top:.7rem"><a href="#/bills">All bills →</a></p>
      <h2 style="margin-top:1rem">Savings goals</h2>
      <p>${money(goals.saved)} saved towards ${money(goals.target)} across ${state.goals.length} goals.</p>
      <p><a href="#/goals">See the goals →</a></p>
    </div>
  </div>`;
}

export function viewTransactions(state, ym, filter = {}) {
  let rows = transactionsForMonth(state, ym);
  const { q = '', cat = '', kind = '' } = filter;
  if (cat) rows = rows.filter((t) => t.category === cat);
  if (kind) rows = rows.filter((t) => t.kind === kind);
  if (q) rows = rows.filter((t) => t.description.toLowerCase().includes(q.toLowerCase()));
  const totals = monthTotals(state, ym);
  return `
  <div class="pagehead">
    <div><h1>Transactions — ${monthName(ym)}</h1>
    <p>${totals.count} transactions: ${money(totals.income)} in, ${money(totals.spending)} out. Add a new one below — the totals and the dashboard update at once.</p></div>
  </div>
  <div class="card" style="margin-bottom:1rem">
    <h2>Add a transaction</h2>
    <form id="add-tx" data-month="${ym}">
      <div class="form-row">
        <div class="field"><label for="tx-date">Date</label><input type="date" id="tx-date" name="date" value="${ym}-28" required></div>
        <div class="field"><label for="tx-kind">Type</label>
          <select id="tx-kind" name="kind"><option value="out">Spending</option><option value="in">Income</option></select></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="tx-desc">Description</label><input type="text" id="tx-desc" name="description" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></div>
        <div class="field"><label for="tx-cat">Category</label><select id="tx-cat" name="category">${categoryOptions('groceries')}</select></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="tx-amount">Amount ($)</label><input type="number" id="tx-amount" name="amount" min="0.01" step="0.01" placeholder="0.00" required></div>
        <div class="field"><label>&nbsp;</label><button class="btn" type="submit">Add transaction</button></div>
      </div>
    </form>
  </div>
  <div class="card">
    <div class="toolbar">
      <input type="text" id="filter-q" placeholder="Search descriptions…" value="${esc(q)}" aria-label="Search transactions">
      <select id="filter-cat" aria-label="Filter by category"><option value="">All categories</option>${categoryOptions(cat)}</select>
      <select id="filter-kind" aria-label="Filter by type">
        <option value="">All</option><option value="out"${kind === 'out' ? ' selected' : ''}>Spending only</option><option value="in"${kind === 'in' ? ' selected' : ''}>Income only</option>
      </select>
      <span class="spacer"></span><span class="muted small">${rows.length} shown</span>
    </div>
    ${rows.length ? `<table>
      <thead><tr><th>Date</th><th>What</th><th class="hide-phone">Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${rows.map((t) => `
        <tr>
          <td>${t.date.slice(5)}</td>
          <td>${esc(t.description)}</td>
          <td class="hide-phone"><span class="tag">${categoryById(t.category).name}</span></td>
          <td class="num ${t.kind === 'in' ? 'amount-in' : 'amount-out'}">${t.kind === 'in' ? '+' : '−'}${money(t.amount)}</td>
          <td><button class="icon-btn" type="button" data-delete-tx="${t.id}" aria-label="Delete ${esc(t.description)}">Delete</button></td>
        </tr>`).join('')}</tbody></table>`
      : `<p class="empty">No transactions match. Try clearing the search or the filters.</p>`}
  </div>`;
}

export function viewBudgets(state, ym) {
  const spend = categorySpend(state, ym);
  const totalSpent = Object.values(spend).reduce((a, b) => a + b, 0);
  const total = totalBudget(state);
  return `
  <div class="pagehead">
    <div><h1>Budgets — ${monthName(ym)}</h1>
    <p>One monthly limit per category. Change any limit and the bars and the dashboard follow it. Total budget ${money(total)} against ${money(totalSpent)} spent so far.</p></div>
  </div>
  <div class="grid cols-2">
  ${CATEGORIES.map((c) => {
    const spent = spend[c.id] || 0;
    const budget = state.budgets[c.id] || 0;
    const { pct, state: st } = budgetStatus(spent, budget);
    const remaining = budget - spent;
    return `<div class="card">
      <h2>${c.name}</h2>
      <div class="bar-row"><span><b>${money(spent)}</b> spent</span><span>Budget ${money(budget)}</span></div>
      <div class="bar" role="progressbar" aria-valuenow="${Math.round(Math.min(pct, 100))}" aria-valuemin="0" aria-valuemax="100" aria-label="${c.name} budget used"><i class="${st === 'over' ? 'over' : st === 'warn' ? 'warn' : ''}" style="width:${Math.min(pct, 100).toFixed(1)}%"></i></div>
      <p class="small" style="margin:.5rem 0 .8rem">
        <span class="pill ${st === 'over' ? 'over' : st === 'warn' ? 'warn' : 'ok'}">${pct.toFixed(0)}% used</span>
        &nbsp;${remaining >= 0 ? money(remaining) + ' left' : money(-remaining) + ' over budget'}</p>
      <form class="budget-form" data-category="${c.id}">
        <div class="form-row" style="grid-template-columns: 1fr auto">
          <div class="field" style="margin:0"><label for="budget-${c.id}">Monthly limit ($)</label>
          <input type="number" id="budget-${c.id}" name="amount" min="0" step="1" value="${budget}" required></div>
          <div class="field" style="margin:0"><label>&nbsp;</label><button class="btn small" type="submit">Save</button></div>
        </div>
      </form>
    </div>`;
  }).join('')}
  </div>`;
}

export function viewBills(state) {
  const bills = upcomingBills(state);
  const due = billsDueTotal(state);
  const paidCount = bills.filter((b) => b.paid).length;
  return `
  <div class="pagehead">
    <div><h1>Bills &amp; regular payments</h1>
    <p>${paidCount} of ${bills.length} bills paid this month. ${money(due)} still to pay. Mark a bill paid when the money leaves the account — it appears in Transactions too.</p></div>
  </div>
  <div class="grid cols-2">
    <div class="card">
      <h2>This month's bills</h2>
      ${bills.map((b) => `
        <div class="bill-row">
          <div class="who"><b>${esc(b.name)}</b><span>Due the ${b.dueDay}th · ${b.autopay ? 'Direct debit' : 'Pay manually'} · ${esc(b.note)}</span></div>
          <div style="display:flex;align-items:center;gap:.6rem">
            <b>${money(b.amount)}</b>
            <span class="pill ${b.paid ? 'paid' : 'due'}">${b.paid ? 'Paid' : 'Due'}</span>
            <button class="btn small ${b.paid ? 'secondary' : ''}" type="button" data-bill="${b.id}" data-paid="${b.paid ? '0' : '1'}">${b.paid ? 'Undo' : 'Mark paid'}</button>
          </div>
        </div>`).join('')}
    </div>
    <div class="card">
      <h2>Add a bill</h2>
      <form id="add-bill">
        <div class="field"><label for="bill-name">Bill name</label><input type="text" id="bill-name" name="name" placeholder="e.g. Mobile phones" required maxlength="60"></div>
        <div class="form-row">
          <div class="field"><label for="bill-amount">Amount ($)</label><input type="number" id="bill-amount" name="amount" min="0.01" step="0.01" placeholder="0.00" required></div>
          <div class="field"><label for="bill-day">Due day of month</label><input type="number" id="bill-day" name="dueDay" min="1" max="28" value="15" required></div>
        </div>
        <button class="btn" type="submit">Add bill</button>
      </form>
      <h2 style="margin-top:1.2rem">How the household pays</h2>
      <p class="small">Rent, gym, streaming, broadband and car insurance go out by direct debit, so they are never late. Electricity, water and the phones are paid by hand — the dates above are when each one falls due.</p>
    </div>
  </div>`;
}

export function viewGoals(state) {
  const { saved, target } = goalsTotal(state);
  return `
  <div class="pagehead">
    <div><h1>Savings goals</h1>
    <p>${money(saved)} saved towards ${money(target)} in total — ${target > 0 ? ((saved / target) * 100).toFixed(0) : 0}% of the way there. Add money whenever there is some to spare.</p></div>
  </div>
  <div class="grid cols-2">
  ${state.goals.map((g) => {
    const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
    return `<div class="card">
      <h2>${esc(g.name)}</h2>
      <p class="small muted">${esc(g.note)}</p>
      <div class="bar-row"><span><b>${money(g.saved)}</b> saved</span><span>Target ${money(g.target)}</span></div>
      <div class="bar" role="progressbar" aria-valuenow="${Math.round(Math.min(pct, 100))}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(g.name)} progress"><i style="width:${Math.min(pct, 100).toFixed(1)}%"></i></div>
      <p class="small" style="margin:.5rem 0 .8rem">${pct.toFixed(0)}% there · ${money(Math.max(g.target - g.saved, 0))} to go</p>
      <form class="goal-form" data-goal="${g.id}">
        <div class="form-row" style="grid-template-columns: 1fr auto">
          <div class="field" style="margin:0"><label for="goal-${g.id}">Add money ($)</label>
          <input type="number" id="goal-${g.id}" name="amount" min="1" step="1" placeholder="50" required></div>
          <div class="field" style="margin:0"><label>&nbsp;</label><button class="btn small" type="submit">Add to goal</button></div>
        </div>
      </form>
    </div>`;
  }).join('')}
    <div class="card">
      <h2>Start a new goal</h2>
      <form id="add-goal">
        <div class="field"><label for="goal-name">Goal name</label><input type="text" id="goal-name" name="name" placeholder="e.g. Christmas presents" required maxlength="60"></div>
        <div class="field"><label for="goal-target">Target amount ($)</label><input type="number" id="goal-target" name="target" min="1" step="1" placeholder="500" required></div>
        <button class="btn" type="submit">Add goal</button>
      </form>
    </div>
  </div>`;
}

export function viewReports(state, ym) {
  const trend = monthlyTrend(state).map((m) => ({ ...m, label: shortMonth(m.month) }));
  const spend = categorySpend(state, ym);
  const totals = monthTotals(state, ym);
  const rows = CATEGORIES
    .map((c) => ({ c, spent: spend[c.id] || 0, budget: state.budgets[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent);
  const avgSpending = trend.reduce((a, m) => a + m.spending, 0) / trend.length;
  const best = [...trend].sort((a, b) => (a.income - a.spending) - (b.income - b.spending)).pop();
  return `
  <div class="pagehead">
    <div><h1>Reports</h1>
    <p>Six months of income against spending, and where ${monthName(ym)}'s money went. Average spending over the six months is ${money(avgSpending)} a month.</p></div>
  </div>
  <div class="card" style="margin-bottom:1rem">
    <h2>Income vs spending — last six months</h2>
    ${trendChart(trend)}
  </div>
  <div class="grid cols-2">
    <div class="card">
      <h2>${monthName(ym)} by category</h2>
      <table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th class="num">Left</th></tr></thead>
      <tbody>${rows.map(({ c, spent, budget }) => `
        <tr><td>${c.name}</td><td class="num">${money(spent)}</td><td class="num">${money(budget)}</td>
        <td class="num" style="color:${budget - spent < 0 ? '#b3402e' : '#1d4d3b'}">${money(budget - spent)}</td></tr>`).join('')}
        <tr><td><b>Total</b></td><td class="num"><b>${money(totals.spending)}</b></td><td class="num"><b>${money(totalBudget(state))}</b></td><td class="num"><b>${money(totalBudget(state) - totals.spending)}</b></td></tr>
      </tbody></table>
    </div>
    <div class="card">
      <h2>Month by month</h2>
      <table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Kept</th></tr></thead>
      <tbody>${trend.map((m) => `
        <tr><td>${monthName(m.month)}</td><td class="num">${money(m.income)}</td><td class="num">${money(m.spending)}</td>
        <td class="num" style="color:${m.income - m.spending < 0 ? '#b3402e' : '#1d4d3b'}">${money(m.income - m.spending)}</td></tr>`).join('')}
      </tbody></table>
      <p style="margin-top:.8rem">Best month for keeping money: <b>${monthName(best.month)}</b> — ${money(best.income - best.spending)} kept. Spending has fallen for three months in a row while income has risen.</p>
      <p><a href="#/transactions">Look at the transactions behind these figures →</a></p>
    </div>
  </div>`;
}
