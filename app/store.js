// Store: the household's data, saved in this browser only, plus every calculation
// the views need (monthly totals, category spend, bill and goal state).
import {
  CATEGORIES, DEFAULT_BUDGETS, SEED_TRANSACTIONS, SEED_BILLS, SEED_GOALS,
  MONTHLY_SUMMARY, CURRENT_MONTH,
} from './data.js';

const STORAGE_KEY = 'hearth-home-budget-v1';

function loadSeed() {
  return {
    transactions: structuredClone(SEED_TRANSACTIONS),
    budgets: { ...DEFAULT_BUDGETS },
    bills: structuredClone(SEED_BILLS),
    goals: structuredClone(SEED_GOALS),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && parsed.budgets && parsed.bills && parsed.goals) {
        return parsed;
      }
    }
  } catch { /* corrupted storage: fall through to the seed */ }
  const seed = loadSeed();
  saveState(seed);
  return seed;
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const seed = loadSeed();
  saveState(seed);
  return seed;
}

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || { id, name: id, color: '#8a8a7a' };

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function monthName(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shortMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function transactionsForMonth(state, ym) {
  return state.transactions
    .filter((t) => t.date.startsWith(ym))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(state, ym) {
  const rows = transactionsForMonth(state, ym);
  let income = 0;
  let spending = 0;
  for (const t of rows) {
    if (t.kind === 'in') income += t.amount;
    else spending += t.amount;
  }
  return { income, spending, left: income - spending, count: rows.length };
}

export function categorySpend(state, ym) {
  const spend = {};
  for (const c of CATEGORIES) spend[c.id] = 0;
  for (const t of transactionsForMonth(state, ym)) {
    if (t.kind !== 'out') continue;
    spend[t.category] = (spend[t.category] || 0) + t.amount;
  }
  return spend;
}

export function totalBudget(state) {
  return Object.values(state.budgets).reduce((a, b) => a + b, 0);
}

export function budgetStatus(spent, budget) {
  if (budget <= 0) return { pct: 0, state: 'ok' };
  const pct = (spent / budget) * 100;
  return { pct, state: pct > 100 ? 'over' : pct >= 85 ? 'warn' : 'ok' };
}

// Monthly income vs spending, computed from real transactions where we have them,
// falling back to the recorded summaries for earlier months.
export function monthlyTrend(state) {
  const byMonth = new Map();
  for (const t of state.transactions) {
    const ym = t.date.slice(0, 7);
    if (!byMonth.has(ym)) byMonth.set(ym, { month: ym, income: 0, spending: 0 });
    const row = byMonth.get(ym);
    if (t.kind === 'in') row.income += t.amount;
    else row.spending += t.amount;
  }
  for (const m of MONTHLY_SUMMARY) {
    if (!byMonth.has(m.month)) byMonth.set(m.month, { ...m });
  }
  return [...byMonth.values()].sort((a, b) => (a.month < b.month ? -1 : 1));
}

export function upcomingBills(state) {
  return [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
}

export function billsDueTotal(state) {
  return state.bills.filter((b) => !b.paid).reduce((a, b) => a + b.amount, 0);
}

export function goalsTotal(state) {
  const saved = state.goals.reduce((a, g) => a + g.saved, 0);
  const target = state.goals.reduce((a, g) => a + g.target, 0);
  return { saved, target };
}

export function addTransaction(state, { date, description, category, amount, kind }) {
  const id = `${date}-${Date.now().toString(36)}`;
  state.transactions.push({ id, date, description, category, amount: Number(amount), kind });
  saveState(state);
  return id;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setBudget(state, categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Number(amount) || 0);
  saveState(state);
}

export function setBillPaid(state, billId, paid) {
  const bill = state.bills.find((b) => b.id === billId);
  if (bill) {
    bill.paid = paid;
    bill.note = paid ? 'Marked paid' : 'Due ' + bill.dueDay + ' Dec — pay by bank transfer';
    saveState(state);
  }
}

export function addBill(state, { name, amount, dueDay }) {
  state.bills.push({
    id: 'bill-' + Date.now().toString(36),
    name, amount: Number(amount), dueDay: Number(dueDay),
    autopay: false, paid: false, note: 'Due ' + dueDay + ' Dec',
  });
  saveState(state);
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (goal) {
    goal.saved = Math.min(goal.target, goal.saved + Number(amount));
    saveState(state);
  }
}

export function addGoal(state, { name, target }) {
  state.goals.push({
    id: 'goal-' + Date.now().toString(36),
    name, target: Number(target), saved: 0,
    note: 'A new goal for the household.',
  });
  saveState(state);
}

export { CURRENT_MONTH };
