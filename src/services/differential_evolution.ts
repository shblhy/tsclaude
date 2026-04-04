export interface DEOptions {
  populationSize: number;
  maxIterations: number;
  F: number;    // mutation scaling factor [0.5, 1.0]
  CR: number;   // crossover probability [0, 1]
  bounds: [number, number][];
}

export interface DEResult {
  bestPosition: number[];
  bestCost: number;
  iterations: number;
}

/**
 * Differential Evolution: population-based global optimizer using vector differences
 * for mutation. Effective for real-valued multimodal functions. O(popSize * maxIter * dim).
 */
export class DifferentialEvolution {
  constructor(private readonly opts: DEOptions) {}

  getBounds(): [number, number][] {
    return this.opts.bounds;
  }

  minimize(objective: (x: number[]) => number): DEResult {
    const { populationSize: NP, maxIterations, F, CR, bounds } = this.opts;
    const dim = bounds.length;

    // Initialize population
    let pop: number[][] = Array.from({length: NP}, () =>
      bounds.map(([lo, hi]) => lo + Math.random() * (hi - lo))
    );
    let fitness = pop.map(objective);

    let bestIdx = fitness.indexOf(Math.min(...fitness));
    let bestPos = [...pop[bestIdx]];
    let bestCost = fitness[bestIdx];

    let iter = 0;
    for (iter = 0; iter < maxIterations; iter++) {
      for (let i = 0; i < NP; i++) {
        // Select 3 distinct random indices != i
        let a: number, b: number, c: number;
        do { a = Math.floor(Math.random() * NP); } while (a === i);
        do { b = Math.floor(Math.random() * NP); } while (b === i || b === a);
        do { c = Math.floor(Math.random() * NP); } while (c === i || c === a || c === b);

        // Mutation: DE/rand/1
        const mutant = pop[a].map((v, d) => {
          const m = v + F * (pop[b][d] - pop[c][d]);
          return Math.max(bounds[d][0], Math.min(bounds[d][1], m));
        });

        // Crossover: binomial
        const jRand = Math.floor(Math.random() * dim);
        const trial = pop[i].map((v, d) =>
          d === jRand || Math.random() < CR ? mutant[d] : v
        );

        // Selection
        const trialCost = objective(trial);
        if (trialCost <= fitness[i]) {
          pop[i] = trial;
          fitness[i] = trialCost;
          if (trialCost < bestCost) {
            bestCost = trialCost;
            bestPos = [...trial];
          }
        }
      }
    }

    return { bestPosition: bestPos, bestCost, iterations: iter };
  }
}
