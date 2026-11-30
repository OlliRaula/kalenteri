const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

globalThis.window = globalThis.window || {};
require('../js/kuvasunnistus-steps.js');

describe('kuvasunnistus steps', () => {
  it('has six steps with an image and finite coordinates', () => {
    const steps = window.KUVASUNNISTUS_STEPS;
    assert.equal(steps.length, 6);
    for (const step of steps) {
      assert.equal(typeof step.image, 'string');
      assert.ok(Number.isFinite(step.lat) && Number.isFinite(step.lng));
    }
  });

  it('has a bonus location with finite coordinates', () => {
    const bonus = window.KUVASUNNISTUS_BONUS;
    assert.ok(Number.isFinite(bonus.lat) && Number.isFinite(bonus.lng));
  });
});
