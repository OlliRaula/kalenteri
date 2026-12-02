// Photo-clue trail: for each step show a photo, then (on request) a map with the
// correct place and the visitor's own live position. The visitor judges for
// themselves whether they are in the right place; nothing is checked automatically.
(function () {
  'use strict';

  const steps = window.KUVASUNNISTUS_STEPS;
  const lib = window.KuvasunnistusLib;
  const bonus = window.KUVASUNNISTUS_BONUS;
  const IMG_DIR = 'img/';

  const el = {
    progress: document.getElementById('progress'),
    stepView: document.getElementById('stepView'),
    photo: document.getElementById('photo'),
    showMap: document.getElementById('showMap'),
    mapBlock: document.getElementById('mapBlock'),
    mapNote: document.getElementById('mapNote'),
    stepMapSlot: document.getElementById('stepMapSlot'),
    bonusMapSlot: document.getElementById('bonusMapSlot'),
    showBonusMap: document.getElementById('showBonusMap'),
    geoNote: document.getElementById('geoNote'),
    next: document.getElementById('next'),
    done: document.getElementById('done'),
  };

  let index = 0;
  let map = null;
  let targetMarker = null;
  let userMarker = null;
  let watchId = null;

  function emojiIcon(emoji) {
    return L.divIcon({
      html: `<div style="font-size: 32px;">${emoji}</div>`,
      className: 'christmas-tree-marker',
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });
  }

  const stepIcon = emojiIcon('📍');
  const bonusIcon = emojiIcon('🍍');

  function stopWatching() {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
  }

  // Hide the map and forget the visitor's position; the map block goes back to the
  // step view, since the final screen borrows it too.
  function resetMap() {
    stopWatching();
    if (userMarker) {
      userMarker.remove();
      userMarker = null;
    }
    el.mapBlock.hidden = true;
    el.geoNote.textContent = '';
    el.stepMapSlot.appendChild(el.mapBlock);
  }

  function showStep() {
    const step = steps[index];
    el.progress.textContent = `Kohta ${index + 1} / ${steps.length}`;
    el.photo.src = IMG_DIR + step.image;
    el.photo.alt = `Valokuvasuunnistus, kohta ${index + 1}`;
    el.showMap.hidden = false;
    el.next.hidden = true;
  }

  function fitToBoth() {
    const points = [targetMarker.getLatLng()];
    if (userMarker) points.push(userMarker.getLatLng());
    if (points.length === 1) {
      map.setView(points[0], 17);
    } else {
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 18 });
    }
  }

  function onPosition(pos) {
    const latlng = [pos.coords.latitude, pos.coords.longitude];
    if (userMarker) {
      userMarker.setLatLng(latlng);
    } else {
      userMarker = L.circleMarker(latlng, {
        radius: 9, color: '#fff', weight: 3, fillColor: '#2b6cb0', fillOpacity: 1,
      }).addTo(map);
      fitToBoth(); // only fit once, so the map does not jump while walking
    }
  }

  function onPositionError() {
    el.geoNote.textContent = 'Sijaintiasi ei saatu käyttöön. Kartalta näkyy silti oikea paikka.';
  }

  function scrollToBottom() {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  }

  // Show the map with a pin at the target and the visitor's live position, in the
  // given slot, and scroll to the bottom so the map and the button below it are in view.
  function openMap(target, slot, note, icon) {
    slot.appendChild(el.mapBlock);
    el.mapBlock.hidden = false;
    el.mapNote.textContent = note;

    if (!map) {
      map = L.map('map');
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);
    }
    map.invalidateSize(); // the container was hidden or moved
    if (targetMarker) targetMarker.remove();
    targetMarker = L.marker([target.lat, target.lng], { icon }).addTo(map);
    fitToBoth();

    if ('geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(onPosition, onPositionError, { enableHighAccuracy: true });
    } else {
      onPositionError();
    }
    scrollToBottom();
  }

  function openStepMap() {
    el.showMap.hidden = true;
    el.next.hidden = false;
    el.next.textContent = index === steps.length - 1 ? 'Valmis!' : 'Seuraava';
    openMap(steps[index], el.stepMapSlot, '📍 on oikea paikka, sininen pallo olet sinä.', stepIcon);
  }

  function openBonusMap() {
    el.showBonusMap.hidden = true;
    openMap(bonus, el.bonusMapSlot, '🍍 on jouluhedelmän paikka, sininen pallo olet sinä.', bonusIcon);
  }

  // Show the given state ({ index } or { done: true }) without touching the address
  function render(state) {
    resetMap();
    el.showBonusMap.hidden = false;
    el.done.hidden = !state.done;
    el.stepView.hidden = Boolean(state.done);
    el.progress.hidden = Boolean(state.done);
    if (!state.done) {
      index = state.index;
      showStep();
    }
  }

  function advance() {
    const state = index === steps.length - 1 ? { done: true } : { index: index + 1 };
    window.history.pushState(null, '', lib.stateToSearch(state));
    render(state);
    // The middle steps (not the first, not the last) scroll to the bottom so the photo
    // and its button are both in view; the photo's height is only known once it has loaded.
    const isMiddleStep = !state.done && state.index > 0 && state.index < steps.length - 1;
    if (!isMiddleStep) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (el.photo.complete) {
      scrollToBottom();
    } else {
      el.photo.addEventListener('load', scrollToBottom, { once: true });
    }
  }

  el.showMap.addEventListener('click', openStepMap);
  el.showBonusMap.addEventListener('click', openBonusMap);
  el.next.addEventListener('click', advance);
  window.addEventListener('popstate', () => render(lib.parseState(window.location.search, steps.length)));

  const initial = lib.parseState(window.location.search, steps.length);
  window.history.replaceState(null, '', lib.stateToSearch(initial)); // so a reload stays on this step
  render(initial);
})();
