/**
 * itinerary.js – Day-by-day itinerary builder
 */

const Itinerary = (() => {

  const TYPE_ICONS = {
    activity:      '🎯',
    food:          '🍜',
    transport:     '🚌',
    accommodation: '🏨',
    sightseeing:   '📸',
    shopping:      '🛍️',
    other:         '📌',
  };

  let _currentTripId = null;

  // ── Populate day selector ──────────────────────────────────
  function populateDaySelect(tripId) {
    const trip = Storage.getTrip(tripId);
    if (!trip) return;

    const select = document.getElementById('activityDay');
    select.innerHTML = '';

    const start = new Date(trip.startDate + 'T00:00:00');
    const end   = new Date(trip.endDate   + 'T00:00:00');
    let day = 1;
    let cur = new Date(start);

    while (cur <= end) {
      const opt = document.createElement('option');
      opt.value = day;
      opt.textContent = `Day ${day} – ${cur.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`;
      select.appendChild(opt);
      cur.setDate(cur.getDate() + 1);
      day++;
    }
  }

  // ── Render all days ────────────────────────────────────────
  function render(tripId) {
    _currentTripId = tripId;
    const trip = Storage.getTrip(tripId);
    if (!trip) return;

    const container = document.getElementById('itineraryDays');
    container.innerHTML = '';

    const activities = Storage.getActivities(tripId);

    const start = new Date(trip.startDate + 'T00:00:00');
    const end   = new Date(trip.endDate   + 'T00:00:00');
    let dayNum = 1;
    let cur    = new Date(start);

    while (cur <= end) {
      const dayActivities = activities
        .filter(a => Number(a.day) === dayNum)
        .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

      container.appendChild(buildDayBlock(dayNum, new Date(cur), dayActivities));
      cur.setDate(cur.getDate() + 1);
      dayNum++;
    }
  }

  function buildDayBlock(dayNum, date, activities) {
    const block = document.createElement('div');
    block.className = 'day-block';
    block.dataset.day = dayNum;

    const dateStr = date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

    block.innerHTML = `
      <div class="day-header">
        <span class="day-label">Day ${dayNum}</span>
        <span class="day-date">${dateStr}</span>
      </div>
      <div class="activity-list" id="dayList-${dayNum}">
        ${activities.length ? '' : '<p class="day-empty">No activities yet — add one above!</p>'}
      </div>
    `;

    const list = block.querySelector(`#dayList-${dayNum}`);
    activities.forEach(a => list.appendChild(buildActivityItem(a)));

    return block;
  }

  function buildActivityItem(activity) {
    const item = document.createElement('div');
    item.className = 'activity-item';
    item.dataset.id = activity.id;

    const icon = TYPE_ICONS[activity.type] || '📌';
    const time = activity.time || '';

    item.innerHTML = `
      <span class="activity-time">${time}</span>
      <span class="activity-icon">${icon}</span>
      <div class="activity-body">
        <strong>${Trips.escHtml(activity.title)}</strong>
        ${activity.location ? `<div class="activity-loc">📍 ${Trips.escHtml(activity.location)}</div>` : ''}
        ${activity.notes    ? `<div class="activity-note">💬 ${Trips.escHtml(activity.notes)}</div>` : ''}
      </div>
      <div class="activity-actions">
        <button class="btn-icon" data-action="edit"   title="Edit">✏️</button>
        <button class="btn-icon" data-action="delete" title="Delete">🗑️</button>
      </div>
    `;

    item.querySelector('[data-action="edit"]').addEventListener('click', (e) => {
      e.stopPropagation();
      openEditForm(activity.id);
    });

    item.querySelector('[data-action="delete"]').addEventListener('click', (e) => {
      e.stopPropagation();
      App.confirm('Delete this activity?', () => {
        Storage.deleteActivity(activity.id);
        render(_currentTripId);
        App.toast('Activity deleted.');
      });
    });

    return item;
  }

  // ── Add/Edit Form ──────────────────────────────────────────
  function openAddForm() {
    document.getElementById('activityFormTitle').textContent = 'Add Activity';
    document.getElementById('activityId').value    = '';
    document.getElementById('activityTitle').value = '';
    document.getElementById('activityTime').value  = '';
    document.getElementById('activityLocation').value = '';
    document.getElementById('activityNotes').value = '';
    document.getElementById('activityType').value  = 'activity';
    populateDaySelect(_currentTripId);
    document.getElementById('activityForm').hidden = false;
    document.getElementById('activityTitle').focus();
  }

  function openEditForm(activityId) {
    const a = Storage.getActivities().find(x => x.id === activityId);
    if (!a) return;
    document.getElementById('activityFormTitle').textContent = 'Edit Activity';
    document.getElementById('activityId').value    = a.id;
    document.getElementById('activityTitle').value = a.title;
    document.getElementById('activityTime').value  = a.time || '';
    document.getElementById('activityLocation').value = a.location || '';
    document.getElementById('activityNotes').value = a.notes || '';
    document.getElementById('activityType').value  = a.type || 'activity';
    populateDaySelect(_currentTripId);
    document.getElementById('activityDay').value   = a.day;
    document.getElementById('activityForm').hidden = false;
    document.getElementById('activityTitle').focus();
  }

  function closeForm() {
    document.getElementById('activityForm').hidden = true;
  }

  function saveActivity() {
    const title = document.getElementById('activityTitle').value.trim();
    if (!title) { App.toast('Activity title is required.'); return; }

    const id = document.getElementById('activityId').value;
    const activity = {
      id:       id || undefined,
      tripId:   _currentTripId,
      day:      Number(document.getElementById('activityDay').value),
      time:     document.getElementById('activityTime').value,
      type:     document.getElementById('activityType').value,
      title,
      location: document.getElementById('activityLocation').value.trim(),
      notes:    document.getElementById('activityNotes').value.trim(),
    };

    Storage.saveActivity(activity);
    closeForm();
    render(_currentTripId);
    App.toast(id ? 'Activity updated!' : 'Activity added!');
  }

  return {
    render,
    openAddForm,
    closeForm,
    saveActivity,
  };
})();
