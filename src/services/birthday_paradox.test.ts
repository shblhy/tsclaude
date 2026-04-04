import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  birthdayProbability,
  peopleForProbability,
  birthdayExpectedCollisions,
  monteCarloBirthday,
} from './birthday_paradox.js';

describe('birthdayProbability', () => {
  it('probability with 23 people in year of 365 days > 50%', () => {
    const p = birthdayProbability(23, 365);
    assert.ok(p > 0.5);
  });

  it('probability with 1 person is 0', () => {
    assert.equal(birthdayProbability(1, 365), 0);
  });

  it('probability with 366 people in year of 365 days is 1', () => {
    assert.equal(birthdayProbability(366, 365), 1);
  });

  it('probability increases monotonically', () => {
    const probs = [10, 20, 30, 40, 50].map(n => birthdayProbability(n, 365));
    for (let i = 1; i < probs.length; i++) {
      assert.ok(probs[i] > probs[i - 1]);
    }
  });

  it('probability is between 0 and 1', () => {
    for (let n = 1; n <= 60; n++) {
      const p = birthdayProbability(n, 365);
      assert.ok(p >= 0 && p <= 1);
    }
  });
});

describe('peopleForProbability', () => {
  it('returns 23 for 50% probability in 365 days', () => {
    const n = peopleForProbability(0.5, 365);
    assert.ok(n >= 22 && n <= 24); // approximately 23
  });

  it('returns 1 for 0% probability', () => {
    assert.equal(peopleForProbability(0, 365), 1);
  });
});

describe('birthdayExpectedCollisions', () => {
  it('returns 0 collisions for 1 person', () => {
    assert.equal(birthdayExpectedCollisions(1, 365), 0);
  });

  it('returns positive expected collisions for many people', () => {
    const expected = birthdayExpectedCollisions(50, 365);
    assert.ok(expected > 0);
  });
});

describe('monteCarloBirthday', () => {
  it('estimates probability close to theoretical', () => {
    const theoretical = birthdayProbability(23, 365);
    const estimated = monteCarloBirthday(23, 365, 10000);
    assert.ok(Math.abs(estimated - theoretical) < 0.05);
  });
});
