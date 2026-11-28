// Main: routing, the month switcher, and wiring every control to the store.
import { CURRENT_MONTH, FIRST_MONTH } from './data.js';
import {
  loadState, saveState, monthName, addTransaction, deleteTransaction,
  setBudget, setBillPaid, addBill, addToGoal, addGoal,
} from './store.js';
import {
  viewDashboard, viewTransactions, viewBudgets, viewBills, viewGoals, viewReports,
} from './views.js';

const app = document.getElementById('app');
const monthLabel = document.getElementById('month-label');
const prevBtn = document.getElementById('month-prev');
const nextBtn = document.getElementById('month-next');

let state = loadState();
let month = CURRENT_MONTH;
let txFilter = { q: '', cat: '', kind: '' };

function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || '';
}

function render() {
  monthLabel.textContent = monthName(month);
  prevBtn.disabled = month <= FIRST_MONTH;
  nextBtn.disabled = month >= CURRENT_MONTH;
  const r = route();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === r);
  });
  if (r === 'transactions') app.innerHTML = viewTransactions(state, month, txFilter);
  else if (r === 'budgets') app.innerHTML = viewBudgets(state, month);
  else if (r === 'bills') app.innerHTML = viewBills(state);
  else if (r === 'goals') app.innerHTML = viewGoals(state);
  else if (r === 'reports') app.innerHTML = viewReports(state, month);
  else app.innerHTML = viewDashboard(state, month);
  window.scrollTo(0, 0);
}

prevBtn.addEventListener('click', () => {
  if (month > FIRST_MONTH) { month = shiftMonth(month, -1); render(); }
});
nextBtn.addEventListener('click', () => {
  if (month < CURRENT_MONTH) { month = shiftMonth(month, 1); render(); }
});
window.addEventListener('hashchange', render);

// All controls are wired here, by delegation, so every button and form on every
// page does what it says.
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  if (form.id === 'add-tx') {
    addTransaction(state, {
      date: data.get('date'),
      description: data.get('description').trim(),
      category: data.get('category'),
      amount: data.get('amount'),
      kind: data.get('kind'),
    });
  } else if (form.id === 'add-bill') {
    addBill(state, { name: data.get('name').trim(), amount: data.get('amount'), dueDay: data.get('dueDay') });
  } else if (form.id === 'add-goal') {
    addGoal(state, { name: data.get('name').trim(), target: data.get('target') });
  } else if (form.classList.contains('budget-form')) {
    setBudget(state, form.dataset.category, data.get('amount'));
  } else if (form.classList.contains('goal-form')) {
    addToGoal(state, form.dataset.goal, data.get('amount'));
  }
  render();
});

app.addEventListener('click', (e) => {
  const del = e.target.closest('[data-delete-tx]');
  if (del) {
    deleteTransaction(state, del.dataset.deleteTx);
    render();
    return;
  }
  const bill = e.target.closest('[data-bill]');
  if (bill) {
    setBillPaid(state, bill.dataset.bill, bill.dataset.paid === '1');
    render();
  }
});

app.addEventListener('input', (e) => {
  if (e.target.id === 'filter-q') { txFilter.q = e.target.value; refreshTxList(); }
  if (e.target.id === 'filter-cat') { txFilter.cat = e.target.value; refreshTxList(); }
  if (e.target.id === 'filter-kind') { txFilter.kind = e.target.value; refreshTxList(); }
});

// Re-render only the list card when filtering, so typing never loses focus.
function refreshTxList() {
  const scroll = window.scrollY;
  const active = document.activeElement && document.activeElement.id;
  render();
  window.scrollTo(0, scroll);
  if (active) {
    const el = document.getElementById(active);
    if (el) {
      el.focus();
      if (el.setSelectionRange && el.type === 'text') el.setSelectionRange(el.value.length, el.value.length);
    }
  }
}

render();
