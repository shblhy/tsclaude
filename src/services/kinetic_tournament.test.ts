import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { KineticTournament } from './kinetic_tournament.js';

describe('KineticTournament', () => {
  it('finds minimum at time 0', () => {
    // Elements with initial values and velocities
    const elements = [
      { id: 0, pos: 5, vel: -1 },
      { id: 1, pos: 3, vel: 0 },
      { id: 2, pos: 7, vel: -2 },
    ];
    const kt = new KineticTournament(elements);
    assert.equal(kt.getMin(0), 3);
  });

  it('minimum changes over time', () => {
    // At t=0: [5, 3, 7], min=3 (id=1)
    // At t=3: [5-3=2, 3, 7-6=1], min=1 (id=2)
    const elements = [
      { id: 0, pos: 5, vel: -1 },
      { id: 1, pos: 3, vel: 0 },
      { id: 2, pos: 7, vel: -2 },
    ];
    const kt = new KineticTournament(elements);
    assert.equal(kt.getMin(3), 1);
  });

  it('single element is always min', () => {
    const elements = [{ id: 0, pos: 42, vel: 5 }];
    const kt = new KineticTournament(elements);
    assert.equal(kt.getMin(0), 42);
    assert.equal(kt.getMin(10), 92);
  });

  it('handles two elements', () => {
    const elements = [
      { id: 0, pos: 10, vel: -3 },
      { id: 1, pos: 4, vel: 1 },
    ];
    const kt = new KineticTournament(elements);
    // t=0: [10, 4] => min=4
    assert.equal(kt.getMin(0), 4);
    // t=4: [10-12=-2, 4+4=8] => min=-2
    assert.equal(kt.getMin(4), -2);
  });

  it('getMinId returns index of minimum', () => {
    const elements = [
      { id: 0, pos: 5, vel: 0 },
      { id: 1, pos: 3, vel: 0 },
      { id: 2, pos: 7, vel: 0 },
    ];
    const kt = new KineticTournament(elements);
    assert.equal(kt.getMinId(0), 1);
  });

  it('handles multiple elements with crossing', () => {
    const elements = [
      { id: 0, pos: 0, vel: 3 },
      { id: 1, pos: 9, vel: 0 },
      { id: 2, pos: 6, vel: -1 },
    ];
    const kt = new KineticTournament(elements);
    // t=0: [0, 9, 6] => min=0
    assert.equal(kt.getMin(0), 0);
    // t=5: [15, 9, 1] => min=1
    assert.equal(kt.getMin(5), 1);
  });
});
