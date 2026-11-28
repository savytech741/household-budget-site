// Seed data for Hearth & Home: the Marlowe household (Daniel, Priya, Maya and Leo).
// All figures are the household's own made-up example data. Amounts are US dollars.

export const HOUSEHOLD = {
  name: 'Marlowe household',
  members: [
    { name: 'Daniel Marlowe', role: 'Salary — school caretaker' },
    { name: 'Priya Marlowe', role: 'Freelance graphic design' },
    { name: 'Maya Marlowe', role: 'Age 9' },
    { name: 'Leo Marlowe', role: 'Age 6' },
  ],
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1d4d3b' },
  { id: 'groceries', name: 'Groceries', color: '#2f7d5b' },
  { id: 'utilities', name: 'Utilities', color: '#2f5d7c' },
  { id: 'transport', name: 'Transport', color: '#7a5fb0' },
  { id: 'dining', name: 'Dining out', color: '#c98a2b' },
  { id: 'entertainment', name: 'Entertainment', color: '#b05a7a' },
  { id: 'clothing', name: 'Clothing', color: '#8a6d3b' },
  { id: 'health', name: 'Health', color: '#3e8e8a' },
  { id: 'kids', name: 'Kids & school', color: '#5b7fa6' },
  { id: 'savings', name: 'Savings', color: '#4a7c59' },
  { id: 'other', name: 'Other', color: '#8a8a7a' },
];

export const INCOME_TYPES = ['Salary', 'Freelance', 'Refund', 'Other income'];

// Monthly budgets, in dollars.
export const DEFAULT_BUDGETS = {
  housing: 1450, groceries: 620, utilities: 240, transport: 280, dining: 220,
  entertainment: 150, clothing: 120, health: 180, kids: 300, savings: 600, other: 100,
};

// One row: [day, description, category, amount, kind] — kind is 'out' or 'in'.
const NOV = [
  [1, 'Daniel — monthly salary', 'salary', 4200, 'in'],
  [1, 'Rent — 14 Alder Street', 'housing', 1450, 'out'],
  [2, 'Transfer to emergency fund', 'savings', 600, 'out'],
  [2, 'GreenMart weekly shop', 'groceries', 142.6, 'out'],
  [3, 'City power — electricity', 'utilities', 118.4, 'out'],
  [4, 'Monthly bus pass — Daniel', 'transport', 65, 'out'],
  [5, 'Cinema — family film night', 'entertainment', 34, 'out'],
  [5, 'Gym membership — Priya', 'health', 38, 'out'],
  [6, 'GreenMart weekly shop', 'groceries', 86.2, 'out'],
  [7, 'Takeaway — pizza night', 'dining', 28.5, 'out'],
  [8, 'Pharmacy — cold medicine', 'health', 42.75, 'out'],
  [9, 'School lunches — Maya & Leo', 'kids', 60, 'out'],
  [9, 'StreamBox subscription', 'entertainment', 15.99, 'out'],
  [10, 'Fuel — family car', 'transport', 48, 'out'],
  [11, 'Broadband — monthly', 'utilities', 65, 'out'],
  [12, 'Dinner out — Priya’s birthday', 'dining', 64, 'out'],
  [13, 'GreenMart weekly shop', 'groceries', 118.9, 'out'],
  [14, 'Priya — freelance logo project', 'freelance', 1350, 'in'],
  [15, 'Water bill', 'utilities', 41.8, 'out'],
  [16, 'Winter coats — Maya & Leo', 'clothing', 58, 'out'],
  [17, 'Fuel — family car', 'transport', 45, 'out'],
  [18, 'Takeaway — noodles', 'dining', 22.4, 'out'],
  [19, 'GreenMart weekly shop', 'groceries', 96.4, 'out'],
  [20, 'Dentist check-up — Leo', 'health', 85, 'out'],
  [20, 'Refund — returned kettle', 'refund', 45, 'in'],
  [21, 'School trip — Maya', 'kids', 75, 'out'],
  [22, 'Fuel — family car', 'transport', 52, 'out'],
  [24, 'Hardware store — tap washers', 'other', 32.5, 'out'],
  [25, 'Car insurance — monthly', 'transport', 132, 'out'],
  [26, 'GreenMart — top-up shop', 'groceries', 58.3, 'out'],
  [27, 'Library fines — overdue books', 'other', 6.5, 'out'],
];

const OCT = [
  [1, 'Daniel — monthly salary', 'salary', 4200, 'in'],
  [1, 'Rent — 14 Alder Street', 'housing', 1450, 'out'],
  [2, 'Transfer to emergency fund', 'savings', 600, 'out'],
  [3, 'GreenMart weekly shop', 'groceries', 158.4, 'out'],
  [4, 'City power — electricity', 'utilities', 104.2, 'out'],
  [6, 'Fuel — family car', 'transport', 51, 'out'],
  [7, 'Takeaway — burgers', 'dining', 31.2, 'out'],
  [9, 'School lunches — Maya & Leo', 'kids', 60, 'out'],
  [10, 'GreenMart weekly shop', 'groceries', 121.7, 'out'],
  [12, 'Priya — freelance poster job', 'freelance', 1150, 'in'],
  [13, 'Broadband — monthly', 'utilities', 65, 'out'],
  [14, 'Cinema — animated film', 'entertainment', 29, 'out'],
  [16, 'GreenMart weekly shop', 'groceries', 98.5, 'out'],
  [17, 'New shoes — Daniel', 'clothing', 74, 'out'],
  [19, 'Dinner out — anniversary', 'dining', 82, 'out'],
  [20, 'Pharmacy — vitamins', 'health', 28.9, 'out'],
  [22, 'Fuel — family car', 'transport', 47, 'out'],
  [23, 'GreenMart weekly shop', 'groceries', 110.3, 'out'],
  [24, 'School books — Leo', 'kids', 44, 'out'],
  [26, 'Takeaway — curry', 'dining', 26.8, 'out'],
  [28, 'Car insurance — monthly', 'transport', 132, 'out'],
  [29, 'Refund — faulty headphones', 'refund', 50, 'in'],
  [30, 'GreenMart — top-up shop', 'groceries', 63.6, 'out'],
];

