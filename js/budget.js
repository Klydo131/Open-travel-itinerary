/**
 * budget.js – Expense tracking and budget summary
 */

const Budget = (() => {

  const CATEGORY_ICONS = {
    accommodation: '🏨',
    food:          '🍜',
    transport:     '🚌',
    activity:      '🎯',
    shopping:      '🛍️',
    health:        '💊',
    other:         '📌',
  };

  let _currentTripId = null;

  // ── Render ─────────────────────────────────────────────────
  function render(tripId) {
    _currentTripId = tripId;
    const trip     = Storage.getTrip(tripId);
    const expenses = Storage.getExpenses(tripId);
    if (!trip) return;

    renderSummary(trip, expenses);
    renderList(trip, expenses);
  }

  function renderSummary(trip, expenses) {
    const total   = expenses.reduce((s, e) => s + Number(e.amount), 0);
    const budget  = Number(trip.budget) || 0;
    const remain  = budget - total;
    const pct     = budget > 0 ? Math.min(100, (total / budget) * 100) : 0;
    const cur     = trip.currency || 'USD';

    const bar = document.getElementById('budgetSummary');
    const overClass = remain < 0 ? 'over-budget' : 'under-budget';

    bar.innerHTML = `
      <div class="budget-card">
        <div class="amount">${cur} ${fmt(total)}</div>
        <div class="label">Spent</div>
      </div>
      <div class="budget-card">
        <div class="amount">${cur} ${fmt(budget)}</div>
        <div class="label">Budget</div>
      </div>
      <div class="budget-card ${overClass}">
        <div class="amount">${remain < 0 ? '-' : ''}${cur} ${fmt(Math.abs(remain))}</div>
        <div class="label">${remain < 0 ? 'Over budget' : 'Remaining'}</div>
      </div>
      ${budget > 0 ? `
      <div class="budget-card" style="grid-column:1/-1">
        <div class="label" style="text-align:left;margin-bottom:.3rem">Budget used: ${pct.toFixed(1)}%</div>
        <div class="budget-bar-wrap">
          <div class="budget-bar-fill ${pct >= 100 ? 'over' : ''}" style="width:${pct}%"></div>
        </div>
      </div>` : ''}
    `;
  }

  function renderList(trip, expenses) {
    const list = document.getElementById('expenseList');
    list.innerHTML = '';
    const cur = trip.currency || 'USD';

    if (!expenses.length) {
      list.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:2rem">No expenses yet.</p>';
      return;
    }

    expenses
      .slice()
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .forEach(expense => {
        list.appendChild(buildExpenseItem(expense, cur));
      });
  }

  function buildExpenseItem(expense, currency) {
    const item = document.createElement('div');
    item.className = 'expense-item';
    item.dataset.id = expense.id;

    const icon = CATEGORY_ICONS[expense.category] || '📌';
    const dateStr = expense.date
      ? new Date(expense.date + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      : '';

    item.innerHTML = `
      <span class="expense-icon">${icon}</span>
      <div class="expense-body">
        <strong>${Trips.escHtml(expense.description)}</strong>
        <small>${expense.category || 'other'}${dateStr ? ' · ' + dateStr : ''}</small>
      </div>
      <span class="expense-amount">${currency} ${fmt(expense.amount)}</span>
      <div class="expense-actions">
        <button class="btn-icon" data-action="edit"   title="Edit">✏️</button>
        <button class="btn-icon" data-action="delete" title="Delete">🗑️</button>
      </div>
    `;

    item.querySelector('[data-action="edit"]').addEventListener('click', () => openEditForm(expense.id));
    item.querySelector('[data-action="delete"]').addEventListener('click', () => {
      App.confirm('Delete this expense?', () => {
        Storage.deleteExpense(expense.id);
        render(_currentTripId);
        App.toast('Expense deleted.');
      });
    });

    return item;
  }

  // ── Forms ──────────────────────────────────────────────────
  function openAddForm() {
    document.getElementById('expenseFormTitle').textContent = 'Add Expense';
    document.getElementById('expenseId').value          = '';
    document.getElementById('expenseDescription').value = '';
    document.getElementById('expenseAmount').value      = '';
    document.getElementById('expenseCategory').value    = 'accommodation';
    document.getElementById('expenseDate').value        = new Date().toISOString().slice(0, 10);
    document.getElementById('expenseForm').hidden = false;
    document.getElementById('expenseDescription').focus();
  }

  function openEditForm(expenseId) {
    const e = Storage.getExpenses().find(x => x.id === expenseId);
    if (!e) return;
    document.getElementById('expenseFormTitle').textContent = 'Edit Expense';
    document.getElementById('expenseId').value          = e.id;
    document.getElementById('expenseDescription').value = e.description;
    document.getElementById('expenseAmount').value      = e.amount;
    document.getElementById('expenseCategory').value    = e.category || 'other';
    document.getElementById('expenseDate').value        = e.date || '';
    document.getElementById('expenseForm').hidden = false;
  }

  function closeForm() {
    document.getElementById('expenseForm').hidden = true;
  }

  function saveExpense() {
    const desc   = document.getElementById('expenseDescription').value.trim();
    const amount = parseFloat(document.getElementById('expenseAmount').value);

    if (!desc)             { App.toast('Description is required.'); return; }
    if (isNaN(amount) || amount < 0) { App.toast('Enter a valid amount.'); return; }

    const id = document.getElementById('expenseId').value;
    const expense = {
      id:          id || undefined,
      tripId:      _currentTripId,
      description: desc,
      amount,
      category:    document.getElementById('expenseCategory').value,
      date:        document.getElementById('expenseDate').value,
    };

    Storage.saveExpense(expense);
    closeForm();
    render(_currentTripId);
    App.toast(id ? 'Expense updated!' : 'Expense added!');
  }

  // ── Utility ────────────────────────────────────────────────
  function fmt(n) {
    return Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return {
    render,
    openAddForm,
    closeForm,
    saveExpense,
  };
})();
