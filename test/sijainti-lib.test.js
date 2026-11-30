const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { formatCoord, formatStep, formatSteps } = require('../js/sijainti-lib.js');

describe('sijainti-lib', () => {
  it('rounds coordinates to six decimals', () => {
    assert.equal(formatCoord(60.4507871234), '60.450787');
    assert.equal(formatCoord(22.4), '22.400000');
  });

  it('rejects non-finite coordinates', () => {
    assert.throws(() => formatCoord(NaN));
  });

  it('formats a step line like KUVASUNNISTUS_STEPS entries', () => {
    assert.equal(
      formatStep({ lat: 60.450787, lng: 22.402164 }, 'a.jpg'),
      "  { image: 'a.jpg', lat: 60.450787, lng: 22.402164 },"
    );
  });

  it('joins several points with newlines', () => {
    const out = formatSteps([{ lat: 1, lng: 2 }, { lat: 3, lng: 4 }], 'x.png');
    assert.equal(out.split('\n').length, 2);
  });
});
