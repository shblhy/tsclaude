export interface ABCOptions {
  objectiveFunction: (x: number[]) => number;
  dimensions: number;
  lowerBounds: number[];
  upperBounds: number[];
  /** Total colony size (half = employed bees, half = onlooker bees) */
  colonySize: number;
  maxIterations: number;
  /** Abandonment limit for food sources */
  limit: number;
  seed?: number;
}

export interface ABCResult {
  solution: number[];
  fitness: number;
}

/**
 * ArtificialBeeColony: swarm-based optimization inspired by foraging behavior of bees.
 * Phases: employed bees explore food sources, onlooker bees select based on fitness,
 * scout bees abandon exhausted sources and find new ones.
 */
export class ArtificialBeeColony {
  private rng: () => number;

  constructor(private readonly opts: ABCOptions) {
    let seed = opts.seed ?? Date.now();
    this.rng = () => {
      seed = (seed * 1664525 + 1013904223) & 0xffffffff;
      return (seed >>> 0) / 0x100000000;
    };
  }

  private rand(): number {
    return this.rng();
  }

  private randInRange(lo: number, hi: number): number {
    return lo + this.rand() * (hi - lo);
  }

  private randSource(): number[] {
    return this.opts.lowerBounds.map((lo, i) => this.randInRange(lo, this.opts.upperBounds[i]));
  }

  private exploit(current: number[], partner: number[], d: number): number[] {
    const lo = this.opts.lowerBounds;
    const hi = this.opts.upperBounds;
    const phi = this.rand() * 2 - 1; // [-1, 1]
    const newVal = current[d] + phi * (current[d] - partner[d]);
    const newSource = [...current];
    newSource[d] = Math.min(hi[d], Math.max(lo[d], newVal));
    return newSource;
  }

  optimize(): ABCResult {
    const { dimensions, colonySize, maxIterations, limit } = this.opts;
    const foodSources = colonySize / 2 | 0;

    // Initialize food sources
    let sources = Array.from({ length: foodSources }, () => this.randSource());
    let fitness = sources.map(s => this.opts.objectiveFunction(s));
    const trials = new Array(foodSources).fill(0);

    let bestIdx = 0;
    for (let i = 1; i < foodSources; i++) {
      if (fitness[i] < fitness[bestIdx]) bestIdx = i;
    }

    for (let iter = 0; iter < maxIterations; iter++) {
      // Employed bees phase
      for (let i = 0; i < foodSources; i++) {
        const d = Math.floor(this.rand() * dimensions);
        let k = Math.floor(this.rand() * (foodSources - 1));
        if (k >= i) k++;
        const newSource = this.exploit(sources[i], sources[k], d);
        const newFit = this.opts.objectiveFunction(newSource);
        if (newFit < fitness[i]) {
          sources[i] = newSource;
          fitness[i] = newFit;
          trials[i] = 0;
        } else {
          trials[i]++;
        }
      }

      // Onlooker bees phase - selection proportional to fitness quality
      const maxFit = Math.max(...fitness);
      const probabilities = fitness.map(f => (1 - f / (maxFit + 1e-10)));
      const totalProb = probabilities.reduce((a, b) => a + b, 0);

      let t = 0;
      let i = 0;
      while (t < foodSources) {
        const r = this.rand() * totalProb;
        let cumulative = 0;
        let selected = 0;
        for (let j = 0; j < foodSources; j++) {
          cumulative += probabilities[j];
          if (cumulative >= r) { selected = j; break; }
        }
        const d = Math.floor(this.rand() * dimensions);
        let k = Math.floor(this.rand() * (foodSources - 1));
        if (k >= selected) k++;
        const newSource = this.exploit(sources[selected], sources[k], d);
        const newFit = this.opts.objectiveFunction(newSource);
        if (newFit < fitness[selected]) {
          sources[selected] = newSource;
          fitness[selected] = newFit;
          trials[selected] = 0;
        } else {
          trials[selected]++;
        }
        t++;
        i = (i + 1) % foodSources;
      }

      // Scout bees phase - abandon exhausted sources
      for (let i = 0; i < foodSources; i++) {
        if (trials[i] > limit) {
          sources[i] = this.randSource();
          fitness[i] = this.opts.objectiveFunction(sources[i]);
          trials[i] = 0;
        }
      }

      // Track best
      for (let i = 0; i < foodSources; i++) {
        if (fitness[i] < fitness[bestIdx]) bestIdx = i;
      }
    }

    return { solution: [...sources[bestIdx]], fitness: fitness[bestIdx] };
  }
}
