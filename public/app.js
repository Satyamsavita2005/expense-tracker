// Frontend logic: talks to the Express API with fetch()
const $ = (id) => document.getElementById(id);
const rupees = (n) => '₹' + n.toLocaleString('en-IN');

// Default date = today, month picker = current month
$('date').value = new Date().toISOString().slice(0, 10);
$('month').value = new Date().toISOString().slice(0, 7);

async function loadAll() {
  const month = $('month').value;
  const [expenses, summary] = await Promise.all([
    fetch(`/api/expenses?month=${month}`).then((r) => r.json()),
    fetch(`/api/summary?month=${month}`).then((r) => r.json()),
  ]);

  $('total').textContent = rupees(summary.total);
  $('count').textContent = summary.count ? `(${summary.count} expenses)` : '';

  const entries = Object.entries(summary.byCategory)
    .sort((a, b) => b[1] - a[1]);
  $('categoryBars').innerHTML = entries.length
    ? entries.map(([category, value]) => `
      <div class="bar-row">
        <span>${category}</span>
        <div class="bar"><i style="width:${summary.total ? (value / summary.total) * 100 : 0}%"></i></div>
        <b>${rupees(value)}</b>
      </div>`).join('')
    : '<p>No expenses this month yet.</p>';

  $('expenseList').innerHTML = expenses.length
    ? expenses.map((e) => `
      <li>
        <div><b>${e.title}</b> <span class="badge">${e.category}</span>
          <small>${e.date}</small></div>
        <div><b>${rupees(e.amount)}</b>
          <button onclick="deleteExpense('${e.id}')">Delete</button></div>
      </li>`).join('')
    : '<li>Nothing here yet. Add your first expense above.</li>';
}

$('expenseForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const response = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: $('title').value,
      amount: $('amount').value,
      category: $('category').value,
      date: $('date').value,
    }),
  });
  if (!response.ok) {
    const data = await response.json();
    alert(data.error || 'Something went wrong');
    return;
  }
  $('title').value = '';
  $('amount').value = '';
  loadAll();
});

$('month').addEventListener('change', loadAll);

async function deleteExpense(id) {
  await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
  loadAll();
}

loadAll();
