// Expense Tracker - backend
// Node.js + Express REST API. Data is stored in a local JSON file
// (data.json) so it survives restarts without needing a database.
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3002;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---- tiny JSON-file storage helpers ----
function loadExpenses() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveExpenses(expenses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2));
}

const CATEGORIES = ['Food', 'Travel', 'Gym', 'Study', 'Shopping', 'Bills', 'Other'];

// ---- API routes ----

// GET /api/expenses?month=2026-12 -> expenses, optionally filtered by month
app.get('/api/expenses', (req, res) => {
  let expenses = loadExpenses();
  if (req.query.month) {
    expenses = expenses.filter((e) => e.date.startsWith(req.query.month));
  }
  expenses.sort((a, b) => b.date.localeCompare(a.date));
  res.json(expenses);
});

// POST /api/expenses -> add an expense
// Body: { title: "Protein shake", amount: 150, category: "Gym", date: "2026-12-22" }
app.post('/api/expenses', (req, res) => {
  const { title, amount, category, date } = req.body;

  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) {
    return res.status(400).json({ error: 'amount must be a positive number' });
  }
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `category must be one of: ${CATEGORIES.join(', ')}` });
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'date is required in YYYY-MM-DD format' });
  }

  const expenses = loadExpenses();
  const expense = {
    id: Date.now().toString(),
    title: String(title).trim().slice(0, 100),
    amount: Math.round(value * 100) / 100,
    category,
    date,
  };
  expenses.push(expense);
  saveExpenses(expenses);
  res.status(201).json(expense);
});

// DELETE /api/expenses/:id -> remove one expense
app.delete('/api/expenses/:id', (req, res) => {
  const expenses = loadExpenses();
  const remaining = expenses.filter((e) => e.id !== req.params.id);
  if (remaining.length === expenses.length) {
    return res.status(404).json({ error: 'Expense not found' });
  }
  saveExpenses(remaining);
  res.json({ message: 'Deleted' });
});

// GET /api/summary?month=2026-12 -> total spent + total per category for a month
app.get('/api/summary', (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const expenses = loadExpenses().filter((e) => e.date.startsWith(month));

  const byCategory = {};
  let total = 0;
  for (const expense of expenses) {
    total += expense.amount;
    byCategory[expense.category] = (byCategory[expense.category] || 0) + expense.amount;
  }

  res.json({
    month,
    total: Math.round(total * 100) / 100,
    count: expenses.length,
    byCategory,
  });
});

app.listen(PORT, () => {
  console.log(`Expense Tracker running at http://localhost:${PORT}`);
});
