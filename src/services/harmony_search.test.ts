import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HarmonySearch } from './harmony_search.js';

describe('HarmonySearch', () => {
  it('should minimize a simple quadratic function', () => {
    const hs = new HarmonySearch({
      objectiveFunction: (x) => x[0] * x[0] + x[1] * x[1],
      dimensions: 2,
      lowerBounds: [-5, -5],
      upperBounds: [5, 5],
      harmonyMemorySize: 10,
      maxIterations: 500,
      hmcr: 0.9,
      par: 0.3,
      bw: 0.01,
      seed: 42,
    });
    const result = hs.optimize();
    assert.ok(result.fitness < 0.1, `Expected fitness < 0.1, got ${result.fitness}`);
    assert.ok(Math.abs(result.solution[0]) < 0.5, `x[0] should be near 0`);
    assert.ok(Math.abs(result.solution[1]) < 0.5, `x[1] should be near 0`);
  });

  it('should minimize a 1D function', () => {
    const hs = new HarmonySearch({
      objectiveFunction: (x) => (x[0] - 3) * (x[0] - 3),
      dimensions: 1,
      lowerBounds: [0],
      upperBounds: [10],
      harmonyMemorySize: 5,
      maxIterations: 300,
      hmcr: 0.9,
      par: 0.3,
      bw: 0.05,
      seed: 7,
    });
    const result = hs.optimize();
    assert.ok(Math.abs(result.solution[0] - 3) < 0.5, `x should be near 3, got ${result.solution[0]}`);
  });

  it('should return best fitness found', () => {
    const hs = new HarmonySearch({
      objectiveFunction: (x) => x[0] * x[0],
      dimensions: 1,
      lowerBounds: [-10],
      upperBounds: [10],
      harmonyMemorySize: 5,
      maxIterations: 100,
      hmcr: 0.8,
      par: 0.3,
      bw: 0.1,
      seed: 1,
    });
    const result = hs.optimize();
    assert.ok(typeof result.fitness === 'number');
    assert.ok(result.fitness >= 0);
  });
});
