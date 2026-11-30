const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const lib = require('../js/kuvasunnistus-lib.js');

describe('kuvasunnistus-lib', () => {
  it('gives every step and the done screen a distinct id', () => {
    const ids = [0, 1, 2, 3, 4, 5].map(lib.stepId).concat(lib.DONE_ID);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('round-trips each step through the address', () => {
    for (let i = 0; i < 6; i++) {
      assert.deepEqual(lib.parseState(lib.stateToSearch({ index: i }), 6), { index: i });
    }
  });

  it('round-trips the done screen', () => {
    assert.deepEqual(lib.parseState(lib.stateToSearch({ done: true }), 6), { done: true });
  });

  it('starts from the first step for a missing or unknown id', () => {
    assert.deepEqual(lib.parseState('', 6), { index: 0 });
    assert.deepEqual(lib.parseState('?p=abc', 6), { index: 0 });
    assert.deepEqual(lib.parseState('?p=3', 6), { index: 0 });
  });

  it('ignores ids of steps beyond the configured count', () => {
    assert.deepEqual(lib.parseState(lib.stateToSearch({ index: 4 }), 3), { index: 0 });
  });
});
