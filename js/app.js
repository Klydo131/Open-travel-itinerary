/**
 * app.js – Main application controller
 * Wires up navigation, events, and coordinates between modules.
 */

const App = (() => {

  let _currentTripId  = null;
  let _activeTab      = 'itinerary';
  let _confirmCallback = null;

  // ── Init ───────────────────────────────────────────────────
  function init() {
    bindHeaderEvents();
    bindTripFormEvents();
    bindDetailEvents();
    bindModalEvents();
    bindPackingEvents();

    showView('dashboard');
    Trips.renderDashboard();
  }

  // ── View navigation ────────────────────────────────────────
  function showView(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById('view' + capitalize(name));
    if (target) target.classList.add('active');

    const backBtn   = document.getElementById('btnBack');
    const newTripBtn = document.getElementById('btnNewTrip');
    const titleEl   = document.getElementById('appTitle');

    if (name === 'dashboard') {
      backBtn.hidden   = true;
      newTripBtn.hidden = false;
      titleEl.textContent = '✈ Open Travel Itinerary';
    } else if (name === 'tripDetail') {
      backBtn.hidden   = false;
      newTripBtn.hidden = true;
      const trip = Storage.getTrip(_currentTripId);
      titleEl.textContent = trip ? trip.name : 'Trip';
    } else {
      backBtn.hidden   = false;
      newTripBtn.hidden = true;
    }
  }

  // ── Dashboard → Trip Detail ────────────────────────────────
  function openTrip(tripId) {
    _currentTripId = tripId;
    Trips.renderTripDetail(tripId);
    showView('tripDetail');
    switchTab('itinerary');
  }

  // ── Tab switching ──────────────────────────────────────────
  function switchTab(tabName) {
    _activeTab = tabName;

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
      btn.setAttribute('aria-selected', btn.dataset.tab === tabName);
    });

    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.remove('active');
    });

    const panel = document.getElementById('tab' + capitalize(tabName));
    if (panel) panel.classList.add('active');

    // Lazy-load tabs
    if (tabName === 'itinerary') Itinerary.render(_currentTripId);
    if (tabName === 'budget')    Budget.render(_currentTripId);
    if (tabName === 'packing')   Packing.render(_currentTripId);
    if (tabName === 'map')       Maps.init(_currentTripId);
    if (tabName === 'weather')   Weather.init(_currentTripId);
  }

  // ── Header events ──────────────────────────────────────────
  function bindHeaderEvents() {
    document.getElementById('btnNewTrip').addEventListener('click', () => {
      Trips.openNewTripForm();
      showView('tripForm');
    });

    document.getElementById('btnBack').addEventListener('click', () => {
      const active = document.querySelector('.view.active');
      if (active && active.id === 'viewTripDetail') {
        Trips.renderDashboard();
        showView('dashboard');
      } else if (active && active.id === 'viewTripForm') {
        if (_currentTripId) {
          showView('tripDetail');
        } else {
          Trips.renderDashboard();
          showView('dashboard');
        }
      } else {
        Trips.renderDashboard();
        showView('dashboard');
      }
    });
  }

  // ── Trip form events ───────────────────────────────────────
  function bindTripFormEvents() {
    document.getElementById('tripForm').addEventListener('submit', Trips.handleTripFormSubmit);

    document.getElementById('btnCancelTrip').addEventListener('click', () => {
      if (_currentTripId) {
        showView('tripDetail');
      } else {
        Trips.renderDashboard();
        showView('dashboard');
      }
    });
  }

  // ── Trip detail events ─────────────────────────────────────
  function bindDetailEvents() {
    // Tab nav
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Edit / Delete trip
    document.getElementById('btnEditTrip').addEventListener('click', () => {
      Trips.openEditTripForm(_currentTripId);
      showView('tripForm');
    });

    document.getElementById('btnDeleteTrip').addEventListener('click', () => {
      confirm('Delete this trip and all its data? This cannot be undone.', () => {
        Storage.deleteTrip(_currentTripId);
        _currentTripId = null;
        toast('Trip deleted.');
        Trips.renderDashboard();
        showView('dashboard');
      });
    });

    // Itinerary tab
    document.getElementById('btnAddActivity').addEventListener('click',    () => Itinerary.openAddForm());
    document.getElementById('btnCancelActivity').addEventListener('click', () => Itinerary.closeForm());
    document.getElementById('btnSaveActivity').addEventListener('click',   () => Itinerary.saveActivity());
    document.getElementById('btnExportItinerary').addEventListener('click',() => Trips.exportItinerary(_currentTripId));

    // Budget tab
    document.getElementById('btnAddExpense').addEventListener('click',    () => Budget.openAddForm());
    document.getElementById('btnCancelExpense').addEventListener('click', () => Budget.closeForm());
    document.getElementById('btnSaveExpense').addEventListener('click',   () => Budget.saveExpense());
  }

  // ── Packing events ─────────────────────────────────────────
  function bindPackingEvents() {
    document.getElementById('btnAddPackingItem').addEventListener('click', () => Packing.addItem());
    document.getElementById('packingItemInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); Packing.addItem(); }
    });
  }

  // ── Modal (confirm dialog) ─────────────────────────────────
  function bindModalEvents() {
    document.getElementById('modalCancel').addEventListener('click',  closeModal);
    document.getElementById('modalConfirm').addEventListener('click', () => {
      closeModal();
      if (_confirmCallback) { _confirmCallback(); _confirmCallback = null; }
    });
    document.getElementById('modal').addEventListener('click', e => {
      if (e.target === e.currentTarget) closeModal();
    });
  }

  function confirm(message, callback) {
    _confirmCallback = callback;
    document.getElementById('modalMessage').textContent = message;
    document.getElementById('modal').hidden = false;
  }

  function closeModal() {
    document.getElementById('modal').hidden = true;
    _confirmCallback = null;
  }

  // ── Toast ──────────────────────────────────────────────────
  let _toastTimer = null;

  function toast(message, duration = 2800) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => el.classList.remove('show'), duration);
  }

  // ── Utility ────────────────────────────────────────────────
  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Public API
  return { init, openTrip, showView, toast, confirm };

})();

// ── Bootstrap ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => App.init());