const SEP = [
  [1, 'Daniel — monthly salary', 'salary', 4200, 'in'],
  [1, 'Rent — 14 Alder Street', 'housing', 1450, 'out'],
  [2, 'Transfer to emergency fund', 'savings', 600, 'out'],
  [3, 'GreenMart weekly shop', 'groceries', 149.2, 'out'],
  [5, 'City power — electricity', 'utilities', 98.6, 'out'],
  [6, 'Fuel — family car', 'transport', 55, 'out'],
  [8, 'School uniforms — Maya & Leo', 'kids', 112, 'out'],
  [10, 'GreenMart weekly shop', 'groceries', 134.8, 'out'],
  [11, 'Priya — freelance brochure job', 'freelance', 1100, 'in'],
  [12, 'Dinner out — family', 'dining', 58, 'out'],
  [14, 'Broadband — monthly', 'utilities', 65, 'out'],
  [15, 'Dentist — Priya', 'health', 95, 'out'],
  [17, 'GreenMart weekly shop', 'groceries', 117.4, 'out'],
  [19, 'Fuel — family car', 'transport', 49, 'out'],
  [21, 'Cinema — family film', 'entertainment', 36, 'out'],
  [23, 'Takeaway — pizza night', 'dining', 29.5, 'out'],
  [24, 'GreenMart weekly shop', 'groceries', 105.9, 'out'],
  [26, 'Car insurance — monthly', 'transport', 132, 'out'],
  [28, 'New trainers — Leo', 'clothing', 42, 'out'],
  [30, 'Refund — returned jacket', 'refund', 50, 'in'],
];

function buildTransactions(year, month, rows) {
  return rows.map(([day, description, category, amount, kind], i) => ({
    id: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}-${i}`,
    date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    description,
    category,
    amount,
    kind,
  }));
}

export const SEED_TRANSACTIONS = [
  ...buildTransactions(2026, 9, SEP),
  ...buildTransactions(2026, 10, OCT),
  ...buildTransactions(2026, 11, NOV),
];

// Monthly summaries for the trend chart (June–August predate the detailed list;
// September onwards is computed from the transactions above).
export const MONTHLY_SUMMARY = [
  { month: '2026-06', income: 5200, spending: 4300 },
  { month: '2026-07', income: 5450, spending: 4450 },
  { month: '2026-08', income: 5300, spending: 4200 },
];

export const SEED_BILLS = [
  { id: 'rent', name: 'Rent — 14 Alder Street', amount: 1450, dueDay: 1, autopay: true, paid: true, note: 'Paid 1 Nov by standing order' },
  { id: 'gym', name: 'Gym membership — Priya', amount: 38, dueDay: 5, autopay: true, paid: true, note: 'Paid 5 Nov by direct debit' },
  { id: 'stream', name: 'StreamBox subscription', amount: 15.99, dueDay: 9, autopay: true, paid: true, note: 'Paid 9 Nov by card' },
  { id: 'electric', name: 'City power — electricity', amount: 118.4, dueDay: 12, autopay: false, paid: true, note: 'Paid 3 Nov, early' },
  { id: 'internet', name: 'Broadband', amount: 65, dueDay: 15, autopay: true, paid: true, note: 'Paid 11 Nov by direct debit' },
  { id: 'water', name: 'Water bill', amount: 41.8, dueDay: 18, autopay: false, paid: true, note: 'Paid 15 Nov online' },
  { id: 'phone', name: 'Mobile phones — Daniel & Priya', amount: 85, dueDay: 20, autopay: false, paid: false, note: 'Due 20 Dec — pay by bank transfer' },
  { id: 'insurance', name: 'Car insurance', amount: 132, dueDay: 25, autopay: true, paid: true, note: 'Paid 25 Nov by direct debit' },
];

export const SEED_GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 6000, saved: 4150, note: 'Three months of essential bills, kept in a separate savings account.' },
  { id: 'holiday', name: 'Family holiday — seaside, July', target: 2400, saved: 1180, note: 'Cottage by the sea for a week, plus train fares.' },
  { id: 'car', name: 'New car deposit', target: 8000, saved: 2350, note: 'Replacing the 2012 hatchback before next winter.' },
  { id: 'kitchen', name: 'Kitchen refresh', target: 1500, saved: 640, note: 'New worktop and a coat of paint, done ourselves.' },
];

// The month the site opens on, and the range the month arrows cover.
export const FIRST_MONTH = '2026-09';
export const CURRENT_MONTH = '2026-11';
