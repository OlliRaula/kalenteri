// Formatting for the location picker: turns clicked map points into
// source lines that can be pasted into js/kuvasunnistus-steps.js.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SijaintiLib = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // 6 decimals is about 0.1 m, more than GPS or a map click can justify
  const DECIMALS = 6;

  function formatCoord(value) {
    if (!Number.isFinite(value)) throw new Error(`Invalid coordinate: ${value}`);
    return value.toFixed(DECIMALS);
  }

  // One step line, same shape as the entries in KUVASUNNISTUS_STEPS
  function formatStep(point, image) {
    return `  { image: '${image}', lat: ${formatCoord(point.lat)}, lng: ${formatCoord(point.lng)} },`;
  }

  function formatSteps(points, image) {
    return points.map((p) => formatStep(p, image)).join('\n');
  }

  return { formatCoord, formatStep, formatSteps };
});
