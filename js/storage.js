/**
 * storage.js – localStorage abstraction layer
 * All app data is stored locally; no server required.
 */

const Storage = (() => {
  const KEYS = {
    trips:      'oti_trips',
    activities: 'oti_activities',
    expenses:   'oti_expenses',
    packing:    'oti_packing',
  };

  function _get(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  }

  function _set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // ── Generic helpers ────────────────────────────────────────
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // ── Trips ──────────────────────────────────────────────────
  function getTrips()       { return _get(KEYS.trips); }
  function getTrip(id)      { return getTrips().find(t => t.id === id) || null; }

  function saveTrip(trip) {
    const trips = getTrips();
    const idx = trips.findIndex(t => t.id === trip.id);
    if (idx >= 0) {
      trips[idx] = trip;
    } else {
      trip.id = trip.id || generateId();
      trip.createdAt = new Date().toISOString();
      trips.push(trip);
    }
    _set(KEYS.trips, trips);
    return trip;
  }

  function deleteTrip(id) {
    _set(KEYS.trips,      getTrips().filter(t => t.id !== id));
    _set(KEYS.activities, getActivities().filter(a => a.tripId !== id));
    _set(KEYS.expenses,   getExpenses().filter(e => e.tripId !== id));
    _set(KEYS.packing,    getPackingItems().filter(p => p.tripId !== id));
  }

  // ── Activities ─────────────────────────────────────────────
  function getActivities(tripId) {
    const all = _get(KEYS.activities);
    return tripId ? all.filter(a => a.tripId === tripId) : all;
  }

  function saveActivity(activity) {
    const all = _get(KEYS.activities);
    const idx = all.findIndex(a => a.id === activity.id);
    if (idx >= 0) {
      all[idx] = activity;
    } else {
      activity.id = activity.id || generateId();
      all.push(activity);
    }
    _set(KEYS.activities, all);
    return activity;
  }

  function deleteActivity(id) {
    _set(KEYS.activities, _get(KEYS.activities).filter(a => a.id !== id));
  }

  // ── Expenses ───────────────────────────────────────────────
  function getExpenses(tripId) {
    const all = _get(KEYS.expenses);
    return tripId ? all.filter(e => e.tripId === tripId) : all;
  }

  function saveExpense(expense) {
    const all = _get(KEYS.expenses);
    const idx = all.findIndex(e => e.id === expense.id);
    if (idx >= 0) {
      all[idx] = expense;
    } else {
      expense.id = expense.id || generateId();
      all.push(expense);
    }
    _set(KEYS.expenses, all);
    return expense;
  }

  function deleteExpense(id) {
    _set(KEYS.expenses, _get(KEYS.expenses).filter(e => e.id !== id));
  }

  // ── Packing ────────────────────────────────────────────────
  function getPackingItems(tripId) {
    const all = _get(KEYS.packing);
    return tripId ? all.filter(p => p.tripId === tripId) : all;
  }

  function savePackingItem(item) {
    const all = _get(KEYS.packing);
    const idx = all.findIndex(p => p.id === item.id);
    if (idx >= 0) {
      all[idx] = item;
    } else {
      item.id = item.id || generateId();
      all.push(item);
    }
    _set(KEYS.packing, all);
    return item;
  }

  function deletePackingItem(id) {
    _set(KEYS.packing, _get(KEYS.packing).filter(p => p.id !== id));
  }

  // ── Export / Import ────────────────────────────────────────
  function exportAll() {
    return {
      trips:      getTrips(),
      activities: getActivities(),
      expenses:   getExpenses(),
      packing:    getPackingItems(),
      exportedAt: new Date().toISOString(),
    };
  }

  function importAll(data) {
    if (data.trips)      _set(KEYS.trips,      data.trips);
    if (data.activities) _set(KEYS.activities,  data.activities);
    if (data.expenses)   _set(KEYS.expenses,    data.expenses);
    if (data.packing)    _set(KEYS.packing,     data.packing);
  }

  return {
    generateId,
    getTrips, getTrip, saveTrip, deleteTrip,
    getActivities, saveActivity, deleteActivity,
    getExpenses,   saveExpense,  deleteExpense,
    getPackingItems, savePackingItem, deletePackingItem,
    exportAll, importAll,
  };
})();
