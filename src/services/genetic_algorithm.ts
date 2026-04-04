export interface GAOptions {
  populationSize: number;
  mutationRate: number;
  crossoverRate: number;
  eliteCount: number;
  maxGenerations: number;
}

export interface GAResult<T> {
  best: T;
  bestFitness: number;
  generations: number;
  finalPopulation: T[];
}

/**
 * Generic Genetic Algorithm framework for evolutionary optimization.
 * Supports custom genotype, fitness, crossover, and mutation operators.
 */
export class GeneticAlgorithm {
  constructor(private readonly opts: GAOptions) {}

  run<T>(
    spawn: () => T,
    fitness: (individual: T) => number,
    crossover: (a: T, b: T) => T,
    mutate: (individual: T) => T
  ): GAResult<T> {
    let population: T[] = Array.from({length: this.opts.populationSize}, spawn);
    let best: T = population[0];
    let bestFitness = fitness(population[0]);
    let gen = 0;

    for (gen = 0; gen < this.opts.maxGenerations; gen++) {
      const scored = population.map(ind => ({ind, fit: fitness(ind)}));
      scored.sort((a, b) => b.fit - a.fit);

      if (scored[0].fit > bestFitness) {
        best = scored[0].ind;
        bestFitness = scored[0].fit;
      }

      const next: T[] = scored.slice(0, this.opts.eliteCount).map(s => s.ind);

      // Tournament selection + reproduction
      const totalFit = scored.reduce((s, x) => s + Math.max(0, x.fit), 0);
      const select = (): T => {
        if (totalFit <= 0) return scored[Math.floor(Math.random() * scored.length)].ind;
        let r = Math.random() * totalFit;
        for (const {ind, fit} of scored) {
          r -= Math.max(0, fit);
          if (r <= 0) return ind;
        }
        return scored[0].ind;
      };

      while (next.length < this.opts.populationSize) {
        const parent1 = select();
        let child: T;
        if (Math.random() < this.opts.crossoverRate) {
          const parent2 = select();
          child = crossover(parent1, parent2);
        } else {
          child = parent1;
        }
        if (Math.random() < this.opts.mutationRate) {
          child = mutate(child);
        }
        next.push(child);
      }

      population = next;
    }

    return { best, bestFitness, generations: gen, finalPopulation: population };
  }
}
