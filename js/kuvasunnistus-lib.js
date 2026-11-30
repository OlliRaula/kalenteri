// Which step of the photo trail the page is on, kept in the address as an opaque
// id (?p=...) so that a reload or the back button keeps the place, but the visitor
// cannot jump ahead by editing a plain step number.
// This is obscurity, not security: the ids can be recomputed from the page source.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.KuvasunnistusLib = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const PARAM = 'p';

  // 32-bit FNV-1a hash of a string, as base 36
  function hash(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36);
  }

  // Deliberately NOT derived from the coordinates' plain values in the address:
  // putting lat/lng there would reveal the answer to the clue.
  function stepId(index) {
    return hash(`kuvasunnistus-step-${index}`);
  }

  const DONE_ID = hash('kuvasunnistus-done');

  // Returns { index } for a step or { done: true }. An unknown or missing id starts
  // from the first step.
  function parseState(search, stepCount) {
    const id = new URLSearchParams(search).get(PARAM);
    if (id === DONE_ID) return { done: true };
    for (let i = 0; i < stepCount; i++) {
      if (id === stepId(i)) return { index: i };
    }
    return { index: 0 };
  }

  function stateToSearch(state) {
    return `?${PARAM}=${state.done ? DONE_ID : stepId(state.index)}`;
  }

  return { hash, stepId, DONE_ID, parseState, stateToSearch };
});
