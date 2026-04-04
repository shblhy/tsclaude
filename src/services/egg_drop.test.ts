import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { eggDrop, eggDropOptimal } from './egg_drop.js';

describe('eggDrop', () => {
  it('1 egg n floors needs n trials', () => {
    assert.equal(eggDrop(1, 10), 10);
  });

  it('2 eggs 6 floors', () => {
    assert.equal(eggDrop(2, 6), 3);
  });

  it('2 eggs 10 floors', () => {
    assert.equal(eggDrop(2, 10), 4);
  });

  it('3 eggs 14 floors', () => {
    assert.ok(eggDrop(3, 14) <= 4);
  });

  it('n eggs 1 floor needs 1 trial', () => {
    assert.equal(eggDrop(5, 1), 1);
  });

  it('1 egg 1 floor needs 1 trial', () => {
    assert.equal(eggDrop(1, 1), 1);
  });
});

describe('eggDropOptimal', () => {
  it('matches eggDrop results', () => {
    assert.equal(eggDropOptimal(2, 10), eggDrop(2, 10));
    assert.equal(eggDropOptimal(3, 25), eggDrop(3, 25));
  });
});
