/**
 * packing.js – Packing list manager
 */

const Packing = (() => {

  const CATEGORY_ICONS = {
    essentials:   '📄',
    clothing:     '👕',
    toiletries:   '🪥',
    electronics:  '🔌',
    health:       '💊',
    entertainment:'🎮',
    other:        '📦',
  };

  const DEFAULT_ITEMS = {
    essentials:   ['Passport / ID', 'Flight tickets', 'Travel insurance', 'Credit / debit cards', 'Local currency cash', 'Hotel confirmation'],
    clothing:     ['T-shirts', 'Pants / shorts', 'Underwear', 'Socks', 'Comfortable shoes', 'Jacket / sweater'],
    toiletries:   ['Toothbrush & toothpaste', 'Shampoo & conditioner', 'Deodorant', 'Sunscreen', 'Hand sanitizer'],
    electronics:  ['Phone charger', 'Power bank', 'Universal adapter', 'Headphones'],
    health:       ['Prescription medication', 'Pain relievers', 'Bandages / first aid'],
  };

  let _currentTripId = null;

  // ── Render ─────────────────────────────────────────────────
  function render(tripId) {
    _currentTripId = tripId;
    const items = Storage.getPackingItems(tripId);

    if (!items.length) seedDefaults(tripId);

    renderList(tripId);
  }

  function seedDefaults(tripId) {
    Object.entries(DEFAULT_ITEMS).forEach(([cat, names]) => {
      names.forEach(name => {
        Storage.savePackingItem({ tripId, category: cat, name, checked: false });
      });
    });
  }

  function renderList(tripId) {
    const items    = Storage.getPackingItems(tripId);
    const list     = document.getElementById('packingList');
    const progress = document.getElementById('packingProgress');

    list.innerHTML = '';

    const total   = items.length;
    const checked = items.filter(i => i.checked).length;
    progress.textContent = total
      ? `${checked} / ${total} packed (${Math.round((checked / total) * 100)}%)`
      : '';

    // Group by category
    const groups = {};
    items.forEach(item => {
      const cat = item.category || 'other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });

    const catOrder = ['essentials', 'clothing', 'toiletries', 'electronics', 'health', 'entertainment', 'other'];
    const sorted   = Object.keys(groups).sort((a, b) => catOrder.indexOf(a) - catOrder.indexOf(b));

    sorted.forEach(cat => {
      const group = document.createElement('div');
      group.className = 'packing-group';

      const icon = CATEGORY_ICONS[cat] || '📦';
      group.innerHTML = `<div class="packing-group-header">${icon} ${capitalize(cat)}</div>`;

      groups[cat].forEach(item => group.appendChild(buildPackingItem(item)));
      list.appendChild(group);
    });
  }

  function buildPackingItem(item) {
    const el = document.createElement('div');
    el.className = 'packing-item' + (item.checked ? ' checked' : '');
    el.dataset.id = item.id;

    el.innerHTML = `
      <input type="checkbox" ${item.checked ? 'checked' : ''} aria-label="${Trips.escHtml(item.name)}" />
      <span class="packing-item-name">${Trips.escHtml(item.name)}</span>
      <button class="packing-item-del" title="Remove item" aria-label="Remove ${Trips.escHtml(item.name)}">✕</button>
    `;

    el.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
      item.checked = e.target.checked;
      Storage.savePackingItem(item);
      renderList(_currentTripId);
    });

    el.querySelector('.packing-item-del').addEventListener('click', () => {
      Storage.deletePackingItem(item.id);
      renderList(_currentTripId);
    });

    return el;
  }

  // ── Add item ───────────────────────────────────────────────
  function addItem() {
    const input = document.getElementById('packingItemInput');
    const name  = input.value.trim();
    if (!name) { App.toast('Enter an item name.'); return; }

    const cat = document.getElementById('packingCategory').value;
    Storage.savePackingItem({ tripId: _currentTripId, category: cat, name, checked: false });
    input.value = '';
    renderList(_currentTripId);
    App.toast('Item added!');
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  return {
    render,
    addItem,
  };
})();
