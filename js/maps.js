/**
 * maps.js – Optional Google Maps integration
 *
 * Requires: googleMapsApiKey set in config.js
 * Displays pins for all activity locations in the current trip.
 */

const Maps = (() => {

  let _map       = null;
  let _markers   = [];
  let _loaded    = false;
  let _tripId    = null;

  function hasKey() {
    return !!(window.TRAVEL_CONFIG && window.TRAVEL_CONFIG.googleMapsApiKey);
  }

  function init(tripId) {
    _tripId = tripId;

    if (!hasKey()) {
      document.getElementById('mapPlaceholder').hidden = false;
      document.getElementById('googleMap').hidden      = true;
      return;
    }

    document.getElementById('mapPlaceholder').hidden = true;
    document.getElementById('googleMap').hidden      = false;

    if (_loaded) {
      refreshMarkers();
      return;
    }

    // Dynamically load the Maps JS SDK with the user's own key
    const script    = document.createElement('script');
    script.src      = `https://maps.googleapis.com/maps/api/js?key=${window.TRAVEL_CONFIG.googleMapsApiKey}&libraries=places&callback=Maps._onMapsReady`;
    script.async    = true;
    script.defer    = true;
    script.onerror  = () => App.toast('Could not load Google Maps. Check your API key.');
    document.head.appendChild(script);
  }

  function _onMapsReady() {
    _loaded = true;
    const trip = Storage.getTrip(_tripId);
    const center = trip ? { lat: 35.6812, lng: 139.7671 } : { lat: 0, lng: 0 };

    _map = new google.maps.Map(document.getElementById('googleMap'), {
      zoom: 12,
      center,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
    });

    // Try geocoding the destination for the initial center
    if (trip && trip.destination) {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: trip.destination }, (results, status) => {
        if (status === 'OK' && results[0]) {
          _map.setCenter(results[0].geometry.location);
        }
      });
    }

    refreshMarkers();
  }

  function refreshMarkers() {
    if (!_map) return;

    _markers.forEach(m => m.setMap(null));
    _markers = [];

    const activities = Storage.getActivities(_tripId).filter(a => a.location);
    if (!activities.length) return;

    const geocoder  = new google.maps.Geocoder();
    const bounds    = new google.maps.LatLngBounds();

    activities.forEach(activity => {
      geocoder.geocode({ address: activity.location }, (results, status) => {
        if (status !== 'OK' || !results[0]) return;
        const pos = results[0].geometry.location;
        const marker = new google.maps.Marker({
          map:      _map,
          position: pos,
          title:    activity.title,
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `<strong>${activity.title}</strong><br><small>${activity.location}</small>`,
        });
        marker.addListener('click', () => infoWindow.open(_map, marker));

        _markers.push(marker);
        bounds.extend(pos);

        if (_markers.length > 1) _map.fitBounds(bounds);
      });
    });
  }

  // Expose callback for Google Maps SDK
  window.Maps = { _onMapsReady, init, refreshMarkers };

  return { init, refreshMarkers, hasKey };
})();
