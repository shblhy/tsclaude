export interface SAOptions {
  initialTemp: number;
  coolingRate: number;  // multiplier per iteration, 0 < r < 1
  minTemp: number;
  maxIterations: number;
}

export interface SAResult<T> {
  state: T;
  energy: number;
  initialEnergy: number;
  iterations: number;
  temperature: number;
}

/**
 * Simulated Annealing: probabilistic metaheuristic for global optimization.
 * Accepts worse solutions with decreasing probability to escape local minima.
 */
export class SimulatedAnnealing {
  constructor(private readonly opts: SAOptions) {}

  minimize<T>(
    initial: T,
    energy: (state: T) => number,
    neighbor: (state: T) => T
  ): SAResult<T> {
    let current = initial;
    let currentEnergy = energy(current);
    const initialEnergy = currentEnergy;

    let best = current;
    let bestEnergy = currentEnergy;

    let temp = this.opts.initialTemp;
    let iter = 0;

    while (temp > this.opts.minTemp && iter < this.opts.maxIterations) {
      const next = neighbor(current);
      const nextEnergy = energy(next);
      const delta = nextEnergy - currentEnergy;

      if (delta < 0 || Math.random() < Math.exp(-delta / temp)) {
        current = next;
        currentEnergy = nextEnergy;
        if (currentEnergy < bestEnergy) {
          best = current;
          bestEnergy = currentEnergy;
        }
      }

      temp *= this.opts.coolingRate;
      iter++;
    }

    return { state: best, energy: bestEnergy, initialEnergy, iterations: iter, temperature: temp };
  }
}
