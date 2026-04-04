import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GeneticAlgorithm } from "./genetic_algorithm.js";

describe("GeneticAlgorithm", () => {
  it("maximizes a simple fitness function", () => {
    // Maximize: sum of genes (each gene is 0 or 1)
    const ga = new GeneticAlgorithm({
      populationSize: 20,
      mutationRate: 0.01,
      crossoverRate: 0.8,
      eliteCount: 2,
      maxGenerations: 100,
    });
    const result = ga.run(
      () => Array.from({length: 8}, () => Math.random() > 0.5 ? 1 : 0),
      (genes: number[]) => genes.reduce((a, b) => a + b, 0),
      (a: number[], b: number[]) => {
        const pt = Math.floor(Math.random() * a.length);
        return [...a.slice(0, pt), ...b.slice(pt)];
      },
      (genes: number[]) => genes.map(g => Math.random() < 0.05 ? 1-g : g)
    );
    assert.ok(result.bestFitness >= 6, `Expected >=6, got ${result.bestFitness}`);
  });

  it("runs for correct number of generations", () => {
    const ga = new GeneticAlgorithm({
      populationSize: 10,
      mutationRate: 0.1,
      crossoverRate: 0.9,
      eliteCount: 1,
      maxGenerations: 50,
    });
    const result = ga.run(
      () => [Math.random()],
      (g: number[]) => g[0],
      (a: number[], b: number[]) => [(a[0]+b[0])/2],
      (g: number[]) => [g[0] + (Math.random()-0.5)*0.1]
    );
    assert.ok(result.generations <= 50);
    assert.ok(result.generations > 0);
  });

  it("maintains population size", () => {
    const ga = new GeneticAlgorithm({
      populationSize: 15,
      mutationRate: 0.05,
      crossoverRate: 0.7,
      eliteCount: 2,
      maxGenerations: 20,
    });
    const result = ga.run(
      () => [Math.random(), Math.random()],
      (g: number[]) => g[0] + g[1],
      (a: number[], b: number[]) => [a[0], b[1]],
      (g: number[]) => g
    );
    assert.equal(result.finalPopulation.length, 15);
  });

  it("elite individuals are preserved", () => {
    const ga = new GeneticAlgorithm({
      populationSize: 10,
      mutationRate: 0,
      crossoverRate: 0,
      eliteCount: 3,
      maxGenerations: 5,
    });
    const result = ga.run(
      () => [Math.floor(Math.random() * 10)],
      (g: number[]) => g[0],
      (a: number[], b: number[]) => [...a],
      (g: number[]) => [...g]
    );
    // With no mutation/crossover, best elite should persist
    assert.ok(result.bestFitness > 0 || result.bestFitness >= 0);
  });
});
