import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MarkovChain } from './markov_chain.js';

describe('MarkovChain', () => {
  it('transitions between states', () => {
    // Sunny/Rainy weather model
    const chain = new MarkovChain(['sunny', 'rainy'], [
      [0.8, 0.2],
      [0.4, 0.6],
    ]);
    const next = chain.next('sunny');
    assert.ok(['sunny', 'rainy'].includes(next));
  });

  it('computes stationary distribution', () => {
    // Stationary: pi * P = pi
    const chain = new MarkovChain(['A', 'B'], [
      [0.7, 0.3],
      [0.4, 0.6],
    ]);
    const stationary = chain.stationaryDistribution();
    // pi_A = 0.4/(0.3+0.4) = 4/7, pi_B = 0.3/0.7 = 3/7
    assert.ok(Math.abs(stationary[0] - 4 / 7) < 1e-4);
    assert.ok(Math.abs(stationary[1] - 3 / 7) < 1e-4);
  });

  it('runs simulation of given steps', () => {
    const chain = new MarkovChain(['A', 'B', 'C'], [
      [0.5, 0.3, 0.2],
      [0.1, 0.6, 0.3],
      [0.2, 0.3, 0.5],
    ]);
    const path = chain.simulate('A', 10);
    assert.equal(path.length, 11); // start + 10 transitions
    assert.equal(path[0], 'A');
    assert.ok(path.every(s => ['A', 'B', 'C'].includes(s)));
  });

  it('computes n-step transition probabilities', () => {
    const chain = new MarkovChain(['A', 'B'], [
      [0.9, 0.1],
      [0.5, 0.5],
    ]);
    const p = chain.nStepProbability('A', 'B', 1);
    assert.ok(Math.abs(p - 0.1) < 1e-9);
  });

  it('computes empirical distribution from long simulation', () => {
    const chain = new MarkovChain(['A', 'B'], [
      [0.7, 0.3],
      [0.4, 0.6],
    ]);
    const dist = chain.empiricalDistribution('A', 100000);
    // stationary: A=4/7≈0.571, B=3/7≈0.429
    assert.ok(Math.abs(dist['A'] - 4 / 7) < 0.02);
    assert.ok(Math.abs(dist['B'] - 3 / 7) < 0.02);
  });
});
