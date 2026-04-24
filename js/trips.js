/**
 * trips.js – Trip CRUD + Dashboard rendering
 */

const Trips = (() => {

  const TYPE_ICONS = {
    activity:      '🎯',
    food:          '🍜',
    transport:     '🚌',
    accommodation: '🏨',
    sightseeing:   '📸',
    shopping:      '🛍️',
    other:         '📌',
  };

  const CARD_GRADIENTS = [
    'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',  // indigo → violet
    'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',  // sky → indigo
    'linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)',  // emerald → sky
    'linear-gradient(135deg, #f97316 0%, #f43f5e 100%)',  // orange → rose
    'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',  // pink → violet
    'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',  // amber → orange
    'linear-gradient(135deg, #14b8a6 0%, #6366f1 100%)',  // teal → indigo
    'linear-gradient(135deg, #f43f5e 0%, #f97316 100%)',  // rose → orange
  ];

  function cardGradient(tripId) {
    // Deterministic pick from palette based on ID characters
    let hash = 0;
    for (let i = 0; i < tripId.length; i++) hash = (hash * 31 + tripId.charCodeAt(i)) >>> 0;
    return CARD_GRADIENTS[hash % CARD_GRADIENTS.length];
  }

  // ── Helpers ────────────────────────────────────────────────
  function tripStatus(trip) {
    const now   = new Date();
    const start = new Date(trip.startDate);
    const end   = new Date(trip.endDate);
    if (now < start) return 'upcoming';
    if (now > end)   return 'past';
    return 'ongoing';
  }

  function formatDateRange(start, end) {
    const fmt = d => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    return `${fmt(start)} – ${fmt(end)}`;
  }

  function nightCount(start, end) {
    const diff = new Date(end) - new Date(start);
    return Math.max(0, Math.round(diff / 86400000));
  }

  // ── Dashboard ──────────────────────────────────────────────
  function renderDashboard() {
    const trips   = Storage.getTrips();
    const grid    = document.getElementById('tripList');
    const empty   = document.getElementById('emptyDashboard');
    const statsBar = document.getElementById('tripStats');

    grid.innerHTML = '';

    if (!trips.length) {
      grid.appendChild(empty);
      empty.hidden = false;
      statsBar.hidden = true;
      return;
    }

    empty.hidden = true;
    statsBar.hidden = false;

    const counts = { upcoming: 0, ongoing: 0, past: 0 };
    trips
      .slice()
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
      .forEach(trip => {
        const status = tripStatus(trip);
        counts[status] = (counts[status] || 0) + 1;
        grid.appendChild(buildTripCard(trip, status));
      });

    document.getElementById('statTotal').textContent    = trips.length;
    document.getElementById('statUpcoming').textContent = counts.upcoming + counts.ongoing;
    document.getElementById('statPast').textContent     = counts.past;
  }

  function buildTripCard(trip, status) {
    const card = document.createElement('div');
    card.className = 'trip-card';
    card.dataset.id = trip.id;

    const statusLabel = { upcoming: 'Upcoming', ongoing: 'Ongoing', past: 'Past' }[status];
    const nights = nightCount(trip.startDate, trip.endDate);

    card.innerHTML = `
      <div class="trip-card-banner" style="background:${cardGradient(trip.id)}">${trip.coverEmoji || '✈️'}</div>
      <div class="trip-card-body">
        <h3>${escHtml(trip.name)}</h3>
        <p class="trip-card-destination">📍 ${escHtml(trip.destination)}</p>
        <p class="trip-card-dates">${formatDateRange(trip.startDate, trip.endDate)} · ${nights} night${nights !== 1 ? 's' : ''}</p>
      </div>
      <div class="trip-card-footer">
        <span class="badge badge-${status}">${statusLabel}</span>
        <span style="color:var(--text-muted);font-size:.8rem">${trip.currency || 'USD'} ${trip.budget ? Number(trip.budget).toLocaleString() : '—'}</span>
      </div>
    `;

    card.addEventListener('click', () => App.openTrip(trip.id));
    return card;
  }

  // ── Trip Detail Header ─────────────────────────────────────
  function renderTripDetail(tripId) {
    const trip = Storage.getTrip(tripId);
    if (!trip) return;

    document.getElementById('detailEmoji').textContent       = trip.coverEmoji || '✈️';
    document.getElementById('detailName').textContent        = trip.name;
    document.getElementById('detailDestination').textContent = '📍 ' + trip.destination;
    document.getElementById('detailDates').textContent       = formatDateRange(trip.startDate, trip.endDate);
  }

  // ── Trip Form ──────────────────────────────────────────────
  function openNewTripForm() {
    document.getElementById('tripFormTitle').textContent = 'New Trip';
    document.getElementById('tripForm').reset();
    document.getElementById('tripId').value = '';
  }

  function openEditTripForm(tripId) {
    const trip = Storage.getTrip(tripId);
    if (!trip) return;
    document.getElementById('tripFormTitle').textContent = 'Edit Trip';
    document.getElementById('tripId').value          = trip.id;
    document.getElementById('tripName').value        = trip.name;
    document.getElementById('tripDestination').value = trip.destination;
    document.getElementById('tripStartDate').value   = trip.startDate;
    document.getElementById('tripEndDate').value     = trip.endDate;
    document.getElementById('tripBudget').value      = trip.budget || '';
    document.getElementById('tripCurrency').value    = trip.currency || 'USD';
    document.getElementById('tripNotes').value       = trip.notes || '';
    document.getElementById('tripCoverEmoji').value  = trip.coverEmoji || '';
  }

  function handleTripFormSubmit(e) {
    e.preventDefault();
    const id        = document.getElementById('tripId').value;
    const startDate = document.getElementById('tripStartDate').value;
    const endDate   = document.getElementById('tripEndDate').value;

    if (!document.getElementById('tripName').value.trim()) {
      App.toast('Trip name is required.'); return;
    }
    if (!document.getElementById('tripDestination').value.trim()) {
      App.toast('Destination is required.'); return;
    }
    if (!startDate || !endDate) {
      App.toast('Please set start and end dates.'); return;
    }
    if (endDate < startDate) {
      App.toast('End date must be after start date.'); return;
    }

    const trip = {
      id:          id || undefined,
      name:        document.getElementById('tripName').value.trim(),
      destination: document.getElementById('tripDestination').value.trim(),
      startDate,
      endDate,
      budget:      parseFloat(document.getElementById('tripBudget').value) || 0,
      currency:    document.getElementById('tripCurrency').value,
      notes:       document.getElementById('tripNotes').value.trim(),
      coverEmoji:  document.getElementById('tripCoverEmoji').value.trim() || '✈️',
    };

    const saved = Storage.saveTrip(trip);
    App.toast(id ? 'Trip updated!' : 'Trip created!');
    App.openTrip(saved.id);
  }

  // ── Export Itinerary ───────────────────────────────────────
  function exportItinerary(tripId) {
    const trip       = Storage.getTrip(tripId);
    const activities = Storage.getActivities(tripId);
    const expenses   = Storage.getExpenses(tripId);

    if (!trip) return;

    const lines = [
      `✈ ${trip.name}`,
      `📍 ${trip.destination}`,
      `📅 ${formatDateRange(trip.startDate, trip.endDate)}`,
      '',
      '═══════════════════════════════',
      'ITINERARY',
      '═══════════════════════════════',
    ];

    const byDay = {};
    activities.forEach(a => {
      if (!byDay[a.day]) byDay[a.day] = [];
      byDay[a.day].push(a);
    });

    Object.keys(byDay).sort().forEach(day => {
      lines.push('');
      lines.push(`Day ${day}`);
      lines.push('───────────────────────────────');
      byDay[day]
        .sort((a, b) => (a.time || '').localeCompare(b.time || ''))
        .forEach(a => {
          const icon = TYPE_ICONS[a.type] || '📌';
          const time = a.time ? `[${a.time}] ` : '';
          lines.push(`  ${icon} ${time}${a.title}`);
          if (a.location) lines.push(`     📍 ${a.location}`);
          if (a.notes)    lines.push(`     💬 ${a.notes}`);
        });
    });

    if (expenses.length) {
      const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
      lines.push('');
      lines.push('═══════════════════════════════');
      lines.push('EXPENSES');
      lines.push('═══════════════════════════════');
      expenses.forEach(e => {
        lines.push(`  ${e.description}  ${trip.currency} ${Number(e.amount).toFixed(2)}`);
      });
      lines.push(`  ─────────────────────────────`);
      lines.push(`  TOTAL: ${trip.currency} ${total.toFixed(2)}`);
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${trip.name.replace(/\s+/g, '_')}_itinerary.txt`;
    a.click();
    URL.revokeObjectURL(url);
    App.toast('Itinerary exported!');
  }

  // ── Utility ────────────────────────────────────────────────
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return {
    renderDashboard,
    renderTripDetail,
    openNewTripForm,
    openEditTripForm,
    handleTripFormSubmit,
    exportItinerary,
    tripStatus,
    formatDateRange,
    escHtml,
  };
})();
