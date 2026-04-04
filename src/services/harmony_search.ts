export interface HarmonySearchOptions {
  objectiveFunction: (x: number[]) => number;
  dimensions: number;
  lowerBounds: number[];
  upperBounds: number[];
  harmonyMemorySize: number;
  maxIterations: number;
  /** Harmony Memory Considering Rate [0,1] */
  hmcr: number;
  /** Pitch Adjusting Rate [0,1] */
  par: number;
  /** Bandwidth for pitch adjustment */
  bw: number;
  seed?: number;
}

export interface HarmonyResult {
  solution: number[];
  fitness: number;
}

/**
 * HarmonySearch: music-inspired metaheuristic optimization algorithm.
 * Musicians improvise to find a pleasant harmony (optimal solution).
 */
export class HarmonySearch {
  private rng: () => number;

  constructor(private readonly opts: HarmonySearchOptions) {
    let seed = opts.seed ?? Date.now();
    this.rng = () => {
      seed = (seed * 1664525 + 1013904223) & 0xffffffff;
      return (seed >>> 0) / 0x100000000;
    };
  }

  private randomInRange(lo: number, hi: number): number {
    return lo + this.rng() * (hi - lo);
  }

  private randomHarmony(): number[] {
    return this.opts.lowerBounds.map((lo, i) => this.randomInRange(lo, this.opts.upperBounds[i]));
  }

  optimize(): HarmonyResult {
    const { dimensions, harmonyMemorySize, maxIterations, hmcr, par, bw } = this.opts;
    const lo = this.opts.lowerBounds;
    const hi = this.opts.upperBounds;

    // Initialize harmony memory
    const hm: number[][] = Array.from({ length: harmonyMemorySize }, () => this.randomHarmony());
    const hmFitness = hm.map(h => this.opts.objectiveFunction(h));

    for (let iter = 0; iter < maxIterations; iter++) {
      // Improvise new harmony
      const newHarmony: number[] = [];
      for (let d = 0; d < dimensions; d++) {
        let val: number;
        if (this.rng() < hmcr) {
          // Pick from memory
          const idx = Math.floor(this.rng() * harmonyMemorySize);
          val = hm[idx][d];
          // Pitch adjustment
          if (this.rng() < par) {
            val += (this.rng() * 2 - 1) * bw;
          }
        } else {
          // Random selection
          val = this.randomInRange(lo[d], hi[d]);
        }
        newHarmony.push(Math.min(hi[d], Math.max(lo[d], val)));
      }

      const newFitness = this.opts.objectiveFunction(newHarmony);

      // Find worst harmony in memory
      let worstIdx = 0;
      for (let i = 1; i < harmonyMemorySize; i++) {
        if (hmFitness[i] > hmFitness[worstIdx]) worstIdx = i;
      }

      // Replace worst if new is better
      if (newFitness < hmFitness[worstIdx]) {
        hm[worstIdx] = newHarmony;
        hmFitness[worstIdx] = newFitness;
      }
    }

    // Find best
    let bestIdx = 0;
    for (let i = 1; i < harmonyMemorySize; i++) {
      if (hmFitness[i] < hmFitness[bestIdx]) bestIdx = i;
    }

    return { solution: [...hm[bestIdx]], fitness: hmFitness[bestIdx] };
  }
}
