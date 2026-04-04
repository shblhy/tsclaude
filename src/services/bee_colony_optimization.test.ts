import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ArtificialBeeColony } from './bee_colony_optimization.js';

describe('ArtificialBeeColony', () => {
  it('should minimize a simple quadratic function', () => {
    const abc = new ArtificialBeeColony({
      objectiveFunction: (x) => x[0] * x[0] + x[1] * x[1],
      dimensions: 2,
      lowerBounds: [-5, -5],
      upperBounds: [5, 5],
      colonySize: 20,
      maxIterations: 200,
      limit: 10,
      seed: 42,
    });
    const result = abc.optimize();
    assert.ok(result.fitness < 0.1, `Expected fitness < 0.1, got ${result.fitness}`);
  });

  it('should find minimum of shifted function', () => {
    const abc = new ArtificialBeeColony({
      objectiveFunction: (x) => (x[0] - 2) * (x[0] - 2) + (x[1] + 1) * (x[1] + 1),
      dimensions: 2,
      lowerBounds: [-10, -10],
      upperBounds: [10, 10],
      colonySize: 20,
      maxIterations: 300,
      limit: 15,
      seed: 7,
    });
    const result = abc.optimize();
    assert.ok(result.fitness < 0.5, `Expected near 0, got ${result.fitness}`);
  });

  it('should return valid solution array', () => {
    const abc = new ArtificialBeeColony({
      objectiveFunction: (x) => x.reduce((s, v) => s + v * v, 0),
      dimensions: 3,
      lowerBounds: [-1, -1, -1],
      upperBounds: [1, 1, 1],
      colonySize: 10,
      maxIterations: 50,
      limit: 5,
      seed: 1,
    });
    const result = abc.optimize();
    assert.equal(result.solution.length, 3);
    assert.ok(typeof result.fitness === 'number');
  });
});
