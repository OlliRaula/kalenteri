// Location picker: click the map to add points, copy them as step lines.
(function () {
  'use strict';

  const { formatSteps } = window.SijaintiLib;
  const points = [];
  const markers = [];

  const output = document.getElementById('output');
  const image = document.getElementById('image');
  const status = document.getElementById('status');

  const map = L.map('map').setView([60.4505, 22.4075], 15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  function render() {
    output.value = formatSteps(points, image.value.trim() || 'default.png');
    status.textContent = `${points.length} pistettä`;
  }

  map.on('click', (e) => {
    points.push({ lat: e.latlng.lat, lng: e.latlng.lng });
    markers.push(L.marker(e.latlng).bindTooltip(String(points.length), { permanent: true, direction: 'top' }).addTo(map));
    render();
  });

  document.getElementById('undo').addEventListener('click', () => {
    if (points.length === 0) return;
    points.pop();
    markers.pop().remove();
    render();
  });

  document.getElementById('clear').addEventListener('click', () => {
    points.length = 0;
    markers.splice(0).forEach((m) => m.remove());
    render();
  });

  document.getElementById('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = 'Kopioitu!';
    } catch (err) {
      output.select(); // clipboard API unavailable (e.g. insecure context): let the user copy by hand
      status.textContent = `Kopiointi ei onnistunut (${err.name}), valitse teksti ja kopioi käsin`;
    }
  });

  image.addEventListener('input', render);
  render();
})();
